// features/space/moon/town.js: 🏘️ the town on the moon, on the ground: she comes out of the ship with a sofa over her head, light as a sandwich and slow to stop; a place lights up; she puts it down and turns it, and there it stands, for everybody, with her name on it.
// Whoever comes by can sit on it, switch it on, have tea with it, two at a time. What the town has besides grows with how much has been carried up, and never goes back.
//
//  over(There) is there.js with the town round it (index.js › load): the same start / step / words / stop, everything of there.js as it was. In her arms: nothing else can be done but walk, put it down, and answer Ima. The basket and the mop wait by the ladder.
//  What stands where: town-list.js · how it looks: town-mesh.js, town-things.js · what is said: town-data.js · what is true for everybody: town-rules.js.   r.moon.hands = "carry" while something is in her arms (shared.js tells the others)
//  events: space:town { id, n, count, grew } when it stands
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import { tone } from "../../interiors/fx.js";
import { POSES } from "../orbit/actor.js";
import { calm } from "../orbit/lens.js";
import { slow } from "../orbit/steps.js";
import { later as ready, one, press, tall } from "../orbit/trip.js";
import * as Hum from "../after/sound.js";
import { LOW, SPOT } from "./moon-data.js";
import { drawer } from "./there-things.js";
import { HANDS as H } from "./there.js";
import { sharedDebug } from "./shared.js";
import { GOODS, LOOK, PHONE, RECORD, SAID, SHORT, TEA, USE } from "./town-data.js";
import * as TL from "./town-list.js";
import { Street, TALL } from "./town-mesh.js";
import { KINDS, LOTS, P, SITS, at, grown, inTown } from "./town-rules.js";
import { MW, keep } from "./ways.js";

const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180, near = (dt, k) => 1 - Math.exp(-dt * k), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const _a = new V3(), _b = new V3(), _m = new THREE.Matrix4(), T0 = SPOT.town, OPEN = new Set(["lamp", "open", "disco", "record", "fan"]);
Object.assign(POSES, {
    townSit: { Spine: [0.02, 0, 0], Head: [-0.02, 0, 0], UpperArmL: [-0.42, 0.10], UpperArmR: [-0.42, -0.10], ForeArmL: [-0.75, 0], ForeArmR: [-0.75, 0], ThighL: [-1.42, 0.07], ThighR: [-1.42, -0.07], ShinL: [1.30, 0], ShinR: [1.24, 0], FootL: [0.08, 0], FootR: [0.12, 0] },
    townBath: { Spine: [-0.32, 0, 0], Head: [0.22, 0, 0], UpperArmL: [-0.5, 0.75], UpperArmR: [-0.5, -0.75], ForeArmL: [-0.5, 0], ForeArmR: [-0.5, 0], ThighL: [-1.35, 0.06], ThighR: [-1.18, -0.06], ShinL: [0.75, 0], ShinR: [0.35, 0], FootL: [-0.1, 0], FootR: [-0.1, 0] },
});
/** What there is this visit */
export const N = { r: null, G: null, st: null, C: null, near: null, says: 0, left: { box: false, pole: false }, t: 0, cost: 0, peak: 0, ver: -1, was: null };
const sip = [], tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", did = k => !!(MW.S && MW.S.now && MW.S.now.did[k]);

// ── what stands there ──
function lay() { const st = N.st, l = TL.items(), c = TL.count(), g = grown(c); N.ver = TL.L.ver; const key = c + [...g].join() + l.map(q => q.lot + q.id + q.yaw.toFixed(2) + q.name + q.on).join(); if (key === N.key) return; N.key = key; N.was = g; st.set(l, { count: c, grown: g }); solids(); }
/** What one can't walk through: the things, the posts, the gazebo's rail (open to the street on both sides) */
function solids() {
    const S = N.solid = [], h = N.h0, add = (x, z, r, top) => { const y = h(x, z); S.push({ x, z, r, y, top: y + top, flat: top / r }); }; for (const q of N.st.items) { if (q.hang) continue; if (q.id === "gazebo") { for (let i = 0; i < 8; i++) if (i !== 1 && i !== 5) for (const u of [0.2, 0.8]) { const a = (i + 0.5 + u) / 8 * Math.PI * 2; _a.set(Math.sin(a) * 1.72, 0, Math.cos(a) * 1.72).applyMatrix4(q.m); add(_a.x, _a.z, 0.31, 1.0); } N.gaz = q; continue; } if (q.id === "arch") { for (const s of [-1.75, 1.75]) { _a.set(s, 0, 0).applyMatrix4(q.m); add(_a.x, _a.z, 0.31, 2.6); } continue; } if (q.id === "board") { for (const s of [-0.5, 0.5]) { _a.set(s, 0, 0).applyMatrix4(q.m); add(_a.x, _a.z, 0.36, 2.2); } continue; } if (q.id === "bench") { for (const s of [-0.5, 0.5]) { _a.set(s, 0, 0).applyMatrix4(q.m); add(_a.x, _a.z, 0.34, 0.9); } continue; } const k = KINDS.find(e => e.id === q.id); add(q.x, q.z, Math.max(0.3, k ? k.r : q.id === "statue" ? 0.6 : 0.3), TALL[q.id] || 1.5); }
}
/** The ground with a town on it: its solid things for walkers and the camera, and the gazebo's floor under a boot */
function ground(G) { if (G.town) return; const h = N.h0 = G.h, n = G.near; G.town = { h, n }; G.near = (x, z, r, out = []) => { const o = n(x, z, r, out) || out; if (N.solid && N.G === G && Math.hypot(x - T0.x, z - T0.z) < 46) for (const b of N.solid) if (Math.abs(b.x - x) < r + b.r && Math.abs(b.z - z) < r + b.r) o.push(b); return o; }; G.h = (x, z) => { const y = h(x, z), g = N.G === G && N.gaz; if (!g) return y; const d = Math.hypot(x - g.x, z - g.z); return d < 1.95 ? Math.max(y, h(g.x, g.z) + 0.155 * clamp((1.95 - d) / 0.12)) : y; }; }
const names = () => new Map(sharedDebug.ST.L.map(q => [q.uid, q.name]));

