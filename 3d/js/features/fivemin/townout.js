// features/fivemin/townout.js — THE TOWN GOES OUT (chapter 2.1, setpieces.md 3): Midwood as it stands in the regular game, at two in the morning, after the rain. What her headlights touch goes dark.
// With the lights off and a little patience it comes back, one window at a time. Then the signs and the street lamps go too; then it comes from the far end of town, block by block, toward her, and passes over.
// One window stays: her mother's. dark.js holds the switches; the words are in lines.js; the order is ch2.js.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input, glyph, rumble } from "../../input.js";
import * as talk from "./talk.js";
import * as H from "../../hud.js";
import * as dark from "./dark.js";
import * as X from "./sound.js";
import * as P from "./props.js";
import { knit } from "./neighbors.js";
import { WN } from "../life/windows.js";
import { PG } from "../life/pigeons.js";
import { Patches } from "../town/spill.js";
import { CAR_U } from "../town/carshape.js";
import { Homeward, turnBack } from "./homeward.js";
import { blocksSight } from "../town/cops.js";
import * as e8 from "./eighth.js";
import { Wayword } from "./wayword.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
/** Where she comes in (street, metres along it, lane), how long each part is at least and at most (s), how far the light reaches (m). close: so long near her mother's window and still not stopped (she has been past it, or only ever taps the gas): the car stops there. again: that many times as quick when she has been past it once already: then the second time round is home. lies: so near (m) its light lies across her street, in front of her (upright the window itself is beside the picture until she's level with it): that's when it's said. eases: how gently the car then comes to stand outside (m/s²) */
export const OUT = { street: "E 15th St", along: -122, d: 0, speed: 8, top: 10.5, beam: 34, first: 2.6, idle: 24, words: 9, patience: 9, houses: [8, 28, 50], shops: [5, 24, 30], full: 4.2, roll: 12, still: 5, close: 9, again: 4, lies: 40, eases: 1.9, box: [-318, -262, 218, 292] };
let T = null;
export const need = () => ctx.town.load("midwood");
const D = () => ctx.town.debug, map = () => D().S.T;

