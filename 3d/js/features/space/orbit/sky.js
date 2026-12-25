// features/space/orbit/sky.js: ✨ what is around Earth: stars that are points and not noise, the faint band of the galaxy, the moon with its seas, the sun and how it glares. Five draws at most, no
// picture downloaded. All of it hangs on one group that follows the camera; `turn` = scene axes from sky axes, so the stars wheel past as she flies round.
import * as THREE from "three";

const rnd = s => () => { s = Math.imul(s ^ (s >>> 15), 1 | s); s ^= s + Math.imul(s ^ (s >>> 7), 61 | s); return ((s ^ (s >>> 14)) >>> 0) / 4294967296; };
const POLE = new THREE.Vector3(0.42, 0.78, -0.46).normalize();          // the galaxy's band is the great circle round this
const TINT = ["#9DB9FF", "#C4D4FF", "#FFFFFF", "#FFF4E0", "#FFDDB0", "#FFBE86"];
const FAR = 400;
/** Sizes in points, light by magnitude: many faint, a few that you would name. */
function stars(n) {
    const R = rnd(91), P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n), v = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
        do { v.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); } while (v.lengthSq() > 1 || v.lengthSq() < 0.01); v.normalize();
        if (i % 5 < 2) v.addScaledVector(POLE, -v.dot(POLE) * (0.72 + R() * 0.25)).normalize();                  // (two of five near the band)
        const m = Math.pow(R(), 5.5), b = 0.16 + 1.5 * m; v.toArray(P, i * 3); c.set(TINT[Math.min(5, Math.floor(R() * R() * 3 + R() * 3))]).multiplyScalar(b); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; S[i] = 1.15 + 1.9 * Math.pow(m, 0.55);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("size", new THREE.BufferAttribute(S, 1));
    const m = new THREE.ShaderMaterial({ name: "stars", uniforms: { uK: { value: 1 }, uPx: { value: 1 } }, vertexShader: `attribute vec3 color; attribute float size; varying vec3 vC; varying float vR; uniform float uPx; void main() { vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position * ${FAR}.0, 1.0); gl_Position = p.xyww; float s = size * uPx; vR = max(s, 2.0); gl_PointSize = vR + 1.0; vC = color * min(1.0, s * s / 4.0); }`,
        fragmentShader: `varying vec3 vC; varying float vR; uniform float uK; void main() { float d = length(gl_PointCoord - 0.5) * (vR + 1.0) / vR * 2.0, a = exp(-d * d * 2.6) - 0.05; if (a <= 0.0) discard; gl_FragColor = vec4(vC * a * uK, 1.0); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`.replace("1.0); #inc", "1.0);\n#inc"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = -40; o.name = "stars"; return o;
}
/** The galaxy: a soft belt with dark lanes, painted once on a small canvas-free texture. */
function band() {
    const W = 512, H = 64, D = new Uint8Array(W * H * 4), R = rnd(5), lat = Array.from({ length: 5 }, (_, o) => { const n = 10 << o, a = new Float32Array(n * 17); for (let i = 0; i < a.length; i++) a[i] = R(); return { n, a }; });
    const N = (u, v, o) => { const { n, a } = lat[o], x = u * n, y = v * 3 * (1 + o * 1.05), i = Math.floor(x), j = Math.floor(y); let p = x - i, q = y - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const h = (k, l) => a[(k % n) + (l % 17) * n]; return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = x / W, v = y / (H - 1), k = (y * W + x) * 4, f = N(u, v, 0) * 0.34 + N(u, v, 1) * 0.27 + N(u, v, 2) * 0.19 + N(u, v, 3) * 0.12 + N(u, v, 4) * 0.08, c = Math.abs(v - 0.5 - (f - 0.5) * 0.12) * 2, core = 0.55 + 0.45 * Math.cos((u - 0.3) * Math.PI * 2);
        const a = (Math.exp(-c * c * 14) * 0.75 + Math.exp(-c * c * 3.4) * 0.30) * (0.15 + 1.25 * f) * (0.55 + 0.6 * core), lane = Math.exp(-Math.pow((v - 0.5 - (f - 0.5) * 0.30) * 17, 2)) * Math.min(1, Math.max(0, (f - 0.42) * 6)) * core, e = Math.max(0, a * (1 - lane * 0.8) - 0.04) * Math.min(1, v * 9) * Math.min(1, (1 - v) * 9);
        D[k] = 255 * Math.min(1, e * (0.74 + 0.20 * core)); D[k + 1] = 255 * Math.min(1, e * (0.80 + 0.08 * core)); D[k + 2] = 255 * Math.min(1, e * (1.05 - 0.14 * core)); D[k + 3] = 255;
    }
    const t = new THREE.DataTexture(D, W, H); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    const g = new THREE.CylinderGeometry(FAR * 0.9, FAR * 0.9, FAR * 0.62, 40, 1, true), m = new THREE.ShaderMaterial({ name: "galaxy", uniforms: { t: { value: t }, uK: { value: 1 } }, vertexShader: `varying vec2 vU; void main() { vU = uv; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position = p.xyww; }`, fragmentShader: `uniform sampler2D t; uniform float uK; varying vec2 vU; void main() { vec3 c = texture2D(t, vU).rgb; c = c * c * uK * 0.075; c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) * 0.0011; gl_FragColor = vec4(max(c, 0.0), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    const o = new THREE.Mesh(g, m); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), POLE); o.frustumCulled = false; o.renderOrder = -42; o.name = "galaxy"; return o;
}
/** A quad that looks at the camera, placed by direction. */
const quad = (frag, uniforms, order, name, add = true) => { const m = new THREE.ShaderMaterial({ name, uniforms: Object.assign({ uDir: { value: new THREE.Vector3(0, 0, -1) }, uSize: { value: 0.1 } }, uniforms), vertexShader: `uniform vec3 uDir; uniform float uSize; varying vec2 vP; void main() { vP = position.xy; vec3 c = mat3(viewMatrix) * uDir, x = normalize(cross(vec3(0.0, 1.0, 0.0), c)), y = cross(c, x); vec4 p = projectionMatrix * vec4((c + (x * position.x + y * position.y) * uSize) * ${FAR}.0, 1.0); gl_Position = p.xyww; }`, fragmentShader: frag, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); const g = new THREE.PlaneGeometry(2, 2), o = new THREE.Mesh(g, m); m.side = THREE.DoubleSide; o.frustumCulled = false; o.renderOrder = order; o.name = name; return o; };
const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;
const MOON = `varying vec2 vP; uniform vec3 uL; uniform float uK;
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float s(vec2 p, vec2 c, vec2 r) { p = (p - c) / r; return exp(-dot(p, p) * 1.3); }
void main() { float r = length(vP), w = fwidth(r); if (r > 1.0 + w) discard; vec3 q = vec3(vP, sqrt(max(0.0, 1.0 - r * r))); vec2 p = vP + (vec2(n(vP * 5.0), n(vP * 5.0 + 9.0)) - 0.5) * 0.22;
 float sea = s(p, vec2(-0.32, 0.42), vec2(0.30, 0.24)) + s(p, vec2(0.20, 0.42), vec2(0.17, 0.15)) + s(p, vec2(0.36, 0.14), vec2(0.20, 0.15)) + s(p, vec2(0.62, 0.26), vec2(0.10, 0.09)) + s(p, vec2(0.58, -0.08), vec2(0.14, 0.19)) + s(p, vec2(-0.58, 0.05), vec2(0.24, 0.42)) + s(p, vec2(-0.30, -0.28), vec2(0.20, 0.16)); sea = smoothstep(0.32, 0.85, sea);
 float ray = exp(-pow(length(vP - vec2(-0.1, -0.68)) * 9.0, 2.0)), a = mix(0.62, 0.27, sea) * (0.82 + 0.3 * n(vP * 9.0) + 0.16 * n(vP * 26.0)) + ray * 0.3; float l = smoothstep(-0.02, 0.22, dot(q, uL)); gl_FragColor = vec4(vec3(1.0, 0.975, 0.93) * a * (l * 0.8 + 0.008) * uK, smoothstep(1.0 + w, 1.0 - w, r));${TAIL}`;
const SUN = `varying vec2 vP; uniform vec3 uC; uniform float uK, uDisc; void main() { float r = length(vP); if (r > 1.0) discard; float e = (1.0 - r) * (1.0 - r); float disc = smoothstep(0.0135, 0.0105, r), a = 0.00042 / (r * r + 0.00035) + 0.030 * exp(-r * 9.0) + 0.012 * exp(-r * 3.2), t = atan(vP.y, vP.x); a *= 1.0 + 0.16 * sin(t * 6.0 + 0.4) * exp(-r * 6.0) + 0.09 * sin(t * 13.0 + 2.0) * exp(-r * 5.0); vec3 c = uC * mix(vec3(1.0, 0.72, 0.42), vec3(1.0), exp(-r * 7.0)) * (a * e * 1.5 * uK) + uC * disc * 12.0 * uDisc; c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) * 0.004 * e * min(1.0, uK * 3.0); gl_FragColor = vec4(max(c, 0.0), 1.0);${TAIL}`;

export const LOOK = { sun: 0.93, disc: 0.0116 };
/** makeSky({ tier }) → { obj, set({ sun, moon, turn, day 0..1, sunK, sunC, px }), dispose() }: sun / moon = directions in scene axes; day = how much of the lit Earth fills her eyes (stars step back); sunK = how much of the sun is seen */
export function makeSky({ tier = "high" } = {}) {
    const obj = new THREE.Group(), st = stars(tier === "low" ? 1900 : tier === "medium" ? 3200 : 4600), ga = band(), wheel = new THREE.Group(); wheel.add(st, ga); obj.name = "sky";
    const mo = quad(MOON, { uL: { value: new THREE.Vector3(0.6, 0.2, 0.4) }, uK: { value: 1 } }, -30, "moon", false), su = quad(SUN, { uC: { value: new THREE.Vector3(1, 0.96, 0.9) }, uK: { value: 1 }, uDisc: { value: 1 } }, -10, "sun"); mo.material.uniforms.uSize.value = 0.034; su.material.uniforms.uSize.value = LOOK.sun; su.material.depthTest = true;
    obj.add(wheel, mo, su); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3();
    return {
        obj, stars: st, galaxy: ga, moon: mo, sun: su,
        set(o) {
            if (o.turn) wheel.quaternion.copy(o.turn); const night = 1 - (o.day || 0); if (o.px) st.material.uniforms.uPx.value = o.px; st.material.uniforms.uK.value = 0.34 + 0.9 * night; ga.material.uniforms.uK.value = 0.10 + 0.9 * night; ga.visible = night > 0.08;
            if (o.sun) su.material.uniforms.uDir.value.copy(o.sun); su.material.uniforms.uK.value = o.sunK == null ? 1 : o.sunK; su.material.uniforms.uDisc.value = o.disc == null ? 1 : o.disc; su.visible = su.material.uniforms.uK.value > 0.002; if (o.sunC) su.material.uniforms.uC.value.copy(o.sunC);
            if (o.moon && o.camera) { mo.material.uniforms.uDir.value.copy(o.moon); a.copy(o.moon).transformDirection(o.camera.matrixWorldInverse); x.set(0, 1, 0).cross(a).normalize(); y.copy(a).cross(x); b.copy(o.sun || a).transformDirection(o.camera.matrixWorldInverse); mo.material.uniforms.uL.value.set(b.dot(x), b.dot(y), -b.dot(a)).normalize(); }
        },
        dispose() { for (const m of [st, ga, mo, su]) { m.geometry.dispose(); m.material.dispose(); } ga.material.uniforms.t.value.dispose(); if (obj.parent) obj.parent.remove(obj); },
    };
}
