// What they do in the dining room upstairs (upstairs.js puts them there; how one calls it: upstairs.md).
//
//   u.start("over")   begins it          u.stop("over")   it comes to its end by itself, in half a second, from wherever it is: nothing jumps, nothing is left in the air
//   u.skip("over")    it has happened     u.is("over")     0 not yet · 1 going on · 2 done          u.on = (what, where) => {}   a sound's moment
//
// Every act is a function of its own clock. What it leaves behind (a chair that stands somewhere else) is go(a, b): 0 before a, 1 after b, and 1 at once, softly, when it's stopped.
// What's only there while it lasts (a hand that points) is up(a, b, c, d), and gone, softly, when it's stopped. So any act can be stopped, or run beside any other, at any moment.
import * as THREE from "three";
import { Bag } from "./guests.js";

const V = THREE.Vector3, PI = Math.PI, D = PI / 180, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, TOP = 0.745, SIDE = { L: 1, R: -1 };
const near = a => Math.atan2(sin(a), cos(a)), _a = new V(), _b = new V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _r = new THREE.Quaternion();
/** a way through points [[t, x, y, z] …], softly from one to the next */
const way = (P, t) => { let i = 0; while (i < P.length - 1 && P[i + 1][0] <= t) i++; const a = P[i], b = P[Math.min(i + 1, P.length - 1)], k = a === b ? 1 : ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };

// ───────────── a folding chair ─────────────
/** .fold: 1 flat … 0 it stands. Its middle is where the seat turns */
export function folding(own) {
    const g = new THREE.Group(), a = new Bag(), b = new Bag(), c = new Bag(), iron = "#8b9299", blue = "#5e7f8f"; g.name = "Folding";
    for (const x of [-1, 1]) { a.rod([x * 0.20, -0.50, 0], [x * 0.20, 0.48, 0], 0.012, iron); b.rod([x * 0.182, -0.485, 0], [x * 0.182, 0.02, 0], 0.011, iron); } a.box(0.40, 0.17, 0.016, blue, 0, 0.37, 0.004).rod([-0.20, -0.36, 0], [0.20, -0.36, 0], 0.008, iron); b.rod([-0.18, -0.36, 0], [0.18, -0.36, 0], 0.008, iron); c.box(0.36, 0.022, 0.36, blue, 0, 0, 0.165);
    const [A, B, C] = [a, b, c].map((q, i) => { const m = q.done("Folding" + i); own.push(m.geometry); m.castShadow = true; g.add(m); return m; }); let f = 1;
    Object.defineProperty(g, "fold", { get: () => f, set(k) { f = k; const o = 1 - k; A.rotation.x = -0.46 * o; B.rotation.x = 0.46 * o; C.rotation.x = -PI / 2 * k; C.position.z = 0.02 * k; } }); g.fold = 1; g.stands = 0.45; return g;
}

