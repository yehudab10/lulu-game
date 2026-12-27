// features/ball/game.js — 🏀 the ball, her hands, the shot, the rebound, 21, one-on-one. Loaded by index.js when she's near a hoop.
// The ball is ONE thing with one last word: whoever touched it last (G.q counts the touches: wire.js › the higher count wins). In the air every
// screen flies it itself from the same six numbers (rules.js); on the ground it lies where it stopped; in somebody's hands it's drawn at her hand.
import { ctx, on, emit, pick } from "../../core/ctx.js";
import * as THREE from "three";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { spawnPerson, GESTURES } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { saveSoon } from "../../core/save.js";
import { tone, noise } from "../interiors/fx.js";
import { S as SAVE, holy } from "./index.js";
import * as R from "./rules.js";
import * as K from "./look.js";
import { FOLK, WHO, HOURS, LINES } from "./folk.js";
import * as W from "./wire.js";

const { hypot, sin, cos, abs, min, max, PI, atan2, random } = Math;
/** G.mode: "rest" · "held" (G.by: whose hands: a uid / ME() / "npc") · "air" (G.fl). g: the game that's on (rules.js › new21 / new1) | null. */
export const G = { site: null, T: null, mode: "rest", x: 0, z: 0, by: "", fl: null, l: null, q: 0, gq: 0, g: null, author: "", gAuthor: "", npc: null, sh: null, played: -99, streak: 0, dodge: 0, drib: 0, force: { e: null, who: null, hour: null, npc: null }, last: null, out: 0 };
const KEEP = new Map();          // (hoop id → where its ball was left)
export const ME = () => (ctx.party && ctx.party.active && ctx.party.uid) || "me";
export const holding = () => G.mode === "held" && G.by === ME();
const F_ = () => (ctx.foot && ctx.foot.debug && ctx.foot.debug.F) || null;
const her = () => (ctx.foot && ctx.foot.person) || null;
const name = () => { try { return String((ctx.accounts && ctx.accounts.name) || (ctx.mp && ctx.mp.name) || "Lulu").slice(0, 12); } catch (e) { return "Lulu"; } };
const say = (o, t, s = 2.2) => { if (o && t && ctx.foot && ctx.foot.say) ctx.foot.say(o, t, s); };
const sayHer = (l, s) => { const L = her(); if (L) say(L.obj, typeof l === "string" ? l : pick(l), s); };
const first = (id, t) => { if (ctx.earn && ctx.earn.first) ctx.earn.first(id, t); };
const hourNow = () => { try { const h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; return h == null ? 12 : h; } catch (e) { return 12; } };
const SND = { bounce: () => { tone(118, 0.09, "sine", 0.13, 64); tone(300, 0.025, "triangle", 0.03, 160); }, rim: () => { tone(520, 0.16, "triangle", 0.06, 470); tone(1310, 0.09, "sine", 0.03); }, board: () => tone(210, 0.07, "square", 0.045, 120), in: () => noise(0.24, 0.07, 3400), good: () => tone(1175, 0.07, "sine", 0.04), roof: () => { tone(95, 0.16, "triangle", 0.12, 70); tone(410, 0.07, "square", 0.02); }, wall: () => tone(160, 0.05, "triangle", 0.03) };
const cue = n => { try { if (SND[n]) SND[n](); } catch (e) { /* no audio */ } };
const wet = () => !!(ctx.atmos && ctx.atmos.wet > 0.45);

// ── the hoop's own frame ──
const L_ = { x: 0, z: 0 };
export function local(x, z, out = L_) { const s = G.site, c = cos(s.rot), n = sin(s.rot), dx = x - s.x, dz = z - s.z; out.x = dx * c - dz * n; out.z = dx * n + dz * c; return out; }
export function world(x, z, out = {}) { const s = G.site, c = cos(s.rot), n = sin(s.rot); out.x = s.x + x * c + z * n; out.z = s.z - x * n + z * c; return out; }
const inside = (l, m = 0) => abs(l.x) < G.site.ax + m && l.z > G.site.z0 - m && l.z < G.site.z1 + m;
const C_ = { x: 0, z: 0 }, P_ = { x: 0, z: 0 }, N_ = { x: 0, z: 0 }, Q_ = { x: 0, z: 0 };
const me = () => { const p = ctx.foot.pos; return local(p.x, p.z, P_); };

// ── gestures: her hand on the ball, the ball over her head (`low` = how far along, set every frame) ──
Object.assign(GESTURES, {
    ballDribble: { dur: 1e5, beat: 1, fn(k, t, g, low = 0) { g.armR = -0.95 + low * 0.55; g.armRz = -0.14; g.lean = 0.07; } },
    ballLift: { dur: 1e5, beat: 1, fn(k, t, g, low = 0) { g.armR = g.armL = -1.15 - 1.45 * low; g.armRz = 0.3 - 0.1 * low; g.armLz = -0.3 + 0.1 * low; g.lean = 0.1 - 0.16 * low; } },
    ballFlick: { dur: 0.55, beat: 0.1, fn(k, t, g) { g.armR = -2.95 + 0.25 * k; g.armL = -2.4 + 0.5 * k; g.armRz = 0.12; g.armLz = -0.2; g.lean = -0.05; } },
    ballGuard: { dur: 1e5, beat: 1, fn(k, t, g, low = 0) { g.armR = g.armL = -0.75 - 2.0 * low; g.armRz = -0.75 * (1 - low) - 0.12 * low; g.armLz = -g.armRz; g.lean = 0.12 * (1 - low); } },
});
/** Person p's gesture `n`, held (low 0…1) — or none. */
export function pose(p, n, low = 0) { if (!p) return; const a = p.action; if (!n) { if (a && /^ball(Dribble|Lift|Guard)$/.test(a.name)) { a.dur = a.t + 0.14; } return; } if (!a || a.name !== n) { if (a && !/^ball/.test(a.name)) return; p.act(n, 0, low); } else a.low = low; }

