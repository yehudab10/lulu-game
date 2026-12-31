// features/fivemin/bigwater.js — 6.3 THE RING OPENS (state "smWater", in waterset.js): a ring of a hundred cars on black water; Lulu drives into it, says hello, and turns out of it, and they come after her, in the line the player wrote (chapter 6). Names begin with bw….
// Nobody speaks. She steers all the time: whoever does nothing is nudged by the man in the minivan, and on the gold the car finds its own way. The cars are one thread (waterpath.js), so nobody can be lost.
// Two pictures only: behind her car, and straight from above. Between them the lens goes up, once.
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
import * as thumbs from "./thumbs.js";
import { promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as X from "./sound.js";
import { faces } from "./guard.js";
import { Gold } from "./sheet.js";
import { horn } from "./holdhorn.js";
import { RING, LONG, Thread, Convoy, line, round } from "./waterpath.js";
import { makeWater, SEA } from "./waterset.js";
import { ringFolk } from "./ringcars.js";
import * as FOLK from "./people.js";
import { GRID, HIGH, LOW, ringing } from "./coinnotes.js";
import { CAR_U } from "../town/carshape.js";
import { soft } from "./storm.js";

/** Metres a second: the ring; when the light lies down in it; when it waits to be led · on the line by itself, at first and from above; with the gas, with the brake · how fast the wheel turns her (rad a second), how far from the middle she may draw (m) */
export const SPEED = { ring: 6.2, slow: 1.15, line: 9.5, far: 13.5, gas: 1.35, brake: 0.6, turn: 0.85, off: 26 };
/** Where the ring's gap is when she comes (rad: 0 is right, a quarter turn is up) · where the light stops · where she goes out of it. Seconds: how long the light only lies there · till the man blinks at her, till she goes in by herself · till he honks for her · the answer, once round · till she's nudged out (horn and out: twice as long for somebody whose hand is on something that does nothing here) */
export const AT = { gap: -2.72, light: -0.84, out: 0 }, WAIT = { lies: 2.6, blink: 3.2, go: 6, horn: 5.5, round: 6.4, out: 7 };
/** Getz: when he holds the tray out (s in the ring), how long · too fast: how long she may (s), from which one on they wait, till one may call them, till they come anyway · the end: how long after the last one is out the picture begins to turn (upright), how long that takes, how long it stays */
export const CAKE = { at: 1.4, wait: 5.5 }, LATE = { fast: 3.0, from: 91, call: 1.6, come: 11 }, TURN = { from: 1.6, secs: 7.5, stay: 3.6 };
/** How the lens goes up: when it starts, how long it takes (s after she's out) · the angle at the bottom, at the top (upright, sideways). */
export const RISE = { from: 5.4, secs: 10.5, t: [62, 46], w: [46, 40] };
const V = THREE.Vector3, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), _a = new V(), _b = new V(), _c = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), UP = new V(0, 1, 0);
let N = null; export const water = { get on() { return !!N; }, get st() { return N; } };
Object.assign(X.NEEDS, { water: ["rain-roof", "rain-ground", "tires-wet", "wipers", "sea-storm", "wind-low", "coin", "splash", "water-run", "relay", "foil"] });
export const need = () => { X.load("water"); X.load("ringcars"); return Promise.all([F.luluReady(), FOLK.ready("getz"), ensureModels(["lulu", "fiveTow", "fiveCart"])]); };

export function enter() {
    HUD.prompt(""); const low = gfx.tier === "low", way = line(facts().wrote, facts().own), S = makeWater({ low, line: way }), L = F.lulu(), sk = SKINS[ctx.car.skinKey] || SKINS.pink;
    const car = new THREE.Group(), body = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }); body.traverse(o => { if (/^(Driver|Hair_)/.test(o.name || "")) o.visible = false; }); car.add(body); S.scene.add(car); F.atWheel(L, body);
    const own = new THREE.PointLight("#ffd9e0", 0, 9, 1.4); own.position.set(0, 4.2, 0); car.add(own);      // (from above the others go dark; she doesn't)
    const gold = new Gold(way.coins.length, (u, v, o) => o.set(u, 0.02, v)); S.scene.add(gold.obj);
    N = { S, L, own, car, body, way, gold, low, M: X.mouth(), t: 0, ht: 0, phase: "come", head: AT.gap - 0.80, v: SPEED.ring, idle: 0, near: null, me: { x: 0, z: 0, h: 0 }, list: Array.from({ length: RING.cars + 1 }, () => ({ x: 0, z: 0, h: 0, lamp: 1, brake: 0, on: 1 })), beam: { a: 2.2, on: 1, lie: 0, ahead: 0 }, sy: 0, turn: 0, flip: 0, up: 0, roll: 0, next: 0, rung: 0, toot: null, hello: 0, pulse: [], cam: new V(), look: new V(), fov: 60, snap: true, box: null, runs: [] };
    const r = RING.r + 27, a = AT.gap - 0.10; N.me.x = Math.cos(a) * r; N.me.z = -Math.sin(a) * r; N.me.h = Math.atan2(-N.me.x, -N.me.z) + 0.10; N.from = { ...N.me }; N.folk = ringFolk(S, low); N.sky = [CAR_U.uSkyHi, CAR_U.uSkyLo, CAR_U.uGround].map(u => [u, u.value.clone()]); CAR_U.uSkyHi.value.set("#0d131f"); CAR_U.uSkyLo.value.set("#1d2738"); CAR_U.uGround.value.set("#07090d");
    A.setMusic(null); faces(S.cam); setState("smWater");
}
registerState("smWater", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; A.sfxHorn(false); n.M.stop(1); n.gold.dispose(); n.folk.dispose(); for (const [u, c] of n.sky) u.value.copy(c); n.S.dispose(); A.updateEngine(0, 0, 0, 0, false, false); X.free("water"); X.free("ringcars"); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smWaterHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });
const tall = () => N.S.cam.aspect < 1, phase = p => { N.phase = p; N.ht = 0; N.idle = 0; N.near = null; };