/** The one that stays: a warm pane with its cross, what it throws on the wet street, and the light it leaves in the damp air over the roofs. */
function last(spot) {
    const g = new THREE.Group(), soft = dot(); g.name = "smLast"; const add = (geo, col, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(Object.assign({ color: col, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }, o))); g.add(m); return m; };
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.35), new THREE.MeshBasicMaterial({ color: "#ffca7a", fog: false })); const bars = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.35), new THREE.MeshBasicMaterial({ color: "#5b3a1e", fog: false })), bar2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.07), bars.material); bars.position.z = bar2.position.z = 0.02;
    const win = new THREE.Group(); win.add(pane, bars, bar2); g.add(win); const glow = add(new THREE.PlaneGeometry(9, 9), "#ff9a3c"); glow.position.z = 0.3; win.add(glow);
    const floor = add(new THREE.PlaneGeometry(22, 46).rotateX(-Math.PI / 2), "#ff9a3c", { polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), air = add(new THREE.PlaneGeometry(1, 1), "#ff9d45");
    return { g, win, pane, glow, floor, air, lit: 1, sky: 0, set(k) { this.lit = k; pane.material.color.set("#ffca7a").multiplyScalar(0.03 + k * 1.5); glow.material.opacity = 0.75 * k; floor.material.opacity = 0.95 * k; }, dispose() { g.removeFromParent(); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); soft.dispose(); } };
}
function dot() { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [a, v] of [[0, 1], [0.18, 0.62], [0.42, 0.24], [0.7, 0.06], [1, 0]]) r.addColorStop(a, `rgba(255,255,255,${v})`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

/** A switch for the headlights: the camera's button (C, Y / △); on a screen, a button of its own beside the pedals. */
function knob() {
    const b = document.createElement("button"), at = document.querySelector("#touch .pedals"); b.id = "smLamp"; b.className = "tbtn small"; b.setAttribute("aria-label", "Headlights");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5c5 0 9 3 9 7s-4 7-9 7c-1.500-4-1.500-10 0-14z"/><path class="r" d="M2.500 7.500 7 9M2 12h4.500M2.500 16.500 7 15"/></svg>'; if (at) at.insertBefore(b, at.firstChild); b.addEventListener("pointerdown", e => { e.preventDefault(); flip(); }); return b;
}
export function flip(on = !T.on) { if (!T || T.on === on) return; T.on = on; T.flips++; T.ww.idle = 0; T.offT = 0; T.ears.knob(on); if (T.knob) T.knob.style.opacity = on ? "" : "0.55"; }

export function make(W) {
    ctx.atmos.debug.weather("clear", 1); const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
    const S = D().S, town = map(), at = { x: S.at.x, z: S.at.z, rot: S.at.rot }; D().place(OUT.street, OUT.along, OUT.d, OUT.speed, 1); if (ctx.cam) ctx.cam.snap();
    dark.begin(town, at); const F = dark.field(), spot = ctx.town.spot("luluHome"), L = last(spot); ctx.scene.add(L.g);
    T = { W, S, town, F, L, spot, on: true, flips: 0, t: 0, run: 0, offT: 0, phase: "houses", pt: 0, k: 1, still: 0, near: 0, hint: 0, off: new Float32Array(F.w * F.h), dead: new Uint8Array(F.w * F.h), rows: blocks(F), roll: 0, ears: ears(), knob: knob(), lulu: P.driver(), NL: ctx.nightlight.NL.key, want: [1, 1, 1], cloud: new Set(), lens: new Map(), lensT: 0.6 };
    ctx.world.clouds.traverse(o => { if (o.isMesh) T.cloud.add(o.material); }); ctx.scene.traverse(o => { if (o.isMesh && o.name === "atmosClouds") T.cloud.add(o.material); });
    town.coinMesh.visible = false; for (const c of town.coins) c.taken = true; quiet(); window_(); T.warm = warm(town); T.dots = dots(town); spring(town); dark.dullGreens(town.root, ctx.world.ground); ctx.scene.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uMoon) T.moon = u.uMoon; }); T.glow = horizon(); WN.power = p => dark.power(p.x, p.z) > 0.12 + 0.76 * p.seed;
    T.flip = flip; T.skyT = 0; e8.begin(T); if (e8.been()) { T.phase = "dark"; T.k = 0.3; T.dead.fill(1); F.pow.fill(0); }      // (she comes back in the middle: it's dark already)
    if (ctx.foot) ctx.foot.stay = true; const lf = dark.local(T.face.x, T.face.z); T.home2 = new Homeward(spot.street, lf.z + 1, n => n.x > OUT.box[0] && n.x < OUT.box[2] && n.z > OUT.box[1] && n.z < OUT.box[3]);
    T.ww = new Wayword({ home: T.home2, who: "lulu", first: OUT.idle, quiet: () => T.phase !== "dark" || e8.been() < 2 || T.found && T.near < 32 });          // (Mirel has never been there: it's Lulu who finds her own street in the dark, aloud)
    return { T, tick, controls, dispose };
}
/** What falls out of the houses' windows onto the wet pavement and the street: it goes with them. One draw for the whole town. */
function warm(town) {
    const P2 = new Patches(), rnd = i => { const q = Math.sin(i * 91.7) * 4375.85; return q - Math.floor(q); }; (town.homes || []).forEach((h, i) => { if (h.dark) return; const ux = h.nz, uz = -h.nx, x = h.lotX != null ? h.lotX : h.x, z = h.lotZ != null ? h.lotZ : h.z; for (const u of rnd(i) < 0.5 ? [-2.6, 2.4] : [0.4]) P2.front({ x: x + ux * u - h.nx * 3, z: z + uz * u - h.nz * 3, nx: h.nx, nz: h.nz, ux, uz, w: 3.4 + rnd(i + 0.5) * 1.6, d: 15, k: 0.7 + rnd(i + 0.3) * 0.5, hex: "#ff9a42" }); });
    const m = P2.build(town.root, { y: 0.085, power: 0.62, name: "smWarm" }); if (m) { m.userData.night(1); dark.wire(m.material, "house"); } return m;
}
/** Far away a lamp and a lit house are only a point: so one can see to the end of a street, and see the end go. */
function dots(town) {
    const make = (list, size, color, kind) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(list, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dot(), size: size * (ctx.renderer ? ctx.renderer.getPixelRatio() : 1), sizeAttenuation: false, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; m.name = "smDots"; town.root.add(m); dark.wire(m.material, kind); return m; };
    return [make(town.lamps.flatMap(l => [l.x, l.y - 0.1, l.z]), 13, "#ffcf8a", "lamp"), make((town.homes || []).flatMap(h => h.dark ? [] : [h.x + h.nx * 0.6, 2.2, h.z + h.nz * 0.6]), 9, "#ffa851", "house")];
}
/** It's nearly summer: the leaves that are red and gold in the regular town are green here (only in this page's own copy). */
function spring(town) {
    const to = new THREE.Color("#4f9a3c"), from = ["#E8A33D", "#D9572B", "#C8B43A", "#B8452F"].map(h => new THREE.Color(h)); town.root.traverse(o => { const a = o.isMesh && o.geometry.attributes.color; if (!a || a.itemSize !== 3 || !a.array) return; const q = a.array; let n = 0;
        for (let i = 0; i < q.length; i += 3) { if (q[i] < 1) continue; const f = Math.floor(q[i]); for (const c of from) if (Math.abs(q[i + 1] - c.g) < 0.004 && Math.abs(q[i + 2] - c.b) < 0.004 && Math.abs(q[i] - f - c.r) < 0.004) { q[i] = f + to.r; q[i + 1] = to.g * (0.85 + 0.3 * c.r); q[i + 2] = to.b; n++; break; } } if (n) a.needsUpdate = true; T.leaves = (T.leaves || 0) + n; });
}
/** The light of a town in the air above it, all round, low: it's only seen once it goes. */
function horizon() { const m = new THREE.Mesh(new THREE.CylinderGeometry(700, 700, 420, 40, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, to: { value: new THREE.Vector4(0, 0, 1, 0) } }, vertexShader: "varying float v;varying vec2 p;void main(){v=uv.y*2.2105;p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float v;varying vec2 p;uniform float k;uniform vec4 to;void main(){float w=max(0.,1.-v),a=pow(w,2.6),q=max(0.,dot(normalize(p),to.xz)),u=max(0.,1.-v/2.2105);gl_FragColor=vec4(vec3(.62,.30,.12)*a*k+vec3(.60,.27,.08)*pow(w,1.7)*q*q*to.w+vec3(.44,.21,.07)*pow(u,1.9)*pow(q,16.)*to.w,1.);\n#include <colorspace_fragment>\n}" })); m.frustumCulled = false; m.renderOrder = -2; m.name = "smHorizon"; ctx.scene.add(m); return m; }
/** Parked cars have their lamps off (the regular game's glass shines a little by itself). */
function parkedOff() { ctx.scene.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of [].concat(o.material)) if (m && /Headlight|Taillight/.test(m.name || "") && !T.lens.has(m)) { let p = o; while (p && p !== ctx.car.obj) p = p.parent; if (p) continue; T.lens.set(m, [m.emissiveIntensity, m.color.clone()]); m.emissiveIntensity = 0; m.color.multiplyScalar(0.25); } }); }
/** Nobody is out, nothing drives, no train goes by. */
function quiet() { const d = D(); for (const p of d.LIFE.people) p.p.obj.visible = false; for (const g of d.LIFE.geese) g.obj.visible = false; for (const b of d.LIFE.bikes) { b.obj.visible = false; } for (const t of map().trains || []) t.obj.visible = false; if (ctx.traffic) for (const c of [...ctx.traffic.cars]) ctx.traffic.remove(c); }
/** The kitchen's window on the front of the house, toward the street: b = [u0, u1, y0, y1, how far out] of the pane (until the house is there: about where it will be). */
function window_(b = [-1.7, -0.3, 1.2, 2.6, 4.2]) { const { L, spot: s } = T, y = (b[2] + b[3]) / 2, u = (b[0] + b[1]) / 2, n = b[4] + 0.05, h = Math.atan2(s.nx, s.nz), p = T.face = { x: s.x + s.nx * n + s.ux * u, z: s.z + s.nz * n + s.uz * u }; L.win.scale.set((b[1] - b[0]) / 1.5, (b[3] - b[2]) / 1.35, 1); L.glow.scale.set(1.5 / (b[1] - b[0]), 1.35 / (b[3] - b[2]), 1); L.win.position.set(p.x, y, p.z); L.win.rotation.y = h; L.floor.position.set(p.x + s.nx * 16, 0.09, p.z + s.nz * 16); L.floor.rotation.y = h; L.air.position.set(p.x, 11, p.z); L.set(1); }
/** Her own house stands on its lot as a thing by itself (features/world/home.js): its panes go dark for good, nobody waits on the porch, and one pane downstairs is the one. */
function house() {
    let H = null; const s = T.spot; ctx.scene.traverse(o => { if (!H && o.name === "WorldHome" && Math.hypot(o.matrixWorld.elements[12] - s.x, o.matrixWorld.elements[14] - s.z) < 30) H = o; }); if (!H) return; for (let p = H; p; p = p.parent) if (p.name === "WorldHome") H = p;      // (…with whoever stands on the porch, next to it in the same group)
    H.traverse(o => { if (o.isMesh && (/^Npc/.test(o.name) || o.isSkinnedMesh)) { if (o.layers.mask & 1) { o.layers.set(31); (T.folk = T.folk || []).push(o); } return; } if (T.home || !o.isMesh || [].concat(o.material)[0].name !== "Window") return;
        const P = o.geometry.attributes.position, box = []; o.updateWorldMatrix(true, false); for (let i = 0; i + 24 <= P.count; i += 24) { const b = [1e9, -1e9, 1e9, -1e9, -1e9]; for (let j = i; j < i + 24; j++) { _v.fromBufferAttribute(P, j).applyMatrix4(o.matrixWorld); const dx = _v.x - s.x, dz = _v.z - s.z, u = dx * s.ux + dz * s.uz, n = dx * s.nx + dz * s.nz; b[0] = Math.min(b[0], u); b[1] = Math.max(b[1], u); b[2] = Math.min(b[2], _v.y); b[3] = Math.max(b[3], _v.y); b[4] = Math.max(b[4], n); } if (b[1] - b[0] > 0.6 && b[2] < 2.4) box.push(b); }
        if (!box.length) return; const front = Math.max(...box.map(b => b[4])), b = box.filter(q => q[4] > front - 0.6).sort((p, q) => q[0] - p[0])[0], old = o.material, m = new THREE.MeshStandardMaterial({ color: "#0b111c", roughness: 0.35 }); m.name = "smDark"; o.material = m; T.home = { o, old, m }; window_(b); });
}
/** The town in pieces of a block (in what order they go is settled when it starts). */
function blocks(F) { const m = new Map(); for (let j = 0, i = 0; j < F.h; j++) for (let k = 0; k < F.w; k++, i++) { const x = F.box[0] + (k + 0.5) * 7, z = F.box[1] + (j + 0.5) * 7, key = Math.floor((x + 330) / 27.4) + ":" + Math.floor((z + 380) / 25); if (!m.has(key)) m.set(key, { x: 0, z: 0, n: 0, c: [] }); const b = m.get(key); b.x += x; b.z += z; b.n++; b.c.push(i); } return [...m.values()].map(b => ({ x: b.x / b.n, z: b.z / b.n, c: b.c })); }