// ── the ball changes hands ──
/** Every touch: the count goes up, my friends hear it. */
function touch(mode, by) { G.q++; G.author = ME(); G.mode = mode; G.by = by || ""; W.dirty(); }
function touchGame() { G.gq++; G.gAuthor = ME(); W.dirty(); chip(); }
export function take(by) {
    G.fl = null; touch("held", by); G.drib = 0; G.dodge = ctx.time;
    if (G.g && G.g.k === 1) { const s = by === "npc" ? 1 : 0, had = G.g.b, c = G.g.c; R.got1(G.g, s); if (had !== G.g.b || c !== G.g.c) touchGame(); if (s === 0 && !G.g.c && !G.g.told) { G.g.told = 1; sayHer(LINES.clear); } if (s === 1) npcPlan(); }
    if (by === ME()) { G.played = ctx.time; cue("bounce"); }
}
function release(l, tag) { G.l = l; G.fl = R.flight(l); G.fl.tag = tag; touch("air"); }
/** Loose: it drops where it is, with a push. */
export function loose(x, y, z, vx = 0, vz = 0, vy = 0.5) { release([x, y, z, vx, vy, vz].map(n => Math.round(n * 1000) / 1000), { u: "", p: 0, far: 0 }); }
function handAt(p, l) { const h = p.obj.rotation.y - G.site.rot; l.x += sin(h) * 0.4 - cos(h) * 0.3; l.z += cos(h) * 0.4 + sin(h) * 0.3; return l; }
export function letGo() { if (!holding()) return; const L = her(), p = L ? handAt(L, me()) : { x: G.x, z: G.z }; loose(max(-G.site.ax, min(G.site.ax, p.x)), 0.8, max(G.site.z0, min(G.site.z1, p.z)), -p.x * 0.35, -(p.z - 3) * 0.35); pose(L, null); G.played = -99; }
/** May side / player pick it up now? */
function mayTake(by) {
    const g = G.g; if (!g || g.w >= 0) return by !== "npc";
    if (g.k === 21) return g.p[g.i] === by;
    const s = by === "npc" ? 1 : 0; return !(g.only != null && g.only !== s);
}

// ── ✋ ──
const PT = { x: 0, z: 0 };
const alive = () => G.site && G.T && ctx.state === "footRun" && ctx.foot.phase === "walk" && !horse() && !holy();
const horse = () => { const h = ctx.useit && ctx.useit.debug && ctx.useit.debug.horse; return !!(h && G.site && G.site.place === "court" && h.HZ.g); };
const ballPos = () => { const b = G.T.ball.position; return world(b.x, b.z, PT); };
const far21 = l => hypot(l.x, l.z) >= G.site.line - 0.15;
const spots = [
    { r: 1.9, short: "BALL", pos: () => (alive() && !holding() && (G.mode === "rest" || (G.mode === "air" && G.fl.landed && G.T.ball.position.y < 1)) && mayTake(ME()) ? ballPos() : null), label: () => "🏀 PICK UP THE BALL", act() { const L = her(); if (L) L.act("give", 0.4); take(ME()); } },
    { r: 3, first: true, short: "SHOOT", pos() { if (!alive() || !holding() || ctx.foot.airborne) return null; const p = ctx.foot.pos; PT.x = p.x; PT.z = p.z; return inside(me(), 1.5) ? PT : null; },
        label() { const g = G.g; if (g && g.w < 0 && g.k === 21 && !g.ph && !far21(me())) return "🏀 SHOOT FROM BEHIND THE LINE"; if (g && g.w < 0 && g.k === 1 && !g.c) return "🏀 TAKE IT OUT PAST THE LINE"; return "🏀 HOLD TO SHOOT"; },
        act() { const g = G.g; if (g && g.w < 0 && ((g.k === 21 && !g.ph && !far21(me())) || (g.k === 1 && !g.c))) { sayHer(g.k === 1 ? LINES.clear : LINES.line); return; } shoot(); } },
    { r: 2.0, short: "21", pos() { if (!alive() || holding() || !G.site.mark) return null; const g = G.g; if (g && g.w < 0 && (g.k !== 21 || g.p.includes(ME()) || g.p.length > 3)) return null; return world(G.site.mark[0], G.site.mark[1], PT); },
        label: () => (G.g && G.g.w < 0 ? `🏀 JOIN ${String(G.g.n[0]).toUpperCase()}'S 21` : `🏀 PLAY 21${SAVE.best21 ? ` · best ${SAVE.best21} shots` : ""}`), act: () => start21() },
    { r: 2.3, short: "PLAY", pos: () => (alive() && G.npc && G.npc.p && !G.npc.away && !(G.g && G.g.w < 0) ? G.npc.p.obj.position : null), label: () => `🏀 ONE-ON-ONE WITH ${G.npc.f.name.toUpperCase()}`, act: () => start1() },
    { r: 1.7, first: true, short: "STEAL", pos: () => (alive() && G.mode === "held" && G.by === "npc" && G.g && G.g.w < 0 && ctx.time > (G.stealT || 0) ? G.npc.p.obj.position : null), label: () => "🏀 STEAL THE BALL", act: () => steal() },
];
for (const s of spots) ctx.foot.addSpot(s);

