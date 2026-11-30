// features/roadevents — ROADSIDE EVENTS IN A 🎉 PARTY.
//
// Solo, events come from timers + dice around Lulu's car. In a party that would give every
// friend a different road, so the random scheduler is off (state.js canSpawn) and this takes
// over: WHICH event happens WHERE is a pure function of the party's seed + the road position
// (ctx.party.road / h01), so every friend meets the same thing at the same s. Each screen
// builds its own copy as its car gets near (set pieces ~950 m out, before their chunks are
// built, so the reservations land the same everywhere); what you do with it (a scoop, a
// burger, a passenger, a splash) is yours — rewards go to whoever earns them.
//
//   big (one per planned chunk, shared with cameos / hustle): 🍦 ice-cream stand · 🍔 drive-thru ·
//        ⛽ gas station + 🛢️ nitro cans  (Road Trip / 🌍 Free Roam only)
//   small (their own sub-slots per chunk): 🚧 cones · 💦 puddles · 🕳️ potholes · 🦆 animals ·
//        🚶 strollers (passengers) · 🙋 hitchhikers — races / dashes / tag get only the fair
//        hazards (cones, puddles, potholes, animals)
//
// Left out on purpose: anything that DRIVES (ambulances, school buses, ice-cream trucks, drunk
// drivers, steamrollers, fender benders) — party traffic is a pure function of the clock and
// can't stop for them — and anything that must stop the traffic (toll plaza, train crossing,
// parade, crossing guards, construction zones' closed lanes).
import { ctx, hook, on } from "../../core/ctx.js";
import { LANES_OURS, LANES_ONCOMING, LAP } from "../../world.js";
import { EVENTS } from "./state.js";
import { K, models, personColors } from "./common.js";
import { addPed, pedModel } from "./passengers.js";
import { worldZoneAt } from "./zones.js";

const CH = 200;
const BIG = {
    iceCream: { ev: "iceCream", lead: 950 },
    driveThru: { ev: "driveThru", lead: 950 },
    gas: { ev: "gasStation", lead: 950 },
    // 🛣️ online only (the world's plan): a railroad crossing on its world-clock timetable, a toll plaza (the shared cars merge
    //  through its open booths — party/traffic.js funnels)
    train: { ev: "train", lead: 950 },
    toll: { ev: "toll", lead: 950 },
    trap: { ev: "trap", lead: 520, law: true },     // (law's hidden speed trap — ctx.law.trap at the planned spot)
    parade: { ev: "parade", lead: 950 },            // (a parade / a marathon crossing: the same place + kind for everyone)
    busStop: { ev: "busStop", lead: 950 },          // (a stopped school bus, its stop arm out — the shared cars wait too)
    guard: { ev: "crossingGuard", lead: 950 },      // (a crossing guard + kids)
};
// a crossing's timetable: a freight every TRAIN_EVERY, each crossing on its own beat (ms of the world clock)
const TRAIN_EVERY = 150000;
function trainAt(lapM) {
    const phase = ((lapM * 0.6180339887) % 1) * TRAIN_EVERY;
    return now => Math.ceil((now - phase) / TRAIN_EVERY) * TRAIN_EVERY + phase;
}
const P = { done: new Set(), log: [], seen: 0 };
export const partyRun = () => !!(ctx.party && ctx.party.active && ctx.G.mode === "party");
// 🛣️ online on the shared highway (ci/sharedhighway stage C): the same planned events for everyone on that stretch, from the
// WORLD's road plan (party/plan.js worldPlan — the lap place + a time block); the random scheduler skips these kinds (index.js)
export const worldRun = () => !partyRun() && !!(ctx.party && ctx.party.worldRoad && ctx.party.worldRoad() && ctx.party.worldPlan);
const PARTY_PLAN = { chunk: k => String(k), get rng() { return ctx.party.rng; }, get seeded() { return ctx.party.seeded; }, get road() { return ctx.party.road; }, get activity() { return ctx.party.activity || {}; } };
/** The plan that says what happens where right now: the party's, the world's, or none (solo: the random scheduler). */
export const planNow = () => (partyRun() && ctx.party.road ? PARTY_PLAN : worldRun() ? ctx.party.worldPlan : null);
/** The kinds the plan places (the scheduler leaves them alone online — index.js). */
export const PLANNED = new Set(["cone", "puddle", "pothole", "animal", "duckParade", "pedestrian", "hitchhiker", "iceCream", "driveThru", "gasStation", "fuelCan", "train", "toll", "parade", "busStop", "crossingGuard"]);
const full = A => !!A && (A.k === "trip" || A.k === "roam");

