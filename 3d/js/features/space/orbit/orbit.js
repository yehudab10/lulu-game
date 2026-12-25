// features/space/orbit/orbit.js: 🛰️ where she is over Earth and where the sun is, as pure functions of the flight's own seconds. One turn round Earth takes ROUND seconds of play and the flight is timed so that
// the first look is a sea and a coast by day, then an evening, a night full of cities, and the sun coming up. Scene axes: +y away from Earth, −z the way she flies. Earth's axes: +y north, 0° / 0° at +z, east at +x.
import * as THREE from "three";
const R = Math.PI / 180, _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _v = new THREE.Vector3();
export const point = (lat, lon, out = new THREE.Vector3()) => out.set(Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R));
/** Standing over lat / lon, flying toward `head` degrees (0 = north, 90 = east): the turn scene → Earth. */
export function over(lat, lon, head, out = new THREE.Quaternion()) {
    point(lat, lon, _y); _x.set(0, 1, 0).cross(_y).normalize(); _z.copy(_y).cross(_x); const h = head * R, f = _v.copy(_z).multiplyScalar(Math.cos(h)).addScaledVector(_x, Math.sin(h)).normalize(); _z.copy(f).negate(); _x.copy(_y).cross(_z).normalize(); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}
/** The sun seen from there: `up` = degrees over the horizon plane, `az` = degrees to the right of the way she flies. In scene axes. */
export const sunAt = (up, az, out = new THREE.Vector3()) => out.set(Math.cos(up * R) * Math.sin(az * R), Math.sin(up * R), -Math.cos(up * R) * Math.cos(az * R));
/** How far under "straight ahead" the edge of Earth is, radians, from `alt` radii up. */
export const dip = alt => Math.acos(1 / (1 + alt));

// ── the flight itself
import { DAWN, ROUTE, RIDE } from "./orbit-data.js";
let curve = null; const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, _f = new THREE.Vector3();
/** o = seconds of orbit (0 = out of the cloud) → out: { rot: Quaternion (scene → Earth), lat, lon } */
export function track(o, out = {}) {
    if (!curve) { curve = new THREE.CatmullRomCurve3(ROUTE.map(([a, b]) => point(a, b)), true, "centripetal"); curve.arcLengthDivisions = 240; } const u = ((o / RIDE.round) % 1 + 1) % 1; curve.getPointAt(u, _y).normalize(); curve.getTangentAt(u, _f); _f.addScaledVector(_y, -_f.dot(_y)).normalize(); _z.copy(_f).negate(); _x.copy(_y).cross(_z).normalize();
    out.rot = (out.rot || new THREE.Quaternion()).setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); out.lat = Math.asin(_y.y) / R; out.lon = Math.atan2(_y.x, _y.z) / R; return out;
}
/** How high, in Earth's radii, T seconds after liftoff (from the cloud on). In truth it is slower and lower; this is how it feels. */
export function altitude(T) { const a = 0.0034, b = 0.052, c = 0.17; if (T < 60) return a * Math.pow(b / a, Math.pow(clamp((T - 27) / 33), 0.92)); const u = 1 - clamp((T - 60) / 46); return c - (c - b) * u * u; }
/** The sun's turn round her, radians: 0 = over her head, minus = still ahead, plus = behind. It goes down 121° past the top and comes back 121° before it. night = it was dark on the ground: then it comes up while she climbs. */
export const sunTurn = (o, night = 0) => { return DAWN.day - night * 1.35 + (o < 36 ? 0 : (o - 36) / RIDE.round * TAU); };
/** One step of the sun of a flight. s = { a: its turn, v, side, go: 0 it stands | 1 toward the first dawn | 2 it goes round as it does }, rate = how fast time goes by */
export function sunStep(s, dt, rate = 1) {
    if (s.go === 1) { const d = DAWN.up - DAWN.from - s.a, v = clamp(d * 0.9, -0.21, 0.21); s.v += (v - s.v) * Math.min(1, dt * 1.4); s.a += s.v * dt; s.side += (DAWN.side - s.side) * Math.min(1, dt * 0.45); if (s.run && Math.abs(d) < 0.03) s.go = 2; } else if (s.go === 2) { const q = s.a - DAWN.up, k = s.run && rate === 1 ? (q < 0 && q > -0.2 ? DAWN.from / DAWN.lead * RIDE.round / TAU : q < 0.75 && q >= 0 ? 0.5 + 1.6 * sm(q / 0.10) : 1) : 1; s.a += dt * rate * k * TAU / RIDE.round;      // (slowly up to the edge, then the morning comes over the sea)
         const w = s.to != null ? s.to : s.side; s.side += (w - s.side) * Math.min(1, dt * 0.05); }
    return s;
}
/** → sun in scene axes, a little to her right */
export const sunOf = (turn, out = new THREE.Vector3(), side = 0.62) => out.set(side, Math.cos(turn), Math.sin(turn)).normalize();
