// ─────────────────────────────────────────────────────────────────────────
//  features/deadsea — 🧂 THE DEAD SEA (roadmap 111 · 12, ci/il-sea; plan 3d/docs/next/ISRAEL2.md, hand-over ci-il-sea.md).
//  The owner, 2026-12-24, of the list of ideas: "Tbh I like 6-17." This is 12: Ein Kvetch, an invented beach. She can't sink.
//
//   layout.js  the ground plan · data.js  every number + line · shore.js  what stands there · water.js  the mirror + the hills
//   float.js   🌊 walk in, get picked up, bob, roll, try to stand, read the paper, drift off, bump into people
//   eyes.js    👁️ one splash: the blind walk to the shower with six strangers giving directions
//   mud.js     🏺 mud by hand, she dries, walks like a statue, frightens somebody, rinses
//   people.js  the four who float there every day, the crossword · kiosk.js  the lowest kiosk on earth, the bed's words
//  The ground is a stand-alone town (town/towns/deadsea.js) at its own far origin. Getting there: Ben Gurion's kerb and every
//  city's sherut (ctx.abroad.addDestination + ctx.sherut.stop: she rides it, features/sherut).
//
//  ctx.deadsea = { on, in(), go(spot?), toWorld, toLocal, swim (has she the swim dress on), shut(), debug }
//  Events: deadsea:in · deadsea:float {ev} · deadsea:sting {ev} · deadsea:mud {ev} · deadsea:clue · Stats: dsFloats · dsShowers · dsStatues
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { freeTree } from "../../core/kept.js";
import { choose } from "../../core/dialog.js";
import { PIECES, pieceById } from "../clothes/data.js";
import { freeSkeleton } from "../lulu/person.js";
import { dress } from "../clothes/wear.js";
import { SWITCH, TOWN, NAME, ON_CARD, SAY, SWIM } from "./data.js";
import { ORIGIN, SHORE, SPOTS, STOP, toWorld, toLocal } from "./layout.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const seaOn = () => SWITCH.on && !dina();
export const here = () => !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === TOWN);
export const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const S = store("deadsea", { floats: 0, stings: 0, best: 0, statues: 0, day: "", clue: 0, clueDay: "", met: {}, swam: 0 });
export const C = { root: null, pieces: [], parts: [], t: 0, err: null, force: {}, swim: false, dry: 0, going: false };
export const shut = () => (C.force.shut != null ? !!C.force.shut : !!(ctx.il && ctx.il.shabbosIL && (typeof ctx.il.shabbosIL === "function" ? ctx.il.shabbosIL() : ctx.il.shabbosIL)));
export const today = () => { const d = ctx.il && ctx.il.now ? new Date(ctx.il.now()) : new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** One of the beach's people leaves for good: out of the picture, skeleton and skin given back. */
export function gone(p) {
    p.obj.removeFromParent(); try { freeSkeleton(p.obj); } catch (e) { /* */ }
    p.obj.traverse(o => { if (o.isMesh && o.name === "NpcSkin") { o.material.dispose(); if (o.customDepthMaterial) o.customDepthMaterial.dispose(); } });
}
export function solid(x, z, r, kind = "wall") { const w = toWorld(x, z); return ctx.town && ctx.town.addCollider ? ctx.town.addCollider({ x: w.x, z: w.z, r, kind }) : null; }
const _l = { x: 0, z: 0 };
/** Her place in the beach's frame, on foot here — else null. */
export function herLocal() { const p = here() && ctx.foot && ctx.foot.active && ctx.foot.pos; if (!p) return null; _l.x = p.x - ORIGIN.x; _l.z = p.z - ORIGIN.z; return _l; }
export const F_ = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
export const say = (text, sec = 2.6) => { const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, text, sec); };
export const walking = () => { const F = F_(); return !!F && ctx.state === "footRun" && F.phase === "walk" && !ctx.dialogOpen; };
export function fail(id, e) { if (!C.err) C.err = id + ": " + String((e && e.stack) || e).slice(0, 400); console.error("[deadsea]", id, e); }

