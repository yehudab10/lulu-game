// features/hands/body.js — 🙌 the hands you can see: each Lulu at her own corner, both arms on the thing, leaning in and shoving on the beat. Hers and everybody
// else's the same way, from the shared clock: nobody sends her pushing.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { mateFigure } from "../together/rooms.js";

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), HELD = new Map(), DUR = 900;
/** hold: { kind, q (0…9), off (s from the beat), lvl 0…1 (carry), high (how high the grip is, m) } → arms, back, legs of whoever holds on. */
function shape(H, t, g) {
    const near = Math.max(0, 1 - Math.abs(H.off) / 0.32), shove = H.q >= 2 ? near * near * (3 - 2 * near) : 0, up = Math.max(0.35, Math.min(1.5, H.high || 0.9));
    if (H.kind === "carry") {
        const l = H.lvl; g.armR = g.armL = -(0.5 + l * 1.15 + (l > 0.98 ? 0.9 : 0)); g.armRz = 0.1; g.armLz = -0.1; g.lean = 0.34 * (1 - l) - 0.12 * l; g.sway = Math.sin(t * 5.2) * 0.05 * (1.3 - l); return;
    }
    if (H.kind === "chain") { const u = near; g.armR = g.armL = -0.9 - 0.5 * u; g.turn = H.off < 0 ? 0.5 * u : -0.5 * u; g.armRz = 0.16; g.armLz = -0.16; g.lean = 0.1 * u; return; }
    g.armR = g.armL = -(0.85 + up * 0.62) - shove * 0.16; g.armRz = 0.09; g.armLz = -0.09;
    g.lean = H.q ? 0.34 + shove * 0.3 : 0.18; g.sway = H.q ? Math.sin(t * 23) * 0.012 * (0.4 + shove) : Math.sin(t * 1.4) * 0.03;
}
/** Both her hands on it, this frame. person: a core/people.js Person (hers, a friend's, a stranger's). */
export function grip(person, H) {
    const a = person.action; if (a && a.name === "hands") { a.H = H; a.t = Math.min(a.t, DUR / 2); return; }
    const n = { name: "hands", t: 0, dur: DUR, H }; n.fn = (k, t, g) => shape(n.H, t, g); person.action = n;
}
export function letGo(person) { const a = person && person.action; if (a && a.name === "hands") a.t = DUR - 0.2; }
/** A drawn figure (inside its own group, which her updates move) stands at this grip on this screen too. st: the group's record (party/remote.js poseWalker's `seated`). */
function put(st, person, w) {
    const ob = person.obj, pr = ob.parent; if (!pr) return; pr.updateMatrixWorld(); _v.set(w.x, w.y || 0, w.z); pr.worldToLocal(_v); ob.position.x = _v.x; ob.position.z = _v.z; if (w.y) ob.position.y = _v.y;
    pr.getWorldQuaternion(_q); _e.setFromQuaternion(_q, "YXZ"); ob.rotation.y = w.h - _e.y; st.seated = true;          // (she goes back to where her own updates put her by itself)
}
/** Everybody else at it: rows [{ uid, mp, pt, w: { x, z, h }, H }]. → how many were drawn at their corner. */
export function others(key, rows, rt = null) {
    let S = HELD.get(key); if (!S) HELD.set(key, S = new Map()); const seen = new Set(); let n = 0;
    const ghosts = {}; if (!rt && rows.some(r => r.mp) && ctx.mp && ctx.mp.eachGhost) ctx.mp.eachGhost((id, p, g) => { ghosts[id] = g; });
    for (const r of rows) {
        let st = null, person = null; const rc = !rt && r.pt && ctx.party && ctx.party.active && ctx.party.remoteCar ? ctx.party.remoteCar(r.pt) : null;
        if (rt) { person = (r.pt && mateFigure(r.pt)) || (r.mp && mateFigure("mp:" + r.rid)) || null; st = {}; } else if (rc && rc.shown && rc.foot && rc.walker) { st = rc; person = rc.walker; } else { const g = r.mp && ghosts[r.mp]; if (g && g.shown && g.person) { st = g; person = g.person; } }
        if (!person) continue; const was = S.get(r.uid); if (was && was !== person) free(was);
        S.set(r.uid, person); seen.add(r.uid); put(st, person, r.w); grip(person, r.H); n++;
    }
    for (const [u, p] of S) if (!seen.has(u)) { free(p); S.delete(u); } if (!S.size) HELD.delete(key); return n;
}
const free = p => { letGo(p); if (p.obj) p.obj.rotation.y = 0; };
export function drop(key) { const S = HELD.get(key); if (S) for (const p of S.values()) free(p); HELD.delete(key); }
/** The drawn figures at it now (a cheer, a high five): [[uid, Person]] */
export const drawn = key => [...(HELD.get(key) || [])];
