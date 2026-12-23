// features/roadevents — ROADSIDE EVENTS & HAZARDS (the 2D game's SPAWN_CONFIG
// events and everything else that happens on the road that isn't a cop, a
// cameo, a story stop, parking or an item):
//
//   🚶 pedestrians → passengers (2× coins)   🙋 hitchhikers (honk!)      🍦 ice-cream stand + truck
//   🎫 toll-booth gauntlet                    🚂 railroad crossing        🍔 drive-thru
//   🎉 parade / marathon                      🦆🦝🦤 animals + duck parade 🚧 cones, puddles, potholes
//   🏗️ construction zones + the STEAMROLLER   🚌 school buses / stops / crossing guards
//   🍺 drunk & 📱 texting drivers, breakdowns, road rage, fender benders   🚑 ambulances
//   ⛽ gas zones + NITRO fuel cans, 🍺 courage   🪧 billboards + roadside stories   🗺️ road zones
//
// Service (ctx.roadevents) — see the bottom of this file. Random spawning is gated
// with ctx.enabled("roadevents"); tests force any event with ctx.roadevents.spawn(name, opts).
import { ctx, on, hook, css } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { SPAWN_CONFIG, OWN_SPAWNS, MIN_TIME, RATES, PAY } from "./config.js";
import { EVENTS, R, live, tally, canSpawn } from "./state.js";
import { ID, loadAll, need, rnd, clamp, governTraffic, updateBubbles, resetCommon, blockers, funnels } from "./common.js";
import { seat, atWheel, seatRider, unseatRider, ridersBonus, resetPassengers, honkHitch, honkScarePeds } from "./passengers.js";
import "./toll.js";
import "./train.js";
import "./treats.js";
import "./parade.js";
import { honkScareAnimals } from "./animals.js";
import { updateCones, clearCones, wet } from "./construction.js";
import { D, updateDozer, endDozer, commandeer } from "./dozer.js";
import { busChatter } from "./school.js";
import "./shared.js";      // (🛣️ online: the road's own vehicles in the world's traffic)
import { updateDrivers, checkHonkMoves, politeDodges, tickFenderBenders, resetDrivers } from "./drivers.js";
import "./roadside.js";
import { partyDebug, worldRun, PLANNED } from "./party.js";
import { resetZones, updateZones, scheduleZone, nextWorldZone, buffs, nitro, courage, updateBuffs, resetBuffs } from "./zones.js";

// ── SPAWN_CONFIG timers (2D initSpawnTimers / tickSpawn) ────────────────────
const spawnTimers = {};
function initSpawnTimers() { for (const k in SPAWN_CONFIG) spawnTimers[k] = rnd(SPAWN_CONFIG[k].first[0], SPAWN_CONFIG[k].first[1]); }
/** Count down `name`'s timer; when it elapses, reset it and roll the (story-biased) chance. */
export function tickSpawn(name, dt) {
    const c = SPAWN_CONFIG[name];
    if (!c) return false;
    if (spawnTimers[name] === undefined) spawnTimers[name] = rnd(c.first[0], c.first[1]);
    spawnTimers[name] -= dt;
    if (spawnTimers[name] > 0) return false;
    spawnTimers[name] = rnd(c.every[0], c.every[1]);
    let eff = c.chance * ((ctx.journey && ctx.journey.spawnBias ? ctx.journey.spawnBias(name) : 1) ?? 1);
    if (eff > 0.95) eff = 0.95;
    return Math.random() < eff;
}

// ── spawning ─────────────────────────────────────────────────────────────────
const pending = {};
let runId = 0;
const busy = name => live(name) > 0 || (pending[name] || 0) > 0;
/** Spawn a road event by name (see ctx.roadevents.events). Resolves with its handle (or null). */
export async function spawn(name, opts = {}) {
    const ev = EVENTS[name];
    if (!ev) throw new Error(`roadevents: unknown event "${name}"`);
    const myRun = runId;
    pending[name] = (pending[name] || 0) + 1;
    try {
        await need(ev.models);
        if (myRun !== runId || !ctx.world) return null;   // the run restarted while loading
        return await ev.spawn(opts);
    } catch (e) {
        console.error("[roadevents]", name, e);
        return null;
    } finally {
        pending[name]--;
    }
}

// 🛣️ online: the world's traffic carries these (shared.js WORLD_KINDS; rides' own ice-cream truck is in it too) — no random
// copy of one screen's own (the convoy + fender benders stand down with them)
const WORLD_OWN = new Set(["iceTruck", "schoolBus", "ambulance", "rollerNpc"]);
const T = {};
function resetTimers() {
    initSpawnTimers();
    T.cone = rnd(...RATES.cone); T.puddle = rnd(...RATES.puddle); T.animal = rnd(...RATES.animal); T.hitch = rnd(...RATES.hitch);
    T.dozer = 8; T.convoy = 0; T.convoyNext = 0;
}

