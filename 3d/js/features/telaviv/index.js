// ─────────────────────────────────────────────────────────────────────────
//  features/telaviv — ✈️ TEL AVIV (roadmap 49 · Israel stage 3, ci/telaviv; brief 3d/docs/next/ISRAEL.md › ci/telaviv)
//
//  The town itself is DATA on the town engine (town/towns/telaviv.js: the spine Rothschild → Dizengoff Square → Gordon → the
//  Tayelet, white Bauhaus blocks (apts.js), the crowd, the people, the Hebrew + English signs). This feature adds what the
//  engine can't do, CODE-BUILT and merged (jerusalem/geo.js — reused: a few draw calls each), on `town:enter` of Tel Aviv
//  and gone on `town:leave`:
//    streets.js   Rothschild's tree walk (ficus canopy, benches, kiosks, the bike lane), Dizengoff Square + its turning
//                 fountain, café tables + sitters, the far glass towers + Jaffa's clock tower, the hotel lot's hoarding
//    beach.js     the Tayelet (wave paving, palms, the outdoor gym, showers), the sand (umbrellas, sunbeds, the lifeguard hut
//                 on stilts, volleyball), the SEA (one animated plane + shore foam + a breakwater), swimming, matkot
//    scooter.js   rentable scooters on Rothschild + the Tayelet: ✋ → she rides (a fast walk standing on a deck), hop off anywhere
//    sherut.js    the Jerusalem ⇄ Tel Aviv sherut: a stop + a yellow minibus in each city → ctx.abroad.intercity
//  Getting there: Ben Gurion's kerb (ctx.abroad.addDestination), the Jerusalem sherut, or `?abroad=il&town=telaviv`.
//  ctx.telaviv { active, built, go(at?), debug }
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { PL, toWorld } from "../town/plan.js";
import { drop } from "../jerusalem/geo.js";
import "./apts.js";             // (the White City's blocks: town templates the town data names)
import { buildStreets } from "./streets.js";
import { buildBeach, beachSpots, beachDebug } from "./beach.js";
import { buildRacks, scooterSpots, scooterDebug } from "./scooter.js";
import { buildStop, sherutSpot, sherutPins, STOPS, ride as sherutRide, ASK as sherutAsk } from "./sherut.js";
import { buildNight, nightSpots, nightDebug } from "./night.js";
import { addPiece as addJlmPiece } from "../jerusalem/index.js";

export const TA = { active: false, group: null, pending: 0, built: [], parts: {}, hooks: [] };
export const inTlv = () => !!(ctx.town && ctx.town.active && ctx.town.id === "telaviv");
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : new URLSearchParams("");
/** The debug entry: `?abroad=il&town=telaviv`. */
export const debugTlv = () => Q.get("abroad") === "il" && Q.get("town") === "telaviv";

/** Pieces other files add: build(group) on entering → { tick?(dt), dispose?() }. */
export function addPiece(name, build) { TA.hooks.push({ name, build }); if (TA.active) start1(TA.hooks[TA.hooks.length - 1]); }
function start1(h) {
    try { TA.parts[h.name] = h.build(TA.group) || {}; TA.built.push(h.name); } catch (e) { console.error("[telaviv]", h.name, e); }
}
/** A collider at LOCAL (lx, lz). */
export function solid(lx, lz, r, kind = "wall") {
    const w = toWorld(lx, lz, {});
    return ctx.town && ctx.town.addCollider ? ctx.town.addCollider({ x: w.x, z: w.z, r, kind }) : null;
}
/** Her local position (the town's frame) — null off foot / out of town. */
const _l = { x: 0, z: 0 };
export function herLocal() {
    const p = ctx.foot && ctx.foot.pos;
    if (!p || !inTlv()) return null;
    const dx = p.x - PL.ORIGIN.x, dz = p.z - PL.ORIGIN.z;
    _l.x = dx * PL.COS - dz * PL.SIN; _l.z = dx * PL.SIN + dz * PL.COS;
    return _l;
}
on("town:enter", e => {
    if (!e || e.town !== "telaviv") return;
    stop();
    TA.active = true;
    const g = TA.group = new THREE.Group();
    g.name = "TelAviv";
    g.position.set(PL.ORIGIN.x, 0, PL.ORIGIN.z);
    g.rotation.y = PL.ROT;
    ctx.scene.add(g);
    g.updateMatrixWorld(true);
    for (const h of TA.hooks) start1(h);
    g.updateMatrixWorld(true);
});
// (every frame while she's in Tel Aviv: the pieces' ticks — a tick hook: after the state's update, before the camera, in
//  every play state)
hook("tick", dt => {
    if (!TA.active) return;
    for (const k in TA.parts) { const p = TA.parts[k]; if (p.tick) { try { p.tick(dt || 1 / 60); } catch (err) { console.error("[telaviv] tick", k, err); } } }
});
function stop() {
    for (const k in TA.parts) { const p = TA.parts[k]; if (p.dispose) { try { p.dispose(); } catch (e) { /* gone */ } } }
    TA.parts = {}; TA.built = [];
    drop(TA.group); TA.group = null;
    TA.active = false;
}
on("town:leave", e => { if (TA.active && (!e || !e.town || e.town === "telaviv")) stop(); });
on("title", () => { if (TA.active) stop(); });