function* build(r, G) { const S = sharedDebug.ST; void S; ground(G); const st = new Street(Object.assign(Object.create(G), { h: N.h0 }), tier(), null); yield; N.next = { r, G, st }; st.set(TL.items(), { count: TL.count(), grown: grown(TL.count()) }); yield; for (const _ of st.warm()) yield; const b = TL.D().bag; if (b) { st.shape(KINDS[b.k].id, st.o.fine, 1); yield; } st.step(0, { x: 0, z: 6.4 }); /* (it stands there already as she comes down) */ }
const drop = x => { if (x && !x.over) { x.over = true; x.st.dispose(); if (N.st === x.st) { N.st = null; N.solid = null; N.gaz = null; N.G = null; N.r = null; } if (N.next === x) N.next = null; } };
ready.push(async (r, slice, step, grow) => {
    if (r.to !== "moon" || r.over || !r.mf || !r.mf.G) return; const G = r.mf.G; TL.fresh(); const list = Promise.race([TL.load(0), new Promise(q => setTimeout(q, 5000))]).catch(() => 0); if (!r.back) await list; if (r.over) return;
    const gen = build(r, G); r.trash.push({ dispose() { if (N.next && N.next.r === r) drop(N.next); if (N.now && N.now.r === r) drop(N.now); } }); await (r.back ? slow(gen, slice, null, 14) : grow("moon town", gen)); if (r.over || !N.next) return; const m = N.next.st.mesh; if (r.T < -1) { if (Array.isArray(r.reh)) r.reh.push(m); else r.reh = [m]; } await slice(); ctx.renderer.initTexture(N.next.st.A.tex);
});

