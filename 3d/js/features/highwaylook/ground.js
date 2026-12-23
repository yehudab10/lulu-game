// 🛣️ The ground beside the highway: a mown verge in stripes along the shoulder, then a patchwork of fields (pasture,
// crop rows, wheat, a ploughed patch, a wildflower meadow) with grassy margins, and a soft darker band under the tree
// lines — all in the world ground's SHADER (zero triangles, zero draws). What it needs to know about the road comes
// from ONE small mask texture drawn on a canvas around the camera (redrawn every ~150 m):
//   R = how far from the road's centre line (13 strokes 9…33 m wide each side, added: a coarse distance field)
//   G = no fields here (near the road, and on every reserved place: exits, rest areas, JFK, the dealers, her house…)
//   B = shade under the roadside's tree lines / hedges / clumps (features/highwaylook/index.js tells it where)
// Rows + speckle + stripes fade out where they'd be smaller than a pixel (fwidth): no shimmer at speed, no tiling (the
// fields are hashed cells of a warped grid, the same for everyone, fixed to the world). LOW keeps the tones only.
import * as THREE from "three";
import { setWeatherSnow } from "./caps.js";

export const GU = {
    uHwMask: { value: null }, uHwC: { value: new THREE.Vector3(0, 0, 1024) },
    uHwOn: { value: 0 }, uHwFields: { value: 0 }, uHwDetail: { value: 1 },
    uHwCut: { value: new THREE.Vector4(0, 0, 0, 0) },      // the ground cut open for a river (features/landmarks): x, z, the road's heading there, half its width (0 = none)
};
const N = 512, SIZE = 1024;      // px, metres (2 m a pixel)
const M = { canvas: null, g: null, tex: null, cx: 1e9, cz: 1e9, sC: 0, ver: -1 };
export const MASK = M;

export const HASH = `
float hwH(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`;

