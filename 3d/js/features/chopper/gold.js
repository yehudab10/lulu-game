// features/chopper/gold.js — ✨ GOLD EVERYTHING (roadmap 102, step 3): Big Mottel dips her car (features/carcare's body shop: one more tile on his card), his
// brother delivers a toilet that knows her name, the Maven Bar has a case. All sinks. The car: heavier (it shows: slower, wider in a bend), a cop looks
// twice, a thief thinks once, and every knock leaves a scratch that shows the car it was.
import * as THREE from "three";
import { ctx, emit, pick, on } from "../../core/ctx.js";
import { saveSoon, store, wallet } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { Bag } from "../works/parts.js";
import { tone } from "../interiors/fx.js";
import { SWITCH, GOLD, L } from "./data.js";
import { hourNow } from "../../core/daytime.js";

const G = store("chopper"), GC = new THREE.Color(GOLD.hex), RUB = new THREE.Color("#8E867A"), _c = new THREE.Color();
export const on_ = () => SWITCH.on;
/** What gold does to how a car drives (carcare/index.js › mods). */
export const weigh = (m, c) => (c.gold ? { grip: m.grip * GOLD.grip, top: m.top * GOLD.top } : m);
/** The paint is gold now: rub 0…3 = how much of the old car shows through. mats: the body's own materials (carcare/look.js › bodyMats). */
export function gild(mats, rub = 0) {
    _c.copy(GC).lerp(RUB, Math.min(3, rub) * GOLD.fade); const hex = _c.getHex();
    for (const m of mats) { const u = m.userData, dark = /Dark/.test(m.name) ? 0.72 : /Light/.test(m.name) ? 1.12 : 1; u.base = _c.clone().multiplyScalar(dark).getHex(); u.tint = m.color.getHex(); u.rough = 0.24 + rub * 0.09; u.metal = 0.78 - rub * 0.12; if (m.emissive) { m.emissive.setHex(0x6A4300); m.emissiveIntensity = 0.5 - rub * 0.1; } } return hex;
}
/** Big Mottel's two tiles, below the dents: plate it / polish it, and his brother's toilet. */
export function tiles(c, art, say, done) {
    if (!SWITCH.on) return []; const buy = (kind, n, f) => () => { const r = buyExtra("chopper", kind, n); if (r.ok) { f(); saveSoon(); tone(1319, 0.2, "triangle", 0.08); done(); } return r; };
    return [
        { id: "gold", icon: art("star"), name: c.gold ? L.gold.polish : L.gold.plate, price: c.gold ? GOLD.polish : GOLD.plate, desc: c.gold ? L.gold.polishDesc : L.gold.plateDesc, state: () => (c.gold && !c.rub ? "na" : "buy"), act: () => say(L.gold.shiny),
            buy: buy(c.gold ? "polish" : "goldplate", c.gold ? GOLD.polish : GOLD.plate, () => { const first = !c.gold; c.gold = 1; c.rub = 0; if (first) emit("gold:plated", {}); say(pick(first ? L.gold.dipped : L.gold.polished)); }) },
        ...(G.toilet || !homes().length ? [] : [{ id: "toilet", icon: art("crown"), name: L.gold.toilet, price: GOLD.toilet, desc: L.gold.toiletDesc, state: () => (G.toilet ? "na" : "buy"), act: () => say(pick(L.gold.coming)), buy: buy("goldtoilet", GOLD.toilet, () => { G.toilet = 1; emit("gold:toilet", {}); say(pick(L.gold.coming)); }) }]),
    ];
}
const homes = () => { try { return (ctx.realestate && ctx.realestate.owned && ctx.realestate.owned()) || []; } catch (e) { return []; } };
/** Every knock leaves a scratch (carcare:dent). */
on("carcare:dent", e => { const c = e && ctx.carcare && ctx.carcare.cond(e.key); if (c && c.gold && (c.rub || 0) < 3) { c.rub = (c.rub || 0) + 1; saveSoon(); const me = ctx.car; if (me && Math.random() < 0.6 && ctx.phone && c.rub === 3 && ctx.phone.text) ctx.phone.text({ from: "BIG MOTTEL", emoji: "🔧", msg: L.gold.worn, dur: 5 }); } });