// ── in her arms ──
/** She has it: how it sits in her arms, how it swings when she stops */
class Carry {
    constructor(r, b) { const K = KINDS[b.k], G = r.moon.G, st = N.st; this.k = b.k; this.id = K.id; this.over = !!K.over; this.r = K.r; this.w = 0; this.a = 0; this.g = new THREE.Mesh(st.shape(K.id, st.o.fine, 1), st.m); this.g.name = "Moon_carried"; this.g.frustumCulled = false; G.obj.add(this.g); G.cast(this.g, "live"); this.vx = this.vz = 0; this.off = 0; this.t = 0; }
    /** Every frame while she walks with it */
    step(r, dt) {
        const M = r.moon, W = M.W, m = M.me, g = this.g; this.t += dt; r.moon.hands = "carry"; const still = Math.hypot(input.moveX || 0, input.moveY || 0) < 0.15 && !(M.leaving);
        // slow to stop: what she has in her arms goes on
        if (still && !W.air && W.sp < Math.hypot(this.vx, this.vz)) { const k = this.over ? 0.60 : 0.42; W.vx = mix(W.vx, this.vx, k); W.vz = mix(W.vz, this.vz, k); W.sp = Math.hypot(W.vx, W.vz); } const s = Math.sin(m.yaw), c = Math.cos(m.yaw), f = W.vx * s + W.vz * c; if (!H.T.act) { const hard = (this.f || 0) - f; if (hard > 0.03 && this.f > 2 && !this.whoa) { this.whoa = 1; say(SAID.stop, 1.2); } }
        this.w += (-9 * this.a - 1.7 * this.w + ((this.f || 0) - f) / Math.max(dt, 0.004) * 0.055) * Math.min(dt, 0.05); this.a = clamp(this.a + this.w * dt, -0.38, 0.38); this.f = f; this.vx = W.vx; this.vz = W.vz; this.pose(r, 1); void g;
    }
    /** Her arms round it (k = how much), and it where her arms are */
    pose(r, k = 1) {
        const o = r.her.obj, y = o.rotation.y, up = this.over; r.act.add = up ? { UpperArmL: [-2.55 * k, 0.30], UpperArmR: [-2.55 * k, -0.30], ForeArmL: [-0.42 * k, 0], ForeArmR: [-0.42 * k, 0], Head: [-0.10 * k, 0] } : { UpperArmL: [-0.92 * k, 0.02], UpperArmR: [-0.92 * k, -0.02], ForeArmL: [-0.70 * k, -0.10], ForeArmR: [-0.70 * k, 0.10] };
        const s = Math.sin(y), c = Math.cos(y), fw = up ? 0.06 : 0.30 + this.r * 0.72, bob = 0.012 * Math.sin(this.t * 1.7); let py; if (up) { r.act.obj.updateMatrixWorld(true); H.hands(r, _a); py = Math.max(_a.y - 0.02, o.position.y + 1.72); } else py = o.position.y + (TALL[this.id] > 1.3 ? 0.50 : 0.72); this.g.position.set(o.position.x + s * fw, py + bob, o.position.z + c * fw); this.g.rotation.set(this.a + (up ? -0.05 : 0.08), y + (up ? 0 : Math.PI), 0, "YXZ");
        if (!up) { const q = this.g.position; q.x -= s * Math.sin(this.a) * 0.2; q.z -= c * Math.sin(this.a) * 0.2; }
    }
    drop() { this.g.removeFromParent(); N.G && N.G.cast(this.g, false); }
}
const say = (w, gap = 0.3) => { if (H.quiet()) H.talk(["L", one(w), gap]); };
const hold = (r, act, cam) => H.take(r, act, cam), let_ = r => { H.gather(r); r.moon.hold = null; press(r, ""); H.T.act = null; r.act.add = {}; };
const shot = (r, a, d, up, p, look, fov = 48) => H.shot(r, a, d, up, p, look, fov);
/** The same picture from where nothing stands between, and with the sun behind the camera rather than in it. a = the way it would rather look from (degrees), l = by how much it may go round instead */
function view(r, a, d, up, p, look, fov = 48, l = [0, 14, -14, 30, -30, 48, -48, 70, -70, 95, -95, 125, -125]) {
    const G = r.moon.G, S = G.L.uRSun.value, sl = Math.hypot(S.x, S.z) || 1; let best = null, bv = 1e9; for (const o of l) { const q = shot(r, a + o, d, up, p, look, fov), [x0, , z0] = q.from, dx = p.x - x0, dz = p.z - z0, L = Math.hypot(dx, dz) || 1; let v = Math.abs(o) / 90 + 0.55 * (dx * S.x + dz * S.z) / L / sl; for (const e of N.solid || []) { const u = ((e.x - x0) * dx + (e.z - z0) * dz) / L; if (u < -e.r || u > L - 0.75) continue; const c = Math.abs((e.x - x0) * dz - (e.z - z0) * dx) / L, y = mix(q.from[1], q.look[1], clamp(u / L)); if (e.top < y - 0.45) continue; const w = e.r * (e.r > 0.35 ? 1 : 0.6) + 0.28; if (c < w) v += (u < 1 ? 2.2 : 1.2) * (1.3 - c / w); } if (v < bv) { bv = v; best = q; best.az = a + o; } }
    // (the basket and the mop out of the picture: on her other side)
    const T = H.T, q = best.from, dx = p.x - q[0], dz = p.z - q[2], L = Math.hypot(dx, dz) || 1, put = (g, k, s) => { const x = p.x + dx / L * k + dz / L * s, z = p.z + dz / L * k - dx / L * s; g.position.set(x, G.h(x, z) + (g === (T.pole && T.pole.g) ? -0.06 : 0), z); }; if (T.pole && T.pole.wait) put(T.pole.g, 1.5, 0.8); if (T.box && T.box.wait) put(T.box.g, 1.2, -0.75); return best;
}

