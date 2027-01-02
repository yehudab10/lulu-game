// features/fivemin/coast.js — WHAT 1.1 LOOKS LIKE: the same highway, on the one afternoon she'll miss. The sea comes right up to the road, the sun stands ahead of her with its path on the water, palms
// lay their shadows over warm asphalt, and somebody or something lives at the edge every few seconds. day.js drives; this file only draws. Nothing of it is there before the day begins or after it ends.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { freeSkeleton } from "../lulu/person.js";
import { worldMaterials } from "../../world.js";
import { ChunkMerger } from "../../merge.js";
import { own } from "../journey/env.js";
import { sfxBump } from "../../audio.js";
import { rumble } from "../../input.js";

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k, RAD = Math.PI / 180;
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j), h = (a, b) => rnd(a * 1.37 + b * 57.31); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
const road = () => ctx.world.highway, _p = {};

// ── the plan, in metres of the lap ──
/** Where the water begins, metres right of the middle. Three times it's right beside the road: under the first coins, all along Bubbe's call, and in the last curve. The lighthouse has its garden. */
const SHORE = [[11900, 46], [12180, 24], [12480, 13], [13260, 13], [13480, 25], [13900, 28], [14200, 15], [14480, 15], [14800, 50], [14980, 66], [15150, 66], [15320, 30], [15500, 13], [16420, 13], [16640, 22], [16900, 22], [17080, 13], [17360, 13], [17600, 19], [17800, 13], [18980, 13], [19300, 40], [19700, 60]];
export function shore(s) { let i = 1; while (i < SHORE.length - 1 && s > SHORE[i][0]) i++; const [a, x] = SHORE[i - 1], [b, y] = SHORE[i]; return lerp(x, y, ease(cl((s - a) / (b - a)))) + Math.sin(s / 41) * 0.7 + Math.sin(s / 17) * 0.3; }
/** Bungalows, all on the land's side: [s, d]. Between some of them somebody has hung up the wash. */
const HOUSES = [[12330, -23], [12368, -26], [13330, -24], [13368, -21], [13412, -26], [14180, -23], [14222, -25], [14402, -22], [15560, -24], [15600, -21], [16500, -23], [16540, -26], [16584, -22], [16640, -25], [16690, -22], [16740, -26], [17240, -23], [17284, -25], [17330, -22]];
const WASH = [[12350, -15.5], [13350, -15], [13392, -15.5], [14202, -15.5], [15580, -15], [16520, -15.5], [16562, -15], [16612, -15.5], [16716, -15.5], [17262, -15], [17308, -15.5]];
const lived = s => { let k = 0; for (const [h] of HOUSES) k = Math.max(k, ease(cl(1 - (Math.abs(s - h) - 14) / 34))); return k; };
/** Palms: in a loose row on both sides, fewer where the picture is the sea's. */
function palms() { const l = []; for (let s = 12090, i = 0; s < 19250; i++) { const last = s > 17780, by = shore(s) < 16, side = i % 3 === 2 && !last ? -1 : rnd(i) < (last ? 0.5 : 0.66) ? 1 : -1, d = side > 0 ? (by ? 10.6 + rnd(i + 9) * 0.8 : 11 + rnd(i + 9) * 5) : -(10.8 + rnd(i + 5) * 5); if (!(Math.abs(s - 15060) < 46 && side > 0) && !(side < 0 && HOUSES.some(([h, q]) => Math.abs(h - s) < 9 && -d > 14))) l.push({ s, d, h: 0.86 + rnd(i + 31) * 0.42, r: rnd(i + 77) * 6.28, v: i }); s += (last ? 26 : 17) + rnd(i + 3) * (last ? 26 : 20); if (rnd(i + 55) < 0.3) l.push({ s: s - 14, d: d + side * 2.6, h: 0.72 + rnd(i + 8) * 0.25, r: rnd(i + 21) * 6.28, v: i + 0.5 }); } return l.filter(q => q.d < 0 || q.d < shore(q.s) - 1.6).sort((a, b) => a.s - b.s); }

// ── the sun ── It stands where the road is going, a hand's breadth out over the water (less of it on an upright screen, or it would be out of the picture), and she follows it. Nobody sees it move: the road turns, and it's always been ahead.
let AZ = null; const S0 = 11900, DS = 20;
function azimuth(s) {
    if (!AZ) { const n = 400, h = []; let a = 0; for (let i = 0; i < n; i++) { const q = road().at(S0 + i * DS, {}).h; a = i ? a + Math.atan2(Math.sin(q - a), Math.cos(q - a)) : q; h.push(a); } AZ = h.map((_, i) => { let w = 0, v = 0; for (let j = -26; j <= 26; j++) { const k = Math.exp(-((j / 12) ** 2)); w += k; v += k * h[cl(i + j + 4, 0, n - 1)]; } return v / w; }); }
    const x = cl((s - S0) / DS, 0, AZ.length - 1.01), i = Math.floor(x); return lerp(AZ[i], AZ[i + 1], x - i) - (ctx.camera && ctx.camera.aspect < 1 ? 10.5 : 17) * RAD;
}
export const SUN = { from: 13.5, to: 5.2 };      // (degrees above the sea, at the start and at the end)

// ── what it's drawn with ──
const U = { uT: { value: 0 }, uSun: { value: new THREE.Vector2(0, 1) }, uLen: { value: 4 }, uRim: { value: 0 }, uRimSun: { value: new THREE.Vector3(0, 0, -1) }, uRimUp: { value: new THREE.Vector3(0, 1, 0) }, uSoft: { value: 1 }, uHaze: { value: new THREE.Color("#ffb070") }, uFar: { value: 520 } };
const N2 = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
`, OUT = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
/** The sea, the wet sand before it and the foam, all in one: uv.x runs from a few metres before the water out to the horizon. */
function water() {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12,
        vertexShader: "varying vec3 vW;varying vec2 vU;void main(){vU=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}",
        fragmentShader: `varying vec3 vW;varying vec2 vU;uniform float uT,uFar,uSoft;uniform vec2 uSun;uniform vec3 uHaze;