/** The place's own pieces: build(root) → { tick?(dt, t, her), dispose?() } */
export function addPiece(name, build) { C.pieces.push({ name, build }); }
on("town:enter", e => {
    if (!e || e.town !== TOWN || !ctx.scene) return;
    down();
    const g = C.root = new THREE.Group(); g.name = "EinKvetch"; g.position.set(ORIGIN.x, 0, ORIGIN.z); ctx.scene.add(g); C.t = 0; C.spin = 0;
    for (const p of C.pieces) { try { C.parts.push(Object.assign({ name: p.name }, p.build(g) || {})); } catch (err) { fail(p.name, err); } }
    g.updateMatrixWorld(true);
    emit("deadsea:in", {});
});
function down() {
    if (!C.root) return;
    if (C.swim) swim(false, true);
    for (const p of C.parts) { try { if (p.dispose) p.dispose(); } catch (e) { fail(p.name, e); } }
    C.parts = []; freeTree(C.root); C.root = null;
}
on("town:leave", e => { if (!e || !e.town || e.town === TOWN) down(); });
on("title", down);
hook("tick", dt => {
    if (!C.root || !here()) return;
    dt = dt || 1 / 60; C.t += dt;
    const p = herLocal();
    if (p) dressCode(p, dt);
    for (const q of C.parts) if (q.tick) { try { q.tick(dt, C.t, p); } catch (e) { fail(q.name, e); q.tick = null; } }
    const F = F_(); if (F && /car/i.test(F.goal || "")) F.goal = "";
    if (F && F.chatT < 0.5) { F.chatT = 24 + Math.random() * 20; if (walking()) say(pick(SAY.stroll), 2.6); }          // (the street's small talk is about finding a car)
});

// ── 👗 the swim dress: on by itself when she comes near the water, off again at the promenade ──
for (const k of Object.keys(SWIM)) if (!pieceById(SWIM[k].id)) PIECES.push(SWIM[k]);
export function swim(on, quiet = false) {
    const F = F_(), o = F && F.lulu && F.lulu.obj;
    C.swim = !!on; C.dressed = o || null; if (o && F.chatT != null) F.chatT = Math.max(F.chatT, 9);
    if (!o) return;
    try { const now = ctx.clothes && ctx.clothes.current ? ctx.clothes.current() : {}; dress(o, on ? { top: SWIM.top.id, skirt: SWIM.skirt.id, tights: SWIM.tights.id, shoes: SWIM.shoes.id, jw: now.jw } : now); } catch (e) { fail("dress", e); }
    if (!quiet) { say(pick(on ? SAY.change : SAY.back), 2.6); C.spin = 0.5; }
}
function dressCode(p, dt) {
    const F = F_(); if (!F || !F.lulu) return;
    if (C.swim && C.dressed !== F.lulu.obj) swim(true, true);          // (a new figure of hers: out of a room, off the title)
    if (F.phase !== "walk") return;
    if (!C.swim && p.z < SHORE + 9 && !shut()) swim(true);
    else if (C.swim && p.z > -7.5 && !(ctx.deadsea.debug.M && ctx.deadsea.debug.M.over)) swim(false);
    if (C.spin > 0) { C.spin -= dt; F.lulu.obj.rotation.y += Math.max(0, C.spin) * dt * 26; }
}