/** She goes up to the place, sets it down, turns it, and lets go */
class Place {
    constructor(r) { this.r = r; this.n = TL.settle(); const l = this.l = LOTS[this.n % P]; this.C = N.C; this.t = 0; this.p = "come"; this.yaw = l.yaw; this.turned = 0; const s = Math.sin(l.yaw), c = Math.cos(l.yaw), k = 0.62 + this.C.r; this.x = l.x + s * k - c * 0.35; this.z = l.z + c * k + s * 0.35; this.go = H.hop(r, this.x, this.z, Math.atan2(l.x - this.x, l.z - this.z), { up: 0.12, pose: "moonHold" }); r.moon.hands = null; hold(r, "carry", view(r, l.yaw / D + 38, 4.4 + this.C.r, 1.7, l, 0.8)); H.how(r, ""); }
    step(dt, I) {
        const r = this.r, G = r.moon.G, C = this.C, l = this.l, bot = H.T.bot, y1 = N.h0(l.x, l.z) - 0.015; this.t += dt; if (this.p === "come") { C.t += dt; C.a *= Math.exp(-dt * 3); C.pose(r); if (this.go(dt)) { this.p = "low"; this.t = 0; this.from = C.g.position.clone(); this.y0 = C.g.rotation.y; r.act.set("moonDip", 0.2, 14); } return; }
        if (this.p === "low") { const u = clamp(this.t / 1.15), e = sm(u); C.g.position.set(mix(this.from.x, l.x, e), mix(this.from.y, y1, u * u) + 0.25 * Math.sin(u * Math.PI) * (C.over ? 0.4 : 1), mix(this.from.z, l.z, e)); C.g.rotation.set(C.g.rotation.x * (1 - e), this.y0 + wrap(this.yaw - this.y0) * e, 0, "YXZ"); r.act.add = { UpperArmL: [-0.8 * (1 - u), 0], UpperArmR: [-0.8 * (1 - u), 0] }; if (u >= 1) { this.p = "turn"; this.t = 0; G.dust(l.x, l.z, 0.45, null); Hum.touch(0.5); rumble(0.4, 0.4, 110); r.act.set("moonPush", 0.25, 18); r.act.add = {}; H.T.act && (this.x0 = null); } return; }
        if (this.p === "turn") {
            press(r, USE.done); if (Math.floor(this.t / 2.4) % 2 === 0 && this.turned < 0.4) { H.how(r, USE.turn); r.word = USE.done; } let mx = I.moveX != null ? I.moveX : input.moveX || 0; const q = H.ptr; if (q.down) { if (this.px != null) mx = clamp((q.x - this.px) * 0.22, -2.4, 2.4); this.px = q.x; } else this.px = null; if (Math.abs(mx) < 0.12) mx = 0; if (bot != null && this.t < 0.5) mx = 0.8;
            this.v = mix(this.v || 0, mx * 1.6, near(dt, mx ? 7 : 2.6)); this.yaw += this.v * dt; this.turned += Math.abs(this.v * dt); if (Math.abs(this.v) > 0.3 && (this.sc = (this.sc || 0) + Math.abs(this.v) * dt) > 0.55) { this.sc = 0; Hum.touch(0.10); G.dust(l.x + Math.sin(this.yaw) * C.r, l.z + Math.cos(this.yaw) * C.r, 0.08, null); } C.g.rotation.set(0, this.yaw, 0); r.act.add = { UpperArmL: [0.25 * this.v, 0], UpperArmR: [-0.25 * this.v, 0] };
            if (this.t > 0.35 && (I.interact || (bot != null && this.t > 0.8))) this.done(); return;
        }
        if (this.p === "look") { H.how(r, ""); if (this.t > (H.T.quick ? 0.6 : 4.6) || (this.t > 1.2 && (I.interact || Math.hypot(I.moveX || 0, I.moveY || 0) > 0.4))) { let_(r); r.act.set("moon"); } }
    }
    done() {
        const r = this.r, C = this.C, had = N.was || new Set(), first = TL.count() === 0; const t = TL.put(this.yaw); this.p = "look"; this.t = 0; N.C = null; C.drop(); keep({ thing: 1 }, r.moon.me); N.st.wait(null); r.act.set("moonHold", 0.4, 10); r.act.add = {}; r.moon.hold.act = "look"; Hum.buckle(0.7); rumble(0.5, 0.4, 120); lay(); const g = N.was, grew = [...g].filter(k => !had.has(k) && k !== "first" && k !== "board"); H.talk(["L", one(first ? SAID.first : SAID.down), 0.4], ["L", SAID.tag, 0.5]); r.moon.hold.cam = view(r, this.l.yaw / D + 24, 5.4, 1.6, this.l, 0.9, 50);
        if (grew.length) { const k = grew[grew.length - 1]; if (SAID.grows[k]) H.later(3.2, () => { [523, 659, 784].forEach((f, i) => tone(f, 0.4, "sine", 0.025, 0, i * 0.13)); H.talk(["L", SAID.grows[k], 0.6]); }); r.moon.hold.cam = shot(r, T0.az + 14, 13.5, 3.4, at(2, 0), 1.7, 58); } emit("space:town", { id: C.id, n: t ? t.n : 0, count: TL.count(), grew });
    }
    /** It broke off (the ride ends, a refresh): it's still in her bag */
    off_() { if (this.p !== "look") N.st && N.st.wait(null); }
}