// ───────────── long, short, short ─────────────
const LSS = [[0, 0.62], [0.80, 0.24], [1.18, 0.26]], blinks = (t, u = 1) => { t /= u; for (const [a, l] of LSS) if (t >= a && t < a + l) return true; return false; };
/** Her own horn: the first press is long, the next two are short, whatever the rhythm; and if she stops after one, the rest comes by itself. */
function toot(dt, use) {
    const T = N.toot; if (!T) return false; T.t += dt; if (use && T.i < 3 && T.t > 0.12) T.want = true; const [, len] = LSS[Math.max(0, T.i - 1)];
    if (T.on && T.t > len) { A.sfxHorn(false); T.on = false; T.t = 0; } if (!T.on && T.i < 3 && (T.want && T.t > 0.09 || T.t > 0.55 || T.auto && T.t > 0.17)) { T.i++; T.t = 0; T.on = true; T.want = false; A.sfxHorn(true); rumble(0.25, 0.2, T.i === 1 ? 260 : 110); }
    if (!T.on && T.i >= 3 && T.t > 0.3) { N.toot = null; return true; } return false;
}
const panOf = q => { _a.set(q.x, 0, q.z).applyMatrix4(N.S.cam.matrixWorldInverse); return clamp(_a.x / (Math.abs(_a.z) + 20), -0.9, 0.9); };
/** A car says it too, with its lamps and its horn. */
/** Its horn: Getz's truck, one on a bicycle bell, one who can't stop, each of them once; and the others. The further off, the smaller. */
const ONCE = { 55: 1, 37: 2, 71: 3 };
function honks(i, q) { const c = N.S.cam.position, m = Math.hypot(q.x - c.x, c.y, q.z - c.z), k = clamp(16 / m, 0.10, 1), pan = panOf(q); if (!N.M.play("near-horn", { take: ONCE[i] || 4 + i % 7, pan, rate: 0.94 + (i * 7 % 13) * 0.01, vol: 0.95 * k ** 0.45, hz: lerp(1300, 7000, k) })) horn(i, pan); }
const answers = (i, late = 0) => N.pulse.push({ i, t: -late, said: false });

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const { S, me } = N, use = !!(Pr.interact || Pr.confirm), my = input.moveY || 0, mx = Math.abs(input.moveX || 0) > 0.08 ? input.moveX : input.steer || 0, gas = Math.max(input.throttle || 0, N.roll < 0.5 && my < -0.45 ? -my : 0), brake = Math.max(input.brake || 0, N.roll < 0.5 && my > 0.5 ? my : 0);
    const hand = use || gas > 0.3 || Math.abs(mx) > 0.3 || Math.abs(my) > 0.3; N.idle = hand ? 0 : N.idle + dt; N.near = null; let ph = N.phase; const L0 = S.line;
    // ── the ring ──
    if (ph !== "line") {
        let want = SPEED.ring;
        if (ph === "come" || ph === "gap") {      // (it goes by; the gap comes; the man behind it lets her in)
            const d = wrap(AT.gap - N.head) * RING.r; if (d < 14) want = Math.max(0, d * 0.42); if (ph === "come" && d < 3.5) phase("gap"); if (d < 0.05) want = 0; const k = ease(Math.min(1, N.t / 3)); me.x = N.from.x + Math.sin(N.from.h) * 5 * k; me.z = N.from.z + Math.cos(N.from.h) * 5 * k; me.v = 5 / 3 * (k < 1 ? 1 : 0);
            if (N.phase === "gap") { N.near = true; if (N.ht > WAIT.blink && !N.blinked) { N.blinked = true; N.pulse.push({ i: 1, t: 0, kind: "blink", said: true }); } if (use || gas > 0.3 || my < -0.4 || N.ht > WAIT.go) { N.near = null; phase("in"); N.in = { ...me, k: 0 }; N.M.play("splash", { vol: 0.5 }); } }
        } else if (ph === "in") want = 3.2; else if (ph === "ring") { const left = AT.light - N.head; want = left < 0.42 ? lerp(SPEED.slow, SPEED.ring, clamp(left / 0.42)) : SPEED.ring; if (left < 0.34) phase("stops"); }
        else { const left = (AT.out - N.head) * RING.r; want = ph === "out" ? Math.min(1.5, Math.max(0, left * 0.5)) : Math.min(SPEED.slow + Math.max(0, AT.light - N.head) * 9, Math.max(0.3, left * 0.09)); }
        if (/ring|stops/.test(ph)) { const f = N.folk; if (!N.cake && N.ht > CAKE.at) { N.cake = 1; f.offer(); N.M.play("tray-slides", { vol: 1, pan: -0.35 }); } if (f.here) { N.near = true; if (use && f.take()) { N.near = null; N.cake = 2; N.M.play("foil", { vol: 0.35, pan: -0.3 }); rumble(0, 0.2, 40); } else if (f.K.t > CAKE.wait || ph === "stops") f.pass(); } }
        N.v += clamp(want - N.v, -2.6 * dt, 1.8 * dt); if (want === 0 && N.v < 0.05) N.v = 0; N.head += N.v / RING.r * dt; for (let i = 1; i < N.list.length; i++) round(N.head, i * RING.gap, N.list[i]);
        if (ph === "in") { const q = N.in; q.k = Math.min(1, q.k + dt / 2.6); const k = ease(q.k), s = round(N.head, 0, _s), u = 1 - k; const cx = q.x + Math.sin(q.h) * 13, cz = q.z + Math.cos(q.h) * 13, x = u * u * q.x + 2 * u * k * cx + k * k * s.x, z = u * u * q.z + 2 * u * k * cz + k * k * s.z, dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); if (d > 0.004) me.h += wrap(Math.atan2(dx, dz) - me.h) * tau(dt, 9); me.x = x; me.z = z; me.v = d / Math.max(dt, 1e-3); if (q.k >= 1) { phase("ring"); me.h = s.h; } }
        else if (!/come|gap/.test(ph)) { const s = round(N.head, 0, _s); N.sway = lerp(N.sway || 0, clamp(mx) * 0.35, tau(dt, 3)); me.x = s.x + Math.cos(N.head) * N.sway; me.z = s.z - Math.sin(N.head) * N.sway; me.h = s.h; me.v = N.v; }
    }
    ph = N.phase;
    // ── the light: round and round; slower; it stops ──
    const B = N.beam, to = Math.atan2(LIE[0] - SEA.tower[0], -(LIE[1] - SEA.tower[1])); if (ph === "ring" && !B.set) { B.set = 1; const secs = (AT.light - 0.34 - N.head) * RING.r / SPEED.ring, d = wrap(to - 2.1 - B.a), n = Math.round((0.8 * secs - d) / (2 * PI)); B.rate = Math.max(0.3, (d + 2 * PI * n) / secs); }
    if (ph === "stops" || B.lie > 0 && B.lie < 1) { if (!B.v) { let d = wrap(to - B.a); while (d < 1.2) d += 2 * PI; B.v = d; B.from = B.a; B.k = 0; } B.k = Math.min(1, B.k + dt / (B.v / 0.40)); B.a = B.from + B.v * (1 - (1 - B.k) ** 2); B.lie = clamp((B.k - 0.55) / 0.45); if (B.k >= 1 && ph === "stops") { B.lie = 1; N.lay = (N.lay || 0) + dt; if (N.lay > WAIT.lies) phase("hello"); } } else if (!B.lie) B.a += dt * (B.rate || 0.80);
    // ── hello ──
    const done = toot(dt, use);
    if (ph === "hello") {
        if (done) { N.hello++; N.wait = N.hello > 1 ? 1.5 : 3.4; if (N.hello === 1 && facts().crossed === "honked") answers(1, 0.7); }
        if (!N.toot && !N.wait) { if (N.ht > 0.9) N.near = true; if (N.near && (use || N.idle > WAIT.horn && N.ht > WAIT.horn || N.ht > WAIT.horn * 2)) { const auto = !use; N.near = null; if (auto && N.hello === 1) { answers(1); N.wait = 2.2; N.hello = 2; } else { N.toot = { i: 0, t: 1, on: false, want: true, auto }; } } } else if (N.toot && !N.toot.on && N.toot.i < 3) N.near = true;
        if (N.wait) { N.wait -= dt; if (N.wait <= 0) { N.wait = 0; N.idle = 0; N.ht = 0.5; if (N.hello > 1) phase("answer"); } }
    } else if (ph === "answer") {
        // (far away it goes out, and on: long, short, short. Then it comes over the water, and lies on her car)
        const t = N.ht; B.on = t < 0.9 ? 0 : t < 4.0 ? (blinks(t - 0.9, 1.45) ? 1 : 0) : 1; B.ahead = ease((t - 3.4) / 2.0); if (t > 5.6) { phase("round"); for (let i = 1; i <= RING.cars; i++) { const q = N.list[i], w = (((N.head - Math.atan2(-q.z, q.x)) % (2 * PI)) + 2 * PI) % (2 * PI); answers(i, 0.15 + w / (2 * PI) * WAIT.round); } }
    } else if (ph === "round") { if (N.ht > WAIT.round + 1.5) phase("out"); }
    else if (ph === "out") {      // (…and it goes ahead of her, out of the ring)
        B.go = ease(N.ht / 1.6); if (N.ht > 0.7) N.near = true; const nudge = N.ht > WAIT.out && N.idle > 1.5 || N.ht > WAIT.out * 2; if (nudge && !N.nudged) { N.nudged = N.t; answers(1); rumble(0.35, 0.1, 160); }
        if (N.ht > 0.7 && (use || mx > 0.3 || gas > 0.4) || N.nudged && N.t - N.nudged > 1.4) { N.near = null; way_();  phase("line"); N.th = new Thread(N.head); N.cars = new Convoy(N.th); N.out = N.t; N.v0 = N.v; me.v = Math.max(1, N.v); me.h = round(N.head, 0, _s).h; N.M.play("splash", { vol: 0.8 }); }
    }
    if (ph === "line") { const free = !N.whole; N.foot = brake > 0.3 ? (N.foot || 0) + dt : 0; drive(dt, free ? mx : 0, free ? my : 0, free ? gas : 0, free ? brake * (1 - ease((N.foot - 6) / 4)) : 0);          // (a foot that stays on the brake: after a while it rolls on as if by itself. It was at 8 m/s to the end)
        late(dt, use, done); }
    // ── who blinks ──
    for (const q of N.list) q.on = 1; for (let i = N.pulse.length - 1; i >= 0; i--) { const p = N.pulse[i], q = N.list[p.i]; p.t += dt; if (p.t < 0) continue; const u = p.kind === "pip" ? 0.2 : p.kind ? 0.55 : 0.8 + (p.i * 7 % 5) * 0.08; if (!p.said) { p.said = true; if (p.i < 4 || p.i % 2) honks(p.i, q); } q.on = p.kind === "pip" ? 2.4 : p.kind ? (p.t % 0.36 < 0.17 ? 2.4 : 0.25) : blinks(p.t, u) ? 2.6 : 0.16; if (p.t > (p.kind === "pip" ? 0.26 : p.kind ? 0.72 : 1.5 * u)) N.pulse.splice(i, 1); }
    const L = N.list; L[0].x = me.x; L[0].z = me.z; L[0].h = me.h; L[0].on = N.toot && N.toot.on ? 1.8 : 1; const cr = N.v; for (let i = 0; i < L.length; i++) { const q = L[i]; q.lamp += (q.on - q.lamp) * tau(dt, 26); q.brake += ((ph !== "line" && cr < 2.6 ? 0.55 + 0.45 * Math.max(0, Math.sin(N.t * 0.7 + i * 1.9)) : 0) - q.brake) * tau(dt, 4); }
    // ── her car ──
    const c = N.car; c.position.set(me.x, -0.02 + Math.sin(N.t * 9) * 0.006 * Math.min(1, me.v), me.z); c.rotation.set(0, me.h, 0); N.body.rotation.z = lerp(N.body.rotation.z, clamp(N.turn * 0.05), tau(dt, 5)); c.visible = N.S.cam.position.y < 130; N.L.steer = clamp(N.turn * 1.2); N.L.obj.visible = N.S.cam.position.y < 26; if (N.L.obj.visible) N.L.update(dt, { sit: true, idle: false }); const quiet = /stops|hello|answer/.test(ph) ? clamp(((N.beam.k || 0) - 0.35) / 0.4) : Math.max(clamp(N.up / 0.7), hushed()); A.updateEngine(me.v * (1 - 0.85 * quiet), gas, 0, 0, false, quiet < 1); /* (she lets it roll; it winds down, and is off) */
    { const w = S.wings, g = /line|in$/.test(ph) ? clamp((me.v - 1.5) / 9, 0, 1.15) : 0; S.WU.uGoes.value += (g - S.WU.uGoes.value) * tau(dt, 4); w.position.set(me.x, 0, me.z); w.rotation.y = me.h; w.visible = (S.WU.uGoes.value > 0.02 || N.t < 0.4) && N.up < 0.5; }      // (drawn once at the start, so that nothing has to be made ready when she turns out)
    shine(dt); view(dt); S.U.uMe.value.set(me.x, me.z, me.h, clamp(me.v / 5)); S.U.uGo.value = -me.z; N.folk.place(N, dt); S.put(L); N.folk.update(dt, N); if (N.folk.lands) { N.folk.lands = false; N.M.play("tray-lands", { vol: 0.9, pan: panOf(L[56]) }); } if (N.folk.C.squeak && N.up < 0.9 && hushed() < 0.4) N.M.play("cart-wet", { rate: 0.95 + 0.15 * clamp(me.v / 12), vol: (0.32 + 0.12 * clamp(me.v / 10)) * (1 - N.up) }); S.update(dt); N.gold.tick(dt); N.gold.obj.visible = N.S.U.uUp.value < 0.75; sounds();
    for (const r of [...N.runs]) { r.t += dt; if (r.when()) { N.runs.splice(N.runs.indexOf(r), 1); r.res(); } }
    thumbs.pedals(ph === "line" && N.up < 0.6); thumbs.stick(ph === "out" || ph === "line" && N.up < 0.12 ? "on" : "soft"); if (N.near && !ctx.paused) promptAt(glyph("interact"), N.folk.here ? _a.copy(N.folk.cake.tray.position).setY(1.45) : N.shot === "face" ? _a.set(me.x + Math.sin(me.h) * 1.7, 0.95, me.z + Math.cos(me.h) * 1.7) : _a.set(me.x, 1.85, me.z), S.cam, 46); else HUD.prompt("");
}
/** Her own eight shine before anybody is there. */
const way_ = () => N.way.coins.forEach((c, i) => { if (c.own) N.S.spark(i); });
const _s = {};
/** Where the light lies down: through the ring, fifteen metres to her left, and on into the dark (not on her: that comes later). */
const LIE = [366, -760];

