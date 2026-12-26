// features/space/orbit/light.js: ☀️ the sun as she meets it up there: how much of it clears the edge of Earth, what color it is, how bright the ball under her is. Pure. The shader (earth.js) has the same air.
import * as THREE from "three";
import { AIR } from "./earth.js";
const c = new THREE.Vector3(), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** The sun from `alt` radii up, `sun` in scene axes (+y = up) → { k: 0..1.2 how much of it is seen, c: its color, edge: radians over Earth's edge (minus = behind) } */
export function see(alt, sun) {
    const r = 1 + alt, up = Math.asin(Math.max(-1, Math.min(1, sun.y))), edge = up + Math.acos(1 / r), ip = up >= 0 ? 9 : r * Math.cos(up), h = Math.max(0, ip - 1), od = up >= 0 ? 0 : Math.exp(-h / AIR.H) * Math.sqrt(2 * Math.PI * AIR.H) / AIR.H, k = sm(-0.013, 0.012, edge);
    c.set(Math.exp(-0.074 * od * 0.5), Math.exp(-0.148 * od * 0.5), Math.exp(-0.33 * od * 0.5)); return { k: k * (0.35 + 0.65 * Math.max(c.x, 0.2)), c: new THREE.Vector3(c.x, c.y * 0.96, c.z * 0.9), edge, od, disc: sm(0.030, 0.052, edge) };
}
/** How bright it is down there, 0 night … 1 noon: her eyes, the stars, the light that comes up through the window. */
export const day = (alt, sun) => sm(-0.30, 0.30, sun.y);
