// features/fivemin/puddle.js — THE STREET IN THE PUDDLE (chapter 2.3, setpieces.md 4): nine in the morning, Avenue J after the rain, and what stands in the water isn't what stands above it.
// The old street (oldstreet.js) is drawn once from her own eyes, upside down, into a small picture; the water shows that picture, with its ripples in it. When she drives through, the same street the right
// way up goes into a second picture, and the sheets of water beside the car show it for as long as the drops fall. Nobody else's picture is touched: two small draws, and nothing at all outside of this scene.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import * as old from "./oldstreet.js";
import * as P from "./props.js";
import * as X from "./sound.js";
import { hideTagged } from "../town/kit.js";
import { street, streetPoint, toLocal } from "../town/plan.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
export const WET = { street: "Avenue J", from: -240, to: 170, wide: 5.55, cell: 0.4, y: 0.1, rings: 8, start: -196, speed: 9, top: 13 };
const COLS = 72, ROWS = 7, LIFE = 2.1, G = 6.4;
let T = null;
export const need = () => ctx.town.load("midwood");
const D = () => ctx.town.debug;

// ── where the water lies ──
const hash = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
/** How deep, 0…1 (over a half it's water): one long puddle with islands, its edges as water leaves them. */
function lay() {
    const w = Math.round((WET.to - WET.from) / WET.cell), h = Math.round(2 * WET.wide / WET.cell), a = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = WET.from + i * WET.cell, z = -WET.wide + j * WET.cell; a[j * w + i] = 255 * cl(0.68 + 0.60 * (noise(x * 0.06 + 3, z * 0.12 + 9) - 0.5) + 0.16 * (noise(x * 0.25, z * 0.4 + 40) - 0.5) + 0.05 * (noise(x * 0.9, z * 0.9) - 0.5) + 0.05 * Math.abs(z) / WET.wide + 0.22 * ease(cl((x + 88) / 12)) * (1 - ease(cl((x + 26) / 12)))); }
    const t = new THREE.DataTexture(a, w, h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { a, w, h, t, at(x, z) { const i = Math.round((x - WET.from) / WET.cell), j = Math.round((z + WET.wide) / WET.cell); return i < 0 || j < 0 || i >= w || j >= h ? 0 : a[j * w + i] / 255; } };
}

