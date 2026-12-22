// features/ruckus — ⚙️ THE ENGINE: strike(who, with what, how hard) and everybody it has got moving. One list, one tick; an empty list
// costs nothing. No input here (hands.js), no lines but the ones people say, no law (index.js listens to `on`).
import { ctx, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { WEAPONS, NATURES, GUESTS, COUSIN, ONLOOKERS, TUNE, LINES } from "./data.js";
import { PedBody, RigBody } from "./body.js";
import { Tumble, SWINGS, guard, pose, clamp, ease } from "./moves.js";
import { offers, natureOf, never, peds, watcherOf } from "./people.js";
import { topOf } from "../foot/jump.js";
import { snd } from "./sound.js";
import * as fx from "./fx.js";
import { crowdSay, crowdHush } from "../homes/crowd.js";

export const ACT = [];                        // everybody in it: { p, b, mode, t, tum, N (their row), nat, hp, won, … }
export const ON = [];                         // fn(ev, d): index.js (law, memory), tests
export const say1 = l => l[Math.floor(Math.random() * l.length)];
export const tell = (ev, d = {}) => { for (const f of ON) { try { f(ev, d); } catch (e) { console.error("[ruckus]", ev, e); } } emit("ruckus:" + ev, d); };
const her = () => ctx.foot && ctx.foot.pos;
const calm = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) { return { matches: false }; } })();
export const soft = () => !!calm.matches;
/** Is (x, z) inside something solid at height y: a shopfront, a tree, a post, a parked or standing car (over its roof they fly on)? */
const _lc = {};
export function solid(x, z, y = 0, wide = false) {
    for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) {
        if (c.off || (wide && c.r < 0.7 && c.kind !== "car")) continue;          // (wide: what somebody can SPLAT on — not a lamp post, a bin, a sign: they fly past those)
        const dx = x - c.x, dz = z - c.z, R = c.r + 0.12;
        if (dx * dx + dz * dz < R * R) { const top = topOf(c); if (y < (top != null ? top : c.kind === "car" ? 1.45 : 3.5)) return true; }
    }
    if (y < 1.45) for (const c of ctx.traffic.cars) {
        const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > 20) continue;
        const s = Math.sin(c.h), k = Math.cos(c.h), sp = c.spec || {};
        if (Math.abs(dx * s + dz * k) < (sp.len || 4.4) / 2 + 0.15 && Math.abs(dx * k - dz * s) < (sp.halfW || 0.95) + 0.15) return true;
    }
    const T = ctx.town, pl = T && T.active && T.plan;
    if (pl && pl.OCCLUDERS) { const L = pl.local(x, z, _lc); for (const r of pl.OCCLUDERS) if (L.x > r.x0 - 0.1 && L.x < r.x1 + 0.1 && L.z > r.z0 - 0.1 && L.z < r.z1 + 0.1) return true; }
    return false;
}
export const shake = v => { if (ctx.G && !soft()) ctx.G.shake = Math.max(ctx.G.shake || 0, v); };
export const actorOf = p => ACT.find(a => a.p === p) || null;
export const fighting = () => ACT.some(a => a.mode === "fight");

