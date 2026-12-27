// PROOF D, STORY MODE: air you can see, where the low sun comes in at a door or a window. One box a shaft, both in one draw, ONE see-through layer (the usual way stacks five or ten).
//   const S = makeShafts([{ at: [x, y, z], w: [across], h: [up], reach: 4 }], { room: [[x, y, z], [x, y, z]] }); scene.add(S); S.userData.sync(camera) before each picture; S.userData.k.value = .5;
// The box is the opening pushed along the light. For every pixel: where does this look go in, where does it come out, how much lit air is in between. That's exact and needs no picture of the depth;
// it ends at the floor and the walls by itself (`room`: the inside of the room, low corner and high corner). Whoever stands IN the shaft gets all of it over them: at this strength it looks like dust in front of them.
import * as THREE from "three";
import { U } from "../../../js/features/story/look/light.js";
import { COMMON } from "../../../js/features/story/look/glsl.js";
const MAX = 4;
export function makeShafts(list, { room = [[-50, 0, -50], [50, 50, 50]], k = .5 } = {}) {
    const n = Math.min(MAX, list.length), g = new THREE.InstancedBufferGeometry(), box = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, .5); g.index = box.index; g.setAttribute("position", box.attributes.position); g.instanceCount = n; const which = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2); g.setAttribute("which", which);
    const v = a => new THREE.Vector3(...a), pad = (q, f) => Array.from({ length: MAX }, (_, i) => list[i] ? f(list[i]) : q), K = { value: k };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uO: { value: pad(v([0, 0, 0]), s => v(s.at)) }, uA: { value: pad(v([1, 0, 0]), s => v(s.w)) }, uB: { value: pad(v([0, 1, 0]), s => v(s.h)) }, uReach: { value: pad(1, s => s.reach || 4) }, uK: K, uLo: { value: v(room[0]) }, uHi: { value: v(room[1]) } },
        vertexShader: `attribute vec2 which; flat varying float vF; uniform vec3 uO[${MAX}], uA[${MAX}], uB[${MAX}], uKeyDir; uniform float uReach[${MAX}]; varying vec3 vW; flat varying int vI; flat varying mat3 vIn; void main() { vI = int(which.x + .5); vF = which.y; mat3 M = mat3(uA[vI], uB[vI], -uKeyDir * uReach[vI]); vIn = inverse(M); vW = uO[vI] + M * position; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
        fragmentShader: `precision highp float; ${COMMON} uniform vec3 uO[${MAX}]; uniform vec3 uLo, uHi; uniform float uReach[${MAX}], uK; varying vec3 vW; flat varying int vI; flat varying mat3 vIn; flat varying float vF;
        void main() { vec3 d = normalize(vW - cameraPosition), o = vIn * (cameraPosition - uO[vI]), r = vIn * d; vec3 a = -o / r, b = (1. - o) / r, lo = min(a, b), hi = max(a, b); float t0 = max(max(lo.x, lo.y), max(lo.z, 0.)), t1 = min(hi.x, min(hi.y, hi.z)); vec3 ra = (uLo - cameraPosition) / d, rb = (uHi - cameraPosition) / d, rl = min(ra, rb), rh = max(ra, rb); t0 = max(t0, max(rl.x, max(rl.y, rl.z))); t1 = min(t1, min(rh.x, min(rh.y, rh.z))); if (t1 <= t0) discard;
            vec3 m = o + r * (t0 + t1) * .5; vec2 e = min(m.xy, 1. - m.xy); float soft = smoothstep(0., .13, e.x) * smoothstep(0., .13, e.y) * smoothstep(1., .5, m.z) * smoothstep(-.02, .06, m.z);
            float ray = .25 + 1.3 * vnoise(vec2(m.x * 9. + m.y * 3. + uTime * .02, m.y * 6. - uTime * .015)); float near = smoothstep(.2, 1.1, t1), ph = .6 + .9 * pow(max(dot(d, uKeyDir), 0.), 3.);
            gl_FragColor = vec4(uKey * uExpo * (1. - exp(-(t1 - t0) * .55)) * soft * ray * near * ph * uK * vF * .16, 1.); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.userData.noShadow = true; mesh.userData.k = K; const M = new THREE.Matrix3(), p = new THREE.Vector3();
    // seen from inside, a shaft is a veil over the whole screen: dear, and nothing to look at. It fades as the lens comes within a metre or so, and isn't drawn in there at all (a talk, mostly)
    mesh.userData.sync = cam => { let c = 0; for (let i = 0; i < n; i++) { const s = list[i], r = s.reach || 4, K = U.uKeyDir.value; M.set(s.w[0], s.h[0], -K.x * r, s.w[1], s.h[1], -K.y * r, s.w[2], s.h[2], -K.z * r).invert(); p.copy(cam.position).sub(v(s.at)).applyMatrix3(M); const out = (x, l) => Math.max(0, -x, x - 1) * l, d = Math.hypot(out(p.x, Math.hypot(...s.w)), out(p.y, Math.hypot(...s.h)), out(p.z, r)), f = Math.min(1, d / 1.2); if (f > .02) { which.setX(c, i); which.setY(c++, f); } } g.instanceCount = c; mesh.visible = c > 0; which.needsUpdate = true; };
    return mesh;
}
