// features/broadway/mishaps.js — 🐁 NO TWO NIGHTS ALIKE: each performance's small disasters, rolled from its number (clock.js › dice), so the whole
// house laughs at the same one. A show says in its score what can go wrong where: S.can = { lead, late (who dances behind), stuck: [piece, t, d], mouse: t,
// power: t, sneeze: [t, …] }. Three nights in four something does.
import { dice } from "./clock.js";

export const KINDS = ["late", "stuck", "mouse", "sneeze", "power"];
/** What the usher says about it before the curtain (it always comes out). */
export const NOTE = {
    late: "Tonight one of the dancers is my nephew. He learned it this morning. From a different show.",
    stuck: "The scenery's been oiled. Not all of it. You'll see which.",
    mouse: "We do NOT have a mouse. If you see a mouse, it's in the cast.",
    sneeze: "The lead has a cold. She says it's art. It's a cold.",
    power: "If the lights go out, stay in your seat. It's not the ending. It's the electric bill.",
};
export function tonight(n) { const r = dice(n, "mishap"); return r < 0.25 ? null : KINDS[Math.min(KINDS.length - 1, Math.floor((r - 0.25) / 0.75 * KINDS.length))]; }

export function setup(st, kind) {
    const C = st.S.can || {}, K = st.K; st.mishap = kind; if (!kind) return;
    if (kind === "mouse" && C.mouse) { const g = new K.THREE.Group(), B = new K.Bag(); B.ball("#8D8D95", 0, 0.09, 0, 0.1, { sz: 1.5, sy: 0.85, seg: 10 }).ball("#8D8D95", 0, 0.12, 0.17, 0.065, { seg: 9 }).ball("#F2B6C0", 0.05, 0.19, 0.15, 0.035, { sz: 0.4, seg: 8 }).ball("#F2B6C0", -0.05, 0.19, 0.15, 0.035, { sz: 0.4, seg: 8 }).ball("#1B1418", 0, 0.12, 0.235, 0.015, { seg: 6 }).cyl("#F2B6C0", 0, 0.08, -0.25, 0.01, 0.26, { rx: Math.PI / 2 - 0.3, seg: 5 }); g.add(B.mesh(K.own)); g.visible = false; st.g.add(g); st.mouse = g; }
}
/** Which second of its own life piece id is at (a stuck one stands still, then has to be kicked). */
export function pieceT(st, id, t) { const q = st.mishap === "stuck" && st.S.can && st.S.can.stuck; if (!q || q[0] !== id) return t; const u = t - q[1]; if (u < 0 || u > q[2] + 2) return t; const held = q[1] + 0.55; return u < 0.55 ? t : u < q[2] ? held + 0.03 * Math.sin(u * 21) * (Math.sin(u * 2.2) > 0 ? 1 : 0) : held + (u - q[2]) / 2 * (q[2] + 1.45); }
/** Beats behind (the nephew). */
export const lateBy = (st, id) => (st.mishap === "late" && st.S.can && st.S.can.late === id ? 1.5 : 0);
export function tick(st, t, dt, jump) {
    const C = st.S.can || {}, k = st.mishap; st.power = null; if (!k) return;
    const now = (at, key) => { if (!jump && t >= at && t - dt < at + 0.05 && !st["_" + key + at]) { st["_" + key + at] = 1; return true; } if (t < at - 1) st["_" + key + at] = 0; return false; };
    if (k === "stuck" && C.stuck) { const [, a, d] = C.stuck; if (now(a + 0.6, "s")) st.hear("creak"); if (now(a + 2, "s")) st.hear("creak"); if (now(a + d, "s")) { st.hear("slam"); st.laugh(1.8); } if (now(a + 1.5, "l")) st.laugh(1.4); }
    if (k === "power" && C.power) { const u = t - C.power; if (u > -0.1 && u < 6.5) { st.power = u < 0.15 ? 0.3 : u < 5.6 ? 0.05 : Math.min(1, (u - 5.6) / 0.25 * (Math.sin(u * 60) > -0.4 ? 1 : 0.2)); st.torch = u < 5.6; } else st.torch = false; if (now(C.power, "p")) { st.hear("wah"); st.gasp(1.2); } if (now(C.power + 1.2, "q")) st.aside("Mr. Fein (the usher)", "Go on, go on! I've got a flashlight!", 2.4); }
    if (k === "sneeze") for (const a of C.sneeze || []) if (now(a, "z")) { const p = st.A[C.lead]; if (p) p.p.act("facepalm", 0.9); st.hear("sneeze"); st.aside(p ? p.c.name : "", "Ah… ah… CHOO!", 1.3, p && p.c.ink); st.laugh(1.2); }
    if (k === "mouse" && st.mouse) { const u = (t - C.mouse) / 4.6, m = st.mouse; m.visible = u > 0 && u < 1; if (m.visible) { const x = 5.8 - 11.6 * (u < 0.45 ? u / 0.45 * 0.5 : u < 0.6 ? 0.5 : 0.5 + (u - 0.6) / 0.4 * 0.5), stop = u >= 0.45 && u < 0.6; m.position.set(x, -0.4 + (stop ? 0 : 0.02 * Math.abs(Math.sin(t * 25))), 6.0); m.rotation.y = stop ? Math.PI : -Math.PI / 2; m.scale.setScalar(1.5); for (const id in st.A) { const a = st.A[id], d = Math.abs(a.p.obj.position.x - x); if (d < 0.5 && !a.p.action && st.S.cast[id]) a.p.act("hop"); } } if (now(C.mouse + 0.4, "m")) { st.hear("squeak"); st.laugh(3.2); } }
}
