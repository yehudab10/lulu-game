// features/space/moon/far-moon.js: 🌗 the moon from low up: one strip of it ahead of the ship, curved as the ball is, with real hills on its edge. One draw. Its light is baked (scripts/space/moon-far.py): one low sun, long black
// shadows with soft ends; small craters come out of a tile, finer the lower she is. No air, so no haze: far things are as sharp as near ones, only smaller.
//
//  const M = makeMoon({ tier }); await M.load(slice); scene.add(M.obj); each frame: M.set(camera, { at: km flown, h: km up, turn: Quaternion scene → "her up is +y, ahead is −z" }) … M.dispose()
//  It is drawn after Earth and the stars (they stand behind it) and never nearer than anything of the ship. Rows are drawn from the far end to the near one, so the hills cover each other the right way without asking the depth.
import * as THREE from "three";
import { FAN, R } from "./far-data.js";

const URL0 = new URL("../../../../assets/space/", import.meta.url).href, K = Math.log((FAN.s1 - FAN.s0) / FAN.z0 + 1);
export const along = v => FAN.s0 + FAN.z0 * (Math.exp(v * K) - 1), wide = s => FAN.w0 + FAN.w1 * (1 - Math.exp(-Math.max(0, s) / FAN.k));
/** The rows are closer together where they meet the sky. */
const TIERS = { low: { u: 72, v: 84, map: "-1k" }, medium: { u: 120, v: 132, map: "" }, high: { u: 176, v: 190, map: "" } };

