// features/space/site/fx.js: ☁️ what is soft: the noise, the clouds of mist and dust, the fire. No game state; every one of them is a pure function of the seconds it is given,
// so somebody who arrives in the middle sees the same picture as the one who was there from the start.
import { needs } from "../../../core/ahead.js";
import * as THREE from "three";

// ── the noise: one small tile for all of it (R: soft, G: finer, B: stretched) ──
let NOISE = null;
export function noise() { if (!NOISE) for (const q = noiseSteps(); !q.next().done;); return NOISE; }
/** The same, a layer a step: for whoever has the time. */
export function* noiseSteps() {
    if (NOISE) return; const N = 128, d = new Uint8Array(N * N * 4); let a = 90210; const R = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const layer = (cx, cy) => { const g = new Float32Array(cx * cy).map(R), o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * cx, v = y / N * cy, i = u | 0, j = v | 0, f = u - i, h = v - j, p = f * f * (3 - 2 * f), q = h * h * (3 - 2 * h), at = (m, n) => g[(n % cy) * cx + (m % cx)]; o[y * N + x] = (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q; } return o; };
    const L = []; for (const [cx, cy] of [[4, 4], [8, 8], [16, 16], [32, 32], [32, 8], [16, 4]]) { L.push(layer(cx, cy)); yield; } if (NOISE) return;
    for (let i = 0; i < N * N; i++) { d[i * 4] = 255 * (L[0][i] * 0.5 + L[1][i] * 0.28 + L[2][i] * 0.15 + L[3][i] * 0.07); d[i * 4 + 1] = 255 * (L[1][i] * 0.45 + L[2][i] * 0.33 + L[3][i] * 0.22); d[i * 4 + 2] = 255 * (L[5][i] * 0.6 + L[4][i] * 0.4); d[i * 4 + 3] = 255; }
    yield; if (NOISE) return; NOISE = new THREE.DataTexture(d, N, N); NOISE.wrapS = NOISE.wrapT = THREE.RepeatWrapping; NOISE.magFilter = THREE.LinearFilter; NOISE.minFilter = THREE.LinearMipmapLinearFilter; NOISE.generateMipmaps = true; NOISE.needsUpdate = true;
}