const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
function tick(dt) {
    if (!T) return; const c = ctx.car, p = dark.local(c.pos.x, c.pos.z), f = dark.local(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h)), fx = f.x - p.x, fz = f.z - p.z, v = c.speed; T.t += dt; T.pt += dt; quiet(); if ((T.lensT -= dt) < 0) { T.lensT = 2; parkedOff(); house(); } PG.flocks.length = 0; T.run += v * dt; if (!T.on) T.offT += dt;
    const out = e8.now() && e8.now().phase !== "drive"; if (input.pressed.camera) { input.pressed.camera = false; if (!out) flip(); }
    const shops = T.phase === "shops", whole = T.phase === "full" || T.phase === "roll", reach = T.on && !whole ? OUT.beam * ease(cl((T.t - OUT.first) / 1.5)) : 0;
    // what the light touches goes; what it leaves alone comes back, sooner where nobody shines at it
    const calm = (T.on ? 0 : 1) * (v < 2 ? 1 : 0.4); let lit = 0;
    dark.tick(dt, (x, z, i) => {
        const dx = x - p.x, dz = z - p.z, a = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx), r2 = dx * dx + dz * dz, W = T.want; if (T.dead[i]) { W[0] = W[1] = W[2] = 0; return W; }
        if (reach && a > -9 && a < reach && s < 19 + a * 0.35) T.off[i] = 2.2 + F_(i) * 9; else if (T.off[i] > 0 && (calm || r2 > 1300)) T.off[i] -= dt * (calm || 0.8);
        const on = T.off[i] > 0 ? 0 : 1; if (on && r2 < 8000) lit++; W[0] = on; W[1] = shops ? on : 1; W[2] = shops ? on : 1; return W;
    }, 1.5, whole ? 0.75 : 0.22);
    T.lit = lit; T.ears.town(T, v, dt); if (T.W.mirel && !T.W.mirel.knitted) knit(T.W.mirel); T.lulu.steer = c.steerVal || 0; T.lulu.look(null); T.lulu.update(dt, { sit: true, talk: T.W.says === "lulu", wind: v * 0.4 });
    T.beam = lerp(T.beam ?? 1, T.on ? 1 : 0, 1 - Math.exp(-dt * 16)); ctx.atmos.headlights(T.beam, ctx.lights.spot ? 1 : lerp(2.6, 1.2, T.k));      // (a phone on the low setting has no real beam, only the light on the road: more of that)
    const go = n => { T.phase = n; T.pt = 0; T.run = 0; }, over = q => T.pt > q[0] && T.run > q[2] || T.pt > q[1] + Math.min(35, T.flips * 9);      // (whoever plays with the windows may)
    if (T.phase === "houses" && over(OUT.houses)) go("shops");
    else if (T.phase === "shops" && over(OUT.shops) && !(T.words && T.t - T.words < OUT.patience) && (view(p, fx, fz) > 110 || T.pt > OUT.shops[1])) { go("full"); T.off.fill(0); T.ears.full(); }
    else if (T.phase === "full" && T.pt > OUT.full) { go("roll"); T.dir = [Math.round(fx), Math.round(fz)]; const o = T.from = [p.x, p.z]; for (const b of T.rows) b.a = (b.x - o[0]) * T.dir[0] + (b.z - o[1]) * T.dir[1]; T.rows.sort((a, b) => b.a - a.a); T.far = Math.min(270, view(p, fx, fz) + 30); T.n = 0; T.ears.hush(); }
    if (T.phase === "roll") {      // everything had come back on, all at once; and now from the far end of town toward her: quick where it's far, slower the nearer it comes, and the last block is hers
        // (a front that comes down her own street, piece by piece, goes over her, and takes what is behind her last)
        const k = cl(T.pt / OUT.roll), me = (p.x - T.from[0]) * T.dir[0] + (p.z - T.from[1]) * T.dir[1], R = k < 0.86 ? lerp(T.far, me + 12, Math.pow(k / 0.86, 0.9)) : lerp(me + 12, me - 160, (k - 0.86) / 0.14); T.front = R - me;
        while (T.n < T.rows.length && T.rows[T.n].a >= R) { const b = T.rows[T.n++], dx = b.x - p.x, dz = b.z - p.z, r = Math.hypot(dx, dz); for (const i of b.c) T.dead[i] = 1; T.ears.block(r, cl((dx * -fz + dz * fx) / (r + 1), -1, 1)); if (r < 90) rumble(0.12 + (90 - r) * 0.004, 0.1, 120); }
        T.k = lerp(1, 0.55, ease(k)); if (k >= 1) { T.dead.fill(1); go("dark"); T.ears.last(); }
    }
    if (T.phase === "dark") { T.still = v < 1 ? T.still + dt : 0; T.k = lerp(T.k, ctx.lights.spot ? 0.36 : 0.42, 1 - Math.exp(-dt * 0.9)); T.skyT = e8.been() > 1 && !e8.now() ? T.skyT + dt : 0; T.L.sky = cl((T.skyT - 1.5) / 4); } e8.tick(dt);
    T.glow.position.set(ctx.camera.position.x, 175, ctx.camera.position.z); T.glow.material.uniforms.k.value = 0.5 * (T.phase === "dark" ? 0 : T.phase === "roll" ? 1 - ease(cl(T.pt / OUT.roll)) : 1);
    { const u = T.glow.material.uniforms.to.value, gx = T.face.x - c.pos.x, gz = T.face.z - c.pos.z, g = Math.hypot(gx, gz) || 1; if (T.L.sky > 0.3 && COND.sees()) T.found = true; else if (T.near > 90) T.found = false; T.way = lerp(T.way || 0, T.phase === "dark" && !T.found ? T.L.sky : 0, 1 - Math.exp(-dt * 0.8)); u.set(gx / g, 0, gz / g, 0.62 * T.way); }      // (one side of the sky is a little warmer, over the roofs, until she has seen where from; narrow and high enough to stand over the roofs from every corner, so one can steer by it)
    // her mother's window: her light finds it, it nearly goes, and it stays
    const w = T.face, wx = w.x - c.pos.x, wz = w.z - c.pos.z, r = T.near = Math.hypot(wx, wz), ahead = (wx * Math.sin(c.h) + wz * Math.cos(c.h)) / (r || 1); if (T.phase === "dark" && T.oneS && r < 27) T.close = (T.close || 0) + dt * (T.past ? OUT.again : 1); else if (T.close && r > 45) T.past = true; if (T.phase === "dark" && T.on && r < 36 && ahead > 0.3) T.touch = (T.touch || 0) + dt; const q = T.touch || 0, dip = q > 0 && q < 2.6 ? 1 - 0.9 * Math.sin(Math.min(1, q / 2.6) * Math.PI) * (0.82 + 0.18 * Math.sin(q * 31)) : 1; T.L.set(dip); T.dip = dip;      // (…and the lights off: it was never in danger)
    const cam = ctx.camera.position, d = Math.hypot(w.x - cam.x, w.z - cam.z); T.L.air.quaternion.copy(ctx.camera.quaternion); T.L.air.scale.setScalar(44 + d * 0.3); T.L.air.material.opacity = (0.3 + 0.2 * cl((d - 60) / 60)) * T.L.sky * dip * cl((d - 18) / 60);
    // how to switch the lights is shown by itself, once, when she has seen what they do
    if (!out) { const ask = T.phase === "houses" && !T.flips && T.pt > 7 || !T.on && T.phase === "dark" && T.offT > 9; H.prompt(!ctx.paused && ask && input.device !== "touch" ? glyph("camera") : ""); if (T.knob) T.knob.classList.toggle("ask", ask); }
}
const F_ = i => T.F.rnd[i];
/** How far the street goes on ahead of her (m), if she's looking along one. */
function view(p, fx, fz) { const ax = Math.abs(fx) > Math.abs(fz), a = ax ? fx : fz; if (Math.abs(a) < 0.94) return 0; const B = OUT.box; return ax ? (a > 0 ? B[2] - p.x : p.x - B[0]) : a > 0 ? B[3] - p.z : p.z - B[1]; }
function controls(ctl, dt) {
    if (!T || e8.controls(ctl, dt)) return;
    // nobody's hands on anything: after a while the car goes home by itself, slowly (1.1 does the same). At once if hers have led nowhere for so long already: whoever held the brake stood there for both, twice
    T.self = !T.stop && T.ww.tick(ctl, dt); if (T.self) return T.home2.drive(ctl, dt);
    ctl.boost = false; const c = ctx.car, p = dark.local(c.pos.x, c.pos.z), B = OUT.box;
    const out = !T.stop && turnBack(T.home2, ctl, dt, (dx, dz) => p.x < B[0] ? dx < -0.05 : p.x > B[2] ? dx > 0.05 : p.z < B[1] ? dz < -0.05 : p.z > B[3] ? dz > 0.05 : false); if (c.speed > OUT.top) ctl.throttle = 0; if (!T.stop && !out) T.ww.assist(ctl, dt);      // (two in the morning, wet, and somebody beside her who says when to brake)
    if (T.stop) { ctl.throttle = 0; ctl.brake = 1; ctl.hold = true; } else if (!out) outside(ctl, c);
}
/** Her mother's window is on, and she's driving toward it on her own street: whoever keeps the gas down comes to stand outside all the same, the first time already. (who turns off before it, or backs away, does so) */
function outside(ctl, c) {
    if (T.phase !== "dark" || e8.now() || T.L.sky < 0.3 || T.near > OUT.lies + 8) return; const fx = Math.sin(c.h), fz = Math.cos(c.h), d = (T.face.x - c.pos.x) * fx + (T.face.z - c.pos.z) * fz, far = Math.hypot(T.face.x - c.pos.x - fx * d, T.face.z - c.pos.z - fz * d); if (d < -4 || far > 25 || facing() < 0.26 || Math.abs(fx * T.spot.nx + fz * T.spot.nz) > 0.5 || !T.out && !lies(15)) return; T.out = true;
    const v = Math.sqrt(2 * OUT.eases * Math.max(0, d - 0.5)); if (c.vF > v) { ctl.throttle = 0; ctl.brake = Math.min(1, Math.max(ctl.brake, 0.12 + (c.vF - v) * 0.35)); if (c.vF < 0.5) ctl.hold = true; }
}
/** She has stopped outside: the picture comes round until the two of them sit in front of the window. */
const _e = new THREE.Vector3(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
function look(dt, cam) {
    // (while it all comes back and goes for good, the picture stands higher: one sees to the end of the street)
    const up = T.phase === "full" || T.phase === "roll" && T.front > 20 ? 1 : 0; T.lift = lerp(T.lift || 0, up, 1 - Math.exp(-dt * (up ? 0.9 : 1.6))); if (T.lift > 0.002) { cam.position.y += T.lift * 5.2; cam.position.x -= Math.sin(ctx.car.h) * T.lift * 3; cam.position.z -= Math.cos(ctx.car.h) * T.lift * 3; cam.quaternion.multiply(_q.setFromAxisAngle(_e.set(1, 0, 0), -T.lift * 0.17)); cam.updateMatrixWorld(); }
    // ("That one's on.": while she says it, the picture turns to it)
    if (T.phase === "dark" && talk.speaking() && talk.log[talk.log.length - 1] === "thatones") { T.one = 4; T.oneS = 1; } else if (T.phase === "dark" && !T.oneS && COND.sees()) { T.oneS = 1; T.one = 4; } T.one = Math.max(0, (T.one || 0) - dt); T.oneK = lerp(T.oneK || 0, T.one > 0 && !T.stop && T.near > 12 ? 1 : 0, 1 - Math.exp(-dt * 2.2)); if (T.oneK > 0.004) { _m.lookAt(cam.position, _v.set(T.L.win.position.x, cam.aspect < 1 ? 1.2 : 1.6, T.L.win.position.z), UP); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), T.oneK * 0.8); cam.updateMatrixWorld(); }
    e8.look(dt, cam); if (!T.stop) return; T.turn = Math.min(1, (T.turn || 0) + dt / 3.4); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = String(1 - cl(T.turn * 3)); const k = ease(T.turn), c = ctx.car.pos, w = T.L.win.position, dx = w.x - c.x, dz = w.z - c.z, r = Math.hypot(dx, dz) || 1, tall = cam.aspect < 1, far = 5.4, back = tall ? 0.7 : 2.6;
    _e.set(c.x - dx / r * far - Math.sin(ctx.car.h) * back, tall ? 2.9 : 2.2, c.z - dz / r * far - Math.cos(ctx.car.h) * back); _m.lookAt(_e, _v.set(w.x, tall ? 1.7 : 2.1, w.z), UP); cam.position.lerp(_e, k); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), k); const fov = cam.fov; cam.fov = lerp(fov, tall ? 44 : 29, k); cam.updateProjectionMatrix(); T.fov = fov; cam.updateMatrixWorld();
}
/** After the world has made its light for this frame: as dark as the town is. */
hook("prerender", (dt, cam) => { if (!T) return; dark.night(lerp(1, 0.55, cl((T.k - 0.3) / 0.7))); const L = ctx.lights, a = T.k * 0.72 + (T.air = lerp(T.air || 0, e8.air(), 1 - Math.exp(-dt * 0.8))) * (L.spot ? 0.3 : 0.4); L.hemi.intensity *= a; L.sun.intensity *= a; if (L.spot) { L.spot.intensity *= lerp(2.2, 0.72, cl(T.air)); } e8.moon(L, cl(T.air)); if (T.moon) T.moon.value = 0; CAR_U.uLamp.value = 0; look(ctx.paused ? 0 : dt, cam || ctx.camera); if (ctx.scene.fog) ctx.scene.fog.color.multiplyScalar(lerp(0.4, 1, T.k)); for (const m of T.cloud) { m.emissiveIntensity *= T.k * T.k; m.color.multiplyScalar(T.k); } ctx.nightlight.NL.key = T.NL * lerp(0.3, 0.7, T.k); }, 50);
export function dispose() { if (!T) return; e8.dispose(); const t = T; T = null; WN.power = null; PG.key = ""; if (ctx.foot) ctx.foot.stay = false; const tc = document.getElementById("touch"); if (tc) tc.style.opacity = ""; t.lulu.free(); t.W.mirel = null; t.ears.stop(); t.L.dispose(); for (const m of [t.glow, t.warm, ...t.dots]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); if (m.material.map && m.name === "smDots") m.material.map.dispose(); } for (const [m, [e, c]] of t.lens) { m.emissiveIntensity = e; m.color.copy(c); } for (const o of t.folk || []) o.layers.set(0); if (t.home) { t.home.o.material = t.home.old; t.home.m.dispose(); } dark.end(); if (t.knob) t.knob.remove(); ctx.nightlight.NL.key = t.NL; ctx.atmos.headlights(1); H.prompt(""); if (ctx.town.active) ctx.town.leave("warp"); }