${N2}
void main(){float x=vU.x*${(own.wide + own.wet).toFixed(1)}-${own.wet.toFixed(1)},s=vU.y*10.;vec3 D=vW-cameraPosition;float dist=length(D.xz);vec3 V=D/length(D);
float slow=vn(vec2(s*.055,uT*.16)),edge=sin(uT*.62+slow*7.)*1.7+(vn(vec2(s*.31,uT*.3))-.5)*1.5-.4;
float near=exp(-dist*.012);
float r1=vn(vW.xz*.32+vec2(uT*.55,-uT*.38)),r2=vn(vW.xz*.9-vec2(uT*.8,uT*.52)),r3=vn(vW.xz*vec2(2.7,2.3)+vec2(-uT*1.4,uT*1.1));
vec2 n=vec2(r1-.5,r2-.5)*(.16+.5*near)+vec2(r3-.5,r2-.5)*.35*near;
float up=clamp(-V.y+n.x*.35,0.,1.),fr=pow(1.-up,4.);
vec3 sky=mix(vec3(.95,.56,.36),vec3(.42,.38,.66),smoothstep(.0,.42,up*2.+n.y*.5+.06));
vec3 deep=mix(vec3(.01,.24,.33),vec3(.01,.10,.23),smoothstep(6.,90.,x)),shal=vec3(.06,.38,.40);
vec3 body=mix(deep,shal,exp(-max(0.,x-edge)*.13));vec3 col=mix(body,sky,.04+.36*fr);
float hd=length(V.xz)+1e-4,ca=dot(V.xz/hd,uSun),da=acos(clamp(ca,-1.,1.)),w=.075+.085*exp(-dist*.010)+n.x*.07;
float path=exp(-da*da/(w*w)),wide=exp(-da*da/.22);
float chop=vn(vec2(dot(vW.xz,uSun)*.34-uT*.9,dot(vW.xz,vec2(uSun.y,-uSun.x))*.085+3.)),spk=vn(vec2(dot(vW.xz,uSun)*1.15+uT*1.3,dot(vW.xz,vec2(uSun.y,-uSun.x))*.30));
float band=smoothstep(.40,.62,chop*.62+spk*.42);
col+=vec3(1.,.50,.18)*wide*.09*(.5+chop);col=mix(col,col*vec3(.75,.55,.5),path*.6);col+=mix(vec3(1.25,.60,.15),vec3(1.9,1.05,.36),uSoft)*path*(.12+1.15*band);col+=mix(vec3(1.3,.85,.4),vec3(2.2,1.5,.8),uSoft)*wide*smoothstep(.78,.92,spk*.62+r3*.42)*(.10+.7*exp(-da*da/.035))*step(4.,x);
float sw=x*.085+uT*.13+slow*.9,ph=fract(sw),roll=smoothstep(.90,.985,ph)*(1.-smoothstep(.985,1.,ph))*(1.-smoothstep(12.,34.,x))*smoothstep(.5,3.,x-edge)*smoothstep(.42,.66,vn(vec2(s*.085,floor(sw)*7.3)));
float lace=vn(vec2(s*1.6,x*1.9-uT*.5)),lip=exp(-pow((x-edge-.25)*1.7,2.))+.55*exp(-max(0.,x-edge)*.9)*smoothstep(.45,.7,lace);
float foam=clamp(max(roll*(.55+.6*lace),lip),0.,1.)*step(edge-.2,x);col*=mix(.80,1.,uSoft);col=mix(col,vec3(1.28,1.06,.86)*mix(.78,1.,uSoft),foam*.86);
float a=smoothstep(edge-.12,edge+.12,x);
float wet=(1.-a)*smoothstep(-3.6,-1.0,x-slow*.8);vec3 ws=mix(vec3(.36,.22,.15),sky*.95,.30+.45*fr)+vec3(1.4,.8,.32)*path*.55+vec3(.9,.5,.2)*wide*.10;
gl_FragColor=vec4(mix(ws,col,a),max(a,wet*.78));
gl_FragColor.rgb=mix(gl_FragColor.rgb,uHaze*(1.+.35*wide),smoothstep(200.,uFar*1.15,dist)*(.78-.40*path));${OUT}}` });
}
/** Vertex colours, one material for everything that stands about: one draw per stretch of road. */
const paint = (g, c, c2) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3), A = new THREE.Color(c), B = c2 && new THREE.Color(c2), t = new THREE.Color(); let lo = 1e9, hi = -1e9; if (B) for (let i = 0; i < n; i++) { const y = q.attributes.position.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); } for (let i = 0; i < n; i++) (B ? t.copy(A).lerp(B, (q.attributes.position.getY(i) - lo) / (hi - lo || 1)) : t.copy(A)).toArray(a, i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); q.deleteAttribute("uv"); return q; };
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cy = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
/** A palm: a trunk that leans, eleven leaves that hang, a few coconuts. About 330 triangles; the game's own has ten times that. */
function palmGeo() {
    const parts = [], bend = y => 0.052 * y * y * 0.42; { const t = cy(0.13, 0.24, 7, 6, 7); const g = new THREE.CylinderGeometry(0.13, 0.25, 7, 6, 7, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 3.5, k = 1 + (Math.round(y) % 2 ? 0.09 : -0.05); P.setXYZ(i, P.getX(i) * k + bend(y), y, P.getZ(i) * k); } g.computeVertexNormals(); t.dispose(); parts.push(paint(g, "#7d5538", "#b98457")); }
    const top = bend(7); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + (i % 2) * 0.2, L = 3.1 + (i % 3) * 0.35, lift = i % 2 ? 0.55 : 0.12, pos = [], N = 5, c = Math.cos(a), s = Math.sin(a), pt = (u, w, dy) => { const r = u * L, y = 7 + lift * Math.sin(u * 2.6) * 1.5 - u * u * (i % 2 ? 1.5 : 2.3) + dy; return [top + c * r - s * w, y, s * r + c * w]; };
        for (let j = 0; j < N; j++) { const u = j / N, v = (j + 1) / N, wu = 0.62 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.7, wv = v > 0.99 ? 0 : 0.62 * Math.sin(Math.PI * (v * 0.9 + 0.1)) ** 0.7; for (const q of [1, -1]) { const A = pt(u, 0, 0), B = pt(v, 0, 0), C = pt(u, q * wu, -0.42 * wu), D = pt(v, q * wv, -0.42 * wv); pos.push(...A, ...B, ...C, ...B, ...D, ...C); } }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); parts.push(paint(g, i % 2 ? "#4f7f35" : "#3c6b34", i % 2 ? "#a3a83e" : "#7f9a3c")); }
    for (let i = 0; i < 4; i++) parts.push(paint(at(new THREE.IcosahedronGeometry(0.17, 0), top + Math.cos(i * 1.6) * 0.24, 6.72, Math.sin(i * 1.6) * 0.24), "#6b4326")); const g = mergeGeometries(parts); for (const q of parts) q.dispose(); return g;
}
/** Its shadow as a picture (root at the bottom), laid on the ground in the sun's direction, whatever the quality: the shadow map only reaches as far as the car. */
function palmShade() { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round"; g.filter = "blur(1.6px)"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 254); g.quadraticCurveTo(62, 160, 70, 84); g.stroke(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.2, x = 70 + Math.cos(a) * 52, y = 82 + Math.sin(a) * 56 + 14; g.beginPath(); g.moveTo(70, 80); g.quadraticCurveTo(70 + Math.cos(a) * 34 - Math.sin(a) * 9, 72 + Math.sin(a) * 34, x, y); g.quadraticCurveTo(70 + Math.cos(a) * 26 + Math.sin(a) * 9, 88 + Math.sin(a) * 30, 70, 88); g.fill(); } const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
const std = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: "#ffffff", vertexColors: true, roughness: 0.92 }, o));
/** Gold along the edge that has the sun behind it (hair, shoulders, the car). uRim 0 = as it always was. */
export function rim(root) {
    root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { if (!m || !m.isMeshStandardMaterial || m.userData.smRim || m.transparent) continue; m.userData.smRim = 1; const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m), had = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey") ? null : key();
        m.onBeforeCompile = function (sh, r) { if (prev) prev.call(this, sh, r); sh.uniforms.uRim = U.uRim; sh.uniforms.uRimSun = U.uRimSun; sh.uniforms.uRimUp = U.uRimUp; sh.fragmentShader = "uniform float uRim;uniform vec3 uRimSun,uRimUp;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", "if(uRim>0.){vec3 rv=normalize(vViewPosition);float rk=pow(1.-abs(dot(normal,rv)),1.7),rb=smoothstep(.1,.95,-dot(rv,uRimSun)),up=smoothstep(.55,.95,dot(normal,uRimUp)),rs=(1.-.88*up)*clamp(dot(normal,normalize(uRimSun+vec3(0.,.55,0.)))*.75+.45,0.,1.);outgoingLight+=uRim*vec3(1.,.55,.17)*rk*rb*rs;}\n#include <opaque_fragment>"); };
        m.customProgramCacheKey = () => (had == null ? key() : had) + "|smRim"; m.needsUpdate = true; } });
}

// ── what stands beside the road, stretch by stretch ──
const CLOTHS = ["#e9f0f2", "#d9483b", "#f3d06a", "#3f86b0", "#f4e8d4", "#e98aa0", "#6fae9a"], UMB = ["#e4543f", "#f2c14e", "#3f8fc0", "#ef8f6a", "#5fae93"];
function tuft(l, x, y, z, k) { const pos = []; for (let j = 0; j < 7; j++) { const a = j * 0.9 + x, q = (0.22 + (j % 3) * 0.16) * k, c = Math.cos(a), s = Math.sin(a); pos.push(x - s * 0.035, y, z + c * 0.035, x + s * 0.035, y, z - c * 0.035, x + c * q * 0.7, y + (0.55 + (j % 3) * 0.16) * k, z + s * q * 0.7); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(21).fill([0, 1, 0]).flat(), 3)); const q = paint(g, "#a08a4a", "#f0d680"), C2 = q.attributes.color; for (let i = 0; i < C2.array.length; i++) C2.array[i] *= 1.9; l.push(q); }
// (Big Bagel has a parking lot: no sand on it)
const lot = s => ease(cl(1 - (Math.abs(s - 13646) - 62) / 40));
export const dune = (s, d) => { const a = -d, f = 14.5 + 20 * lived(s) + 28 * lot(s); if (a < f) return 0; return ease(cl((a - f) / 34)) * (1 - ease(cl((a - 96) / 60))) * (0.9 + 11 * noise2(s / 47, a / 46) ** 1.5 * (0.55 + 0.45 * noise2(s / 19, a / 15 + 7))); };
function dress(chunk) {
    const { s0, s1 } = chunk, l = [], R = road(), P = (s, d) => R.point(s, d, _p), add = (g, s, d, y, ry = 0) => { const p = P(s, d); g.rotateY(p.h + ry); g.translate(p.x, y, p.z); l.push(g.index ? g.toNonIndexed() : g); };
    // the dunes on the land's side
    { const A = [0, 5, 11, 18, 27, 38, 52, 70, 96, 132], n = 20, pos = [], ix = []; for (let i = 0; i <= n; i++) for (const a of A) { const s = lerp(s0, s1, i / n), d = -(13.5 + a), p = P(s, d); pos.push(p.x, dune(s, d) + (lot(s) > 0.5 && d > -42 ? -0.05 : 0.012), p.z); } for (let i = 0; i < n; i++) for (let j = 0; j < A.length - 1; j++) { const a = i * A.length + j, b = a + A.length; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); g.computeVertexNormals(); } const q = paint(g, "#f0d9ae", "#c9c07c"); l.push(q); }
    for (let i = 0; i < 70; i++) { const s = lerp(s0, s1, rnd(s0 + i)), left = rnd(s0 + i + 40) < 0.8, d = left ? -(10.2 + rnd(s0 + i + 80) ** 1.6 * 30) : 9.6 + rnd(s0 + i + 7) * (shore(s) - 14); if (!left && d < 9.5 || left && (lived(s) > 0.3 && d < -13 || lot(s) > 0.5)) continue; const p = P(s, d); tuft(l, p.x, left ? dune(s, d) : 0, p.z, 0.8 + rnd(i + s0) * 0.9); }
    // a snow fence in the sand, where nobody lives
    for (let s = Math.ceil(s0 / 2.2) * 2.2; s < s1; s += 2.2) if (lived(s) < 0.05 && Math.sin(s / 71) > -0.2) { const t = (rnd(Math.round(s)) - 0.5) * 0.2; add(paint(at(bx(0.09, 1.15, 0.05), 0, 0.5, 0, 0, 0, t), "#a8794c"), s, -9.9 - Math.sin(s / 13) * 0.35, 0); add(paint(at(bx(0.03, 0.05, 2.25), 0, 0.8, 1.1), "#8f6540"), s, -9.9 - Math.sin(s / 13) * 0.35, 0); }
    // umbrellas, towels, a surfboard: only where there's a beach to lie on
    for (let i = 0; i < 9; i++) { const s = lerp(s0, s1, (i + 0.2 + rnd(s0 * 1.3 + i) * 0.6) / 9), w = shore(s), house = lived(s) > 0.6, d = w > 19 ? 11 + rnd(s0 + i * 3) * (w - 18) : house && i % 2 ? -(11 + rnd(i + s0) * 2.5) : 0; if (!d || Math.abs(s - 15060) < 34) continue; const c = UMB[(i + Math.round(s0 / 200)) % 5], tilt = 0.2; add(paint(at(cy(0.03, 0.03, 2.3), 0, 1.1, 0, 0, 0, tilt), "#efe2c8"), s, d, 0); for (let k = 0; k < 8; k++) { const g = new THREE.ConeGeometry(1.35, 0.5, 1, 1, true, k * Math.PI / 4, Math.PI / 4); add(paint(at(g, -0.44, 2.3, 0, 0, 0, tilt), k % 2 ? c : "#fff3df"), s, d, 0); } add(paint(bx(0.9, 0.03, 1.8), CLOTHS[(i + 2) % 7]), s + 1.3, d + 0.7, 0.03, rnd(i) - 0.5); if (i % 3 === 0) add(paint(at(new THREE.SphereGeometry(0.28, 12, 5).scale(1, 3.8, 0.2), 0, 1.0, 0, 0, 0, 0.12), i % 2 ? "#ffcf5a" : "#58b7c9"), s - 2, d, 0, 1.2); }
    // the posts the wash hangs between
    for (const [s, d] of WASH) if (s >= s0 && s < s1) { for (const q of [-3.2, 3.2]) add(paint(at(cy(0.06, 0.07, 2.5), 0, 1.25, 0), "#8a6a48"), s + q, d, 0); add(paint(at(bx(0.025, 0.025, 6.4), 0, 2.36, 0), "#efe6d2"), s, d, 0); }
    const geo = mergeGeometries(l.map(g => { for (const k of Object.keys(g.attributes)) if (!/^(position|normal|color)$/.test(k)) g.deleteAttribute(k); return g; })), mesh = new THREE.Mesh(geo, C.stuff); mesh.receiveShadow = true; mesh.name = "smCoast"; chunk.add(mesh); chunk.own(geo); for (const g of l) g.dispose();
    // the bungalows, welded to one mesh
    const M = new ChunkMerger(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), W = ["#80DEEA", "#FFF0A8", "#F8BBD0", "#D9ECC0", "#FFF6EA", "#FFCC90"], F = ["#FFFFFF", "#2f86b8", "#F08A62"]; let any = false;
    if (models.journey_beachhouse) HOUSES.forEach(([s, d], i) => { if (s < s0 || s >= s1) return; any = true; const p = P(s, d); M.add(models.journey_beachhouse, m.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(UP, p.h - Math.PI / 2 + (rnd(i) - 0.5) * 0.3), one), { Walls: W[i % 6], Roof: F[i % 3] }, { cast: false }); chunk.addCollider({ x: p.x, z: p.z, r: 5.2, kind: "house" }); });
    if (any) for (const h of M.build().meshes) { chunk.add(h); chunk.own(h.geometry); }
    for (const t of C.trees) if (t.s >= s0 && t.s < s1) { const p = P(t.s, t.d); chunk.addCollider({ x: p.x, z: p.z, r: 0.35, kind: "tree", onHit: bump }); }
    for (let s = s0 + 3; s < s1; s += 6) { const p = P(s, -(24 + 20 * lived(s))); chunk.addCollider({ x: p.x, z: p.z, r: 3.4, kind: "wall" }); }
}
const UP = new THREE.Vector3(0, 1, 0);
/** Against a palm: a bump and nothing else (it costs her nothing here). */
function bump(hit) { if (hit > 1.2) { sfxBump(cl(hit / 14, 0.12, 0.8)); rumble(cl(hit / 14, 0.15, 0.6), 0.3, 140, true); } return false; }

// ── what lives there ──
/** Birds on the wet sand: they go up as the car comes, out over the sea. One mesh, wings in the shader. */
const FLOCKS = [12560, 12930, 13780, 14330, 15640, 16060, 16990, 17500, 17960, 18330, 18600], KITES = [[13120, 34, 17], [13160, 48, 23], [14260, 36, 18], [16150, 40, 19], [16210, 58, 26], [17190, 38, 17], [18250, 44, 20], [18470, 60, 25], [18520, 40, 16], [18720, 66, 28]], BOATS = [[12700, 120], [13050, 210], [14300, 150], [15750, 130], [16150, 240], [16500, 170], [17250, 140], [18150, 150], [18500, 260], [18760, 190], [19050, 150]];
const KC = [["#e4433a", "#ffd257"], ["#2f8fc0", "#fff1d8"], ["#e9669a", "#ffd257"], ["#f08a3c", "#5bb7a4"]];
function birds() {
    const tri = [], w = [], T = (a, b, c, k) => { tri.push(...a, ...b, ...c); w.push(...k); }; T([0, 0.05, 0.42], [-0.11, 0.02, -0.1], [0.11, 0.02, -0.1], [0, 0, 0]); T([0, 0.14, 0.02], [0, 0.05, 0.42], [0.11, 0.02, -0.1], [0, 0, 0]); T([0, 0.14, 0.02], [-0.11, 0.02, -0.1], [0, 0.05, 0.42], [0, 0, 0]); T([-0.09, 0.04, -0.1], [0.09, 0.04, -0.1], [0, 0.05, -0.42], [0, 0, 0]);
    for (const q of [1, -1]) { T([0, 0.08, 0.16], [q * 0.48, 0.08, 0.10], [0, 0.08, -0.14], [0, q * 0.5, 0]); T([q * 0.48, 0.08, 0.10], [q * 1.0, 0.08, -0.16], [0, 0.08, -0.14], [q * 0.5, q, 0]); }
    const g = new THREE.InstancedBufferGeometry(), N = 40, A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute("position", new THREE.Float32BufferAttribute(tri, 3)); g.setAttribute("w", new THREE.Float32BufferAttribute(w, 1)); g.setAttribute("a", A); g.setAttribute("b", B); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: "attribute float w;attribute vec4 a;attribute vec3 b;uniform float uT;varying float vL;void main(){vec3 p=position;float f=sin(uT*11.+b.y)*.75+.12;p.x*=mix(.30,1.,b.x);p.z-=abs(w)*.34*(1.-b.x);p.y+=abs(w)*f*.62*b.x;p*=1.35;float c=cos(a.w),s=sin(a.w);vec3 q=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+a.xyz;vL=.55+.45*smoothstep(-.1,.2,p.y)-abs(w)*.22;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}", fragmentShader: "varying float vL;void main(){gl_FragColor=vec4(vec3(1.,.84,.70)*vL,1.);" + OUT + "}" })); m.frustumCulled = false;
    const F = FLOCKS.map((s, i) => ({ s, t: -1, n: 7 + i % 4 })); return { m, go(dt, car) { let n = 0; for (const f of F) { const g2 = f.s - car.s; if (g2 > 330 || g2 < -60) { f.b = null; f.t = -1; continue; } if (!f.b) { f.b = []; for (let i = 0; i < f.n; i++) { const s = f.s + (rnd(f.s + i) - 0.5) * 13, p = road().point(s, Math.max(9.6, shore(s) - 3.8 + (rnd(f.s + i * 7) - 0.5) * 2.4), {}); f.b.push({ x: p.x, y: 0.14, z: p.z, h: rnd(i + f.s) * 6.28, d: rnd(i * 3 + f.s) * 0.55, p: rnd(i * 5 + f.s) * 6, out: p.h - 1.15 + (rnd(i * 9) - 0.5) * 0.9, k: 0 }); } } if (f.t < 0 && g2 < 46 && (car.speed > 4 || g2 < 12)) { f.t = 0; if (C.scare) C.scare(f); } if (f.t >= 0) f.t += dt;
        for (const b of f.b) { if (n >= N) break; const t = f.t - b.d; if (t > 0) { b.k = Math.min(1, b.k + dt * 5); const v = Math.min(11, 3 + t * 5); b.h += Math.atan2(Math.sin(b.out - b.h), Math.cos(b.out - b.h)) * Math.min(1, dt * 3); b.x += Math.sin(b.h) * v * dt; b.z += Math.cos(b.h) * v * dt; b.y += (t < 2.4 ? 3.6 : 0.9) * dt; } A.setXYZW(n, b.x, b.y, b.z, b.h); B.setXYZ(n, b.k, b.p, 0); n++; } } g.instanceCount = n; A.needsUpdate = B.needsUpdate = true; } };
}
/** Kites over the water, each with its string down to the beach, and sails far out. */
function kites() {
    const pos = [], col = [], t = new THREE.Color(), T = (p, c) => { for (const q of p) { pos.push(...q); t.set(c).toArray(col, col.length); } }, g = new THREE.BufferGeometry(); KITES.forEach(([s, d, y], i) => { const [a, b] = KC[i % 4], p = road().point(s, d, {}), q = road().point(s - 8, shore(s) - 3.5, {}), h = p.h, X = [Math.cos(h) * 1.5, 0, -Math.sin(h) * 1.5], Z = [Math.sin(h), 0, Math.cos(h)], P = (x, u, z) => [p.x + X[0] * x + Z[0] * z, y + u, p.z + X[2] * x + Z[2] * z]; T([P(0, 2.2, 0.6), P(-1, 0.6, 0), P(0, 0.6, -0.2)], a); T([P(0, 2.2, 0.6), P(0, 0.6, -0.2), P(1, 0.6, 0)], b); T([P(-1, 0.6, 0), P(0, -1.9, -0.5), P(0, 0.6, -0.2)], b); T([P(1, 0.6, 0), P(0, 0.6, -0.2), P(0, -1.9, -0.5)], a);
        for (let k = 0; k < 5; k++) { const y0 = -1.9 - k * 0.75, w = 0.26; T([P(Math.sin(k * 1.3) * 0.25 - w, y0 - 0.35, -0.5), P(Math.sin(k * 1.3) * 0.25 + w, y0 - 0.35, -0.5), P(Math.sin(k * 1.3) * 0.25, y0 - 0.75, -0.5)], k % 2 ? a : b); } const e = 0.02; for (let k = 0; k < 8; k++) { const f = u => [lerp(p.x, q.x, u), lerp(y - 0.4, 1.2, u) - Math.sin(u * Math.PI) * 2.2, lerp(p.z, q.z, u)], A = f(k / 8), B = f((k + 1) / 8); T([A, B, [B[0], B[1] + e * 1.5, B[2]]], "#fff4e0"); T([A, [B[0], B[1] + e * 1.5, B[2]], [A[0], A[1] + e * 1.5, A[2]]], "#fff4e0"); } });
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); const kt = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true })); kt.frustumCulled = false; kt.material.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position;float kk=smoothstep(1.5,16.,position.y),kp=position.x*.013+position.z*.017;transformed+=kk*vec3(sin(uT*.9+kp)*1.1,sin(uT*1.4+kp*2.)*.8,cos(uT*.7+kp)*1.);"); };
    const b = [], S = (p, c) => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3)); q.computeVertexNormals(); b.push(paint(q, c)); }; S([[0, 0.9, 0.1], [0, 8.2, 0], [0, 0.9, -3.4]], "#fff1dc"); S([[0, 1.0, 0.4], [0, 6.6, 0.15], [0, 1.0, 2.7]], "#ffb48a"); b.push(paint(at(bx(1.3, 0.8, 5.2), 0, 0.3, -0.3), "#8a3b2e"), paint(at(cy(0.05, 0.05, 8, 5), 0, 4.3, 0.2), "#e8d8bc")); const bg = mergeGeometries(b), bm = new THREE.InstancedMesh(bg, std({ side: THREE.DoubleSide, emissive: "#ff9a5a", emissiveIntensity: 0.16 }), BOATS.length); BOATS.forEach(([s, d], i) => { const p = road().point(s, d, {}); bm.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(p.x, 0, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.02, p.h + 1.1 + rnd(i) * 0.8, 0.07)), new THREE.Vector3().setScalar(1.25 + rnd(i + 4) * 0.6))); }); bm.frustumCulled = false; for (const q of b) q.dispose(); return [kt, bm];
}
/** The wash: every cloth of every line in one draw, the wind in the shader. */
function wash() {
    const g = new THREE.PlaneGeometry(1, 1, 6, 4).translate(0, -0.5, 0), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, emissive: "#ff9a5a", emissiveIntensity: 0.22 }), WASH.length * 4), q = new THREE.Quaternion(), c = new THREE.Color(); let n = 0;
    WASH.forEach(([s, d], i) => { let x = -2.8; for (let k = 0; k < 4; k++) { const w = 0.8 + rnd(i * 5 + k) * 0.9, h = 0.9 + rnd(i * 7 + k) * 0.75, p = road().point(s + x + w / 2, d, {}); m.setMatrixAt(n, new THREE.Matrix4().compose(new THREE.Vector3(p.x, 2.35, p.z), q.setFromAxisAngle(UP, p.h + Math.PI / 2), new THREE.Vector3(w, h, 1))); m.setColorAt(n++, c.set(CLOTHS[(i * 3 + k) % 7])); x += w + 0.12; } });
    m.material.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position;{float wk=-position.y,wp=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9;transformed.z+=wk*(.34+sin(uT*3.+wp+position.x*2.)*.22+sin(uT*5.1+wp)*.08);transformed.y+=wk*wk*.10;}"); }; m.frustumCulled = false; return m;
}
/** People at the edge, made only while she's near: somebody folding up chairs, kids with a kite string. */
const FOLK = [{ s: 12500, d: 9.9, kind: "chairs" }, { s: 13112, kind: "kite", y: 0 }, { s: 13620, d: 12.5, kind: "chairs" }, { s: 14252, kind: "kite" }, { s: 16142, kind: "kite" }, { s: 16780, d: 12, kind: "chairs" }, { s: 17182, kind: "kite" }, { s: 17680, d: 11, kind: "chairs" }, { s: 18242, kind: "kite" }, { s: 18512, kind: "kite" }];
const LOOKS = [["npcMan", { Top: "#e9e2d0", Bottom: "#4a6a86" }], ["npcKid", { Top: "#d3412a", Bottom: "#35506b" }], ["npcWoman", { Top: "#5f9ea8", Bottom: "#33475f" }], ["npcKid", { Top: "#f2c14e", Bottom: "#5b4a3f" }]];
function folk(f, i) {
    const g = new THREE.Group(), [k, colors] = LOOKS[f.kind === "kite" ? 1 + (i % 2) * 2 : (i % 4) ? 2 : 0], p = spawnPerson(k, { colors }), d = f.d || shore(f.s) - 3.5, a = road().point(f.s, d, {}); g.position.set(a.x, 0, a.z); g.rotation.y = a.h; g.add(p.obj); rim(p.obj); p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    if (f.kind === "kite") { p.obj.rotation.y = -1.1; return { g, gone: () => freeSkeleton(p.obj), tick: dt => p.update(dt, { point: true, cheer: Math.sin(U.uT.value * 0.5 + i) > 0.86 }) }; }
    const chairs = [], legs = std(); for (let j = 0; j < 4; j++) { const parts = [paint(at(bx(0.56, 0.05, 0.52), 0, 0.36, 0), UMB[(i + j) % 5]), paint(at(bx(0.56, 0.62, 0.05), 0, 0.66, -0.3, -0.32), UMB[(i + j) % 5])]; for (const x of [-0.27, 0.27]) parts.push(paint(at(bx(0.035, 0.78, 0.035), x, 0.34, 0, 0.6), "#f4ecdc"), paint(at(bx(0.035, 0.78, 0.035), x, 0.34, 0, -0.6), "#f4ecdc")); const m = new THREE.Mesh(mergeGeometries(parts), legs); m.position.set(0, 0, 3.4 + j * 1.5); m.rotation.y = -1.57; g.add(m); chairs.push(m); }
    let j = 3, t = 0, z = 3; p.obj.position.z = z; const fold = (m, y) => { m.scale.set(1, 1, 0.16); m.rotation.set(0, 0, 0); m.position.set(0, y, 0.34); };      // (one after the other: she walks out, folds it, carries it back to the pile)
    return { g, tick: dt => { const c = chairs[Math.max(0, j)], to = f.back ? 0.6 : j < 0 ? 0.6 : 2.7 + j * 1.5, dz = to - z; if (t > 0) { t -= dt; if (t <= 0) { if (f.back) { c.removeFromParent(); g.add(c); c.scale.set(1, 1, 0.16); c.rotation.set(-1.45, 0, 0); c.position.set(0.2, 0.08 + (3 - j) * 0.13, -0.5); f.back = false; j--; } else if (j >= 0) { p.obj.add(c); fold(c, 0.42); f.back = true; } } } else if (Math.abs(dz) < 0.06) { if (j >= 0) t = 0.9; } else { z += Math.sign(dz) * Math.min(Math.abs(dz), 1.25 * dt); p.obj.rotation.y = dz > 0 ? 0 : Math.PI; } p.obj.position.z = z; p.update(dt, { walk: t > 0 || Math.abs(dz) < 0.06 ? 0 : 1.25, point: t > 0, wave: j < 0 }); }, gone: () => { f.back = false; freeSkeleton(p.obj); legs.dispose(); for (const m of chairs) m.geometry.dispose(); } };
}

// ── all of it, put up and taken down ──
let C = null;
const plain = () => { const b = Object.assign({}, ctx.world.defaultBiome(), { name: "coast", trees: {}, density: 0, houses: 0, poles: false, coins: 0, ground: "#ffffff" }); return b; };
/** Drops every stretch of road that stands: the next frame builds it again as it's meant to look now. */
function rebuild() { const w = ctx.world; for (const [k, c] of w.chunks) { c.dispose(w.scene); w.chunks.delete(k); } w.pending = null; }
/** Before the day's road is built. */
export function before() {
    if (C) after(); const M = worldMaterials(), w = ctx.world; AZ = null; C = { stuff: std({ side: THREE.DoubleSide }), trees: palms(), folk: new Map(), skip: ["wood", "viaduct"], off: [], was: [M.road.color.clone(), M.road.roughness, M.shoulder.color.clone()] };
    Object.assign(own, { on: true, shore, biome: plain(), water: water() }); w.reserve(11800, 19420, 0, 9, 9999); C.res = w.reserved[w.reserved.length - 1]; for (const k of C.skip) ctx.landmarks.skip.add(k); C.kb = w.keepBehind; w.keepBehind = 160; w.bare = true; if (ctx.town) ctx.town.wait = true;
    M.road.color.set("#fff2ff").multiplyScalar(1.5); M.road.roughness = 0.66; M.shoulder.color.set("#e8c9a0"); rebuild();
}
/** The palms (n of them), their shadows, the sun itself: big, soft, low. */
function palmMesh(n) {
    const pg = palmGeo(), pm = std({ side: THREE.DoubleSide, roughness: 0.8 }); pm.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.uniforms.uSun = U.uSun; sh.vertexShader = "uniform float uT;\nvarying float vLeaf;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position;{float q=length(position.xz-vec2(1.07,0.))*step(4.6,position.y),f=instanceMatrix[3].x*.31+instanceMatrix[3].z*.17;vLeaf=smoothstep(.2,1.4,q);transformed.y+=sin(uT*1.9+f+position.x*1.3)*.055*q;transformed.x+=sin(uT*1.1+f)*.02*position.y*step(1.,position.y);}"); sh.fragmentShader = "varying float vLeaf;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight+=vLeaf*diffuseColor.rgb*vec3(1.1,.62,.16)*.55;\n#include <opaque_fragment>"); };
    return new THREE.InstancedMesh(pg, pm, n);
}
function shadeMesh(n) {
    const qg = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0); qg.index = base.index; qg.setAttribute("position", base.attributes.position); qg.setAttribute("uv", base.attributes.uv); const sh = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); qg.setAttribute("a", sh); qg.instanceCount = 0;
    const m = new THREE.Mesh(qg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: Object.assign({ map: { value: palmShade() } }, U), vertexShader: "attribute vec4 a;uniform vec2 uSun;uniform float uLen;varying vec2 vU;varying float vD;void main(){vU=uv;vec2 d=-uSun,r=vec2(d.y,-d.x);vec2 p=a.xy+d*position.y*uLen*9.2*a.z+r*position.x*7.2*a.z;vec4 m=viewMatrix*vec4(p.x,.045,p.y,1.);vD=-m.z;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform sampler2D map;varying vec2 vU;varying float vD;void main(){float k=texture2D(map,vU).a*(1.-smoothstep(.55,1.05,vU.y)*.35)*(1.-smoothstep(110.,260.,vD));gl_FragColor=vec4(mix(vec3(1.),vec3(.30,.24,.34),k),1.);}" }));
    return { m, sh };
}
function ballMesh() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { k: U.uSoft }, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform float k;void main(){float r=length(v),d=1.-smoothstep(.150,.168,r),h=exp(-r*r*9.)*.42+exp(-r*3.4)*.30;h*=1.-smoothstep(.7,1.,r);float w=clamp(d+h*1.1,0.,1.);gl_FragColor=vec4(mix(mix(vec3(1.05,.62,.36),vec3(3.2,2.7,1.9),smoothstep(.35,1.,d+h)),vec3(1.5,1.12,.62)*d+vec3(1.,.50,.17)*h,k),w*(1.-k));" + OUT + "gl_FragColor.rgb*=mix(w,1.,k);}" }));
    return m;
}
/** Once the car stands there. */
export function begin() {
    const S = ctx.scene, g = C.g = new THREE.Group(); g.name = "smDay"; S.add(g);
    C.N = 64; C.palm = palmMesh(C.N); C.palm.frustumCulled = false; C.palm.count = 0; g.add(C.palm);
    { const q = shadeMesh(C.N); C.shade = q.m; C.sh = q.sh; C.shade.frustumCulled = false; C.shade.renderOrder = 1; g.add(C.shade); }
    C.ball = ballMesh(); C.ball.frustumCulled = false; C.ball.renderOrder = -1; g.add(C.ball);
    C.birds = birds(); g.add(C.birds.m, ...kites(), wash()); rim(ctx.car.obj); U.uRim.value = 3.2; C.lampT = 0; walk(ctx.car.s);
}
/** One of each kind of thing this road is drawn with, before anybody is on it (ahead.js): → [it, its pictures] */
export function* ahead() {
    yield [new THREE.Mesh(new THREE.PlaneGeometry(1, 1), water())]; const g = paint(bx(1, 1, 1), "#ffffff"); { const m = new THREE.Mesh(g, std({ side: THREE.DoubleSide })); m.receiveShadow = true; yield [m]; }
    if (models.journey_beachhouse) { const M = new ChunkMerger(); M.add(models.journey_beachhouse, new THREE.Matrix4(), { Walls: "#FFF6EA", Roof: "#2f86b8" }, { cast: false }); for (const h of M.build().meshes) yield [h]; }
    yield [palmMesh(1)]; { const { m } = shadeMesh(1); m.geometry.instanceCount = 1; yield [m, m.material.uniforms.map.value]; } yield [ballMesh()]; { const { m } = birds(); m.geometry.instanceCount = 1; yield [m]; } for (const k of kites()) yield [k]; yield [wash()];
}
let walked = -1e9;
/** The palms round her (and their shadows). */
function walk(s) { walked = s; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), k = new THREE.Vector3(); let n = 0; for (const t of C.trees) { if (t.s < s - 45 || t.s > s + 560 || n >= C.N) continue; const p = road().point(t.s, t.d, {}); C.palm.setMatrixAt(n, m.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(UP, t.r), k.setScalar(t.h))); C.sh.setXYZW(n, p.x, p.z, t.h, 0); n++; } C.palm.count = n; C.palm.instanceMatrix.needsUpdate = true; C.shade.geometry.instanceCount = n; C.sh.needsUpdate = true; }
export function tick(dt) {
    if (!C || !C.g) return; const s = ctx.car.s; U.uT.value += dt; if (Math.abs(s - walked) > 24) walk(s); C.birds.go(dt, ctx.car);
    FOLK.forEach((f, i) => { const g = f.s - s, h = C.folk.get(f); if (!h && g < 210 && g > -20) { const o = folk(f, i); C.folk.set(f, o); C.g.add(o.g); } else if (h && (g < -40 || g > 260)) { h.g.removeFromParent(); h.gone(); C.folk.delete(f); } else if (h) h.tick(dt); });
}
const _d = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Vector3();
/** Right before the picture is drawn: the sun where this road wants it. `k` = how far along the day is (0…1). Returns how to undo what others read. */
export function light(k, shell) {
    const L = ctx.lights, cam = ctx.camera; cam.updateMatrixWorld(); const az = azimuth(ctx.car.s), el = lerp(SUN.from, SUN.to, k) * RAD, le = Math.max(el, 9 * RAD), off = L.sunOffset.clone(), P = ctx.car.pos, len = off.length();
    U.uSoft.value = ctx.gfx && ctx.gfx.bloom ? 1 : 0; _d.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); if (shell) shell.uSunDir.value.copy(_d); C.ball.position.copy(cam.position).addScaledVector(_d, 820); C.ball.lookAt(cam.position); C.ball.scale.setScalar(820 * 0.42); U.uSun.value.set(Math.sin(az), Math.cos(az)); U.uLen.value = Math.min(5.6, 1 / Math.tan(le)); U.uRimSun.value.copy(_d).transformDirection(cam.matrixWorldInverse); U.uRimUp.value.copy(UP).transformDirection(cam.matrixWorldInverse);
    // the shadow's light, a little higher than the sun one sees (a grazing one lights nothing), on whole texels of its map
    _d.set(Math.sin(az) * Math.cos(le), Math.sin(le), Math.cos(az) * Math.cos(le)); _r.crossVectors(_d, UP).normalize(); _u.crossVectors(_r, _d).normalize(); const C2 = L.sun.shadow.camera, tx = (C2.right - C2.left) / (L.sun.shadow.mapSize.x || 1024), a = P.dot(_r), b = P.dot(_u); _q.copy(P).addScaledVector(_r, Math.round(a / tx) * tx - a).addScaledVector(_u, Math.round(b / tx) * tx - b); L.sun.position.copy(_q).addScaledVector(_d, len); L.sun.target.position.copy(_q); L.sunOffset.copy(_d).multiplyScalar(len);
    if (ctx.scene.fog) { U.uHaze.value.copy(ctx.scene.fog.color); U.uFar.value = ctx.scene.fog.far * (ctx.gfx && ctx.gfx.T && ctx.gfx.T.draw || 1); } return () => L.sunOffset.copy(off);
}
export function after() {
    if (!C) return; const M = worldMaterials(), w = ctx.world, c = C; C = null; M.road.color.copy(c.was[0]); M.road.roughness = c.was[1]; M.shoulder.color.copy(c.was[2]); U.uRim.value = 0; for (const h of c.folk.values()) { h.g.removeFromParent(); h.gone(); }
    if (c.g) { c.g.removeFromParent(); for (const o of c.g.children) { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material) { if (o.material.uniforms && o.material.uniforms.map) o.material.uniforms.map.value.dispose(); o.material.dispose(); } } } const i = w.reserved.indexOf(c.res); if (i >= 0) w.reserved.splice(i, 1); for (const k of c.skip) ctx.landmarks.skip.delete(k); w.keepBehind = c.kb; w.bare = false; if (ctx.town) ctx.town.wait = false; const sea = own.water; Object.assign(own, { on: false, shore: null, biome: null, water: null }); rebuild(); c.stuff.dispose(); if (sea) sea.dispose(); walked = -1e9;
}
/** How far the sun stands from where the car points (radians, + = left): the last shot turns to it. */
export const sunFrom = h => { const a = azimuth(ctx.car.s) - h; return Math.atan2(Math.sin(a), Math.cos(a)); };
/** In the last curve nothing with writing on it stands before the sun. */
function clearView(chunk) { for (const o of chunk.group.children) { if (o.type !== "Group" || !o.children.some(c => c.isMesh && c.geometry.type === "PlaneGeometry")) continue; const n = road().nearest(o.position.x, o.position.z, (chunk.s0 + chunk.s1) / 2, {}); if (n.s < 17900 || n.s > 19300 || Math.abs(n.d) > 24) continue; o.visible = false; chunk.colliders = chunk.colliders.filter(c => c.kind !== "sign" || (c.x - o.position.x) ** 2 + (c.z - o.position.z) ** 2 > 9); } }
/** Somebody wants to know when the gulls go up (the sound of it). */
export const onScare = f => { if (C) C.scare = f; };
on("chunk:build", ({ chunk }) => { if (C && own.on) { try { dress(chunk); clearView(chunk); } catch (e) { console.error("[story] coast", e); } } });