// ── the shot: hold ✋ (the needle climbs), let go in the green ──
const guardOn = l => { let g = 0; const N = G.npc; if (N && N.p && G.g && G.g.k === 1 && G.g.w < 0) { const n = local(N.p.obj.position.x, N.p.obj.position.z, N_), d = hypot(n.x - l.x, n.z - l.z), front = -(n.x - l.x) * l.x - (n.z - l.z) * l.z > 0; if (d < 1.9 && front) g = (1 - d / 1.9) * (N.hopT > 0 ? 1 : 0.55) + 0.1; } return min(1, g); };
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
export function shoot(done = null, at = null) {
    const F = F_(), L = her(); if (!F || !L || G.sh) return false;
    if (at) { G.fl = null; G.mode = "held"; G.by = ME(); }          // (H-O-R-S-E: the ball is in her hands, on its spot)
    const v = F.vel, c = cos(G.site.rot), n = sin(G.site.rot), l0 = me();
    const sh = G.sh = { t: 0, phase: at ? "walk" : "hold", e: 0, vx: v.x, vz: v.z, speed: hypot(v.x, v.z), side: 0, y: 0, after: 0, w: 0.1, touched: false, done, at };
    { const d = hypot(l0.x, l0.z) || 1, lx = v.x * c - v.z * n, lz = v.x * n + v.z * c; sh.side = (lx * -l0.z + lz * l0.x) / d; }
    const ok = ctx.foot.script({
        get hand() { return sh.phase !== "after"; }, get handWord() { return sh.phase === "walk" ? "HOLD" : "LET GO"; }, keepVel: false,
        update(dt, P) {
            if (!G.site || !G.T || G.sh !== sh) return false;
            const o = L.obj, l = local(o.position.x, o.position.z, P_), stick = hypot(input.moveX || 0, input.moveY || 0) > 0.35;
            sh.t += dt;
            if (sh.phase === "walk") {          // (to the spot, the ball at her chest; then it waits for her press)
                const w = world(at.x, at.z, Q_), dx = w.x - o.position.x, dz = w.z - o.position.z, d = hypot(dx, dz), hoop = G.site;
                if (d > 0.1) { const s = min(d, 3 * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; L.face(w.x, w.z, dt, 10); L.update(dt, { walk: 3 }); pose(L, "ballLift", 0); }
                else { L.face(hoop.x, hoop.z, dt, 9); L.update(dt, {}); pose(L, "ballLift", 0); if (sh.t > 0.4 && P && P.interact) { sh.phase = "hold"; sh.t = 0; } }
                // (walking off is a way out too, for a finger: the stick, once it has been let go of since she said "my shot")
                const go = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.6; if (!go) sh.free = true;
                if (P && (P.back || (go && sh.free))) { finish(false, true); return false; }
                carry(L, 0.2, dt); F.pos.set(o.position.x, 0, o.position.z); return true;
            }
            if (sh.phase === "hold") {
                const q = max(0, 1 - sh.t * 5); o.position.x += sh.vx * q * dt; o.position.z += sh.vz * q * dt;
                L.face(G.site.x, G.site.z, dt, 9);
                const d = hypot(l.x, l.z), g = guardOn(l); sh.w = R.green(d, sh.speed, g, wet()); const u = min(1, sh.t / R.METER.mid);
                sh.y = max(0, sin(min(1, max(0, (sh.t - 0.34) / 0.56)) * PI)) * 0.34;
                o.position.y = G.site.floor * 0.5 + sh.y; L.update(dt, {}); pose(L, "ballLift", u); carry(L, u, dt);
                K.setMeter(sh.t, sh.w, o.position.x, o.position.y + 1.35, o.position.z);
                const held = G.force.e != null ? sh.t < R.METER.mid + G.force.e * sh.w : input.interactHeld || sh.t < 0.07;
                if (!held || sh.t >= R.METER.full) {
                    const e = G.force.e != null ? G.force.e : R.timing(sh.t, sh.w); let turn = atan2(-l.x, -l.z) - (o.rotation.y - G.site.rot); turn = atan2(sin(turn), cos(turn));
                    const err = R.errors(d, e, { turn, side: sh.side * max(0, 1 - sh.t * 2), guard: g }, G.force.e != null ? 0.5 : random(), G.force.e != null ? 0.5 : random()), y = o.position.y + 2.02;
                    sh.e = e; sh.phase = "after"; sh.t = 0; K.setMeter(R.METER.mid + e * sh.w, sh.w, o.position.x, o.position.y + 1.35, o.position.z, abs(e) <= 1);
                    L.act("ballFlick"); try { ctx.foot.pose(13); } catch (err2) { /* */ }
                    if (abs(e) <= 1) cue("good"); if (H.promptWords) H.prompt("");
                    if (blocked(l, d)) loose(l.x * 0.96, y, l.z * 0.96, l.x / (d || 1) * 3 + (random() - 0.5) * 3, l.z / (d || 1) * 3.4, 1);
                    else release(R.launch(l.x * 0.96, y, l.z * 0.96, G.site.h, err), { u: ME(), p: G.g && G.g.k === 21 ? 1 : 0, far: d > G.site.arc ? 1 : 0, d: Math.round(d * 10) / 10, e: Math.round(e * 100) / 100 });
                    SAVE.shots++; saveSoon(); G.played = ctx.time;
                }
            } else {
                sh.y = max(0, sh.y - dt * 1.6); o.position.y = G.site.floor * 0.5 + sh.y; L.face(G.site.x, G.site.z, dt, 9); L.update(dt, {});
                const over = !G.fl || G.fl.made || G.fl.landed || sh.t > 2.2;
                if (sh.t > 0.32 && (stick || (over && (sh.after += dt) > (done ? 0.8 : 0.3)))) { finish(!!(G.fl && G.fl.made)); return false; }
            }
            F.pos.set(o.position.x, 0, o.position.z); return true;
        },
        camera(dt) { return look_(dt, 3.7, 2.55, sh.phase === "after" ? 0.62 : 0.5, 5); },
        abort() { finish(false, true); },
    });
    if (!ok) { G.sh = null; return false; }
    if (SAVE.tip < 3) { SAVE.tip++; H.prompt(input.device === "touch" ? "Hold, and let go in the green." : `Hold ${glyph("interact")} and let go in the green.`); }
    function finish(made, cut) { if (G.sh !== sh) return; G.sh = null; if (cut || sh.phase !== "after") K.hideMeter(); L.obj.position.y = 0; pose(L, null); faceHoop(); if (done) { const m = G.fl ? G.fl.made || R.goesIn(G.l, G.site) : false; if (cut && sh.phase !== "after") G.mode = "rest"; done(cut && sh.phase !== "after" ? null : m); } else if (cut && G.mode === "held" && G.by === ME()) letGo(); }
    return true;
}
/** H-O-R-S-E's shot, by hand: from (x, z) of the world → cb(made | null: she walked off). */
export function shootFrom(at, cb) { if (!G.site || !G.T || G.sh) return false; const l = local(at.x, at.z, {}); return shoot(cb, { x: l.x, z: l.z }); }
/** Behind her, up a little, the hoop in the picture. */
function look_(dt, back, up, mix, rate) {
    const L = her(); if (!L || !G.site || !ctx.cam || !ctx.cam.cinematic) return false;
    const o = L.obj.position, dx = o.x - G.site.x, dz = o.z - G.site.z, d = max(0.6, hypot(dx, dz)), ux = d > 0.7 ? dx / d : sin(G.site.rot), uz = d > 0.7 ? dz / d : cos(G.site.rot), b = back + max(0, 3.2 - d) * 0.9 + (ctx.camera.aspect < 0.8 ? 1.1 : 0);
    // (…and never outside the fence, looking in through the wire)
    const c = local(o.x + ux * b - uz * 0.55, o.z + uz * b + ux * 0.55, Q_), w = world(max(-G.site.ax + 0.35, min(G.site.ax - 0.35, c.x)), min(G.site.z1 + 2.2, c.z), C_);
    _from.set(w.x, up + max(0, 3 - d) * 0.25, w.z); _look.set(o.x + (G.site.x - o.x) * mix, 1.5 + (G.site.h - 1.5) * mix, o.z + (G.site.z - o.z) * mix);
    ctx.cam.cinematic(_from, _look, dt, rate, 58); return true;
}
function faceHoop() { const c = ctx.cam && ctx.cam.free, p = ctx.foot.pos; if (c && p && G.site) c.yaw = atan2(G.site.x - p.x, G.site.z - p.z); }
/** The ball in her two hands, up over her head as u goes 0…1. */
function carry(L, u, dt) { const o = L.obj, h = o.rotation.y - G.site.rot, l = local(o.position.x, o.position.z, Q_), f = 0.36 - 0.12 * u; K.setBall(G.T, l.x + sin(h) * f, o.position.y - G.site.floor + 1.12 + 0.9 * u, l.z + cos(h) * f, 0); }

// ── one-on-one: a camera that keeps the hoop ahead of her while a game is on (she looks round: it's hers again for a while) ──
let looked = -99;
ctx.foot.addFrame(() => {
    if (!G.site || !G.g || G.g.w >= 0 || G.g.k !== 1 || G.sh || !alive() || !inside(me(), 2)) return null;
    if (input.lookDrag || abs(input.lookX || 0) > 0.2) looked = ctx.time; if (ctx.time - looked < 3) return null;
    const o = ctx.foot.pos, dx = o.x - G.site.x, dz = o.z - G.site.z, d = hypot(dx, dz) || 1, fx = sin(G.site.rot), fz = cos(G.site.rot), k = min(1, d / 5), ux = fx + (dx / d - fx) * k * 0.6, uz = fz + (dz / d - fz) * k * 0.6, n = hypot(ux, uz) || 1;
    _from.set(o.x + ux / n * 5.2, 3.5, o.z + uz / n * 5.2); _look.set(o.x + (G.site.x - o.x) * 0.45, 1.5, o.z + (G.site.z - o.z) * 0.45);
    const c = ctx.cam && ctx.cam.free; if (c) c.yaw = atan2(_look.x - _from.x, _look.z - _from.z);
    FR.from = _from; FR.look = _look; return FR;
});
const FR = { from: null, look: null, fov: 60, rate: 3.2 };

// ── what a shot was worth (only the screen of the one who shot says so; the others hear it) ──
function landed(fl) {
    const t = fl.tag; if (!t || t.told) return; t.told = 1; const mine = t.u === ME(), g = G.g && G.g.w < 0 ? G.g : null, made = fl.made;
    if (made) { G.T.swish = 0.8; cue("in"); }
    if (mine && !(G.sh && G.sh.done)) {
        if (made) { SAVE.made++; G.streak++; SAVE.streak = max(SAVE.streak, G.streak); SAVE.far = max(SAVE.far, t.d || 0); first("ballIn", "Your first basket by hand"); } else G.streak = 0;
        saveSoon(); emit("ball:shot", { made, d: t.d, e: t.e, streak: G.streak, site: G.site.id, place: G.site.place }); emit("stat", { id: "ballShots", n: 1 }); if (made) emit("stat", { id: "ballBaskets", n: 1 });
        if (!g || g.k !== 21) { if (made && G.streak >= 3) sayHer(pick(LINES.streak).replace("{n}", G.streak)); else if (made && t.d > 6.5) sayHer(LINES.far); else if (random() < 0.45) sayHer(made ? (fl.touched ? LINES.bank : LINES.in) : fl.touched ? LINES.miss : LINES.air); }
    }
    if (!g) return;
    if (g.k === 21 && mine && g.p[g.i] === ME()) {
        const r = R.shot21(g, made);
        if (r === "won") won21(g); else if (r === "bust") sayHer(LINES.bust); else if (r === "back") sayHer(LINES.back, 1.4); else if (r === "next" && g.p.length > 1) sayHer(pick(LINES.turn).replace("{n}", g.n[g.i])); else if (made) sayHer(LINES.in, 1.4);
        touchGame();
    } else if (g.k === 1 && made && (mine || (t.u === "npc" && g.h === ME()))) {
        const by = t.u === "npc" ? 1 : 0, r = R.basket1(g, by, t.far); if (r === "nothing") return;
        g.only = 1 - by; g.told = by === 1 ? 0 : 1; const N = G.npc;
        if (r === "won") won1(g); else if (N && N.p) say(N.p.obj, pick(by ? N.f.score : N.f.hers), 2.4);
        touchGame();
    }
}

// ── 21 ──
export function start21() {
    const id = ME(); let g = G.g;
    if (g && g.w < 0 && g.k === 21) { if (!R.join21(g, id, name())) return; touchGame(); sayHer(pick(LINES.turn).replace("{n}", g.n[g.i])); return; }
    G.g = R.new21([id], [name()]); G.streak = 0; G.played = ctx.time; touchGame(); sayHer(LINES.go21, 3); emit("ball:game", { k: 21, op: "start" });
    // (the ball rolls over to her)
    if (G.mode !== "held") { const b = G.T.ball.position, l = me(), dx = l.x - b.x, dz = l.z - b.z, d = hypot(dx, dz) || 1, v = min(5, 1.2 + d * 0.8); if (d > 1.2) loose(b.x, max(0.13, b.y), b.z, dx / d * v, dz / d * v, 1.4); }
}
function won21(g) {
    const n = g.a[g.w]; sayHer(LINES.won21, 3); const L = her(); if (L) L.act("cheer"); H.banner(`<b>21 in ${n} shots</b>${SAVE.best21 && n >= SAVE.best21 ? `<small>your best: ${SAVE.best21}</small>` : "<small>your best</small>"}`, 3000, { key: "ball", prio: 2 });
    if (!SAVE.best21 || n < SAVE.best21) SAVE.best21 = n; saveSoon(); first("ball21", "Your first twenty-one"); emit("ball:game", { k: 21, op: "won", n, with: g.p.length }); emit("stat", { id: "ball21", n: 1 });
    const best = mark(); if (ctx.roomMemory && ctx.roomMemory.remember && (!best || n < best.n)) { ctx.roomMemory.remember(room(), "b21", { n, who: name() }, { mins: 60 * 24 }); }
    G.best = !best || n < best.n ? { n, who: name() } : best; K.drawMark(G.T, G.best);
}
const room = () => "ball:" + G.site.id.replace(/[^a-z0-9:_]/g, "n");
function mark() { try { const r = ctx.roomMemory && ctx.roomMemory.recall ? ctx.roomMemory.recall(room(), "b21") : null; const d = r && r.data; return d && d.n >= 7 && d.n < 1000 ? { n: d.n | 0, who: String(d.who || "").slice(0, 12) } : G.best || null; } catch (e) { return null; } }
on("room:mem", e => { if (e && G.site && G.T && e.room === room()) { G.best = mark(); K.drawMark(G.T, G.best); } });

// ── the local ──
const holdOff = () => wet() || holy();
function whoHere(site) {
    if (!site.who) return null; if (G.force.who) return G.force.who; const h = G.force.hour != null ? G.force.hour : hourNow(); if (h < HOURS[0] || h >= HOURS[1] || holdOff()) return null;
    const l = WHO[site.place], d = ctx.worldDate ? ctx.worldDate() : new Date(); return l[(d.getDate ? d.getDate() : 0) % l.length];
}
function npcTick(dt) {
    const s = G.site, id = whoHere(s), on1 = G.g && G.g.k === 1 && G.g.w < 0;
    if (!G.npc && id && !(G.askT > ctx.time)) { G.askT = ctx.time + 2; const f = FOLK[id]; ensureModels([f.key]).then(() => { if (G.site !== s || G.npc) return; const p = spawnPerson(f.key, { colors: f.colors }), w = world(s.stand[0], s.stand[1], {}); p.obj.position.set(w.x, s.floor, w.z); p.obj.rotation.y = s.rot + PI; p.obj.name = "BallLocal"; ctx.scene.add(p.obj); G.npc = { id, f, p, plan: null, hopT: 0, hopY: 0, sh: null, stillT: 0, greet: 0, away: false }; }).catch(() => { }); }
    const N = G.npc; if (!N) return;
    if (!on1 && N.id !== id) { N.p.obj.removeFromParent(); G.npc = null; return; }
    N.tick = (N.tick || 0) + dt;
    const o = N.p.obj, L = her(); let walk = 0;
    if (on1 && G.g.h !== ME()) {          // (a friend plays: she runs the local, we draw it where she says)
        const a = W.npcOf(G.g.h); if (a) { const w = world(a[0] / 20, a[1] / 20, Q_), k = min(1, dt * 9), dx = w.x - o.position.x, dz = w.z - o.position.z; walk = min(5, hypot(dx, dz) * 9); o.position.x += dx * k; o.position.z += dz * k; N.p.face(o.position.x + sin(s.rot + a[2] / 100), o.position.z + cos(s.rot + a[2] / 100), dt, 9); N.hopY += (a[3] / 100 - N.hopY) * k; pose(N.p, ["", "ballDribble", "ballLift", "ballGuard"][a[4]] || null, a[4] === 1 ? G.low || 0 : a[3] / 40); }
    } else if (on1) walk = npcPlay(N, dt);
    else {
        // waiting at the side: back to her place, a look at whoever comes, a word
        const w = world(s.stand[0], s.stand[1], Q_), dx = w.x - o.position.x, dz = w.z - o.position.z, d = hypot(dx, dz);
        if (d > 0.25) { const v = min(1.6, d * 2); o.position.x += dx / d * v * dt; o.position.z += dz / d * v * dt; N.p.face(w.x, w.z, dt, 7); walk = v; }
        else if (L && hypot(L.obj.position.x - o.position.x, L.obj.position.z - o.position.z) < 9) { N.p.face(L.obj.position.x, L.obj.position.z, dt, 4); if (!N.greet && hypot(L.obj.position.x - o.position.x, L.obj.position.z - o.position.z) < 5 && !(G.g && G.g.w < 0)) { N.greet = 1; const w1 = SAVE.beat[N.id] | 0, l1 = SAVE.lost[N.id] | 0; say(o, w1 ? `You. ${w1} to ${l1}. I count.` : l1 ? "Back for more? Good girl." : pick(N.f.hi), 3.2); } }
        else N.p.face(s.x, s.z, dt, 3);
        pose(N.p, null); N.hopY = max(0, N.hopY - dt * 2);
    }
    o.position.y = s.floor + N.hopY; N.p.update(dt, { walk });
}
const npcL = () => { const o = G.npc.p.obj.position; return local(o.x, o.z, N_); };
function npcPlan() { const N = G.npc; if (!N) return; N.plan = { t: 0, spot: N.f.spots[Math.floor(random() * N.f.spots.length)], wig: random() < 0.5 ? -1 : 1 }; N.sh = null; }
export function start1() {
    const N = G.npc; if (!N || (G.g && G.g.w < 0)) return; if (holding()) letGo();
    G.g = Object.assign(R.new1(N.id), { h: ME(), b: 0, c: 1, only: 0, told: 1, w: -1 }); G.streak = 0; npcPlan(); touchGame(); say(N.p.obj, pick(N.f.start), 2.8); emit("ball:game", { k: 1, op: "start", who: N.id }); looked = -99;
    G.played = ctx.time; if (G.mode !== "held") { const b = G.T.ball.position, l = me(), dx = l.x - b.x, dz = l.z - b.z, d = hypot(dx, dz) || 1, v = min(5, 1.2 + d * 0.8); if (d > 1.2) loose(b.x, max(0.13, b.y), b.z, dx / d * v, dz / d * v, 1.4); }
}
function won1(g) {
    const N = G.npc, i = g.w; if (N && N.p) { say(N.p.obj, pick(i ? N.f.win : N.f.lose), 3.4); N.p.act(i ? "cheer" : "toss"); }
    if (i === 0) { SAVE.beat[g.who] = (SAVE.beat[g.who] | 0) + 1; const L = her(); if (L) L.act("cheer"); first("ballWin", "Your first one-on-one won"); } else SAVE.lost[g.who] = (SAVE.lost[g.who] | 0) + 1;
    saveSoon(); H.banner(`<b>${g.s[0]} : ${g.s[1]}</b><small>${i ? FOLK[g.who].name + " wins" : "You win"} · ${SAVE.beat[g.who] | 0} : ${SAVE.lost[g.who] | 0} so far</small>`, 3200, { key: "ball", prio: 2 }); emit("ball:game", { k: 1, op: i ? "lost" : "won", who: g.who, s: g.s.slice() }); emit("stat", { id: "ballGames", n: 1 });
}
/** Whoever on her side is nearest / has the ball → hoop frame. */
function holderAt(out) { if (G.by === ME()) { const p = ctx.foot.pos; return local(p.x, p.z, out); } const w = W.walker(G.by); return w ? local(w.x, w.z, out) : null; }
function run(N, x, z, v, dt, face = null) { const o = N.p.obj, l = npcL(), dx = x - l.x, dz = z - l.z, d = hypot(dx, dz); let s = 0; if (d > 0.06) { s = min(v, d * 5); const k = s * dt / d, w = world(max(-G.site.ax, min(G.site.ax, l.x + dx * k)), max(G.site.z0 + 0.4, min(G.site.z1, l.z + dz * k)), Q_); o.position.x = w.x; o.position.z = w.z; } const f = face ? world(face.x, face.z, Q_) : d > 0.3 ? world(x, z, Q_) : null; if (f) N.p.face(f.x, f.z, dt, 9); return s; }
const A_ = { x: 0, z: 0 };
/** One step of the local's game (only on the screen of whoever asked for it) → how fast she walks. */
function npcPlay(N, dt) {
    const g = G.g, f = N.f, s = G.site, o = N.p.obj, hoop = A_; hoop.x = hoop.z = 0; let walk = 0; const P = ctx.foot.pos, lu = local(P.x, P.z, P_), l = npcL();
    // the hop (a block, a shot)
    if (N.hopT > 0) { N.hopT -= dt; N.hopY = max(0, sin((1 - N.hopT / 0.6) * PI)) * 0.42; } else N.hopY = 0;
    if (G.mode === "held" && G.by === "npc") {
        const p = N.plan || (npcPlan(), N.plan); p.t += dt; const near = hypot(lu.x - l.x, lu.z - l.z), front = -(lu.x - l.x) * l.x - (lu.z - l.z) * l.z > 0;
        if (!g.c && hypot(l.x, l.z) > s.arc + 0.2) { g.c = 1; touchGame(); }
        if (N.sh) {          // (going up)
            N.sh.t += dt; const u = min(1, N.sh.t / 0.5); N.p.face(s.x, s.z, dt, 12); pose(N.p, "ballLift", u); if (N.sh.t > 0.24 && !N.sh.hop) { N.sh.hop = 1; N.hopT = 0.6; }
            const h = o.rotation.y - s.rot; K.setBall(G.T, l.x + sin(h) * 0.28, 1.15 + 0.95 * u + N.hopY, l.z + cos(h) * 0.28, 0);
            if (N.sh.t >= 0.52) {
                const d = hypot(l.x, l.z), up = ctx.foot.airborne && (ctx.foot.height || 0) > 0.12, guard = near < 1.9 && front ? (1 - near / 1.9) * (up ? 1 : 0.6) + 0.1 : 0; N.sh = null; pose(N.p, null); N.p.act("ballFlick");
                if (up && near < 1.45 && front && random() < 0.75) { loose(l.x * 0.96, 2.2, l.z * 0.96, (random() - 0.5) * 3, 2.6, 0.6); sayHer(LINES.block); emit("ball:block", { who: N.id }); g.only = null; return 0; }
                const sg = f.sig * (0.45 + d / 7.2) + 0.022 * guard, n = () => (random() + random() + random() - 1.5) * 1.15, F = G.force.npc; g.only = null;
                release(R.launch(l.x * 0.96, 2.05 + N.hopY, l.z * 0.96, s.h, { pow: F != null ? F : n() * sg, aim: F != null ? 0 : n() * sg * 0.6 }), { u: "npc", p: 0, far: d > s.arc ? 1 : 0, d }); 
            }
            return 0;
        }
        let tx, tz, v = f.spd; if (!g.c) { const a = atan2(l.x, max(0.5, l.z)); tx = sin(a * 0.7) * (s.arc + 0.6); tz = min(s.z1 - 0.3, cos(a * 0.7) * (s.arc + 0.6)); }
        else { tx = max(-s.ax + 0.3, min(s.ax - 0.3, p.spot[0])); tz = min(s.z1 - 0.3, p.spot[1]); if (near < 1.4 && front) { const k = p.wig * 1.5, d = hypot(l.x, l.z) || 1; tx += l.z / d * k; tz -= l.x / d * k; v *= 0.8; } if (hypot(tx - l.x, tz - l.z) < 0.35 || p.t > f.think) { if (near > 1.2 || !front || p.t > f.think + 1.2) { N.sh = { t: 0 }; return 0; } if (p.t % 1.1 < dt) p.wig *= -1; } }
        // (she stands in the way: round her, never through)
        const nx = l.x + (tx - l.x) * 0.2, nz = l.z + (tz - l.z) * 0.2; if (hypot(nx - lu.x, nz - lu.z) < 0.7) { const d = near || 1; tx = l.x - (lu.z - l.z) / d * p.wig + (l.x - lu.x) * 0.4; tz = l.z + (lu.x - l.x) / d * p.wig + (l.z - lu.z) * 0.4; }
        walk = run(N, tx, tz, v, dt); dribble(N.p, dt, walk); return walk;
    }
    if (G.mode === "held") {          // (guarding whoever has it: between her and the hoop)
        const a = holderAt(A_); if (!a) return 0; const d = hypot(a.x, a.z) || 1, gp = min(d * 0.45, f.gap * (d > 6.8 ? 1.7 : 1));
        walk = run(N, a.x - a.x / d * gp, a.z - a.z / d * gp, f.spd * 1.12, dt, a); pose(N.p, "ballGuard", N.hopT > 0 ? 1 : 0);
        const mine = G.by === ME(), dn = hypot(a.x - npcL().x, a.z - N_.z);
        if (mine && G.sh && G.sh.phase === "hold" && !G.sh.seen && G.sh.t > 0.3) { G.sh.seen = 1; if (dn < 2 && random() < f.hop) N.hopT = 0.6; }
        if (mine && !G.sh) { const v = ctx.foot.vel; N.stillT = v && hypot(v.x, v.z) > 0.6 ? 0 : N.stillT + dt; if (N.stillT > 1.3 && dn < 1.35 && random() < f.steal * dt * 3) { N.stillT = 0; N.p.act("give"); loose(a.x, 0.8, a.z, (npcL().x - a.x) * 2.5 + (random() - 0.5) * 2, (N_.z - a.z) * 2.5, 0.4); g.only = null; G.dodge = ctx.time + 0.5; say(o, pick(f.steal2), 2); } }
        return walk;
    }
    // loose: hers to get, or wait where the next one starts
    const b = G.T.ball.position, can = mayTake("npc"), fl = G.fl;
    pose(N.p, null);
    if (can) { const ax = b.x + (fl ? fl.vx * 0.35 : 0), az = b.z + (fl ? fl.vz * 0.35 : 0); walk = run(N, max(-s.ax, min(s.ax, ax)), az, f.spd * 1.15, dt); const r = fl && !fl.landed && !fl.touched && !fl.made ? 0 : b.y < 2.15 ? 0.7 : 0; if (r && ctx.time > G.dodge + 0.35 && hypot(b.x - npcL().x, b.z - N_.z) < r) { g.only = null; take("npc"); } }
    else { const d = hypot(lu.x, lu.z) || 1; walk = run(N, lu.x / d * 2.6, max(1.6, lu.z / d * 2.6), f.spd * 0.7, dt, lu); }
    return walk;
}
function steal() {
    const N = G.npc, L = her(); if (!N || !L) return; G.stealT = ctx.time + 1.1; L.act("give"); try { ctx.foot.pose(12); } catch (e) { /* */ } if (N.sh) return;
    if (random() < ((G.low || 0) > 0.5 ? 0.45 : 0.18)) { const l = npcL(), p = me(); G.g.only = null; loose(l.x, 0.6, l.z, (p.x - l.x) * 2.6, (p.z - l.z) * 2.6, 0.4); sayHer(LINES.stole); emit("ball:steal", { who: N.id }); }
}
function blocked(l, d) { const N = G.npc; if (!N || !G.g || G.g.k !== 1 || G.g.w >= 0 || N.hopT <= 0.12 || N.hopT > 0.52) return false; const n = npcL(), q = hypot(n.x - l.x, n.z - l.z), front = -(n.x - l.x) * l.x - (n.z - l.z) * l.z > 0; if (q > 1.15 || !front || random() > 0.5) return false; say(N.p.obj, pick(N.f.block), 2); return true; }

// ── the ball in a walking hand: down, up, a tap every bounce ──
export function dribble(p, dt, speed, quiet = false) {
    const D = p._bd || (p._bd = { u: 0 }), per = speed > 4.5 ? 0.46 : speed > 0.6 ? 0.56 : 0.72, u0 = D.u; D.u = (D.u + dt / per) % 1; const q = abs(2 * D.u - 1), y = R.BALL.r + 0.78 * (1 - (1 - q) * (1 - q));
    if (u0 < 0.5 && D.u >= 0.5 && !quiet) cue("bounce");
    const low = min(1, (1 - q) * 1.6); G.low = 1 - q; pose(p, "ballDribble", low);
    const l = handAt(p, local(p.obj.position.x, p.obj.position.z, Q_)); K.setBall(G.T, l.x, y + (p.obj.position.y > 0.2 ? p.obj.position.y : 0), l.z, dt);
}

// ── the score, one small line while a game is on ──
let CH = null;
function chip() {
    const g = G.g, on1 = !!(g && G.site && (g.w < 0 || ctx.time < (G.overT || 0)));
    if (!on1) { if (CH) { CH.remove(); CH = null; } return; }
    if (!CH) { CH = document.createElement("div"); CH.className = "day-chip"; H.hudSlot("left").appendChild(CH); H.objective(CH, { prio: H.OBJ.timed, id: "ballgame", icon: "🏀" }); }
    const id = ME(), h = g.k === 21 ? `<span class="ok">${g.p.map((u, i) => `${u === id ? "You" : esc(g.n[i])} ${g.s[i]}`).join(" · ")}</span><small>${g.w >= 0 ? "21!" : g.p[g.i] !== id ? `${esc(g.n[g.i])} shoots` : g.ph ? "Put it back in: 1" : "From the line: 2"}</small>`
        : `<span class="ok">You ${g.s[0]} : ${g.s[1]} ${esc(FOLK[g.who].name)}</span><small>${g.w >= 0 ? "Game" : g.b ? "Get the ball" : g.c ? "First to 7" : "Out past the line"}</small>`;
    if (CH.dataset.h !== h) { CH.dataset.h = h; CH.innerHTML = h; }
}
const esc = t => String(t).replace(/[&<>"]/g, "");
export function setGame(g) { G.g = g; if (g && g.w >= 0) { G.overT = ctx.time + 5; if (g.k === 21 && G.T) K.drawMark(G.T, G.best = mark()); } chip(); }
function endGame(why) { const g = G.g; if (!g) return; if (g.w < 0) emit("ball:game", { k: g.k, op: "left", why }); G.g = null; if (G.mode === "held" && G.by === "npc") { const l = npcL(); loose(l.x, 0.8, l.z); } if (G.npc) { pose(G.npc.p, null); G.npc.sh = null; G.npc.hopT = 0; } touchGame(); }

// ── which hoop ──
export function look(site, P) {
    const id = site ? site.id : "";
    if (G.site && G.site.id === id) { Object.assign(G.site, { x: site.x, z: site.z, rot: site.rot, d: site.d }); G.T.g.position.set(site.x, site.floor, site.z); return; }
    if (G.site) {
        if (site && holding()) return;
        if (G.sh) return; if (holding()) letGo(); if (G.g) endGame("off"); chip();
        KEEP.set(G.site.id, { x: G.T.ball.position.x, z: G.T.ball.position.z }); if (KEEP.size > 24) KEEP.delete(KEEP.keys().next().value);
        if (G.npc) { G.npc.p.obj.removeFromParent(); G.npc = null; } K.undress(G.T); K.hideMeter(); G.T = null; G.site = null; W.clear();
    }
    if (!site) return;
    G.site = Object.assign({}, site); G.T = K.dress(G.site); K.meter(); const k = KEEP.get(id) || { x: site.rest[0], z: site.rest[1] };
    Object.assign(G, { mode: "rest", x: k.x, z: k.z, by: "", fl: null, g: null, q: 0, gq: 0, author: "", gAuthor: "", streak: 0, best: null, out: 0 }); K.setBall(G.T, G.x, R.BALL.r, G.z, 0); G.best = mark(); if (G.best) K.drawMark(G.T, G.best);
}
/** Her car stands in the driveway, right under the hoop: the ball bounces off it. */
function carHere() { const c = ctx.foot && ctx.foot.parkedCar, s = G.site; if (!c || !Number.isFinite(c.x)) { s.car = null; return; } const l = local(c.x, c.z, Q_); if (hypot(l.x, l.z) > 14) { s.car = null; return; } const h = c.h - s.rot; s.car = Object.assign(s.car || {}, { x: l.x, z: l.z, c: cos(h), s: sin(h), w: 0.92, l: 2.1, h: 1.38 }); }
let carT = 0;
export function tick(dt) {
    if (!G.site || !G.T) return; dt = min(0.1, dt); if ((carT -= dt) <= 0) { carT = 0.5; carHere(); }
    const s = G.site, off = horse() && !G.sh, walking = ctx.state === "footRun" && ctx.foot.active && ctx.foot.pos;
    K.tickNet(G.T, dt); K.tickMeter(dt); W.tick(dt);
    if (off || holy()) { K.setBall(G.T, 0, -5, 0, 0, false); if (holding()) G.mode = "rest"; if (G.g) endGame("horse"); return; }
    if (!walking) { if (holding()) { G.mode = "rest"; G.by = ""; } if (G.g && G.g.w < 0) endGame("off"); }
    else {
        const L = her(), l = me(), ph = ctx.foot.phase;
        if (holding() && !G.sh) {
            if (ph !== "walk") letGo();
            else if (!inside(l, 1.6)) letGo();
            else { const v = ctx.foot.vel, sp = hypot(v.x, v.z); dribble(L, dt, sp); G.played = ctx.time; if (G.g && G.g.k === 1 && G.g.w < 0 && !G.g.c && hypot(l.x, l.z) > s.arc) { G.g.c = 1; touchGame(); } }
        } else if (!G.sh && ph === "walk" && G.mode !== "held") {
            pose(L, null);
            // (her own rebound: she's been playing, it comes within reach, she has it — no ✋ for every bounce)
            const b = G.T.ball.position, fl = G.fl, free = !fl || fl.landed || fl.touched || fl.made; if (free && ctx.time - G.played < 25 && ctx.time > G.dodge + 0.4 && b.y < (ctx.foot.airborne ? 2.7 : 2.0) && hypot(b.x - l.x, b.z - l.z) < 0.85 && mayTake(ME())) { if (G.g && G.g.k === 1) G.g.only = null; take(ME()); }
        }
        // walked away from the game
        if (G.g && G.g.w < 0) { G.out = inside(l, 5) ? 0 : G.out + dt; if (G.out > 2.5) { if (G.g.k === 21 && G.g.p.includes(ME())) { const g = G.g; R.leave21(g, ME()); if (!g.p.length) endGame("walked"); else touchGame(); } else if (G.g.k === 1 && G.g.h === ME()) { if (G.npc) say(G.npc.p.obj, pick(G.npc.f.left), 2.6); endGame("walked"); } G.out = 0; } }
    }
    if (G.g && G.g.w >= 0) { if (!G.overT || G.overT < ctx.time - 1) G.overT = ctx.time + 5; if (ctx.time > G.overT) { G.g = null; G.overT = 0; chip(); } }
    if (G.mode === "air" && G.fl) {
        const f = G.fl; R.fly(f, dt, s); for (const e of f.ev) { if (e === "in") landed(f); else cue(e); } f.ev.length = 0; if (f.landed) landed(f);
        K.setBall(G.T, f.x, f.y - s.floor * 0, f.z, dt); if (f.still) { G.mode = "rest"; G.x = f.x; G.z = f.z; G.fl = null; }
    } else if (G.mode === "held" && G.by !== ME() && G.by !== "npc") W.drawHeld(dt);
    if (s.who) npcTick(dt);
    if (G.g) chip();
}
/** For strangers' screens: the ball in her hands (0), hers in the air (1) → [{ x, z, h }]. */
const MINE = [{ x: 0, z: 0, h: 0 }], NONE = [];
export function mine(k) { if (!G.site || !G.T || G.author !== ME() || (k ? G.mode !== "air" || G.T.ball.position.y < 1.2 : !holding())) return NONE; const b = G.T.ball.position; world(b.x, b.z, MINE[0]); return MINE; }