// ── what one hears ── (sounds that are there already, in places with names: the sound's author puts their own in)
function ears() {
    const M = X.mouth(); let hum = 1, to = 1, last_ = -9; X.load("town");
    return {
        /** the town breathing: refrigerators, transformers, a drip; it goes with the light */
        town(t, v, dt) { M.tick(); hum = lerp(hum, to, 1 - Math.exp(-dt * 1.4)); const k = cl(v / 14); M.to("tires-wet", k * 0.34, { tc: 0.2, rate: lerp(0.7, 0.95, k) }); M.to("lamp-hum", 0.34 * hum * cl((t.lit || 0) / 160, 0.12, 1), { tc: 0.7, hz: 900 }); M.to("room-night", 0.5 * hum, { tc: 0.8, wide: 1 }); },
        knob(on) { M.play("lamp-joint", { vol: 0.5, rate: on ? 1.5 : 1.25 }); },
        /** one block goes, so far away, on that side */
        block(r, pan) { const now = ctx.time; if (now - last_ < 0.16) return; last_ = now; M.play("bulb-click", { vol: 0.16 + 0.75 * cl(1 - r / 330), pan, rate: lerp(0.62, 0.42, cl(1 - r / 330)), hz: lerp(5200, 700, cl(r / 330)) }); to = cl(r / 380); },
        door(open) { M.play(open ? "door-open" : "door-shut", { vol: 0.8 }); }, slide() { M.play("lamp-joint", { vol: 0.5, rate: 0.6, pan: -0.5 }); }, click() { M.play("bulb-click", { vol: 0.5, rate: 1.3, pan: -0.5 }); },
        full() { to = 1.25; }, hush() { to = 0.9; }, last() { to = 0; },
        stop() { M.stop(0.8); },
    };
}
export const COND = {
    /** The first houses have gone out, and she has looked back at them (or it's too late for that: whoever plays with the switch, or has it all behind her, hears nothing about it). While they talk the town waits with coming back on. */
    wentout: () => !!T && (T.flips > 0 || !["houses", "shops"].includes(T.phase) || T.t > OUT.words && T.on && T.off.some(q => q > 0)),
    sawthem: () => { const y = !!T && !T.flips && T.on && COND.beforefull(); if (y) T.words = T.t; return y; }, beforefull: () => !!T && (T.phase === "houses" || T.phase === "shops"),
    ...e8.COND, alldark: () => !!T && T.phase === "dark" && T.pt > 3.4, sees: () => !!T && T.phase === "dark" && !e8.now() && T.L.sky > 0.3 && (T.near < 25 || (T.near < OUT.lies || T.near < 60 && inView()) && facing() > 0.26 && lies(T.near < OUT.lies ? 9 : 3)), outhome: () => !!T && T.phase === "dark" && T.near < 27 && (ctx.car.speed < 1.2 || T.close > OUT.close), played: () => !!T && T.phase === "houses" && T.t > 45 && T.flips > 4, playsordark: () => COND.played() || COND.alldark(),
};
/** How squarely one looks at the pane itself, not only at its light on the street (1: right in front of it). */
/** Nothing stands between her and what falls out of the window, so far (m) in front of it. */
const lies = far => !blocksSight(ctx.car.pos.x, ctx.car.pos.z, T.face.x + T.spot.nx * far, T.face.z + T.spot.nz * far);
const facing = () => { const dx = ctx.car.pos.x - T.face.x, dz = ctx.car.pos.z - T.face.z; return (dx * T.spot.nx + dz * T.spot.nz) / (Math.hypot(dx, dz) || 1); };
function inView() { _v.copy(T.L.win.position).project(ctx.camera); return _v.z < 1 && Math.abs(_v.x) < 0.8 && _v.y < 0.6 && _v.y > -0.6; }
export const ACT = { ...e8.ACT, tstop: () => { if (T) T.stop = true; }, outsaid: () => { if (T) T.words = 0; } };
export const now = () => T;