/** The sound + stuff + word of one hit, where it lands. */
export function impact(x, y, z, W, power, big) {
    snd(W.snd, power);
    const soft = W.pal === "feather" || W.pal === "dust" || W.pal === "flour" || W.pal === "water";
    if (soft) fx.burst(x, y, z, W.pal, Math.round(8 + 14 * power), 2 + 3 * power, 0.35 + 0.25 * power, 0.7);
    fx.starBurst(x, y, z, Math.round(4 + 14 * power), 3 + 3.5 * power, W.pal, W.pal === "feather" ? 0.25 : 1);
    if (power > 0.5 && W.pal !== "star") fx.starBurst(x, y, z, 7, 5);
    fx.word(x, y + 1.0, z, say1(big ? W.word : W.soft || W.word), big);
    shake(0.08 + power * 0.3);
}
export const wideSolid = (x, z, y) => solid(x, z, y, true);
/** What a tumble makes on its way (the same for her and for them). */
export function tumbleFx(b, W, power, turnsHead) {
    return (ev, p) => {
        const S = b.S;
        if (ev === "fly") snd("whistle", p);
        else if (ev === "land") { snd("land", power); fx.ring(S.x, S.z, 10 + Math.round(8 * power), 2 + 2 * power); shake(0.06 + 0.12 * power); }
        else if (ev === "bounce") { snd("boing"); fx.ring(S.x, S.z, 6, 1.4); }
        else if (ev === "splat") { snd("splat"); fx.burst(S.x, S.y + 1, S.z, "dust", 18, 2.4, 0.7, 0.9); fx.word(S.x, 2.6, S.z, "SPLAT!", true); shake(0.3); }
        else if (ev === "peel") snd("peel");
        else if (ev === "down") {
            const T = 1.4 + power;
            // (their head: behind them when they lie on their back, ahead when on their nose; over it once they're up)
            fx.birds(() => { const u = clamp(Math.abs(S.pitch) / 1.5, 0, 1), s = Math.sign(S.pitch) || 1; return { x: S.x + Math.sin(S.h) * 0.85 * u * s, y: 0.55 + (1 - u) * 1.4, z: S.z + Math.cos(S.h) * 0.85 * u * s }; }, T);
            snd("tweet", 0); setTimeout(() => snd("tweet", 1), 260); setTimeout(() => snd("tweet", 2), 560);
        } else if (ev === "up") snd("pop");
        if (turnsHead) turnsHead(ev);
    };
}