const FRAG = `
if (uHwCut.w > 0.5) {      // (the same bank line as landmarks/build.js › wander)
  vec2 cq = vGW - uHwCut.xy; vec2 cf = vec2(sin(uHwCut.z), cos(uHwCut.z));
  float ca = dot(cq, cf), cl = dot(cq, vec2(-cf.y, cf.x));
  if (abs(ca - sin(cl * 0.021) * 11.0 * smoothstep(16.0, 70.0, abs(cl))) < uHwCut.w && abs(cl) < 640.0) discard;
}
if (uHwOn > 0.001) {
  vec2 hwUv = (vGW - uHwC.xy) / uHwC.z + 0.5;
  float hwIn = step(0.0, hwUv.x) * step(hwUv.x, 1.0) * step(0.0, hwUv.y) * step(hwUv.y, 1.0);
  vec4 hwM = texture2D(uHwMask, clamp(hwUv, 0.0, 1.0)) * hwIn;
  float hwDist = 34.0 - hwM.r * (255.0 / 19.0) * 2.0;
  float hwVerge = (1.0 - smoothstep(23.0, 30.0, hwDist)) * uHwOn;
  // the verge: a touch fresher + mown stripes along the road (≈ 5 m)
  float hwPh = hwDist * 1.2566;
  float hwAa = 1.0 - smoothstep(0.45, 1.1, fwidth(hwPh));
  float hwSt = smoothstep(-0.35, 0.35, sin(hwPh)) - 0.5;
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 1.1, 0.92) * (1.0 + uHwDetail * hwAa * hwSt * 0.22), hwVerge);
  // the fields: hashed cells of a turned, gently warped grid
  vec2 hwP = vGW;
  vec2 hwQ = vec2(hwP.x * 0.94 + hwP.y * 0.34, -hwP.x * 0.34 + hwP.y * 0.94);
  hwQ += vec2(sin(hwP.y * 0.0093) * 16.0, sin(hwP.x * 0.0117) * 16.0);
  vec2 hwCs = vec2(92.0, 61.0);
  vec2 hwCid = floor(hwQ / hwCs), hwF = fract(hwQ / hwCs);
  float hwA = hwH(hwCid), hwB = hwH(hwCid + 17.3);
  float hwRowP = (hwB < 0.5 ? hwQ.x : hwQ.y) * 1.848;
  float hwRowAa = (1.0 - smoothstep(0.5, 1.4, fwidth(hwRowP))) * uHwDetail;
  float hwRow = sin(hwRowP);
  vec3 hwT = vec3(0.93 + hwB * 0.12, 0.96 + hwB * 0.07, 0.92);                         // pasture
  float hwRa = 0.0;
  hwT = mix(hwT, vec3(0.5, 0.62, 0.5), step(0.25, hwA)); hwRa = mix(hwRa, 0.5, step(0.25, hwA));     // dark crop green, rows
  hwT = mix(hwT, vec3(2.9, 0.95, 0.75), step(0.5, hwA)); hwRa = mix(hwRa, 0.22, step(0.5, hwA));     // wheat gold
  hwT = mix(hwT, vec3(1.55, 0.36, 0.75), step(0.64, hwA)); hwRa = mix(hwRa, 0.45, step(0.64, hwA));  // ploughed brown
  hwT = mix(hwT, vec3(0.62, 0.74, 0.55), step(0.76, hwA)); hwRa = mix(hwRa, 0.0, step(0.76, hwA));   // lush, darker
  float hwMead = step(0.86, hwA);
  hwT = mix(hwT, vec3(1.12, 1.0, 0.8), hwMead); hwRa *= 1.0 - hwMead;                                 // meadow
  hwT *= 1.0 + hwRa * hwRowAa * hwRow * 0.5;
  // wildflowers in a meadow: a dot in some 0.9 m cells (yellow / white / violet)
  vec2 hwSc = floor(hwP / 0.9);
  float hwSh = hwH(hwSc), hwSk = hwH(hwSc + 3.1);
  float hwDot = step(0.84, hwSh) * (1.0 - smoothstep(0.17, 0.26, length(fract(hwP / 0.9) - 0.5)));
  float hwDotAa = (1.0 - smoothstep(0.12, 0.4, fwidth(hwP.x / 0.9))) * uHwDetail;
  vec3 hwFl = hwSk < 0.45 ? vec3(3.2, 2.3, 0.55) : hwSk < 0.75 ? vec3(2.6, 1.6, 3.4) : vec3(2.4, 0.9, 2.9);
  hwT = mix(hwT, hwFl, hwDot * hwDotAa * hwMead * 0.9);
  // the margins between fields: a darker grassy strip
  float hwE = min(min(hwF.x, 1.0 - hwF.x) * hwCs.x, min(hwF.y, 1.0 - hwF.y) * hwCs.y);
  float hwMg = (1.0 - smoothstep(1.2, 3.2, hwE)) * (1.0 - smoothstep(1.0, 3.0, fwidth(hwE)));
  hwT = mix(hwT, vec3(0.55, 0.68, 0.5), hwMg * 0.95);
  float hwFk = (1.0 - hwM.g) * uHwFields * (1.0 - hwVerge);
  diffuseColor.rgb *= mix(vec3(1.0), hwT, hwFk);
  // shade under the tree lines
  diffuseColor.rgb *= 1.0 - hwM.b * 0.32 * uHwOn;
}`;