// ───────────── the line ─────────────
/** She draws. No hand on it: from coin to coin. A hand: where she wants, but never back, and never out of the picture; and as soon as it lets go, the gold has the wheel again. */
function drive(dt, mx, my, gas, brake) {
    const { me, S } = N, W = N.way, r = N.roll, side = Math.abs(my) < 0.25 ? mx * (1 - r * 0.3) : mx * (1 - r) + my * r, on = Math.abs(side) > 0.15, u = N.t - N.out, end = -me.z > W.end + 40;
    N.held = on ? 1 : Math.max(0, (N.held || 0) - dt / 0.8); const x0 = W.x(me.z), off = me.x - x0, ahead = 7 + me.v * 0.75, tx = W.x(me.z - ahead), auto = clamp(wrap(PI - Math.atan2(me.x - tx, ahead) * -1 - me.h) * 1.9, -0.95, 0.95), free = 1 - ease((Math.abs(off) - SPEED.off * 0.55) / (SPEED.off * 0.45)), out = Math.sign(-side) === Math.sign(-off) ? free : 1;
    // (nose +z at h 0; up the line is h = π; a turn to the right makes h smaller)
    let turn = lerp(auto, -side * SPEED.turn * out, on ? 1 : N.held); if (on && out < 1) turn = lerp(auto, turn, out); N.turn = lerp(N.turn, turn, tau(dt, on ? 5 : 3)); me.h += N.turn * dt * clamp(me.v / 5); const e = wrap(me.h - PI); if (Math.abs(e) > 1.12) me.h = PI + Math.sign(e) * 1.12;
    const deep = clamp((Math.abs(off) - 4) / 10), top = lerp(SPEED.line, SPEED.far, ease((u - RISE.from - 4) / 9)) * (1 + (SPEED.gas - 1) * gas) * (1 - (1 - SPEED.brake) * brake) * (1 - 0.18 * deep); me.v += (top - me.v) * tau(dt, me.v < top ? 0.75 : 1.4); if (end) me.v = Math.max(0, me.v);
    me.x += Math.sin(me.h) * me.v * dt; me.z += Math.cos(me.h) * me.v * dt; N.th.push(me.x, me.z); N.cars.tick(dt, me.v); const L = N.list; for (let i = 1; i < L.length; i++) N.th.at(N.cars.s[i], L[i]); N.v = me.v;
    // the gold: the next one goes on, and when she's over it, it rings
    const G = W.coins; while (N.next < G.length && G[N.next].z > me.z - 15 - me.v * 0.5) { const q = G[N.next]; N.gold.add(q.x, q.z, false, 0); S.spark(N.next); N.next++; }
    while (N.rung < G.length && G[N.rung].z > me.z - 1.2) { const i = N.rung++, q = G[i], near = Math.abs(q.x - me.x) < 6; N.gold.ring(i); note(i, near ? 1 : 0.45); if (near && N.up < 0.5) rumble(0, 0.16, 30); }
    // (whoever comes over the eight that were laid by hand says so)
    if (W.coins.some(c => c.own)) { N.over ||= 0; while (N.over < RING.cars && N.cars.s[N.over + 1] > N.th.out && -L[N.over + 1].z > W.bend + 2 * LONG.own) { const i = ++N.over; N.pulse.push({ i, t: 0, kind: "pip", said: true }); pip(i, panOf(L[i])); } }
    N.inside = N.cars.inside; if (!N.inside && !N.whole) N.whole = N.t;
}
/** She drives too fast: the last lights stop, and wait. A horn, and they come on; and after a while they do so anyway. */
function late(dt, use, done) {
    const C = N.cars, top = lerp(SPEED.line, SPEED.far, ease((N.t - N.out - RISE.from - 4) / 9)); if (!C.hold) { N.fast = Math.max(0, (N.fast || 0) + (N.me.v > top * 1.16 && !N.whole ? dt : -dt * 0.5)); if (N.fast > LATE.fast && !N.uncalled && C.s[LATE.from] < C.th.out - 20) { C.hold = LATE.from; N.fast = 0; N.lost = 0; } return; }
    N.lost += dt; const on = () => { C.hold = 0; N.fast = -4; for (let i = LATE.from; i <= RING.cars; i++) answers(i, 0.25 + (i - LATE.from) * 0.16); }; if (N.toot) { if (!N.toot.on && N.toot.i < 3) N.near = true; } else if (done) on(); else { if (N.lost > LATE.call && N.up > 0.85) N.near = true; if (N.near && use) { N.near = null; N.toot = { i: 0, t: 1, on: false, want: true }; } else if (N.lost > LATE.come) { N.uncalled = true; answers(1); on(); } }          // (nobody called them: from now on they keep up. With a foot on the gas for good they were left behind again every few seconds, and the line was never whole)
}
/** One short word of a horn, a long way down. */
const pip = (i, pan) => N.M.play("pip", { take: 1 + i * 2 % 5, rate: 0.90 + (i * 5 % 9) * 0.025, pan, vol: 0.5 });
/** Her own tune, a coin at a time, on the beat's grid; and under every eighth one something low. */
function note(i, k) {
    const M = N.M, q = N.way.coins[i], now = M.now(), late = now < 0 ? 0 : Math.ceil(now / GRID) * GRID - now, say = (m, vol) => M.play("coin", { ...ringing(m), vol, late, pan: 0 }); say(HIGH(q.n), (q.own ? 0.8 : 0.62) * k); if (i % 8 === 0) { const m = LOW[(i / 8) % 8]; say(m, 0.55 * k); say(m + 12, 0.42 * k); }
}

