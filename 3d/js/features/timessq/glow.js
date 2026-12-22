// features/timessq/glow.js — 💡 THE LIGHT OF THE SCREENS without a single real light: (1) a coarse sheet over the roads + the plaza that adds
// what the big screens throw on it (summed per corner of the sheet, not per pixel), (2) on MEDIUM / HIGH the screens mirrored in
// the ground — long streaks in the rain, on HIGH a faint gloss on any night: each pixel of the ground follows its mirrored line of sight to the walls and reads a
// 64 × 84 picture of what glows where, and (3) a soft halo in the air round the big ones after dark. Three draws at most, none of them by day.
import * as THREE from "three";
import { SCREENS, SEGS, ELBOW, NORTH, CANAL, on, aveX, BX, SEC } from "./layout.js";
import { pieces, meet } from "./screens.js";

const KEYS = ["westS", "westN", "eastS", "eastN", "towerS", "towerW", "towerE"], NS = KEYS.length, MU = 64, MY = 12, YH = 52;
const LIT = SCREENS.map((S, k) => ({ S, k })).filter(o => o.S.size !== "small");
const LAMPS = LIT.flatMap(({ S, k }) => pieces(S.parts).list.map(p => { const u = (p.l + p.r) / 2, c = on(p.s, u, 1), G = SEGS[p.s], w = Math.abs(p.r - p.l); return { k, x: c.x, y: (S.y0 + S.y1) / 2, z: c.z, nx: G.nx, nz: G.nz, a: w * (S.y1 - S.y0) }; }));
const NL = LAMPS.length;
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

