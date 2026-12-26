// features/space/site/light.js: 🔥 what the fire does to a field: its light on the grass, everybody's long shadow away from it, its warmth on the side of them that looks at it; and at night the grass
// between the lamps goes dark, so that the fire is the light. Three small things, no lamp of the engine's own (one more of those and every material in the world would be made again).
import * as THREE from "three";
import { LIGHT } from "./mat.js";
import { noise } from "./fx.js";
import { CROSS, FLOODS, LAMPS, PAD, SHOP, CONTROL, STAND } from "./site-data.js";

const X0 = -190, X1 = 190, Z0 = -250, Z1 = 134, N = 64;
/** Where there is light at night anyway: a tiny picture of the lamps, 6 m to a dot. */
function* lamps() {
    const L = [...LAMPS.map(([x, , z]) => [x, z, 13, 0.9]), ...FLOODS.map(([x, z]) => [x, z, 12, 0.5]), [PAD.x, PAD.z, 38, 1], [CROSS.x, CROSS.z, 20, 0.35], [SHOP.x, SHOP.z + 9, 14, 0.8], [CONTROL.x, CONTROL.z, 20, 0.7], [(STAND.x0 + STAND.x1) / 2, STAND.z0, 17, 0.55], [-66, 42, 16, 0.9]];
    const d = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) { if (j % 6 === 5) yield; for (let i = 0; i < N; i++) { const x = X0 + (i + 0.5) / N * (X1 - X0), z = Z0 + (j + 0.5) / N * (Z1 - Z0); let k = 0; for (let c = 0; c < L.length; c++) { const l = L[c], p = x - l[0], w = z - l[1], e = (p * p + w * w) / (l[2] * l[2]); if (e < 9) k = Math.max(k, l[3] * Math.exp(-e)); } const q = (j * N + i) * 4; d[q] = k * 255; d[q + 3] = 255; } }
    const t = new THREE.DataTexture(d, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** The grass: over the world's own, under everything of ours. One draw, only when there is fire or night. set(night, on) */
export function* lawn() {
    const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0.02, (Z0 + Z1) / 2), map = yield* lamps(), u = { uFireP: LIGHT.uFireP, uFireK: LIGHT.uFireK, uFireR: LIGHT.uFireR, uNoise: { value: noise() }, uLamps: { value: map }, uDark: { value: 0 } };
    // (not "transparent": it has to be laid down before our own concrete, which is painted over it)
    const m = new THREE.ShaderMaterial({ uniforms: u, name: "SpaceLawn", depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: "varying vec3 vP; varying float vE; void main() { vP = position; vec4 e = modelViewMatrix * vec4(position, 1.0); vE = -e.z; gl_Position = projectionMatrix * e; }",
        fragmentShader: `varying vec3 vP; varying float vE; uniform vec3 uFireP; uniform float uFireK, uFireR, uDark; uniform sampler2D uNoise, uLamps; void main() {
            vec2 q = (vP.xz - vec2(${X0.toFixed(1)}, ${Z0.toFixed(1)})) / vec2(${(X1 - X0).toFixed(1)}, ${(Z1 - Z0).toFixed(1)}), e = smoothstep(vec2(0.0), vec2(0.16), q) * smoothstep(vec2(1.0), vec2(0.84, 0.97), q); float edge = e.x * e.y, n = texture2D(uNoise, vP.xz * 0.09).r, m = texture2D(uNoise, vP.xz * 0.41).g;
            vec3 L = uFireP - vP; float d = length(L), at = 1.0 / (1.0 + d * d / (uFireR * uFireR)); at *= at; float nl = clamp(L.y / max(d, 0.1) * 0.8 + 0.2, 0.0, 1.0), f = uFireK * at * nl;
            vec3 lit = vec3(0.36, 0.40, 0.13) * (0.62 + 0.5 * n + 0.42 * m) * vec3(2.6, 1.15, 0.38) * f * edge;
            float k = uDark * edge * (1.0 - texture2D(uLamps, q).r) * (1.0 - clamp(f * 1.6, 0.0, 0.85)); gl_FragColor = vec4(lit, k);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }` });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 0.5; mesh.name = "Space_lawn"; mesh.visible = false;
    return { mesh, set(night, near) { u.uDark.value = 0.5 * night; mesh.visible = near && (night > 0.04 || LIGHT.uFireK.value > 0.01); }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); map.dispose(); } };
}
/** What always stands there and throws a shadow when the fire comes near: [x, z, half as wide, how high]. */
const STILL = [[-16, -84, 0.8, 2.2], [-12.6, -85.6, 0.8, 2.1], [-82, -92, 0.8, 2.3], [-79, -120, 0.8, 2.1], [-66, -138, 0.8, 2.3], [-20, -132, 0.8, 2.2], [-10, -118, 0.8, 2.1], [-31, -146, 0.8, 2.3], [6, -104, 0.8, 2.1], [-23, -76, 1, 1.2], [-14, -96, 0.14, 8]];
/** Shadows away from the fire, soft at their far end: one draw. begin(); add(x, z, w, h); end() (the site's metres). */
export function casts(max = 48) {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 1, 1, 6).rotateX(-Math.PI / 2).translate(0, 0, 0.5); g.index = q.index; g.setAttribute("position", q.attributes.position); const A = new THREE.InstancedBufferAttribute(new Float32Array((max + STILL.length) * 4), 4); A.setUsage(THREE.DynamicDrawUsage); STILL.forEach((s, i) => A.array.set(s, i * 4)); g.setAttribute("aC", A); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const u = { uFireP: LIGHT.uFireP, uFireK: LIGHT.uFireK, uFireR: LIGHT.uFireR }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, name: "SpaceCasts",
        vertexShader: "attribute vec4 aC; uniform vec3 uFireP; uniform float uFireK, uFireR; varying vec2 vQ; varying float vK; void main() { vec2 d = aC.xy - uFireP.xz; float D = max(length(d), 0.5); d /= D; float len = clamp(aC.w * D / max(uFireP.y - aC.w, 0.6), 0.6, 9.0 + aC.w * 4.0), z = position.z * (len + 0.3) - 0.15, w = aC.z * (1.0 + 0.9 * position.z); vQ = vec2(position.x, position.z); float at = 1.0 / (1.0 + D * D / (uFireR * uFireR)); vK = clamp(uFireK * at * at * 2.2, 0.0, 0.62); vec2 p = aC.xy + d * z + vec2(d.y, -d.x) * position.x * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0.07, p.y, 1.0); }",
        fragmentShader: "varying vec2 vQ; varying float vK; void main() { float s = mix(0.35, 0.95, vQ.y), a = (1.0 - smoothstep(1.0 - s, 1.0, abs(vQ.x))) * (1.0 - smoothstep(0.3, 1.0, vQ.y)); gl_FragColor = vec4(0.035, 0.03, 0.06, a * vK); }" }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.visible = false; mesh.name = "Space_casts"; let n = 0;
    return { mesh, begin() { n = STILL.length; }, add(x, z, w = 0.27, h = 1.75) { if (n < A.count) A.array.set([x, z, w, h], n++ * 4); }, end(on) { mesh.visible = on && LIGHT.uFireK.value > 0.02; g.instanceCount = n; A.needsUpdate = mesh.visible; }, dispose() { mesh.removeFromParent(); g.dispose(); q.dispose(); m.dispose(); } };
}
/** The fire's place in the world (LIGHT.uFireP is the site's metres). */
export const FIREW = { value: new THREE.Vector3(0, -1e4, 0) };
/** Somebody's own material, warmed on the side that looks at the fire: a copy (the maker's stays as it is). */
export function warmed(m) {
    const c = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : ""; c.onBeforeCompile = (s, r) => {
        if (was) was.call(m, s, r); s.uniforms.uFireW = FIREW; s.uniforms.uFireK = LIGHT.uFireK; s.uniforms.uFireR = LIGHT.uFireR;
        s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec3 uFireW; uniform float uFireK, uFireR;\nvoid main() {").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ vec3 fl = (viewMatrix * vec4(uFireW, 1.0)).xyz + vViewPosition; float fd = length(fl), fa = 1.0 / (1.0 + fd * fd / (uFireR * uFireR)); totalEmissiveRadiance += (diffuseColor.rgb + 0.035) * vec3(2.6, 1.15, 0.38) * uFireK * fa * fa * (0.08 + 1.1 * clamp(dot(normal, fl / max(fd, 0.1)), 0.0, 1.0)); }");
    }; c.customProgramCacheKey = () => key + "|spacefire"; return c;
}
/** Every mesh under `root` gets the warmed copy of its material → what was made (to throw away). */
export function warmAll(root) { const M = new Map(); root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; if (!M.has(o.material)) M.set(o.material, warmed(o.material)); o.material = M.get(o.material); }); return [...M.values()]; }