function scheduler(dt) {
    // (online on the shared highway the road plan places these kinds — the same for everyone: party.js worldRun / PLANNED;
    //  zone crowds with their own kind stay this screen's)
    const W = worldRun(), sp = (n, o) => (W && (PLANNED.has(n) || WORLD_OWN.has(n)) && !(o && o.kind) ? null : spawn(n, o));
    const G = ctx.G, t = G.runTime, car = ctx.car, zone = R.zone;
    for (const name of OWN_SPAWNS) {
        if (!tickSpawn(name, dt) || t <= MIN_TIME[name]) continue;
        if (name !== "pedestrian" && busy(name)) continue;
        if ((name === "driveThru" || name === "iceCream") && ctx.engaged()) continue;      // (ci/hud: no new offer mid-activity)
        sp(name);
    }
    const speedFactor = 1 - clamp((car.speed - 18) / 35, 0, 1) * 0.4;
    if ((T.cone -= dt) <= 0) { T.cone = rnd(...RATES.cone) * speedFactor; if (car.speed > 6) sp("cone"); }
    if ((T.puddle -= dt) <= 0) { T.puddle = rnd(...RATES.puddle) * speedFactor; if (car.speed > 6) sp(Math.random() < (zone === "construction" ? 0.6 : 0.15) ? "pothole" : "puddle"); }
    if ((T.animal -= dt) <= 0) {
        T.animal = rnd(...RATES.animal);
        if (t > 45 && Math.random() < RATES.duckParade && !busy("duckParade")) sp("duckParade");
        else if (t >= 30) sp("animal");
    }
    if ((T.hitch -= dt) <= 0 && t > 20 && !busy("hitchhiker")) { T.hitch = rnd(...RATES.hitch); sp("hitchhiker"); }
    const school = zone === "school", market = zone === "market";
    if (t > 18 && !busy("iceTruck") && Math.random() < dt * RATES.iceTruck * (school || market ? 4.17 : 1)) sp("iceTruck");
    if (t > 25 && !busy("busStop") && Math.random() < dt * (school ? 0.10 : RATES.busStop)) sp("busStop");
    if (t > 25 && !busy("crossingGuard") && Math.random() < dt * (school ? 0.09 : RATES.guard)) sp("crossingGuard");
    const busN = ctx.traffic.cars.filter(c => c.kind === "roadevents_bus").length;
    if (t > 15 && busN < 1 && T.convoy <= 0 && !busy("schoolBus") && Math.random() < dt * (school ? 0.22 : RATES.schoolBus)) sp("schoolBus");
    if (!W && T.convoy <= 0 && busN === 0 && t > 40 && Math.random() < dt * (school ? 0.05 : RATES.convoy)) { T.convoy = 6; T.convoyNext = 0; H.toast("🚌 Field-trip convoy!", "gold"); }
    if (T.convoy > 0) { T.convoy -= dt; T.convoyNext -= dt; if (T.convoyNext <= 0 && busN < 4) { T.convoyNext = rnd(0.9, 1.4); sp("schoolBus"); } }
    // (not in the middle of an activity — a chase, a road-rager, a job: "pull over for the ambulance" landed on top of it; ci/sweep-logic2's note)
    if (!busy("ambulance") && !ctx.engaged() && !ctx.traffic.cars.some(c => c.kind === "roadevents_ambulance") && Math.random() < dt * (zone === "hospital" ? 0.5 : RATES.ambulance)) sp("ambulance");
    if (t > 12 && !W) tickFenderBenders(dt);
    // steamrollers trundling by (common in construction, rare elsewhere)
    if ((T.dozer -= dt) <= 0) {
        const inC = zone === "construction";
        if (inC && Math.random() < 0.5) { sp("rollerNpc", { d: 1.75 }); T.dozer = rnd(7, 13); }
        else if (!inC && Math.random() < RATES.dozerNpc) { sp("rollerNpc"); T.dozer = rnd(45, 85); }
        else T.dozer = inC ? rnd(3, 6) : rnd(10, 18);
    }
    // zone crowds: road workers, kids crossing, tipsy patrons; nitro cans at the gas station
    // (online the zone's crowd comes from the world plan — party.js smallsAt: the same people for everyone)
    if (W) return;
    if (zone === "construction" && t > 8 && Math.random() < dt * 0.5) sp("pedestrian", { kind: "worker", cross: true });
    if (zone === "construction" && Math.random() < dt * 0.4) sp("cone");
    if (school && t > 5 && Math.random() < dt * 0.35) sp("pedestrian", { kind: "kid", cross: true });
    if (zone === "bars" && t > 5 && Math.random() < dt * 0.5) sp("pedestrian", { kind: "drunk" });
    if (zone === "gas" && live("fuelCan") + (pending.fuelCan || 0) < 2 && Math.random() < dt * RATES.fuel) sp("fuelCan");
}

