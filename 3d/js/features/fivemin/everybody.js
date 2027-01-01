// features/fivemin/everybody.js — 6.1, EVERYBODY OUT, the first two of its four pictures (chapter 6; state "smOut"; opened by itself with try=out). Noon: a milk truck on the wet highway, and Lulu asleep between the cans, the cart on the roof.
// Then Thursday, evening, Midwood: a low orange sun under black clouds, the first drops, water along the kerbs, and people who carry to their cars what one can't leave. Ima and Dina sit in the back of a neighbor's car. Lulu ties the cart on, and says a sentence she'll be reminded of.
// ✋ Drive. Whoever doesn't: after OUT.alone seconds she drives off by herself. How it goes on: lastrise.js (what one sees from the last hill).
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { fade } from "./stage.js";
import * as CARD from "./card.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as EV from "./evening.js";
import { promptAt } from "./night.js";
import { faces } from "./guard.js";
import { makeHome, NEED, H } from "./homeset.js";
import { DUSK, SUN } from "./dusk.js";
import { towed } from "./ringcars.js";
import { cartModel, cartReady } from "./cartmodel.js";
import { nearCarsMesh, setShapeAt } from "../town/carshape.js";
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = new V(), _b = new V(), _m = new THREE.Matrix4(), UP = new V(0, 1, 0), Y = -H.step;
/** car: where hers stands (x; all of them look down the street, toward −x) · wagon: the neighbor's · lane: where one drives (z) · noon: how long one sees the milk truck, how fast it goes (m/s) · alone: so long till she drives off by herself */
export const OUT = { car: 4, wagon: -3.5, park: H.kerb + 1.2, lane: 15.0, noon: 5.4, v: 15, alone: 5 };
let N = null; export const now = () => N;
Object.assign(X.NEEDS, { out: ["truck-old", "tires-dry", "tires-wet", "gull-call", "rain-roof", "rain-ground", "rain-her", "water-run", "strap", "rope-creak", "rope-tied", "door-shut", "engine-idle", "starts-up", "cart-wet", "wind-low"] });
export const need = () => { X.load("out"); return Promise.all([F.luluReady(), F.streetReady(), ensureModels(NEED), cartReady()]); };