// ── puffs: soft round clouds, lit from the sun's side, warm on the side of the fire. One draw however many. ──
// Each one is: born at `birth`, lives `life` s, starts at p, thrown with v and braked by the air (drag), lifted, carried by the wind, swelling from s0 to s1.
const PV = /* glsl */`
attribute vec4 aP; attribute vec4 aV; attribute vec4 aL; attribute vec3 aS;
uniform float uT, uLoop, uDrag, uLift, uFloor, uAmount, uFar; uniform vec3 uWind, uFire; uniform float uFireR, uFireK, uPitch;
varying vec2 vQ; varying float vA, vSeed, vHot, vAge, vUp; varying vec3 vR, vU, vF;
#include <fog_pars_vertex>
void main() {
    float t = uT - aL.x, life = aL.y; if (uLoop > 0.0) t = mod(t, life);
    float on = step(0.0, t) * step(t, life) * step(aL.w, uAmount), a = clamp(t / life, 0.0, 1.0);
    float run = (1.0 - exp(-uDrag * t)) / uDrag; vec3 c = aP.xyz + aV.xyz * run + uWind * t * t / (t + 6.0); c.y += uLift * t * (0.6 + aL.w * 0.8);
    float size = mix(aS.x, aS.y, 1.0 - exp(-aP.w * t)); c.y = max(c.y, uFloor + size * 0.36);
    vA = on * smoothstep(0.0, min(0.07, 0.7 / life), a) * (1.0 - smoothstep(aS.z, 1.0, a)); vSeed = aL.z; vAge = a;
    vec4 w = modelMatrix * vec4(c, 1.0); float df = distance(c, uFire); vHot = uFireK * exp(-df * df / (uFireR * uFireR));
    vec4 mvPosition = viewMatrix * w; float r = aL.z * 6.283 + (aL.w - 0.5) * t * 0.18, cs = cos(r), sn = sin(r); vQ = position.xy * 2.0; vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
    { vec2 co = q * size * vec2(1.0, uPitch); vUp = uFloor < -999.0 ? 1.0 : (w.y + dot(viewMatrix[1].xy, co)) / clamp(size * 0.34, 0.8, 4.2); }      // (how high this corner is over the grass: the cloud lies down on it, it isn't cut off by it)
    size *= on; if (uFar > 0.0) { float ff = uFar / max(uFar, length(mvPosition.xyz)); mvPosition.xyz *= ff; size *= ff; } mvPosition.xy += q * size * vec2(1.0, uPitch);
    vR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vF = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
    vec3 R0 = vR * cs + vU * sn, U0 = vU * cs - vR * sn; vR = R0; vU = U0;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;
const PF = /* glsl */`
uniform sampler2D uNoise; uniform vec3 uSun, uLit, uShade, uHot, uTint; uniform float uSoft, uT, uAlpha, uFogK, uFlat; varying vec2 vQ; varying float vA, vSeed, vHot, vAge, vUp; varying vec3 vR, vU, vF;
#include <fog_pars_fragment>
void main() {
    float r2 = dot(vQ, vQ); if (r2 > 1.0 || vA < 0.004) discard;
    vec2 q = vQ * 0.21 + vec2(vSeed * 7.13, vSeed * 3.71); float n = texture2D(uNoise, q + vec2(0.0, uT * 0.004)).r, m = texture2D(uNoise, q * 2.3 - vec2(uT * 0.006, 0.0)).g;
    float body = 1.0 - r2, d = body * 1.25 + (n - 0.5) * 1.5 + (m - 0.5) * 0.55 - 0.16 - vAge * 0.22; float a = smoothstep(0.0, uSoft, d) * smoothstep(0.0, 0.16, body) * smoothstep(0.0, 1.0, vUp - (n - 0.42) * 1.5); if (a < 0.004) discard;
    vec3 nn = normalize(vR * (vQ.x + (n - 0.5) * 1.3) + vU * (vQ.y + (m - 0.5) * 1.3) + vF * sqrt(max(0.05, body)));
    float l = dot(nn, uSun) * 0.5 + 0.5; l = mix(l, 0.75, uFlat); vec3 c = mix(uShade, uLit, l * l * (3.0 - 2.0 * l)) * uTint; c *= 0.86 + 0.28 * m;
    c += uHot * vHot * (0.35 + 0.65 * m) * (0.55 + 0.45 * clamp(-nn.y + 0.4, 0.0, 1.0));
    gl_FragColor = vec4(c, a * vA * uAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef USE_FOG
        #ifdef FOG_EXP2
            float ff = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
            float ff = smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ff * uFogK);
    #endif
}`;
/** list = [{ p: [x,y,z], v: [x,y,z], birth, life, s0, s1, grow, fade (0..1 of its life when it starts to go), k (0..1: shown when `amount` ≥ k), seed }] */
export function puffs(list, o = {}) {
    const n = list.length, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute("position", q.attributes.position); g.instanceCount = n;
    const P = new Float32Array(n * 4), V = new Float32Array(n * 4), L = new Float32Array(n * 4), S = new Float32Array(n * 3);
    list.forEach((e, i) => { P.set([...e.p, e.grow ?? 0.6], i * 4); V.set([...(e.v || [0, 0, 0]), 0], i * 4); L.set([e.birth || 0, e.life || 8, e.seed ?? (i * 0.618) % 1, e.k ?? (i * 0.381) % 1], i * 4); S.set([e.s0 ?? 1, e.s1 ?? 4, e.fade ?? 0.45], i * 3); });
    g.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute("aV", new THREE.InstancedBufferAttribute(V, 4)); g.setAttribute("aL", new THREE.InstancedBufferAttribute(L, 4)); g.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const u = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uNoise: { value: noise() }, uT: { value: 0 }, uLoop: { value: o.loop ? 1 : 0 }, uDrag: { value: o.drag ?? 0.5 }, uLift: { value: o.lift ?? 0.3 }, uFloor: { value: o.floor ?? -1e4 }, uAmount: { value: 1 }, uFar: { value: o.far || 0 }, uWind: { value: new THREE.Vector3(...(o.wind || [0, 0, 0])) },
        uFire: { value: new THREE.Vector3(0, -1e4, 0) }, uFireR: { value: o.fireR ?? 20 }, uFireK: { value: 0 }, uPitch: { value: o.pitch ?? 1 }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.4).normalize() }, uLit: { value: new THREE.Color("#ffffff") }, uShade: { value: new THREE.Color("#8f9db4") }, uHot: { value: new THREE.Color(1.9, 0.72, 0.2) }, uTint: { value: new THREE.Color(o.tint || "#ffffff") }, uSoft: { value: o.soft ?? 0.55 }, uAlpha: { value: o.alpha ?? 0.85 }, uFogK: { value: o.fog ?? 1 }, uFlat: { value: o.flat ?? 0 } });
    const m = new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, uniforms: u, transparent: true, depthWrite: false, fog: true, name: "SpacePuffs" }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = o.order ?? 3; mesh.name = o.name || "Space_puffs";
    return { mesh, u, n, dispose() { mesh.removeFromParent(); g.dispose(); q.dispose(); m.dispose(); } };
}

// ── the fire: a real volume (the eye's ray walks through it), so it holds from the side, from under it and from above ──
const FV = /* glsl */`varying vec3 vL; varying vec3 vC; uniform vec3 uCam; void main() { vL = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FF = /* glsl */`
uniform sampler2D uNoise; uniform float uT, uK, uLen, uR, uCut, uThin, uDay; varying vec3 vL; varying vec3 vC;
float rad(float s) { return uR * (0.62 + 0.62 * s + uThin * 3.0 * s * s) * (1.0 - 0.55 * smoothstep(0.55, 1.0, s) * (1.0 - uThin)); }
void main() {
    vec3 d = normalize(vL - vC), p = vL; float R = uR * (1.3 + 3.2 * uThin), a = dot(d.xz, d.xz), b = dot(p.xz, d.xz), c = dot(p.xz, p.xz) - R * R, h = max(0.0, b * b - a * c);
    float far = a > 1e-5 ? (-b + sqrt(h)) / a : 1e3; far = min(far, d.y < -1e-4 ? (-uLen - p.y) / d.y : d.y > 1e-4 ? -p.y / d.y : 1e3); if (d.y < 0.0) far = min(far, (uCut - p.y) / d.y); far = clamp(far, 0.0, uLen + 2.0 * R);
    float st = far / float(STEPS), jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), T = 1.0; vec3 L = vec3(0.0);
    for (int i = 0; i < STEPS; i++) {
        vec3 q = p + d * st * (float(i) + jit); float s = -q.y / uLen; if (s < 0.0 || s > 1.0) continue; float r = length(q.xz), w = rad(s);
        float n = texture2D(uNoise, vec2(q.x + q.z * 0.6, q.y * 0.34 + uT * 21.0) / (uR * 5.2)).b, m = texture2D(uNoise, vec2(q.z - q.x * 0.5, q.y * 0.5 + uT * 30.0) / (uR * 3.1)).g;
        float e = r / w + (n - 0.5) * (0.35 + 1.5 * s) + (m - 0.5) * (0.2 + 0.7 * s), den = smoothstep(1.0, 0.25, e) * smoothstep(1.0, 0.62, s + (n - 0.5) * 0.5);
        float cell = s * (7.0 - 3.0 * uK), dia = pow(0.5 + 0.5 * cos(cell * 6.2832), 5.0) * smoothstep(0.62, 0.05, r / w) * exp(-s * 3.4) * (1.0 - uThin);
        float core = smoothstep(0.5, 0.0, e) * exp(-s * 3.0), hot = clamp(core * 1.05 + dia * 0.9, 0.0, 1.6);
        vec3 col = mix(vec3(1.2, 0.16, 0.02), vec3(1.9, 0.5, 0.05), smoothstep(0.85, 0.1, e)); col = mix(col, vec3(2.7, 1.85, 0.8), clamp(hot, 0.0, 1.0)); col += vec3(1.6, 1.9, 2.3) * dia; col = mix(col, vec3(0.75, 0.62, 1.1), uThin * 0.55 * s);
        float k = 1.0 - exp(-den * st / uR * (2.3 + 3.2 * core + 2.4 * dia) * (1.0 - 0.8 * uThin)); L += T * k * col * (0.4 + 1.0 * m); T *= 1.0 - k * uDay;
    }
    gl_FragColor = vec4(L * uK, (1.0 - T) * smoothstep(0.0, 0.3, uK));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
/** The fire under r metres of nozzle: hangs down from 0,0,0. set(k 0..1, t, { len, cut (its own y where the ground is), thin (0..1 the higher, the wider and paler) }) */
export function fire(r, tier = "medium") {
    const steps = tier === "low" ? 7 : tier === "high" ? 18 : 12, geo = new THREE.CylinderGeometry(1, 1, 1, 14, 1).translate(0, -0.5, 0), u = { uNoise: { value: noise() }, uT: { value: 0 }, uK: { value: 0 }, uLen: { value: r * 8 }, uR: { value: r }, uCut: { value: -1e4 }, uThin: { value: 0 }, uDay: { value: 0.9 }, uCam: { value: new THREE.Vector3() } };
    const m = new THREE.ShaderMaterial({ vertexShader: FV, fragmentShader: FF, uniforms: u, defines: { STEPS: steps }, transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, name: "SpaceFire" });
    // (the drum it is seen through is made in the shader's own metres: a new length = new corners, not a scale, so the walk stays in metres)
    const base = geo.attributes.position.array.slice(), mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; mesh.name = "Space_fire"; let was = 0, wt = -1;
    return { mesh, u, set(k, t, o = {}) {
        mesh.visible = k > 0.01; if (!mesh.visible) return; const thin = o.thin || 0, L = Math.max(r * 0.6, Math.min(o.len ?? r * (3 + 6.5 * k), o.cut != null ? -o.cut : 1e4)), R = r * (1.3 + 3.2 * thin); u.uK.value = k * (0.94 + 0.06 * Math.sin(t * 47) * Math.sin(t * 31)); u.uT.value = t % 64; u.uThin.value = thin; u.uLen.value = o.cut != null ? Math.max(L, o.len ?? r * (3 + 6.5 * k)) : L; u.uCut.value = o.cut ?? -1e4;
        if (Math.abs(L - was) > 0.05 || Math.abs(thin - wt) > 0.004) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, base[i * 3] * R, base[i * 3 + 1] * L, base[i * 3 + 2] * R); p.needsUpdate = true; was = L; wt = thin; }
    }, dispose() { mesh.removeFromParent(); geo.dispose(); m.dispose(); } };
}
/** A soft round light that always faces the eye (the glow round the fire, the spark in the sky). */
const GF = /* glsl */`uniform vec3 uCol; uniform float uK, uCore, uOver; varying vec2 vQ; void main() { float r = length(vQ); if (r > 1.0) discard; float g = pow(1.0 - r, 3.4) + uCore * pow(1.0 - r, 22.0); gl_FragColor = vec4(uCol * uK * g, min(1.0, g * uK * uOver));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
export function glow(o = {}) {
    const g = new THREE.PlaneGeometry(2, 2), u = { uCol: { value: new THREE.Color(...(o.color || [1.9, 0.95, 0.4])) }, uK: { value: 0 }, uCore: { value: o.core ?? 0 }, uOver: { value: o.over ?? 0 }, uSize: { value: 1 }, uNear: { value: o.near || 0 }, uFar: { value: o.far || 1e5 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: "uniform float uSize, uNear, uFar; varying vec2 vQ; void main() { vQ = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float ff = uFar / max(uFar, length(p.xyz)); p.xyz *= ff; p.xy += position.xy * uSize * ff; gl_Position = projectionMatrix * p; p.z = min(p.z + uNear, -0.2); vec4 q = projectionMatrix * p; gl_Position.z = q.z / q.w * gl_Position.w; }", fragmentShader: GF, transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, depthTest: o.depth !== false, name: "SpaceGlow" });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = o.order ?? 6; mesh.visible = false; mesh.name = "Space_glow";
    return { mesh, u, set(k, size) { mesh.visible = k > 0.004; u.uK.value = k; u.uSize.value = size; }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}

// ── the ribbon: one unbroken column from the ground up to whoever is making it, under the puffs. A strip that turns to the eye, widening and drifting the way they do. ──
const RV = /* glsl */`
attribute vec4 aC; attribute vec4 aW; uniform float uT, uLift, uFar; uniform vec3 uWind, uHead, uFire; uniform float uFireR, uFireK; varying vec2 vQ; varying float vA, vHot, vY; varying vec3 vR, vU, vF;
#include <fog_pars_vertex>
void main() {
    float t = uT - aC.w, live = step(0.0, t); t = max(t, 0.0); vec3 c = live > 0.5 ? aC.xyz : uHead; vec3 wv = uWind * t * t / (t + 6.0); wv.y += uLift * t; float wob = aW.y; c += wv + vec3(sin(wob * 3.1), 0.0, cos(wob * 2.3)) * aW.x * 0.16 * (1.0 - exp(-0.1 * t));
    float w = mix(aW.x * 0.34, aW.x * 1.5, 1.0 - exp(-0.13 * t)) * mix(0.3, 1.0, smoothstep(0.0, 1.1, t));
    vec4 m = modelMatrix * vec4(c, 1.0), mvPosition = viewMatrix * m; vec3 tan = normalize((viewMatrix * modelMatrix * vec4(aW.z, sqrt(max(0.0, 1.0 - aW.z * aW.z - aW.w * aW.w)), aW.w, 0.0)).xyz), eye = normalize(mvPosition.xyz), side = cross(tan, eye); side /= max(0.25, length(side));
    float df = distance(c, uFire); vHot = uFireK * exp(-df * df / (uFireR * uFireR)); if (uFar > 0.0) { float ff = uFar / max(uFar, length(mvPosition.xyz)); mvPosition.xyz *= ff; w *= ff; } mvPosition.xyz += side * position.x * w;
    vQ = vec2(position.x, aW.y); vY = aC.y; vA = smoothstep(0.0, 0.35, t) * (1.0 - smoothstep(34.0, 88.0, t)); vR = (vec4(side, 0.0) * viewMatrix).xyz; vF = (vec4(-eye, 0.0) * viewMatrix).xyz;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;
const RF = /* glsl */`
uniform sampler2D uNoise; uniform vec3 uSun, uLit, uShade, uHot; uniform float uT, uAlpha, uFogK; varying vec2 vQ; varying float vA, vHot, vY; varying vec3 vR, vU, vF;
#include <fog_pars_fragment>
void main() {
    float n = texture2D(uNoise, vec2(vQ.x * 0.24 + 0.5, vQ.y * 0.31 - uT * 0.004)).r, m = texture2D(uNoise, vec2(vQ.x * 0.5, vQ.y * 0.9 + uT * 0.006)).g; float x = abs(vQ.x), a = smoothstep(1.0, 0.42, x + (n - 0.5) * 1.1 + (m - 0.5) * 0.35) * smoothstep(1.0, 0.86, x) * vA; if (a < 0.004) discard;
    float q = clamp(vQ.x + (n - 0.5) * 0.9, -1.0, 1.0); vec3 nn = normalize(vR * q + vF * sqrt(max(0.05, 1.0 - q * q)) + vec3(0.0, (m - 0.5) * 1.1, 0.0)); float l = dot(nn, uSun) * 0.5 + 0.5; vec3 c = mix(uShade, uLit, l * l * (3.0 - 2.0 * l)) * (0.86 + 0.28 * m); c += uHot * vHot * (0.45 + 0.6 * m);
    gl_FragColor = vec4(c, a * uAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef USE_FOG
        #ifdef FOG_EXP2
            float ff = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
            float ff = smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ff * uFogK);
    #endif
}`;
/** L = [{ p: [x, y, z], birth, w (half its width when grown) }] from the ground up. u is shared by name with puffs' (the same light on both): pass theirs. */
export function ribbon(L, U, o = {}) {
    const n = L.length, X = new Float32Array(n * 6), C = new Float32Array(n * 8), W = new Float32Array(n * 8), ix = []; let v = 0; for (let i = 0; i < n; i++) { const a = L[Math.max(0, i - 1)].p, b = L[Math.min(n - 1, i + 1)].p, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; if (i) v += Math.hypot(...L[i].p.map((q, k) => q - L[i - 1].p[k])) / (L[i].w * 2); for (let s = 0; s < 2; s++) { const k = i * 2 + s; X[k * 3] = s ? 1 : -1; C.set([...L[i].p, L[i].birth], k * 4); W.set([L[i].w, v, (b[0] - a[0]) / d, (b[2] - a[2]) / d], k * 4); } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(X, 3)); g.setAttribute("aC", new THREE.BufferAttribute(C, 4)); g.setAttribute("aW", new THREE.BufferAttribute(W, 4)); g.setIndex(ix);
    const u = Object.assign({}, U, { uHead: { value: new THREE.Vector3() }, uAlpha: { value: o.alpha ?? 0.8 }, uLift: { value: o.lift ?? 0 } }), m = new THREE.ShaderMaterial({ vertexShader: RV, fragmentShader: RF, uniforms: u, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, name: "SpaceRibbon" }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = o.order ?? 2; mesh.name = o.name || "Space_ribbon"; return { mesh, u, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
/** The long shadow of something coming down: a soft dark oval on the ground. set(k, w, len, a) */
export function shade() {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), u = { uK: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: "varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uK; varying vec2 vQ; void main() { float r = length(vQ); gl_FragColor = vec4(0.05, 0.07, 0.12, uK * smoothstep(1.0, 0.55, r)); }", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, name: "SpaceShade" }), mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2; mesh.visible = false; mesh.name = "Space_shade"; return { mesh, u, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
/** Sparks off a grinding wheel at p, thrown along -x: points falling, bouncing once. Pure of t. set(on, t) */
export function sparks(p, n = 46) {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3).map((_, i) => (i * 0.7548776662 + 0.31 * (i % 3)) % 1); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...p), 6); const u = { uT: { value: 0 }, uP: { value: new THREE.Vector3(...p) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, name: "SpaceSparks", vertexShader: "uniform float uT; uniform vec3 uP; varying float vK; void main() { float life = 0.55 + 0.5 * position.y, t = mod(uT + position.x * 7.0, life), on = step(0.35, fract(uT * 0.13)) * step(0.2, fract(uT * 0.9 + 0.1)); vec3 v = vec3(-2.2 - 2.6 * position.z, 1.2 + 2.4 * position.x, (position.y - 0.5) * 2.4), q = uP + v * t; q.y = uP.y + v.y * t - 4.9 * t * t; q.y = q.y < 0.06 ? 0.06 + (0.06 - q.y) * 0.25 : q.y; vK = on * (1.0 - t / life); vec4 e = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * e; gl_PointSize = clamp(46.0 / max(1.0, -e.z), 1.2, 7.0) * on; }", fragmentShader: "varying float vK; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0 || vK < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.6, 0.45, 0.08), vec3(2.2, 1.7, 0.9), vK) * (1.0 - r) * vK, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }), mesh = new THREE.Points(g, m); mesh.name = "Space_sparks"; mesh.visible = false; mesh.renderOrder = 5; return { mesh, set(on, t) { mesh.visible = on; if (on) u.uT.value = t % 600; }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); } };
}
// (a rocket on its way up is in the sky over her street: its three shaders are built while the title stands there, core/ahead.js)
needs("play", () => puffs([{ p: [0, 0, 0] }, { p: [0, 1, 0] }]).mesh); needs("play", () => { const p = puffs([{ p: [0, 0, 0] }, { p: [0, 1, 0] }]); return ribbon([{ p: [0, 0, 0], birth: 0, w: 1 }, { p: [0, 1, 0], birth: 0, w: 1 }], p.u).mesh; }); needs("play", () => glow().mesh);