// ── what one can do with them ──
/** Places to sit near her → [{ q, i, x, y, z, yaw }], the ones somebody sits on left out */
function seats(m, r2 = 1.9) {
    const out = []; for (const q of N.st.items) { const S = q.hang ? null : SITS[q.id] || (KINDS[q.k] && KINDS[q.k].id === q.id ? KINDS[q.k].sit : null); if (!S || Math.hypot(q.x - m.x, q.z - m.z) > r2 + (q.id === "gazebo" ? 1.6 : 0.6)) continue; S.forEach((s, i) => { _a.set(s[0], s[1], s[2]).applyMatrix4(q.m); if (Math.hypot(_a.x - m.x, _a.z - m.z) < r2) out.push({ q, i, x: _a.x, y: _a.y, z: _a.z, yaw: q.yaw + s[3], d: Math.hypot(_a.x - m.x, _a.z - m.z) }); }); }
    const busy = sharedDebug.ST.L.filter(o => o.act === "chair"); return out.filter(s => !busy.some(o => Math.hypot(o.x - s.x, o.z - s.z) < 0.42)).sort((a, b) => a.d - b.d);
}
const beside = (x, z, act, d = 1.7) => sharedDebug.ST.L.find(o => o.act === act && !o.inside && Math.hypot(o.x - x, o.z - z) < d);
class Sit {
    constructor(r, s) { this.r = r; this.s = s; this.t = 0; this.bath = s.q.id === "bath"; H.free(r); const f = { x: Math.sin(s.yaw), z: Math.cos(s.yaw) }; this.fwd = f; this.b = { x: s.x + f.x * (this.bath ? 1.25 : 0.62), z: s.z + f.z * (this.bath ? 1.25 : 0.62) }; this.y = s.y - H.SEAT + (this.bath ? 0.0 : 0.02); this.go = H.hop(r, s.x, s.z, s.yaw, { T: 1.0, up: 0.45, y: this.y - r.moon.G.h(s.x, s.z), pose: "rise" }); hold(r, "chair", view(r, s.yaw / D + 32, 4.1, 1.35, s, 0.95, 50)); H.how(r, ""); }
    step(dt, I) {
        const r = this.r, o = r.her.obj, s = this.s; this.t += dt; if (!this.on) { if (this.t > 0.45) r.act.set(this.bath ? "townBath" : "townSit", 0.25, 16); if (this.go(dt)) { this.on = this.t; Hum.touch(0.3); if (beside(s.x, s.z, "chair", 3.2)) { say(SAID.hello); this.two = 1; emit("space:town", { together: s.q.id }); } else if (TL.once("sit:" + s.q.id) && LOOK[s.q.id]) say(LOOK[s.q.id]); } return; }
        if (!this.two && beside(s.x, s.z, "chair", 3.2)) { this.two = 1; say(SAID.hello); emit("space:town", { together: s.q.id }); } const k = this.t - this.on, rock = s.q.id === "rocker" ? 0.13 * Math.sin(k * 1.9) * clamp(k) : 0; if (rock || this.rk) { this.rk = 1; N.st.hide !== s.q && (N.st.hide = s.q, N.st.again = true); _m.copy(s.q.m).multiply(new THREE.Matrix4().makeRotationX(rock)); N.st.live("rock", s.q.id, _m, 1); }
        o.position.set(s.x, this.y + rock * 0.05, s.z); o.rotation.set(rock, s.yaw, 0); r.act.look.x = 0; press(r, USE.up); if (k > 0.4 && (I.interact || (H.T.bot != null && k > 1.2) || Math.hypot(I.moveX || 0, I.moveY || 0) > 0.6)) { this.off_(); o.rotation.set(0, s.yaw, 0); const p = H.hop(r, this.b.x, this.b.z, s.yaw, { T: 0.9, up: 0.25 }); r.moon.hold.act = "look"; H.how(r, ""); H.T.act = { step: d => { if (p(d)) { let_(r); r.act.set("moon"); } }, off_() {} }; }
    }
    off_() { if (this.rk && N.st) { N.st.live("rock", "", null); N.st.hide = null; N.st.again = true; } }
}
/** Up to a thing, facing it, for something that takes a few seconds */
class At {
    constructor(r, q, act, o) { this.r = r; this.q = q; this.o = o; this.t = 0; const m = r.moon.me, a = o.front ? q.yaw : Math.atan2(m.x - q.x, m.z - q.z), k = 0.42 + o.r; H.free(r); this.go = H.hop(r, q.x + Math.sin(a) * k, q.z + Math.cos(a) * k, a + Math.PI, { T: 0.8, up: 0.05 }); hold(r, act, view(r, a / D + (o.az || 62), 3.4, 1.35, { x: q.x + Math.sin(a) * k * 0.5, z: q.z + Math.cos(a) * k * 0.5 }, 1.15, 44)); H.how(r, ""); }
    step(dt, I) { this.t += dt; if (!this.on) { if (this.go(dt)) { this.on = 1; this.t = 0; this.o.start && this.o.start(this); } return; } if (this.o.step(this, dt, I)) { this.off_(); let_(this.r); this.r.act.look.x = 0; this.r.act.set("moon"); } }
    off_() { if (this.dr) { this.dr.dispose(); this.dr = null; } }
}
/** ☕ Tea, through a straw, through the drawer */
const tea = (r, q) => new At(r, q, "tea", { r: 0.32, front: true, az: 104,
    start(A) { r.act.set("moonHold", 0.3, 12); A.dr = drawer(r.moon.G); A.dr.g.visible = true; const k = r.suit && r.suit.kit; if (k) { k.add(A.dr.g); A.dr.g.position.set(0, 1.372, 0.262); } Hum.buckle(0.7); A.n = 0; A.s = -1; },
    step(A, dt, I) { A.pk = mix(A.pk || 0, 1, near(dt, 8)); A.dr.pull(A.pk); if (A.s >= 0) { A.s += dt; const u = Math.sin(clamp(A.s / 1.8) * Math.PI); r.act.add = { Spine: [0.30 * u, 0], Head: [0.10 * u, 0], UpperArmR: [-0.35 * u, 0], ForeArmR: [-0.6 * u, 0] }; if (A.s > 0.6 && !A.sl) { A.sl = 1; for (let i = 0; i < 5; i++) tone(220 + i * 34, 0.10, "sine", 0.035, 260 + i * 40, i * 0.12); } if (A.s > 1.9) { A.s = -1; A.sl = 0; const two = beside(q.x, q.z, "tea", 2.4); if (two && !A.two) { A.two = 1; say(TEA.two); emit("space:town", { together: "samovar" }); } else say(TEA.drink); if (++A.n >= 3) A.end = A.t; } return A.s > 0.9 && Math.hypot(I.moveX || 0, I.moveY || 0) > 0.6; } press(r, A.n ? USE.sip : finger(USE.tea)); if (I.interact || (H.T.bot != null && A.t > 0.5 && !A.n)) { A.s = 0; H.how(r, ""); } return !!A.end || (A.t > 0.6 && Math.hypot(I.moveX || 0, I.moveY || 0) > 0.6) || (H.T.bot != null && A.n > 0) || A.t > 60; } });
