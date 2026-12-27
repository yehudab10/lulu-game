// features/space/moon/ground-dust.js: 💨 dust where there is no air. Every grain flies the line it was thrown on, up and straight down again, and lies there. Nothing hangs, nothing curls, no cloud: a kick is a fan, a landing is a flat ring.
// All in the vertex shader (where from, how fast, when), one draw, a fixed number of grains that take turns.
import * as THREE from "three";
import { LOW } from "./moon-data.js";
import { CAST, MOON, PLACE } from "./ground-look.js";

const VERT = `attribute vec4 aO, aV; attribute vec2 aS; uniform float uT, uPx; varying vec3 vP; varying vec2 vK;
void main() { float t = uT - aO.w; if (t < 0.0 || t > aV.w) { gl_Position = vec4(0.0, 0.0, 9.0, 1.0); gl_PointSize = 0.0; return; } vec3 p = aO.xyz + aV.xyz * t; p.y -= ${(LOW.g / 2).toFixed(3)} * t * t; vP = p; vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q;
 float u = t / aV.w, s = aS.x * (1.0 + aS.y * 2.2 * u) * uPx * projectionMatrix[1][1] / max(0.3, -q.z); gl_PointSize = max(s, 1.3); vK = vec2(mix(1.0, 0.32 * (1.0 - u) * (1.0 - u), aS.y) * min(1.0, s * s / 1.7) * smoothstep(0.0, 0.03, t), aS.y); }`;
const FRAG = `varying vec3 vP; varying vec2 vK; ${MOON}${CAST}${PLACE}
void main() { vec2 q = gl_PointCoord - 0.5; float r = dot(q, q) * 4.0; if (r > 1.0) discard; float a = vK.x * mix(smoothstep(1.0, 0.5, r), (1.0 - r) * (1.0 - r), vK.y); if (a < 0.01) discard; vec3 v = normalize(uEye - vP); vec2 c = clearOf(vP.xz);
 float sun = smoothstep(-0.03, 0.05, c.x + 0.04) * castLit(vP, 1.5), g = dot(v, uSun); vec3 col = uDust * (uSunC * sun * (0.62 + 0.25 * g * g + 0.55 * pow(max(0.0, -g), 5.0)) + uEarthC + uBack); gl_FragColor = vec4(col, a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function makeDust(kit, F, tier) {
    const N = { small: 160, low: 520, medium: 1000, high: 1700 }[tier] || 1000, g = new THREE.BufferGeometry(), O = new THREE.BufferAttribute(new Float32Array(N * 4).fill(-99), 4), V = new THREE.BufferAttribute(new Float32Array(N * 4), 4), S = new THREE.BufferAttribute(new Float32Array(N * 2), 2), all = [O, V, S], u = Object.assign({ uT: { value: 0 }, uPx: { value: 400 } }, kit.u); for (const [k, a] of [["aO", O], ["aV", V], ["aS", S]]) { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const m = new THREE.ShaderMaterial({ name: "moondust", uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false }), obj = new THREE.Points(g, m); obj.frustumCulled = false; obj.name = "Moon_dust"; obj.renderOrder = 5; obj.visible = false; kit.own.push(g, m); let at = 0, end = 0;
    const grain = (x, y, z, vx, vy, vz, big, late) => { const i = at; at = (at + 1) % N; let T = 2 * vy / LOW.g; for (let k = 0; k < 2; k++) { const dh = y - F.h(x + vx * T, z + vz * T); T = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * LOW.g * dh))) / LOW.g; } T = Math.max(0.05, Math.min(6, T)); const t0 = u.uT.value + late; O.setXYZW(i, x, y, z, t0); V.setXYZW(i, vx, vy, vz, T); S.setXY(i, big ? 0.09 + 0.10 * Math.random() : 0.009 + 0.020 * Math.random() ** 2, big ? 1 : 0); end = Math.max(end, t0 + T); for (const a of all) a.addUpdateRange(i * a.itemSize, a.itemSize); };
    const show = () => { for (const b of all) b.needsUpdate = true; obj.visible = true; };
    return {
        obj, get on() { return obj.visible; }, N,
        /** k = how hard (0.1 a step, 1 down from the top). dir = { x, z } a fan that way · null = a ring */
        kick(x, z, k = 0.3, dir = null) {
            const n = Math.round((dir ? 30 + 70 * k : 90 + 330 * k) * (N / 1000)), y = F.h(x, z) + 0.02, a0 = dir ? Math.atan2(dir.x, dir.z) : 0; for (let i = 0; i < n; i++) {
                const big = i % 4 === 0, a = dir ? a0 + (Math.random() + Math.random() - 1) * 0.95 : (i + Math.random()) / n * Math.PI * 2, q = Math.random(), sp = dir ? (0.5 + 1.5 * q) * (0.5 + 1.1 * k) : (0.55 + 0.45 * Math.sqrt(q)) * (0.9 + 2.3 * k) * (0.92 + 0.08 * Math.sin(a * 7)), el = dir ? 0.35 + 0.55 * Math.random() : 0.20 + 0.30 * Math.random() * Math.random(), r = dir ? 0.05 * Math.random() : 0.10 + 0.08 * Math.random();
                grain(x + Math.sin(a) * r, y, z + Math.cos(a) * r, Math.sin(a) * Math.cos(el) * sp, Math.sin(el) * sp, Math.cos(a) * Math.cos(el) * sp, big, dir ? 0.03 * Math.random() : 0.02 * Math.random()); } show();
        },
        /** One grain by hand (the wind of the engine on the way down): from, how fast */
        grain(x, y, z, vx, vy, vz, big = false) { grain(x, y, z, vx, vy, vz, big, 0); show(); },
        step(dt, h) { const t = u.uT; t.value += dt; if (t.value > 600 && t.value > end) { t.value = 0; end = 0; O.array.fill(-99); O.clearUpdateRanges(); O.needsUpdate = true; } u.uPx.value = h * 0.5; if (t.value > end) obj.visible = false; },
    };
}
