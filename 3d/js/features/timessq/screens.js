// features/timessq/screens.js — 📺 THE SCREENS. Every picture in the square is ONE mesh on ONE shader: flat pieces with a screen number,
// a small table (a float texture: a row of texels a screen) that says what each one shows, and one picture sheet all ads are painted on
// once. What moves — the colours behind, the bounce, the change from the picture to the words, the bulbs, the news band, the countdown —
// moves in the shader; nothing is painted per frame. A screen changes hands by writing 5 texels.
//
//   buildScreens({ low, medium }) → { mesh, set(id, ad | null), mode(…), tick(dt, t, …), colorOf(id), dispose() }
import * as THREE from "three";
import { SCREENS, BLADES, BULBS, TICK, SEGS, on } from "./layout.js";
import { ADS, HOUSE } from "./data.js";
import { face, words } from "./art.js";

const N = SCREENS.length, ROWS = 5;
// ── the sheet: the pictures (2 : 1, 4 to a row), the words (8 : 3, 4 to a row), the tall ones (1 : 2, 10 to a row), the digits ──
const SW = 2048, SH = 4096, MAX = 24;                   // (24 companies on it at once: ours, + room for a few more — ci/adspend, a player's shop)
const wideAt = i => ({ x: (i % 4) * 512, y: Math.floor(i / 4) * 256, w: 512, h: 256 });
const lineAt = i => ({ x: (i % 4) * 512, y: 1536 + Math.floor(i / 4) * 192, w: 512, h: 192 });
const tallAt = i => ({ x: (i % 10) * 192, y: 2688 + Math.floor(i / 10) * 384, w: 192, h: 384 });
const digAt = i => ({ x: i * 128, y: 3840, w: 128, h: 256 });

