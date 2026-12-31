// features/athome/carspot.js — SIX THIRTY-EIGHT (season 2, chapter 4: 4.2; docs/next/home/platz.md), place "carspot": a full street in front of an apartment house, one spot free, and Lulu is the car that's in it. By itself: storymode.html?storymode=1&try=carspot (&from=nurse: the end)
// Platz has a cone, and it's flat: "Look like a car." (asks) · three want in (plays) · twenty to seven, and the one it was for has no idea (nurse).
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
import { nurse } from "../fivemin/people.js";
import { waits } from "../fivemin/waits.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { models, ensureModels } from "../../models.js";
import { hideTagged } from "../town/kit.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import { Evening } from "./evetown.js";
import { Spot, HER, CARS, lens, along } from "./carspotrules.js";
import { rusty, ready as readyRust, SEAT } from "./rustcar.js";
import { leaves } from "./platzlines.js";
NEEDS.carspot = ["street-day", "engine-idle", "tires-dry", "motor", "brake-soft", "near-horn", "pip", "horn-van", "truck-beep", "sleeve", "kerb", "engine-off", "light-clunk", "paper-on"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, tau = (dt, r) => 1 - Math.exp(-dt * r), ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), both = f => ({ L: f(1), R: f(-1) });
/** the middle of the spot, in the town's own meters (the west curb of Ocean Avenue, before Avenue K: apartment houses) · clears: whose place it was · time: 6:38 · front: so much further on the one in front stands now · platz: where she stands at the curb */
export const CS = { at: [166.9, 118.4], clears: 3, time: 0.40, bright: { hemi: 1.45, sun: 1.15 }, front: 1.1, platz: [-1.8, -3.4, 0.5], curb: 0.14, asks: [-1.50, 0.75, 1.95], cone: [-1.72, 0.55], jumps: [-2.0, -0.9], lamp: [-1.95, -5.2], back: [-2.85, -1.20, 0.75] };
/** Where the two of them stand and talk, and where the nurse pulls in: at, to (the spot's own meters), field of view: upright, lying down */
export const TWO = [{ at: [2.1, 1.62, 7.6], to: [-0.18, 1.42, 0], fov: 57 }, { at: [2.0, 1.60, 6.6], to: [-0.35, 1.12, 0], fov: 38 }];
/** the rusty one: into the spot as somebody drives who's all but asleep: at the end it's against the curb */
export const RUST = { from: [2.1, -34], stands: [2.6, -6.4, 0], way: [[2.6, -6.4, 0], [2.5, -4.6, -0.34], [1.75, -2.9, -0.58], [0.72, -1.3, -0.40], [-0.12, -0.15, 0.02]], secs: 3.0 };
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu"), readyPlatz("all"), FOLK.ready("nurse"), readyRust(), ensureModels(["town_lamp"]), void load("carspot")]);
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
        for (const k in this.cars) shade(this.cars[k].g, CARS[k].hx * 3.1, CARS[k].hz * 2.7); this.shade = shade; shade(L.obj, 0.85, 0.95); shade(p.obj, 0.8, 0.9); this.v = new V3(); this.q = new V3(); this.Z = waits(); this.M = mouth(); this.phase = "asks"; this.mix = 0; this.pt = CS.asks; this.pw = { x: CS.asks[0], z: CS.asks[1], h: CS.asks[2], in: false }; this.D.on = (w, i) => { if (w === "sleeve") this.M.play("sleeve", { vol: 0.3 }); }; const post = CS.lamp, lamp = models.town_lamp.clone(true); lamp.position.set(post[0], CS.curb, post[1]); lamp.rotation.y = PI / 2; at.add(lamp);          /* (the town's own is too far off for anybody to study it) */ this.post = post; void this.runs().catch(e => console.error("[carspot]", e)); this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); this.eve.car({ x: CS.at[0] + 3, z: CS.at[1] - 14, h: 0 });
    }
    honk() { if (!this.S.honk()) return; this.st.honk = 0.75; this.L.feel("brumfull"); A.sfxHorn(true); rumble(0.5, 0.7, 260, true); this.horn = 0.55; }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); const S = this.S, w = S.her, P = input.pressed || {}, st = this.st, live = this.phase === "plays" && !S.over; thumbs.pedals(false); thumbs.stick(live ? "on" : "off"); this.Z.tick(dt); this.M.tick(); this.mix = cl(this.mix + (this.phase === "plays" ? 1 : -1) * dt / 1.3); if (live && (P.interact || P.confirm || P.honk)) { P.interact = P.confirm = false; this.honk(); } if (this.horn > 0 && (this.horn -= dt) <= 0) A.sfxHorn(false);
        const v0 = w.v; if (this.phase === "plays") S.step(dt, live ? { x: input.moveX || 0, y: input.moveY || 0 } : {});
        // Lulu
        st.turn += (w.h / HER.turn - st.turn) * tau(dt, 12); st.dip += (cl((v0 - w.v) / dt / 9, -1, 1) - st.dip) * tau(dt, 9); st.back += ((w.v < -0.25 ? 1 : 0) - st.back) * tau(dt, 7); const h0 = st.honk; st.honk = Math.max(0, st.honk - dt); if (h0 > 0 && !st.honk) this.L.feel("brum"); const c = S.car, sp = talk.speaking(), j = this.jump; if (j) { j.t = Math.min(1, j.t + dt / 0.55); const k = ease(j.t); w.x = lerp(j.x, CS.jumps[0], k); w.z = lerp(j.z, CS.jumps[1], k); w.h = lerp(j.h, PI / 2 - 0.45, k); w.v = 0; } this.L.obj.position.set(w.x, j ? lerp(0.02, CS.curb, ease(j.t)) + 0.42 * Math.sin(PI * j.t) : 0.02, w.z); this.L.obj.rotation.y = w.h; this.L.update(dt, { walk: Math.abs(w.v) > 0.15 ? w.v : 0, talk: sp === "lulu" }); this.ears(dt, c, w); this.sleepy(dt, sp);
        // whoever wants in
        for (const k in this.cars) { const q = this.cars[k], on = c && c.who === k; q.g.visible = !!on; if (!on) { q.dip = 0; continue; } const [x, z, h] = c.p, v = Math.hypot(x - (q.x ?? x), z - (q.z ?? z)) / dt * (c.C.back && c.is === "tries" ? -1 : c.is === "out" && !c.C.back ? -1 : 1); q.dip += (cl((q.v - v) * 0.5, -1, 1) * 0.05 - q.dip) * tau(dt, 7); q.v = v; q.x = x; q.z = z; q.g.position.set(x, c.is === "startled" ? 0.10 * Math.abs(Math.sin(c.t * 16)) * (1 - cl(c.t / 0.5)) : 0, z); q.g.rotation.set(q.dip, h, 0, "YXZ"); }
        // Platz: at the curb, her back half to it; into the spot when it's needed, back when it isn't
        const p = this.pw, to = this.phase === "plays" ? S.platz : null, g = to ? [to.x, to.z, to.h] : this.pt, dx = g[0] - p.x, dz = g[1] - p.z, d = Math.hypot(dx, dz), step = Math.min(d, 3.1 * dt); if (d > 0.02) { p.x += dx / d * step; p.z += dz / d * step; } p.h += wrap((d > 0.25 ? Math.atan2(dx, dz) : g[2]) - p.h) * tau(dt, 9); this.p.obj.position.set(p.x, p.x < -1.35 ? CS.curb : 0.02, p.z); this.p.obj.rotation.y = p.h; const isin = !!to && d < 0.3; if (isin !== p.in) { p.in = isin; if (isin) void this.D.does("iscar"); else this.D.free(); } this.D.update(dt, { walk: d > 0.05 ? 1.5 : 0, talk: sp === "platz" });
        if (S.over && !this.done) { this.done = true; this.said = S.stops; }
    }
    async runs() {
        const { L, D, Z, S, M } = this, p = this.p; if (this.o.from !== "nurse") {
            L.pose("stand", 0); L.feel("calm"); S.her.h = -0.55; L.look(p.B.head); p.look(L.B.head); await Z.wait(0.35); p.look(null); void D.does("watch", { secs: 0.75 }); await Z.wait(1.75); L.feel("doubt"); void D.does("cone"); await Z.wait(1.9); p.look(L.B.head); await talk.say("standhere", 0.1);
            // (the cone stays where it's of some use)
            const c = D.gives(this.at); if (c) { this.cone = c; c.position.set(CS.cone[0], CS.curb, CS.cone[1]); c.rotation.set(0, 0.6, 0); M.play("paper-on", { vol: 0.3, rate: 0.7 }); } D.free(); p.look(null); L.look(null); L.pose("acar", 0.35); L.feel("brum"); this.car_ = 1; const h0 = S.her.h; void Z.over(0.6, k => { S.her.h = h0 * (1 - k); }); await Z.wait(0.55); this.pt = CS.platz; this.phase = "plays"; await Z.when(() => S.over); await Z.wait(0.3);
        } else { S.over = this.done = true; L.pose("acar", 0); L.feel("brum"); this.car_ = 1; await Z.wait(0.3); }
        // twenty to seven
        const post = this.post, R = this.R = rusty(), n = this.n = nurse(); this.phase = "nurse"; this.pt = [post[0] + 0.10, post[1] + 0.62, PI]; this.at.add(R.obj); this.shade(R.obj, 2.2, 4.0); R.obj.add(n.obj); n.obj.position.set(SEAT.x, 0, SEAT.z); n.seat(SEAT.y); n.pose("drive", 0); n.feel("tired"); void Z.over(0.5, k => { S.her.h *= 1 - k; });
        this.turn = 1; let was = RUST.from[1]; const moves = (x, z, h) => { const dz = Math.hypot(x - R.obj.position.x, z - was); if (dz < 5) R.roll += dz; was = z; R.v = Math.min(9, dz * 60); R.obj.position.set(x, 0, z); R.obj.rotation.y = h; }; moves(...RUST.from, 0); L.look(R.obj);
        await Z.over(3.0, k => moves(lerp(RUST.from[0], RUST.stands[0], k * k), lerp(RUST.from[1], RUST.stands[1], 1 - (1 - k) ** 1.5), 0)); L.feel("surprised"); void Z.wait(0.55).then(() => { this.car_ = 0; this.jump = { t: 0, x: S.her.x, z: S.her.z, h: S.her.h }; L.pose("gasp", 0.2); M.play("sleeve", { vol: 0.6 }); });
        await Z.over(RUST.secs, k => { this.turn = 1 - ease(k * 2.4); const q = along(RUST.way, k); R.steer = 0.5 * Math.sin(k * PI * 2); moves(...q); }); R.v = 0; M.play("kerb", { vol: 0.7 }); this.bump = 1; await Z.wait(0.5); M.play("engine-off", { vol: 0.6 }); this.off = true; await Z.wait(0.4);
        // she gets out
        L.pose("stand", 0.5); L.look(n.B.head); M.play("light-clunk", { vol: 0.6, rate: 0.6 }); await Z.over(0.35, k => { R.door = k; }); this.at.attach(n.obj); n.obj.position.set(R.obj.position.x + 1.12, 0.02, R.obj.position.z - 0.05); n.obj.rotation.set(0, PI / 2 - 0.25, 0); n.pose("getsout", 0.1); await Z.wait(1.25); void Z.over(0.35, k => { R.door = 1 - k; }).then(() => M.play("light-clunk", { vol: 0.7, rate: 0.5 })); n.pose("walk", 0.2); this.nw = [[1.42, 0.85]];          /* (a step toward us: clear of her door) */ await Z.when(() => !this.nw.length, 3); n.pose("looks", 0.25); n.feel("awake"); await Z.wait(3.0);
        const h = n.obj.rotation.y; n.pose("lucky", 0.3); n.feel("lucky"); void Z.over(0.5, k => { n.obj.rotation.y = lerp(h, 0.15, k); }); L.feel("warm"); await talk.say("everyevening", 0.2); L.look(p.B.head); await Z.wait(1.1);          /* (there's only somebody's back, and Lulu looks at it) */
        // and into the house; and somebody has been studying a lamppost all this time
        n.pose("walk", 0.3); n.feel("tired"); this.nw = [[1.25, 2.55], [-1.6, 3.0], [-6.5, 2.0]]; await Z.wait(2.3); await Z.when(() => n.obj.position.x < -1.2, 8); L.look(p.B.head); this.pt = CS.back; await Z.when(() => Math.hypot(this.pw.x - this.pt[0], this.pw.z - this.pt[1]) < 0.3, 8); p.look(L.B.head); await talk.say("sixfortyone", 0.2); await Z.wait(0.4); this.ended = true;
        leaves(this.o);
    }
    /** the nurse, the rusty car's springs */
    sleepy(dt, sp) {
        const n = this.n, R = this.R; if (!n) return; if (this.bump > 0) { this.bump = Math.max(0, this.bump - dt * 1.8); R.obj.children[0].rotation.x = 0.035 * this.bump * Math.sin(this.bump * 14); } let walk = 0; const W = this.nw; if (W && W.length) { const o = n.obj, dx = W[0][0] - o.position.x, dz = W[0][1] - o.position.z, d = Math.hypot(dx, dz); if (d < 0.12) W.shift(); else { walk = 1.05; const s = Math.min(d, walk * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; o.position.y += ((o.position.x < -1.35 ? CS.curb : 0.02) - o.position.y) * tau(dt, 14); o.rotation.y += wrap(Math.atan2(dx, dz) - o.rotation.y) * tau(dt, 7); } }
        R.tick(); n.update(dt, { walk, sit: n.obj.parent === R.obj, talk: sp === "nurse" });
    }
    /** one motor at a time on the street, each as big as it is; the van beeps when it backs up; and hers: that's her */
    ears(dt, c, w) {
        const M = this.M, on = c && c.is !== "startled", q = c ? this.cars[c.who] : null, R = this.R, k = c ? { van: 0.78, taxi: 1.0, tiny: 1.5 }[c.who] : 1.22, v = R ? R.v || 0 : q ? Math.min(12, Math.abs(q.v || 0)) : 0, z = R ? R.obj.position.z : c ? c.p[1] : -40, near = 1 / (1 + Math.hypot(z - 4, 2) / 7), run = (R ? !this.off : !!on) ? 1 : 0;
        M.to("street-day", 0.45, { tc: 0.6, wide: true }); M.to("engine-idle", run * (0.25 + 0.05 * v) * near * 1.5, { rate: k * (1 + v * 0.05), tc: 0.15 }); M.to("tires-dry", run * Math.min(0.5, v * 0.05) * near, { rate: 0.8 + v * 0.04, tc: 0.12 }); M.to("motor", (this.car_ || 0) * (0.10 + 0.07 * Math.abs(w.v)), { rate: 1.7 + 0.28 * Math.abs(w.v), hz: 2600, tc: 0.08 });
        if (!c) return; if (c.is === "tries" && c.C.back) { this.beep = (this.beep || 0) - dt; if (this.beep <= 0) { this.beep = 0.8; M.play("truck-beep", { vol: 0.35, secs: 0.4 }); } } if (c.is !== this.was_) { this.was_ = c.is; if (c.is === "stopped") { M.play("brake-soft", { vol: 0.6, rate: k }); const n = c.n; void this.Z.wait(0.35).then(() => (c.who === "van" ? M.play("horn-van", { vol: 0.7 }) : c.who === "taxi" ? M.play("near-horn", { vol: 0.6, take: 2 + n }) : M.play("pip", { vol: 0.8, take: n }))); } }
    }
    look(dt, cam) {
        const w = innerWidth > innerHeight, L = lens(this.wz = this.wz === undefined || w !== this.wide ? this.S.her.z : this.wz + (this.S.her.z - this.wz) * tau(dt, 4.5), w, this.S.car), B = TWO[+w], k = ease(this.mix), more = w ? 0 : this.sw = (this.sw || 0) + ((this.turn || 0) - (this.sw || 0)) * tau(dt, 3.5), v = this.v.set(...L.at), q = this.q.set(...L.to), fov = lerp(B.fov, L.fov, k);
        if (w === this.wide && this.vv) v.copy(this.vv.lerp(v, tau(dt, 11))); else this.vv = v.clone(); this.wide = w; if (k < 1) { v.x = lerp(B.at[0], v.x, k); v.y = lerp(B.at[1], v.y, k); v.z = lerp(B.at[2], v.z, k); q.x = lerp(B.to[0] + 0.65 * more, q.x, k);          /* (upright one wouldn't see who comes there) */ q.y = lerp(B.to[1], q.y, k); q.z = lerp(B.to[2], q.z, k); }
        this.at.localToWorld(v); this.at.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (this.near === undefined) this.near = cam.near; if (Math.abs(cam.fov - fov) > 0.005 || cam.near < 0.4) { cam.near = 0.4; cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    }
    dispose() { if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } A.sfxHorn(false); this.M.stop(); free("carspot"); if (this.R) this.R.dispose(); if (this.cone) this.cone.removeFromParent(); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); for (const f of [this.L, this.p, this.n]) if (f) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } for (const k in this.cars) dropCarObject(this.cars[k].m); dropCarObject(this.nb); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
addTouchButton({ id: "smHonk", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.phase === "plays" && !N.S.over) });
export const PLACES = { carspot: { need, make(W) { N = new CarSpot(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = { ...o, from: o.from || new URLSearchParams(location.search).get("from") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "carspot", mirel: "none" }); ctx.carspot = { get now() { return N; } }; }