/** 🐐 Animals about (features/animals' goats, sheep, hens, a cow; whoever walks at her side): nobody hits one, nobody lands on one. */
let _an = [], _anT = -1;
export function animals() { const t = ctx.time || 0; if (_anT < 0 || t < _anT || t - _anT > 0.25) { _anT = t; _an = lookRound(); } return _an; }          // (a list to build: four times a second at most)
function lookRound() { const L = loose().slice(); for (const p of peds()) if (p.dogPos && Math.hypot(p.dogPos.x - p.x, p.dogPos.z - p.z) < 3) L.push({ x: p.dogPos.x, z: p.dogPos.z, r: 0.35 }); return L; }          // (+ every dog out on a leash)
function loose() {
    if (ctx.animals && ctx.animals.on && ctx.animals.around) { try { return ctx.animals.around(); } catch (e) { /* the old way */ } }
    const A = ctx.animals && ctx.animals.debug, L = A ? A.HZ.list.slice() : [], c = (A && A.W && A.W.comp) || (ctx.pets && ctx.pets.world && ctx.pets.world.comp); if (c && c.x != null) L.push({ x: c.x, z: c.z, r: 0.35 }); return L;
}
/** Would a step from (x, z) to (nx, nz) bring somebody onto one? */
export const onAnimal = (x, z, nx, nz) => animals().some(a => { const R = (a.r || 0.4) + 1.15, d = Math.hypot(nx - a.x, nz - a.z); return d < R && d < Math.hypot(x - a.x, z - a.z); });
/** They go roughly where they were hit to — up to 40° aside for open ground: past the parked cars, not behind them, and to where she can see it. */
function openWay(x, z, dx, dz, power, W) {
    const far = 1.5 + 4 * power * (0.6 + W.weight * 0.5), c = ctx.camera.position; let best = { x: dx, z: dz }, bs = -1e9;
    for (const a of [0, 0.35, -0.35, 0.7, -0.7]) {
        const s = Math.sin(a), k = Math.cos(a), ux = dx * k + dz * s, uz = dz * k - dx * s; let free = far;
        for (let r = 0.7; r <= far + 0.8; r += 0.6) if (solid(x + ux * r, z + uz * r, 0, true) || onAnimal(x, z, x + ux * r, z + uz * r)) { free = r - 0.6; break; }
        const ex = x + ux * free, ez = z + uz * free; let seen = 1;           // (from the camera to where they'll lie: a car in between hides them)
        for (let q = 0.35; q < 0.95; q += 0.15) if (solid(c.x + (ex - c.x) * q, c.z + (ez - c.z) * q, c.y + (0.6 - c.y) * q)) { seen = 0; break; }
        const v = free / far * 1.4 + seen - Math.abs(a) * 0.5; if (v > bs) { bs = v; best = { x: ux, z: uz }; }
    }
    return best;
}
/** 💥 Lulu's hit lands on somebody of the street. power 0…1. → the actor | null (they're on the never list / gone) */
export function hitPed(p, W, power, from, theirs = false, how = {}) {          // how: { slip, press } (moves.js) · unseen: a trap she isn't standing by
    if (!p || never(p)) return null;
    let a = actorOf(p);
    const wasFighting = !!(a && a.mode === "fight");
    if (a && a.tum && a.tum.ph !== "done" && a.tum.ph !== "dizzy") return null;         // (never somebody who's down)
    if (!a) {
        if (p.guest) { p.hold(true); a = { p, b: new RigBody(p.person, p.set ? (x, z) => p.set(x, z) : null, p.y0), nat: p.role, N: GUESTS[p.role] }; p.stunt = a.b.S; }          // (a cop, a crook: on loan from the feature that runs them)
        else { a = { p, b: new PedBody(p), nat: natureOf(p) }; a.N = NATURES[a.nat]; }
        Object.assign(a, { t: 0, mode: "", hp: a.N.fight || 0, landed: 0 }); ACT.push(a);
    }
    const S = a.b.S;
    let dx = S.x - from.x, dz = S.z - from.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    if (power >= 0.3 && !how.slip && !how.press) { const o = openWay(S.x, S.z, dx, dz, power, W); dx = o.x; dz = o.z; }
    if (!p.guest) crowdHush(p);
    impact(S.x - dx * 0.2, S.y + 1.25, S.z - dz * 0.2, W, power, power >= 0.45);
    a.tum = new Tumble(a.b, { dx, dz, power, W, solid: wideSolid, mind: onAnimal, on: tumbleFx(a.b, W, power), calm: soft(), slip: how.slip, press: how.press });
    if (how.unseen) { a.hp = 0; a.done = true; }
    a.mode = "tumble"; a.t = 0; a.hits = (a.hits || 0) + 1; a.last = power; a.pw = power;
    if (wasFighting && !theirs) a.hp--;
    if (p.guest) { try { p.struck(W, power); } catch (e) { console.error("[ruckus] struck", e); } }
    a.b.apply(0);
    if (theirs && !a.food) { if (!wasFighting) { a.theirs = true; a.hp = 0; a.done = true; } return a; }          // (another player's: it plays, and that's all — no law, no memory, nobody comes for HER)
    if (theirs) return a;
    tell("hit", { p, nature: a.nat, power, W, x: S.x, z: S.z, unseen: !!how.unseen, defence: wasFighting || !!a.food || !!a.cousin || !!p.guest });
    if (power >= 0.3) watchers(S.x, S.z, p);
    return a;
}

// ── the people who only saw it ───────────────────────────────────────────
let watchT = 0;
/** They turn, they film, they cheer; two of them say something. The ones close by step back. */
function watchers(x, z, not) {
    const near = offers(x, z, TUNE.crowd).filter(o => o.p !== not).slice(0, 6);
    const talk = ctx.time >= watchT; if (talk) watchT = ctx.time + 4.5;
    let said = 0;
    for (const { p } of near) {
        const w = watcherOf(p), D = ONLOOKERS[w];
        p.lookAt = { x, z }; p.lookAtT = 5; p.chatT = Math.max(p.chatT || 0, 4.5); p.holdT = 4.5; p.rkWatch = w;
        if (D.pose === "cheer") p.hopT = 2.4; else if (D.pose === "wave") p.waveT = 3; else p.pointT = 3.5;
        if (talk && said < 2 && Math.random() < 0.6) { said++; const line = say1(D.lines); setTimeout(() => { if (!p.stunt) crowdSay(p, line, 2.4, "nice"); }, 900 + said * 1100); }
    }
    tell("seen", { n: near.length });
}