/** 🎵 No air: it's heard with her helmet against it, and only then */
const TUNE = [[0, 392], [1, 523], [1.5, 523], [2, 659], [3, 523], [4, 587], [4.5, 587], [5, 494], [6, 392], [7, 494], [8, 523], [9, 659], [10, 784], [11, 659], [12, 698], [12.5, 659], [13, 587], [14, 523]];
const listen = (r, q) => new At(r, q, "reach", { r: 0.34, front: true,
    start(A) { r.act.set("moonDip", 0.25, 12); A.k = 0; Hum.knock(0.10); TUNE.forEach(([b, f]) => sip.push(setTimeout(() => { if (H.T.act === A) { tone(f, 0.20, "triangle", 0.05); tone(f / 4, 0.12, "sine", 0.05); } }, 500 + b * 210))); say(RECORD.hear); },
    step(A, dt, I) { const u = sm(A.t / 0.5); r.her.obj.position.y = r.moon.G.h(r.her.obj.position.x, r.her.obj.position.z) - 0.09 * u; r.act.add = { Spine: [0.22 * u + 0.03 * Math.sin(A.t * 7.5) * clamp(A.t - 1), 0], Head: [0.12 * u, 0.12 * u] }; if (A.t > 3.9 && !A.said) { A.said = 1; say(RECORD.end); } return A.t > (H.T.quick ? 0.8 : 5.6) || (A.t > 0.8 && (I.interact || Math.hypot(I.moveX || 0, I.moveY || 0) > 0.6)); } });
/** ☎️ */
const dial = (r, q) => new At(r, q, "phone", { r: 0.36, front: true, az: 84, start(A) { r.act.set("moonHold", 0.3, 12); Hum.buckle(0.5); tone(440, 1.1, "sine", 0.03); tone(350, 1.1, "sine", 0.03); const L = TL.once("dial") ? PHONE.talk : PHONE.again; H.later(1.2, () => H.talk(...L, () => { A.end = A.t; })); }, step(A) { r.act.add = { UpperArmR: [-0.55, 0.15], ForeArmR: [-1.35, 0] }; return !!A.end || A.t > 26; } });
function toggle(q) { const v = q.on ? 0 : 1; TL.flip(q.lot, v); q.on = v; N.st.again = true; N.key = null; Hum.buckle(0.5); rumble(0.2, 0.3, 50); H.T.r.act.add = {}; if (q.id === "record" && v) say(LOOK.record); }
const finger = w => (input.device === "touch" ? SHORT[w] || w : w), LOOKS = new Set(Object.keys(LOOK));
/** What she can do where she stands → its word | null */
function words(r) {
    const m = r.moon.me, T = H.T; if (!N.st || T.act || !m || m.air > 0.05 || !inTown(m.x, m.z, 4)) return null; const set = (w, f) => { T.do = f; return finger(w); }; let b = null, bd = 1e9; const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw);
    for (const q of N.st.items) { if (q.hang || q.id === "gazebo" || (q.k == null && !SITS[q.id] && !LOOKS.has(q.id))) continue; const dx = q.x - m.x, dz = q.z - m.z, d = Math.hypot(dx, dz), k = KINDS[q.k], reach = 1.25 + (k ? k.r : 0.2); if (d > reach) continue; const s = d - 0.5 * (dx * fx + dz * fz) / Math.max(d, 0.1); if (s < bd) { bd = s; b = q; } } N.near = b; const S = seats(m), s = S.find(q => q.q === b) || S[0]; const sit = () => set(USE.sit, () => { T.act = new Sit(r, s); }); if (s && (!b || s.q === b || s.q.id === "gazebo")) return sit(); if (!b) return null;
    if (b.id === "samovar") return set(USE.tea, () => { T.act = tea(r, b); }); if (b.id === "phone") return set(USE.dial, () => { T.act = dial(r, b); }); if (b.id === "record" && b.on) return set(USE.ear, () => { T.act = listen(r, b); }); if (b.k != null && OPEN.has(b.id)) return set(b.on ? USE.off : USE.on, () => toggle(b)); if (LOOKS.has(b.id) && T.still > 0.3) return set(USE.look, () => { say(LOOK[b.id]); b.saw = N.t; }); return s && !LOOKS.has(b.id) ? sit() : null;
}

