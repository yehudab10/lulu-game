// features/ruckus — 🔔 A BOUT (gym.js has the room, ringdata.js the people). The same button as on the street: tap = a quick one, hold = the big
// one, ROLL = away. Three times down and it's over. Everybody has a HABIT she can learn (a row's wind / open / block / charge / feint / dbl).
// The ropes throw people back in. Gloves like pillows: no hearts, no coins, no bets. The room lends its engine people as brawl.js does.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { RigBody } from "./body.js";
import { SWINGS, Tumble, guard, pose, clamp } from "./moves.js";
import { WEAPONS } from "./data.js";
import { RING, FOES, PINCUS, CROWD } from "./ringdata.js";
import { soft, tell } from "./engine.js";
import { snd } from "./sound.js";

const pick = l => l[Math.floor(Math.random() * l.length)], STAR = ["#FFEE58", "#FFC107", "#FFFFFF"], DUST = ["#E8DCC8", "#CFC2AC"], FEATHER = ["#FFFFFF", "#F3F0FA"];
export const M = { on: false, rt: null, foe: null, her: null, gentle: () => false, done: null, force: {} };
const _p = new THREE.Vector3(), at = (x, y, z) => _p.set(x, y, z).clone();
const inHalf = v => clamp(v, -RING.half, RING.half);
const word = (o, t, big = true) => M.rt.bubble(t, o, big ? 0.9 : 0.6, { yOff: 2.0, color: "#4A1512", bg: big ? "#FFEE58" : "#FFF8E1" });
export const boxer = () => WEAPONS[M.gentle() ? "pillow" : "hands"];

/** A tumble inside four ropes: they stretch, they think about it, they give it back. */
class RopeTumble extends Tumble {
    wall() {
        const S = this.S, C = M.rt.data.ring; this.ropes = (this.ropes | 0) + 1;
        if (Math.abs(S.x + this.dx * 0.5 - C.x) > RING.half) this.dx *= -1; if (Math.abs(S.z + this.dz * 0.5 - C.z) > RING.half) this.dz *= -1;
        this.v = this.ropes > 2 ? 0.4 : this.v * 0.9; snd("boing"); M.rt.data.ropeT = 0.5;
        S.x = C.x + inHalf(S.x - C.x); S.z = C.z + inHalf(S.z - C.z);
    }
}
/** (their middles stay this side of the ropes, whatever happens) */
const inRopes = (x, z) => { const C = M.rt.data.ring; return Math.abs(x - C.x) > RING.half + 0.3 || Math.abs(z - C.z) > RING.half + 0.3; };
function knock(who, dx, dz, power, W) {
    const { b } = who, rt = M.rt; b.S.pose.w = 0; b.S.y = 0; b.S.sx = b.S.sy = b.S.sz = 1; b.S.roll = b.S.pitch = 0;
    who.tum = new RopeTumble(b, { dx, dz, power, W, solid: inRopes, calm: soft(), on: ev => {
        const S = b.S, y = RING.y;
        if (ev === "fly") snd("whistle", 0.6); else if (ev === "land") { snd("land", power); rt.burst(at(S.x, y + 0.1, S.z), DUST, 14, 1.8, 0.08); } else if (ev === "bounce") snd("boing");
        else if (ev === "down") { rt.burst(at(S.x, y + 0.8, S.z), STAR, 8, 0.8, 0.06); snd("tweet", 0); } else if (ev === "up") snd("pop");
    } });
}
/** The hit itself, both ways. */
function land(who, from, W, power) {
    const S = who.b.S, dx = S.x - from.x, dz = S.z - from.z, d = Math.hypot(dx, dz) || 1, rt = M.rt;
    snd(W.snd, power); rt.burst(at(S.x, RING.y + 1.3, S.z), W.pal === "feather" ? FEATHER : STAR, Math.round(5 + 14 * power), 2 + 2 * power, 0.08); rt.data.beatPulse = 1;
    word(who.b.anchor, pick(power >= 0.4 ? W.word : W.soft), power >= 0.4);
    try { rumble(0.25 + power * 0.4, 0.3 + power * 0.5, 90 + power * 140, who === M.her); } catch (e) { /* */ }
    M.freeze = soft() ? 0 : 0.05 + 0.07 * power;
    knock(who, dx / d, dz / d, M.gentle() ? 0.22 : power, W);
}
/** Down she / they went: one of three. */
function fall(who) {
    who.falls++; who.wob = 0; who.counted = false; if (M.board) M.board(M); tell("ring", { what: "down", hers: who === M.her, n: who.falls });
    const n = who.falls; M.rt.wait(0.9).then(() => { if (M.on) M.rt.bubble(n >= RING.falls ? PINCUS.count[2] : who === M.her ? pick(PINCUS.down) : PINCUS.count[n - 1], M.rt.byId.pincus.p.obj, 2.2); });
    if (Math.random() < 0.6) M.rt.wait(0.4).then(() => { if (M.on) M.rt.bubble(pick(CROWD.shout), (M.rt.byId.murray || M.rt.byId.pincus).p.obj, 1.8); });
}