// ── run lifecycle ───────────────────────────────────────────────────────────
hook("runStart", G => {
    runId++;
    endDozer(null);
    resetCommon();
    resetPassengers();
    resetDrivers();
    resetBuffs();
    clearCones();
    resetTimers();
    resetZones();
    wet.t = 0;
    R.live = {};
    R.honkChain = 0; R.honkT = 0;
    for (const k of Object.keys(tally)) delete tally[k];
    G.roadevents = tally;
});

hook("update", (dt, P, controlsOn) => {
    if (!ctx.world) return;
    governTraffic();
    checkHonkMoves();
    updateDrivers(dt);
    updateCones(dt, controlsOn && ctx.state === "playing");
    updateDozer(dt, controlsOn);
    updateBuffs(dt, controlsOn);
    if (wet.t > 0) wet.t = Math.max(0, wet.t - dt);
    if (R.honkT > 0) { R.honkT -= dt; if (R.honkT <= 0) R.honkChain = 0; }
    if (controlsOn && ctx.enabled(ID)) { busChatter(dt); politeDodges(); }
    const auto = canSpawn() && svc.auto && controlsOn;
    updateZones(dt, auto);
    if (auto) scheduler(dt);
});

// the horn: hitchhikers hop in; walkers and animals scatter (2D honkScare chance climbs with the chain)
on("honk", () => {
    if (ctx.state !== "playing") return;
    R.honkChain = Math.min(R.honkChain + 1, 7);
    R.honkT = 1.5;
    honkHitch();
    const chance = Math.min(0.16 + R.honkChain * 0.10, 0.9);
    honkScarePeds(chance);
    honkScareAnimals(chance);
});

// buffs that change how the car drives
hook("controls", ctl => {
    const ap = svc.autopilot;                         // test / cutscene helper: hold a lane at a speed
    if (ap) {
        const car = ctx.car, tgt = ctx.world.road.point(car.s + 12, ap.d, {});
        let diff = Math.atan2(tgt.x - car.pos.x, tgt.z - car.pos.z) - car.h;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ctl.steer = clamp(-diff * 3, -1, 1); ctl.fine = false;
        ctl.throttle = car.speed < ap.speed ? 0.7 : 0;
        ctl.brake = car.vF > ap.speed + 2 ? 0.6 : 0;
        ctl.analog = true;
    }
    if (buffs.nitro > 0) input.boost = true;        // the turbo holds the nitro down for you
    if (wet.t > 0) ctl.throttle *= 0.6;              // 2D: a splash slows you for 0.7 s
}, 4);
hook("damage", info => ((buffs.nitro > 0 || buffs.courage > 0) && info.source !== "train" ? false : undefined), 55);
on("crash", e => {
    // nitro plows through traffic for bonus points (2D +30)
    if (buffs.nitro > 0 && e.car && !D.active && ctx.traffic.cars.includes(e.car) && !e.car.data.rePlowed) {
        e.car.data.rePlowed = true;
        e.car.onCrash = () => false;
        ctx.G.score += 30;
        H.toast("💥 +30", "gold");
    }
});

// ── HUD badges (passenger 2× window, nitro, courage, crush-mode diesel) ─────
css(ID + "-hud", `#re-badges { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }`);
let badges = null;
const shown = {}, els = {};
// (ci/hudaway — the owner 2026-12-06: "that bar can overlap twice and it could also remain even after entering a building".
//  A chip is kept by its own reference, never looked up in #re-badges: the objective line MOVES a registered chip out of its
//  slot (hud.js › layoutObjectives), so the old `badges.querySelector` came back empty, made a SECOND 2× bar each time the
//  first was on the line, and never removed the first — frozen at "30s", on foot, inside, after the time ran out.)
function badge(id, html, frac, low) {
    let el = els[id];
    if (html == null) { if (el) el.remove(); els[id] = null; shown[id] = null; return; }
    if (!el || !el.isConnected) { el = els[id] = document.createElement("div"); el.className = "re-badge"; el.dataset.b = id; el.innerHTML = `<span></span><div class="bar"><i></i></div>`; badges.appendChild(el); shown[id] = null;
        H.objective(el, { prio: H.OBJ.bonus, id: "re-" + id, badge: e => { const m = e.textContent.match(/(\d+)s\s*$/); return m ? m[1] + "s" : ""; } }); }
    if (shown[id] !== html) { el.firstChild.innerHTML = html; shown[id] = html; }
    el.querySelector("i").style.width = (clamp(frac, 0, 1) * 100).toFixed(0) + "%";
    el.classList.toggle("low", !!low);
}
hook("hud", dt => {
    updateBubbles(dt);
    if (!badges) { badges = document.createElement("div"); badges.id = "re-badges"; H.hudSlot("left").appendChild(badges); }
    const w = atWheel();      // (every one of these is a DRIVING bonus: on screen only while she's at the wheel)
    badge("pass", w && seat.t > 0 ? `👥 2× COINS · ${Math.ceil(seat.t)}s` : null, seat.t / PAY.passengerSecs);
    badge("nitro", w && buffs.nitro > 0 ? "🔥 NITRO TURBO" : null, buffs.nitro / PAY.nitroMax);
    badge("courage", w && buffs.courage > 0 ? "🍺 COURAGE ×2" : null, buffs.courage / PAY.courageSecs);
    badge("dozer", w && D.active ? `🚜 CRUSH MODE${D.t / D.max < 0.25 ? " — ⛽ LOW!" : ""}` : null, D.t / D.max, D.t / D.max < 0.25);
});
on("state", ({ to }) => { if (badges && !(ctx.states[to] && ctx.states[to].hud && ctx.states[to].driving)) for (const id of Object.keys(shown)) badge(id, null); });

