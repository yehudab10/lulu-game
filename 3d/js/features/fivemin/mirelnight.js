// features/fivemin/mirelnight.js — MIREL, CHAPTER 4: in Lulu's car, and later on the couch. (Poses for people.js; she's m = mirel().)
//   IN THE CAR   from the back seat, sideways, somebody outside: m.pose("keytake") an open hand · m.pose("keykeep") closed round it, the other one over that: that's how she sits and waits
//                m.holds(key): something small in her left hand (key.position, key.rotation as you like them; null: gone) · m.pose("keyhold"): held out over the front seat
//                m.pose("lookback"): out over the trunk, one hand on the other (her .obj turned -1.15, as in uptown.js); m.look(point): where to
//                In front: await m.picks(lulu, { on }): two bits out of her hair (11 and 12; l.confetti(true) and l.pose("hairsit") first), a look, and into the handbag; on("pick", 0 | 1), on("bag")
//                await m.takes(timer) off the dashboard · await m.shakes() at her ear · await m.winds(k => …) k = 0 … 1, as far as it goes · await m.puts() back where it was. on: o.on("grab" | "shake" | "click" | "down")
//   ASLEEP       (ready("mirel", "mirelShoes")) const s = m.sleeps(): on her side on a couch that runs along z, its back at +x, her coat over her, her shoes off, her eyes shut (she talks like that, too).
//                Her .obj: on top of the couch, 0.14 m from its foot, turned 0; her head is at z -1.75, on a pillow; her feet at -0.65. What's in front (x < -0.35) hangs over the edge
//                m.still = true: her breath stops, on the way out; false: it goes on · m.air_: -1 … 1, how full she is · s.coat: over her · s.free(): awake; what she wears is yours again
//                mirelShoes(): the two of them, side by side on the floor, toes to +z. 0.10 m apart; .soaked() as everything
//   LULU         l.pose("floor"): on the floor, her back against something at her .obj's own place, her knees up
import * as THREE from "three";
import { gripOf, folkMaterial } from "./acting.js";
import { models } from "../../models.js";
const V = THREE.Vector3, Q = THREE.Quaternion, sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), hill = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
const _v = new V(), _w = new V(), _x = new V(), _y = new V(), _z = new V(), _m = new THREE.Matrix4(), _q = new Q();
// ── a kitchen timer in her hands: where it is (its foot), which way its dial looks, its size in the car. .p, .q in her own metres
const BIG = 1.35, frame = (o, n, up = [0, 1, 0]) => { _z.set(...n).normalize(); _x.set(...up).cross(_z).normalize(); _y.crossVectors(_z, _x); return { p: new V(...o), q: new Q().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)) }; };
const LAP = frame([0.010, 0.545, 0.300], [0.50, 0.50, -0.70]), EAR = frame([0.300, 1.120, 0.085], [-1, 0.05, 0.12]);
const on = (T, x, y, z, o = new V()) => o.set(x, y, z).multiplyScalar(BIG).applyQuaternion(T.q).add(T.p), way = (T, x, y, z) => new V(x, y, z).applyQuaternion(T.q).toArray();
/** her left hand holds it by its rim, from outside */
const byRim = T => { const f = way(T, 0.25, 0.85, 0.45), p = on(T, -0.078, 0.052, -0.012); return { h: [p.x - f[0] * 0.050, p.y - f[1] * 0.050, p.z - f[2] * 0.050], e: [1, -0.7, -0.4], f, p: way(T, 0.92, -0.30, 0.10), g: 0.42, th: 0.45 }; };
/** three fingers on its knob, turned by a */
const byKnob = (T, a) => { const f = way(T, 0.10, 0.12, -1), p = on(T, 0, 0.066, 0.020); return { h: [p.x - f[0] * 0.088, p.y - f[1] * 0.088, p.z - f[2] * 0.088], e: [-1, -0.5, -0.3], f, p: way(T, cos(a), sin(a), 0), g: 0.62, ix: 0.52, th: 0.80 }; };
/** Winding: a turn, and a new grip, three times. → [how far 0 … 1, the angle of her hand] */
export const WIND = 2.3; const wound = t => { const u = clamp(t / WIND) * 3, i = Math.min(2, Math.floor(u)), q = u - i, k = ease(q / 0.68), b = ease((q - 0.70) / 0.30); return [(i + k) / 3, -0.75 + 1.6 * (k - (i < 2 ? b : 0)), i < 2 ? sin(b * PI) : 0]; };