// ── all of it, round there.js ──
/** The basket and the mop stay by the ladder, and are both hers again when she comes by either (they lean 1.6 m apart: with the basket alone she'd stand somewhere without a flag) */
function leave(r) { const T = H.T; if (!T.box || !T.pole) return; N.leave = false; H.free(r); N.left = { box: T.box.wait, pole: T.pole && T.pole.wait }; T.box.wait = false; if (T.pole) T.pole.wait = false; }
function gather(r) { const T = H.T, m = r.moon.me; if (!T.box || T.act || N.C) return; const by = dist(T.box.g.position, m) < 2.6 || (N.left.pole && T.pole && dist(T.pole.g.position, m) < 2.6); if (!by) return; if (N.left.box && !did("ate")) { N.left.box = false; T.box.held = true; r.moon.G.cast(T.box.g, "live"); r.moon.G.changed(); Hum.pop(0.02); } if (N.left.pole && T.pole) { N.left.pole = false; T.pole.held = true; } }
function begin(r, There, been) {
    const M = r.moon, G = M.G; if (!N.next || N.next.r !== r || N.next.G !== G) { if (!N.next || N.next.G !== G) TL.fresh(); const g = build(r, G); while (!g.next().done); r.trash.push({ dispose() { if (N.now && N.now.r === r) drop(N.now); } }); TL.load(0).catch(() => 0); } if (N.now && N.now !== N.next) drop(N.now); N.now = N.next; N.next = null; N.r = r; N.G = G; N.st = N.now.st; N.t = 0; N.key = null; N.C = null; N.leave = false; N.left = { box: false, pole: false }; N.lonely = 0;
    There.rules.free = N.free || (N.free = (f => (x, z) => !inTown(x, z, 1) && f(x, z))(There.rules.free)); const s = sharedDebug.ST.on || sharedDebug.ST.next; N.st.shade = s && s.shade ? s.shade : null; lay(); const d = TL.D(), way = MW.S.now && MW.S.now.way;
    if (!d.bag && !been && !did("thing") && way && way !== "test" && !TL.L.skip) { TL.buy(MW.S.n % 2 ? 1 : 0); } if (d.bag && MW.S.now) { N.C = new Carry(r, d.bag); N.leave = true; leave(r); H.later(r.back ? 1.5 : 5.2, () => { if (N.C) H.talk(["L", SAID.out[N.C.id] || one(SAID.out.any), 0.8]); }); N.hint = r.back ? 9 : 10; TL.say(d.bag.k); } else TL.say(-1);
}
function step(r, dt, I) {
    const a = performance.now(), M = r.moon, m = M.me, T = H.T, G = M.G, st = N.st; if (!st || N.r !== r || !M.on) return; N.t += dt; const s = sharedDebug.ST.on; if (!st.shade && s && s.shade) { st.shade = s.shade; st.again = true; st.shAgain = true; }
    if (N.leave) leave(r); if (N.C) { if (!T.act) N.C.step(r, dt); else M.hands = null; } else M.hands = null; gather(r); const td = Math.hypot(m.x - T0.x, m.z - T0.z);
    if ((N.nt = (N.nt || 0) - dt) <= 0) { N.nt = 0.7; if (TL.readNotes(names()) || TL.L.ver !== N.ver) { if (!(T.act instanceof Place) && !(T.act instanceof Sit)) lay(); } if (td < 60) TL.load().catch(() => 0); if (N.C && N.t > 1) TL.place(N.t < 15); if (!N.sent && N.t > 6) { N.sent = 1; TL.send().catch(() => 0); } if (N.told !== (N.C ? N.C.k : -1)) { if (TL.say(N.C ? N.C.k : -1)) N.told = N.C ? N.C.k : -1; } }
    // (which way? she says it again now and then, while she is nowhere near)
    if (N.C && !T.act && N.t > N.hint) { N.hint = N.t + 40; if (td > 34) say(SAID.where); }
    // the place that waits for it
    if (N.C && !(T.act instanceof Place)) { const n = td < 24 && (N.t > 15 || !TL.switchOn()) ? TL.settle() : TL.L.held && TL.L.held.n; if (n != null) { const l = LOTS[n % P]; TL.L.lock = dist(l, m) < 9; st.wait(l, N.t, clamp(dist(l, m) / 11, 1, 1.7)); if (!N.C.near && dist(l, m) < 9) { N.C.near = 1; say(SAID.near); } } else st.wait(null); } else st.wait(null);
    if (!N.C && td < 16 && !N.lonely && TL.count() === 0) { N.lonely = 1; say(SAID.lonely); } if (T.act || !T.do) N.near = T.act ? null : N.near; others(st, dt); const c = ctx.camera; c.getWorldDirection(_b); const yaw = G.obj.rotation.y, l = Math.hypot(_b.x, _b.z) || 1; void yaw; G.obj.updateWorldMatrix(true, false); _b.transformDirection(_m.copy(G.obj.matrixWorld).invert()); const w = Math.hypot(_b.x, _b.z) || l; st.step(dt, m, { x: _b.x / w, z: _b.z / w }); let q = null, qd = 2.7; if (!T.act && !N.C) for (const e of st.items) if (e.name) { const d = Math.hypot(e.x - m.x, e.z - m.z); if (d < qd) { qd = d; q = e; } } st.who(q, c);
    const ms = performance.now() - a; N.cost += (ms - N.cost) * 0.05; N.peak = Math.max(N.peak, ms);
}
/** Whoever is up there too: what they carry, and how high the chair is that they sit on */
function others(st) {
    const L = sharedDebug.ST.L, on = new Set(); let c = 0; for (const o of L) { if (o.act === "chair") { let b = null, bd = 0.7; for (const q of st.items) { const S = q.hang ? null : SITS[q.id] || (KINDS[q.k] && KINDS[q.k].id === q.id ? KINDS[q.k].sit : null); if (!S || Math.hypot(q.x - o.x, q.z - o.z) > 2.2) continue; for (const s of S) { _a.set(s[0], s[1], s[2]).applyMatrix4(q.m); const d = Math.hypot(_a.x - o.x, _a.z - o.z); if (d < bd) { bd = d; b = _a.y - st.G.h(o.x, o.z); } } } o.low = b == null ? null : 0.66 - b; } else o.low = null;
        const k = TL.L.notes.get(o.uid); if (o.act === "carry" && !o.inside && k && k.k >= 0 && c < 2) { c++; on.add(o.uid); const K = KINDS[k.k], s = Math.sin(o.yaw), z = Math.cos(o.yaw), f = K.over ? 0.06 : 0.30 + K.r * 0.72; _m.makeRotationY(o.yaw + (K.over ? 0 : Math.PI)); _m.setPosition(o.x + s * f, N.h0(o.x, o.z) + o.y + (K.over ? 1.86 : TALL[K.id] > 1.3 ? 0.50 : 0.72), o.z + z * f); st.live("@" + o.uid, K.id, _m, 1); } } for (const k of [...st.lives.keys()]) if (k[0] === "@" && !on.has(k.slice(1))) st.live(k, "", null);
}
export function over(There) {
    return {
        start(r) { const been = did("down"); There.start(r); N.told = null; N.sent = 0; try { begin(r, There, been); } catch (e) { console.error("[moon town] start", e); } },
        step(r, dt, I) { There.step(r, dt, I); try { step(r, dt, I); } catch (e) { if (!N.err) { N.err = e; console.error("[moon town]", e); } } },
        words(r) {
            const T = H.T, m = r.moon.me; if (N.C && !T.act) { if (T.call && T.call.st === "ring") return There.words(r); T.do = null; const n = TL.L.held && TL.L.held.n; if (n != null && m.air < 0.05 && dist(LOTS[n % P], m) < 1.9 + N.C.r) { T.do = () => { T.act = new Place(r); }; return USE.down; } return ""; }
            // (her lunch is in the basket, and that stands by the ladder)
            if (N.left.box && !did("ate") && !T.act && dist(SPOT.picnic, m) < 3.2 && !(T.call && T.call.st === "ring")) { T.do = null; if (!N.bask) { N.bask = 1; say(SAID.basket); } return ""; } const w = There.words(r); if (w) return w; return words(r) || "";
        },
        stop(r) { for (const t of sip) clearTimeout(t); sip.length = 0; if (N.C) { H.talk(["L", SAID.kept]); N.C.drop(); N.C = null; } if (r.moon) r.moon.hands = null; if (N.st) N.st.wait(null); There.stop(r); if (N.left.box && H.T.box) H.T.box.g.visible = false; if (N.left.pole && H.T.pole) H.T.pole.g.visible = false; },
    };
}
export const townDebug = { N, TL, Place, Sit, seats, words, lay, tea, listen, dial, toggle, GOODS };
void calm; void tall; void LOW;