const VERT = `
attribute vec4 aScr;      // screen row, kind (0 a screen · 1 bulbs · 2 the news band · 3 a blade), width m, height m
uniform highp sampler2D tTab;
varying vec2 vUv; varying vec4 vA, vB, vC, vD, vE; varying vec4 vS;
#include <common>
#include <fog_pars_vertex>
void main() {
    vUv = uv; vS = aScr;
    int k = int(aScr.x + 0.5);
    vA = texelFetch(tTab, ivec2(k, 0), 0); vB = texelFetch(tTab, ivec2(k, 1), 0); vC = texelFetch(tTab, ivec2(k, 2), 0); vD = texelFetch(tTab, ivec2(k, 3), 0); vE = texelFetch(tTab, ivec2(k, 4), 0);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;
const FRAG = `
uniform sampler2D tSheet, tNews;
uniform float uT, uBright, uNewsLen, uQuiet, uFlash; uniform float uDig[8]; uniform float uDigN; uniform vec4 uDigCell; uniform float uYear;
varying vec2 vUv; varying vec4 vA, vB, vC, vD, vE; varying vec4 vS;
#include <common>
#include <fog_pars_fragment>
float h1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// the moving ground behind a picture: p in metres from the screen's middle, two colours
vec3 ground(float pat, vec2 p, vec2 size, vec3 a, vec3 b, float t) {
    float k = 0.0, m = min(size.x, size.y);
    if (pat < 0.5) { float an = atan(p.y, p.x) + t * 0.35; k = smoothstep(-0.12, 0.12, sin(an * 9.0)); }
    else if (pat < 1.5) { float s = sin((p.x + p.y) / m * 9.0 - t * 2.4); k = smoothstep(-0.12, 0.12, s); }
    else if (pat < 2.5) { vec2 q = fract(p / m * 5.0 + vec2(t * 0.25, 0.0)) - 0.5; float r = 0.16 + 0.24 * (0.5 + 0.5 * sin(t * 1.6 + p.x / m * 3.0)); k = 1.0 - smoothstep(r - 0.05, r + 0.05, length(q)); }
    else if (pat < 3.5) { k = smoothstep(-0.15, 0.15, sin(length(p) / m * 15.0 - t * 3.0)); }
    else if (pat < 4.5) { k = clamp(0.5 + p.y / size.y, 0.0, 1.0) * 0.7; float s = abs(fract((p.x + p.y * 0.4) / size.x * 0.6 - t * 0.22) - 0.5); k += smoothstep(0.16, 0.0, s) * 0.75; }
    else if (pat < 5.5) { vec2 q = floor(p / m * 4.0 + vec2(t * 0.5, t * 0.25)); k = mod(q.x + q.y, 2.0); }
    else { k = clamp(0.5 + p.y / size.y, 0.0, 1.0); }
    return mix(a, b, clamp(k, 0.0, 1.0));
}
// (dx, dy: how fast the picture runs across the screen, from the unbroken coordinate: at the seam between two cells the picture would else be
//  read from its smallest copy, a hair-thin wrong line)
vec4 cell(vec4 c, vec2 q, vec2 dx, vec2 dy) { if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec4(0.0); return textureGrad(tSheet, c.xy + c.zw * q, dx * c.zw, dy * c.zw); }
void main() {
    float kind = vS.y, px = 0.0; vec2 size = vS.zw; vec3 col;
    if (kind > 0.5 && kind < 1.5) {                               // the bulbs: a chase round the marquee
        float n = vUv.x * size.x / 0.62, i = floor(n); vec2 q = vec2(fract(n) - 0.5, (vUv.y - 0.5) * size.y / 0.62);
        float on = uQuiet > 0.5 ? 0.25 : (mod(i - floor(uT * 7.0), 4.0) < 1.5 ? 1.0 : 0.22), d = length(q);
        col = mix(vec3(0.28, 0.05, 0.09), vec3(1.0, 0.86, 0.5) * on, smoothstep(0.42, 0.3, d)); col += vec3(1.0, 0.95, 0.8) * on * smoothstep(0.24, 0.0, d) * 0.8;
        px = 0.4;
    } else if (kind > 1.5 && kind < 2.5) {                        // the news band
        float u = vUv.x * size.x / uNewsLen + (uQuiet > 0.5 ? 0.0 : uT * 3.6 / uNewsLen);
        float a = texture2D(tNews, vec2(u, vUv.y)).r; vec2 q = fract(vUv * size * 9.0) - 0.5;
        col = mix(vec3(0.05, 0.03, 0.03), vec3(1.0, 0.62, 0.1), a) * (0.75 + 0.35 * smoothstep(0.5, 0.2, length(q)));
    } else {
        float sd = floor(vD.w * 1000.0 + 0.5) / 1000.0;      // (a varying wobbles in its last digits: the dice below must not)
        vec2 p = (vUv - 0.5) * size; float t = uT + sd * 13.0, mode = vE.y;
        vec3 g = ground(vC.w, p, size, vC.rgb, vD.rgb, t);
        float sa = size.x / size.y;
        if (mode > 1.5) {                                         // the countdown
            g = mode > 2.5 ? ground(0.0, p, size, vec3(0.75, 0.0, 0.25), vec3(0.1, 0.0, 0.35), uT * 2.0) : ground(3.0, p, size, vec3(0.02, 0.03, 0.12), vec3(0.09, 0.05, 0.3), uT);
            float da = uDigN * 0.56, fit = min(1.0, sa / da) * (uDigN < 3.5 ? 0.98 : 0.9);        // (the digits' own box: n × 0.56 wide for 1 high)
            vec2 q = p / size.y / fit; q.x = q.x / 0.56 + uDigN * 0.5; q.y += 0.5; vec2 qx = dFdx(q), qy = dFdy(q);
            if (q.x >= 0.0 && q.x < uDigN && q.y > 0.0 && q.y < 1.0) { int i = int(floor(q.x)); float d = uDig[i]; vec4 s = textureGrad(tSheet, uDigCell.xy + vec2((d + clamp(fract(q.x), 0.01, 0.99)) * uDigCell.z, q.y * uDigCell.w), qx * uDigCell.zw, qy * uDigCell.zw); g = g * (1.0 - s.a) + s.rgb; }
        } else {
            // the ad's two faces: the picture, then the words; blinds / a slide / squares between them
            float P = 8.0 + 3.0 * h1(sd + 3.0), c = mod(t, P), two = step(0.001, vB.z), way = floor(h1(sd + 7.0) * 3.0);
            float into = smoothstep(0.55 * P, 0.55 * P + 0.55, c) * (1.0 - smoothstep(P - 0.55, P, c)), m;
            if (way < 0.5) m = step(fract(vUv.x * 9.0), into); else if (way < 1.5) m = step(vUv.x, into); else m = step(h2(floor(vUv * vec2(14.0, 14.0 / sa))), into);
            m *= two;
            vec4 R = m > 0.5 ? vB : vA; float ca = R.z / R.w * 0.5;         // (the cell's width ÷ height)
            float fit = (sa > ca ? ca / sa : 1.0), fy = (sa > ca ? 1.0 : sa / ca);
            vec2 q0 = p / size * vec2(1.0 / fit, 1.0 / fy), qx = dFdx(q0), qy = dFdy(q0);
            float b = m > 0.5 ? 0.9 + 0.035 * sin(t * 5.0) : 0.92 + 0.05 * sin(t * 2.2); float tilt = uQuiet > 0.5 ? 0.0 : (m > 0.5 ? 0.0 : 0.035 * sin(t * 1.7));
            vec2 q = p / size * vec2(1.0 / fit, 1.0 / fy) / (uQuiet > 0.5 ? 0.92 : b); q += vec2(-q.y / ca, q.x * ca) * tilt; q += 0.5;
            vec4 s = cell(R, q, qx, qy); g = g * (1.0 - s.a) + s.rgb;
            // a wide screen has room left: the same picture again on both sides
            if (sa > ca * 1.9 && mode < 0.5) for (float k = -1.0; k < 1.5; k += 2.0) { vec4 s2 = cell(R, q + vec2(k * 1.02, 0.0), qx, qy); g = g * (1.0 - s2.a) + s2.rgb; }
            #ifndef LITE
            if (uQuiet < 0.5) { float sw = fract(vUv.x * 0.6 + vUv.y * 0.25 - t * 0.11 - h1(sd)); g += vec3(0.22) * smoothstep(0.035, 0.0, abs(sw - 0.5)); }
            #endif
        }
        g += vec3(0.14) * max(0.0, 1.0 - (uT - vE.x) * 2.2) * step(0.0, uT - vE.x);        // (a new picture arrives with a soft blink: never a white one, a third of the square changes at once)
        g = mix(g, vec3(1.0), uFlash * 0.6);
        // the little lamps it is made of, near enough to see them; a dark rim
        #ifndef LITE
        vec2 L = vUv * size * 7.0; float w = max(fwidth(L.x), fwidth(L.y)); vec2 q2 = fract(L) - 0.5; float grid = smoothstep(0.55, 0.28, length(q2));
        g *= mix(0.62 + 0.5 * grid, 1.0, smoothstep(0.25, 0.75, w));
        #endif
        vec2 e = min(vUv, 1.0 - vUv) * size; g *= smoothstep(0.0, 0.16, min(e.x, e.y)) * vE.w;
        col = g;
    }
    col = pow(max(col, 0.0), vec3(2.2)) * uBright * (kind > 0.5 && kind < 1.5 ? 1.35 : 1.0);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef USE_FOG
        #ifdef FOG_EXP2
            float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
            float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor * 0.55);
    #endif
}`;

const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

/** The pieces of a picture that runs over `parts`: [{ s, u0, u1, v0, v1 }] left → right as you look at it (v = 0 … 1 across it). */
export function pieces(parts) {
    const P = parts.map(([s, u0, u1]) => ({ s, u0, u1, len: u1 - u0 })), side = SEGS[parts[0][0]].side;
    const L = side > 0 ? P.slice().reverse() : P, total = L.reduce((a, p) => a + p.len, 0);
    let at = 0;
    return { total, list: L.map(p => { const o = { s: p.s, l: side > 0 ? p.u1 : p.u0, r: side > 0 ? p.u0 : p.u1, v0: at / total, v1: (at + p.len) / total }; at += p.len; return o; }) };
}
export const widthOf = S => pieces(S.parts).total;

function geometry() {
    const pos = [], uv = [], scr = [];
    const quad = (A, B, y0, y1, u0, u1, row, kind, w, h) => {      // A = the left foot, B = the right foot (seen from the front)
        for (const [p, y, u, v] of [[A, y0, u0, 0], [B, y0, u1, 0], [B, y1, u1, 1], [A, y0, u0, 0], [B, y1, u1, 1], [A, y1, u0, 1]]) { pos.push(p.x, y, p.z); uv.push(u, v); scr.push(row, kind, w, h); }
    };
    const run = (parts, y0, y1, b, row, kind) => {
        const P = pieces(parts);
        P.list.forEach((p, i) => {
            const A = on(p.s, p.l, b), B = on(p.s, p.r, b);
            // (round a corner: both pieces run on to where their planes meet, so the picture has no gap)
            const next = P.list[i + 1], prev = P.list[i - 1];
            if (next) Object.assign(B, meet(p, next, b)); if (prev) Object.assign(A, meet(prev, p, b));
            quad(A, B, y0, y1, p.v0, p.v1, row, kind, P.total, y1 - y0);
        });
    };
    SCREENS.forEach((S, i) => run(S.parts, S.y0, S.y1, S.b, i, 0));
    BLADES.forEach(([s, u, y0, y1, out], i) => {
        const a = on(s, u, 0.5), c = on(s, u, 0.5 + out), S = SEGS[s], row = bladeRow(i);
        const t = 0.16, off = (p, k) => ({ x: p.x + S.ux * k, z: p.z + S.uz * k }), flip = S.side > 0;
        // (two faces, back to back: one looks up the street, one down)
        quad(off(flip ? a : c, t), off(flip ? c : a, t), y0, y1, 0, 1, row, 3, out, y1 - y0); quad(off(flip ? c : a, -t), off(flip ? a : c, -t), y0, y1, 0, 1, row, 3, out, y1 - y0);
    });
    for (const [s, u0, u1, y, h, b] of BULBS) run([[s, u0, u1]], y, y + h, b, 0, 1);
    for (const T of TICK) run(T.parts, T.y, T.y + T.h, T.b, 0, 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("aScr", new THREE.Float32BufferAttribute(scr, 4));
    g.computeBoundingSphere();
    return g;
}
/** Where the planes of two neighbouring pieces, b metres off their walls, cross (the corner's edge). */
export function meet(p, q, b) {
    const A = SEGS[p.s], C = SEGS[q.s], a = on(p.s, 0, b), c = on(q.s, 0, b), den = A.ux * C.uz - A.uz * C.ux;
    if (Math.abs(den) < 1e-6) return on(p.s, p.r, b);
    const t = ((c.x - a.x) * C.uz - (c.z - a.z) * C.ux) / den;
    return { x: a.x + A.ux * t, z: a.z + A.uz * t };
}
const SMALLS = SCREENS.map((s, i) => (s.size === "small" ? i : -1)).filter(i => i >= 0);
const bladeRow = i => N + i;

export function buildScreens({ scale = 1, lite = false, ads = ADS } = {}) {
    const ALL = ads.concat(HOUSE), house = new Set(HOUSE.map(h => h.id)), look = a => [a.art, a.name, a.line, a.ink].join("|");
    const W = SW * scale, H = SH * scale, R = N + BLADES.length;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const slot = new Map(), todo = [];
    const uvOf = r => [(r.x + 1) / SW, 1 - (r.y + r.h - 1) / SH, (r.w - 2) / SW, (r.h - 2) / SH];
    const paint = (r, fn) => { g.save(); g.scale(scale, scale); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); g.clearRect(r.x, r.y, r.w, r.h); g.translate(r.x, r.y); fn(r.w, r.h); g.restore(); };
    const put = (ad, i) => { slot.set(ad.id, { i, ad }); todo.push(() => paint(wideAt(i), (w, h) => face(g, ad, "wide", w, h)), () => paint(lineAt(i), (w, h) => face(g, ad, "line", w, h)), () => paint(tallAt(i), (w, h) => face(g, ad, "tall", w, h))); };
    ALL.forEach(put);
    "0123456789:".split("").forEach((c, i) => todo.push(() => paint(digAt(i), (w, h) => words(g, c, w / 2, h * 0.52, w * 0.94, h * 0.98, "#FFFFFF", 1, "#FF1744"))));
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true; tex.anisotropy = 4;
    const news = document.createElement("canvas"); news.width = 2048; news.height = 48;
    const ntex = new THREE.CanvasTexture(news); ntex.wrapS = THREE.RepeatWrapping; ntex.colorSpace = THREE.NoColorSpace;
    const tab = new Float32Array(R * ROWS * 4), ttab = new THREE.DataTexture(tab, R, ROWS, THREE.RGBAFormat, THREE.FloatType);
    ttab.minFilter = ttab.magFilter = THREE.NearestFilter; ttab.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({
        name: "TimesSqScreens", defines: lite ? { LITE: 1 } : {}, vertexShader: VERT, fragmentShader: FRAG, fog: true, toneMapped: true,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { tSheet: { value: null }, tNews: { value: null }, tTab: { value: null }, uT: { value: 0 }, uBright: { value: 1 }, uNewsLen: { value: 65 }, uQuiet: { value: 0 }, uFlash: { value: 0 },
            uDig: { value: [0, 0, 0, 0, 0, 0, 0, 0] }, uDigN: { value: 2 }, uDigCell: { value: new THREE.Vector4(0, 1 - 4096 / SH, 128 / SW, 256 / SH) }, uYear: { value: 0 } }]),
    });
    const U = mat.uniforms; U.tSheet.value = tex; U.tNews.value = ntex; U.tTab.value = ttab;
    const mesh = new THREE.Mesh(geometry(), mat); mesh.name = "TimesSqScreens"; mesh.renderOrder = -4; mesh.matrixAutoUpdate = false;
    const shown = new Array(R).fill(null);
    let t0 = 0, dirty = true;
    const at = (row, k, a, b, c, d) => { const o = (row * R + k) * 4; tab[o] = a; tab[o + 1] = b; tab[o + 2] = c; tab[o + 3] = d; ttab.needsUpdate = true; };
    const aspect = k => (k < N ? widthOf(SCREENS[k]) / (SCREENS[k].y1 - SCREENS[k].y0) : BLADES[k - N][4] / (BLADES[k - N][3] - BLADES[k - N][2]));
    /** Row k shows `ad` (an object like data.js › ADS; null = dark). */
    function setRow(k, ad, blink = true) {
        // (a company's words change by the week: painted again in its own place. A new one takes a free place, or one of an ad no screen shows)
        const was = ad && slot.get(ad.id);
        if (was && was.ad !== ad && look(was.ad) !== look(ad)) put(ad, was.i);
        if (ad && !was) {
            const used = new Set([...slot.values()].map(s => s.i)); let i = 0; while (used.has(i)) i++;
            if (i >= MAX) { const old = [...slot.keys()].find(id => !house.has(id) && !shown.some(x => x && x.id === id)); if (!old) return false; i = slot.get(old).i; slot.delete(old); }
            put(ad, i);
        }
        shown[k] = ad;
        if (!ad) { at(4, k, -10, tab[(4 * R + k) * 4 + 1], 2, 0.05); return true; }
        const { i } = slot.get(ad.id), tall = aspect(k) < 0.85;
        const A = uvOf(tall ? tallAt(i) : wideAt(i)), B = tall || !ad.line ? [0, 0, 0, 0] : uvOf(lineAt(i)), c1 = hex(ad.c1), c2 = hex(ad.c2);
        at(0, k, ...A); at(1, k, ...B); at(2, k, ...c1, ad.pat || 0); at(3, k, ...c2, (k * 0.377) % 1); at(4, k, blink ? t0 : -10, tab[(4 * R + k) * 4 + 1], tall ? 0.5 : 2, 1);
        return true;
    }
    let newsKey = null, quiet = false, count = null;
    return {
        mesh, mat, rows: R, shown, tex,
        /** What's left to paint (a few cells a frame: ready long before she sees it); → true once the sheet is up. */
        work(ms = 4) { if (!todo.length) { if (dirty) { dirty = false; tex.needsUpdate = true; } return true; } const e = performance.now() + ms; do { todo.shift()(); } while (todo.length && performance.now() < e); dirty = true; return false; },
        ready: () => !todo.length && !dirty,
        set(id, ad, blink) { const k = SCREENS.findIndex(s => s.id === id); if (k < 0) return false; const ok = setRow(k, ad, blink); const j = SMALLS.indexOf(k); if (ok && j >= 0 && j < BLADES.length) setRow(bladeRow(j), ad, blink); return ok; },
        blade(j, ad) { return setRow(bladeRow(j), ad, false); },
        colorOf(k) { const a = shown[k]; return a ? [a.c1, a.c2] : null; },
        news(text) { if (text === newsKey) return; newsKey = text; const c = news.getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, 2048, 48); c.fillStyle = "#fff"; c.font = '800 38px "Fredoka", Arial, sans-serif'; c.textBaseline = "middle"; const w = c.measureText(text).width; c.save(); c.scale(2048 / w, 1); c.fillText(text, 0, 26); c.restore(); U.uNewsLen.value = Math.max(20, w / 48 * 1.5); ntex.needsUpdate = true; },
        /** Shabbos / Yom Tov: everything still and a little dimmer. */
        quiet(on) { quiet = !!on; U.uQuiet.value = quiet ? 1 : 0; },
        /** The countdown on these screens (ids, or null = back to the ads): text = up to 8 digits / colons; mode 2 calm, 3 the last ten. */
        count(text, ids, mode = 2) {
            if (text != null) { U.uDigN.value = text.length; for (let i = 0; i < 8; i++) U.uDig.value[i] = i < text.length ? (text[i] === ":" ? 10 : +text[i]) : 0; }
            const key = text == null ? null : mode + ":" + ids.length;
            if (key === count) return; count = key;
            SCREENS.forEach((s, k) => { const o = (4 * R + k) * 4 + 1; tab[o] = key && ids.includes(s.id) ? mode : 0; }); ttab.needsUpdate = true;
        },
        flash(v) { U.uFlash.value = v; },
        tick(t, night) { t0 = t; U.uT.value = t; U.uBright.value = quiet ? 0.42 + 0.2 * (1 - night) : 1.18 - 0.1 * night; },
        dispose() { mesh.geometry.dispose(); mat.dispose(); tex.dispose(); ntex.dispose(); ttab.dispose(); cv.width = cv.height = 1; todo.length = 0; },
    };
}
export { N as SCREEN_N };