export function buildGlow({ mirror = true, dry = true } = {}) {
    const group = new THREE.Group(); group.name = "TimesSqGlow";
    // the sheet: strips across the square from Canal St to the north end, a few metres past the kerb line of the walls
    const pos = [], idx = [], NX = 26, z0 = CANAL + 1, z1 = NORTH + 6, NZ = 64;
    for (let j = 0; j <= NZ; j++) { const z = z0 + (z1 - z0) * j / NZ, w = z < ELBOW.southZ ? -186 : z < ELBOW.w.z ? aveX(z) - 13 * SEC : ELBOW.w.x, e = z < ELBOW.southZ ? -28 : z < ELBOW.e.z ? ELBOW.e.x : aveX(z) + 13 * SEC;
        for (let i = 0; i <= NX; i++) { pos.push(w + (e - w) * i / NX, 0.1, z); if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
    const map = new Uint8Array(MU * MY * NS * 4), tmap = new THREE.DataTexture(map, MU, MY * NS, THREE.RGBAFormat); tmap.minFilter = tmap.magFilter = THREE.LinearFilter; tmap.needsUpdate = true;
    const U = {
        uDry: { value: dry ? 1 : 0 }, uK: { value: 0 }, uWet: { value: 0 }, uT: { value: 0 }, tMap: { value: tmap }, uCam: { value: new THREE.Vector3() },
        uL: { value: LAMPS.map(l => new THREE.Vector4(l.x, l.y, l.z, l.a)) }, uLn: { value: LAMPS.map(l => new THREE.Vector2(l.nx, l.nz)) }, uLc: { value: LAMPS.map(() => new THREE.Vector3()) },
        uA: { value: KEYS.map(k => new THREE.Vector4(SEGS[k].a.x, SEGS[k].a.z, SEGS[k].ux, SEGS[k].uz)) }, uN: { value: KEYS.map(k => new THREE.Vector3(SEGS[k].nx, SEGS[k].nz, SEGS[k].L)) },
    };
    // (MEDIUM: the five walls that fill the picture, two taps, one ripple — a good half cheaper, the same look on a phone)
    const mat = new THREE.ShaderMaterial({
        name: "TimesSqGlow", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
        uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), U), defines: mirror ? { MIRROR: 1, PLANES: dry ? NS : 5, TAPS: dry ? 4 : 2 } : {},
        vertexShader: `uniform vec4 uL[${NL}]; uniform vec2 uLn[${NL}]; uniform vec3 uLc[${NL}]; uniform float uK; varying vec3 vGlow, vP;
#include <common>
#include <fog_pars_vertex>
void main() { vP = position; vec3 s = vec3(0.0);
    for (int i = 0; i < ${NL}; i++) { vec3 d = uL[i].xyz - position; float r2 = dot(d, d), f = max(0.0, -dot(d.xz, uLn[i])) * d.y / (r2 * r2 + 90.0 * r2); s += uLc[i] * uL[i].w * f; }
    #ifndef MIRROR      // (LOW: the whole sum here, once a corner; its pixels only add a colour)
    { float gm = max(s.r, max(s.g, s.b)); vec3 c = pow(s / (gm + 1e-4), vec3(1.5)) * gm * 0.34 * uK; c /= 1.0 + 0.9 * max(c.r, max(c.g, c.b)); s = pow(c * 0.8, vec3(0.4545)); }
    #endif
    vGlow = s; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`,
        fragmentShader: `uniform float uK, uWet, uT, uDry; uniform sampler2D tMap; uniform vec3 uCam; uniform vec4 uA[${NS}]; uniform vec3 uN[${NS}]; varying vec3 vGlow, vP;
#include <common>
#include <fog_pars_fragment>
float hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
void main() {
    #ifndef MIRROR
    gl_FragColor = vec4(vGlow, 1.0);
    #else
    float gm = max(vGlow.r, max(vGlow.g, vGlow.b)); vec3 c = pow(vGlow / (gm + 1e-4), vec3(1.5)) * gm * 0.34;
    if (uWet > 0.03 || uDry > 0.5) {
    vec3 R = normalize(vP - uCam); R.y = -R.y; float fr = pow(1.0 - clamp(R.y, 0.0, 1.0), 3.0);
    
    #if TAPS > 2
    float rip2 = (ns(vP.xz * 7.0 + uT * 1.5) - 0.5) * 0.05 * uWet;
    #else
    float rip2 = sin(vP.x * 9.0 + uT * 2.0) * sin(vP.z * 7.0 - uT * 1.6) * 0.012;
    #endif
    float rip = (ns(vP.xz * 1.7) - 0.5) * 0.11 + rip2;  R.x += rip; R.z += rip * 0.6;
    float best = 1e6, bu = 0.0, by = 0.0; int bk = -1;
    for (int k = 0; k < PLANES; k++) { float den = dot(R.xz, uN[k].xy); if (den > -1e-4) continue; float t = dot(uA[k].xy - vP.xz, uN[k].xy) / den; if (t < 0.0 || t > best) continue; float u = dot(vP.xz + R.xz * t - uA[k].xy, uA[k].zw); if (u < 0.0 || u > uN[k].z) continue; best = t; bu = u / uN[k].z; by = R.y * t; bk = k; }
    if (bk >= 0) { vec3 m = vec3(0.0); float spread = 0.06 + 0.1 * uWet;
        for (int j = 0; j < TAPS; j++) { float y = by * (1.0 + (float(j) - float(TAPS) * 0.5 + 0.5) * spread * (8.0 / float(TAPS))) / ${YH}.0; if (y < 1.0) { float v = (float(bk) * ${MY}.0 + clamp(y * ${MY}.0, 0.5, ${MY}.0 - 0.5)) / ${MY * NS}.0; m += texture2D(tMap, vec2(bu, v)).rgb; } }
        float pud = smoothstep(0.42, 0.62, ns(vP.xz * 0.23)); c += m / float(TAPS) * fr * mix(0.16, 0.6 + 0.75 * pud, uWet); }
    }
    c *= uK; c /= 1.0 + 0.9 * max(c.r, max(c.g, c.b));      // (a bright puddle, never a white one)
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #endif
    #ifdef USE_FOG
        #ifdef FOG_EXP2
            gl_FragColor.rgb *= exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
            gl_FragColor.rgb *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
        #endif
    #endif
}` });
    const sheet = new THREE.Mesh(geo, mat); sheet.name = "TimesSqGlow_ground"; sheet.renderOrder = 2; sheet.matrixAutoUpdate = false; group.add(sheet);
    // the halos
    const hp = [], hu = [], hc = [], hk = [], E = 5;
    for (const { S, k } of LIT) for (const [p, ends] of pieces(S.parts).list.map((p, i, L) => [p, L])) { const first = ends[0] === p, last = ends[ends.length - 1] === p, G = SEGS[p.s].side > 0 ? 1 : -1, l = p.l + (first ? G * E : 0), r = p.r - (last ? G * E : 0), A = on(p.s, l, 0.55), B = on(p.s, r, 0.55), i = ends.indexOf(p); if (!first) Object.assign(A, meet(ends[i - 1], p, 0.55)); if (!last) Object.assign(B, meet(p, ends[i + 1], 0.55));
        const w = Math.abs(p.r - p.l), h = S.y1 - S.y0, ul = first ? -E : 0, ur = last ? w + E : w; for (const [P, y, u, v] of [[A, S.y0 - E, ul, -E], [B, S.y0 - E, ur, -E], [B, S.y1 + E, ur, h + E], [A, S.y0 - E, ul, -E], [B, S.y1 + E, ur, h + E], [A, S.y1 + E, ul, h + E]]) { hp.push(P.x, y, P.z); hu.push(u, v); hk.push(first ? 1 : 0, last ? 1 : 0, w, h); hc.push(k); } }
    const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute("uv", new THREE.Float32BufferAttribute(hu, 2)); hg.setAttribute("aBox", new THREE.Float32BufferAttribute(hk, 4)); hg.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(hc.length * 3), 3)); hg.computeBoundingSphere();
    const hm = new THREE.ShaderMaterial({ name: "TimesSqHalo", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: U.uK },
        vertexShader: "attribute vec4 aBox; attribute vec3 color; varying vec2 vU; varying vec4 vB; varying vec3 vC; void main() { vU = uv; vB = aBox; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `uniform float uK; varying vec2 vU; varying vec4 vB; varying vec3 vC;
void main() { float dx = max(vB.x > 0.5 ? -vU.x : 0.0, vB.y > 0.5 ? vU.x - vB.z : 0.0), dy = max(-vU.y, vU.y - vB.w); float d = length(vec2(max(dx, 0.0), max(dy, 0.0))) / ${E}.0; float a = max(0.0, 1.0 - d); gl_FragColor = vec4(vC * a * a * 0.34 * uK, 1.0); 
    #include <colorspace_fragment>
}` });
    const halo = new THREE.Mesh(hg, hm); halo.name = "TimesSqGlow_halo"; halo.renderOrder = 3; halo.matrixAutoUpdate = false; group.add(halo);
    const cols = new Map();
    return {
        group,
        /** What each screen shines (row k → [hex, hex] | null): called when a picture changes. */
        colors(colorOf, k1 = 1) {
            cols.clear(); LIT.forEach(({ k }) => { const c = colorOf(k); if (!c) { cols.set(k, [0, 0, 0]); return; } const a = lin(c[0]), b = lin(c[1]); cols.set(k, [0, 1, 2].map(i => (a[i] + b[i]) / 2 * k1)); });
            LAMPS.forEach((l, i) => U.uLc.value[i].set(...cols.get(l.k)));
            const ca = hg.attributes.color; hc.forEach((k, i) => ca.setXYZ(i, ...cols.get(k))); ca.needsUpdate = true;
            map.fill(0); SCREENS.forEach((S, k) => { const c = colorOf(k); if (!c) return; const a = lin(c[0]), b = lin(c[1]); for (const p of pieces(S.parts).list) { const n = KEYS.indexOf(p.s); if (n < 0) continue; const L = SEGS[p.s].L, ua = Math.min(p.l, p.r) / L, ub = Math.max(p.l, p.r) / L; for (let i = 0; i < MU; i++) { const u = (i + 0.5) / MU; if (u < ua || u > ub) continue; for (let j = 0; j < MY; j++) { const y = (j + 0.5) / MY * YH; if (y < S.y0 - 2 || y > S.y1 + 2) continue; const o = ((n * MY + j) * MU + i) * 4, q = Math.floor(i / 2) % 2 ? a : b; for (let x = 0; x < 3; x++) map[o + x] = Math.min(255, (q[x] * 0.7 + (a[x] + b[x]) * 0.15) * 255 * k1); } } } });
            // (the shops' windows: a warm line along the pavement)
            for (let n = 0; n < NS; n++) for (let i = 0; i < MU; i++) { const o = (n * MY * MU + i) * 4; map[o] = 48 * k1; map[o + 1] = 33 * k1; map[o + 2] = 17 * k1; }
            tmap.needsUpdate = true;
        },
        tick(t, night, wet, cam) { const k = Math.max(0, (night - 0.08) / 0.92) + 0.12 * wet; group.visible = k > 0.02; U.uK.value = k; U.uWet.value = wet; U.uT.value = t % 1000; if (cam) U.uCam.value.copy(cam); halo.visible = night > 0.1; },
        dispose() { geo.dispose(); mat.dispose(); hg.dispose(); hm.dispose(); tmap.dispose(); if (group.parent) group.parent.remove(group); },
    };
}