// ── the water ──
const SKY = "vec3 oldSky(float up){up=clamp(up,0.,1.);return mix(mix(vec3(1.,.60,.24),vec3(.95,.66,.36),smoothstep(0.,.16,up)),vec3(.10,.40,.56),smoothstep(.08,.62,up));}\n";
const NOISE = "float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n";
function water(M) {
    const u = { pic: { value: null }, mask: { value: M.t }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, box: { value: new THREE.Vector4(WET.from, -WET.wide, WET.to - WET.from, 2 * WET.wide) }, eye: { value: new THREE.Vector3() }, ring: { value: Array.from({ length: WET.rings }, () => new THREE.Vector4(0, 0, -99, 0)) }, k: { value: 1 }, car: { value: new THREE.Vector4(0, 0, 0, 1) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D pic,mask;uniform float t,k;uniform vec2 res;uniform vec4 box,ring[${WET.rings}],car;uniform vec3 eye;varying vec3 p;\n` + SKY + NOISE + `
// (a few round clouds with the evening on them)
vec3 clouds(vec3 v,vec3 k){vec2 c=v.xz/(-v.y+.14)*1.15+vec2(t*.012,0.);float n=n2(c)*.62+n2(c*2.3+4.)*.38,a=smoothstep(.50,.66,n)*smoothstep(.10,.30,-v.y);return mix(k,mix(vec3(1.,.70,.46),vec3(1.,.95,.84),smoothstep(.52,.80,n)),a*.85);}
void main(){
  vec2 q=p.xz;float m=texture2D(mask,(q-box.xy)/box.zw).r;m=mix(.0,m,k);
  vec3 v=p-eye;float d=length(v);v/=d;float grain=n2(q*7.)*.5+n2(q*23.)*.5;
  float wet=smoothstep(.36,.5,m+.03*(grain-.5)),w=smoothstep(.487,.513,m);
  // ripples: a breath of wind, and the rings that run out from her wheels
  vec2 g=vec2(n2(q*1.7+vec2(t*.5,t*.2))-n2(q*1.7+vec2(.35-t*.3,t*.4)),n2(q*1.5+vec2(9.,t*.45))-n2(q*1.5+vec2(9.3,.3-t*.35)))*.16;
  for(int i=0;i<${WET.rings};i++){vec4 r=ring[i];float a=t-r.z;if(a>0.&&a<2.){vec2 e=q-r.xy;float l=length(e)+.001,f=l-a*2.6;g+=e/l*sin(f*7.)*exp(-f*f*2.2)*r.w*(1.-a*.5)*.6;}}
  vec2 s=gl_FragCoord.xy/res+g*vec2(.011,.026)*min(1.,9./d+.12);
  vec4 c=texture2D(pic,s);vec3 below=mix(clouds(normalize(v+vec3(g.x,0.,g.y)*.06),oldSky(-v.y+g.y*.08)),(c.rgb/max(c.a,.01))*(c.rgb/max(c.a,.01)),c.a);
  float graze=pow(1.-abs(v.y),3.);vec3 bed=vec3(.055,.060,.070)*(.8+.4*grain);
  // her own car stands in it too: a dark, soft shape right under it
  vec2 e=q-car.xy;e=vec2(e.x*car.w-e.y*car.z,e.x*car.z+e.y*car.w);float under=1.-smoothstep(.55,1.25,length(e/vec2(1.25,2.5)));
  vec3 col=mix(bed+below*.62,below*1.06,graze);col*=1.-.75*under;
  float rim=smoothstep(.487,.512,m)*(1.-smoothstep(.515,.545,m));col=mix(col,vec3(.93,.95,.96),rim*.16);col+=max(0.,g.x+g.y)*vec3(.35,.33,.28)*.35;
  float a=max(w,wet*.44);col=mix(vec3(.030,.036,.048),col,w/max(a,.001)*1.);
  gl_FragColor=vec4(col,a*smoothstep(0.,.02,m));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const geo = new THREE.PlaneGeometry(WET.to - WET.from, 2 * WET.wide, 24, 1).rotateX(-Math.PI / 2).translate((WET.from + WET.to) / 2, WET.y, 0), mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 3; mesh.name = "smWater"; mesh.frustumCulled = false; return { mesh, u };
}

// ── the splash: a sheet of water on each side, thrown up column by column behind the front wheels ──
function sheets() {
    const n = COLS * ROWS, g = new THREE.BufferGeometry(), A = { from: 3, way: 4, s: 2 }, at = {}; for (const k in A) { at[k] = new THREE.BufferAttribute(new Float32Array(n * 2 * A[k]), A[k]); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    const ix = []; for (let q = 0; q < 2; q++) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS - 1; r++) { const a = q * n + c * ROWS + r, b = q * n + (c + 1) % COLS * ROWS + r; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(ix);
    for (let q = 0; q < 2; q++) for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) at.s.setXY(q * n + c * ROWS + r, r / (ROWS - 1), 0); at.way.array.fill(0); for (let i = 0; i < n * 2; i++) at.way.setW(i, -99);
    const u = { pic: { value: null }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        // way: which way out (x, z), how hard, when. s: how far up the sheet, and along it
        vertexShader: `uniform float t;attribute vec3 from;attribute vec4 way;attribute vec2 s;varying vec2 q;varying float age;varying float hard;varying float dist;void main(){age=t-way.w;hard=way.z;float a=min(age,${LIFE.toFixed(1)}),up=hard*(.10+.90*s.x)*1.12,out_=hard*(.12+.50*s.x);vec3 p=from+vec3(way.x*out_*a,max(0.,up*a-${(G / 2).toFixed(2)}*a*a),way.y*out_*a);q=vec2(s.y,s.x*hard*.55);if(age>${LIFE.toFixed(1)}||hard<.05)p=vec3(0.,-50.,0.);vec4 mv=modelViewMatrix*vec4(p,1.);dist=-mv.z;gl_Position=projectionMatrix*mv;}`,
        fragmentShader: "uniform sampler2D pic;uniform vec2 res;varying float dist;varying vec2 q;varying float age;varying float hard;\n" + NOISE + `void main(){
  if(hard<.05||age<0.)discard;float o=age/${LIFE.toFixed(1)};
  // whole at first, then holes, then drops
  vec2 e=q*vec2(1.5,1.7)-vec2(0.,age*.8);float n=n2(e)*.45+n2(e*2.6+3.)*.33+n2(e*6.5+7.)*.22,cut=mix(.02,.80,o)+.22*smoothstep(.75,1.,q.y/(hard*.55)),a=smoothstep(cut,cut+.035,n);if(a<.02)discard;
  vec2 b=vec2(n2(e*2.6+3.1)-n2(e*2.6+2.9),n2(e*2.6+vec2(3.,3.1))-n2(e*2.6+vec2(3.,2.9)));vec2 s=gl_FragCoord.xy/res;vec4 c=texture2D(pic,s+b*.017);float there=smoothstep(.2,.8,c.a);vec3 k=mix(vec3(.86,.90,.92),(c.rgb/max(c.a,.01))*(c.rgb/max(c.a,.01))*1.3,there);
  float edge=1.-smoothstep(cut+.01,cut+.07,n);k=mix(k,vec3(.96,.98,1.),edge*.7);gl_FragColor=vec4(k,a*mix(mix(.07,.95,there),.85,edge)*(1.-.4*o*o)*smoothstep(2.6,5.2,dist));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.name = "smSplash"; mesh.visible = false; const head = [0, 0], run = [0, 0], open = [false, false];
    /** One more column on side q (0 left, 1 right); hard = 0 ends the sheet. */
    const col = (q, x, z, wx, wz, hard, t) => { const c = head[q]; head[q] = (c + 1) % COLS; for (const [cc, h2] of [[c, hard], [(c + 1) % COLS, 0]]) for (let r = 0; r < ROWS; r++) { const i = q * n + cc * ROWS + r; at.from.setXYZ(i, x, WET.y, z); at.way.setXYZW(i, wx, wz, h2, t); at.s.setY(i, run[q]); } for (const k in at) at[k].needsUpdate = true; };
    return { mesh, u, last: -99,
        throw_(q, x, z, wx, wz, hard, t, step) { run[q] += step; if (!open[q]) { col(q, x, z, wx, wz, 0.06, t); open[q] = true; } col(q, x, z, wx, wz, hard, t); this.last = t; }, end(q, t) { if (open[q]) { open[q] = false; col(q, 0, 0, 0, 0, 0, -99); } }, tick(t) { u.t.value = t; mesh.visible = t - this.last < LIFE; } };
}

// ── the old street, as far as the water goes ──
const ROWS_ = [
    { side: 1, at: -240, shops: [["LUNCH", 11], ["RADIOS", 10], ["KEYS", 9], ["TOYS", 11], ["ICE", 10], ["BUTTONS", 10], ["TAILOR", 9]] }, { side: -1, at: -240, shops: [["TAILOR", 10], ["FRUIT", 11], ["BUTTONS", 10], ["RADIOS", 10], ["LUNCH", 11], ["TOYS", 10], ["KEYS", 9]] },
    { side: 1, at: -151, shops: [["KEYS", 9], ["LUNCH", 11], ["TAILOR", 10], ["FISH", 12], ["RADIOS", 9], ["CANDY", 9]] }, { side: -1, at: -151, shops: [["TOYS", 10], ["ICE", 9], ["HATS", 12], ["FRUIT", 11], ["SHOES", 10], ["BUTTONS", 8]] },
    { side: 1, at: -68, shops: [["SHOES", 10], ["FRUIT", 11], ["BAKERY", 12], ["TAILOR", 10], ["TOYS", 11], ["KEYS", 9]] }, { side: -1, at: -68, shops: [["CANDY", 10], ["LUNCH", 11], ["LAUNDRY", 12], ["HATS", 10], ["RADIOS", 10], ["ICE", 10]] },
    { side: 1, at: 16, shops: [["LUNCH", 11], ["ICE", 10], ["CANDY", 10], ["BUTTONS", 10], ["FRUIT", 11], ["KEYS", 9]] }, { side: -1, at: 16, shops: [["SHOES", 10], ["TOYS", 11], ["TAILOR", 10], ["FRUIT", 11], ["HATS", 10], ["RADIOS", 10]] },
];
const POLES = Array.from({ length: 13 }, (_, i) => -226 + i * 28), CARS = [[-196, 1, "#5c9aa3", 1], [-126, -1, "#e4b64b", -1], [-118, 1, "#c94f46", 1], [-92, -1, "#7fae7a", -1], [-34, 1, "#4f83b5", 1], [-60, -1, "#f0dcb4", -1], [32, 1, "#d77f3b", 1], [58, -1, "#9b5a86", -1]];

const LINES = Array.from({ length: 24 }, (_, i) => [-232 + i * 17 + (i * 7) % 5, 7.6 + (i * 3) % 4 * 0.45, i % 3 === 1 ? 1 : 0]);

/** How sharp the two pictures are: of the screen's own pixels. */
const FINE = { low: 0.4, medium: 0.5, high: 0.62 };
const q_ = () => FINE[ctx.gfx && ctx.gfx.tier] || 0.5;
export function make(W) {
    const A = ctx.atmos.debug; A.time("morning"); A.weather("clear", 1); A.settle(); W.night = false; const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
    const S = D().S, town = S.T, st = street(WET.street); D().place(WET.street, WET.start, 1.75, WET.speed, 1); if (ctx.cam) ctx.cam.snap(); if (ctx.traffic) { ctx.traffic.config.enabled = false; ctx.traffic.clear(); } town.coinMesh.visible = false; for (const c of town.coins) c.taken = true;
    const M = lay(), w = water(M), sh = sheets(), here = new THREE.Group(), o = old.build(ROWS_, { movers: ["BAKERY", "LAUNDRY"], poles: POLES, cars: CARS, wire: [WET.from, WET.to], ladder: "HATS", lines: LINES }); here.name = "smPuddle"; const p0 = streetPoint(st, 0, 0, {}); here.position.set(p0.x, 0, p0.z); here.add(w.mesh, sh.mesh); town.root.add(here);
    const under = new THREE.Scene(); under.matrixWorldAutoUpdate = true; const frame = new THREE.Group(); frame.add(o.root); under.add(frame);
    const rt = () => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true, stencilBuffer: false, samples: ctx.gfx && ctx.gfx.tier === "low" ? 0 : 4 });
    T = { W, S, town, M, w, sh, here, o, under, frame, rt: [rt(), rt()], t: 0, ring: 0, ringT: 0, lulu: P.driver(), drops: 0, col: 0, cost: { draws: 0, tris: 0, second: 0 }, move: null, size: new THREE.Vector2(), ears: ears() };
    here.updateWorldMatrix(true, false); T.gone = kerb(town, st, true); if (ctx.foot) ctx.foot.stay = true; return { T, tick, controls, dispose };
}
/** Wednesday, half past nine: the kerb is swept on this side, nobody parks. (Merged into the town's meshes: folded away here, and put back when she leaves.) */
function kerb(town, st) { const out = []; for (const pc of town.pcars || []) { const a = pc.x - st.px, b = pc.z - st.pz, x = a * st.ux + b * st.uz, z = a * st.rx + b * st.rz; if (Math.abs(z) > 7 || x < WET.from || x > WET.to) continue; if (pc.gone || pc.live) continue; pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; out.push(pc); } return out; }
/** She's where, along and across the street with the water on it. */
export const where = (out = {}) => { const p = toLocal(ctx.car.pos.x, ctx.car.pos.z, {}), st = street(WET.street), a = p.x - st.px, b = p.z - st.pz; out.x = a * st.ux + b * st.uz; out.z = a * st.rx + b * st.rz; return out; };
const _w = {}, _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
function tick(dt) {
    T.t += dt; const c = ctx.car, v = c.speed, t = T.t, W_ = where(_w), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), l = toLocal(c.pos.x, c.pos.z, {}), fx = n.x - l.x, fz = n.z - l.z; T.w.u.t.value = t; T.w.u.car.value.set(W_.x, W_.z, fx, fz);
    // the wheels: which of them are in the water, and what they throw
    const hard = cl((v - 2.2) / 9) * 7.2, step = v * dt; T.col += step; const go = T.col > 0.34; if (go) T.col = 0;
    for (const q of [0, 1]) { const side = q ? 1 : -1, x = W_.x + fx * 1.25 - fz * side * 0.95, z = W_.z + fz * 1.25 + fx * side * 0.95, deep = cl((T.M.at(x, z) - 0.47) / 0.12); if (deep <= 0 || hard < 0.4) { T.sh.end(q); T["in" + q] = 0; continue; } if (!go) continue; if (!T["in" + q]) { T.ears.splash(cl(v / 12), side * 0.5); T["in" + q] = 1; } const j = 0.82 + 0.36 * hash(Math.floor(t * 9), q); T.sh.throw_(q, x, z, -fz * side + fx * 0.25, fx * side + fz * 0.25, hard * (0.45 + 0.55 * deep) * j, t, 0.34); }
    const see = ctx.gfx && ctx.gfx.tier === "low" ? 70 : 105; for (const b of T.o.bits) b.visible = Math.abs(b.userData.mid - W_.x) < see; T.sh.tick(t); T.ringT += dt; if (T.ringT > 0.16 && v > 0.8 && T.M.at(W_.x, W_.z) > 0.48) { T.ringT = 0; const s = T.ring % 2 ? 1 : -1; T.w.u.ring.value[T.ring++ % WET.rings].set(W_.x - fx * 1.2 - fz * s * 0.8, W_.z - fz * 1.2 + fx * s * 0.8, t, cl(v / 9, 0.2, 1)); }
    moving(dt); T.ears.tick(v, T.in0 || T.in1); if (T.lulu.tick) T.lulu.tick(dt);
}
/** Mirel had it the wrong way round: the bakery gets up, shakes itself, and goes across; the laundry goes the other way, and they pass each other in the middle of the street. */
function moving(dt) {
    const m = T.move; if (!m) return; m.t += dt; const B = T.o.movers.BAKERY, L = T.o.movers.LAUNDRY; let on = false;
    for (const [o, wait, from, side, k0] of [[B, 0, m.bx, 1, 1], [L, 0.7, m.lx, -1, 1]]) { const a = m.t - wait, up = ease(cl(a / 0.8)), go = ease(cl((a - 0.9) / 2.6)), down = cl((a - 3.6) / 0.42), y = up * 3.1 * (1 - down * down); if (a < 5.2) on = true;
        o.position.set(from + Math.sin(go * Math.PI) * side * 6.5, y + Math.abs(Math.sin(a * 9)) * 0.22 * up * (1 - down), side * old.FRONT * (1 - 2 * go)); const turn = go * Math.PI * k0, w = up * (1 - down) * Math.sin(a * 9) * 0.055, sq = a > 4.0 ? Math.exp(-(a - 4.0) * 5) * Math.sin((a - 4.0) * 17) * 0.07 : 0; o.rotation.set(0, turn, w); o.scale.set(1 + sq, 1 - sq, 1 + sq);
        if (a > 4.02 && !m["down" + side]) { m["down" + side] = 1; T.ears.thud(o === B ? 1 : 0.7); T.w.u.ring.value[T.ring++ % WET.rings].set(o.position.x, -side * 4.5, T.t, 1); } }
    if (!on) T.move = null;
}
function controls(ctl) { if (!T) return; const x = where(_w).x, top = T.move || x > -78 && x < -40 ? 6.5 : WET.top; if (ctx.car.speed > top) { ctl.throttle = 0; if (ctx.car.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.35); } ctl.boost = false; }

// ── the two pictures ──
const COOL = new THREE.Color("#9fc2ea"), _q = new THREE.Quaternion(), RIGHT = new THREE.Vector3(1, 0, 0);
/** She looks down into it: the picture stands a little higher here, and leans over. */
hook("prerender", (dt, cam) => { if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; const h = ctx.car.h, tall = cam.aspect < 1; cam.position.y -= 0.5; cam.quaternion.multiply(_q.setFromAxisAngle(RIGHT, tall ? -0.03 : -0.05)); cam.updateMatrixWorld(); const L = ctx.lights; if (L) { L.sun.intensity *= 0.5; L.hemi.intensity *= 1.1; L.hemi.color.lerp(COOL, 0.55); L.sun.color.lerp(COOL, 0.35); } }, 50);
function picture(cam, i) {
    const r = ctx.renderer, was = r.getRenderTarget(), sa = r.shadowMap.autoUpdate, a = r.getClearAlpha(), au = r.info.autoReset; r.getClearColor(_c); T.frame.scale.y = i ? 1 : -1; T.frame.updateMatrix(); const d0 = r.info.render.calls, t0 = r.info.render.triangles;
    try { r.info.autoReset = false; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(T.rt[i]); r.clear(); ctx.rawRender(T.under, cam); } finally { r.setRenderTarget(was); r.setClearColor(_c, a); r.shadowMap.autoUpdate = sa; r.info.autoReset = au; }
    T.cost[i ? "second" : "draws"] = r.info.render.calls - d0; T.cost[i ? "tris2" : "tris"] = r.info.render.triangles - t0;
}
hook("prerender", (dt, cam) => {
    if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; const r = ctx.renderer; r.getDrawingBufferSize(T.size); const k = q_(), w = Math.max(4, Math.round(T.size.x * k)), h = Math.max(4, Math.round(T.size.y * k));
    T.here.updateWorldMatrix(true, false); T.under.matrixAutoUpdate = false; T.under.matrix.copy(T.here.matrixWorld); T.under.matrixWorldNeedsUpdate = true; cam.updateMatrixWorld(); _v.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(T.here.matrixWorld).invert()); T.w.u.eye.value.copy(_v);
    for (const i of T.sh.mesh.visible ? [0, 1] : [0]) { if (T.rt[i].width !== w || T.rt[i].height !== h) T.rt[i].setSize(w, h); picture(cam, i); } if (!T.sh.mesh.visible) T.cost.second = T.cost.tris2 = 0;
    for (const [u, i] of [[T.w.u, 0], [T.sh.u, 1]]) { u.pic.value = T.rt[i].texture; u.res.value.copy(T.size); }
}, -200);
export function dispose() { if (!T) return; const t = T; T = null; for (const pc of t.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } if (ctx.foot) ctx.foot.stay = false; t.lulu.free(); t.ears.stop(); t.here.removeFromParent(); for (const m of [t.w.mesh, t.sh.mesh]) { m.geometry.dispose(); m.material.dispose(); } t.M.t.dispose(); t.o.dispose(); for (const r of t.rt) r.dispose(); t.town.coinMesh.visible = true; }

// ── what one hears ── (borrowed for now, in places with names)
function ears() {
    const M = X.mouth(); X.load("town"); let was = -9;
    return { tick(v, wet) { M.tick(); M.to("tires-wet", cl(v / 12) * (wet ? 0.75 : 0.3), { tc: 0.12, rate: lerp(0.75, 1.05, cl(v / 13)) }); }, /** into the water */ splash(k, pan) { if (ctx.time - was < 0.3) return; was = ctx.time; M.play("breaker", { vol: 0.12 + 0.3 * k, rate: 1.7, pan }); }, /** a house sits down */ thud(k) { M.play("door-shut", { vol: 0.5 * k, rate: 0.5, hz: 900 }); }, stop() { M.stop(0.6); } };
}
export const COND = { pdbakery: () => !!T && where(_w).x > -100, pdnear: () => !!T && where(_w).x > -71, pdset: () => !!T && !T.move, pdend: () => !!T && where(_w).x > -4 };
export const ACT = { pdmove: () => { if (T && !T.move) T.move = { t: 0, bx: T.o.movers.BAKERY.position.x, lx: T.o.movers.LAUNDRY.position.x }; } };
export const now = () => T;