// ── what they make of it ─────────────────────────────────────────────────
const away = (S, x, z, sp, dt) => { let dx = S.x - x, dz = S.z - z; const l = Math.hypot(dx, dz) || 1; walkBy(S, dx / l, dz / l, sp, dt); };
function walkBy(S, dx, dz, sp, dt) {
    const k = sp * dt; let ax = dx, az = dz;
    if (solid(S.x + dx * 0.6, S.z + dz * 0.6)) { ax = -dz; az = dx; if (solid(S.x + ax * 0.6, S.z + az * 0.6)) { ax = dz; az = -dx; } }      // (along the wall)
    S.x += ax * k; S.z += az * k; S.walk = sp; turn(S, Math.atan2(ax, az), dt, 9);
}
export function turn(S, want, dt, rate = 7) { let d = want - S.h; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; S.h += d * Math.min(1, dt * rate); }
const faceHer = (S, dt) => { const h = her(); if (h) turn(S, Math.atan2(h.x - S.x, h.z - S.z), dt); };

/** Other files' ways of being in it: mode → (a, dt) → still going? (food.js: "food") */
export const MODES = {};
/** They're up. Now what? */
function answer(a) {
    const S = a.b.S; a.t = 0; a.tum = null; S.pose.w = 0; S.walk = 0;
    if (a.food && MODES.food) { a.mode = "food"; a.aim = null; a.let = false; a.cool = 0.2 + Math.random() * 0.4; return; }
    if (a.theirs) { a.mode = a.nat === "back" || a.nat === "runner" ? a.nat : "leave"; if (a.mode !== "leave") a.b.say(say1(a.N.lines), 2.6); return; }
    if (a.hp > 0) { a.mode = "fight"; a.ph = "square"; a.cool = 0.7; if (!a.told) { a.told = true; a.b.say(say1(a.N.lines)); } tell("squares", { p: a.p }); return; }
    if (a.N.fight) { a.mode = "leave"; a.b.say(say1(a.N.lost)); tell("won", { p: a.p }); return; }
    a.mode = a.done ? "leave" : a.nat; a.done = true;
    if (!ANSWERS[a.mode]) a.mode = "leave";
    if (a.p.guest) { if (a.nat === "cop") a.b.say(say1(a.hits > 1 ? a.N.again : a.N.lines), 2.6); tell("answer", { p: a.p, nature: a.nat }); return; }
    if (a.mode !== "leave" && a.mode !== "cousins") a.b.say(say1(a.N.lines), 3);
    tell("answer", { p: a.p, nature: a.nat });
}
const ANSWERS = {
    // back on his feet, his hat straight, a finger at her — and he's after her again
    cop(a, dt) { const S = a.b.S, t = a.t; faceHer(S, dt); if (t < 0.5) { const u = Math.sin(ease(t / 0.5) * Math.PI); pose(S, { armR: -2.7 * u, armL: -2.7 * u, armRz: 0.4 * u, armLz: -0.4 * u, elbow: 1.2 }); return true; } if (!a.wh) { a.wh = true; snd("whistleFor"); } const u = Math.sin(clamp((t - 0.5) / 0.55, 0, 1) * Math.PI); pose(S, { armR: -1.6 * u, lean: 0.25 * u, armL: 0.3 * u }); return t < 1.05; },
    crook() { return false; },
    runner(a, dt) { const h = her() || a.b, S = a.b.S; if (a.t < 0.35) { hop(S, a.t / 0.35); return true; } arms(S, a.t); away(S, h.x, h.z, 5.2, dt); return a.t < 2.6; },
    // the hand to the forehead, a turn, and down like a curtain — on nothing at all
    fainter(a, dt) {
        const S = a.b.S, t = a.t;
        if (t < 1.1) { const u = ease(t / 0.5); pose(S, { armR: -2.5 * u, armRz: 0.6 * u, armL: 0.3 * u, armLz: 0.7 * u, elbow: 0.9 * u, lean: -0.2 * u, sway: 0 }); S.roll = Math.sin(t * 5) * 0.1; return true; }
        if (t < 2.0) { const u = ease((t - 1.1) / 0.9); S.pitch = -1.5 * u * u; S.y = -0.63 * u * u; pose(S, { armR: -2.5, armRz: 0.6 - 1.7 * u, armL: 0.3 - 2.6 * u, armLz: 0.7 + 0.5 * u, elbow: 0.6 * (1 - u) }); if (u > 0.96 && !a.lay) { a.lay = true; snd("fwump"); fx.ring(S.x, S.z, 8, 1); } return true; }
        if (t < 4.0) { S.pitch = -1.5; S.y = -0.63; if (t > 3.0 && !a.peek) { a.peek = true; a.b.say(say1(a.N.then), 2.2); } const lift = t > 3.0 ? Math.sin(clamp((t - 3.0) / 0.9, 0, 1) * Math.PI) * 0.35 : 0; pose(S, { armR: -2.5, armRz: -1.1, armL: -2.3, armLz: 1.2, lean: lift }); return true; }
        const u = clamp((t - 4.0) / 0.5, 0, 1); S.pitch = -1.5 * (1 - ease(u)); S.y = -0.63 * (1 - ease(u)); S.pose.w = 1 - u; if (u >= 1) { S.pitch = S.y = 0; return false; } return true;
    },
    back(a, dt) {
        const S = a.b.S, t = a.t; if (!a.crk) { a.crk = true; snd("crack"); }
        if (t < 0.8) { const u = ease(t / 0.6); pose(S, { armR: 0.7 * u, armL: 0.7 * u, armRz: 0.4 * u, armLz: -0.4 * u, elbow: 0.9, lean: -0.45 * u }); return true; }
        if (t < 2.6) { faceHer(S, dt); const b = Math.abs(Math.sin(t * 8)); pose(S, { armR: -2.8, armL: -2.8, armRz: -0.3, armLz: 0.3, legL: b * 0.3, knee: b * 0.4 }); S.y = b * 0.3; S.sy = 0.96 + b * 0.08; return true; }
        S.y = 0; S.sy = 1; S.pose.w = 0; return false;
    },
    lawyer(a, dt) {
        const S = a.b.S, h = her(), t = a.t; if (!h) return false;
        const d = Math.hypot(h.x - S.x, h.z - S.z);
        if (!a.srv && d > 1.5 && t < 6) { walkBy(S, (h.x - S.x) / d, (h.z - S.z) / d, 2.4, dt); return d < TUNE.give; }
        S.walk = 0; faceHer(S, dt);
        if (!a.srv) { a.srv = t; const n = a.N.sues, ok = wallet.spend(n); snd("slap"); fx.word(S.x, 2.4, S.z, ok ? `SERVED! −${n}` : "SERVED!", true); a.b.say(ok ? a.N.lines[1] : a.N.broke[0], 2.8); tell("sued", { paid: ok ? n : 0 }); }
        const u = Math.sin(clamp((t - a.srv) / 1.2, 0, 1) * Math.PI); pose(S, { armR: -1.6 * u, armRz: 0.05, lean: 0.2 * u }); return t - a.srv < 1.3;
    },
    cousins(a, dt) {
        const S = a.b.S; faceHer(S, dt);
        pose(S, { armR: -2.4, armRz: 0.75, armL: -2.4, armLz: -0.75, elbow: 0.6, lean: -0.15 });
        if (!a.cl && a.t > 0.35) {
            a.cl = true; snd("whistleFor");
            const c = offers(S.x, S.z, 26).filter(o => !never(o.p)).slice(0, a.N.calls);
            a.b.say(c.length ? a.N.lines[Math.floor(Math.random() * 2)] : a.N.none[0], 2.6);
            c.forEach((o, i) => setTimeout(() => { if (ctx.foot && ctx.foot.active && ACT.length < 12 && !o.p.stunt && !never(o.p)) join(o.p, COUSIN); }, 500 + i * 450));
            tell("cousins", { n: c.length });
        }
        return a.t < 1.9;
    },
    leave(a, dt) { const h = her() || a.b, S = a.b.S; if (a.t < 0.7) { faceHer(S, dt); pose(S, { armR: -0.9 * Math.sin(a.t / 0.7 * Math.PI), armRz: -0.7 }, 1); return true; } S.pose.w = 0; away(S, h.x, h.z, 1.7, dt); return a.t < 2.4; },
};
const hop = (S, u) => { S.y = Math.sin(clamp(u, 0, 1) * Math.PI) * 0.45; arms(S, u * 3); };
const arms = (S, t) => pose(S, { armL: -2.8 + Math.sin(t * 24) * 0.4, armR: -2.8 - Math.sin(t * 24) * 0.4, armLz: 0.5, armRz: -0.5, legL: Math.sin(t * 15) * 0.9, legR: -Math.sin(t * 15) * 0.9, knee: 0.5, lean: 0.12 });

