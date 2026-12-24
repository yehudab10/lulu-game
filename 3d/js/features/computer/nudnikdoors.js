// features/computer/nudnikdoors.js — 🤖 two of the Nudnik's machines that open something for HER (roadmap 118): a townhouse's GARAGE DOOR (up it goes, the family comes to look at it, and the house behind them is
// hers to walk into: features/homes, with all of burglary's own rules) and the GALLERY'S ALARM (it falls asleep: the next time she swaps a picture there's a longer warning — features/gallery/crook.js). No coins in either.
// Everybody near sees the door go up and the alarm sleep (nudnikmates.js tells them; no other message).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { garageInsideMaterial } from "../town/facade.js";
import { NW } from "./nudnikwords.js";

export const G = { up: 1.6, stay: 150, side: 2.7, w: 2.8, h: 2.3, look: 14 };          // seconds it takes to roll up · how long it stays up · the garage is this far to the side of the front door · its size · how long the family stares at it
export const D = { doors: [], cap: null, capUntil: 0, live: () => false };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } }, pick = a => a[Math.floor(Math.random() * a.length)], town = () => safe(() => (ctx.town.active ? ctx.town.id : ""), "");

// ── the garage door ──
/** Where a townhouse's garage is (x, z in front of its door, n: which way it looks). */
export const garageOf = h => ({ x: h.door.x - h.nz * G.side, z: h.door.z + h.nx * G.side, nx: h.nx, nz: h.nz, home: h.key });
const houses = () => safe(() => ctx.homes.debug.HS.homes, []).filter(h => h.model === "town_townhouses" && h.town === town());
/** Not one of hers or another player's, not one with a story of its own, and never people who have little. */
const fair = h => !h.menu && !safe(() => ctx.homes.homes()[h.i].status, null) && safe(() => ctx.homes.who(h.key).money, "tight") !== "tight";
export function nearGarage(p, ok = fair, r = 3.6) { let b = null, m = r; for (const h of houses()) { const g = garageOf(h), q = Math.hypot(g.x + g.nx * 0.8 - p.x, g.z + g.nz * 0.8 - p.z); if (q < m && !D.doors.some(d => d.home === h.key) && ok(h)) { m = q; b = g; } } return b; }
/** Up it goes. hers: she may walk in. */
export function open(g, hers = false) {
    if (!g || !ctx.scene || D.doors.some(d => d.home === g.home)) return null; const m = new THREE.Group(), K = new Kit(), inside = new THREE.Mesh(new THREE.PlaneGeometry(G.w, G.h), garageInsideMaterial());
    K.box(G.w, G.h, 0.05, "#ECEFF1", 0, -G.h / 2, 0); for (let i = 1; i < 5; i++) K.box(G.w, 0.03, 0.06, "#B6BEC4", 0, -G.h * i / 5, 0.005); K.box(0.4, 0.05, 0.08, "#78909C", 0, -G.h + 0.25, 0.02); const leaf = new THREE.Group(); leaf.add(K.build("GarageLeaf")); leaf.position.set(0, G.h, 0.06); inside.position.set(0, G.h / 2, 0.02);
    m.add(inside, leaf); m.position.set(g.x + g.nx * 0.12, safe(() => ctx.town.groundY(g.x, g.z), 0), g.z + g.nz * 0.12); m.rotation.y = Math.atan2(g.nx, g.nz); m.name = "NudnikGarage"; ctx.scene.add(m); const d = Object.assign({}, g, { m, leaf, t: 0, k: 0, hers }); D.doors.push(d); tone(110, 1.2, "sawtooth", 0.03, 160); return d;
}
const drop = d => { d.m.removeFromParent(); d.m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); D.doors.splice(D.doors.indexOf(d), 1); };
/** The one she opened, and stands at. */
export const mine = () => { const p = ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : null; return (p && D.doors.find(d => d.hers && d.t > G.up && d.t < G.stay && Math.hypot(d.x + d.nx * 0.8 - p.x, d.z + d.nz * 0.8 - p.z) < 2.4)) || null; };
export function walkIn(d = mine()) { if (!d || !safe(() => ctx.homes.enter(d.home, "sneak", "door"), false)) return false; D.entered = d.home; d.hers = false; return true; }
on("homes:enter", e => { if (!e || D.entered !== e.key) { D.entered = null; return; } D.entered = null; setTimeout(() => { D.looked = safe(() => ctx.homes.distract(G.look, pick(NW.garage)), 0); }, 400); });

