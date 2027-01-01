// features/fivemin/sealine.js — A HUNDRED CARS ON THE ROAD UNDER THE SEA (state "smLine"): what the bagel (bagel.js), the drive-in (schlepin.js) and the soup (soup.js) of chapter 6 have in common. The picture is waterset.js's, whoever sits in the cars ringcars.js's.
// She leads and the others come after her: each looks only at the one in front, so when she brakes it goes back along the line by itself, car by car, and so does the going on.
//   opens({ id, need, NEEDS, x(z), y(z), end, from, SHOT, make(N), tick(N, dt, hand), frees(N) })          a scene. kit: cut, wait, when, says, honk …: the scene is an async function that tells itself with them
//   A shot: { rel: "car" | "at" | null, t: upright, w: sideways: [from, to, fov], drift: metres a second, go: { t, w, secs }: it moves over to there, aim(N): what it looks at instead (null: slowly back to where the shot looks), sun: [x, y, z, how much, colour], hemi }. "car": to her right, up, ahead of her; "at": from N.at.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels, models, cloneWithColors } from "../../models.js";
import { SKINS } from "../../car.js";
import { gfx } from "../../core/quality.js";
import { facts } from "./state.js";
import { fade } from "./stage.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import { promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import { faces } from "./guard.js";
import { Gold } from "./sheet.js";
import { RING, line } from "./waterpath.js";
import { makeWater } from "./waterset.js";
import { frontLamps } from "./frontlamps.js";
import { ringFolk } from "./ringcars.js";
import { GRID, HIGH, LOW, ringing } from "./coinnotes.js";
import { CAR_U } from "../town/carshape.js";
import { soft } from "./storm.js";
const V = THREE.Vector3, PI = Math.PI, _a = new V(), _b = new V(), _c = new V(), _d = new V(), _m = new THREE.Matrix4(), UP = new V(0, 1, 0);
export const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** gap: from one car to the next while they drive, near: when they stand (m) · v: how fast they drive (m/s) · coin: from one to the next (m) */
export const LINE = { gap: 9.6, near: 6.7, v: 8.2, coin: 5.2 };

/** Who's behind whom: s, metres along the road. gone: numbers that aren't in the line any more. */
export class Train {
    constructor(n, s0, v = 0) { this.s = Float64Array.from({ length: n + 1 }, (_, i) => s0 - i * LINE.gap); this.v = new Float32Array(n + 1).fill(v); this.b = new Float32Array(n + 1); this.dip = new Float32Array(n + 1); this.gone = new Set(); this.on = null; }
    tick(dt, s0, v0, solo = 0) {
        const { s, v, b, dip, gone } = this, k = LINE.v / (LINE.gap - LINE.near); b[0] = v0 < v[0] - 0.4 * dt || v0 < 0.2 ? 1 : 0; s[0] = s0; v[0] = v0; let p = 0;
        for (let i = 1; i < s.length; i++) { if (gone.has(i)) continue; const want = Math.min(solo && i === s.length - 1 ? solo : 99, cl((s[p] - s[i] - LINE.near) * k, 0, LINE.v * 1.25)), a = cl((want - v[i]) * 9, -6.5, 2.3), was = b[i]; v[i] = Math.max(0, v[i] + a * dt); s[i] = Math.min(s[i] + v[i] * dt, s[p] - LINE.near * 0.9); b[i] = a < -1.6 || v[i] < 0.12 ? 1 : a > -0.3 ? 0 : was; if (!was && b[i] && v[i] > 2 && this.on) this.on(i); dip[i] += (cl(a * 0.012, -0.055, 0.02) * (v[i] > 0.1 ? 1 : 0) - dip[i]) * tau(dt, 7); p = i; }
    }
}