// ── getting there: put her on foot at a named place (loads the town first) → a promise of true once she's there ──
export const PLACES = {
    rothschild: { street: "Rothschild Blvd", along: -318, d: 12.6, h: 0 },      // (the east end, by the sherut stop)
    beach: { street: "Tayelet", along: -8, d: 9, h: 0 },
    square: { street: "Gordon St", along: -86, d: 6, h: 0 },
};
let going = false;
export async function goTo(where = "rothschild") {
    if (going || !ctx.town) return false;
    const at = typeof where === "string" ? PLACES[where] || PLACES.rothschild : where;
    going = true;
    try {
        await ctx.town.load("telaviv");
        if (ctx.foot && ctx.foot.active && ctx.foot.end) ctx.foot.end("test");
        if (ctx.town.active) ctx.town.leave("reset");
        if (ctx.state !== "playing") setState("playing");
        const def = ctx.town.towns.telaviv, st = def.streets.find(s => s.name === at.street), o = def.origin;
        // (d is right of the street's +along: −x for a ns street, +z for an ew one)
        const lx = st.axis === "ns" ? st.c - at.d : at.along, lz = st.axis === "ns" ? at.along : st.c + at.d;
        if (!ctx.town.enter({ town: "telaviv", at: { x: o.x + lx, z: o.z + lz, h: at.h || 0 }, speed: 0 })) return false;
        // (noCar: her car stays in America — no parked car of hers at the kerb here, no 🚗 GET BACK IN, and features/cars
        //  never records it as "with her" in Israel; before, the car she "got out of" stood on Rothschild's sidewalk)
        if (ctx.foot && ctx.foot.start) ctx.foot.start("droveOff", { noCar: true });
        // (…and the car she drives is put out of sight, far past the town's east edge — features/abroad owns where her cars are)
        const far = toWorld(-700, -1400, {});
        ctx.car.place(far.x, far.z, 0);
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
        if (F && F.pos) { const p = toWorld(lx, lz, {}); F.pos.set(p.x, 0, p.z); if (F.lulu) { F.lulu.obj.position.set(p.x, 0, p.z); F.lulu.obj.rotation.y = at.h || 0; } F.h = at.h || 0; }
        return true;
    } catch (e) { console.error("[telaviv] go", e); return false; } finally { going = false; }
}

// ── stage 1's kerb + the debug query ──
const abroadS = () => (ctx.abroad && ctx.abroad.debug && ctx.abroad.debug.S) || null;
on("boot", () => {
    const S = abroadS();
    if (debugTlv() && S) S.at = "telaviv";
    if (ctx.abroad && ctx.abroad.addDestination) ctx.abroad.addDestination({ id: "telaviv", name: "Tel Aviv", emoji: "🏖️", line: "the sherut · Rothschild Blvd",
        go: () => goTo("rothschild"), start: () => goTo("rothschild") });
});
on("run:start", () => { if (debugTlv()) { const S = abroadS(); if (S) S.at = "telaviv"; else TA.pending = 1.6; } });
hook("hud", dt => {
    if (TA.pending > 0 && (ctx.state === "playing" || ctx.state === "footRun")) {
        TA.pending -= dt;
        if (TA.pending <= 0) { TA.pending = 0; if (!inTlv()) goTo(); }
    }
});

// ── 📍 on the 📱 Map while she's in Tel Aviv, each with what she gets there ──
export const PINS = [
    { id: "tlv:beach", name: "Gordon Beach + the Tayelet", icon: "🏖️", cat: "town", local: [0, 100], good: "🌊 swim in the sea · 🏓 matkot on the wet sand (a best score) · 🛏️ sunbeds · 🏋️ the outdoor gym · 🌅 the sunset over the water" },
    { id: "tlv:rothschild", name: "Rothschild Blvd", icon: "🌳", cat: "town", local: [0, -240], good: "🌳 the tree walk · 🪑 benches + kiosks · 🛴 scooters to rent · 🚐 the sherut to Jerusalem + ✈️ the airport at the east end" },
    { id: "tlv:dizengoff", name: "Dizengoff Square", icon: "⛲", cat: "town", local: [0, -110], good: "⛲ the fountain's show (lit up at night) · ☕ cafés all round · 🛍️ Dizengoff's shops" },
    { id: "tlv:beachbar", name: "The Sandy Shekel (beach bar)", icon: "🍹", cat: "town", local: [-135, 80], good: "🥤 frozen limonana + 🍉 watermelon & cheese (boosts) · 💃 dance on the sand after dark · 🎶 Thursday is the big night" },
    { id: "tlv:kiosk", name: "Kiosk 172", icon: "🧋", cat: "town", local: [0, -172], good: "🧋 ice coffee + 🥙 a sabich (boosts) · 🌙 open late" },
];
on("boot", () => {
    if (!ctx.pins || !ctx.pins.add) return;
    for (const p of PINS) {
        if (ctx.pins.get(p.id)) continue;
        ctx.pins.add({ id: p.id, name: p.name, icon: p.icon, cat: p.cat, town: "telaviv", local: p.local, essential: true, hidden: () => !inTlv() });
        if (ctx.pins.good) ctx.pins.good(p.id, p.good);
    }
});

ctx.telaviv = { get active() { return TA.active; }, get built() { return TA.built.slice(); }, go: goTo,
    debug: { TA, inTlv, herLocal, PINS, PLACES, beach: beachDebug, scooter: scooterDebug, sherut: STOPS, sherutRide, sherutAsk, night: nightDebug } };

// (the pieces: added here, not from their own files — those import this one)
addPiece("streets", buildStreets);
addPiece("beach", buildBeach);
addPiece("scooters", buildRacks);
addPiece("sherut", buildStop("telaviv"));
addPiece("night", buildNight);
addJlmPiece("telavivSherut", buildStop("jerusalem"));         // (Jerusalem's end of the line: its own piece, in its own frame)
on("boot", () => { beachSpots(); scooterSpots(); nightSpots(); if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(sherutSpot()); sherutPins(); });
