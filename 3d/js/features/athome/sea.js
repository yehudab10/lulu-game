// features/athome/sea.js — THE SEA ON OCEAN PARKWAY (chapter 6): what's in the window in 6.2, and still there in 6.5. ONE FLAT SHEET with a bright front edge, ankle-deep, polite: it comes from the left up the avenue, laps at the far curb, and stops. Behind it the beach comes along. No wave, no danger.
//     const W = sea(V, { low, over, z })     V: answers.js › windowView: it hangs in the street (V.st) · W.to(x): how far its edge has got (OFF: not here yet … STOPS) · W.beach(d | null): how far behind the edge the sand begins (null: only water) · W.over: how far past the far curb it laps · W.lap(z): where the edge is at that z · W.update(dt) · W.dispose()
//     seaMat(color, U)     only the material: for a sheet of one's own (on foot). It reads x and z of the mesh's own points as the street's meters. color: the THREE.Color it's multiplied by (V.mat.color) · U = seaUniforms({ over })
import * as THREE from "three";
import { DEEP } from "./answers.js";
/** the water's surface, in meters over the asphalt; and in the street, whose asphalt lies at -0.08 at most: SURFACE */
export const SEA_H = 0.12, SURFACE = SEA_H - 0.03;
/** where its edge is before one sees it, and where it stops: past the bakery's door */
export const OFF = -15, STOPS = 5.2;
export const seaUniforms = ({ over = 0.35, front = STOPS, beach = 99 } = {}) => ({ uFront: { value: front }, uTide: { value: 0 }, uBeach: { value: beach }, uOver: { value: over }, uCurb: { value: DEEP.walk[0] } });
/** where the edge is at z: the middle of the avenue is ahead (the shader does the same) */
const MID = (DEEP.parkway[0] + DEEP.parkway[1]) / 2, edge = (z, t) => { const q = (z - MID) / 5.6; return -1.25 * q * q + 0.30 * Math.sin(z * 1.3 + t * 0.7) + 0.10 * Math.sin(z * 3.7 - t); };
export function seaMat(color, U) {
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); m.color = color; m.customProgramCacheKey = () => "sea62"; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSea = position.xz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea; uniform float uFront, uTide, uBeach, uOver, uCurb;").replace("#include <color_fragment>", `{
    float x = vSea.x, z = vSea.y, t = uTide, q = (z - (${MID.toFixed(3)})) / 5.6;
    float ahead = uFront - 1.25 * q * q + 0.30 * sin(z * 1.3 + t * 0.7) + 0.10 * sin(z * 3.7 - t) - x;
    float side = z - uCurb + uOver + 0.10 * sin(x * 1.7 + t * 0.9) + 0.05 * sin(x * 4.1 - t * 1.3), d = min(ahead, side);
    float wob = sin(x * 2.2 + z * 4.6 + 1.3 * sin(z * 1.7 + t) + t * 1.3), wob2 = sin(x * 1.1 - z * 2.9 - t * 0.8 + 1.1 * sin(x * 0.9 - t * 0.6));
    vec3 c = mix(vec3(0.36, 0.74, 0.78), vec3(0.10, 0.40, 0.62), smoothstep(0.1, 3.4, d)); c += vec3(0.035, 0.05, 0.05) * wob + vec3(0.03, 0.04, 0.05) * wob2;
    c = mix(c, vec3(1.0, 0.93, 0.74), 0.85 * smoothstep(0.80, 0.98, wob * wob2));
    float w = 0.55 + 0.16 * sin(t * 0.8 + z * 2.0 + x); c = mix(c, vec3(0.93, 0.98, 0.96), 0.55 * smoothstep(0.07, 0.0, abs(d - w))); c = mix(c, vec3(1.0, 0.99, 0.95), smoothstep(0.26, 0.10, d));
    float b = ahead - uBeach + 0.35 * sin(z * 0.9 + t * 0.35) + 0.12 * sin(z * 2.7 - t * 0.5); vec3 sand = mix(vec3(0.72, 0.58, 0.38), vec3(0.90, 0.76, 0.50), smoothstep(0.05, 0.9, b)) * (1.0 + 0.03 * sin(x * 9.0) * sin(z * 11.0 + x));
    c = mix(c, vec3(1.0, 0.99, 0.95), smoothstep(-0.20, -0.04, b) * 0.9); c = mix(c, sand, smoothstep(-0.04, 0.06, b));
    diffuseColor.rgb *= c; diffuseColor.a = smoothstep(0.0, 0.05, d) * mix(0.90, 1.0, smoothstep(0.0, 0.1, b)); if (diffuseColor.a < 0.01) discard; }`); }; return m;
}
export function sea(V, { low = false, over = 0.35, z = [DEEP.near[1], DEEP.walk[1] + 0.2], front = OFF } = {}) {
    void low; const U = seaUniforms({ over, front }), g = new THREE.PlaneGeometry(56, z[0] - z[1]).rotateX(-Math.PI / 2).translate(0, 0, (z[0] + z[1]) / 2), M = seaMat(V.mat.color, U), m = new THREE.Mesh(g, M); m.name = "Sea"; m.position.y = SURFACE; m.renderOrder = 1; m.frustumCulled = false; V.st.add(m);
    const W = { m, U, get x() { return U.uFront.value; }, to(x) { U.uFront.value = x; m.visible = x > OFF; return W; }, beach(d) { U.uBeach.value = d == null ? 99 : d; return W; }, get over() { return U.uOver.value; }, set over(k) { U.uOver.value = k; }, lap: q => U.uFront.value + edge(q, U.uTide.value), update(dt) { U.uTide.value = (U.uTide.value + dt) % 1000; }, dispose() { m.removeFromParent(); g.dispose(); M.dispose(); } }; return W.to(front);
}