// ───────────── pictures ───────────── t upright, w sideways: [from, to, how wide]; drift: metres a second the lens goes along
const SHOT = {
    noon: { t: [[1.75, 2.95, -6.3], [0.02, 1.92, 0.2], 46], w: [[2.7, 2.45, -5.4], [0.15, 2.02, 0.3], 38], drift: [-0.10, 0.02, 0.06] },
    street: { t: [[10.6, 1.72, 17.2], [0.6, 0.90, 13.6], 52], w: [[10.9, 1.45, 17.4], [0.6, 1.10, 13.9], 34], drift: [-0.05, 0, 0] },
    dina: { t: [[-0.05, 1.10, 16.1], [-2.50, 0.98, 13.7], 36], w: [[0.05, 1.05, 16.1], [-2.45, 0.98, 13.7], 25], k: 0.9 },
    lulu: { t: [[5.35, 1.18, 16.0], [6.18, 0.78, 12.6], 44], w: [[5.2, 1.12, 16.1], [6.05, 0.86, 12.6], 30], k: 0.9 },
    wheel: { goes: 0.45, t: [[11.2, 2.05, 15.0], [1.5, 0.45, 12.72], 49], w: [[10.8, 1.60, 16.3], [1.2, 0.70, 13.35], 33] },
};
const cut = name => { N.shot = name; N.st = 0; N.log.push(name); };
function view(cam) {
    const up = cam.aspect < 1, s = SHOT[N.shot]; if (!s) return; const [f, to, fov] = s[up ? "t" : "w"], d = s.drift || [0, 0, 0], t = N.st; _a.set(f[0] + d[0] * t + Math.sin(N.t * 0.6) * 0.012, f[1] + d[1] * t + Math.sin(N.t * 0.83) * 0.012, f[2] + d[2] * t); _b.set(...to); if (s.goes) _b.x += Math.max(-9, N.me.x - OUT.car) * s.goes, _b.z += (N.me.z - OUT.park) * 0.6; _m.lookAt(_a, _b, UP); cam.position.copy(_a); cam.quaternion.setFromRotationMatrix(_m); cam.fov = fov; cam.near = 0.1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
// ───────────── time ───────────── (the story's own: a pause stops it)
const when = (fn, max = 1e9) => new Promise(res => N && N.w.push({ fn, max, t: 0, res })), wait = s => when(() => false, s);

// ───────────── noon ─────────────
function makeNoon() {
    const set = makeSet({ light: "day", sky: "#a9c8dc" }), low = gfx.tier === "low", g = EV.milkTruck(), road = EV.noonRoad(set), L = F.lulu(); set.camera.far = 900; set.keyLevel = 0; set.hemi.color.set("#d6e6f2"); set.hemi.groundColor.set("#77705f"); set.hemi.intensity = 1.25; set.sun.color.set("#ffe9c6"); set.sun.intensity = 2.5; set.sun.position.set(-9, 11, -6);
    { const c = set.sun.shadow.camera; Object.assign(c, { left: -5, right: 5, top: 5, bottom: -5 }); c.updateProjectionMatrix(); } if (low) set.sun.castShadow = false;
    g.traverse(o => { if (o.isMesh) set.own(o.geometry, o.material); }); set.own(...road.own); set.scene.add(g); const C = cartModel(); C.gold.position.y = 0.44; C.gold.scale.set(0.232, 0.289, 0.363); C.g.position.set(0, EV.BED.roof[0], EV.BED.roof[1]); C.g.rotation.y = 0.06; g.add(C.g);
    // (what the truck throws on the wet road)
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 7.6).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;void main(){vec2 q=pow(abs(v),vec2(3.));gl_FragColor=vec4(.01,.012,.018,.62*(1.-smoothstep(.25,1.,q.x+q.y)));}" })); sh.position.set(0, 0.012, 0); set.scene.add(sh); set.own(sh.geometry, sh.material);
    L.glasses(false); L.pose("floor", 0); L.feel("asleep"); L.obj.position.set(0, EV.BED.y, 0.10); L.obj.rotation.y = PI; g.add(L.obj); L.update(0, { sit: true, mood: "asleep" }); faces(set.camera);
    return { set, g, road, L, C, dispose() { L.free(); C.g.removeFromParent(); C.g.traverse(o => { if (o.isMesh && !o.geometry.userData.kept && !(o.material.userData || {}).shared) o.geometry.dispose(); }); set.dispose(); } };
}
function noon(dt) {
    const Q = N.noon, t = N.t; Q.road.tick(dt, OUT.v); const g = Q.g; g.position.y = 0.012 * Math.sin(t * 9.1) * Math.sin(t * 2.3); g.rotation.x = 0.006 * Math.sin(t * 5.3); g.rotation.z = 0.010 * Math.sin(t * 2.1); Q.L.update(dt, { sit: true, mood: "asleep" }); Q.L.obj.rotation.z = 0.03 * Math.sin(t * 2.1 + 0.6); view(Q.set.camera);
    N.M.to("truck-old", 0.34, { tc: 0.3 }); N.M.to("tires-wet", 0.30, { tc: 0.3 }); if (!N.gull && t > 2.2) { N.gull = true; N.M.play("gull-call", { vol: 0.22, pan: -0.5 }); }
}