// ── getting there ──
export async function go(where = "stop") {
    if (C.going || !ctx.town || !SWITCH.on) return false;
    const at = typeof where === "string" ? SPOTS[where] || SPOTS.stop : where;
    C.going = true;
    try {
        await ctx.town.load(TOWN);
        if (ctx.foot && ctx.foot.active && ctx.foot.end) ctx.foot.end("test");
        if (ctx.town.active) ctx.town.leave("reset");
        if (ctx.state !== "playing") setState("playing");
        const w = toWorld(at.x, at.z);
        if (!ctx.town.enter({ town: TOWN, at: { x: w.x, z: w.z, h: at.h || 0 }, speed: 0 })) return false;
        if (ctx.foot && ctx.foot.start) ctx.foot.start("droveOff", { noCar: true, line: pick(SAY.arrive) });
        ctx.car.place(ORIGIN.x + 60, ORIGIN.z + 900, 0);          // (her car stayed in America: far out of sight)
        const F = F_();
        if (F && F.pos) { F.pos.set(w.x, 0, w.z); if (F.lulu) { F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = at.h || 0; } F.h = at.h || 0; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = at.h || 0; }
        return true;
    } catch (e) { fail("go", e); return false; } finally { C.going = false; }
}
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const dbg = () => Q.get("abroad") === "il" && Q.get("town") === TOWN;
const abroadS = () => (ctx.abroad && ctx.abroad.debug && ctx.abroad.debug.S) || null;
on("run:start", () => { const A = abroadS(); if (dbg() && A) A.at = TOWN; });
on("boot", () => {
    if (!SWITCH.on) return;
    const A = abroadS(); if (dbg() && A) A.at = TOWN;
    if (ctx.abroad && ctx.abroad.addDestination) ctx.abroad.addDestination({ id: TOWN, name: NAME, emoji: "🧂", line: ON_CARD, go: () => go(), start: () => go() });
    if (ctx.sherut && ctx.sherut.stop) ctx.sherut.stop({ id: TOWN, name: NAME, emoji: "🧂", line: "all the way down", land: ["desert", "sea"], go: () => go() });          // (il-road's real ride: she rides it here)
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "deadseaBus", r: 2.8, short: "RIDE",
        pos() { const p = herLocal(); if (!p || !ctx.abroad || Math.hypot(p.x - STOP.spot.x, p.z - STOP.spot.z) > 6) return null; return toWorld(STOP.spot.x, STOP.spot.z); },
        label: () => (ctx.sherut && ctx.sherut.on && ctx.sherut.rest() ? ctx.sherut.label() : "🚐 SHERUT · UP"), act: () => ride() });
    const b = ctx.foot && ctx.foot.bounds;
    if (b && b.free) b.free.push((x, z) => { if (!here()) return false; const l = toLocal(x, z); return l.z < 40 && l.z > -200 && Math.abs(l.x) < 130; });
    const P = ctx.pins;
    if (P && P.add) for (const [id, name, icon, s, good] of [
        ["water", "The water", "🌊", "water", "🌊 lie down in the sea. It holds you up · 📰 the paper · ✏️ Mrs. Bluma's crossword"],
        ["mud", "The mud", "🏺", "mud", "🏺 free mud, put on by hand · stand still when it's dry"],
        ["shower", "The shower", "🚿", "shower", "🚿 on the left"],
        ["kiosk", "The Lowest Kiosk on Earth", "🍦", "kiosk", "🍧 a popsicle · 🥪 a toast · 🏺 a jar of mud for home"],
        ["bus", "The sherut · up", "🚐", "stop", "🚐 Jerusalem, Tel Aviv, ✈️ the airport"]]) {
        P.add({ id: "deadsea:" + id, name, icon, cat: "town", town: TOWN, local: [SPOTS[s].x, SPOTS[s].z], essential: true, hidden: () => !here() });
        if (P.good) P.good("deadsea:" + id, good);
    }
});
let asking = false;
/** Where to? Every place the sherut knows, and the airport. */
export async function ride() {
    if (asking || !ctx.abroad) return "";
    asking = true;
    try {
        if (ctx.sherut && ctx.sherut.on && ctx.sherut.ask) return await ctx.sherut.ask("Sherut driver");
        const to = ctx.abroad.destinations().filter(d => d.id !== TOWN);
        const i = await choose("Sherut driver", "Going up? From here there is only up.", [...to.map(d => `${d.emoji || "🚐"} ${d.name}`), "✈️ Ben Gurion airport<small>your flight home</small>", "‹ Not now"], { emoji: "🚐", color: "#F9A825" });
        if (i >= 0 && i < to.length) { ctx.abroad.intercity(to[i].id); return to[i].id; }
        if (i === to.length) { ctx.abroad.sherut(); return "airport"; }
        return "no";
    } finally { asking = false; }
}
ctx.deadsea = {
    get on() { return seaOn(); }, name: NAME, town: TOWN, in: here, go, toWorld, toLocal, shut,
    get swim() { return C.swim; }, spots: SPOTS,
    debug: { SWITCH, C, S, SPOTS, ride, swimOn: swim, herLocal },
};
void saveSoon;
