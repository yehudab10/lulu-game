// ─────────────────────────────────────────────────────────────────────────
//  features/campus — 🍊 KUMQUAT PARK: the phone maker's corporate park at its own highway exit (ci/kumquat, roadmap 72 B;
//  the owner, 2026-12-20: "…you could even have the Apple parody company be somewhere. Maybe they could have like a huge
//  place with things…"). Kumquat is features/phonestore's parody phone maker — its own name + look, never a real mark.
//
//  A pull-off on the right at lap metre LAP_M (data.js: 2,745, half a mile before Midwood's exit), once a lap, address
//  "hw:campus" — the places/roadside.js + farm pattern: ONE code-built model (build.js), built with its road chunk, the
//  same place on every lap and every player's screen. The visitor lot she drives into and parks in, the plaza, the guard's
//  booth, the visitor centre + flagship store (a glass box), the keynote hall (a dome), the great lawn with the kumquat on
//  it, the Rind (four curved wings round the lawn), the atrium (a glass drum), the cafeteria, the lab wing behind a hedge,
//  and three serviced plots for ci/corporate's companies. People come and go on the world clock (life.js).
//
//  Files: data.js (THE SWITCH + every number + line) · build.js (the place) · life.js (Rafi, the crowd, the food truck) ·
//  rooms.js (the insides: the visitor centre + store, the atrium, the Pith, the keynote hall) · doors.js (walked into) ·
//  keynote.js (the show on the shared clock) · lab.js + labrules.js (the lab wing, the badge, the leak — a gamble)
//  ctx.campus = { on, addr, lap, at(), inside(x, z), plots(), open(), shut(), rooms, keynote(T), debug }
//  Events: campus:near { s } · campus:guard { line } · campus:enter { room } · campus:shut { room } · campus:eat { id, price } ·
//          campus:onemore { n } · campus:plot { id, company }.  Stats: campusVisits, campusMeals.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { LAP, lapS, paved } from "../../world.js";
import { models } from "../../models.js";
import { addPlace, local, sayAt } from "../world/places.js";
import { SWITCH, LAP_M, ADDR, NAME, PLACE_D, FOOT, LOT, PLOTS, BOOTH, L, HOURS } from "./data.js";
import { buildPark } from "./build.js";
import { tick as lifeTick, LIFE, isShut, worldHour } from "./life.js";
import { L as COACH_LINES } from "../coach/data.js";
import { ROOMS } from "./rooms.js";
import { wireDoors, DOORS, parkOpen, doorsDebug } from "./doors.js";
import { showAt, keyClock, KEY } from "./keynote.js";
import { wireLab, labApi, labDebug, LAB_ROOM } from "./lab.js";
import { KUMQUAT, corpReady } from "./corp.js";
import { WORK, addWorkRows } from "./work.js";

const MODEL = "campus_kumquat";
const AT = [];
for (let n = -25; n * LAP < 400000; n++) AT.push(n * LAP + LAP_M);
const C = { spots: [], err: null, near: null, visits: 0 };
const dead = new WeakSet();
on("chunk:dispose", ({ chunk }) => { dead.add(chunk); C.spots = C.spots.filter(s => s.chunk !== chunk); });
const live = sp => sp && sp.obj && sp.chunk && !dead.has(sp.chunk);
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const inApp = () => !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export const campusSwitch = () => SWITCH.on && (SWITCH.app || !inApp());
export const campusOn = () => campusSwitch() && !dina();

// ── the ground: asphalt she drives on (the lot), grounds she walks (the whole park), nothing else grows there ──
const D_NEAR = 8.8, D_LOT = PLACE_D - LOT.z0, D_FAR = PLACE_D - FOOT.z0;
paved.push((s, d) => {
    if (!campusSwitch() || d < D_NEAR || d > D_FAR + 2) return 0;
    const u = lapS(s) - LAP_M;
    if (u < FOOT.x0 - 2 || u > FOOT.x1 + 2) return 0;
    return u > LOT.x0 && u < LOT.x1 && d < D_LOT ? 2 : 1;
});
on("boot", () => {
    if (!campusSwitch()) return;
    // (🚌 the Mazel Trails driver passes the park on the way: one more thing for Shimon to say — data only)
    if (COACH_LINES && Array.isArray(COACH_LINES.ride) && !COACH_LINES.ride.includes(L.coachLine)) COACH_LINES.ride.push(L.coachLine);
    const B = buildPark();
    if (!models[MODEL]) models[MODEL] = B.group;
    const w = ctx.world;
    if (w && w.reserve) for (const s of AT) w.reserve(s + FOOT.x0 - 6, s + FOOT.x1 + 6, 1, 7.5, D_FAR + 8);
    // (the highway's fence line stands 52 m out: the park goes on past it)
    if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => !!inPark(x, z, 1.5));
});

