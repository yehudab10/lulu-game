// features/athome/carspot.js — SIX THIRTY-EIGHT (season 2, chapter 4: 4.2; docs/next/home/platz.md), place "carspot": a full street in front of an apartment house, one spot free, and Lulu is the car that's in it. By itself: storymode.html?storymode=1&try=carspot
// What happens is carspotrules.js; here is what one sees. She drives toward the lens (or one wouldn't see her face). Stick or keys, as the picture has it: down is forward, up is back, to the sides is round; ✋ gives a honk back. Whoever does nothing: Platz stands there, and she's an excellent car.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as FOLK from "../fivemin/people.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { hideTagged } from "../town/kit.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import { Evening } from "./evetown.js";
import { Spot, HER, CARS, lens } from "./carspotrules.js";
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), both = f => ({ L: f(1), R: f(-1) });
/** the middle of the spot, in the town's own meters (the west curb of Ocean Avenue, before Avenue K: apartment houses) · clears: whose place it was · time: 6:38 · front: so much further on the one in front stands now · platz: where she stands at the curb */
export const CS = { at: [166.9, 118.4], clears: 3, time: 0.40, bright: { hemi: 1.45, sun: 1.15 }, front: 0.8, platz: [-1.8, -3.4, 0.5], curb: 0.14 };
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu"), readyPlatz("all")]);
/** What she does with her body: st: { v, turn, honk, back } (Lulu's own meters: the ground is 0) */
function carish(L, st) {
    const O = L.def.poses.stand; L.def.poses.acar = { ...O, L: { ...O.L }, R: { ...O.R }, spine: [0.04, 0, 0], chest: [0.03, 0, 0], head: [-0.02, 0, 0], ...both(g => ({ h: [g * 0.60, 1.20, 0.10], e: [g * 0.2, -0.5, -1], f: [g, 0.06, 0.12], p: [0, -1, 0.10], g: 0.05, th: 0.1 })),
        live(S, t) {          // (the motor's running: she trembles a little; she leans into the turn, squats on the brakes; the hand on the side she's turning to blinks; backward she looks over her shoulder, as one does; and the horn's in the middle)
            const m = Math.sin(t * 34) * 0.004, b = t % 0.7 < 0.35 ? 0.9 : 0.05, h = st.honk; S.hips = [st.turn * -0.03, -0.05 - 0.05 * Math.abs(st.dip) + m, 0]; S.spine = [0.04 - 0.10 * st.dip, 0, st.turn * 0.16]; S.chest = [0.03 - 0.05 * st.dip, 0, st.turn * 0.10];
            for (const [k, g] of [["L", 1], ["R", -1]]) { S[k].h[0] = g * 0.60; S[k].h[1] = 1.20 - g * st.turn * 0.17 + m; S[k].h[2] = 0.10; S[k].g = st.turn * g > 0.35 ? b : 0.05; } S.head = [-0.02, st.back * 1.05, st.back * 0.06 - st.turn * 0.08];
            if (h > 0) { const q = Math.min(1, h * 5); S.R.h[0] = lerp(S.R.h[0], -0.03, q); S.R.h[1] = lerp(S.R.h[1], 1.18, q); S.R.h[2] = lerp(S.R.h[2], 0.47, q); S.R.g = 0.05; S.chest[0] += 0.10 * q; S.head[0] += 0.10 * q; }
        } };
    L.def.moods.brum = { oo: 0.55, press: 0.2, browL: 0.35, browR: 0.35, mad: 0.12, head: [0, 0, 0] }; L.def.moods.brumfull = { oo: 0.95, mad: 0.5, squint: 0.3, head: [0.04, 0, 0] };
}
const LOOK = { van: ["minivan", "#7a8f99", [1, 1, 1]], taxi: ["sedan", "#f0b91f", [1, 1, 1]], tiny: ["sedan", "#c8463c", [0.70, 0.86, 0.54]] };
class CarSpot {
    constructor(W, o) {
        this.o = o; this.eve = new Evening(W, { time: CS.time, bright: CS.bright }); const T = this.eve.town, root = this.root = new THREE.Group(); this.trash = []; root.name = "smCarSpot"; T.root.add(root); const at = this.at = new THREE.Group(); at.position.set(CS.at[0], 0, CS.at[1]); root.add(at); this.t = 0; this.S = new Spot();
        this.gone = []; for (const pc of T.pcars || []) if (Math.abs(pc.x - CS.at[0]) < 1.5 && pc.z - CS.at[1] > -CS.clears && pc.z - CS.at[1] < 9 && !pc.gone) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; this.gone.push(pc); }
        /* (the one in front stands a little further on, or it would be in front of her) */ const nb = nearCarObject("sedan", "#b9b3a6", true); nb.position.set(0, 0, 6.6 + CS.front); at.add(nb); this.nb = nb; const L = this.L = FOLK.lulu(); this.st = { turn: 0, dip: 0, back: 0, honk: 0 }; carish(L, this.st); at.add(L.obj); L.pose("acar", 0); L.feel("brum"); const p = this.p = platz(); this.D = platzDoes(p); at.add(p.obj); p.obj.position.set(CS.platz[0], CS.curb, CS.platz[1]); p.obj.rotation.y = CS.platz[2]; this.pw = { x: CS.platz[0], z: CS.platz[1], h: CS.platz[2], in: false };
        this.cars = {}; for (const [k, [shape, paint, s]] of Object.entries(LOOK)) { const g = new THREE.Group(), m = nearCarObject(shape, paint, true); m.scale.set(...s); g.add(m); if (k === "taxi") { const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.17, 0.24), new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffd76a", emissiveIntensity: 0.5 })); b.position.set(0, 1.53, -0.25); g.add(b); this.trash.push(b.geometry, b.material); } g.visible = false; at.add(g); this.cars[k] = { g, m, dip: 0, v: 0, z: 0 }; }
        const sh = () => { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.filter = "blur(7px)"; x.fillStyle = "rgba(20,8,10,.72)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 12); x.fill(); return new THREE.CanvasTexture(c); }, tex = sh(), mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), geo = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); this.trash.push(tex, mat, geo); const shade = (to, w, l) => { const m = new THREE.Mesh(geo, mat); m.scale.set(w, 1, l); m.position.y = 0.022; m.renderOrder = 3; to.add(m); return m; };
        for (const k in this.cars) shade(this.cars[k].g, CARS[k].hx * 3.1, CARS[k].hz * 2.7); shade(L.obj, 0.85, 0.95); shade(p.obj, 0.8, 0.9); this.v = new V3(); this.q = new V3(); this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); this.eve.car({ x: CS.at[0] + 3, z: CS.at[1] - 14, h: 0 });
    }
    honk() { if (!this.S.honk()) return; this.st.honk = 0.75; this.L.feel("brumfull"); A.sfxHorn(true); rumble(0.5, 0.7, 260, true); this.horn = 0.55; }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); thumbs.pedals(false); const S = this.S, w = S.her, P = input.pressed || {}, st = this.st, live = !S.over && this.t > 1.2; if (live && (P.interact || P.confirm || P.honk)) { P.interact = P.confirm = false; this.honk(); } if (this.horn > 0 && (this.horn -= dt) <= 0) A.sfxHorn(false);
        const v0 = w.v; if (this.t > 0.8) S.step(dt, live ? { x: input.moveX || 0, y: input.moveY || 0 } : {});
        // Lulu
        st.turn += (w.h / HER.turn - st.turn) * tau(dt, 12); st.dip += (cl((v0 - w.v) / dt / 9, -1, 1) - st.dip) * tau(dt, 9); st.back += ((w.v < -0.25 ? 1 : 0) - st.back) * tau(dt, 7); const h0 = st.honk; st.honk = Math.max(0, st.honk - dt); if (h0 > 0 && !st.honk) this.L.feel("brum"); const c = S.car; this.L.obj.position.set(w.x, 0.02, w.z); this.L.obj.rotation.y = w.h; this.L.update(dt, { walk: Math.abs(w.v) > 0.15 ? w.v : 0 });
        // whoever wants in
        for (const k in this.cars) { const q = this.cars[k], on = c && c.who === k; q.g.visible = !!on; if (!on) { q.dip = 0; continue; } const [x, z, h] = c.p, v = Math.hypot(x - (q.x ?? x), z - (q.z ?? z)) / dt * (c.C.back && c.is === "tries" ? -1 : c.is === "out" && !c.C.back ? -1 : 1); q.dip += (cl((q.v - v) * 0.5, -1, 1) * 0.05 - q.dip) * tau(dt, 7); q.v = v; q.x = x; q.z = z; q.g.position.set(x, c.is === "startled" ? 0.10 * Math.abs(Math.sin(c.t * 16)) * (1 - cl(c.t / 0.5)) : 0, z); q.g.rotation.set(q.dip, h, 0, "YXZ"); }
        // Platz: at the curb, her back half to it; into the spot when it's needed, back when it isn't
        const p = this.pw, to = S.platz, g = to ? [to.x, to.z, to.h] : CS.platz, dx = g[0] - p.x, dz = g[1] - p.z, d = Math.hypot(dx, dz), step = Math.min(d, 3.1 * dt); if (d > 0.02) { p.x += dx / d * step; p.z += dz / d * step; } p.h += wrap((d > 0.25 ? Math.atan2(dx, dz) : g[2]) - p.h) * tau(dt, 9); this.p.obj.position.set(p.x, p.x < -1.35 ? CS.curb : 0.02, p.z); this.p.obj.rotation.y = p.h; const isin = !!to && d < 0.3; if (isin !== p.in) { p.in = isin; if (isin) void this.D.does("iscar"); else this.D.free(); } this.D.update(dt, { walk: d > 0.05 ? 1.5 : 0 });
        if (S.over && !this.done) { this.done = true; this.said = S.stops; if (this.o.empty) { const e = this.o.empty; stage.fade(1, 0.8).then(() => { e(); stage.fade(0, 0.6); }); } }
    }
    look(dt, cam) { const w = innerWidth > innerHeight, L = lens(this.wz = this.wz === undefined || w !== this.wide ? this.S.her.z : this.wz + (this.S.her.z - this.wz) * tau(dt, 4.5), w, this.S.car), v = this.v.set(...L.at), q = this.q.set(...L.to); if (w === this.wide && this.vv) v.copy(this.vv.lerp(v, tau(dt, 11))); else this.vv = v.clone(); this.wide = w; this.at.localToWorld(v); this.at.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (this.near === undefined) this.near = cam.near; if (Math.abs(cam.fov - L.fov) > 0.005 || cam.near < 0.4) { cam.near = 0.4; cam.fov = L.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
    dispose() { if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } A.sfxHorn(false); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); for (const f of [this.L, this.p]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } for (const k in this.cars) dropCarObject(this.cars[k].m); dropCarObject(this.nb); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
addTouchButton({ id: "smHonk", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && !N.S.over) });
export const PLACES = { carspot: { need, make(W) { N = new CarSpot(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = o; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "carspot", mirel: "none" }); ctx.carspot = { get now() { return N; } }; }
