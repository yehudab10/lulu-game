// features/computer/nudnikalarm.js — 🤖 the Nudnik sings to the GALLERY'S ALARM (roadmap 118): it falls asleep, in a nightcap, and her next picture swap goes without it: a longer warning, no bell, no guard
// (features/gallery/crook.js). No coins in it. Everybody near sees it sleep (nudnikmates.js tells them; no other message).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";

export const D = { cap: null, capUntil: 0, live: () => false };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };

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
export function show(t, q) { if (t === "alarm") { D.capUntil = (ctx.time || 0) + 120; cap(); return true; } return false; }
export function wire(live) { D.live = live; }
hook("hud", dt => { dt = dt || 0.033; if (D.cap) D.cap.rotation.z = Math.sin((ctx.time || 0) * 1.7) * 0.05; if ((D.next = (D.next || 0) - dt) < 0) { D.next = 0.6; if (ctx.scene) cap(); } });
on("town:leave", () => { if (D.cap) { D.cap.removeFromParent(); D.cap = null; } D.capUntil = 0; });