/** the room gets a clock and the list of what they can do */
export function does(u) {
    const { who, obj, L, wide, G, dishes, chairs, own } = u, S = {}, names = Object.keys(who), cent = () => u.say && u.say(), seatOf = n => u.seats.find(s => s.name === n); let T = 0;
    // ── what's asked of a body this frame: collected here, given to it before it moves
    for (const n of names) { const w = who[n], o = w.obj, p = w.p; w.home = { x: o.position.x, y: o.position.y, z: o.position.z, ry: o.rotation.y }; w.k = o.scale.y; w.says = {}; w.m = {}; p.def.poses.up = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], head: [-0.04, 0, 0], fL: [0.075, 0, 0.02, 0.12, 0], fR: [-0.075, 0, -0.01, -0.14, 0], L: { h: [0.245 / w.k, 0.80 / w.k, 0.05], e: [0.5, -0.1, -1], f: [0.05, -0.98, 0.18], p: [-0.95, -0.05, 0.2], g: 0.28 }, R: { h: [-0.245 / w.k, 0.80 / w.k, 0.05], e: [-0.5, -0.1, -1], f: [-0.05, -0.98, 0.18], p: [0.95, -0.05, 0.2], g: 0.28 } };
        { const a = p.info.headc, h = p.at0.head; w.mouth0 = new V(a[0], a[1] - h.y - 0.055, a[2] - h.z + 0.150 * (p.info.hs || 1)); w.mouth = new V(); }
        const f = (S, m) => { for (const k of ["hips", "turn", "spine", "chest", "neck", "head"]) if (m[k]) for (let i = 0; i < 3; i++) S[k][i] += m[k][i]; for (const s of ["L", "R"]) for (const h of m[s] || []) { const a = S[s], g = SIDE[s], w1 = h.w; if (w1 < 0.001) continue; for (let i = 0; i < 3; i++) a.h[i] = lerp(a.h[i], h.h[i], w1); const mix = (q, to) => { if (!to) return; const v = a[q] || to; a[q] = v.map((x, i) => lerp(x, to[i] * (i ? 1 : g), w1)); }; mix("e", h.e); mix("f", h.f); mix("p", h.p); for (const q of ["g", "ix", "th"]) if (h[q] !== undefined) a[q] = lerp(a[q] === undefined ? (q === "th" ? 0.2 : a.g) : a[q], h[q], w1); if (w1 > 0.5) a.free = false; } }; p.bend = S => f(S, w.m);
        p.after = () => { const F = p.face_, more = (q, v) => { if (q in F.D) F.W[F.D[q]] = Math.max(F.W[F.D[q]], v); }, m = w.m; if (m.bite) more("open", m.bite * 0.55); if (m.chew) { more("press", 0.25 + 0.35 * m.chew); more("open", 0.10 * m.chew); } for (const q in m.face || {}) more(q, m.face[q]); }; }
    const M = n => who[n].m, plus = (n, k, x, y = 0, z = 0) => { const m = M(n), a = m[k] || (m[k] = [0, 0, 0]); a[0] += x; a[1] += y; a[2] += z; }, moves = (n, dx, dz, dy = 0, ry = 0) => { const a = M(n).at || (M(n).at = [0, 0, 0, 0]); a[0] += dx; a[1] += dy; a[2] += dz; a[3] += ry; };
    /** a hand, in their own metres (as in upstairs.js: x outward) … */ const hand = (n, s, [x, y, z], w, o = {}) => { const k = who[n].k, m = M(n); (m[s] || (m[s] = [])).push({ h: [SIDE[s] * x / k, y / k, z / k], w, ...o }); };
    /** … or at a point of the room. Where they are is what they've been told this frame, so: after moves() */
    const reach = (n, s, at, w, o = {}) => { const W = who[n], h = W.home, a = M(n).at || [0, 0, 0, 0], c = cos(h.ry + a[3]), d = sin(h.ry + a[3]), x = at[0] - h.x - a[0], z = at[2] - h.z - a[2]; hand(n, s, [SIDE[s] * (x * c - z * d), at[1] - h.y - a[1], x * d + z * c], w, o); };
    const looks = (n, at) => { M(n).look = at; }, bites = (n, k, c = 0) => { M(n).bite = k; M(n).chew = c; }, tell = (what, at) => { if (u.on) u.on(what, at); };
    const GRIP = { e: [1, -0.8, -0.2], f: [-0.10, 0.96, 0.26], p: [-0.86, 0.10, 0.50], g: 0.74, ix: 0.7, th: 0.7 };

    // ── a small thing that lies somewhere, goes along with a hand, lies somewhere else. In the room's metres
    const inHand = (n, s, out = new V(), up = 0) => { const w = who[n], q = w.p.world()["prop" + s]; return out.copy(q.p).multiplyScalar(w.k).applyQuaternion(w.obj.quaternion).add(w.obj.position).add(_b.set(0, up, 0)); };

    // ── they eat: everybody in their own time. An arm that has something else to do has it first
    const EATS = { curls: ["Spoon", 5.6, 0.4, 0.30], winston: ["Spoon", 6.7, 2.9, 0.30], gus: ["Fork", 6.1, 4.2, 0.30], mother: ["Spoon", 5.9, 1.6, 0.30], win1: ["Fork", 7.7, 6.2, 0], win2: ["Fork", 7.1, 2.2, 0], doyle: ["Fork", 5.2, 1.1, 0.0] }, busy = {}; for (const n in EATS) busy[n] = 0;
    const eats = dt => { for (const n in EATS) { const w = who[n]; if (!w) continue; const [tool, len, off, low] = EATS[n], q = (T + off) % len, b = busy[n] = clamp(busy[n] + (w.m.busy ? -dt / 0.35 : dt / 0.6)), k = ease(b), dip = ease(q / 0.45) * (1 - ease((q - 0.75) / 0.55)), lift = ease((q - 0.80) / 0.75) * (1 - ease((q - 1.95) / 0.75)), chew = q > 2.1 && q < 4.3 ? 0.5 + 0.5 * sin(T * 10) : 0, s = "R", mth = w.mouth, y0 = low ? 0.90 : mth.y - 0.34;
            if (k > 0) { if (low) hand(n, s, [0.14, 0.885, 0.31], dip * k); const t = [0.090, mth.y - 0.045, mth.z + 0.115]; hand(n, s, t, lift * k, { f: [-0.62, 0.42, 0.60], p: [-0.45, -0.30, -0.80] }); plus(n, "head", 0.10 * dip * k + 0.03 * lift * k, 0, 0); plus(n, "chest", 0.05 * (dip + lift) * k); bites(n, ease((q - 1.25) / 0.3) * (1 - ease((q - 1.75) / 0.25)) * k, chew * k); }
            w.eat = [tool, dip * k, lift * k, y0]; } };

    // ───────────── the acts ─────────────
    const A = {}, act = (name, len, f, o = {}) => { A[name] = { len, f, ...o }; };
    const say = st => ({ t: st.t, go: (a, b) => lerp(ease((st.t - a) / (b - a)), 1, st.end), up: (a, b, c, d) => ease((st.t - a) / (b - a)) * (1 - ease((st.t - c) / (d - c))) * (1 - st.end), at: (t, what, where) => { if (st.t >= t && !st.said[what + t]) { st.said[what + t] = true; if (!st.end) tell(what, where); } } });
    const lulu = () => u.lulu || (who.lulu ? who.lulu.p.socket("head") : obj.localToWorld(_a.set(L.lulu[0], 1.45, L.lulu[1])).clone());

    /** SOMEBODY MOVES OVER. The young mother first, chair, baby and bowl, in two small hops; then he does, with his noodles, and pats the table where there's room now */
    const OVER = wide ? { mother: -11, gus: 13 } : { mother: -8, gus: 9 }, PLACE = wide ? [0.02, 1.27] : [0.02, 1.09]; u.place = PLACE;
    const hop = (n, s, a, b, c) => { const st = seatOf(n), d = OVER[n], r = L.R + st.d, k = 0.5 * (s.go(a, a + 0.55) + s.go(b, b + 0.55)), j = Math.max(sin(PI * clamp((s.t - a) / 0.5)), sin(PI * clamp((s.t - b) / 0.5)), 0) * (s.up(0, 0.01, 90, 91)), ang = st.a + d * k, [x, z] = G(ang, r), [x0, z0] = G(st.a, r); moves(n, x - x0, z - z0, 0.028 * j, -d * D * k + (n === "gus" ? -0.12 : 0.10) * k); plus(n, "spine", 0.10 * j + 0.05 * s.up(a - 0.3, a, b + 0.4, b + 0.9)); plus(n, "chest", 0.04 * j, 0, 0.05 * j * Math.sign(d)); st.now = ang;
        // the plate comes along: she draws it after her, a moment later
        const kp = 0.5 * (s.go(a + 0.18, a + 0.80) + s.go(b + 0.18, b + 0.80)), [px, pz] = G(st.a + d * kp, L.R - 0.17), m = dishes[n]; m.position.set(px, TOP, pz); m.rotation.y = -(st.a + d * kp) * D; u.glasses[n].rotation.y = -d * kp * D; if (c) { const [hx, hz] = G(st.a + d * kp + (n === "gus" ? 6.5 : 6), L.R - 0.13); void hz; M(n).busy = s.up(0, 0.1, b + 0.6, b + 1.0) > 0; reach(n, c, [hx, TOP + 0.075, pz + (n === "gus" ? -0.05 : -0.05)], s.up(a - 0.35, a, b + 0.7, b + 1.1), { f: [-0.2, -0.45, 0.85], p: [-0.2, -0.9, -0.3], g: 0.35 }); } };
    act("over", 6.4, s => { hop("mother", s, 0.75, 1.45, "R"); hop("gus", s, 2.5, 3.2, "L"); if (s.up(0.1, 0.5, 2.6, 3.0) > 0.2 || s.up(4.0, 4.1, 5.6, 6.0) > 0.2) looks("mother", lulu()); if (s.up(1.9, 2.0, 5.8, 6.2) > 0.2) looks("gus", s.t > 2.4 && s.t < 3.5 ? dishes.gus : s.t > 4.3 && s.t < 4.9 ? _v(PLACE[0], TOP, PLACE[1] - 0.4) : lulu());
        plus("mother", "head", 0.10 * sin(PI * clamp((s.t - 4.4) / 0.5)) * s.up(0, 0.1, 9, 10), 0, 0); s.at(0.80, "scoot", "mother"); s.at(1.50, "scoot", "mother"); s.at(2.55, "scoot", "gus"); s.at(3.25, "scoot", "gus");
        // (the fork stays on the plate; the flat of his hand on the table, twice)
        const k = s.up(3.8, 4.4, 5.4, 6.0), pat = Math.max(0, sin(PI * clamp((s.t - 4.45) / 0.26)), sin(PI * clamp((s.t - 4.80) / 0.26))) * s.up(0, 0.1, 9, 10), [x, z] = G(180 + 52 * (wide ? 1 : 1), L.R - 0.10); if (s.up(2.0, 2.1, 6.0, 6.3) > 0) M("gus").busy = true; lays("gus", s.up(2.1, 2.5, 5.6, 6.1)); reach("gus", "R", [x, TOP + 0.045 + 0.075 * pat + 0.10 * k * (1 - k) * 4 * 0.5, z], k, { e: [0.8, 0.1, -0.6], f: [-0.10, -0.05, 0.99], p: [0, -1, 0], g: 0.06, ix: 0.06, th: 0.1 }); plus("gus", "chest", 0.05 * k, -0.30 * k, 0); plus("gus", "spine", 0.10 * k, -0.12 * k, 0); s.at(4.58, "pat", "gus"); s.at(4.93, "pat", "gus"); if (k > 0) plus("gus", "head", 0, 0.12 * k, 0); });
    const _v = (x, y, z) => obj.localToWorld(new V(x, y, z)), lay = {}; /** what he holds in his right hand lies on his plate meanwhile */ const lays = (n, k) => { lay[n] = Math.max(lay[n] || 0, k); };

    // ───────────── the clock ─────────────
    const run = (name, st) => A[name].f(say(st), st);
    Object.assign(u, { acts: () => Object.keys(A), is: n => (!S[n] ? 0 : S[n].done ? 2 : 1),
        start(name) { if (!A[name]) { console.error("[story] upstairs: nothing called", name); return u; } if (!S[name] || S[name].done && A[name].again) S[name] = { t: 0, end: 0, said: {} }; return u; },
        /** also one that hasn't begun: then it has happened */
        stop(name) { for (const n of name ? [name] : Object.keys(S)) { const st = S[n] || (S[n] = { t: 0, end: 0, said: {} }); if (!st.done) st.stop = true; } return u; },
        skip(name) { S[name] = { t: A[name].len, end: 1, said: {}, done: true, stop: true }; return u; },
        moves(dt) { T += dt; for (const n of names) { const w = who[n]; w.m = {}; } for (const n in lay) lay[n] = 0; for (const n in S) { const st = S[n]; if (!st.done) { if (!st.stop) st.t += dt; else st.end = Math.min(1, st.end + dt / 0.55); if (st.t >= A[n].len || st.end >= 1) { st.done = true; st.t = Math.max(st.t, A[n].len); st.end = 1; } } run(n, st); } eats(dt);
            for (const n of names) { const w = who[n], h = w.home, a = w.m.at; if (a) { w.obj.position.set(h.x + a[0], h.y + a[1], h.z + a[2]); w.obj.rotation.y = h.ry + a[3]; } if (a && chairs.some(q => q[5] === n) && !w.stands) { const q = chairs.find(q => q[5] === n); chairs.move(n, q[0] + a[0], q[1] + a[2], q[2] + a[3], a[1]); } if (w.m.look) w.p.look(w.m.look.isObject3D || w.m.look.isVector3 ? w.m.look : u.eyes(w)); else if (w.looked) u.eyes(w); w.looked = !!w.m.look; } },
        after() { for (const n of names) { const w = who[n], W = w.p.world(); w.mouth.copy(w.mouth0).applyQuaternion(W.head.q).add(W.head.p).multiplyScalar(w.k); if (!w.eat) continue; const [tool, dip, lift] = w.eat, m = w.has[tool]; if (!m) continue; /* where it points: to the bowl, to the mouth, or it lies on the plate */ _a.copy(w.toR); if (dip) _a.y -= 0.10 * dip / w.k; _a.lerp(_b.copy(w.mouth).divideScalar(w.k), lift); const q = W.propR; m.position.copy(q.p); m.quaternion.setFromRotationMatrix(_m.lookAt(_a, q.p, _b.set(0, 1, 0))); const k = lay[n]; if (k && dishes[n]) { const d = dishes[n], x = d.position, c = cos(w.obj.rotation.y), s = sin(w.obj.rotation.y), dx = x.x - w.obj.position.x + 0.05, dz = x.z - w.obj.position.z + 0.10; _a.set(dx * c - dz * s, TOP + 0.045 - w.obj.position.y, dx * s + dz * c).divideScalar(w.k); m.position.lerp(_a, k); m.quaternion.slerp(_r.setFromEuler(new THREE.Euler(0.10, 2.2, 0)), k); } } } });
    void near; void way; void cent; void _q; return u;
}