/** World → the park's own metres, for a live copy. */
function toLocal(sp, x, z, out = {}) {
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = x - sp.x, dz = z - sp.z;
    out.x = dx * c - dz * s; out.z = dx * s + dz * c;
    return out;
}
const _l = {};
/** The live copy whose grounds hold (x, z) (± pad), or null. */
function inPark(x, z, pad = 0) {
    for (const sp of C.spots) {
        if (!live(sp)) continue;
        const p = toLocal(sp, x, z, _l);
        if (p.x > FOOT.x0 - pad && p.x < FOOT.x1 + pad && p.z > FOOT.z0 - pad && p.z < FOOT.z1 + pad) return sp;
    }
    return null;
}
/** Her nearest live copy (its chunk still standing), within `max` m of its middle. */
function nearSpot(max = 260) {
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!me) return null;
    let best = null, bd = max;
    for (const sp of C.spots) {
        if (!live(sp)) continue;
        const d = Math.hypot(sp.x - me.x, sp.z - me.z);
        if (d < bd) { bd = d; best = sp; }
    }
    return best;
}

addPlace({
    id: "campus", kind: "campus", name: NAME, icon: "🍊", verb: "pull in at Kumquat Park",
    where: mode => (campusOn() && (mode === "cruise" || mode === "party") ? AT : []),
    model: MODEL, d: PLACE_D, side: 1, bay: { half: LOT.x1 - 4, d0: 10.5, d1: D_LOT - 1 }, dur: 2.2,
    sign: { d: 10.4, bg: "#e8590c", w: 5.2, h: 2.8, tw: 512, th: 300, lines: ["KUMQUAT PARK", "VISITORS · KEYNOTES", "NEXT RIGHT"] },
    colliders: spot => (buildPark()).solid.map(([x, z, r, kind]) => { const p = local(spot, x, z, {}); return { x: p.x, z: p.z, r, kind }; }),
    built: (spot, chunk) => {
        C.spots = C.spots.filter(s => live(s) && s.key !== spot.key);
        C.spots.push(spot);
        const part = n => spot.obj.getObjectByName(n);
        spot.glass = part("CampusGlass"); spot.signs = part("CampusSigns"); spot.truck = part("CampusTruck"); spot.truckSign = part("CampusTruckSign");
        // (one material per clone keeps the glow per copy — cloneWithColors shares materials; ours are the model's own)
        if (chunk && chunk.onAnimate) chunk.onAnimate((t, dt) => animate(spot, t, dt || 1 / 60));
    },
    host: spot => { const p = local(spot, BOOTH.guard.x, BOOTH.guard.z, {}); return { x: p.x, y: 1.8, z: p.z }; },
    // (stopping in the lot: Rafi says hello from the booth — a bubble, never a pop-up)
    beats: [{ t: 0.3, run: sp => {
        const g = LIFE.guard;
        const line = isShut() ? L.guardShut[0] : L.pullIn[Math.floor(Math.random() * L.pullIn.length)];
        if (g && g.p) sayAt(line, g.p.obj, { who: L.guardName, y: 2.25 });
        else { if (!sp.hostDummy) { const h = local(sp, BOOTH.guard.x, BOOTH.guard.z, {}); sp.hostDummy = new THREE.Object3D(); sp.hostDummy.position.set(h.x, 0, h.z); sp.chunk.add(sp.hostDummy); } sayAt(line, sp.hostDummy, { who: L.guardName }); }
        C.visits++; emit("stat", { id: "campusVisits", n: 1 });
    } }],
});

// ── what moves on the place itself: the windows + the signs at night, the food truck at lunch ──
function animate(spot) {
    if (!live(spot)) return;
    const night = (ctx.atmos && ctx.atmos.night) || 0, shut = isShut();
    // (the glass is lit from inside at night: warm; on Shabbos / Yom Tov only a little — the lobby lights)
    if (spot.glass) spot.glass.material.emissiveIntensity = night * (shut ? 0.25 : 0.85);
    if (spot.signs) spot.signs.material.emissiveIntensity = night * 0.55;
    const h = worldHour(), lunch = !shut && h >= HOURS.lunch[0] - 0.5 && h < HOURS.lunch[1] + 0.5;
    if (spot.truck && spot.truck.visible !== lunch) { spot.truck.visible = lunch; if (spot.truckSign) spot.truckSign.visible = lunch; }
}