const VERT = `varying vec2 vU; varying vec2 vK; varying float vD; uniform mat4 uV, uM; uniform float uB; void main() { vU = uv; vK = position.xz; vec4 q = uM * vec4(position, 1.0); q.y -= uB * dot(q.xz, q.xz); vec4 p = uV * q; vD = -p.z; gl_Position = (projectionMatrix * vec4(p.xyz, 1.0)).xyww; }`;
const FRAG = `varying vec2 vU; varying vec2 vK; varying float vD; uniform sampler2D tL, tG; uniform float uK, uFill, uDawn; uniform vec3 uTint;
float g(vec2 p) { float a = texture2D(tG, p).r; return a * a * 2.38; }
void main() { float a = texture2D(tL, vU).r, L = a * a; vec2 k = vec2(vK.x, -vK.y);
  float d = mix(1.0, g(k / 13.0) * 0.62 + g(k / 41.0 + 0.31) * 0.38, 0.85);
#if TIER > 0
  d *= mix(1.0, g(k / 4.1 + 0.7), 0.5);
#endif
  L *= d * smoothstep(0.0, 0.30, uDawn * 1.6 - (1.0 - a) - 0.30 * (vK.x / 600.0 + 0.5)); vec3 c = uTint * L * uK + vec3(0.55, 0.75, 1.0) * uFill * (0.6 + 0.4 * d);
  c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) * 0.004; gl_FragColor = vec4(max(c, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function makeMoon({ tier = "medium", base = URL0 } = {}) {
    const T = TIERS[tier] || TIERS.medium, tex = [], U = { uV: { value: new THREE.Matrix4() }, uM: { value: new THREE.Matrix4() }, uB: { value: 0 }, uDawn: { value: 1 }, tL: { value: null }, tG: { value: null }, uK: { value: 1.15 }, uFill: { value: 0.004 }, uTint: { value: new THREE.Vector3(1.0, 0.985, 0.955) } };
    const mat = new THREE.ShaderMaterial({ name: "farmoon", vertexShader: VERT, fragmentShader: FRAG, uniforms: U, defines: { TIER: tier === "low" ? 0 : 1 }, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide }), geo = new THREE.BufferGeometry(), obj = new THREE.Mesh(geo, mat); obj.name = "Moon_far"; obj.frustumCulled = false; obj.renderOrder = -12;
    let ready = null, dead = false; const im = async n => { const r = await fetch(base + "moon-far-" + n + ".webp"); if (!r.ok) throw new Error("moon picture " + n + " " + r.status); return createImageBitmap(await r.blob(), { imageOrientation: "flipY", colorSpaceConversion: "none" }); };
    const put = (b, wrap) => { const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.format = THREE.RedFormat; t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = tier === "low" ? 2 : 8; t.needsUpdate = true; tex.push(t); return t; };
    async function load(slice) {
        const [a, g, h] = await Promise.all([im("light" + T.map), im("grain"), im("high")]); if (dead) return false; U.tL.value = put(a); U.tG.value = put(g, true); await slice(); const c = new OffscreenCanvas(h.width, h.height), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(h, 0, 0); const D = x.getImageData(0, 0, h.width, h.height).data, W = h.width, H = h.height; h.close(); const nu = T.u, nv = T.v, P = new Float32Array((nu + 1) * (nv + 1) * 3), Q = new Float32Array((nu + 1) * (nv + 1) * 2), I = new Uint32Array(nu * nv * 6);
        // (row 0 of the bitmap is the near end: it was turned over when it was read)
        const high = (u, v) => { const p = Math.max(0, Math.min(W - 1.001, u * W - 0.5)), q = Math.max(0, Math.min(H - 1.001, v * H - 0.5)), i = p | 0, j = q | 0, f = p - i, k = q - j, at = (a, b) => D[(b * W + a) * 4]; return FAN.low + (FAN.high - FAN.low) / 255 * ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - k) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * k); };
        for (let j = 0, n = 0; j <= nv; j++) { if (j % 24 === 23) await slice(); const v = j / nv, s = along(v), w = wide(s), th = s / R; for (let i = 0; i <= nu; i++, n++) { const u = i / nu, xx = (u * 2 - 1) * w, ph = xx / R, r = R + high(u, v); P[n * 3] = Math.sin(ph) * r; P[n * 3 + 1] = Math.cos(th) * Math.cos(ph) * r - R; P[n * 3 + 2] = -Math.sin(th) * Math.cos(ph) * r; Q[n * 2] = u; Q[n * 2 + 1] = v; } }
        { let n = 0; for (let j = nv - 1; j >= 0; j--) for (let q = 0; q < nu; q++) { const i = q % 2 ? nu - 1 - (q >> 1) : q >> 1, a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d = c2 + 1; I[n++] = a; I[n++] = b; I[n++] = c2; I[n++] = c2; I[n++] = b; I[n++] = d; } }
        geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(Q, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1)); return true;
    }
    const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _v = new THREE.Matrix4();
    return {
        obj, mat, U, tier, tex, load: slice => ready || (ready = load(slice || (() => new Promise(r => setTimeout(r)))).catch(e => { ready = null; throw e; })), upload(rd, i) { const t = tex[i]; if (t) rd.initTexture(t); return i < tex.length - 1; },
        /** at = km flown along the strip, h = km over its sea level, turn = scene axes → the moon's here (her up +y, ahead −z). ball 0…1 = seen as a ball, its edge bent (1: as if it were a third of its size); dawn 0…1 = the sun comes up
         *  over it: the rims first, then the plains, the hollows never (0 = its night side: black but for a breath of Earth's light) */
        set(camera, { at = 0, h = 50, turn = null, ball = 0, dawn = 1 } = {}) { camera.updateMatrixWorld(); _v.extractRotation(camera.matrixWorldInverse); if (turn) _v.multiply(_t.makeRotationFromQuaternion(turn).transpose()); const th = at / R; _m.makeRotationX(th).premultiply(_t.makeTranslation(0, -(R + h), 0)).multiply(_t.makeTranslation(0, R, 0)); U.uV.value.copy(_v); U.uM.value.copy(_m); U.uB.value = ball * 1.15 / R; U.uDawn.value = dawn; U.uFill.value = 0.004 + 0.005 * (1 - dawn); },
        dispose() { dead = true; for (const t of tex) { if (t.image && t.image.close) t.image.close(); t.dispose(); } tex.length = 0; geo.dispose(); mat.dispose(); obj.removeFromParent(); },
    };
}