const SNOW = `
{
  float hwSn = clamp(HW_SNOW * 1.15, 0.0, 1.0) * uHwOn;
  if (hwSn > 0.01) {
    vec2 hwUv2 = (vGW - uHwC.xy) / uHwC.z + 0.5;
    float hwIn2 = step(0.0, hwUv2.x) * step(hwUv2.x, 1.0) * step(0.0, hwUv2.y) * step(hwUv2.y, 1.0);
    vec4 hwM2 = texture2D(uHwMask, clamp(hwUv2, 0.0, 1.0)) * hwIn2;
    float hwD2 = 34.0 - hwM2.r * (255.0 / 19.0) * 2.0;
    vec3 hwC = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97), hwSn * 0.72);
    // soft blue-grey drift shadows, fixed to the world
    float hwDr = sin(vGW.x * 0.09 + sin(vGW.y * 0.05) * 2.0) * sin(vGW.y * 0.07 + vGW.x * 0.021) + 0.35 * sin(vGW.x * 0.023 - vGW.y * 0.031);
    hwC *= mix(vec3(1.0), vec3(0.78, 0.85, 0.97), smoothstep(0.15, 0.95, hwDr) * 0.6 * hwSn);
    // the plough's work: grey slush right past the shoulder, then a banked ridge with its shady side
    float hwSl = (1.0 - smoothstep(9.6, 11.4, hwD2)) * hwIn2;
    hwC = mix(hwC, vec3(0.36, 0.38, 0.42), hwSl * 0.6 * hwSn);
    float hwBk = smoothstep(11.0, 12.2, hwD2) * (1.0 - smoothstep(12.2, 14.5, hwD2)) * hwIn2;
    hwC *= mix(vec3(1.0), vec3(0.8, 0.86, 0.96), hwBk * hwSn);
    // stubble rows through the snow in the fields, grass tufts on the verge + pasture
    vec2 hwQ2 = vec2(vGW.x * 0.94 + vGW.y * 0.34, -vGW.x * 0.34 + vGW.y * 0.94) + vec2(sin(vGW.y * 0.0093) * 16.0, sin(vGW.x * 0.0117) * 16.0);
    vec2 hwCid2 = floor(hwQ2 / vec2(92.0, 61.0));
    float hwA2 = hwH(hwCid2), hwB2 = hwH(hwCid2 + 17.3);
    float hwRp = (hwB2 < 0.5 ? hwQ2.x : hwQ2.y) * 1.848;
    float hwRaa = 1.0 - smoothstep(0.5, 1.4, fwidth(hwRp));
    float hwFk2 = (1.0 - hwM2.g) * uHwFields;
    float hwRows = step(0.25, hwA2) * step(hwA2, 0.76) * smoothstep(0.55, 0.95, sin(hwRp)) * hwRaa * hwFk2;
    hwC = mix(hwC, vec3(0.42, 0.36, 0.24), hwRows * 0.45 * hwSn);
    vec2 hwTc = floor(vGW / 0.7);
    float hwTuf = step(0.8, hwH(hwTc + 9.7)) * (1.0 - smoothstep(0.12, 0.3, length(fract(vGW / 0.7) - 0.5)));
    float hwTaa = (1.0 - smoothstep(0.1, 0.35, fwidth(vGW.x / 0.7))) * uHwDetail;
    hwC = mix(hwC, vec3(0.33, 0.4, 0.22), hwTuf * hwTaa * 0.6 * hwSn * (1.0 - hwSl));
    // the tree lines' bases stay darker (no snow under the canopy)
    hwC *= 1.0 - hwM2.b * 0.5 * hwSn;
    diffuseColor.rgb = hwC;
  }
}`;

/** Chain our patch into the world ground's material (world.js + atmos' weather patch keep theirs). */
export function patchGround(gm) {
    if (!gm || gm.userData.highwaylook) return;
    gm.userData.highwaylook = true;
    const prev = gm.onBeforeCompile, prevKey = gm.customProgramCacheKey;
    gm.onBeforeCompile = (sh, r) => {
        if (prev) prev(sh, r);
        Object.assign(sh.uniforms, GU);
        // (atmos' weather patch, chained before us, owns the snow cover uniform: our snow look reads it when it's there)
        const snowU = sh.uniforms.uAtmosSnow ? "uAtmosSnow" : "0.0";
        setWeatherSnow(sh.uniforms.uAtmosSnow);
        sh.fragmentShader = "uniform sampler2D uHwMask; uniform vec3 uHwC; uniform float uHwOn; uniform float uHwFields; uniform float uHwDetail; uniform vec4 uHwCut;\n#define HW_SNOW " + snowU + "\n" + HASH + "\n" +
            sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + FRAG)
                .replace("#include <roughnessmap_fragment>", SNOW + "\n#include <roughnessmap_fragment>");
    };
    gm.customProgramCacheKey = () => (prevKey ? prevKey.call(gm) : "") + "|highwaylook";
    gm.needsUpdate = true;
}