// ── the toilet ──
const nameNow = () => { try { const n = String((ctx.player && ctx.player.label && ctx.player.label()) || "Lulu"); return /#/.test(n) ? "Lulu" : n; }          // (a name with a number is the one the game gave out, not hers)
     catch (e) { return "Lulu"; } };
/** The hour outside her window (the sky's), not the phone's: it said good morning at midnight. */
const skyHour = () => { const h = hourNow(); return h != null ? Math.floor(h) : new Date().getHours(); };
/** What it says to her: the hour, her purse, her week. */
export function greeting(o = {}) {
    const n = o.name || nameNow(), h = o.hour != null ? o.hour : skyHour(), c = o.coins != null ? o.coins : wallet.coins, T = L.gold.talk, k = c < 50 && !o.any ? "poor" : (o.trips != null ? o.trips : G.trips) > 0 && (o.dice != null ? o.dice : Math.random()) < 0.3 ? "flew" : h < 5 ? "late" : h < 12 ? "morning" : h < 18 ? "day" : "evening"; return pick(T[k]).replace("{n}", n);
}
/** In a home she owns, on a small podium in the living room: it didn't fit through the bathroom door (realestate/house.js calls this as it builds). */
export function house(rt, at) {
    if (!SWITCH.on || !G.toilet) return null; const b = new Bag(), g = GOLD.hex, d = "#B8862B", m = { m: "shiny" };
    b.cyl(0.92, 1.0, 0.14, "#AD1457", 0, 0.07, 0, {}, 28); b.cyl(0.8, 0.84, 0.08, "#D81B60", 0, 0.17, 0, {}, 28); b.torus(0.94, 0.025, g, 0, 0.15, 0, { rx: Math.PI / 2, m: "shiny" }, Math.PI * 2, 28);
    b.cyl(0.2, 0.26, 0.3, g, 0, 0.36, 0.04, m, 18); b.cyl(0.32, 0.2, 0.22, g, 0, 0.6, 0.08, m, 20); b.torus(0.28, 0.05, d, 0, 0.73, 0.08, { rx: Math.PI / 2, sy: 1.12, m: "shiny" }, Math.PI * 2, 22); b.box(0.6, 0.52, 0.24, g, 0, 0.92, -0.3, m); b.box(0.66, 0.06, 0.3, d, 0, 1.2, -0.3, m); b.ball(0.05, "#FFFFFF", 0.2, 1.05, -0.17, { m: "glow" }, 8); b.box(0.12, 0.03, 0.05, d, -0.2, 1.08, -0.16, m);
    for (const s of [-1, 1]) { b.cyl(0.03, 0.03, 0.8, g, s * 1.25, 0.4, 0.75, m, 10); b.ball(0.06, g, s * 1.25, 0.84, 0.75, m, 10); } b.torus(1.25, 0.03, "#C2185B", 0, 0.92, 0.75, { sx: 1, sy: 0.32 }, Math.PI, 20);
    const o = b.build("GoldToilet", { shadow: true }); for (const c of o.children) if (rt.own && c.geometry) rt.own(c.geometry); const lid = new THREE.Group(), lb = new Bag(); lb.cyl(0.33, 0.33, 0.045, g, 0, 0.02, 0.28, { sz: 1.1, m: "shiny" }, 22); lb.torus(0.2, 0.012, "#FFF3C4", 0, 0.05, 0.28, { rx: Math.PI / 2, m: "glow" }, Math.PI * 2, 20); lid.add(lb.build("GoldLid")); lid.position.set(0, 0.76, -0.2); o.add(lid);
    // (a room has no sky to shine back: this gold is lit a little from inside)
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.35, emissive: "#7A5200", emissiveIntensity: 0.55, name: "GoldIndoors" }); if (rt.own) rt.own(gm); o.traverse(q => { if (q.isMesh && q.material.name === "DecorShiny") q.material = gm; });
    const s = Math.cos(at.ry || 0) < 0 ? -1 : 1; o.position.set(at.x, 0, at.z); o.rotation.y = at.ry || 0; rt.add(o); if (rt.cols) rt.cols.push({ id: "goldtoilet", x0: at.x - 0.85, x1: at.x + 0.85, z0: at.z - (s < 0 ? 0.6 : 0.8), z1: at.z + (s < 0 ? 0.8 : 0.6), on: true });
    let open = 0, want = 0, hold = 0; const tick = dt => { if (hold > 0 && (hold -= dt) <= 0) want = 0; open += (want - open) * Math.min(1, dt * 5); lid.rotation.x = -1.75 * open; };
    rt.hot({ id: "goldtoilet", x: at.x, z: at.z + s * 1.0, r: 1.2, label: L.gold.hot, action: () => { want = 1; hold = 5; [523, 659, 784].forEach((f, i) => tone(f, 0.18, "triangle", 0.07, 0, i * 0.09)); rt.bubble(greeting(), o, 4.4); emit("gold:hello", {}); } });
    return tick;
}
export const debug = { G, GOLD };