// register the big kinds with the party's road plan (boot: ctx.party exists by then on every screen,
// and every screen registers in the same order — the import order)
on("boot", () => {
    if (!ctx.party || !ctx.party.road) return;
    ctx.party.road.claim("roadevents", {
        iceCream: A => (full(A) ? 1 : 0),
        driveThru: A => (full(A) ? 1 : 0),
        gas: A => (full(A) ? 0.6 : 0),
        train: A => (A && A.world ? 0.5 : 0),      // (the world's plan only: a party's conveyor has no queue)
        toll: A => (A && A.world ? 0.4 : 0),
        trap: A => (A && A.world ? 0.45 : 0),
        parade: A => (A && A.world ? 0.3 : 0),
        busStop: A => (A && A.world ? 0.25 : 0),
        guard: A => (A && A.world ? 0.25 : 0),
    });
});
on("run:start", () => { P.done.clear(); P.log.length = 0; });

const modelsReady = name => (EVENTS[name] ? EVENTS[name].models : []).every(k => models[K(k)] || models[k]);

/** The small things planned in chunk k: [{ key, ev, s, opts, at(car) → spawn now? }] (pure). */
export function smallsAt(k, PL = planNow()) {
    const out = [];
    if (!PL) return out;
    const A = PL.activity || {}, sp = PL.road.span, ck = PL.chunk(k);
    const s0 = k * CH;
    // (a race / a trip starts past its grid; the world road + Free Roam have no start — ci/looproad: below metre 0 too)
    if (s0 + CH < (sp.s0 < 0 ? -Infinity : Math.max(240, sp.s0 - 300)) || s0 > sp.s1) return out;
    const big = PL.road.slot(k);
    const clear = s => !big || Math.abs(s - big.s) > 70;
    const r = PL.rng("re:" + ck);
    // hazards on the road: up to three sub-slots
    for (let i = 0; i < 3; i++) {
        const on_ = r() < 0.5, kr = r(), s = s0 + 18 + i * 62 + r() * 40, oncoming = r() < 0.2, lane = r(), jit = r() - 0.5, n = r() < 0.25 ? 2 : 1;
        if (!on_ || !clear(s)) continue;
        const d = (oncoming ? LANES_ONCOMING : LANES_OURS)[lane < 0.5 ? 0 : 1] + jit * 1.4;
        if (kr < 0.45) out.push({ key: `cone:${ck}:${i}`, ev: "cone", s, opts: { s, d, n, oncoming }, ahead: 150 });
        else if (kr < 0.75) out.push({ key: `puddle:${ck}:${i}`, ev: "puddle", s, opts: { s, d }, ahead: 150 });
        else out.push({ key: `pothole:${ck}:${i}`, ev: "pothole", s, opts: { s, d }, ahead: 150 });
    }
    // an animal crossing
    const ar = r(), type = ["duck", "raccoon", "ostrich"][Math.floor(r() * 3)], side = r() < 0.5 ? -1 : 1, v = r(), as = s0 + 40 + r() * 120;
    if (ar < 0.3 && (k >= 4 || PL.world) && clear(as)) out.push({ key: `animal:${ck}`, ev: "animal", s: as, opts: { s: as, type, side, v: v }, animal: true });
    if (full(A)) {
        // a stroller on the right edge (honk-scare / pick up as a passenger) and a hitchhiker
        const pr = r(), ps = s0 + 30 + r() * 140, pk = r(), pd = 5.6 + r(), pv = 1 + r() * 0.6;
        if (pr < 0.2 && clear(ps)) out.push({ key: `ped:${ck}`, ev: "pedestrian", s: ps, opts: { s: ps, d: pd, kind: "walker", cross: false, model: ["npcWoman", "npcMan", "npcWoman", "npcMan", "npcKid"][Math.floor(pk * 5)], vs: pv, colors: PL.seeded("rePed:" + ck, () => personColors()) }, ahead: 150 });
        const hr = r(), hs = s0 + 40 + r() * 120, hside = r() < 0.5 ? -1 : 1;
        if (hr < 0.12 && clear(hs)) out.push({ key: `hitch:${ck}`, ev: "hitchhiker", s: hs, opts: { s: hs, side: hside }, ahead: 170 });
    }
    if (PL.world) {
        // 🛣️ online (shared everything A2): a wreck / a breakdown on the shoulder of our side — scenery everyone passes at the
        // same lap metre (its own dice: the picks above never move)
        const r2 = PL.rng("re2:" + ck), wr = r2(), ws = s0 + 30 + r2() * 140, wseed = r2() * 4294967296 >>> 0, kind = r2() < 0.5 ? "breakdown" : "flat";
        if (wr < 0.035 && clear(ws)) out.push({ key: `wreck:${ck}`, ev: "fenderBender", s: ws, opts: { s: ws, parked: true, rand: PL.rng("wreck:" + ck + ":" + wseed) }, ahead: 260 });
        else if (wr < 0.08 && clear(ws)) out.push({ key: `brk:${ck}`, ev: "malfunction", s: ws, opts: { s: ws, parked: true, kind }, ahead: 260 });
        // the zone's crowd (stage A, shared everything): road workers crossing a work zone, kids crossing in a school zone,
        // tipsy walkers along the bar district — the same people at the same lap metres for everyone (their own dice)
        const zk = worldZoneAt(s0 + CH / 2), CROWD = { construction: ["worker", pedModel("worker"), 3], school: ["kid", pedModel("kid"), 3], bars: ["drunk", pedModel("drunk"), 2] }[zk];
        if (CROWD) {
            const r3 = PL.rng("zc:" + ck);
            for (let i = 0; i < CROWD[2]; i++) {
                const on3 = r3(), zs = s0 + 15 + r3() * (CH - 30), side = r3() < 0.5 ? -1 : 1, v = r3(), dd = r3();
                if (on3 > 0.6 || !clear(zs)) continue;
                const o = CROWD[0] === "drunk" ? { s: zs, d: 5.6 + dd, vs: 0.8 + v * 0.6, kind: "drunk", model: CROWD[1] }
                    : { s: zs, d: side * (5.5 + dd * 3.3), vx: -side * (1 + v * 0.5), kind: CROWD[0], model: CROWD[1] };
                out.push({ key: `zc:${ck}:${i}`, ev: "pedestrian", s: zs, opts: o, ahead: 130 });
            }
        }
    }
    return out;
}

