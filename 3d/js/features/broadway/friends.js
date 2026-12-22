// features/broadway/friends.js — 👯 WHO ELSE IS UP THERE: what everybody in the house sees when another player is in the show. Nothing is sent for it: her
// place in the room is shared anyway (together/rooms.js), and the few bits a room may add of its own say WHAT she is up there; the rest (where the actor
// would stand, his steps on this beat) every phone knows from the same score at the same second. So somebody who walks in at half-time sees it too.
import { force } from "./clock.js";
import { H } from "./data.js";
import { pose, apply } from "./dance.js";
import { beatAt } from "./stage.js";
import { PARTS } from "./parts.js";
import { RUNGS } from "./career.js";

/** bits of a room's own (64 … 8192): 1–4 = the parts from "row" to "lead" at the real curtain · 6 = pulled up into the finale's line · 7 = the bus's private show
 *  (nobody else sees it) ; then: she's out of step · the hook has her · how she gets out of a mishap (2 bits). */
const LINE = 6, PRIVATE = 7, OOPS = 512, HOOK = 1024, TRICKS = ["", "big", "dry", "sweet"];
export const TRICK = { big: "spin", dry: "still", sweet: "smile" };
export function shareBits(rt) {
    const B = rt.data.bw; if (!B) return 0; const r = B.role; if (!r) return B.up && B.up.on ? LINE * 64 : 0; if (!r.real) return PRIVATE * 64;
    return Math.max(1, Math.min(4, r.rung - 1)) * 64 + (r.play.oops > 0 ? OOPS : 0) + (r.pull != null ? HOOK : 0) + (r.trick && r.trick.t < 1.6 ? Math.max(0, TRICKS.indexOf(r.trick.k)) * 2048 : 0);
}

/** Person p does what the actor a would do now: his marks, his steps, his gestures. r (kept by the caller) = { trick, g, pull }. After the stage is set. */
export function standIn(st, a, p, r, oops, dt, mood = 1) {
    const q = a.p.obj, o = p.obj; o.position.copy(q.position); if (r.pull) o.position.x = Math.min(9.2, o.position.x + r.pull); o.rotation.y = q.rotation.y;
    let G = null; if (r.pull != null && r.pull > 0) G = pose("gasp", 3, 0, 1, false); else if (r.trick && (r.trick.t += dt) < 1.6) G = pose(TRICK[r.trick.k] || "still", r.trick.t * 1.9, 0, 1, false); else if (oops && a.w > 0) G = pose("shiver", (st.beat || 0) + 0.5, 3, 7, true); else if (a.w > 0 && a.mv) { const m = a.mv, b0 = st.beatAt(m.t0 + 0.02), b = st.beat != null && b0 != null ? st.beat - Math.round(b0) : (st.t - m.t0) * 1.7; G = pose(m.move, Math.max(0, b) * m.rate + m.off, m.i, m.n, m.flip); }
    if (G) { const w = oops ? 1 : Math.max(0.3, a.w); apply(p, G, w * mood); if (r.trick && r.trick.t < 1.6) { o.rotation.y += G.yaw; o.position.y += G.hop; } } else if (a.g && a.g !== r.g) { r.g = a.g; if (st.t - a.g.t < 1.2 && p.act) p.act(a.g.name, a.g.d); }
}
/** …and in the finale's line: the same steps as everybody, half a second behind. side = beside the usual spot (two were called up). → the pose */
export function inLine(st, p, t, side = 0) {
    const c = st.S.call; let m = null; for (const q of c.move) if (t >= q[0]) m = q; p.obj.position.set(c.x + side, H.stage, c.z); p.obj.rotation.y = Math.PI; if (!m) return null;
    const b0 = beatAt(st.S, m[0] + 0.02), b = Math.max(0, (st.beat || 0) - Math.round(b0 || 0) - 0.35), G = pose(m[1], b * (m[2] || 1), 3, 7, false); p.obj.position.x += -G.dx; p.obj.position.y += G.hop; p.obj.rotation.y += G.yaw; apply(p, G, 1); return G;
}

// ── on the others' screens ──
const UP = new Map();          // person → { who, in, off (the costume), r (standIn's), hook, at }
let deps = null; export const wire = d => { deps = d; };         // { wear, hook3d } (onstage.js: it reads this file too)
const drop = (p, u) => { if (u.off) u.off(); if (u.hook) u.hook.userData.drop(); UP.delete(p); };
/** The room's own word about another player (interiors › def.mate): after her usual pose. */
export function mate(rt, person, bits, dt) {
    const B = rt.data.bw, st = B && B.st, code = (bits >> 6) & 7, o = person.obj; let u = UP.get(person);
    if (!code || !st || (code < 5 && force.t)) { if (u) { drop(person, u); o.position.y = rt.groundAt(o.position.x, o.position.z); } if (code) o.position.y = -60; return; }
    if (code === PRIVATE) { if (u) drop(person, u); UP.set(person, { at: performance.now() }); o.position.y = -60; return; }            // (she's in the wings, as far as the house knows)
    if (code === LINE) { if (!u) UP.set(person, u = {}); u.at = performance.now(); u.who = null; let n = 0; for (const [q, w] of UP) { if (q === person) break; if (w.line) n++; } u.line = true; if (st.S.call) inLine(st, person, st.t, (n + (B.up && B.up.on ? 1 : 0)) * (st.S.call.x > 0 ? -0.95 : 0.95)); return; }
    const P = PARTS[st.S.id] && PARTS[st.S.id][RUNGS[code + 1].id], a = P && st.A[P.who]; if (!a) return;
    if (!u || u.who !== P.who || u.st !== st) { if (u) drop(person, u); UP.set(person, u = { who: P.who, st, in: a.p.obj.visible, off: deps.wear(person, P.wear), r: { trick: null } }); }
    u.at = performance.now(); const k = TRICKS[(bits >> 11) & 3]; if (k && !(u.r.trick && u.r.trick.t < 1.7)) u.r.trick = { k, t: 0 }; else if (!k && u.r.trick && u.r.trick.t >= 1.6) u.r.trick = null;
    const x = o.position.x, hooked = !!(bits & HOOK); u.r.pull = hooked ? Math.max(0.01, x - a.p.obj.position.x) : null; standIn(st, a, person, u.r, !!(bits & OOPS), dt);
    if (hooked && !u.hook) { u.hook = deps.hook3d(); st.g.add(u.hook); B.laughT = 2; } if (u.hook) { if (hooked) u.hook.position.set(o.position.x + 0.35, 0.75, a.p.obj.position.z - 0.35); else { u.hook.userData.drop(); u.hook = null; } }
    // (the same part as mine, or as somebody else's: side by side)
    let n = B.role && B.role.who === P.who ? 1 : 0; for (const [q, w] of UP) { if (q === person) break; if (w.who === P.who) n++; } o.position.x += n * 0.9; if (!u.in && !hooked) o.position.y = -60;
}
/** After the stage is set: the actor somebody stands in for stays in the wings. role = mine (it has hidden its actor already). */
export function taken(st, role) {
    const now = performance.now(), seen = {}; if (role && role.real) seen[role.who] = role.in;
    for (const [p, u] of UP) { if (now - u.at > 1500 || !p.obj.parent) { drop(p, u); continue; } if (!u.who || u.st !== st) continue; const a = st.A[u.who]; if (!a) continue; if (!(u.who in seen)) seen[u.who] = a.p.obj.visible; u.in = seen[u.who]; a.p.obj.visible = false; }
}
export const clearUp = () => { for (const [p, u] of UP) drop(p, u); };
export const debug = { UP };