// ───────────── evening ─────────────
/** Somebody on the way, with something. path: [[x, z], …] */
function walker(f, x, z, h, path, v, how) { const S = N.S; f.obj.position.set(x, Y, z); f.obj.rotation.y = h; S.out.add(f.obj); f.soaked && f.soaked(true); const p = { f, x, z, h, path: path.map(q => q.slice()), top: v, v: 0, how }; f.update(0.03, {}); N.folk.push(p); return p; }
function walks(p, dt) {
    const q = p.path[0]; let want = 0; if (q && N.phase !== "noon") { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); want = p.top; p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 4); const s = Math.min(d, p.v * dt); if (d > 1e-4) { p.x += dx / d * s; p.z += dz / d * s; } if (d - s < 0.05) p.path.shift(); }
    p.v = lerp(p.v, want, tau(dt, 5)); p.f.obj.position.set(p.x, Y, p.z); p.f.obj.rotation.y = p.h; if (p.how) p.how(p, dt); p.f.update(dt, { walk: p.v < 0.06 ? 0 : p.v, look: p.up || 0, turn: 0 });
}
/** A point as somebody sees it who stands at p: x to the left, z in front */
const at = (p, x, y, z, o = new V()) => { const s = Math.sin(p.h), c = Math.cos(p.h); return o.set(p.x + c * x + s * z, Y + y, p.z - s * x + c * z); };
const palm = (v, left, g = 0.2) => ({ x: v.x, y: v.y, z: v.z, w: 1, left, g });
const seat = EV.seatIn;
function makeStreet() {
    const S = makeHome({ bare: true, dusk: DUSK }), low = gfx.tier === "low", own = g => { g.traverse(o => { if (o.isMesh) S.set.own(o.geometry, ...[].concat(o.material)); }); return g; }; S.inn.visible = S.frame.visible = false; S.out.visible = true; S.inside = false; S.next = 1e9; S.set.scene.fog.color.set("#8a4526"); S.set.scene.fog.near = 26; S.set.scene.fog.far = 190; S.rain.geometry.setDrawRange(0, low ? 160 : 340);      // (the first drops)
    // (in some of the houses there's still a light on)
    S.out.traverse(o => { if (o.isInstancedMesh && o.material.name === "Window" && !N.lit) { N.lit = true; o.material.emissive.set("#c98a48"); o.material.emissiveIntensity = 0.55; } });
    const L = N.L = F.lulu(); L.glasses(false); const lamps = [H.lampAt, H.lamp, H.lampY + Y, H.lampZ + 1.9]; for (const w of [EV.gutter(S.U, -70, 60, H.kerb + 0.02, 1.35, Y + 0.022, lamps), EV.gutter(S.U, -70, 60, H.far - 0.02, -1.35, Y + 0.022, [H.lampAt + 11.5, H.lamp, H.lampY + Y, H.far + 0.4])]) S.out.add(own(w));
    // her car, and the cart behind it
    S.carAt(OUT.car, -1); S.near(OUT.car - 6, 14); S.lights(false); const T = N.tied = towed(low); own(T.cart); S.out.add(T.cart); Object.assign(N, { S, me: { x: OUT.car, z: OUT.park, h: -PI / 2, v: 0 }, wag: { x: OUT.wagon, z: OUT.park, h: -PI / 2, v: 0 } }); T.go({ ...N.me, h: -PI / 2 }, 0, Y);
    // the neighbor's: he drives, somebody sits beside him; in the back, by the window, Dina, and Ima, and somebody's aunt
    const W = N.wagon = EV.wagon("#3f7f78"); S.out.add(W.g); S.set.own(...W.own); W.g.position.set(N.wag.x, Y, N.wag.z); W.g.rotation.y = N.wag.h; W.g.updateMatrixWorld(true);
    const D = N.dina = F.dina(), I = N.ima = FOLK.ima(); if (!D.def.poses.out) D.def.poses.out = { ...D.def.poses.lean, hips: [0, 0.02, -0.10], fL: [0.060, 0, -0.16, 0, 0.3], fR: [-0.060, 0, -0.18, 0, 0.3] }; D.pose("out", 0); D.feel("please"); seat(W.g, D, 0.84, 1.07, -1.02, 2.05); I.pose("sit", 0); I.feel("worried"); seat(W.g, I, 0.16, 1.03, -1.12, 0.35); const rest = [[1, 0.40, 1.05, 0.02, 0], [4, -0.42, 1.03, -1.10, -0.2]]; if (!low) rest.push([0, -0.42, 1.03, 0.02, 0]); N.in = [D, I, ...rest.map(([i, x, y, z, h]) => { const f = F.neighbour(S.set, i); f.pose("sit", 0); f.soaked(false); return seat(W.g, f, x, y, z, h); })]; S.set.own(D.own, I.own);
    // the mattress goes over the street, on two heads
    const mat = own(EV.mattress()); S.out.add(mat); const roof = who => (p => { const f = p.f, y = 1.66; f.hand = palm(at(p, 0.27, y, 0.04), true, 0.05); f.hand2 = palm(at(p, -0.27, y, 0.04), false, 0.05); }), a = walker(F.neighbour(S.set, 3), 0.55, 9.6, 0, [[0.45, 14.0], [-1.6, 17.6], [-3.6, 19.6]], 0.86, roof()), b = walker(F.neighbour(S.set, 5), 0.55, 8.25, 0, [[0.50, 13.6], [-1.3, 17.1], [-3.0, 18.6]], 0.86, roof()); N.mat = { m: mat, a, b };
    // the man in the bathrobe with the bird, Fraidy with the pot
    const cage = own(EV.cage()); S.out.add(cage); walker(F.bathrobe(S.set), -2.9, 14.9, PI / 2, [[1.4, 15.3], [7, 17.6], [14, 18.6]], 0.80, p => { const h = at(p, 0.36, 0.98, 0.16); p.f.hand2 = palm(h, true, 0.9); cage.position.set(h.x, h.y + 0.02, h.z); cage.rotation.set(0.05 * Math.sin(N.t * 3.1), p.h, 0.06 * Math.sin(N.t * 2.7)); cage.tick(N.t); }); const pot = own(EV.pot()); S.out.add(pot); walker(F.fraidy(S.set), -0.4, 10.5, PI / 2, [[9.0, 10.5], [18, 10.6]], 0.98, p => { p.f.hand = palm(at(p, 0.17, 0.86, 0.26), true, 0.25); p.f.hand2 = palm(at(p, -0.17, 0.86, 0.26), false, 0.25); at(p, 0, 0.77, 0.31, pot.position); pot.rotation.y = p.h; });
    // two who are already on their way
    const cars = N.cars = nearCarsMesh(3, false, { solid: true }); cars.frustumCulled = false; S.out.add(cars); [["minivan", "#7a3b36"], ["sedan", "#8d949c"], ["suv", "#30343c"]].forEach(([k, c], i) => { setShapeAt(cars, i, k); cars.setColorAt(i, new THREE.Color(c)); }); cars.count = 3; N.far = [-24, -33, -46].map((x, i) => ({ x, z: OUT.lane, red: [-1, 1].map(s => { const q = EV.halo("#ff3a24", 0.8); q.userData.s = s; S.out.add(own(q)); return q; }) }));
    // Lulu by the cart: she gives the rope one last pull
    const Q = L.def.poses; if (!Q.ties) Q.ties = { ...Q.breath, head: [-0.10, 0, 0.04], L: { h: [0.070, 0.660, 0.370], e: [1, 0, -0.5], f: [-0.55, -0.45, 0.70], p: [-0.30, -0.80, -0.5], g: 0.85, th: 0.8 }, R: { h: [-0.070, 0.690, 0.350], e: [-1, 0, -0.5], f: [0.55, -0.45, 0.70], p: [0.30, -0.80, -0.5], g: 0.85, th: 0.8 }, live(S, t) { const q = t % 1.7 / 1.7, k = Math.sin(PI * cl(q / 0.55)) ** 2; S.L.h[1] += 0.13 * k; S.R.h[1] += 0.15 * k; S.L.h[0] += 0.10 * k; S.R.h[0] -= 0.10 * k; S.chest[0] -= 0.08 * k; S.turn[0] -= 0.05 * k; } };
    S.out.add(L.obj); L.obj.position.set(OUT.car + 2.34, Y, OUT.park - 0.62); L.obj.rotation.y = 0; L.pose("ties", 0); L.update(0, {}); faces(S.set.camera); S.snd.at("street"); return S;
}
/** A car goes: x toward −x, out of its place into the lane */
function rolls(c, from, want, dt) { c.v = lerp(c.v, want, tau(dt, 0.9)); const k = q => OUT.park + (OUT.lane - OUT.park) * ease((from - q) / 10); const x = c.x - c.v * dt; c.x = x; c.z = k(x); c.h = Math.atan2(-1, (k(x - 0.4) - k(x)) / 0.4); }
function street(dt, hand) {
    const { S, L, me, wag, tied: T, wagon: W } = N, t = N.t; if (N.away) rolls(wag, OUT.wagon, 3.6, dt); if (N.goes) { rolls(me, OUT.car, 5.2, dt); }
    W.g.position.set(wag.x, Y + 0.006 * Math.sin(t * 21), wag.z); W.g.rotation.y = wag.h; W.lights(1, N.away ? 0 : 0.8); S.car.position.set(me.x, Y, me.z); S.car.rotation.y = me.h; S.U.uCar.value.set(me.x, -1, me.z, 0); T.go({ x: me.x, z: me.z, h: me.h, v: me.v }, dt, Y); if (T.C.squeak && me.v > 0.3) N.M.play("cart-wet", { vol: 0.34, rate: 0.95 + 0.1 * cl(me.v / 6) }); if (N.goes || N.key) { S.lights(true, 0.3); const s = S.spot; s.intensity = 15; s.position.set(me.x - 2, 0.75, me.z); s.target.position.set(me.x - 22, 0.9, me.z); }
    N.far.forEach((q, i) => { q.x -= (N.away ? 3.4 : 1.1) * dt; _m.makeRotationY(-PI / 2).setPosition(q.x, Y, q.z); N.cars.setMatrixAt(i, _m); for (const h of q.red) { h.position.set(q.x + 2.5, Y + 0.85, q.z + 0.7 * h.userData.s); h.k = 0.9 + 0.5 * Math.max(0, Math.sin(t * 0.8 + i * 2)); } }); N.cars.instanceMatrix.needsUpdate = N.cars.instanceColor.needsUpdate = true; N.cars.geometry.attributes.ishape.needsUpdate = true;
    for (const p of N.folk) walks(p, dt); { const { m, a, b } = N.mat; m.position.set((a.x + b.x) / 2, Y + 1.80 + 0.012 * Math.sin(t * 5), (a.z + b.z) / 2); m.rotation.set(0.02 * Math.sin(t * 2.6), Math.atan2(a.x - b.x, a.z - b.z), 0.03 * Math.sin(t * 2.1)); }
    const who = talk.speaking(); N.dina.look(L.B.head); N.ima.look(N.shot === "dina" ? _a.set(wag.x + 6, 1.1, wag.z + 3).clone() : L.B.head); for (const f of N.in) f.update(dt, { sit: true, talk: f === N.dina && who === "dina" });
    L.update(dt, { sit: !!N.sat, idle: false, talk: who === "lulu", wind: N.goes ? 3 : 1 });
    view(S.set.camera); S.wind = 0.3 + 0.15 * Math.sin(t * 0.6); S.near(OUT.car - 6, 14); S.update(dt);
    // (the sun stands at the end of the street, and shines up it; from the other side comes what the clouds give back)
    { const c = S.set.camera, s = S.set.sun, h = S.set.hemi; h.color.set("#8f86a8"); h.groundColor.set("#7a4a30"); h.intensity = 1.15 * ((SHOT[N.shot] || {}).k || 1); s.color.set("#ff9a4c"); s.intensity = 2.7; s.target.position.set(c.position.x - 6, 0.8, c.position.z - 3); s.position.copy(s.target.position).addScaledVector(SUN, 30); s.position.y += 2.5; s.position.z += 6; } S.U.uWho.value.forEach((v, i) => { const p = N.folk[i]; if (p) v.set(p.x, p.z); else if (i === N.folk.length && !N.sat) v.set(L.obj.position.x, L.obj.position.z); else v.set(0, -99); });
    N.M.to("truck-old", 0, { tc: 0.2 }); N.M.to("tires-wet", N.goes ? 0.3 * cl(me.v / 5) : 0, { tc: 0.3 }); N.M.to("rain-ground", 0.30, { tc: 0.4, wide: 1 }); N.M.to("water-run", 0.26, { tc: 0.5 }); N.M.to("engine-idle", N.shot === "dina" ? 0.20 : 0.10, { tc: 0.3 }); if (N.sat) A.updateEngine(me.v, N.goes ? 0.3 : 0, 0, 0, false, true);
    if (N.asks != null) { N.asks += dt; N.want = N.asks > 0.5; if (N.want && hand) { N.gave = true; N.asks = null; N.want = false; } }
}