// ── them ─────────────────────────────────────────────────────────────────
const turnTo = (S, x, z, dt, r = 8) => { let d = Math.atan2(x - S.x, z - S.z) - S.h; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; S.h += d * Math.min(1, dt * r); };
const rest = (f, extra = 0) => { const c = f.row.cool; f.mode = "square"; f.w = 0; f.cool = c[0] + Math.random() * (c[1] - c[0]) + extra; f.S.pose.w = 0; f.S.sx = f.S.sy = f.S.sz = 1; f.S.roll = f.S.pitch = f.S.y = 0; };
const clampIn = S => { const C = M.rt.data.ring; S.x = C.x + inHalf(S.x - C.x); S.z = C.z + inHalf(S.z - C.z); };
function foeTick(f, dt) {
    const S = f.S, R = f.row, H = M.her, h = H.b ? H.b.S : H.at, d = Math.hypot(h.x - S.x, h.z - S.z) || 1, W = WEAPONS[M.gentle() ? "pillow" : R.with || "hands"]; f.t += dt; f.open = Math.max(0, f.open - dt);
    if (f.tum) { const on = f.tum.update(dt); clampIn(S); if (!on || f.tum.ph === "done") { f.tum = null; rest(f, 0.3); if (f.falls >= RING.falls) return finish(true); } return; }
    if (f.mode === "square") {
        turnTo(S, h.x, h.z, dt, 9); guard(S, f.t);
        if (f.open > 0) { S.pose.w = 1; pose(S, { armL: 0.2 + Math.sin(f.t * 7) * 0.3, armR: 0.2 - Math.sin(f.t * 7) * 0.3, armLz: 0.5, armRz: -0.5, lean: 0.18, knee: 0.2 }); S.roll = Math.sin(f.t * 6) * 0.1; } else S.roll = 0;          // (wide open: arms down, puffing — anybody can see it)
        // round her, in and out — never glued to her
        const keep = f.open > 0 ? 1.7 : R.charge ? 2.6 : RING.near + 0.15, s = R.sp * (f.open > 0 ? 0.35 : 1), k = d > keep + 0.15 ? 1 : d < keep - 0.3 ? -0.7 : 0, side = Math.sin(f.t * 0.7 + f.sd) * 0.5;
        S.x += ((h.x - S.x) / d * k + (h.z - S.z) / d * side) * s * dt; S.z += ((h.z - S.z) / d * k - (h.x - S.x) / d * side) * s * dt; S.walk = (Math.abs(k) + Math.abs(side)) * s * 0.7; clampIn(S);
        if (H.mode === "wind" && !H.quick && d < 2.6) f.cool -= dt * 3.5 * (R.nerve || 0);          // (she's winding up a big one? they've seen it)
        f.cool -= dt;
        if (f.cool <= 0 && !H.tum && H.inv <= 0 && d < (R.charge ? 5 : RING.near + 0.7)) { f.mode = "wind"; f.w = 0; f.S.walk = 0; f.fake = Math.random() < (R.feint || 0); f.small = Math.random() < R.jab; f.n = 0; f.S.y = 0; M.rt.bubble(pick(R.wind_), f.b.anchor, 1.3); tell("ring", { what: "windup", id: R.id }); }
        return;
    }
    if (f.mode === "wind") {
        f.w += dt; const T = R.wind * (f.n ? 0.6 : 1), k = f.w / T;
        if (k < 0.72) turnTo(S, h.x, h.z, dt, 9);
        SWINGS[W.how](S, Math.min(1, k), f.small ? 0.1 : 0.7, f.w); if (Math.random() < dt * 14) snd("windup", clamp(k, 0, 1));
        if (f.fake && k > 0.7) { M.rt.bubble("*just dancing*", f.b.anchor, 1); rest(f, -0.5); return; }
        if (k >= 1) { f.mode = R.charge ? "charge" : "blow"; f.w = 0; f.did = false; f.dx = Math.sin(S.h); f.dz = Math.cos(S.h); snd("whoosh", 0.6); if (R.blow) { word(f.b.anchor, R.blow); snd("hiss"); } }
        return;
    }
    const hit = reach => { const fx = Math.sin(S.h), fz = Math.cos(S.h), face = (fx * (h.x - S.x) + fz * (h.z - S.z)) / d; if (d > reach || face < 0.4) return false; return hurtHer(S, W, f.small ? 0.2 : 0.55); };
    if (f.mode === "charge") {          // (one straight line, whoever's in it)
        f.w += dt; const v = 6.4; S.x += f.dx * v * dt; S.z += f.dz * v * dt; S.walk = 6; S.h = Math.atan2(f.dx, f.dz); pose(S, { armR: -1.6, armL: -1.6, lean: 0.35 });
        if (!f.did && Math.hypot(h.x - S.x, h.z - S.z) < 0.95) { f.did = true; hurtHer(S, W, f.small ? 0.2 : 0.55); }
        const C = M.rt.data.ring; if (Math.abs(S.x - C.x) > RING.half || Math.abs(S.z - C.z) > RING.half) { clampIn(S); snd("boing"); M.rt.data.ropeT = 0.5; rest(f, 0.4); f.open = f.did ? 0.5 : R.open; if (!f.did) M.rt.bubble(pick(["*boing* …which way was I going?", "Who put a ROPE here?!"]), f.b.anchor, 1.6); }
        return;
    }
    // the blow
    f.w += dt; const k = 1 + f.w / 0.34; if (f.w < 0.09) { S.x += Math.sin(S.h) * 5 * dt; S.z += Math.cos(S.h) * 5 * dt; clampIn(S); }
    SWINGS[W.how](S, Math.min(2, k), 0.6, f.w);
    if (!f.did && f.w > 0.05) { f.did = true; if (hit(W.reach + 0.35 + (R.reach || 0))) f.got = true; else { f.got = false; word(f.b.anchor, "WHIFF!", false); tell("ring", { what: "dodged" }); } }
    if (k >= 2) { if (R.dbl && !f.n && Math.random() < R.dbl) { f.mode = "wind"; f.w = 0; f.n = 1; f.fake = false; return; } const got = f.got; rest(f, got ? 0.5 : 0.8); f.open = got ? 0.3 : R.open; }
}

