// features/fivemin/behind.js — 6.1, EVERYBODY OUT, the third of its four pictures (chapter 6): behind the others. The highway at dusk, in the rain; on the left the sea stands as high as the road. Ahead the neighbor's station wagon with Ima and Dina in it, and further on the taillights of
// everybody else. The radio says something. It's hers to drive (the road of chapter 1, nightroad.js). Whoever doesn't: the car rolls along behind the others by itself. Nobody is lost: they wait for whoever is slow, and nobody overtakes.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as X from "./sound.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as stage from "./stage.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as EV from "./evening.js";
import { makeRoad } from "./nightroad.js";
import { wipers } from "./wipers.js";
import { towed } from "./ringcars.js";
import { gfx } from "../../core/quality.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, tau = (dt, r) => 1 - Math.exp(-dt * r);
/** from: where it begins (m along the road; down from there, toward the light) · gap: how far ahead the wagon is; near, far: when it hurries, when it waits · v: how fast (m/s) · alone: so long with no foot on the gas, then the car follows · long: how long it takes (s) */
export const BEHIND = { from: 16460, gap: 16, near: 11, far: 34, v: 19, alone: 0.5, long: 16.5, turn: 0.52 };
const AHEAD = [["minivan", "#7a3b36", 34], ["sedan", "#8d949c", 58], ["suv", "#30343c", 92], ["sedan", "#c9ccc8", 118], ["wagon", "#3e5f86", 158], ["minivan", "#54705a", 205], ["sedan", "#b7a27a", 262]];
let N = null; export const now = () => N;
const _p = {}, _a = new THREE.Vector3(), _b = new THREE.Vector3(), road = () => ctx.world.highway;
export const need = () => { X.load("out"); return Promise.all([F.luluReady(), F.streetReady(), FOLK.ready("ima", "dina")]); };
function make(W) {
    const low = gfx.tier === "low", R = W.road = makeRoad({ ...stage.AT, after: true, sea: -0.16, rough: 0.30, drops: 0.6 }), own = g => { g.traverse(o => { if (o.isMesh) R.set.own(o.geometry, ...[].concat(o.material)); }); return g; }, c = ctx.car, sc = R.set.scene;
    // the neighbor's: Dina has turned round, on her knees, her chin on the back of the seat
    const w = EV.wagon("#3f7f78"); sc.add(w.g); R.set.own(...w.own); w.lights(1); const D = F.dina(), I = FOLK.ima(), man = FOLK.neighbor(1); D.pose("want", 0); D.feel("calm"); I.pose("sit", 0); I.feel("worried"); man.pose("sit", 0); sit(w.g, D, 0.40, 1.03, -1.62, PI); sit(w.g, I, -0.12, 1.03, -1.10, 0); sit(w.g, man, 0.40, 1.05, 0.02, 0); R.set.own(D.own, I.own, man.own);
    const list = low ? AHEAD.slice(0, 5) : AHEAD, cars = EV.convoy(sc, list), beam = EV.farBeam(), eye = EV.halo("#ffe9bd", 9); sc.add(beam.m, eye); own(beam.m); own(eye); const wip = wipers(), tied = towed(low); sc.add(tied.cart); own(tied.cart);
    const v = BEHIND.v * 0.75; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; R.cut();
    N = { W, R, w, folk: [D, I, man], D, cars, list, beam, eye, wip, tied, t: 0, s: c.s - BEHIND.gap, v, idle: 9, over: false, spin: 0.4, say: 2.6, log: [], M: X.mouth() }; thumbs.pedals(true);
    return { tick, controls, dispose() { const n = N; N = null; n.M.stop(0.6); n.wip.free(); n.tied.free(); n.cars.free(); X.free("out"); thumbs.pedals(false); } };
}
/** The neck bone goes to where it says (in the car's own metres) */
function sit(car, f, x, y, z, h) { EV.inACar(f); car.add(f.obj); f.obj.rotation.y = h; f.update(0, { sit: true }); f.obj.updateMatrixWorld(true); const n = car.worldToLocal(f.B.head.getWorldPosition(new THREE.Vector3())); f.obj.position.set(x - n.x, y - n.y, z - n.z); }
function controls(ctl) {
    if (!N) return; const c = ctx.car, gap = c.s - N.s, gas = ctl.throttle > 0.06, brake = ctl.brake > 0.06; N.idle = gas || brake ? 0 : N.idle + 1 / 60;
    if (N.idle > BEHIND.alone) { const want = N.v + (gap - BEHIND.gap) * 0.5; if (c.vF < want) ctl.throttle = cl((want - c.vF) * 0.35, 0, 0.9); else if (c.vF > want + 1.5) ctl.brake = cl((c.vF - want) * 0.08, 0, 0.5); }
    // (nobody gets past them, and nobody runs into them)
    const most = N.v + Math.max(0, (gap - BEHIND.near) * 0.9); if (c.vF > most) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, cl((c.vF - most) * 0.14, 0, 0.8)); }
}
function tick(dt) {
    const c = ctx.car, R = N.R, t = N.t += dt, gap = c.s - N.s, want = BEHIND.v * (1 + 0.05 * Math.sin(t * 0.7)) * cl(1.15 - (gap - BEHIND.gap) / (BEHIND.far - BEHIND.gap) * 0.75, 0.25, 1.3), was = N.v; N.v = lerp(N.v, want, tau(dt, 1.1)); N.s -= N.v * dt; if (gap < 9) N.s = c.s - 9;
    const put = (s, d, o) => { road().point(s, d, o); return o.h + PI; }, h = put(N.s, -1.9, _p), g = N.w.g; g.position.set(_p.x, 0.012 * Math.sin(t * 6.1), _p.z); g.rotation.set(-(N.v - was) / Math.max(dt, 1e-3) * 0.004, h, Math.sin(t * 1.6) * 0.007); N.w.lights(1, cl((was - N.v) * 30)); const cam = R.set.camera;
    N.list.forEach(([, , ahead], i) => { const s = N.s - ahead - 5 * Math.sin(t * 0.21 + i); const y = put(s, -1.9 + 0.12 * Math.sin(i * 3), _p); N.cars.put(i, _p.x, 0, _p.z, y, { brake: Math.max(0, Math.sin(t * 0.55 - i * 0.9)) ** 4, t }); }); N.cars.done();
    N.tied.go({ x: c.pos.x, z: c.pos.z, h: c.h, v: c.speed }, dt, 0); if (N.tied.C.squeak && c.speed > 1) N.M.play("cart-wet", { vol: 0.16, rate: 1.06 }); N.wip.tick(dt, true); for (const f of N.folk) { if (f === N.D) f.look(c.obj); f.update(dt, { sit: true }); }
    // dusk: the sky still has a little light in it, and so has everything that's wet
    R.U.uFlash.value += 0.060; R.set.hemi.intensity = 0.95; R.spot.intensity = 26; /* (they're close ahead: her headlights would make them white) */ R.set.sun.intensity = 0.5; R.set.sun.position.set(c.pos.x + 20, 26, c.pos.z + 8); R.set.sun.target.position.copy(c.pos);
    // far ahead the light goes round. When it comes this way, one sees it
    { const f = R.far, k = f.scale.x, top = _a.set(f.position.x, 26.4 * k, f.position.z), sp = N.spin += BEHIND.turn * dt, dx = Math.sin(sp), dz = Math.cos(sp), to = _b.set(top.x + dx * 330 * k, 20 * k, top.z + dz * 330 * k), x = cam.position.x - top.x, z = cam.position.z - top.z, l = Math.hypot(x, z) || 1, face = (dx * x + dz * z) / l; N.beam.aim(top, to, 16 * k, 0.20 + 0.25 * Math.max(0, face), cam); N.eye.position.copy(top); N.eye.k = 0.35 + 1.6 * Math.max(0, face) ** 8; }
    if (N.say != null && t > N.say) { N.say = null; N.log.push("radio"); void talk.say("annoyed"); }
    N.M.tick(); N.M.to("rain-roof", 0.20, { tc: 0.4 }); if (t > BEHIND.long && !talk.speaking()) N.over = true;
}
export const COND = { behindall: () => !N || N.over }, ACT = { /** Up the last hill, out of the picture */ behindfar: () => stage.fade(1, 0.8) }, PLACES = { behindthem: { need, make } }, SETS = {};
export const BEATS = [{ id: "behindthem", cut: true, from: { place: "behindthem", mirel: "none", car: { s: BEHIND.from, d: -1.9, dir: -1 } }, steps: [["until", "behindall"], ["do", "behindfar"]] }];