let N = null, asked = null; export const sea = { get on() { return !!N; }, get st() { return N; } };
export const need = (...who) => { X.load("ringcars"); return Promise.all([F.luluReady(), FOLK.ready("getz", ...who), ensureModels(["lulu", "fiveTow", "fiveCart"])]); };
const goldOf = (D, own) => { const L = [], [a, b] = D.gold || [0, D.end]; for (let s = a, i = 0; s < b; s += LINE.coin, i++) L.push({ x: D.x(-s), z: -s, n: own.length ? own[i % own.length].n : i % 8 }); return L; };
export function opens(D) {
    HUD.prompt(""); const low = gfx.tier === "low", X_ = D.x, own = line(facts().wrote, facts().own).coins, coins = goldOf(D, own), S = makeWater({ low, open: true, line: { x: X_, end: D.end, coins }, tower: D.tower || [-46, 640], isle: false }), L = F.lulu(), sk = SKINS[ctx.car.skinKey] || SKINS.pink;
    const car = new THREE.Group(), body = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }); body.traverse(o => { if (/^(Driver|Hair_)/.test(o.name || "")) o.visible = false; }); car.add(body); S.scene.add(car); const glass = frontLamps(body); if (glass) S.set.own(glass.geometry, glass.material); F.atWheel(L, body);
    // (her tune goes on where it was: the coins lie on the road as long as there's a road)
    const gold = new Gold(Math.max(1, coins.length), (u, v, o) => o.set(u, 0.02, v)); S.scene.add(gold.obj);
    N = { S, D, L, car, body, gold, coins, low, scene: S.scene, set: S.set, M: X.mouth(), t: 0, st: 0, phase: "", shot: "", snap: true, w: [], log: [], s: D.from, v: LINE.v, want: LINE.v, stopAt: Infinity, side: 0, aside: 0, next: 0, rung: 0, near: null, idle: 0, me: { x: 0, y: 0, z: 0, h: PI, v: 0 }, at: new V(), list: Array.from({ length: RING.cars + 1 }, () => ({ x: 0, y: 0, z: 0, h: PI, lamp: 1, brake: 0, on: 1, tilt: 0 })), beam: { ahead: 0, on: 0 }, lit: 1, rain: 0, ears: 1, honks: 0, own: [] }; N.list[0].glass = !!glass;
    N.T = new Train(RING.cars, N.s, N.v); N.folk = ringFolk(S, low); N.sky = [CAR_U.uSkyHi, CAR_U.uSkyLo, CAR_U.uGround].map(u => [u, u.value.clone()]); CAR_U.uSkyHi.value.set("#16233d"); CAR_U.uSkyLo.value.set("#3a527c"); CAR_U.uGround.value.set("#07090d"); S.U.uRoad.value = 1;
    // (since the ring opened it isn't raining any more: stars, a moon, and the sea lies still)
    S.U.uClear.value = 1; S.U.uStorm.value = 0; S.U.uMoon.value.set(...(D.moon || [-0.26, 0.17, -1])).normalize();
    if (D.make) D.make(N); A.setMusic(null); faces(S.cam); setState("smLine"); return N;
}
registerState("smLine", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; for (const w of n.w) w.res(); n.M.stop(1); if (n.D.frees) n.D.frees(n); n.gold.dispose(); n.folk.dispose(); for (const [u, c] of n.sky) u.value.copy(c); n.S.dispose(); A.updateEngine(0, 0, 0, 0, false, false); X.free("ringcars"); if (n.D.id) X.free(n.D.id); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smLineHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

// ───────────── what a scene tells itself with ─────────────
export const when = (fn, max = 1e9) => new Promise(res => { if (N) N.w.push({ fn, max, t: 0, res }); else res(); }), wait = s => when(() => false, s), says = (id, f) => { if (!N) return Promise.resolve(); N.talks = f; N.log.push(id); return talk.say(id); };
export const cut = (name, o = {}) => { if (!N) return; Object.assign(N, { shot: name, st: 0, snap: true, ...o }); N.log.push(name); };
/** There's something to do (✋); true: she did it, false: it was so long nobody did anything, and it happens by itself. id: what it's called in the log · secs: or a function, which says when */
export async function hand(id, secs, where) { if (!N) return false; N.near = where || true; let did = false; N.use = false; const late = typeof secs === "function" ? secs : null; await when(() => (did = !!(N && N.use)) || late && late(), late ? 1e9 : secs); if (N) { N.near = null; N.log.push(did ? id : id + " by itself"); } return did; }
export const panOf = (q, S = N.S) => { _d.set(q.x, 0, q.z).applyMatrix4(S.cam.matrixWorldInverse); return cl(_d.x / (Math.abs(_d.z) + 6), -0.9, 0.9); };
export const far = q => { const c = N.S.cam.position; return Math.hypot(q.x - c.x, c.y - (q.y || 0), q.z - c.z); };
/** The i-th car says it with its horn, and its lamps: long, short, short. The further off, the smaller. take: which horn */
export const honk = (i, take = 4 + i % 7) => { const q = N.list[i], k = cl(14 / far(q), 0.10, 1); N.M.play("near-horn", { take, pan: panOf(q), rate: 0.94 + (i * 7 % 13) * 0.01, vol: 0.85 * k ** 0.6, hz: lerp(1300, 7000, k) }); q.says = 0; N.honks++; };
const LSS = [[0, 0.52], [0.66, 0.20], [0.98, 0.22]], blinks = t => LSS.some(([a, l]) => t >= a && t < a + l);
export const headOf = f => f.B.head;

function tick(dt, Pr) {
    N.t += dt; N.st += dt; const { S, me, T, D } = N, use = !!(Pr.interact || Pr.confirm), mx = Math.abs(input.moveX || 0) > 0.08 ? input.moveX : input.steer || 0, my = input.moveY || 0, gas = Math.max(input.throttle || 0, my < -0.45 ? -my : 0), brake = Math.max(input.brake || 0, my > 0.5 ? my : 0);
    N.hand = { use, gas, brake, mx }; N.use = N.use || use || N.pedal === "brake" && brake > 0.3 || N.pedal === "gas" && gas > 0.3; if (D.tick) D.tick(N, dt, N.hand); if (!N) return;
    // she drives; a little to the side if one wants to, and back on the gold by itself
    { let want = N.want; const left = N.stopAt - N.s; if (left < 200) want = Math.min(want, Math.sqrt(Math.max(0, left - 0.02) * 2 * (N.soft || 2.6))); N.v += cl(want - N.v, -(N.hard || 4) * dt, 2.0 * dt); if (N.v < 0.04 && want < 0.05) N.v = 0; N.s += N.v * dt; const o = N.side; N.off = lerp(N.off || 0, N.free ? -cl(mx, -1, 1) * 1.7 : 0, tau(dt, 1.8)); N.side = N.off + N.aside; N.yaw = lerp(N.yaw || 0, N.v > 0.5 ? cl((N.side - o) / Math.max(dt, 1e-3) / N.v, -0.5, 0.5) : 0, tau(dt, 8)); }
    place(me, N.s, N.side); me.h += N.yaw; me.v = N.v; if (N.lead) { N.lead.s += N.lead.v * dt; T.tick(dt, N.lead.s, N.lead.v, N.solo); } else T.tick(dt, N.s, N.v);
    const Q = N.list; for (let i = 0; i < Q.length; i++) { const q = Q[i]; if (i && T.gone.has(i)) { if (!q.mine) { q.x = 0; q.z = 6000; q.y = -60; q.on = 0; } } else if (i) { place(q, T.s[i], N.apart ? N.apart(i, T.s[i]) : 0); q.tilt += T.dip[i]; } q.brake += ((q.mine ? q.stops ? 1 : 0 : T.b[i] * (N.redder || 1)) - q.brake) * tau(dt, 14); let on = q.mine || !T.gone.has(i) ? 1 : 0; if (q.says !== undefined) { q.says += dt; on = blinks(q.says) ? 2.4 : 0.3; if (q.says > 1.3) q.says = undefined; } q.lamp += (on - q.lamp) * tau(dt, 26); }
    Q[0].x = me.x; Q[0].y = me.y; Q[0].z = me.z; Q[0].h = me.h;
    { const c = N.car; c.position.set(me.x, me.y - 0.02 + Math.sin(N.t * 9) * 0.006 * Math.min(1, me.v), me.z); c.rotation.set(0, 0, 0); c.rotation.order = "YXZ"; c.rotation.y = me.h; c.rotation.x = -(me.tilt || 0); N.dip = lerp(N.dip || 0, cl((N.v - (N.v0 ?? N.v)) / Math.max(dt, 1e-3) * 0.012, -0.05, 0.02), tau(dt, 7)); N.v0 = N.v; N.body.rotation.x = -N.dip; N.L.steer = cl(N.yaw * 3, -1, 1); N.L.look(N.eyes || null); if (N.L.obj.visible = !N.noLulu) N.L.update(dt, { sit: true, idle: false, talk: N.talks === N.L && !!talk.speaking() }); }
    // the gold: a coin rings when she's over it
    { const G = N.coins; while (N.next < G.length && -G[N.next].z < N.s + 17) { const q = G[N.next++]; N.gold.add(q.x, q.z, N.t < 0.2, 0); } while (N.rung < G.length && -G[N.rung].z < N.s + 1.2) { const i = N.rung++; if (N.t < 0.2) continue; N.gold.ring(i); if (N.ears > 0.05) note(G[i].n, i); } }
    { const w = S.wings, g = me.y < 0.02 ? cl((me.v - 1.5) / 9) : 0; S.WU.uGoes.value += (g - S.WU.uGoes.value) * tau(dt, 4); w.position.set(me.x, 0, me.z); w.rotation.y = me.h; w.visible = S.WU.uGoes.value > 0.02 || N.t < 0.4; }
    { const z = me.z, x = D.x, len = Math.min(46, Math.max(4, (N.reach ?? 1e9) + z * -1 - N.s)); S.light(x(z - 7), z - 7, x(z - len), z - len, 2.0, 0.62 * N.lit, 0); }
    view(dt); S.U.uMe.value.set(me.x, me.z, me.h, me.y < 0.02 ? cl(me.v / 5) : 0); S.U.uGo.value = -me.z; { const [a, b] = D.gold || [0, D.end]; S.U.uLit.value.set(a, Math.min(b, N.s + 62), N.glows ?? 1, N.s); } N.folk.place(N, dt); S.put(Q); if (D.draws) D.draws(N, dt); N.folk.update(dt, N); if (N.folk.C.squeak) N.M.play("cart-wet", { rate: 0.95 + 0.15 * cl(me.v / 12), vol: (N.lone ? 0.24 : 0.34) * N.ears * (1 - (N.still || 0)) * cl(9 / far(me), 0.15, 1) }); S.update(dt); N.gold.tick(dt); sounds(dt);
    const L = N; for (const r of [...L.w]) { r.t += dt; if (r.t >= r.max || r.fn()) { L.w.splice(L.w.indexOf(r), 1); r.res(); } }
    thumbs.one(); thumbs.pedals(!!N.free || N.pedal); thumbs.stick(N.free || N.stick ? "on" : "soft"); if (N.near && !ctx.paused) { const p = N.near === true ? _a.set(me.x, me.y + 1.9, me.z) : N.near; promptAt(glyph("interact"), p, S.cam, 60); } else HUD.prompt("");
}
/** Somebody s metres up the road, `side` to its left. */
export function place(o, s, side = 0) { const D = N.D, z = -s, dx = D.x(z - 1) - D.x(z + 1), h = Math.atan2(dx, -2); o.h = h; o.x = D.x(z) + Math.cos(h) * side; o.z = z - Math.sin(h) * side; const y = D.y; o.y = y ? y(z) : 0; o.tilt = y ? Math.atan((y(z - 1.2) - y(z + 1.2)) / 2.4) : 0; return o; }
function note(n, i) { const M = N.M, now = M.now(), late = now < 0 ? 0 : Math.ceil(now / GRID) * GRID - now, say = (m, vol) => M.play("coin", { ...ringing(m), vol: vol * N.ears, late, pan: 0 }); say(HIGH(n), 0.55); if (i % 8 === 0) { const m = LOW[(i / 8) % 8]; say(m, 0.45); say(m + 12, 0.35); } }

// ───────────── the picture ─────────────
const spot = (q, rel, o) => { if (rel === "car") { const { me } = N, s = Math.sin(me.h), c = Math.cos(me.h); return o.set(me.x - c * q[0] + s * q[2], me.y + q[1], me.z + s * q[0] + c * q[2]); } return rel === "at" ? o.set(N.at.x + q[0], N.at.y + q[1], N.at.z + q[2]) : o.set(q[0], q[1], q[2]); };
const _p = new V(), _q = new V(), _cc = new THREE.Color();
function view(dt) {
    const { S, D } = N, c = S.cam, P = D.SHOT[N.shot]; if (!P) return; const k = c.aspect < 1 ? "t" : "w", [f0, t0, fov0] = P[k], d = P.drift || [0, 0, 0], u = N.st, G = P.go, g = G ? soft() ? 1 : ease((u - (G.late || 0)) / G.secs) : 0; let fov = fov0;
    if (P.rel && P.still && !N.snap) { /* (the lens stands where it was put, and looks after her) */ spot(t0, P.rel, _b); } else { spot(f0, P.rel, _a); spot(t0, P.rel, _b); if (P.still) _p.copy(_a); }
    if (P.still) _a.copy(_p); if (G) { const [f1, t1, fov1] = G[k]; _a.lerp(spot(f1, P.rel, _c), g); _b.lerp(spot(t1, P.rel, _c), g); fov = lerp(fov0, fov1, g); }
    if (P.aim) { const at = P.aim(N); if (at) N.aimed = at; else if (N.aimed) { const q = N.aimed, w = tau(dt, 1.1); q[0] += (_b.x - q[0]) * w; q[1] += (_b.y - q[1]) * w; q[2] += (_b.z - q[2]) * w; } if (N.aimed) _b.set(...N.aimed); }
    if (!soft()) { _a.x += d[0] * u; _a.y += d[1] * u; _a.z += d[2] * u; const sw = (P.sway ?? 1) * 0.012; _a.x += Math.sin(N.t * 0.6) * sw; _a.y += Math.sin(N.t * 0.83) * sw; }
    c.position.copy(_a); c.quaternion.setFromRotationMatrix(_m.lookAt(_a, _b, UP)); c.fov = fov; c.near = 0.1; c.updateProjectionMatrix(); c.updateMatrixWorld(); N.snap = false; S.U.uUp.value = 0;
    const s = S.set.sun, L = P.sun || [0, 0, 0, 0.9, "#c9d6ff"]; if (L[0] || L[2]) s.position.set(L[0], L[1], L[2]).normalize().multiplyScalar(6); else s.position.set(_a.x - _b.x, 0, _a.z - _b.z).normalize().multiplyScalar(6).setY(5); s.color.set(L[4]); s.intensity = L[3]; S.set.hemi.intensity = P.hemi ?? 1; if (D.lights) D.lights(N, dt, P);
}
function sounds(dt) {
    const { M, me, S } = N, e = N.ears, v = cl(me.v / 12), still = N.still || 0, q = 1 - still, wet = (me.y < 0.02 ? 1 : 0) * (1 - 0.95 * still); /* (still: the noise has gone away. A little of the water she drives through is all there is) */ M.tick(); const inCar = /car/.test((N.D.SHOT[N.shot] || {}).rel || ""); M.to("rain-roof", (inCar ? 0.40 : 0.10) * N.rain * q, { tc: 0.35 }); M.to("rain-ground", (inCar ? 0.20 : 0.34 * (N.soft || 1)) * N.rain * q, { tc: 0.35, wide: 1 }); M.to("tires-wet", v * 0.5 * wet, { tc: 0.3 }); M.to("water-run", cl(me.v / 10) * (0.30 - 0.12 * still) * (me.y < 0.02 ? 1 : 0), { tc: 0.4 }); M.to("wipers", inCar ? 0.26 * N.rain * q : 0, { tc: 0.4 }); M.to("engines", N.lone ? 0 : (0.27 + 0.09 * v) * e * q, { tc: still ? 0.4 : 0.9 }); M.to("sea-storm", 0.07 * q, { tc: still ? 0.4 : 1.2, wide: 1, hz: 900 }); M.to("wind-low", 0.07 * N.rain * q, { tc: still ? 0.4 : 1.2, wide: 1 });
    A.updateEngine(me.v * lerp(0.4, 1, e), 0.15, 0, 0, false, e > 0.02 && still < 0.6 && !(N.soft < 1)); /* (one turns the engine off to hear what somebody calls over the water) */ if (N.D.sounds) N.D.sounds(N, dt);
}
export { fade, rumble, FOLK, X, soft };