// ── her ──────────────────────────────────────────────────────────────────
/** → did it land? (rolling / down / just up: past her) */
function hurtHer(from, W, power) {
    const H = M.her; if (H.tum || H.inv > 0 || H.mode === "roll" || M.over) return false;
    body(); H.mode = ""; land(H, from, W, power); H.hurt++;
    if (power >= 0.45 && !M.gentle()) fall(H); else if (++H.wob >= RING.jab) fall(H);
    return true;
}
/** She's the engine's while she walks and ours while she swings, rolls or flies. */
function body() { const H = M.her, rt = M.rt; if (H.b) return H.b; rt.lock = true; rt.vel.set(0, 0, 0); H.b = new RigBody(rt.lulu, null, RING.y); return H.b; }
function free() { const H = M.her; if (!H.b) return; H.b.S.pose.w = 0; H.at.x = H.b.S.x; H.at.z = H.b.S.z; H.b.free(); H.b = null; H.mode = ""; M.rt.lock = false; }
function swing(quick) { const H = M.her; body(); H.mode = "wind"; H.quick = quick; H.w = 0; H.P = 0; H.k = 0; H.did = false; H.tick = 0; }
function herTick(dt, P) {
    const H = M.her, f = M.foe, W = boxer(), o = M.rt.lulu.obj, held = input.itemHeld || M.force.held; H.inv = Math.max(0, H.inv - dt); H.cool = Math.max(0, H.cool - dt); H.puff = Math.max(0, H.puff - dt * 1.3);
    if (H.tum) { const S = H.b.S; const on = H.tum.update(dt); clampIn(S); if (!on || H.tum.ph === "done") { H.tum = null; S.pose.w = 0; H.inv = 1; H.b.apply(dt); free(); if (H.falls >= RING.falls) finish(false); } else H.b.apply(dt); return; }
    if (H.mode === "roll") { const S = H.b.S; H.w += dt; const u = clamp(H.w / RING.roll, 0, 1); S.x += H.dx * RING.rollV * (1 - u * 0.5) * dt; S.z += H.dz * RING.rollV * (1 - u * 0.5) * dt; clampIn(S); S.h = Math.atan2(H.dx, H.dz); S.pitch = soft() ? 0 : u * 6.283; S.sy = 1 - 0.35 * Math.sin(u * Math.PI); S.piv = 0.6; pose(S, { armL: -1.4, armR: -1.4, knee: 1.6, legL: -1.2, legR: -1.2, elbow: 1 }); if (u >= 1) { S.pitch = 0; S.sy = 1; S.piv = 0.85; free(); H.inv = 0.15; } else H.b.apply(dt); return; }
    if (P.roll && H.mode !== "blow") {
        let mx = input.moveX, my = input.moveY, l = Math.hypot(mx, my), y = ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : 0, S0 = H.b ? H.b.S : o.position, dx, dz;
        if (l > 0.3) { dx = (Math.sin(y) * -my - Math.cos(y) * mx) / l; dz = (Math.cos(y) * -my + Math.sin(y) * mx) / l; } else { const d = Math.hypot(S0.x - f.S.x, S0.z - f.S.z) || 1, ax = (S0.x - f.S.x) / d, az = (S0.z - f.S.z) / d, s = H.side = -(H.side || 1); dx = ax * 0.3 - az * s; dz = az * 0.3 + ax * s; const n = Math.hypot(dx, dz); dx /= n; dz /= n; }
        body(); const S = H.b.S; S.pose.w = 0; S.sx = S.sy = S.sz = 1; S.roll = S.y = 0; H.mode = "roll"; H.w = 0; H.dx = dx; H.dz = dz; snd("whoosh", 0.4); return;
    }
    if (!H.mode) {
        clampIn(o.position); H.at.x = o.position.x; H.at.z = o.position.z;
        M.rt.faceTo = { x: f.S.x, z: f.S.z };
        if (P.item && H.cool <= 0) H.down = 0; else if (H.down >= 0 && held) H.down += dt;
        if (H.down >= 0 && !M.over && M.go) { if (held && H.down >= 0.2) { H.down = -1; swing(false); } else if (!held) { H.down = -1; swing(true); } } else if (!held) H.down = -1;
        const a = o && M.rt.lulu.action; if (!H.mode) { guard(M.gp, ctx.time); if (!a) M.rt.lulu.act("ruckus", 999, M.gp.pose); else if (a.name === "ruckus") a.t = Math.min(a.t, 1); }
        return;
    }
    const S = H.b.S, d = Math.hypot(f.S.x - S.x, f.S.z - S.z), how = H.quick ? (M.gentle() ? "swat" : "poke") : W.how; H.w += dt;
    if (H.mode === "wind") {
        turnTo(S, f.S.x, f.S.z, dt, 12); H.k = clamp(H.w / (H.quick ? 0.12 : 0.28), 0, 1); H.P = H.quick ? 0 : clamp((H.w - 0.1) / 0.85, 0, 1); SWINGS[how](S, H.k, H.P, H.w);
        if (!H.quick && (H.tick -= dt) <= 0) { H.tick = 0.15 - H.P * 0.08; snd("windup", H.P); }
        // (she can still walk while she winds up: slowly)
        if (!H.quick) { const y = ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : 0, mx = input.moveX, my = input.moveY; S.x += (Math.sin(y) * -my - Math.cos(y) * mx) * 1.5 * dt; S.z += (Math.cos(y) * -my + Math.sin(y) * mx) * 1.5 * dt; clampIn(S); }
        if (H.k >= 1 && (H.quick || !held || H.w > 3)) { H.mode = "blow"; H.w = 0; snd("whoosh", H.P); }
        H.b.apply(dt); return;
    }
    const D = H.quick ? 0.24 : 0.4; if (!H.did && d > RING.near * 0.8) { const st = Math.min(d - RING.near * 0.8, (H.quick ? 7 : 13) * dt); S.x += (f.S.x - S.x) / d * st; S.z += (f.S.z - S.z) / d * st; clampIn(S); }
    turnTo(S, f.S.x, f.S.z, dt, 20); SWINGS[how](S, Math.min(2, 1 + H.w / D), H.P, H.w);
    if (!H.did && H.w > (H.quick ? 0.05 : 0.08)) { H.did = true; reachThem(d); }
    H.b.apply(dt); if (H.w >= D) { H.puff = Math.min(6, H.puff + (H.quick ? 1 : 0.6)); H.cool = (H.quick ? RING.cool : 0.3) + (H.puff > 3.5 ? 0.75 : 0); if (H.puff > 3.5 && !H.told) { H.told = true; M.rt.bubble("*puff* …my arms are NOODLES.", M.rt.lulu.obj, 1.6); } free(); }
}
/** What her glove finds. */
function reachThem(d) {
    const H = M.her, f = M.foe, R = f.row, W = boxer(), power = H.quick ? 0.16 : 0.42 + 0.5 * H.P; tell("ring", { what: "swing", quick: H.quick });
    if (d > W.reach + 0.45 || f.tum || M.over) { word(H.b.anchor, "WHIFF!", false); return; }
    const busy = f.mode === "wind" || f.mode === "charge", wide = f.open > 0, caught = busy && Math.random() >= (R.nerve || 0) * (H.quick ? 1 : 0.6);
    if (busy && !caught) { f.wob++; snd(W.snd, 0.1); word(f.b.anchor, "NU?", false); tell("ring", { what: "nerve" }); if (f.wob >= R.grit) { f.mode = "square"; land(f, H.b.S, W, 0.5); fall(f); } return; }          // (this one doesn't flinch: here it comes anyway)
    if (!caught && !wide && Math.random() < R.block * (H.quick ? 1 : 0.8)) { snd("fwump"); word(f.b.anchor, "BLOCKED!", false); f.cool = Math.min(f.cool, 0.25); f.S.sy = 0.92; H.cool = 0.35; tell("ring", { what: "blocked" }); return; }
    // (caught winding up: it goes right out of their head)
    if (H.quick) {
        f.wob += caught ? 2 : 1; snd(W.snd, 0.2); M.rt.burst(at(f.S.x, RING.y + 1.3, f.S.z), STAR, 5, 1.6, 0.07); word(f.b.anchor, caught ? "GOTCHA!" : pick(W.soft), false); M.freeze = 0.04; tell("ring", { what: "hit", big: false, caught });
        if (f.wob >= R.grit) { f.open = 0; f.mode = "square"; land(f, H.b.S, W, 0.5); fall(f); } else if (caught) { f.mode = "square"; land(f, H.b.S, W, 0.2); }
        else { f.cool -= 0.35 * (R.nerve || 0); const dx = f.S.x - H.b.S.x, dz = f.S.z - H.b.S.z, l = Math.hypot(dx, dz) || 1; f.S.x += dx / l * 0.3; f.S.z += dz / l * 0.3; clampIn(f.S); }
        return;
    }
    tell("ring", { what: "hit", big: true, caught }); const good = caught || wide || H.P > 0.55; f.mode = "square"; f.open = 0; land(f, H.b.S, W, good ? power : 0.25); f.wob += 2; if (good || f.wob >= R.grit) fall(f);
}