export function nights(SEAT, ON_BAG) {
    const BACK = { ...SEAT, ...ON_BAG }, TUCKED = { ...BACK, fL: [0.045, 0, -0.270, 0, 1.4], fR: [-0.045, 0, -0.270, 0, 1.4] },          // (TUCKED: the car has no back seat to speak of. Nobody sees her legs; like this they don't come out through its side)
        DOOR = [-0.205, 0.690, 0.060, 0, 1.25, 0], put = (S, s, o) => Object.assign(S[s], o);
    return {
        // ── the key. Lulu stands outside, by the back seat
        keytake: { ...TUCKED, spine: [0.09, 0, 0], chest: [0.12, 0.06, 0], head: [0.02, 0, 0], L: { h: [0.050, 0.690, 0.285], e: [1, -0.5, -0.4], f: [-0.22, 0.02, 0.97], p: [0.10, 0.98, 0.0], g: 0.16, th: 0.20 } },
        // closed round it, before her chest; the other hand goes over it
        keykeep: { ...TUCKED, chest: [0.13, 0, 0], head: [0.10, 0, 0], L: { h: [0.070, 0.700, 0.215], e: [1, -0.4, -0.5], f: [-0.80, 0.12, 0.55], p: [-0.10, 0.62, -0.78], g: 0.92, ix: 0.88, th: 0.70 }, R: { h: [-0.062, 0.700, 0.242], e: [-1, -0.4, -0.5], f: [0.86, 0.10, 0.42], p: [0.08, -0.55, -0.83], g: 0.52, th: 0.30 }, live(S, t) { S.head[0] -= 0.20 * ease((t - 1.6) / 1.2); } },
        // over the back of the front seat, as far as she gets: "It's warm."
        keyhold: { ...BACK, hips: [0, -0.285, 0.130], turn: [0.10, 0, 0], spine: [0.20, 0.10, -0.06], chest: [0.17, 0.16, -0.08], neck: [-0.05, 0, 0], head: [-0.36, -0.08, 0.04], L: { h: [0.205, 0.905, 0.490], e: [1, -0.6, -0.2], f: [0.24, 0.10, 0.96], p: [0.10, -0.98, 0.06], g: 0.66, ix: 0.46, th: 0.92 }, R: { h: [-0.105, 0.640, 0.285], e: [-1, -0.2, -0.5], f: [0.55, -0.25, 0.75], p: [0.10, -0.95, -0.25], g: 0.30 }, live(S, t) { S.L.h[1] += 0.004 * sin(t * 2.1); } },
        // ── out over the trunk: she has turned round in her seat, her hands one on the other, as at a window
        lookback: { ...TUCKED, turn: [0.02, -0.34, 0], spine: [0.03, -0.30, 0], chest: [0.05, -0.34, 0.03], neck: [0.02, -0.10, 0], head: [-0.13, -0.16, 0.05], bag: [0.080, 0.690, 0.140, 0, -0.5, 0], L: { h: [-0.085, 0.640, 0.215], e: [1, -0.4, 0.4], f: [-0.90, -0.04, -0.30], p: [0.05, -0.99, 0.05], g: 0.22, th: 0.2 }, R: { h: [-0.250, 0.665, 0.030], e: [-0.7, -0.4, -0.6], f: [0.12, -0.05, 0.99], p: [0.02, -0.99, -0.05], g: 0.24, th: 0.2 } },
        // ── in front. Bits of paper, out of somebody's hair (.picks())
        confetti: { ...BACK, live(S, t, m) {
            const P = m.pick_; if (!P) return; const a = hill(t, 0.10, 0.85, P.t[1] + 0.25, P.t[1] + 0.95), b = ease((t - P.t[0] - 0.12) / (P.t[1] - P.t[0] - 0.24)), c = hill(t, P.t[1] + 0.30, P.t[1] + 1.0, P.bag - 0.55, P.bag), d = ease((t - P.bag + 0.50) / 0.55) * (1 - ease((t - P.bag - 0.75) / 0.5));
            for (const [k, q] of [["turn", [0.05, 0.02, -0.10]], ["spine", [0.05, 0.02, -0.14]], ["chest", [0.04, 0.04, -0.12]], ["neck", [-0.04, 0, 0.16]], ["head", [-0.16, -0.34, 0.30]]]) q.forEach((x, i) => { S[k][i] += x * a; }); S.hips[0] += 0.085 * a; S.hips[1] += 0.035 * a;          // (her head stays back: she's long-sighted)
            // to the first bit and on to the second, over the hair and not through it; back a finger's length when it's out
            const EYE = [0.300, 0.845, 0.330], n = [m.look_(P.a, _v), m.look_(P.b, _w)], out = Math.max(hill(t, P.t[0] + 0.02, P.t[0] + 0.25, P.t[1] - 0.30, P.t[1] - 0.05), 0.0), at = n[0].lerp(n[1], b); if (P.eye) { P.eye.copy(at).lerp(_x.set(EYE[0], EYE[1] + 0.06, EYE[2] + 0.02), c); m.obj.localToWorld(P.eye); } at.x -= 0.022 * out; at.z += 0.045 * out; at.y -= 0.02 * out; const f = _x.set(0.82, 0.02, -0.18).normalize(), L = S.L, home = L.h.slice(), mix = (g, q, k) => q.map((x, i) => lerp(g[i], x, k));
            const IN = [0.045, 0.660, 0.205]; L.h = mix(mix(mix(home, [at.x - f.x * 0.086, at.y - f.y * 0.086 + 0.004, at.z - f.z * 0.086], a), EYE, c), IN, d); L.e = mix(mix([1, -0.4, -0.5], [0.5, -1, -0.1], a), [1, -1, -0.5], c); L.f = mix(mix(mix(L.f, f.toArray(), a), [-0.45, 0.80, 0.40], c), [-0.42, -0.85, 0.20], d); L.p = mix(mix(mix(L.p, [0.10, -0.95, 0.15], a), [-0.75, -0.30, -0.55], c), [-0.80, 0.20, -0.45], d);
            if (t > P.t[1]) { const w = sin(c * PI) * (d > 0 ? 0 : 1); L.h[0] += 0.05 * w; L.h[1] -= 0.09 * w; L.h[2] += 0.05 * w; } const k = Math.max(a, c, d); L.g = lerp(0.3, 0.80, k); L.ix = lerp(0.3, 0.56 - 0.16 * hill(t, 0.3, 0.8, P.t[0] - 0.1, P.t[0]) - 0.16 * hill(t, P.t[0] + 0.5, P.t[0] + 0.7, P.t[1] - 0.12, P.t[1]), k); L.th = lerp(0.18, 1.05, k);
            // what does one do with it? to the left, to the right; well, into the bag
            S.head[0] += 0.18 * c + 0.24 * d; S.head[1] += 0.30 * c * (hill(t, P.t[1] + 1.25, P.t[1] + 1.5, P.t[1] + 1.65, P.t[1] + 1.85) - hill(t, P.t[1] + 1.8, P.t[1] + 2.0, P.t[1] + 2.15, P.t[1] + 2.4)); S.chest[0] += 0.06 * d;
        } },
        // ── the timer (m.takes, .shakes, .winds, .puts; as poses by themselves: her hands, where it would be)
        timertake: { ...BACK, hips: [0.03, -0.300, 0.150], turn: [0.20, 0, 0], spine: [0.27, 0.06, -0.03], chest: [0.24, 0.08, -0.04], head: [-0.34, 0, 0], bag: DOOR, live(S, t, m) { const D = m.dash_ || frame([0.16, 0.42, 0.765], [0, 0.1, -1]); for (const [s, g] of [["L", 1], ["R", -1]]) { on(D, -g * 0.066, 0.082, -0.01, _v); S[s] = { h: [_v.x + g * 0.012, _v.y + 0.030, _v.z - 0.062], e: [g, -0.3, -0.3], f: [-0.25 * g, -0.42, 0.87], p: [-0.85 * g, -0.45, -0.25], g: 0.22, th: 0.25 }; } } },
        timerwind: { ...BACK, bag: DOOR, chest: [0.14, 0, 0], head: [0.17, 0.08, 0], live(S, t, m) { const [, a, b] = m.winding ? wound(t) : wound(t % (WIND + 1.2)), T = m.held_ || LAP; put(S, "L", byRim(T)); put(S, "R", byKnob(T, a)); S.R.g -= 0.22 * b; S.R.ix -= 0.20 * b; S.R.th -= 0.30 * b; const o = way(T, 0, 0, 0.020 * b); for (let i = 0; i < 3; i++) S.R.h[i] += o[i]; S.chest[2] += 0.02 * a; } },
        // at her ear: does it still say anything?
        timershake: { ...BACK, bag: DOOR, chest: [0.09, -0.05, 0.02], head: [-0.05, -0.10, -0.13], live(S, t, m) { const T = m.held_ || EAR, f = way(T, 0.05, 0.99, 0.0), p = on(T, 0.010, 0.050, -0.047); Object.assign(S.L, { h: [p.x - f[0] * 0.050, p.y - f[1] * 0.050, p.z - f[2] * 0.050], e: [0.9, -1, -0.2], f, p: way(T, 0.10, 0, 1), g: 0.14, th: 0.20 }); const k = shaking(t); S.L.h[1] += 0.013 * k * sin(t * 36); S.L.h[2] += 0.006 * k * sin(t * 36); S.head[2] -= 0.05 * (1 - k); S.head[0] -= 0.015 * k * sin(t * 34); } },
        // ── the couch, on her side: a hand under her cheek, the other one has the collar of the coat, her knees drawn up a little
        //    (.obj: on top of the couch, at its foot; the couch along z, its back at +x; her head at -z, on a pillow at -1.8)
        couch: { lie: true, stiff: true, sit: true, hips: [0.055, -0.715 + 0.158, -1.245], turn: [0, -PI / 2 + 0.05, PI / 2 - 0.16], spine: [0.10, 0, -0.03], chest: [0.12, 0.04, -0.05], neck: [0.08, 0, -0.10], head: [0.08, 0.06, -0.12], knee: [-1, 0, 0.25], toes: [[-0.62, -0.10, 0.78], [-0.78, 0, -0.62]], fL: [-0.105, 0.040, -0.690], fR: [-0.045, -0.050, -0.640], bag: [0, -3, 0],
            L: { h: [-0.200, 0.200, -1.440], e: [-0.5, 0.2, 1], f: [-0.25, -0.35, -0.90], p: [0.75, -0.60, 0.1], g: 0.70, th: 0.5 }, R: { h: [-0.190, 0.085, -1.640], e: [-1, -0.2, 0.7], f: [0.45, 0.10, -0.88], p: [0.15, 0.98, 0.1], g: 0.12, th: 0.1 },
            live(S, t, m) { const a = m.air_ || 0; S.chest[0] -= 0.030 * a; S.head[0] += 0.024 * a; S.L.h[1] += 0.007 * a; S.L.h[0] -= 0.004 * a; } },
    };
}
const shaking = t => { const q = t % 1.9; return hill(q, 0.35, 0.45, 0.95, 1.05); };

