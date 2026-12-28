// features/story/light.js — day and light by scene. The number of lamps never changes (a shader is written for a NUMBER of them): one sky light, one sun or moon,
// LAMPS point lamps, dark when a scene has no use for them, and always a fog. A chapter's lights: { sky, fog: [near, far], hemi: [sky, ground, i], sun: [color, i, [x, y, z]], lamps: [{ at: [x, y, z], color, i, range, flicker }], exposure }.
import * as THREE from "three";
export const LAMPS = 4;
const DEF = { sky: "#9aa3ad", fog: [30, 90], hemi: ["#cfd6dd", "#6b655c", 1.3], sun: ["#fff0dc", 1.8, [-8, 14, 6]], lamps: [], exposure: 1 };
export function makeLight(renderer, shadows) {
    const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), lamps = Array.from({ length: LAMPS }, () => new THREE.PointLight("#ffffff", 0, 8, 1.6)), fog = new THREE.Fog("#000", 10, 50), sky = new THREE.Color(), off = new THREE.Vector3(); sun.castShadow = shadows; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
    const full = d => ({ ...DEF, ...d }), state = d => ({ sky: new THREE.Color(d.sky), fn: d.fog[0], ff: d.fog[1], hs: new THREE.Color(d.hemi[0]), hg: new THREE.Color(d.hemi[1]), hi: d.hemi[2], sc: new THREE.Color(d.sun[0]), si: d.sun[1], so: new THREE.Vector3(...d.sun[2]), ex: d.exposure, l: lamps.map((_, i) => { const q = d.lamps[i]; return { c: new THREE.Color(q ? q.color || "#ffb366" : "#000"), i: q ? q.i ?? 6 : 0, r: q ? q.range || 8 : 8, at: q && new THREE.Vector3(...q.at), f: q && q.flicker ? q.flicker : 0 }; }) });
    let from = state(full({})), to = from, k = 1, secs = 1, t = 0, pin = null; const mix = (a, b) => a + (b - a) * k;
    return {
        id: "", sun,
        into(scene) { scene.add(hemi, sun, sun.target, ...lamps); scene.fog = fog; scene.background = sky; },
        /** A light by its description, in `s` seconds (0 = at once). */
        set(id, d, s = 0) { pin = null; const was = to; this.id = id; from = k < 1 ? { ...was } : to; to = state(full(d)); k = s > 0 ? 0 : 1; secs = s || 1; },
        /** From the light that's on toward another one, as far as q (0 … 1), as long as somebody says so each frame (a fire that flares up); lamps: [{ at, k }] where they are and how much of themselves. set() ends it. */
        toward(id, d, q, ls = []) { if (!pin || pin.id !== id) pin = { id, b: state(full(d)) }; pin.q = q; pin.ls = ls; },
        update(dt, her) {
            t += dt; k = Math.min(1, k + dt / secs); const own = k, A = pin ? to : from, B = pin ? pin.b : to; if (pin) k = pin.q; sky.lerpColors(A.sky, B.sky, k); fog.color.copy(sky); fog.near = mix(A.fn, B.fn); fog.far = mix(A.ff, B.ff); hemi.color.lerpColors(A.hs, B.hs, k); hemi.groundColor.lerpColors(A.hg, B.hg, k); hemi.intensity = mix(A.hi, B.hi); sun.color.lerpColors(A.sc, B.sc, k); sun.intensity = mix(A.si, B.si); off.lerpVectors(A.so, B.so, k); renderer.toneMappingExposure = mix(A.ex, B.ex);
            const s = 28 / 1024, x = Math.round(her.x / s) * s, z = Math.round(her.z / s) * s; sun.target.position.set(x, her.y || 0, z); sun.position.copy(off).setLength(30).add(sun.target.position); sun.target.updateMatrixWorld();
            lamps.forEach((L, i) => { const a = A.l[i], b = B.l[i], at = b.at || a.at; if (at) L.position.copy(at); L.color.lerpColors(b.i ? b.c : a.c, b.i ? b.c : a.c, 1); L.distance = b.i ? b.r : a.r; L.intensity = mix(a.i, b.i) * (1 - b.f * (0.5 + 0.5 * Math.sin(t * 11 + i * 2) * Math.sin(t * 7.3))); const q = pin && pin.ls[i]; if (q) { if (q.at) L.position.set(...q.at); L.intensity *= q.k ?? 1; } }); k = own;
        },
        dispose() { sun.dispose(); sun.shadow.map = null; for (const L of lamps) L.dispose(); hemi.dispose(); },
    };
}
