// features/fivemin/puddle.js — THE STREET IN THE PUDDLE (chapter 2.3, setpieces.md 4): nine in the morning, Avenue J after the rain, and what stands in the water isn't what stands above it.
// The old street (oldstreet.js) is drawn once from her own eyes, upside down, into a small picture; the water shows that picture, with its ripples in it. When she drives through, the same street the right
// way up goes into a second picture, and the sheets of water beside the car show it for as long as the drops fall. Nobody else's picture is touched: two small draws, and nothing at all outside of this scene.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import * as old from "./oldstreet.js";
import * as side from "./otherside.js";
import * as dry from "./drying.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import { ears, fetchHome, hear } from "./ears.js";
import { knit } from "./neighbors.js";
import { hideTagged } from "../town/kit.js";
import { PL, street, streetCoords, streetPoint, toLocal, toWorld } from "../town/plan.js";
import { Homeward } from "./homeward.js";
import { cornerToday } from "./cornertoday.js";
import { ensureModels } from "../../models.js";
import { playHorn } from "../garage/sound.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
/** dir, zero: she comes down it from Ocean Avenue, and x = 0 is where it's `zero` on the plan (so that East 15th crosses at 6, where it did); deep: how far to the right of the middle the water goes at the corner (into the mouth of the side street). */
export const WET = { street: "Avenue J", dir: -1, zero: 11, from: -240, to: 170, wide: 5.55, deep: 17, cell: 0.4, y: 0.1, rings: 8, start: -150, speed: 9, top: 13, corner: 6, ask: 15, self: 25 };      // (ask, self: standing still so long (s), and Mirel says something; and the car goes)
let T = null;
export const need = () => (fetchHome("puddle"), Promise.all([ctx.town.load("midwood"), side.need(), ensureModels(["foot_bus", "van", "sedan", "truck"]).catch(() => { /* then nobody drives by */ })]));
const D = () => ctx.town.debug, plan = x => WET.zero + x * WET.dir;          // (plan: her metres → the town's, along the same street)

// ── where the water lies ──
const hash = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
/** The first one: small, right before her, on the side where the houses are near. One sees at once: a puddle, and in it a house that isn't the one above it. (x, z: its middle; a, b: half as long, half as wide) */
const FIRST = { x: -133, z: 3.0, a: 7.2, b: 2.3 };
const first = (x, z) => { const u = (x - FIRST.x) / FIRST.a, v = (z - FIRST.z) / FIRST.b, r = Math.hypot(u, v); return cl(0.86 - 0.36 * r * r + 0.10 * (noise(x * 0.5 + 7, z * 0.7) - 0.5), 0, 0.86) * (r < 1.6 ? 1 : 0); };
/** The one at the corner: the whole mouth of the side street stands under water (the drain is stopped up), and as far out as the middle of the avenue. */
const corner = (x, z) => { const u = (x - WET.corner + 3) / 15, v = (z - 7) / 8.6, r = Math.hypot(u, v); return r < 1.5 ? cl(0.98 - 0.48 * r * r + 0.12 * (noise(x * 0.4 + 2, z * 0.5) - 0.5), 0, 0.95) : 0; };
/** How deep, 0…1 (over a half it's water): behind the first one a few with the street between them, then one long puddle with islands, its edges as water leaves them. */
function lay() {
    const w = Math.round((WET.to - WET.from) / WET.cell), h = Math.round((WET.wide + WET.deep) / WET.cell), a = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = WET.from + i * WET.cell, z = -WET.wide + j * WET.cell; if (z > WET.wide && Math.abs(x - WET.corner) > 5.6) continue; a[j * w + i] = 255 * cl(Math.max(first(x, z), corner(x, z), 0.68 - 0.27 * (1 - ease(cl((x + 133) / 46))) + 0.60 * (noise(x * 0.06 + 3, z * 0.12 + 9) - 0.5) + 0.16 * (noise(x * 0.25, z * 0.4 + 40) - 0.5) + 0.05 * (noise(x * 0.9, z * 0.9) - 0.5) + 0.05 * Math.min(1, Math.abs(z) / WET.wide) - 0.6 * cl((z - WET.wide) / 3) + 0.22 * ease(cl((x + 88) / 12)) * (1 - ease(cl((x - 72) / 14))))); }
    const t = new THREE.DataTexture(a, w, h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { a, w, h, t, at(x, z) { const i = Math.round((x - WET.from) / WET.cell), j = Math.round((z + WET.wide) / WET.cell); return i < 0 || j < 0 || i >= w || j >= h ? 0 : a[j * w + i] / 255; } };
}