// ── from the bell to the towel ───────────────────────────────────────────
export function startBout(rt, row, board) {
    if (M.on || !rt || !rt.data.ring) return false;
    const C = rt.data.ring, q = rt.person("foe", row.who[0], { x: C.x, z: C.z + 1.7, ry: Math.PI }, { name: row.name, colors: row.who[1], collide: false, y: RING.y, faceLulu: false });
    q.stunt = true; rt.data.glove(q.p); rt.data.glove(rt.lulu); const L = rt.lulu.obj; L.position.set(C.x, RING.y, C.z - 1.7); L.rotation.y = 0; rt.vel.set(0, 0, 0);
    const b = new RigBody(q.p, null, RING.y); b.S.h = Math.PI;
    Object.assign(M, { on: true, rt, board, go: false, over: false, t: 0, freeze: 0, gp: { y: 0, sx: 1, sy: 1, sz: 1, pose: { w: 1 } }, foe: { row, q, b, S: b.S, mode: "square", t: 0, w: 0, cool: 2.2, wob: 0, falls: 0, open: 0, tum: null, sd: Math.random() * 6 }, her: { b: null, at: { x: C.x, z: C.z - 1.7 }, mode: "", w: 0, wob: 0, falls: 0, inv: 0, cool: 0, tum: null, down: -1, hurt: 0, puff: 0 } });
    if (ctx.cam && ctx.cam.free && ctx.cam.free.recentre) ctx.cam.free.recentre(0);
    rt.focusAt = M.look = new THREE.Vector3(b.S.x, RING.y + 1, b.S.z);
    rt.bubble(row.hi, q.p.obj, 2.4); rt.wait(1.8).then(() => { if (!M.on) return; M.go = true; rt.data.bell(); rt.bubble(M.gentle() ? PINCUS.gentle : pick(PINCUS.bell), rt.byId.pincus.p.obj, 1.4); });
    if (board) board(M); tell("ring", { what: "start", id: row.id }); return true;
}
function finish(won) { if (M.over) return; M.over = true; M.won = won; M.end = 2.2; free(); const f = M.foe; rest(f, 99); f.open = 0; M.rt.data.bell(); M.rt.bubble(won ? f.row.lost : f.row.won, f.b.anchor, 2.8); if (M.board) M.board(M); }
export function boutTick(rt, dt, P) {
    if (!M.on || M.rt !== rt) return; M.t += dt; const f = M.foe;
    if (rt.data.ropeT > 0) rt.data.ropeT -= dt;
    if (M.freeze > 0) { M.freeze -= dt; return; }
    if (M.go && !M.over) { foeTick(f, dt); } else { const h = M.her.at; if (!M.over) { turnTo(f.S, h.x, h.z, dt); guard(f.S, f.t += dt); } else { f.t += dt; pose(f.S, M.won ? { armL: 0.1, armR: 0.1, lean: 0.25 } : { armL: -2.7 + Math.sin(f.t * 9) * 0.2, armR: -2.7 - Math.sin(f.t * 9) * 0.2 }); } }
    if (!M.on) return; f.b.apply(dt);
    // (the camera: over her shoulder at them — a hand on the look = the player's own)
    if (M.look) { const o = rt.lulu.obj.position, dx = f.S.x - o.x, dz = f.S.z - o.z, d = Math.max(1, Math.hypot(dx, dz)), a = innerHeight > innerWidth ? 0.5 : 0.62, s = Math.sin(a), k = Math.cos(a); if (d > 0.6 || !M.look.x) M.look.set(o.x + dx * k + dz * s, RING.y + 1, o.z + dz * k - dx * s); }          // (off to one side: she never hides what they're winding up)
    rt.focusAt = input.lookDrag ? null : M.look;
    if (M.over) { if ((M.end -= dt) <= 0) endBout(false); return; }
    herTick(dt, P || {});
}
/** Over (or walked out on): everybody's own feet, gloves off, down the steps. */
export function endBout(quit = true) {
    if (!M.on) return; const rt = M.rt, f = M.foe, won = !!M.won && !quit; M.on = false; free(); f.b.free(); rt.lock = false; rt.focusAt = null; rt.faceTo = null;
    const a = rt.lulu.action; if (a && a.name === "ruckus") { a.dur = 0.5; a.t = 0.3; }
    rt.data.glove(rt.lulu, false); rt.people = rt.people.filter(q => q !== f.q); delete rt.byId.foe; f.q.p.obj.removeFromParent();
    const C = rt.data.ring; if (!rt.disposed) { rt.lulu.obj.position.set(C.x, 0, C.z - RING.half - 1.3); rt.lulu.obj.rotation.y = 0; }
    M.foe = M.her = M.look = null; const d = M.done; M.won = false; tell("ring", { what: "over", id: f.row.id, won, quit }); if (d) d(f.row, won, quit);
}