// (its lamp posts light the paths: atmos draws them with its own)
let lampAt = null, lampList = null;
on("boot", () => { if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => {
    const sp = campusOn() ? nearSpot(260) : null;
    if (!sp) { lampAt = lampList = null; return null; }          // (driven off: nothing of the old copy is kept)
    const at = sp.key + "@" + sp.x.toFixed(1);          // (a name, never the copy itself: it may be long gone by the next night)
    if (lampAt !== at) { lampAt = at; lampList = buildPark().lamps.map(([x, y, z]) => { const p = local(sp, x, z, {}); return { x: p.x, y, z: p.z, r: 6, k: 0.34 }; }); }
    return lampList;
}); });

// ── 📍 the Map ──
let pinned = false;
hook("hud", () => {
    if (pinned || !campusSwitch() || !ctx.pins || !ctx.pins.add) return;
    pinned = true;
    try { ctx.pins.add({ id: ADDR, name: NAME, icon: "🍊", cat: "shops", lap: LAP_M, d: PLACE_D, group: "highway", sub: "Kumquat's campus · visitor centre · keynotes" }); } catch (e) { /* the registry's own rules */ }
});
on("run:start", () => { C.spots = []; });
// ── the living part (life.js): built when she's near a copy, dropped when she's far ──
hook("hud", dt => {
    if (!campusSwitch()) return;
    try { lifeTick(dt, nearSpot); } catch (e) { if (!C.err) { C.err = String((e && e.stack) || e).slice(0, 400); console.error("[campus] life", e); } }
});

/** The serviced plots (ci/corporate): model-local pads + a world getter for the copy near her. */
const CLAIMS = {};
function plots() {
    return PLOTS.map(P => ({ id: P.id, x: P.x, z: P.z, w: P.w, d: P.d, door: Object.assign({}, P.door), company: CLAIMS[P.id] || null,
        /** ci/corporate: put a company on this plot (its own building comes from its own feature; the pad + frame are ours) */
        claim(company) { if (CLAIMS[P.id] && CLAIMS[P.id] !== company) return false; CLAIMS[P.id] = company; emit("campus:plot", { id: P.id, company }); return true; },
        world() { const sp = nearSpot(400); return sp ? local(sp, P.x, P.z, {}) : null; } }));
}


wireDoors({ nearSpot, local, campusOn });
wireLab({ nearSpot, local, campusOn });

ctx.campus = {
    get on() { return campusOn(); },
    addr: ADDR, lap: LAP_M, name: NAME,
    /** The live copy she's at / near: { s, x, z, rot, toWorld(x, z), toLocal(x, z) } or null. */
    at(max = 260) { const sp = nearSpot(max); return sp ? { s: sp.s, x: sp.x, z: sp.z, rot: sp.rot, toWorld: (x, z) => local(sp, x, z, {}), toLocal: (x, z) => toLocal(sp, x, z, {}) } : null; },
    /** Is this world point on the park's grounds? */
    inside: (x, z) => !!inPark(x, z),
    inPark: () => !!(ctx.foot && ctx.foot.pos && inPark(ctx.foot.pos.x, ctx.foot.pos.z)),
    plots,
    /** Is the park open now (the world's hour; Shabbos / Yom Tov shut)? */
    open: () => campusOn() && parkOpen(),
    shut: () => isShut(),
    /** The rooms (interior ids): { store, atrium, cafe, keynote } — ctx.corp's rungs can name one as a workplace. */
    rooms: Object.assign({ lab: LAB_ROOM }, ROOMS),
    /** 🔬 the lab + the leak (lab.js): onPlinth() · has() · badge() · sold() · spot() — ci/secrets: a trail may end at spot() */
    lab: labApi,
    /** 🏢 Kumquat's company row on ci/corporate's ctx.corp (corp.js) — registered when ctx.corp is there. */
    company: KUMQUAT, corp: () => corpReady(),
    /** The keynote at shared time T (s; default now): { on, n, phase, slide, deck, inSec } — the same on every screen. */
    keynote: T => showAt(T == null ? keyClock() : T, isShut()),
    debug: { C, AT, SWITCH, nearSpot, inPark, toLocal, local, LIFE, DOORS, doors: doorsDebug, KEY, lab: labDebug, built: () => buildPark() },
};
export { C, nearSpot, inPark, toLocal, live };