/** what she can do, on top of what everybody can. (people.js › mirel()) */
export function able(m) {
    const up = m.update.bind(m), due = [], wait = secs => new Promise(r => { due.push([secs, r]); }), tell = (o, ...a) => { if (o && o.on) o.on(...a); };
    let T = null; m.look_ = (f, o) => { f(o); m.obj.updateWorldMatrix(true, false); return m.obj.worldToLocal(o); };
    m.holds = k => { if (m.key_) m.key_.removeFromParent(); m.key_ = k || null; if (k) m.B.propL.add(k); return m; };
    /** Whatever she was in the middle of in the car, she's done with it, and her hands are empty (the scene is over) */
    m.lets = () => { due.length = 0; m.holds(null); m.pick_ = T = m.timer_ = null; m.winding = m.still_ = false; m.hand = m.hand2 = null; m.look(null); return m; };
    // ── two bits of paper
    m.picks = async (l, o = {}) => {
        const [a, b] = o.bits || [11, 12], t = o.t || [1.15, 2.25], P = m.pick_ = { a: v => l.bitAt(a, v), b: v => l.bitAt(b, v), t, bag: o.bag || t[1] + 2.9, eye: new V() }, had = [], paper = i => { const c = l.pluck(i ? b : a); if (c) { m.B.ixL2.add(c); c.position.set(0.012 + 0.006 * i, -0.040, 0.004 - 0.007 * i); c.rotation.set(0.3 + i, 0.2, 0.5 - i * 0.7); had.push(c); } tell(o, "pick", i); };
        m.look(P.eye); m.pose("confetti", 0.45); await wait(t[0]); paper(0); await wait(t[1] - t[0]); paper(1); await wait(1.1); m.look(null); await wait(P.bag + 0.05 - t[1] - 1.1); for (const c of had) c.removeFromParent(); tell(o, "bag"); await wait(1.1); m.pick_ = null; m.pose("sit", 0.5); return m;
    };
    // ── the timer: it goes where her left hand goes
    const O = { dash: null, lap: new THREE.Matrix4(), ear: new THREE.Matrix4() }, palm = (S, F) => gripOf("L", S).invert().multiply(new THREE.Matrix4().compose(F.p, F.q, _y.setScalar(1)));
    const spec = (name, F) => { const S = { L: {}, R: {}, chest: [0, 0, 0], head: [0, 0, 0] }; m.dash_ = F; m.def.poses[name].live(S, 0, m); return palm(S.L, F); };
    const goes = (to, secs) => { T.from = T.off.clone(); T.to = to; T.t = 0; T.secs = secs; };
    m.takes = async (timer, o = {}) => {
        const A = timer.parent; m.obj.updateWorldMatrix(true, false); timer.updateWorldMatrix(true, false); const M = m.obj.matrixWorld.clone().invert().multiply(timer.matrixWorld), F = { p: new V(), q: new Q() }; M.decompose(F.p, F.q, _x); O.dash = spec("timertake", F); O.lap = spec("timerwind", LAP); O.ear = spec("timershake", EAR);
        const H = { timer, o, home: [timer.position.clone(), timer.quaternion.clone()], A, held: false, off: O.dash.clone(), scale: timer.scale.clone() }; T = m.timer_ = H; m.dash_ = F; m.look(timer); m.pose("timertake", 0.65); await wait(0.72); H.held = true; tell(o, "grab"); goes(O.lap, 0.75); m.pose("timerwind", 0.75); m.winding = true; m.still_ = true; await wait(0.80); m.look(null); return m;
    };
    m.shakes = async () => { m.winding = false; goes(O.ear, 0.55); m.pose("timershake", 0.55); await wait(0.9); tell(T.o, "shake"); await wait(0.9); goes(O.lap, 0.5); m.pose("timerwind", 0.5); m.still_ = true; m.winding = true; await wait(0.55); return m; };
    /** turn(k): how far it's wound, 0 … 1 */
    m.winds = async turn => { m.still_ = false; m.winding = true; m.pt = 0; T.turn = turn; await wait(WIND + 0.15); if (turn) turn(1); T.turn = null; m.still_ = true; await wait(0.25); return m; };
    m.puts = async () => { const H = T; m.look(H.timer); goes(O.dash, 0.6); m.pose("timertake", 0.6); await wait(0.62); H.held = false; H.timer.position.copy(H.home[0]); H.timer.quaternion.copy(H.home[1]); tell(H.o, "down"); m.winding = m.still_ = false; m.pose("sit", 0.6); await wait(0.6); m.look(null); T = m.timer_ = null; return m; };
    m.update = (dt, o) => {
        for (const q of [...due]) if ((q[0] -= dt) <= 0) { due.splice(due.indexOf(q), 1); q[1](); } if (m.still_) m.pt = -Math.min(dt, 0.1); up(dt, o); if (!T) return;
        if (T.turn && m.cur.name === "timerwind") { const [k] = wound(m.pt), n = Math.floor(k * 24); if (n !== T.n) { T.n = n; tell(T.o, "click", n); } T.turn(k); }
        if (!T.held) return; if (T.to) { T.t += dt / T.secs; const k = ease(T.t), a = _parts(T.from), b = _parts(T.to); T.off.compose(a[0].lerp(b[0], k), a[1].slerp(b[1], k), _y.setScalar(1)); if (T.t >= 1) { T.off.copy(T.to); T.to = null; } }
        const h = m.world().handL; m.obj.updateWorldMatrix(true, false); T.A.updateWorldMatrix(true, false); _m.compose(h.p, h.q, _y.setScalar(1)).multiply(T.off).premultiply(m.obj.matrixWorld).premultiply(new THREE.Matrix4().copy(T.A.matrixWorld).invert()); _m.decompose(T.timer.position, T.timer.quaternion, _y);
    };
    // ── asleep. One breath in 4.6 seconds: in, out, and a moment of nothing
    let Z = null; const lung = u => u < 1.7 ? ease(u / 1.7) : u < 3.9 ? 1 - ease((u - 1.7) / 2.2) : 0, back = k => 0.5 - sin(Math.asin(clamp(1 - 2 * k, -1, 1)) / 3); m.still = false; m.air_ = 0;          // (back: ease the other way round; whoever's stopped while she breathes in, breathes out from there)
    m.sleeps = () => {
        if (Z) return Z; const on = { ...m.on }, coat = coatOver(); m.act_ = null; m.look(null); m.wear({ coat: false, bag: false, bakery: false, shoes: false }); m.pose("couch", 0); m.feel("asleep"); m.obj.add(coat);
        return Z = { coat, t: 0, free() { coat.removeFromParent(); coat.geometry.dispose(); Z = null; m.air_ = 0; m.wear(on); m.feel("calm"); } };
    };
    const awake = m.update; m.update = (dt, o) => {
        if (Z) { const u = Z.t % 4.6; if (!m.still) Z.t += dt; else if (u < 3.9) Z.t += u < 1.7 ? 3.9 - 2.2 * back(lung(u)) - u : dt * 1.4; const k = lung(Z.t % 4.6); m.air_ = k * 1.5 - 0.5; Z.coat.morphTargetInfluences[0] = k; }
        awake(dt, o);
    };
    return m;
}
function thing(g, name, own) { let src; g.traverse(q => { if (q.isMesh) src = q; }); let o = src.geometry; if (!o.attributes.stuff) { o.setAttribute("stuff", o.attributes.uv); o.deleteAttribute("uv"); } if (own) o = o.clone(); const m = new THREE.Mesh(o, folkMaterial()); m.name = name; m.castShadow = m.receiveShadow = true; m.soaked = (on = true) => { m.material = folkMaterial(on ? { wet: +on } : 0); return m; }; return m; }
/** Her coat as it lies on her; it rises with her breath (morph 0) */
function coatOver() {
    const m = thing(models.fiveCoatover, "CoatOver", true), P = m.geometry.attributes.position, d = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.exp(-((z + 1.32) ** 2) / 0.085) * ease((y - 0.02) / 0.24); d[i * 3] = -0.006 * k * (x < -0.05 ? 1 : 0); d[i * 3 + 1] = 0.020 * k; d[i * 3 + 2] = 0.004 * k; }
    m.geometry.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; m.geometry.morphTargetsRelative = true; m.updateMorphTargets(); m.frustumCulled = false; return m;
}
export const mirelShoes = () => thing(models.fiveMirelshoes, "MirelShoes");
const _parts = M => { const p = new V(), q = new Q(); M.decompose(p, q, new V()); return [p, q]; };