// ───────────── light, picture, sound ─────────────
function shine() {
    const { S, me } = N, B = N.beam, [tx, tz] = SEA.tower; let ax, az, bx, bz, w = 6, high = 0; const far = 900, dx = Math.sin(B.a), dz = -Math.cos(B.a);
    if (N.phase === "line" || B.go > 0) {      // (ahead of her: as wide as a car, and where the road goes)
        const g = N.phase === "line" ? 1 : B.go, z = me.z, x1 = N.way.x(z - 9), up = N.up, d = -z - N.way.bend, own = N.way.coins.some(c => c.own), reach = 1 - (own ? 0.86 : 0.90) * ease((d + 46) / 10) * (1 - ease((d + (own ? -34 : 20)) / 9)), x2 = N.way.x(z - 46 * reach); ax = lerp(me.x, x1, g); az = lerp(me.z, z - 8, g); bx = lerp(me.x, x2, g); bz = lerp(me.z, z - lerp(46, 60, up) * reach, g); w = lerp(4.6, lerp(2.0, 3.4, up), g);
    } else if (B.ahead > 0) { const k = B.ahead; ax = lerp(tx + dx * 40, me.x, k); az = lerp(tz + dz * 40, me.z, k); bx = lerp(tx + dx * far, me.x, k); bz = lerp(tz + dz * far, me.z, k); w = lerp(5, 4.6, k); }
    else { ax = tx + dx * 40; az = tz + dz * 40; bx = tx + dx * far; bz = tz + dz * far; w = 3.7; high = (1 - B.lie) * 0.25; }
    N.bk = lerp(N.bk ?? 1, B.on, 0.5); S.light(ax, az, bx, bz, w, N.bk * lerp(0.62, 1, Math.max(B.lie, B.ahead)) * (N.phase === "line" ? 0.72 - 0.17 * N.up : 1), high); if (B.ahead > 0.5 && N.phase !== "line" && !(B.go > 0)) S.U.uOn.value *= 1.15; S.U.uRoad.value = N.phase === "line" ? ease((N.t - N.out) / 4) : 0;
}
/** The pictures from the water, upright and sideways. [to her right, up, behind her, the point one looks at: to her right, up, ahead of her]; face: [how far round (rad), up, in front of her, aside, up] */
const PIC = {
    wait: { t: [0.5, 4.3, 7.6, 0, -0.6, 22], w: [0.6, 3.0, 6.6, 0, 0.0, 20] },
    ring: { t: [2.9, 3.0, 6.0, -3.2, 0.8, 9], w: [2.5, 2.3, 5.4, -3.0, 0.8, 9] },
    cake: { t: [2.5, 4.3, 6.6, -2.7, 0.5, 4.2], w: [2.7, 2.9, 6.2, -2.6, 0.9, 5.0] },
    lies: { t: [3.4, 7.6, 8.4, -10.5, -1.2, 16], w: [3.6, 5.4, 7.6, -5.5, 0, 16] },
    face: { t: [-0.14, 1.75, 5.6, 0.2, 2.3], w: [-0.20, 1.6, 4.6, -0.9, 1.55] },
    out: { t: [0.7, 3.3, 7.0, 0, 0.5, 12], w: [1.0, 2.85, 6.4, 0, 0.6, 12] },
}, SHOT = { come: "wait", gap: "wait", in: "ring", ring: "cake", stops: "lies", hello: "face", answer: "face", round: "face", out: "out", line: "out" }, CUT = new Set(["face", "out"]), _w = new THREE.Color("#fff0cf");
/** Behind her car; and then up. The higher, the more it's about the whole thing: the ring, the thread, and a bit of the dark where it's going. */
function view(dt) {
    const { S, me } = N, c = S.cam, t = tall(), R = t ? RISE.t : RISE.w, line_ = N.phase === "line", u = line_ ? N.t - N.out : 0, k = line_ ? ease((u - RISE.from) / RISE.secs) : 0; N.up = k;
    const H = N.h = N.h === undefined ? me.h : N.h + wrap(me.h - N.h) * tau(dt, N.phase === "in" ? 1.5 : 2.4), fx = Math.sin(H), fz = Math.cos(H), rx = -fz, rz = fx, shot = SHOT[N.phase], P = PIC[shot][t ? "t" : "w"]; if (shot !== N.shot) { if (CUT.has(shot) && N.shot) { N.P = null; N.h = me.h; } N.shot = shot; }
    if (!N.P) N.P = P.slice(); for (let i = 0; i < P.length; i++) N.P[i] += (P[i] - N.P[i]) * tau(dt, 1.3); const q = N.P;
    if (shot === "face") {      // (from in front: her, the man behind her, and over them, far away, the tower)
        let ax = me.x - SEA.tower[0], az = me.z - SEA.tower[1]; const l = Math.hypot(ax, az), w = q[0], c0 = Math.cos(w), s0 = Math.sin(w); ax /= l; az /= l; let bx = ax * c0 - az * s0, bz = ax * s0 + az * c0; { const side = Math.max(bx * rx + bz * rz, -0.27), f = Math.sqrt(1 - Math.min(1, side * side)); bx = fx * f + rx * side; bz = fz * f + rz * side; } /* (no further to the inside than that: there's the other lane) */ _a.set(me.x + bx * q[2], q[1], me.z + bz * q[2]); _b.set(me.x - bx * 6 + bz * q[3], q[4], me.z - bz * 6 - bx * q[3]);
    } else { _a.set(me.x + rx * q[0] - fx * q[2], q[1], me.z + rz * q[0] - fz * q[2]); _b.set(me.x + rx * q[3] + fx * q[5], q[4], me.z + rz * q[3] + fz * q[5]); }
    if (shot === "wait") { const h = 1 - ease(N.t / 5.2); _a.y += 25 * h; _a.x -= fx * 20 * h; _a.z -= fz * 20 * h; _b.x += fx * 26 * h; _b.z += fz * 26 * h; }      // (over a last rise: all of it lies there)
    _m.lookAt(_a, _b, UP); _q.setFromRotationMatrix(_m);
    { const s = S.set.sun, on = N.beam.ahead * (shot === "face" ? 1 : 0); s.position.set(_a.x - me.x, 0, _a.z - me.z).normalize().multiplyScalar(6).setY(5); s.intensity = lerp(0.9, 1.9, on * N.beam.on); s.color.set("#c9d6ff").lerp(_w, on); }
    if (k <= 0) { c.position.copy(_a); c.quaternion.copy(_q); c.fov = R[0]; S.U.uUp.value = 0; N.roll = 0; } else {
        // from above: everything there is of it, so far, in the middle; sideways the picture lies down, so that the line runs along it
        N.roll = t ? 0 : ease((k - 0.25) / 0.6); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const T = N.th, s0 = N.cars.s[RING.cars]; for (let s = Math.max(0, s0); s < T.s; s += 6) { const i = Math.min(T.x.length - 1, s | 0), x = T.x[i], z = T.z[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        z0 = Math.min(z0, me.z); z0 -= 34 + (z1 - z0) * 0.07; const pad = 26, wide = Math.max(60, x1 - x0) + pad * 2, long = z1 - z0 + pad, fov = lerp(R[0], R[1], k), asp = c.aspect, tan = Math.tan(fov * PI / 360), a = lerp(1, 0, N.roll); const fitT = Math.max(long / 2 / tan, wide / 2 / tan / asp), fitW = Math.max(wide / 2 / tan, long / 2 / tan / asp), fit = Math.exp(lerp(Math.log(fitW), Math.log(fitT), a)); N.fit = N.fit ? N.fit + (fit - N.fit) * tau(dt, 1.2) : fit;
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (!N.mid) N.mid = { x: mx, z: mz }; N.mid.x += (mx - N.mid.x) * tau(dt, 1.2); N.mid.z += (mz - N.mid.z) * tau(dt, 1.2);
        // (the end, upright: half a turn, till the line lies as she wrote it. Its ends would leave the picture on the way: the lens goes back a little, and comes again)
        if (N.whole && t && !N.flat) { const w = N.t - N.whole - TURN.from; if (soft()) { if (w > 0 && !N.cut) { N.cut = true; const n = N; fade(1, 0.45).then(() => { if (N !== n) return; n.flip = 1; n.flat = n.t; fade(0, 0.7); }); } } else { N.flip = ease(w / TURN.secs); if (N.flip >= 1) N.flat = N.t; } } if (N.whole && !t && !N.flat && !N.cut && N.t - N.whole > 2) N.flat = N.t;
        const si = Math.abs(Math.sin(PI * N.flip)), co = Math.abs(Math.cos(PI * N.flip)), far = N.flip > 0 && N.flip < 1 && t ? Math.pow(Math.max((co * long + si * wide) / 2 / tan, (si * long + co * wide) / 2 / tan / asp) / Math.max(fitT, 1), 0.6) : 1;
        const y = Math.exp(lerp(Math.log(_a.y), Math.log(N.fit), k)), g = (y - _a.y) / Math.max(1, N.fit - _a.y), tip = ease(k * 1.7), bx = N.mid.x - me.x, bz = N.mid.z - me.z, hy = y * tan, lim = lerp(0.70, 1.3, g), lx = hy * lerp(asp, 1, N.roll) * lim, lz = hy * lerp(1, asp, N.roll) * lim, m = Math.min(1, lx / Math.max(1, Math.abs(bx)), lz / Math.max(1, Math.abs(bz))), bk = ease((y - 12) / 26), low = Math.min(17, y * 0.36);      // (toward the ring as far as she's still in the picture herself: so one sees what comes after her)
        _c.set(lerp(_a.x, me.x + lerp(-fx * low, bx * m, bk), tip), y * far, lerp(_a.z, me.z + lerp(-fz * low, bz * m, bk), tip)); c.position.copy(_c);
        _p.setFromAxisAngle(_a.set(1, 0, 0), -PI / 2).multiply(_r.setFromAxisAngle(_a.set(0, 0, 1), PI / 2 * N.roll + PI * N.flip)); c.quaternion.copy(_q).slerp(_p, tip); c.fov = fov; S.U.uUp.value = ease((y - 22) / 130); const n = 1 - ease((y - 20) / 62); S.set.hemi.intensity = n; S.set.sun.intensity *= n; N.own.intensity = 26 * (1 - n);
    }
    c.near = Math.max(0.1, c.position.y * 0.4 - 4); c.updateProjectionMatrix(); c.updateMatrixWorld();      // (far up, three centimetres over the water are nothing unless the near end comes along)
}
const _r = new THREE.Quaternion();
/** Out of the ring there's nothing: for more than a second one really hears nothing (1), until the first coin. Then all of it comes back, slowly. */
const hushed = () => (N.phase !== "line" ? 0 : N.rung ? 1 - ease((N.t - (N.first ||= N.t) - 0.5) / 2.6) : ease((N.t - N.out - 0.35) / 0.5));
function sounds() {
    const { M, me } = N, up = N.up, d = (1 - up) * (1 - 0.94 * hushed()); M.tick(); const B = N.beam, toHer = Math.atan2(me.x - SEA.tower[0], -(me.z - SEA.tower[1])), still = /stops|hello|answer/.test(N.phase) ? 1 - 0.6 * ease(((B.k || 0) - 0.35) / 0.6) : 1; X.lens(M, B.v ? 1 - (B.k || 0) : 1, { vol: 1.3 * d, off: wrap(B.a - toHer) }); /* (where the light comes to rest, everything steps back) */ M.to("rain-roof", 0.42 * d * still, { tc: 0.6 }); M.to("rain-ground", 0.20 * d * still, { tc: 0.6, wide: 1 }); const h = 1 - 0.92 * hushed(); M.to("tires-wet", clamp(me.v / 12) * 0.5 * (1 - up * 0.92) * h, { tc: 0.2 }); M.to("wipers", 0.30 * d * d * still, { tc: 0.5 }); { const near = N.phase === "line" ? 0.55 : /come|gap/.test(N.phase) ? 0.35 : 0.8; M.to("engines", near * 0.5 * d * still, { tc: hushed() ? 0.3 : 0.9 }); M.to("engines-far", 0.40 * up * (N.whole ? 0.6 : 1), { tc: 1.5 }); } M.to("sea-storm", (0.05 + 0.10 * up) * h, { tc: h < 0.9 ? 0.3 : 1.2, wide: 1, hz: 900 }); M.to("wind-low", (0.06 + 0.12 * up) * h, { tc: h < 0.9 ? 0.3 : 1.2, wide: 1 }); M.to("water-run", clamp(me.v / 10) * 0.32 * (1 - up * 0.9) * h, { tc: 0.2 });
}

const ORDER = ["come", "gap", "in", "ring", "stops", "hello", "answer", "round", "out", "line"], since = p => ORDER.indexOf(N.phase) >= ORDER.indexOf(p);
const till = when => new Promise(res => { if (N) N.runs.push({ t: 0, when, res }); else res(); });
export const COND = {}, PLACES = {}, SETS = { water: { need, enter } };
export const ACT = {
    /** In she goes. */ bwin: () => till(() => since("ring")),
    /** Half a round; the light stops, lies down. */ bwlight: () => till(() => since("hello")),
    /** Long, short, short: twice, and the tower, and all the others. */ bwhello: () => till(() => since("out")),
    /** Out of the circle; and they come. */ bwopens: () => till(() => N.phase === "line" && N.flat && N.t - N.flat > TURN.stay),
    bwend: () => fade(1, 1.6),
};
export const BEATS = [{ id: "bigwater", cut: true, from: { set: "water", mirel: "none" }, steps: [["do", "bwin"], ["do", "bwlight"], ["do", "bwhello"], ["do", "bwopens"], ["do", "bwend"]] }];