// ── the water ──
/** The little picture, softly: on a phone's low setting it's small, and its edges mustn't show it. */
const SOFT = "uniform vec4 soft;vec4 look(vec2 s){return soft.x>0.?(texture2D(pic,s+soft.xy)+texture2D(pic,s-soft.xy)+texture2D(pic,s+soft.zw)+texture2D(pic,s-soft.zw))*.25:texture2D(pic,s);}\n";
/** B: another piece of ground than the street (from, to, z0, z1). */
export function water(M, B = { from: WET.from, to: WET.to, z0: -WET.wide, z1: WET.deep }) {
    const u = { pic: { value: null }, mask: { value: M.t }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, box: { value: new THREE.Vector4(B.from, B.z0, B.to - B.from, B.z1 - B.z0) }, eye: { value: new THREE.Vector3() }, ring: { value: Array.from({ length: WET.rings }, () => new THREE.Vector4(0, 0, -99, 0)) }, k: { value: 1 }, flood: { value: 0 }, stir: { value: 0 }, calm: { value: 0 }, soft: { value: new THREE.Vector4() }, car: { value: new THREE.Vector4(0, 0, 0, 1) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D pic,mask;uniform float t,k,flood,stir,calm;uniform vec2 res;uniform vec4 box,ring[${WET.rings}],car;uniform vec3 eye;varying vec3 p;\n` + SOFT + old.SKY + old.NOISE + old.CLOUDS + `
void main(){
  vec2 q=p.xz;float m=texture2D(mask,(q-box.xy)/box.zw).r;m=mix(m*k,1.,flood*(1.-smoothstep(0.,9.,abs(q.x-car.x)-flood*70.)));
  vec3 v=p-eye;float d=length(v);v/=d;float grain=n2(q*7.)*.5+n2(q*23.)*.5;
  float wet=smoothstep(.33,.46,m+.05*(grain-.5)),w=smoothstep(.487,.513,m);
  // ripples: a breath of wind, and the rings that run out from her wheels
  float crest=0.;vec2 g=vec2(n2(q*1.7+vec2(t*.5,t*.2))-n2(q*1.7+vec2(.35-t*.3,t*.4)),n2(q*1.5+vec2(9.,t*.45))-n2(q*1.5+vec2(9.3,.3-t*.35)))*.16*(1.-.86*calm);
  for(int i=0;i<${WET.rings};i++){vec4 r=ring[i];float a=t-r.z;if(a>0.&&a<2.){vec2 e=q-r.xy;float l=length(e)+.001,f=l-a*2.6;float h=exp(-f*f*2.2)*r.w*(1.-a*.5);g+=e/l*sin(f*7.)*h*.95;crest+=max(0.,sin(f*7.+1.2))*h;}}
  vec2 s=gl_FragCoord.xy/res+g*vec2(.011,.026)*min(1.,9./d+.12);
  g*=1.+stir*3.;s+=g*vec2(.011,.026)*stir*2.;vec4 c=look(s);vec3 below=mix(clouds(normalize(v+vec3(g.x,0.,g.y)*.06),oldSky(-v.y+g.y*.08),t),(c.rgb/max(c.a,.01))*(c.rgb/max(c.a,.01)),c.a);
  float graze=pow(1.-abs(v.y),3.);vec3 bed=vec3(.055,.060,.070)*(.8+.4*grain);
  // her own car stands in it too: a dark, soft shape right under it
  vec2 e=q-car.xy;e=vec2(e.x*car.w-e.y*car.z,e.x*car.z+e.y*car.w);float under=1.-smoothstep(.55,1.25,length(e/vec2(1.25,2.5)));
  vec3 col=mix(bed*(1.-calm)+below*(.55+.42*calm),below*(.90+.07*calm),graze);col*=1.-.75*under;col+=crest*vec3(.16,.18,.20);
  // its edge: the wet asphalt round it is nearly black, the water swells a little there, dark first and then a thin light line
  float px=max(fwidth(m),1e-4),u=(m-.5)/px,in_=smoothstep(-.7,.7,u);col*=1.-.42*(1.-smoothstep(.5,.59,m))*in_;float rim=exp(-(u-1.5)*(u-1.5)*.7)*(1.-smoothstep(.02,.09,px));col=mix(col,vec3(.93,.95,.96),rim*.6*(1.-flood));col+=max(0.,g.x+g.y)*vec3(.35,.33,.28)*.35;
  float a=max(w,wet*.60);col=mix(vec3(.030,.036,.048),col,w/max(a,.001)*1.);
  gl_FragColor=vec4(col,a*smoothstep(0.,.02,m));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const geo = new THREE.PlaneGeometry(B.to - B.from, B.z1 - B.z0, 24, 1).rotateX(-Math.PI / 2).translate((B.from + B.to) / 2, WET.y, (B.z0 + B.z1) / 2), mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 3; mesh.name = "smWater"; mesh.frustumCulled = false; return { mesh, u };
}

// ── the splash: a sheet of water on each side, thrown up column by column behind the front wheels ──
function sheets({ COLS = 72, ROWS = 7, LIFE = 2.1, G = 6.4, whole = 1, street = 0 } = {}) {          // (street: the old street stands in it, for the one high splash; what the wheels throw is water and nothing else)
    const n = COLS * ROWS, g = new THREE.BufferGeometry(), A = { from: 3, way: 4, s: 2 }, at = {}; for (const k in A) { at[k] = new THREE.BufferAttribute(new Float32Array(n * 2 * A[k]), A[k]); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    const ix = []; for (let q = 0; q < 2; q++) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS - 1; r++) { const a = q * n + c * ROWS + r, b = q * n + (c + 1) % COLS * ROWS + r; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(ix);
    for (let q = 0; q < 2; q++) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) at.s.setXY(q * n + c * ROWS + r, r / (ROWS - 1), 0); at.way.array.fill(0); for (let i = 0; i < n * 2; i++) at.way.setW(i, -99);
    const u = { pic: { value: null }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, soft: { value: new THREE.Vector4() } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        // way: which way out (x, z), how hard, when. s: how far up the sheet, and along it
        vertexShader: `uniform float t;attribute vec3 from;attribute vec4 way;attribute vec2 s;varying vec2 q;varying float age;varying float hard;varying float dist;void main(){age=t-way.w;hard=way.z;float a=min(age,${LIFE.toFixed(1)}),up=hard*(.10+.90*s.x)*1.12,out_=hard*(.12+.50*s.x);vec3 p=from+vec3(way.x*out_*a,max(0.,up*a-${(G / 2).toFixed(2)}*a*a),way.y*out_*a);q=vec2(s.y,s.x*hard*.55);if(age>${LIFE.toFixed(1)}||hard<.05)p=vec3(0.,-50.,0.);vec4 mv=modelViewMatrix*vec4(p,1.);dist=-mv.z;gl_Position=projectionMatrix*mv;}`,
        fragmentShader: "uniform sampler2D pic;uniform vec2 res;varying float dist;varying vec2 q;varying float age;varying float hard;\n" + SOFT + old.NOISE + `void main(){
  if(hard<.05||age<0.)discard;float o=age/${LIFE.toFixed(1)};
  // whole at first, then holes, then drops
  vec2 e=q*vec2(1.5,1.7)-vec2(0.,age*.8);float n=n2(e)*.45+n2(e*2.6+3.)*.33+n2(e*6.5+7.)*.22,cut=mix(.02,.80,pow(o,${whole.toFixed(1)}))+.22*smoothstep(.75,1.,q.y/(hard*.55)),a=smoothstep(cut,cut+.035,n);if(a<.02)discard;
  ${street ? `vec2 b=vec2(n2(e*2.6+3.1)-n2(e*2.6+2.9),n2(e*2.6+vec2(3.,3.1))-n2(e*2.6+vec2(3.,2.9)));vec2 s=gl_FragCoord.xy/res;vec4 c=look(s+b*.017);float there=smoothstep(.2,.8,c.a);vec3 k=mix(vec3(.86,.90,.92),(c.rgb/max(c.a,.01))*(c.rgb/max(c.a,.01))*1.3,there);` : `float there=0.,rib=n2(vec2(e.x*5.,e.y*.8+4.));vec3 k=mix(vec3(.66,.75,.82),vec3(.93,.96,.98),smoothstep(.35,.75,rib));`}
  float edge=1.-smoothstep(cut+.01,cut+.07,n);k=mix(k,vec3(.96,.98,1.),edge*.55);gl_FragColor=vec4(k,a*mix(${street ? "mix(.18,.95,there)" : ".16+.26*smoothstep(.35,.75,rib)"},.66,edge)*(1.-.4*o*o)*smoothstep(2.6,5.2,dist));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.name = "smSplash"; mesh.visible = false; const head = [0, 0], run = [0, 0], open = [false, false];
    /** One more column on side q (0 left, 1 right); hard = 0 ends the sheet. */
    const col = (q, x, z, wx, wz, hard, t) => { const c = head[q]; head[q] = (c + 1) % COLS; for (const [cc, h2] of [[c, hard], [(c + 1) % COLS, 0]]) for (let r = 0; r < ROWS; r++) { const i = q * n + cc * ROWS + r; at.from.setXYZ(i, x, WET.y, z); at.way.setXYZW(i, wx, wz, h2, t); at.s.setY(i, run[q]); } for (const k in at) at[k].needsUpdate = true; };
    return { mesh, u, last: -99,
        throw_(q, x, z, wx, wz, hard, t, step) { run[q] += step; if (!open[q]) { col(q, x, z, wx, wz, 0.06, t); open[q] = true; } col(q, x, z, wx, wz, hard, t); this.last = t; }, end(q, t) { if (open[q]) { open[q] = false; col(q, 0, 0, 0, 0, 0, -99); } }, tick(t) { u.t.value = t; mesh.visible = t - this.last < LIFE && t >= this.last - 1; } };
}

// ── the old street, as far as the water goes ──
const ROWS_ = [
    { side: 1, at: -240, shops: [["LUNCH", 11], ["RADIOS", 10], ["KEYS", 9], ["TOYS", 11], ["ICE", 10], ["BUTTONS", 10], ["TAILOR", 9]] }, { side: -1, at: -240, shops: [["TAILOR", 10], ["FRUIT", 11], ["BUTTONS", 10], ["RADIOS", 10], ["LUNCH", 11], ["TOYS", 10], ["KEYS", 9]] },
    { side: 1, at: -151, shops: [["KEYS", 9], ["LUNCH", 11], ["TAILOR", 10], ["LAUNDRY", 12], ["RADIOS", 9], ["CANDY", 9]] }, { side: -1, at: -151, shops: [["TOYS", 10], ["ICE", 9], ["HATS", 12], ["FRUIT", 11], ["SHOES", 10], ["BUTTONS", 8]] },
    { side: 1, at: -68, shops: [["SHOES", 10], ["FRUIT", 11], ["BAKERY", 12], ["TAILOR", 10], ["TOYS", 11], ["KEYS", 9]] }, { side: -1, at: -68, shops: [["CANDY", 10], ["LUNCH", 11], ["LAUNDRY", 12], ["HATS", 10], ["RADIOS", 10], ["ICE", 10]] },
    { side: 1, at: 16, shops: [["LUNCH", 11], ["ICE", 10], ["CANDY", 10], ["BUTTONS", 10], ["FRUIT", 11], ["KEYS", 9]] }, { side: -1, at: 16, paint: "FISH", shops: [["FISH", 12], ["TOYS", 11], ["TAILOR", 10], ["FRUIT", 11], ["HATS", 10], ["RADIOS", 10]] },
];
const POLES = Array.from({ length: 13 }, (_, i) => -239 + i * 28), CARS = [[-196, 1, "#5c9aa3", 1], [-126, -1, "#e4b64b", -1], [-118, 1, "#c94f46", 1], [-92, -1, "#7fae7a", -1], [-60, -1, "#f0dcb4", -1], [32, 1, "#d77f3b", 1], [58, -1, "#9b5a86", -1]];

const LINES = Array.from({ length: 24 }, (_, i) => [-232 + i * 17 + (i * 7) % 5, 7.6 + (i * 3) % 4 * 0.45, i % 3 === 1 ? 1 : 0]);

/** How sharp the two pictures are: of the screen's own pixels. */
const FINE = { low: 0.52, medium: 0.5, high: 0.62 };
const q_ = () => FINE[ctx.gfx && ctx.gfx.tier] || 0.5;
const tall = () => ctx.camera.aspect < 1;
/** at: "" from the start · "old" already over there · "dry" the sun is about to come out (each a beat of its own: whoever comes back tomorrow goes on there). */
export function make(W, from = "") {
    const A = ctx.atmos.debug; A.time("morning"); A.weather("clear", 1); A.settle(); W.night = false; const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
    const S = D().S, town = S.T, st = street(WET.street); D().place(WET.street, plan(WET.start), 1.75 * WET.dir, WET.speed, WET.dir); if (ctx.cam) ctx.cam.snap(); if (ctx.traffic) { ctx.traffic.config.enabled = false; ctx.traffic.clear(); } town.coinMesh.visible = false; for (const c of town.coins) c.taken = true;
    const M = lay(), w = water(M), sh = sheets(), wave = sheets({ COLS: 40, ROWS: 9, LIFE: 3.4, G: 3.6, whole: 2.2, street: 1 }), here = new THREE.Group(), o = old.build(ROWS_, { poles: POLES, cars: CARS, wire: [WET.from, WET.to], ladder: "HATS", lines: LINES, gaps: [-160, -80, WET.corner], lane: { at: WET.corner, red: side.LANE.red } }); here.name = "smPuddle"; here.matrixAutoUpdate = false; here.add(w.mesh, sh.mesh, wave.mesh); ctx.scene.add(here); wave.mesh.name = "smWave";
    const under = new THREE.Scene(); under.matrixWorldAutoUpdate = true; const frame = new THREE.Group(); frame.add(o.root); under.add(frame);
    const low = ctx.gfx && ctx.gfx.tier === "low", rt = () => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true, stencilBuffer: false, samples: low ? 0 : 4 });
    T = { W, S, town, M, w, sh, wave, here, o, under, frame, low, rt: [rt(), rt()], t: 0, ring: 0, ringT: 0, lulu: P.driver(), col: 0, cost: { draws: 0, tris: 0, second: 0 }, size: new THREE.Vector2(), ears: ears("puddle"), w_: { x: 0, z: 0, fx: 1, fz: 0, a: 0 }, P0: { x: 0, z: 0 }, u: { x: 1, z: 0 }, k: 1, idle: 0, self: false, still: 0, tram: null, sunny: 0, home2: new Homeward(WET.street, plan(60)), ahead: new Homeward(WET.street, plan(WET.to - 8)), dry: null, bus: null,
        rows: ROWS_.filter(r => r.side > 0).map(r => [r.at, r.at + r.shops.reduce((q, [, n]) => q + n, 0)]), at, along, lane, narrow: () => (tall() ? -1.5 : 0),
        wide(v) { o.wide.set(v, v > 0 ? 0.5 : tall() ? 0.9 : 0.35); this.wv = v; } };
    frameOn(st, WET.dir, null, WET.zero); at(); T.wide(T.narrow()); T.gone = [...kerb(town, st, WET.dir, WET.zero, WET.from, WET.to), ...kerb(town, street(side.LANE.street), side.LANE.dir, side.LANE.zero, -9, 82)]; if (ctx.foot) ctx.foot.stay = true;
    T.fr = cornerToday(town, { ave: WET, lane: side.LANE, at: street(side.LANE.street).c }); T.fr.oneWay(T.fr.door.along + 4.4); town.root.add(T.fr.g);
    side.make(T); if (from === "old") side.enter(); if (from === "dry") { side.none(); lane({ x: dry.WAY.at, z: 1.7, fx: 1, fz: 0 }); side.turnInto(); dry.begin(T); } return { T, tick, controls, dispose, ready: side.ready };
}
/** It's early: only a car here and there at the edge of today's street. The rest of the kerb is empty on this side of the holidays of the street cleaner. (Merged into the town's meshes: folded away here, and put back when she leaves.) */
function kerb(town, st, dir, zero, from, to) { const out = [], stay = [], o = streetPoint(st, zero, 0, {}), u = { x: st.ux * dir, z: st.uz * dir }, main = st.name === WET.street; for (const pc of town.pcars || []) { const a = pc.x - o.x, b = pc.z - o.z, x = a * u.x + b * u.z, z = -a * u.z + b * u.x; if (Math.abs(z) > 7 || x < from || x > to) continue; if (pc.gone || pc.live) continue; if (main && Math.abs(z) > 3.7 && (x < -60 || x > 30) && !stay.some(q => Math.abs(q[0] - x) < (q[1] * z > 0 ? 34 : 13))) { stay.push([x, z]); continue; } pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; out.push(pc); } return out; }

// ── the street the water lies on ── (its own metres: x the way she drives, z to the right; whichever street that is)
/** Along st, the way dir (±1); x: which metre of the old street she's at now (null: counted from `zero`, in the street's own metres). */
function frameOn(st, dir, x, zero = 0) {
    const u = T.u = { x: st.ux * dir, z: st.uz * dir }; let o = streetPoint(st, zero, 0, {}); if (x != null) { const p = toLocal(ctx.car.pos.x, ctx.car.pos.z, {}), l = (p.x - o.x) * u.x + (p.z - o.z) * u.z; o = { x: o.x + u.x * (l - x), z: o.z + u.z * (l - x) }; } T.P0 = { x: o.x, z: o.z }; T.st = st;
    T.town.root.updateWorldMatrix(true, false); T.here.matrix.makeRotationY(Math.atan2(-u.z, u.x)).setPosition(o.x, 0, o.z).premultiply(T.town.root.matrixWorld); T.here.matrixWorldNeedsUpdate = true; T.here.updateMatrixWorld(true);
}
/** She's where, along and across it, and looking which way (a: 0 = straight along). */
function at() { const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), u = T.u, a = p.x - T.P0.x, b = p.z - T.P0.z, i = n.x - p.x, j = n.z - p.z, o = T.w_; o.x = a * u.x + b * u.z; o.z = -a * u.z + b * u.x; o.fx = i * u.x + j * u.z; o.fz = -i * u.z + j * u.x; o.a = Math.atan2(o.fz, o.fx); return o; }
export const where = (out = {}) => Object.assign(out, T ? at() : { x: 0, z: 0 });
/** Set down somewhere else, as she is (same place across the street, same turn, same speed), and the picture with her: nobody sees it. */
function carry(st, dir, zero, w) {
    const c = ctx.car, was = { x: c.pos.x, z: c.pos.z, h: c.h }, v = c.speed; frameOn(st, dir, null, zero); const u = T.u, l = { x: T.P0.x + u.x * w.x - u.z * w.z, z: T.P0.z + u.z * w.x + u.x * w.z }, p = toWorld(l.x, l.z, {}), f = toWorld(l.x + u.x * w.fx - u.z * w.fz, l.z + u.z * w.fx + u.x * w.fz, {}), h = Math.atan2(f.x - p.x, f.z - p.z);
    c.place(p.x, p.z, h); c.vx = Math.sin(h) * v; c.vz = Math.cos(h) * v; c.vF = v; c.obj.updateMatrixWorld(true); if (ctx.cam) ctx.cam.carry(was.x, was.z, p.x, p.z, h - was.h); at();
}
const along = x => carry(street(WET.street), WET.dir, WET.zero, { ...at(), x });
/** In the side street's own metres from here on (x down it, z to the right). */
const lane = w => carry(street(side.LANE.street), side.LANE.dir, side.LANE.zero, w);
/** She turned off: the water runs out here and is there again on the street she's in now, with the old one still in it. */
function follow(dt) {
    const w = T.w_, on = Math.abs(w.z) < 7.5 && w.fx > -0.3; T.offT = on ? 0 : (T.offT || 0) + dt; const want = T.dry ? T.dry.k : T.offT > 0.5 ? 0 : 1; T.k += cl(want - T.k, -dt * (T.dry ? 9 : 1.8), dt * 0.7); if (T.dry || on || T.k > 0.02 || T.offT < 0.6) return;
    const p = toLocal(ctx.car.pos.x, ctx.car.pos.z, {}), n = toLocal(ctx.car.pos.x + Math.sin(ctx.car.h), ctx.car.pos.z + Math.cos(ctx.car.h), {}), c = {}; for (const st of PL.STREETS) { streetCoords(st, p.x, p.z, c); const f = (n.x - p.x) * st.ux + (n.z - p.z) * st.uz; if (Math.abs(c.d) < 6 && Math.abs(f) > 0.85 && c.along > st.a0 && c.along < st.a1) { frameOn(st, Math.sign(f), Math.min(w.x, 20)); at(); T.offT = 0; return; } }
}
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
function tick(dt) {
    T.t += dt; const c = ctx.car, v = c.speed, t = T.t, W_ = at(), { fx, fz } = W_, O = side.now(), today = O.side === "today"; if (today) follow(dt); T.w.u.t.value = t; T.w.u.k.value = T.k; T.w.u.car.value.set(W_.x, W_.z, fx, fz); if (tall() !== T.tall) { T.tall = tall(); if (today) T.wide(T.narrow()); else side.turned(); }
    // the wheels: which of them are in the water, and what they throw
    const hard = cl((v - 2.2) / 9) * 7.2, step = v * dt; T.col += step; const go = T.col > 0.34, wetNow = today && T.k > 0.6 && !O.go; if (go) T.col = 0;
    for (const q of [0, 1]) { const s = q ? 1 : -1, x = W_.x + fx * 1.25 - fz * s * 0.95, z = W_.z + fz * 1.25 + fx * s * 0.95, deep = wetNow ? cl((T.M.at(x, z) * T.k - 0.47) / 0.12) : 0; if (deep <= 0 || hard < 0.4) { T.sh.end(q); T["in" + q] = 0; continue; } if (!go) continue; if (!T["in" + q]) { if (t - (T.splT || -9) > 0.3) { T.splT = t; hear("puddle.splash", cl(v / 12), s * 0.5); } T["in" + q] = 1; } const j = 0.82 + 0.36 * hash(Math.floor(t * 9), q); T.sh.throw_(q, x, z, -fz * s + fx * 0.25, fx * s + fz * 0.25, hard * (0.45 + 0.55 * deep) * j, t, 0.34); }
    const see = T.low ? 70 : 105, ox = side.old62().x; if (today) for (const b of T.o.bits) b.visible = Math.abs(b.userData.mid - ox) < see; T.sh.tick(t); T.wave.tick(t); T.ringT += dt; if (T.ringT > 0.16 && v > 0.8 && T.M.at(W_.x, W_.z) > 0.48) { T.ringT = 0; const s = T.ring % 2 ? 1 : -1; ringAt(W_.x - fx * 1.2 - fz * s * 0.8, W_.z - fz * 1.2 + fx * s * 0.8, cl(v / 9, 0.2, 1)); }
    // the one high, slow splash: there's a whole piece of the street standing in it
    if (!T.waved && today && !T.dry && W_.x > -96 && v > 4) { T.waved = 1; hear("puddle.high", 0.4); for (let i = 0; i < 30; i++) { const k = i / 29, e = Math.sin(Math.PI * (0.14 + 0.72 * k)); T.wave.throw_(1, W_.x + 6 + k * 3, W_.z + 0.5 + k * (T.tall ? 3.4 : 6.5), 0.62, 0.1, 7.4 * (0.35 + 0.65 * e) * (0.92 + 0.16 * hash(i, 5)), t + k * 0.35, 0.3); } T.wave.last = t + 0.35; T.wave.end(1, t + 0.36); }
    if (!T.dry && ctx.traffic && ctx.traffic.cars.length > (T.bus ? 1 : 0) + (T.corner && T.corner.c ? 1 : 0)) for (const q of [...ctx.traffic.cars]) if (q !== T.bus && !(T.corner && T.corner.c === q)) ctx.traffic.remove(q);
    trams(dt); bus(dt); truck(dt); idle(dt); side.tick(dt); T.w.u.flood.value = O.go && O.go.way === "in" ? ease(cl(O.go.t / 0.3)) : O.side === "between" ? 1 : lerp(T.w.u.flood.value, 0, 1 - Math.exp(-dt * 3)); T.w.u.stir.value = O.stir; T.w.mesh.visible = O.side !== "old" && T.k > 0.01; if (T.dry) dry.tick(dt); T.ears.update({ t, k: cl(v / 13), wet: O.go ? 0.6 : today ? (T.in0 ? 0.5 : 0) + (T.in1 ? 0.5 : 0) : T.M.at(W_.x - O.off, W_.z) > 0.6 ? 0.45 : 0 }); if (T.W.mirel && !T.W.mirel.knitted) knit(T.W.mirel);
    T.lulu.steer = c.steerVal || 0; T.lulu.look(null); T.lulu.update(dt, { sit: true, talk: T.W.says === "lulu", wind: v * 0.4 });
}
const ringAt = (x, z, k) => T.w.u.ring.value[T.ring++ % WET.rings].set(x, z, T.t, k);
/** Nobody touches anything: Mirel hums a while, asks what they're waiting for, and then the car goes by itself. */
function idle(dt) {
    if (!T.self && !T.dry && !(T.w_.x > SLOW.stand - 3 && !T.fished)) { T.still = ctx.car.speed < 1.2 ? T.still + dt : 0; T.hushT = talk.idle() ? (T.hushT || 0) + dt : 0; if (T.still > WET.ask && !T.asked && T.hushT > 1.5) { T.asked = 1; talk.say("onlywater"); } if (T.asked && T.still > WET.self && T.hushT > 0.5) T.self = true; }
}
/** The trolley. In the water it comes from behind and goes through under her; over there it's the one she stays behind, and it stands at its stop past the corner. */
function trams(dt) {
    const m = T.o.movers.TROLLEY, O = side.now(), old_ = O.side === "old", see = !!T.tram && !old_ && !O.go; T.down = lerp(T.down || 0, see && T.tram.x > T.w_.x - 13 && T.tram.x < T.w_.x + 34 ? 1 : 0, 1 - Math.exp(-dt * 1.6)); if (see || T.fish) for (const q of T.town.trains || []) q.obj.visible = false;      // (nothing goes by up there while one is to look down)
    const x = old_ ? side.old62().x : T.w_.x; if (old_ && !T.tram2) { T.tram2 = 1; T.tram = { x: x + 34, v: 6, over: 1 }; } const R = T.tram; if (!R || T.dry) { m.visible = false; return; }
    if (R.over) { const stop = side.SIDE.stop - R.x, want = Math.min(x < side.SIDE.meet + 4 && R.x - x > 40 ? 2.6 : R.x - x > 44 ? 4 : 7.5, Math.sqrt(Math.max(0, stop) * 2.4)); R.v = lerp(R.v, want, 1 - Math.exp(-dt * 2)); R.x += R.v * dt; m.visible = true; m.position.set(R.x, 0, 2.0); m.rotation.y = 0; if (!R.rang && stop < 14) { R.rang = 1; hear("puddle.tram", 0.3); } return; }
    if (O.go) { T.tram = null; m.visible = false; return; } R.x += (ctx.car.speed + 6.5) * dt; m.visible = true; m.position.set(R.x, 0, -0.35); m.rotation.y = 0; const d = R.x - x; if (!R.rang && d > -24) { R.rang = 1; hear("puddle.trolley", -0.5); } if (d > 105) { T.tram = null; m.visible = false; } if (d > 14 && !T.tramGone) T.tramGone = T.t;
    if (Math.abs(d) < 9 && Math.random() < dt * 9) ringAt(R.x + (Math.random() - 0.5) * 9, 0.35 + (Math.random() - 0.5) * 2, 0.5);
}
/** The bridge of the Q is at −34, twelve metres of shade before the corner. */
const SLOW = { from: -62, v: 3.4, stand: -8 };
function controls(ctl, dt) {
    if (!T) return; const O = side.now(); if (O.go || O.side !== "today") return side.controls(ctl, dt); if (T.dry) return dry.controls(ctl, dt);
    if (ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1) { if (T.self) T.home2.off(); T.self = false; } if (T.self) { if (T.home2.there) { T.home2 = new Homeward(WET.street, plan(T.w_.x > 50 ? -140 : 160)); } T.home2.drive(ctl, dt, 7.5); }
    const x = T.w_.x, top = T.tram || T.tramGone ? 2.3 : T.fished ? 5.5 : x > SLOW.from && !T.fished ? Math.min(SLOW.v, Math.sqrt(Math.max(0, SLOW.stand - x) * 2.2)) : T.wave.mesh.visible ? 7.5 : WET.top;      // (under the railway bridge at a walk: coming out of its shade one sees the corner. And from the bell on slowly: something goes by under her, and it wants to be seen)
    if (!T.fished && x > SLOW.stand - 0.35) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); return; }      // (she stands at the corner until they've seen it)
    if (ctx.car.speed > top) { ctl.throttle = 0; if (ctx.car.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.35); } ctl.boost = false; if (T.corner && T.corner.back) { const w = T.w_; ctl.steer = cl(((1.4 - w.z) * 0.14 - w.a) * 2.4, -1, 1); ctl.fine = false; ctl.analog = true; if (ctx.car.speed > 3) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, 0.3); } return; } if (!T.self) T.ahead.steer(ctl, dt);
}

// ── the two pictures ──
const _c3 = new THREE.Vector3(), UP_ = new THREE.Vector3(0, 1, 0), COOL = new THREE.Color("#9fc2ea"), _q = new THREE.Quaternion(), RIGHT = new THREE.Vector3(1, 0, 0);
/** The camera is only ever leant on, never moved for good: a picture drawn twice from the same frame (a pause, a photo) must not lean twice. */
const SHOT = { at: [-15, 5.5, -3.1], to: [17, 0.5, 12.3], wide: 28, tall: 50 };          // (her metres; to: between the two words; wide, tall: degrees from top to bottom, for the two ways of holding it)
const LEFT = { fov: 0, p: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), p0: new THREE.Vector3(), q0: new THREE.Quaternion() };
const upright = cam => { if (cam.position.equals(LEFT.p) && cam.quaternion.equals(LEFT.q)) { cam.position.copy(LEFT.p0); cam.quaternion.copy(LEFT.q0); if (cam.fov !== LEFT.fov) { cam.fov = LEFT.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); return true; } return false; };
hook("tick", () => { if (T && ctx.camera) upright(ctx.camera); }, 1050);
hook("prerender", (dt, cam) => { if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; if (!upright(cam)) { LEFT.p0.copy(cam.position); LEFT.q0.copy(cam.quaternion); LEFT.fov = cam.fov; } }, 9000);
hook("prerender", (dt, cam) => { if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; LEFT.p.copy(cam.position); LEFT.q.copy(cam.quaternion); }, -300);
/** She looks down into it: the picture stands a little higher here, and leans over. */
hook("prerender", (dt, cam) => { if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; const up = cam.aspect < 1, k = 1 - T.sunny, O = side.now(), low = up && O ? 1 - (O.lift || 0) : 1; cam.position.y -= (up ? 0.75 : 0.5) * k; cam.quaternion.multiply(_q.setFromAxisAngle(RIGHT, (up ? -0.075 : -0.05) * k * low)); if (O && O.side === "today" && !O.go && !T.dry) {      // (from the bridge on a little toward the corner: upright it wouldn't be in the picture; and then down to where it stands in the water)
        const w = T.w_; T.see = lerp(T.see || 0, w.x > -36 && !T.fished && w.x < 2 ? 1 : 0, 1 - Math.exp(-dt * 1.5)); if (T.see > 0.004) { _v.set(20, 3.2, 12).applyMatrix4(T.here.matrixWorld); _m.lookAt(_c3.setFromMatrixPosition(cam.matrixWorld), _v, UP_); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), T.see * (up ? 0.62 : 0.3)); cam.updateMatrixWorld(); } }
    // (the wrong turn: one sees who is in the way)
    { const c = T.corner; T.tk = lerp(T.tk || 0, c && c.back && c.z < 40 ? 1 : 0, 1 - Math.exp(-dt * 3)); if (T.tk > 0.004) { _v.set(WET.corner, 1.5, c ? c.z : 20).applyMatrix4(T.here.matrixWorld); _m.lookAt(_c3.setFromMatrixPosition(cam.matrixWorld), _v, UP_); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), ease(T.tk) * (up ? 0.85 : 0.55)); cam.updateMatrixWorld(); } }
    // the water under that corner: PHONES at the top of the picture, FISH and the fish right below it, upside down, and the two of them at the bottom
    { const on = T.fish && !T.fished; T.near_ = cl((T.near_ || 0) + (on ? dt / 1.3 : -dt / 0.9)); T.w.u.calm.value = ease(T.near_); if (T.near_ > 0) { const e = ease(T.near_), M_ = T.here.matrixWorld; _v.set(SHOT.at[0], SHOT.at[1], up ? -1.9 : SHOT.at[2]).applyMatrix4(M_); cam.position.lerp(_v, e); _v.set(SHOT.to[0], up ? SHOT.to[1] - 3.8 : SHOT.to[1], SHOT.to[2]).applyMatrix4(M_); _m.lookAt(_c3.set(SHOT.at[0], SHOT.at[1], up ? -1.9 : SHOT.at[2]).applyMatrix4(M_), _v, UP_); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), e); cam.fov = lerp(cam.fov, up ? SHOT.tall : SHOT.wide, e); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); } }
    if (T.down > 0.002) { cam.position.y += T.down * (up ? 1.7 : 1.2); cam.quaternion.multiply(_q.setFromAxisAngle(RIGHT, T.down * (up ? -0.15 : -0.13))); } cam.updateMatrixWorld(); const L = ctx.lights; if (L) { L.sun.intensity *= 1 - 0.5 * k; L.hemi.intensity *= 1 + 0.1 * k; L.hemi.color.lerp(COOL, 0.55 * k); L.sun.color.lerp(COOL, 0.35 * k); } }, 50);
function picture(cam, i) {
    const r = ctx.renderer, was = r.getRenderTarget(), sa = r.shadowMap.autoUpdate, a = r.getClearAlpha(), au = r.info.autoReset; r.getClearColor(_c); { const O = side.now(), rolled = O.side === "between"; T.frame.rotation.x = i ? 0 : Math.PI; T.frame.position.x = rolled ? O.off : 0; T.frame.updateMatrix(); } const d0 = r.info.render.calls, t0 = r.info.render.triangles;
    try { r.info.autoReset = false; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(T.rt[i]); r.clear(); ctx.rawRender(T.under, cam); } finally { r.setRenderTarget(was); r.setClearColor(_c, a); r.shadowMap.autoUpdate = sa; r.info.autoReset = au; }
    T.cost[i ? "second" : "draws"] = r.info.render.calls - d0; T.cost[i ? "tris2" : "tris"] = r.info.render.triangles - t0;
}
hook("prerender", (dt, cam) => {
    if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; const r = ctx.renderer; r.getDrawingBufferSize(T.size); const k = q_(), w = Math.max(4, Math.round(T.size.x * k)), h = Math.max(4, Math.round(T.size.y * k));
    T.under.matrixAutoUpdate = false; T.under.matrix.copy(T.here.matrixWorld); T.under.matrixWorldNeedsUpdate = true; cam.updateMatrixWorld(); _v.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(T.here.matrixWorld).invert()); T.w.u.eye.value.copy(_v); if (T.dry && T.dry.pre) T.dry.pre(cam, dt);
    const other = side.draw(cam, T.size, k), on = !other && T.w.mesh.visible, up = !other && (T.sh.mesh.visible || T.wave.mesh.visible); T.cost.second = T.cost.tris2 = 0; if (!other) T.cost.draws = T.cost.tris = 0;
    for (const i of [on && 0, up && 1]) if (i !== false) { if (T.rt[i].width !== w || T.rt[i].height !== h) T.rt[i].setSize(w, h); picture(cam, i); }
    for (const [u, i] of [[T.w.u, 0], [T.sh.u, 1], [T.wave.u, 1]]) { u.pic.value = T.rt[i].texture; u.res.value.copy(T.size); if (T.low) u.soft.value.set(0.28 / w, 0.72 / h, 0.72 / w, -0.28 / h); }
}, -200);
export function dispose() { if (!T) return; const t = T; T = null; for (const pc of t.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } if (ctx.foot) ctx.foot.stay = false; t.lulu.free(); t.W.mirel = null; t.ears.stop(); t.fr.dispose(); t.here.removeFromParent(); side.dispose(); if (t.dry) dry.dispose(); if (t.bus) busOff(t); truckOff(t); for (const m of [t.w.mesh, t.sh.mesh, t.wave.mesh]) { m.geometry.dispose(); m.material.dispose(); } t.M.t.dispose(); t.o.dispose(); for (const r of t.rt) r.dispose(); t.town.coinMesh.visible = true; }

// ── the bus ── (whoever keeps out of the water gets it from the side)
function busOn() {
    if (T.bus || !ctx.traffic) return; T.busT = T.t; T.bx = T.w_.x - 40; T.bw = 0; try { T.bus = ctx.traffic.add("town_citybus", ctx.car.s, 0, 1, 14, { ai: () => {}, keep: true, noNearMiss: true, data: { streetsHold: true } }); T.bus.free = true; } catch (e) { console.error("[story] bus", e); }
}
/** The town's own traffic stands still in here, so the story drives it: past her on the left, fast, and all the water in the street goes over the two of them. */
function bus(dt) {
    const b = T.bus; if (!b) return; const v = 14; T.bx += v * dt; if (T.bx > T.w_.x + 90) return busOff(T); const p = _bv.set(T.bx - 5, 0, -1.9).applyMatrix4(T.here.matrixWorld), x = p.x, z = p.z, u = _bv.set(1, 0, 0).transformDirection(T.here.matrixWorld); Object.assign(b, { x, z, h: Math.atan2(u.x, u.z), speed: v }); b.obj.visible = true; ctx.traffic.place(b, dt);
    if (side.now().side !== "today") return; if (T.bx > T.w_.x - 9 && !T.busHear) { T.busHear = 1; hear("puddle.high", -0.7); }
    for (T.bw += v * dt; T.bw > 0.5; T.bw -= 0.5) if (T.bx > T.w_.x - 24 && T.bx < T.w_.x + 14) { const n = hash(Math.floor(T.t * 40), 7); T.wave.throw_(1, T.bx - T.bw, -0.55, 0.25, 0.97, 4.6 * (0.8 + 0.4 * n), T.t, 0.3); }
}
function busOff(t) { if (t.bus && ctx.traffic.cars.includes(t.bus)) ctx.traffic.remove(t.bus); t.bus = null; }
/** Whoever makes the right today: East 15th is one way, and somebody is coming up it. He stands there and leans on his horn until she's back on the avenue. */
const TRUCK = { from: 46, stand: 20, v: 9 };
function truck(dt) {
    const w = T.w_, c = T.corner; if (!c) { if (T.dry || side.now().side !== "today" || side.now().go || !(w.z > 3.1 && w.a > 0.22 && Math.abs(w.x - WET.corner) < 9 && w.x < 11.5 && !T.tram)) return; const q = T.corner = { z: TRUCK.from, v: TRUCK.v, back: true, c: null }; try { q.c = ctx.traffic.add("truck", ctx.car.s, 0, 1, 8, { ai: () => {}, keep: true, noNearMiss: true, data: { streetsHold: true } }); q.c.free = true; } catch (e) { console.error("[story] truck", e); } return; }
    c.v = Math.min(TRUCK.v, Math.sqrt(Math.max(0, c.z - TRUCK.stand) * 9)); c.z -= c.v * dt; if (c.z < TRUCK.from - 9 && !c.rang) { c.rang = 1; playHorn("beep", 185); } if (c.back && w.z < 2.4 && Math.abs(w.a) < 0.2) c.back = false; if (!c.c) return;
    const p = _bv.set(WET.corner, 0, c.z).applyMatrix4(T.here.matrixWorld), x = p.x, z = p.z, u = _bv.set(0, 0, -1).transformDirection(T.here.matrixWorld); Object.assign(c.c, { x, z, h: Math.atan2(u.x, u.z), speed: c.v }); c.c.obj.visible = true; ctx.traffic.place(c.c, dt); if (w.x > WET.corner + 45 || side.now().side !== "today") truckOff(T);
}
function truckOff(t) { if (t.corner && t.corner.c) { if (ctx.traffic.cars.includes(t.corner.c)) ctx.traffic.remove(t.corner.c); t.corner.c = null; } }
const busBy = () => !T.bus || T.t - T.busT > 6 || T.bx > T.w_.x + 3;

/** Which street the side street is. */
export const side62 = () => side.LANE;
const _bv = new THREE.Vector3(), O_ = () => side.now();
export const COND = { /** (past the corner, and no truck in the way: what's said from here on is about the trolley, and there's nothing else it could be about) */ pdclear: () => !!T && (T.w_.x > 11.5 && !(T.corner && T.corner.back) || !!T.fished && T.t - T.fished > 30), pdcorner: () => !!T && T.w_.x > -33, pdfish: () => !!T && T.w_.x > SLOW.stand - 0.8 && ctx.car.speed < 0.5, pdcar: () => !!T && (!!T.fished || T.w_.x > 2), pdunder: () => !!T && (!T.tram || T.tram.x > T.w_.x + 2),
    /** Over the edge: she's in the water, moving, and the trolley is far ahead. Whoever won't: the bus. */
    pdedge: () => { if (!T || !T.tramGone) return false; if (ctx.car.speed > 1.8 && Math.abs(T.w_.a) < 0.5 && T.k > 0.9 && T.M.at(T.w_.x + 3, T.w_.z) > 0.5) return true; if (T.t - T.tramGone > 9 && T.k > 0.9 && Math.abs(T.w_.z) < 5) { busOn(); if (T.t - T.tramGone > 10 && busBy()) { T.splashed = 1; return true; } } return false; },
    pdgirls: () => side.girls() < 13, pdpast: () => side.past(), pdword: () => side.word(), pdround: () => side.round_(), pdred: () => side.red(), pdout: () => side.out(), ...dry.COND };
export const ACT = { /** The picture goes down to the water. */
    pdlook: () => { if (T) T.fish = T.t; }, pdlooked: () => { if (T) { T.fished = T.t; T.self = true; } }, pdbell: () => { if (!T) return; hear("puddle.bell"); T.fished = T.fished || T.t; T.tram = { x: T.w_.x - 19 }; },
    pdtip: () => { if (T.splashed) { hear("puddle.high", -0.6); for (let i = 0; i < 30; i++) { const k = i / 29; T.wave.throw_(0, T.w_.x - 4 + k * 9, T.w_.z - 1.4, 0.35, 0.55, 6.4 * (0.5 + 0.5 * Math.sin(Math.PI * k)), T.t + k * 0.2, 0.3); } T.wave.last = T.t + 0.2; T.wave.end(0, T.t + 0.21); } T.self = false; return side.tip("in"); },
    pdsay: () => { const O = O_(); if (O) O.said = true; }, pdarm: () => side.arm(), pdback: () => side.tip("back", () => { if (T.bus) busOff(T); truckOff(T); dry.begin(T); }), ...dry.ACT };
export const now = () => T;
