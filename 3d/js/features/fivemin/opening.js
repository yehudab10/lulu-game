// features/fivemin/opening.js — THE RING OPENS, SEEN FROM THE WATER (chapter 6.3; bigwater.js › view plays it from the moment she turns out). One move, no cut:
// before her front wheel, knee-high over the water, looking back past it: her whole face above it, behind her their lamps coming round, warm on her fender · she drives on, the lens stays, and turns round: out of the ring they come, one pair of lamps after the other, and past it · then it climbs, backward, ahead of her, till the ring and the thread lie there together, and the sky has opened.
// Whoever wants no big movements (soft) gets three pictures that stand still, with a cut between them.
import * as THREE from "three";
import { soft } from "./storm.js";
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, smoother = k => { k = cl(k); return k * k * k * (k * (k * 6 - 15) + 10); }, tau = (dt, r) => 1 - Math.exp(-dt * r), UP = new V(0, 1, 0), _a = new V(), _b = new V(), _c = new V(), _d = new V(), _m = new THREE.Matrix4();
/** Seconds after she's out: stays: when the lens lets her go, over how long · turns: from … over · climbs: from … over · rain: when it begins to stop, how long that takes · clear: the same for the sky · long: all of it */
export const OPEN = { stays: [1.7, 1.4], turns: [1.75, 2.0], climbs: [11.6, 8.0], rain: [7.5, 8.0], clear: [9.5, 9.0], long: 24.5 };
/** wheel: to her right, up, ahead of her (m); off, by: when it stays behind it moves this far aside, and up to there: nobody drives over it, and one looks into their windshields · left: how far to the left it looks (rad), down: how much · back: the same when it looks into the ring · top: up, ahead of her, how far from the line toward the middle, what it looks at (x, y, z) · fov: at the wheel, looking back, at the top */
export const LENS = {
    t: { wheel: [1.7, 0.50, 4.4], off: 3.5, by: 0.78, left: 2.84, down: -0.10, back: 2.84, rise: 0.085, top: { y: 50, on: 66, in: -30, look: [2, 4, 20] }, fov: [60, 58, 62] },
    w: { wheel: [2.0, 0.55, 4.3], off: 3.3, by: 0.70, left: 2.74, down: -0.08, back: 2.72, rise: 0.035, top: { y: 36, on: 74, in: -26, look: [14, -9, 0] }, fov: [40, 42, 38] },
};
/** How far it has got: { climb, rain, clear }: 0 … 1 */
export function far(u) { const k = ([a, l], f = ease) => f((u - a) / l); return { climb: k(OPEN.climbs, smoother), rain: 1 - k(OPEN.rain), clear: k(OPEN.clear) }; }

/** How much of the others' lamplight lies on her car: as long as one looks at it. */
export const warm = u => 1 - ease((u - OPEN.stays[0]) / 1.6);

/** One frame of it. N: bigwater's; u: seconds since she turned out. */
export function view(N, dt, u) {
    const c = N.S.cam, L = LENS[c.aspect < 1 ? "t" : "w"], { me, way } = N, calm = soft(), O = N.lens ||= { x: 0, z: 0, u: -1 }, side = z => way.x(Math.min(0, z)) + L.off, s = Math.sin(me.h), co = Math.cos(me.h);
    // beside the wheel; then it rolls out, and stands
    const go = calm ? 0 : 1 - ease((u - OPEN.stays[0]) / OPEN.stays[1]); if (O.u < 0) { O.x = me.x - co * L.wheel[0] + s * L.wheel[2]; O.z = me.z + s * L.wheel[0] + co * L.wheel[2]; } else { O.z -= me.v * dt * go; const x = me.x - co * L.wheel[0] + s * L.wheel[2], z = me.z + s * L.wheel[0] + co * L.wheel[2]; if (go >= 1) { O.x = x; O.z = z; } else O.x += (side(O.z) - O.x) * tau(dt, 1.9); } O.u = u;
    const turn = calm ? (u > OPEN.turns[0] ? 1 : 0) : smoother((u - OPEN.turns[0]) / OPEN.turns[1]), w = lerp(L.left, L.back, turn) + (me.h - PI) * (1 - turn) * go, tilt = lerp(-L.down, L.rise, turn), climb = calm ? (u > OPEN.climbs[0] + 3 ? 1 : 0) : far(u).climb;
    // (w: how far round from straight ahead, over the left: past the middle of the ring)
    _a.set(O.x, lerp(L.wheel[1], L.by, ease((u - OPEN.stays[0]) / 2.4)) + 0.012 * Math.sin(u * 1.7) * (calm ? 0 : 1), O.z); _b.set(-Math.sin(w), Math.sin(tilt), -Math.cos(w)).multiplyScalar(26).add(_a); let fov = lerp(L.fov[0], L.fov[1], turn);
    if (climb > 0) {
        const T = L.top, drift = Math.max(0, u - OPEN.climbs[0] - OPEN.climbs[1]), z = me.z - T.on, y = Math.exp(lerp(Math.log(_a.y + 3), Math.log(T.y + 3 + drift * 0.6), climb)) - 3;
        const k = climb; _c.set(lerp(O.x, way.x(me.z) - T.in, k), y, lerp(O.z, z, k)); _d.set(T.look[0], T.look[1], T.look[2]); _a.copy(_c); _b.lerp(_d, ease(k * 1.25)); fov = lerp(fov, L.fov[2], k);
    }
    c.position.copy(_a); c.quaternion.setFromRotationMatrix(_m.lookAt(_a, _b, UP)); c.fov = fov; c.near = Math.max(0.1, _a.y * 0.4 - 4); c.updateProjectionMatrix(); c.updateMatrixWorld(); N.up = climb; N.S.U.uUp.value = 0.24 * ease((_a.y - 8) / 30); return climb;
}