// ───────────── what happens ─────────────
/** (whoever leaves in the middle: it ends there. Nothing that comes later belongs to anybody) */
const GONE = {};
async function plays(n) {
    const on = async p => { const r = await p; if (N !== n) throw GONE; return r; };
    cut("noon"); if (!n.free) void fade(0, 1.1); CARD.chapter("6 · BIG WATER"); await on(wait(OUT.noon)); await on(fade(1, 0.6)); n.noon.dispose(); n.noon = null; n.phase = "street"; n.S.set.show(); cut("street"); void fade(0, 0.8); await on(wait(4.4));
    cut("dina"); await on(wait(0.45)); await on(talk.say("youcoming")); await on(wait(0.25));
    cut("lulu"); await on(wait(0.55)); n.M.play("strap", { vol: 0.5 }); await on(wait(0.55)); n.L.pose("stand", 0.4); n.L.look(n.dina.B.head); n.turnTo = -0.95; await on(wait(0.35)); n.L.act("wave", 2.4); await on(talk.say("rightbehind")); await on(wait(0.7));
    // the others drive off; she's at the wheel
    n.away = true; n.sat = true; F.atWheel(n.L, n.S.car); n.key = true; n.M.play("door-shut", { vol: 0.6 }); n.dina.pose("want", 0); n.dina.feel("calm"); seat(n.wagon.g, n.dina, 0.40, 1.03, -1.58, PI); cut("wheel"); n.phase = "ready"; await on(wait(0.4)); n.M.play("starts-up", { vol: 0.5 }); n.asks = 0; const by = await on(when(() => n.gave, OUT.alone)); n.asks = null; n.want = false; n.log.push(by ? "drive" : "drives by herself"); n.phase = "goes"; n.goes = true; await on(wait(2.7)); await on(fade(1, 0.7)); n.log.push("over"); n.over = true; if (n.empty) n.empty();
}
export function enter({ free = false, empty = null } = {}) {
    HUD.prompt(""); N = { free, empty, M: X.mouth(), t: 0, st: 0, w: [], log: [], phase: "noon", shot: "", folk: [], want: false }; makeStreet(); N.noon = makeNoon(); N.S.set.hide(); A.setMusic(null); setState("smOut"); plays(N).catch(e => { if (e !== GONE) throw e; });
}
registerState("smOut", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); (N.noon ? N.noon.set : N.S.set).show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); HUD.prompt(""); const n = N; N = null; for (const r of n.w) r.res(false); CARD.clear(); n.M.stop(1); if (n.noon) n.noon.dispose(); n.L.free(); n.tied.free(); n.cars.geometry.dispose(); n.cars.dispose(); n.S.dispose(); X.free("out"); A.updateEngine(0, 0, 0, 0, false, false); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smOutHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });
function tick(dt, Pr) {
    const hand = !!(Pr.interact || Pr.confirm); N.t += dt; N.st += dt; for (const r of [...N.w]) { r.t += dt; const y = r.fn(); if (y || r.t >= r.max) { N.w.splice(N.w.indexOf(r), 1); r.res(!!y); } }
    if (N.turnTo != null && !N.sat) { const o = N.L.obj; o.rotation.y += wrap(N.turnTo - o.rotation.y) * tau(dt, 6); } if (N.phase === "noon") { if (N.noon) noon(dt); } else street(dt, hand); N.M.tick(); if (N.free) { talk.tick(dt); CARD.tick(dt); }      // (in the story run.js and stage.js do)
    thumbs.one(); thumbs.pedals(false); thumbs.stick("soft"); if (N.want && !ctx.paused) promptAt(glyph("interact"), _a.set(N.me.x, 0.62, N.me.z), N.S.set.camera, 40); else HUD.prompt("");
}
export const COND = {}, ACT = { /** The scene plays itself, to its end. */ outover: () => new Promise(res => { const n = N; if (!n || n.over) res(); else n.empty = res; }) }, PLACES = {}, SETS = { everybody: { need, enter: () => enter() } };
export const BEATS = [{ id: "everybody", cut: true, from: { set: "everybody", mirel: "none" }, steps: [["do", "outover"]] }];