function ensure() {
    if (M.canvas) return;
    M.canvas = document.createElement("canvas");
    M.canvas.width = M.canvas.height = N;
    M.g = M.canvas.getContext("2d");
    M.tex = new THREE.CanvasTexture(M.canvas);
    M.tex.colorSpace = THREE.NoColorSpace;
    M.tex.flipY = false;
    M.tex.generateMipmaps = false;
    M.tex.minFilter = M.tex.magFilter = THREE.LinearFilter;
    M.tex.wrapS = M.tex.wrapT = THREE.ClampToEdgeWrapping;
    GU.uHwMask.value = M.tex;
}

/** Redraw the mask round (cx, cz): the highway's centre line near s `sC`, the reserved places, the shade spots. */
export function drawMask(world, cx, cz, sC, shade) {
    ensure();
    const g = M.g, R = world.highway, k = N / SIZE;
    const X = x => (x - cx) * k + N / 2, Z = z => (z - cz) * k + N / 2;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#000"; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = "lighter";
    g.lineCap = g.lineJoin = "round";
    // the centre line round her (±760 m along the road covers the 1 km square on any bend)
    const p = {}, line = new Path2D();
    let first = true;
    for (let s = sC - 760; s <= sC + 760; s += 6) { R.at(s, p); if (first) { line.moveTo(X(p.x), Z(p.z)); first = false; } else line.lineTo(X(p.x), Z(p.z)); }
    g.strokeStyle = "rgb(19,0,0)";
    for (let i = 0; i <= 12; i++) { g.lineWidth = 2 * (9 + 2 * i) * k; g.stroke(line); }
    g.strokeStyle = "rgb(0,85,0)";
    for (const hw of [28, 34, 40]) { g.lineWidth = 2 * hw * k; g.stroke(line); }
    // reserved places: no fields there (a rest area's lawn, an exit's gore, JFK, a dealer's lot, her street…)
    g.fillStyle = "rgb(0,255,0)";
    const q = {};
    for (const r of world.reserved) {
        const a = Math.max(r.s0, sC - 760), b = Math.min(r.s1, sC + 760);
        if (b <= a) continue;
        const d0 = Math.max(r.dMin, 0), d1 = Math.min(r.dMax, 700);
        for (const side of r.side ? [r.side] : [1, -1]) {
            g.beginPath();
            const step = Math.max(4, (b - a) / 60);
            for (let s = a; s <= b + 1e-6; s += step) { R.point(s, side * d0, q); g.lineTo(X(q.x), Z(q.z)); }
            for (let s = b; s >= a - 1e-6; s -= step) { R.point(s, side * d1, q); g.lineTo(X(q.x), Z(q.z)); }
            g.closePath(); g.fill();
        }
    }
    // shade under tree lines (strokes) and clumps (soft discs)
    if (shade) {
        g.strokeStyle = "rgb(0,0,70)";
        for (const l of shade.lines) {
            g.lineWidth = l.w * k;
            g.beginPath();
            l.pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
            g.stroke();
        }
        g.fillStyle = "rgb(0,0,60)";
        for (const [x, z, r] of shade.discs) { g.beginPath(); g.arc(X(x), Z(z), r * k, 0, 7); g.fill(); }
    }
    g.globalCompositeOperation = "source-over";
    M.tex.needsUpdate = true;
    M.cx = cx; M.cz = cz; M.sC = sC;
    GU.uHwC.value.set(cx, cz, SIZE);
}
