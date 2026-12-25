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