const SPEC_V = { duck: [1.6, 2.4], raccoon: [2.6, 4.0], ostrich: [5.0, 8.0] };
function fire(name, opts, key, s) {
    P.done.add(key);
    P.log.push({ key, ev: name, s: Math.round(s * 10) / 10 });
    if (P.log.length > 80) P.log.shift();
    try {
        if (name === "pedestrian") { addPed(opts); return; }       // (its spawner re-rolls the stroll speed + colours)
        const ev = EVENTS[name];
        if (ev) ev.spawn(opts).catch(e => console.error("[roadevents] party", name, e));
    } catch (e) { console.error("[roadevents] party", name, e); }
}

hook("update", (dt, _P, controlsOn) => {
    const PL = planNow();
    if (!PL || !controlsOn || ctx.state !== "playing" || !ctx.enabled("roadevents")) return;
    if (ctx.roadevents && ctx.roadevents.auto === false) return;
    // (online, the planned things only out on the highway's own stretch: not inside a town / a district's streets)
    if (PL.world && ctx.G && ctx.G.roadeventsOff) return;
    const car = ctx.car, road = PL.road;
    // the big ones (set pieces): far enough out that their reservations beat the chunk builder
    for (let k = Math.floor((car.s - 40) / CH); k <= Math.floor((car.s + 1000) / CH); k++) {
        const sl = road.slot(k);
        if (!sl || sl.id !== "roadevents" || P.done.has(sl.key)) continue;
        const B = BIG[sl.kind];
        if (!B || car.s < sl.s - B.lead || car.s > sl.s - 120) { if (B && car.s > sl.s - 120) P.done.add(sl.key); continue; }
        if (B.law) {        // a speed trap: law parks it (the cover + where it faces seeded — the same for everyone)
            P.done.add(sl.key);
            if (ctx.law && ctx.law.trap && ctx.enabled("law")) { try { PL.seeded("trap:" + sl.key, () => ctx.law.trap(0, sl.side, sl.s)); } catch (e) { console.error("[roadevents] trap", e); } }
            P.log.push({ key: sl.key, ev: "trap", s: Math.round(sl.s * 10) / 10 });
            continue;
        }
        if (!modelsReady(B.ev)) continue;
        const o = { s: sl.s, side: sl.side };
        if (sl.kind === "train") { o.rand = PL.rng("train:" + sl.key); o.at = trainAt(((sl.s % LAP) + LAP) % LAP); }
        if (sl.kind === "toll") {      // (which booths are open: the same for everyone — a seeded shuffle, the same in every browser)
            const r = PL.rng("toll:" + sl.key), order = [0, 1, 2];
            for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            o.open = order.slice(0, r() < 0.5 ? 1 : 2);
        }
        if (sl.kind === "busStop") o.dina = PL.rng("bus:" + sl.key)() < 0.3;
        if (sl.kind === "parade") o.kind = PL.rng("parade:" + sl.key)() < 0.5 ? "parade" : "marathon";
        fire(B.ev, o, sl.key, sl.s);
        if (sl.kind === "gas") {
            // the station's nitro cans out on the road just past it (the same lanes for everyone)
            const r = PL.rng("gas:" + PL.chunk(k));
            for (let i = 0; i < 2; i++) { const s = sl.s + 45 + i * 38 + r() * 20, d = LANES_OURS[r() < 0.5 ? 0 : 1] + (r() - 0.5); fire("fuelCan", { s, d }, sl.key + ":can" + i, s); }
        }
    }
    // the small ones: just ahead of the car (the same distance out for everyone)
    for (let k = Math.floor((car.s - 20) / CH); k <= Math.floor((car.s + 260) / CH); k++) {
        for (const it of smallsAt(k, PL)) {
            if (P.done.has(it.key)) continue;
            if (it.s < car.s + 25) { P.done.add(it.key); continue; }          // too late: it's yours to miss
            let ahead = it.ahead || 150;
            if (it.animal) {
                const V = SPEC_V[it.opts.type], v = V[0] + it.opts.v * (V[1] - V[0]);
                ahead = Math.max(45, Math.min(200, Math.max(8, car.speed) * (10 - 3.5) / v));
            }
            if (it.s - car.s > ahead) continue;
            if (!modelsReady(it.ev)) continue;
            const opts = it.animal ? Object.assign({}, it.opts, { v: SPEC_V[it.opts.type][0] + it.opts.v * (SPEC_V[it.opts.type][1] - SPEC_V[it.opts.type][0]) }) : it.opts;
            fire(it.ev, opts, it.key, it.s);
        }
    }
}, 3);

/** For tests: what this screen has spawned from the plan ([{key, ev, s}]), and the plan itself. */
export const partyDebug = {
    log: P.log,
    done: P.done,
    smallsAt,
    /** Every planned roadevents thing (big + small) with s in [s0, s1], sorted. */
    plan(s0, s1) {
        const PL = planNow() || (ctx.party && ctx.party.road ? PARTY_PLAN : null);
        if (!PL) return [];
        const out = [];
        for (let k = Math.floor(s0 / CH); k <= Math.floor(s1 / CH); k++) {
            const sl = PL.road.slot(k);
            if (sl && sl.id === "roadevents" && sl.s >= s0 && sl.s <= s1) out.push({ key: sl.key, ev: BIG[sl.kind].ev, s: Math.round(sl.s * 10) / 10 });
            for (const it of smallsAt(k, PL)) if (it.s >= s0 && it.s <= s1) out.push({ key: it.key, ev: it.ev, s: Math.round(it.s * 10) / 10 });
        }
        return out.sort((a, b) => a.s - b.s);
    },
};