// ── the gallery's alarm ──
export function nearAlarm(p) { const d = safe(() => ctx.art.debug.door(), null); return d && !safe(() => ctx.art.lulled, false) && Math.hypot(d.x - p.x, d.z - p.z) < 3 ? { key: "alarm:nu", x: d.x, z: d.z, y: 2.6, nx: d.nx, nz: d.nz } : null; }
/** A red bell box over the gallery's door, in a nightcap. */
function cap() {
    const d = safe(() => ctx.art.debug.door(), null), want = !!d && D.live() && (safe(() => ctx.art.lulled, false) || D.capUntil > (ctx.time || 0)); if (!want) { if (D.cap) { D.cap.removeFromParent(); D.cap = null; } return; } if (D.cap) return;
    const K = new Kit(); K.box(0.5, 0.36, 0.16, "#D84343", 0, 0, 0.08).cyl(0.13, 0.13, 0.06, "#F2F2F2", 0, -0.02, 0.18, { rx: Math.PI / 2 }, 18).box(0.07, 0.014, 0.02, "#2b1b2e", -0.055, 0, 0.215, { rz: 0.15 }).box(0.07, 0.014, 0.02, "#2b1b2e", 0.055, 0, 0.215, { rz: -0.15 }).cone(0.2, 0.42, "#5C6BC0", 0.05, 0.36, 0.1, { rz: -0.35 }).ball(0.06, "#fff", 0.14, 0.56, 0.1).box(0.42, 0.07, 0.2, "#fff", 0, 0.19, 0.09);
    const g = D.cap = new THREE.Group(); g.add(K.build("SleepyAlarm")); g.position.set(d.x + d.nx * 0.12 + d.ux * 1.15, 2.75, d.z + d.nz * 0.12 + d.uz * 1.15); g.rotation.y = Math.atan2(d.nx, d.nz); g.name = "SleepyAlarm"; ctx.scene.add(g);
}
export function lull() { safe(() => ctx.art.lull(), false); cap(); [392, 330, 262].forEach((f, i) => tone(f, 0.3, "sine", 0.07, 0, i * 0.28)); }

/** Somebody else did it: the same picture here. */
export function show(t, q) { if (t === "garage") { const g = nearGarage(q, () => true, 6); if (g) open(g); return true; } if (t === "alarm") { D.capUntil = (ctx.time || 0) + 120; cap(); return true; } return false; }
export function wire(live) {
    D.live = live; if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "nudnikgarage", r: 2.4, short: "GO IN", pos: () => { const d = mine(); return d && !ctx.dialogOpen ? { x: d.x + d.nx * 0.8, z: d.z + d.nz * 0.8 } : null; }, label: () => "🤫 " + NW.garageIn, act: () => walkIn() });
}
hook("hud", dt => {
    dt = dt || 0.033; for (const d of D.doors.slice()) { d.t += dt; const down = d.t > G.stay, k = Math.max(0, Math.min(1, down ? 1 - (d.t - G.stay) / G.up : d.t / G.up)); if (k !== d.k) { d.k = k; d.leaf.scale.y = 1 - 0.9 * k; } if (d.t > G.stay + G.up) drop(d); }
    if (D.cap) D.cap.rotation.z = Math.sin((ctx.time || 0) * 1.7) * 0.05; if ((D.next = (D.next || 0) - dt) < 0) { D.next = 0.6; if (ctx.scene) cap(); }
});
on("town:leave", () => { for (const d of D.doors.slice()) drop(d); if (D.cap) { D.cap.removeFromParent(); D.cap = null; } D.capUntil = 0; });