/** Somebody comes INTO it (a cousin; later: a grudge). Row: fight / hits / with / lines / won / lost. */
export function join(p, row) {
    if (never(p) || actorOf(p)) return null;
    const a = { p, b: new PedBody(p), nat: "cousin", N: row, hp: row.fight, landed: 0, t: 0, mode: "fight", ph: "square", cool: 1 + Math.random(), cousin: true, told: true };
    ACT.push(a); a.b.say(say1(row.lines)); return a;
}

// ── somebody who hits back ───────────────────────────────────────────────
// square (come up to her, fists up) → wind (0.55 s she can SEE: roll, or walk out of reach) → blow → breathe
export const FIGHT = { wind: 0.62, near: 1.25, sp: 2.5, cool: [1.0, 1.9] };
let lead = 0;
function fight(a, dt) {
    const S = a.b.S, h = her(); if (!h) return false;
    const d = Math.hypot(h.x - S.x, h.z - S.z), W = WEAPONS[a.N.with] || WEAPONS.hands;
    if (d > TUNE.give || a.t > 40) { a.mode = "leave"; a.t = 0; a.b.say(say1(LINES.walk)); tell("over", { how: "walked" }); return true; }
    if (a.landed >= (a.N.hits || 1)) { a.mode = "leave"; a.t = 0; a.b.say(say1(a.N.won), 3); tell("over", { how: "lost" }); return true; }
    a.cool -= dt;
    if (a.ph === "square") {
        turn(S, Math.atan2(h.x - S.x, h.z - S.z), dt, 10);
        guard(S, a.t + (a.p.id % 7));
        // (two in front, the rest hang back in a ring and shout)
        const rank = ACT.filter(o => o.mode === "fight" && (o === a || Math.hypot(h.x - o.b.S.x, h.z - o.b.S.z) < d)).length, keep = rank <= 2 ? FIGHT.near : 2.9 + rank * 0.3;
        if (d > keep + 0.12) { S.x += (h.x - S.x) / d * Math.min(FIGHT.sp, (d - keep) * 4) * dt; S.z += (h.z - S.z) / d * Math.min(FIGHT.sp, (d - keep) * 4) * dt; S.walk = FIGHT.sp * 0.8; } else if (d < keep - 0.35) { S.x -= (h.x - S.x) / d * 1.4 * dt; S.z -= (h.z - S.z) / d * 1.4 * dt; S.walk = 1; } else S.walk = 0;
        apart(a, dt);
        if (a.cool <= 0 && d < FIGHT.near + 0.45 && rank <= 2 && ctx.time > lead && standing()) { a.ph = "wind"; a.w = 0; lead = ctx.time + 0.85; S.walk = 0; S.y = 0; S.sx = S.sy = S.sz = 1; tell("windup", { p: a.p }); }
        return true;
    }
    if (a.ph === "wind") {
        a.w += dt; const k = a.w / FIGHT.wind, P = W.weight * 0.8;
        if (k < 0.75) turn(S, Math.atan2(h.x - S.x, h.z - S.z), dt, 8);          // (the last bit is committed: she can step out of it)
        SWINGS[W.how](S, Math.min(1, k), P, ctx.time);
        if (Math.random() < dt * 14) snd("windup", clamp(k, 0, 1));
        if (k >= 1) { a.ph = "blow"; a.w = 0; snd("whoosh", P); }
        return true;
    }
    if (a.ph === "blow") {
        a.w += dt; const k = 1 + a.w / 0.34;
        if (!a.hitDone && a.w < 0.09) { S.x += Math.sin(S.h) * 5 * dt; S.z += Math.cos(S.h) * 5 * dt; }
        SWINGS[W.how](S, Math.min(2, k), W.weight, ctx.time);
        if (!a.hitDone && a.w > 0.05) {
            a.hitDone = true;
            const dx = h.x - S.x, dz = h.z - S.z, dd = Math.hypot(dx, dz) || 1, facing = (Math.sin(S.h) * dx + Math.cos(S.h) * dz) / dd;
            const got = dd < W.reach + 0.35 && facing > 0.45 && HER.hit && HER.hit({ dx: Math.sin(S.h), dz: Math.cos(S.h), W, power: 0.35 + W.weight * 0.6, by: a });
            if (got) a.landed++; else { fx.word(S.x, 2.3, S.z, "WHIFF!", false); a.dz = 1; tell("dodged", { p: a.p }); }
        }
        if (k >= 2) { a.ph = "square"; a.hitDone = false; a.cool = FIGHT.cool[0] + Math.random() * (FIGHT.cool[1] - FIGHT.cool[0]) + (a.dz ? 0.7 : 0); a.dz = 0; S.pose.w = 0; S.sx = S.sy = S.sz = 1; }
        return true;
    }
    return true;
}
/** Set by hands.js: hit(o) → did it land on her? · down() → is she on the ground / rolling right now? */
export const HER = { hit: null, food: null, down: () => false };
const standing = () => !HER.down();
function apart(a, dt) { const S = a.b.S; for (const o of ACT) { if (o === a) continue; const dx = S.x - o.b.S.x, dz = S.z - o.b.S.z, d = Math.hypot(dx, dz); if (d < 1.15 && d > 1e-3) { S.x += dx / d * (1.15 - d) * 4 * dt; S.z += dz / d * (1.15 - d) * 4 * dt; } } }

