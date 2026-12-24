// features/bossnap/seen.js — 👀 THE SAME MAN ON EVERY SCREEN: a friend in the same office who isn't in the meeting doesn't see her own boss at his desk. She sees hers do what the other one's does: he rolls to the
// table, the guests are there, his arms go where her friend has them; then he is carried past (carry.js: strangers see that part too), and he's back in his chair.
//   d.x.bn (duo.js), its first field "" when nobody else is in it; only sent while a friend is in that office.
import { ctx, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { AT, SEAT_Y } from "../corporate/room.js";
import { disposeObj } from "../decor/props.js";
import { N, prepare, guests, clear, CHAIR, SHADE, REST, at, reach, HEAD } from "./play.js";
import * as DUO from "./duo.js";
import * as CARRY from "./carry.js";
import { BOSS } from "./words.js";
import * as THREE from "three";

const _w = new THREE.Vector3();
/** on: what's being shown · uid: whose scene */
export const V = { on: null, t: 0, sent: false };
const mateIn = co => { try { return ctx.party.members().filter(u => u !== ctx.party.uid && DUO.near(u, co)); } catch (e) { return []; } };
/** What a friend here is doing with him: { uid, m: ride | table | out | lift, A, B, near } | null */
function theirs(co) {
    if (!ctx.group || !ctx.group.roaming) return null;
    for (const u of mateIn(co)) { const a = DUO.raw(u); if (!a || a[1] !== co || a[0] === ctx.party.uid) continue; const m = DUO.MODES[a[14] | 0]; if (!m) continue; return { uid: u, m, A: DUO.arm(a, 5), B: DUO.arm(a, 7), near: DUO.near(u, co) }; }
    return null;
}
function begin(rt, co) {
    const own = N.rt === rt && N.mode === "chair"; if (!own) prepare(rt, co); if (N.rt !== rt || !N.boss) return; const o = N.boss.rec.p.obj, junk = new THREE.Group(); rt.add(junk);
    const S = V.on = { rt, co, own, m: "", junk, seat: CHAIR(), shade: SHADE(), off: [], people: null, A: { u: REST.A[0], v: REST.A[1] }, B: { u: REST.B[0], v: REST.B[1] }, x: o.position.x, z: o.position.z, h: o.rotation.y, src: null };
    S.seat.visible = S.shade.visible = false; junk.add(S.seat, S.shade); N.mode = "seen"; N.seen = pose;
}
function end() {
    const S = V.on; if (!S) return; V.on = null; N.seen = null; const rt = S.rt; if (!rt.disposed) {
        for (const f of S.off) f(); drop(S); S.junk.removeFromParent(); const st = N.boss, p = st.rec.p.obj, C = AT.corner, A = N.aide; p.visible = true; p.position.set(C.x, SEAT_Y, C.z); p.rotation.set(0, C.ry, 0); st.rec.pose = { sit: true };
        if (S.own) N.mode = "chair"; else { N.lids(); N.mode = ""; for (const q of [st, A]) if (q) { q.busy = false; q.cur = null; q.rec.p.idleRole = null; } }
    } disposeObj(S.seat); disposeObj(S.shade);
}
function drop(S) { for (const q of S.people || []) { q.p.obj.removeFromParent(); const i = S.rt.people.indexOf(q); if (i >= 0) S.rt.people.splice(i, 1); delete S.rt.byId[q.id]; } S.people = null; }
/** Called by the room after it has posed him (play.js › sleeping). */
function pose(p, dt) {
    const S = V.on, q = S && S.src; if (!q) return; const e = 1 - Math.exp(-dt * 9), o = p.obj; o.visible = q.m !== "lift"; S.seat.visible = q.m === "ride" || q.m === "out"; let lift = 0, tip = 0, back = 0.72;
    if (q.m === "table") { S.x = HEAD.x; S.z = HEAD.z; S.h = Math.PI / 2; back = 0.36; for (const [h, a] of [[S.A, q.A], [S.B, q.B]]) { h.u += (a[0] - h.u) * e; h.v += (a[1] - h.v) * e; } }
    else if (q.pose) { S.x = q.pose.x; S.z = q.pose.z; S.h = q.pose.h; lift = 0.14; tip = q.tip; }
    else if (q.m === "ride" && q.near) { const h = q.near[4] / 100, x = q.near[2] / 100 + Math.sin(h) * back, z = q.near[3] / 100 + Math.cos(h) * back; S.x += (x - S.x) * e; S.z += (z - S.z) * e; S.h += Math.atan2(Math.sin(h - S.h), Math.cos(h - S.h)) * e; }
    o.position.set(S.x, SEAT_Y + lift, S.z); o.rotation.set(0, S.h, tip); S.seat.position.set(S.x, lift, S.z); S.seat.rotation.set(0, S.h, tip);
    if (q.m === "table") { o.updateWorldMatrix(true, false); reach(p, false, at(S.A.u, S.A.v, _w)); reach(p, true, at(S.B.u, S.B.v, _w)); }
    const n = q.near; S.shade.visible = !!n && q.m !== "lift"; if (n) S.shade.position.set(n[2] / 100, 1.66, n[3] / 100);
}
hook("hud", dt => {
    dt = dt || 0.016; const rt = ctx.state === "interior" ? current() : null, ok = rt && !rt.disposed && rt.ready && rt.def && rt.def.id === "corpOffice", co = ok ? rt.data.co : "";
    // her own scene, seen by a friend who's in the office with her (duo.js sends it already when the two of them play it)
    if (N.on && !DUO.D.on && ctx.group && ctx.group.roaming) { if ((V.t -= dt) <= 0) { V.t = 0.12; const see = mateIn(N.co).length > 0; if (see || V.sent) DUO.show(see ? N : null); V.sent = see; } } else if (V.sent) { V.sent = false; if (!DUO.D.on) DUO.show(null); }
    if (V.on && (V.on.rt !== rt || V.on.rt.disposed)) end(); if (!ok || !BOSS[co] || !ctx.bossnap.on) return; CARRY.stand(rt, co); if (N.on) { if (V.on) end(); return; }
    const c = CARRY.carried(), q = theirs(co), src = c ? { m: "out", pose: c.pose, tip: c.tip.x * 0.16, near: q && q.near } : q; if (!src) { if (V.on && (V.on.gone = (V.on.gone || 0) + dt) > 1.2) end(); return; }
    if (!V.on) { if (rt.busy && !rt.mode) return; if (ctx.dialogOpen) return; begin(rt, co); } const S = V.on; if (!S) return; S.gone = 0; S.src = src;
    if (S.m !== src.m) { S.m = src.m; if (src.m === "table" && !S.people) { S.off = clear(N.boss, N.aide); S.people = guests(rt, BOSS[co]); } if (src.m !== "table" && src.m !== "ride") drop(S); }
});