// ── boot: register + background-load the models once the game is up ────────
on("boot", () => {
    if (ctx.enabled(ID)) setTimeout(() => loadAll().catch(e => console.warn("[roadevents] models", e)), ctx.TEST ? 0 : 1500);
});

// ── the service other features (and tests) use ──────────────────────────────
const svc = {
    /** false = no random spawning (tests force events with spawn()). */
    auto: true,
    /** { d, speed } → steer along lane d at `speed` m/s (tests, cutscenes); null = the player drives. */
    autopilot: null,
    /** Spawn any event now: ctx.roadevents.spawn("train", { s: ctx.car.s + 300 }). */
    spawn,
    /** Names of every event that can be spawned. */
    get events() { return Object.keys(EVENTS); },
    describe: () => Object.fromEntries(Object.entries(EVENTS).map(([k, v]) => [k, `${v.emoji} ${v.label}`])),
    /** The 2D SPAWN_CONFIG (shared timers: cameos / law / journey may call tickSpawn for their own entries). */
    SPAWN_CONFIG, tickSpawn, timers: spawnTimers,
    /** Current road zone (construction, school, gas, market, bars, downtown, hospital) or null. */
    get zone() { return R.zone; },
    get zonePlan() { return R.zoneSched; },
    /** How many of each event are live right now ({ train: 1, … }; tests). */
    get live() { return Object.assign({}, R.live); },
    /** 🛣️ online: the world plan's next zone from absolute metre s ({ kind, s, len, id } or null) — the same for everyone. */
    worldZone: s => { const z = nextWorldZone(s); return z && { kind: z.kind, s: z.s, len: z.len, id: z.id }; },
    setZone: (kind, opts) => scheduleZone(kind, opts),
    /** Buffs: NITRO turbo (fuel cans; journey's ice-cream task) and the bar's liquid courage. */
    nitro, courage, get buffs() { return { nitro: buffs.nitro, courage: buffs.courage }; },
    /** "steamroller" while Lulu is crushing cars in one, else null. */
    vehicle: null,
    commandeer, endSteamroller: () => endDozer(),
    /** Passengers in Lulu's car (and the 2× coin window). seat(person, {bonus, secs, who, keep, pose(dt) → Person.update opts}) seats a core Person; unseat(person) takes them out quietly. */
    get passengers() { return seat.riders.length; },
    get passengerTime() { return seat.t; },
    seat: seatRider, unseat: unseatRider, ridersBonus,
    /** Per-run counters (also on ctx.G.roadevents). */
    tally,
    loadModels: loadAll,
    /** 🎉 party: the seeded plan + what this screen spawned from it (party.js). */
    party: partyDebug,
    /** 🛣️ What stops the traffic right now (a train's gates, a parade, a stopped school bus…): [{ s, d0, d1, dir }] — the shared
     *  highway's cars queue behind these too (party/index.js › worldRoadTick; the road's own cars: governTraffic). */
    stops() { const out = []; for (const b of blockers) { if (b.active && !b.active()) continue; out.push({ s: b.s, d0: b.d0, d1: b.d1, dir: b.dir || 0 }); } return out; },
    /** 🛣️ Where the lanes narrow (a toll's open booths, a work zone's one open lane): [{ s (its end), len, lanes, speed }] — our
     *  direction only. The shared highway's cars merge through them too (party/traffic.js ai). */
    funnels() { return [...funnels].map(f => ({ s: f.s, len: f.len, lanes: f.lanes.slice(), speed: f.speed || 9 })); },
};
ctx.roadevents = svc;