/** Back to where the street wants them (a walker round their block on the world clock), on their own feet; then they're the street's again. */
function goHome(a, dt) {
    const S = a.b.S, h = a.b.home();
    if (!h) return false;
    const dx = h.x - S.x, dz = h.z - S.z, d = Math.hypot(dx, dz);
    if (d < 0.4 || a.t > 9 || d > 40) return false;
    walkBy(S, dx / d, dz / d, Math.min(4.6, 1.6 + d * 0.8), dt); return true;
}
export function tick(dt) {
    for (let i = ACT.length - 1; i >= 0; i--) {
        const a = ACT[i], S = a.b.S; a.t += dt;
        if (a.p.stunt !== S || !(a.p.guest ? a.p.alive() : peds().includes(a.p))) { drop(i, false); continue; }          // (the town was rebuilt under them)
        let go = true;
        try {
            if (a.mode === "tumble") { if (!a.tum.update(dt) || a.tum.ph === "done") answer(a); }
            else if (a.mode === "fight") go = fight(a, dt);
            else if (a.mode === "home") go = goHome(a, dt);
            else if (MODES[a.mode]) go = MODES[a.mode](a, dt);
            else if (!ANSWERS[a.mode](a, dt)) { if (a.p.guest) { drop(i); continue; } a.mode = "home"; a.t = 0; S.pose.w = 0; S.pitch = S.roll = S.y = 0; S.sx = S.sy = S.sz = 1; S.walk = 0; }
        } catch (e) { console.error("[ruckus]", a.mode, e); go = false; }
        if (!go) { drop(i); continue; }
        a.b.apply(dt);
    }
    fx.tickBirds(dt); fx.tickStars(dt);
}
function drop(i, up = true) { const a = ACT[i]; ACT.splice(i, 1); try { a.b.free(); if (a.p.guest) { a.p.stunt = null; a.p.hold(false); } } catch (e) { console.error("[ruckus] free", e); } if (up) tell("up", { p: a.p }); }
export function clear() { while (ACT.length) drop(ACT.length - 1, false); fx.clearFx(); }
