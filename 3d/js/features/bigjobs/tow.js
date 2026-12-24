// features/bigjobs/tow.js — 🎹 THE PIANO ON A TRAILER behind whatever she drives. It turns the way a trailer turns, swings when she swings, and at
// every bump the piano plays the next note of its song. What the road takes out of the tuning stays out of it.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { Bag } from "../works/parts.js";
import { disposeObj } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { PIANO as D } from "./data.js";
import { S, live, holy, pick, saveSoon, askOf, text, note as log, oops } from "./state.js";
import { note, crash, verse } from "./music.js";
import { knock } from "./rules.js";

export const RINGS = [[-1.0, 1.0], [1.0, 1.0], [-1.0, -1.15], [1.0, -1.15]];          // where a strap goes, in the trailer's own metres
const LEN = 3.6, HITCH = 2.35;                                                          // axle → hitch · the middle of the car → hitch
export const T = { g: null, straps: [], piano: null, x: 0, z: 0, h: 0, swing: 0, i: 0, beat: 0, sayT: 0, hitT: -9, roll: 0, y: 0, vy: 0, top: 0, home: null, dust: 0 };
export const job = () => (S.job && S.job.id === "piano" ? S.job : null);

/** The piano itself: an upright, walnut, with somebody's lace on top. Origin on the floor, its front to +z, 1.5 m wide. */
export function pianoBag(b, o = {}) {
    const W = "#7A4A2B", D2 = "#5B3520", K = "#FFF8E7"; b.box(1.5, 1.22, 0.42, W, 0, 0.7, -0.12); b.box(1.56, 0.06, 0.5, D2, 0, 1.33, -0.1); b.box(1.5, 0.1, 0.66, D2, 0, 0.68, 0.14); b.box(1.36, 0.035, 0.2, K, 0, 0.745, 0.34);
    for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) b.box(0.05, 0.03, 0.12, "#1B1512", -0.62 + i * 0.104, 0.77, 0.3);
    for (const s of [-1, 1]) { b.box(0.09, 0.68, 0.12, D2, s * 0.69, 0.34, 0.36); b.box(0.12, 0.1, 0.66, D2, s * 0.69, 0.05, 0.06); b.cyl(0.05, 0.05, 0.05, "#2B2B2B", s * 0.69, 0.02, 0.34, { rz: Math.PI / 2 }); }
    b.box(1.2, 0.4, 0.02, "#8C5833", 0, 1.03, 0.1); b.box(0.02, 0.36, 0.022, D2, 0, 1.03, 0.11); for (const s of [-1, 1]) { b.cyl(0.02, 0.02, 0.12, "#C9A227", s * 0.52, 1.08, 0.16, { rx: 1.2 }); b.cyl(0.012, 0.012, 0.1, "#FFF3C4", s * 0.52, 1.17, 0.19); }
    if (!o.plain) { b.box(0.6, 0.012, 0.5, "#FFFDF5", -0.15, 1.366, -0.1); b.box(0.5, 0.18, 0.012, "#FFFDF5", -0.15, 1.27, 0.155); b.ball(0.055, "#D81B60", 0.44, 1.43, -0.12); b.cyl(0.035, 0.05, 0.08, "#90CAF9", 0.44, 1.38, -0.12); }
    for (const x of [-0.1, 0.05]) b.box(0.05, 0.02, 0.1, "#C9A227", x, 0.13, 0.12);
}
function build() {
    const g = new THREE.Group(); g.name = "PianoTrailer"; const b = new Bag();
    b.box(2.1, 0.12, 3.1, "#A67C52", 0, 0.56, 0); for (let i = -4; i <= 4; i++) b.box(2.1, 0.125, 0.03, "#7E5A38", 0, 0.562, i * 0.34); for (const s of [-1, 1]) { b.box(0.08, 0.16, 3.16, "#C62828", s * 1.05, 0.54, 0); b.box(0.36, 0.08, 0.86, "#C62828", s * 1.14, 0.78, 0); b.cyl(0.33, 0.33, 0.2, "#20242A", s * 1.16, 0.34, 0, { rz: Math.PI / 2 }, 18); b.cyl(0.16, 0.16, 0.22, "#CFD8DC", s * 1.16, 0.34, 0, { rz: Math.PI / 2, m: "shiny" }, 12); b.box(0.2, 0.1, 0.04, "#FF5252", s * 0.85, 0.56, -1.58, { m: "glow" }); b.beam([s * 0.7, 0.5, 1.5], [0, 0.48, LEN - 0.1], 0.09, "#C62828"); }
    b.cyl(0.05, 0.05, 0.5, "#90A4AE", 0, 0.28, 2.6); g.add(b.build("Trailer", { shadow: true }));
    const p = new Bag(); pianoBag(p); const po = T.piano = p.build("RoadPiano", { shadow: true }); po.position.set(0, 0.62, -0.1); po.scale.setScalar(0.88); g.add(po);
    T.straps = RINGS.map(([x, z], i) => { const s = new Bag(), back = z < 0; s.beam([x, 0.62, z], [x * 0.4, 1.81, back ? -0.35 : 0.1], 0.055, i % 2 ? "#FDD835" : "#FF9800", 0.02); s.beam([x * 0.4, 1.815, back ? -0.35 : 0.1], [-x * 0.1, 1.82, -0.12], 0.055, i % 2 ? "#FDD835" : "#FF9800", 0.02); const o = s.build("Strap", { shadow: false }); g.add(o); return o; });
    T.g = g; ctx.scene.add(g); look();
}
export function look() { const j = job(); T.straps.forEach((o, i) => { o.visible = !!(j && j.tied && j.tied[i]); }); }
export const straps = () => { const j = job(); return j && j.tied ? j.tied.filter(Boolean).length : 0; };
export function drop() { if (!T.g) return; disposeObj(T.g); T.g.removeFromParent(); T.g = null; T.piano = null; T.straps = []; }
/** Stand it somewhere (the kerb in Lakewood, before it's hers to pull). */
export function put(x, z, h) { T.x = x; T.z = z; T.h = h; T.swing = 0; if (!T.g) build(); set(); }
const set = () => { const g = T.g; g.position.set(T.x, T.y, T.z); g.rotation.set(T.nose || 0, T.h, T.roll, "YXZ"); };
/** Trailer metres → the world. */
export const world = (x, z) => ({ x: T.x + x * Math.cos(T.h) + z * Math.sin(T.h), z: T.z - x * Math.sin(T.h) + z * Math.cos(T.h) });
/** The road took something. */
export function hurt(impact, why) {
    const j = job(); if (!j || j.step !== "tow") return; const k = knock(impact, straps()); j.tune = Math.max(0.12, j.tune - k); T.dust = 1; crash(j.tune, Math.min(0.14, 0.05 + impact / 160)); T.beat = 0.8; saveSoon(); log("knock", { why, k: Math.round(k * 1000) / 1000, tune: Math.round(j.tune * 100) / 100 });
    if (impact > 9 && straps() > 0 && Math.random() < 0.4) { const i = j.tied.lastIndexOf(true); j.tied[i] = false; look(); tone(900, 0.2, "sawtooth", 0.05, 180); road(pick(D.pop)); } else if (impact > 4) road(pick(D.knock));
}
/** The car ran into something. (Leaning on a bumper in a jam is not a crash, and one crash is one crash.) */
export function bump(e) { const v = e.impact == null ? 3 : e.impact; if (v < 2.2 || Math.abs(ctx.time - T.hitT) < 1.4) return; T.hitT = ctx.time; hurt(v, e.kind || "crash"); }
const road = t => { if (ctx.time < T.sayT) return; T.sayT = ctx.time + 7; try { if (ctx.banter && ctx.banter.say) ctx.banter.say(t); else if (ctx.banter && ctx.banter.bubble) ctx.banter.bubble(t, ctx.car.obj, { dur: 3, y: 2.2 }); } catch (e) { /* quiet */ } };

/** The way there: it's a long road with an empty back seat. What she says and what comes in, by how far she has driven. */
function out(j, dt) {
    if (ctx.paused || ctx.view || ctx.state !== "playing" || !ctx.car || (ctx.foot && ctx.foot.active)) return; j.m = (j.m || 0) + Math.abs(ctx.car.vF || 0) * dt;
    const q = D.out[j.o | 0]; if (!q || j.m < q[0]) return; j.o = (j.o | 0) + 1; saveSoon(); if (q[1] === "yossel") text(D.yossel.name, "🧢", D.yosselText, "#F9A825"); else road(q[1]);
}
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
/** Off a ramp, or up on the Luftmensch's own air: what hangs on her hook goes up too (it stood on the road six metres under her), and it comes down when it comes down. */
function air(dt, drives) {
    const J = drives && ctx.play && ctx.play.jump, up = J && J.y > 0.05 ? J.y : 0, was = T.y; if (!up && T.y <= 0) { T.nose = 0; T.top = 0; return; }
    if (up > T.y) { T.y += (up - T.y) * Math.min(1, dt * 6); T.vy = 0; } else { T.vy += 13 * dt; T.y = Math.max(up, T.y - T.vy * dt); if (T.y === up) T.vy = Math.min(T.vy, 2); }
    T.nose = Math.max(-0.7, Math.min(0.7, -(up - T.y) / LEN)); if (T.y > T.top) { if (T.top < 1.5 && T.y >= 1.5) road(pick(D.fly)); T.top = T.y; }
    if (T.y <= 0.02 && was > 0.02 && T.top > 0.5) { const n = Math.min(9, 1.6 + T.top * 0.8), hi = T.top, felt = Math.abs(ctx.time - T.hitT) < 1.4; T.y = 0; T.nose = 0; T.top = 0; T.vy = 0; T.sayT = Math.min(T.sayT, ctx.time); log("down", { top: +hi.toFixed(1) }); if (hi > 1.5) road(pick(D.landed)); if (!felt) { T.hitT = ctx.time; hurt(n, "landing"); } }          // (one landing is one knock: the car's own crash has counted)
}
let ph = 0;
function tick(dt) {
    const j = job(); if (live() && !holy() && j && j.step === "go") out(j, dt);
    if (!live() || holy() || !j || !/^(tow)$/.test(j.step)) { if (T.g && !(j && /^(load|hitch)$/.test(j.step))) drop(); return; }
    if (ctx.view || !ctx.car) return; if (!T.g) { build(); T.x = 1e9; }
    const pk = ctx.foot && ctx.foot.active ? ctx.foot.parkedCar : null, drives = !(ctx.foot && ctx.foot.active);
    if (!drives && !pk) { T.g.visible = T.x < 1e8; return; } T.g.visible = true;
    const cx = drives ? ctx.car.pos.x : pk.x, cz = drives ? ctx.car.pos.z : pk.z, ch = drives ? ctx.car.h : pk.h, hx = cx - Math.sin(ch) * HITCH, hz = cz - Math.cos(ch) * HITCH;
    let dx = hx - T.x, dz = hz - T.z, d = Math.hypot(dx, dz); if (d > LEN + 6 || d < 0.4) { T.x = hx - Math.sin(ch) * LEN; T.z = hz - Math.cos(ch) * LEN; T.h = ch; ph = ch; T.swing = 0; set(); return; }          // (somewhere else altogether: it's behind her)
    T.h = Math.atan2(dx, dz); T.x = hx - dx / d * LEN; T.z = hz - dz / d * LEN;
    // (never folded onto the car's trunk)
    const fold = wrap(T.h - ch); if (Math.abs(fold) > 1.25) { T.h = ch + Math.sign(fold) * 1.25; T.x = hx - Math.sin(T.h) * LEN; T.z = hz - Math.cos(T.h) * LEN; }
    const v = drives ? Math.abs(ctx.car.vF || 0) : 0, turn = wrap(ch - ph) / Math.max(dt, 1e-3); ph = ch; const g = v * Math.min(3, Math.abs(turn));
    air(dt, drives);
    T.swing += (Math.sign(turn) * Math.min(1, g / 14) - T.swing) * Math.min(1, dt * 4); T.beat = Math.max(0, T.beat - dt * 1.6); T.roll = T.swing * 0.09 + Math.sin(ctx.time * 31) * 0.05 * T.beat; set(); T.piano.position.y = 0.62 + Math.abs(Math.sin(ctx.time * 24)) * 0.07 * T.beat; T.piano.rotation.z = T.swing * (straps() < 2 ? 0.16 : 0.05); T.piano.position.x = T.swing * (4 - straps()) * 0.05;
    if (ctx.paused || !drives || ctx.state !== "playing") return;
    // (thrown round a corner: the strings hear it)
    T.g_ = g > 11.5 ? (T.g_ || 0) + dt : Math.max(0, (T.g_ || 0) - dt * 2); if (T.g_ > 0.45) { T.g_ = -0.8; hurt(1.7 + Math.max(0, g - 11) * 0.25, "swing"); }
    // (the road's own little bumps: the song, a note at a time)
    if (v > 6) { T.next = (T.next || 0) - dt * Math.min(1.7, v / 17); if (T.next <= 0) { T.next = [0.62, 0.62, 0.62, 0.62, 1.3, 0.62, 0.62][T.i % 7]; T.i++; const c = j.n = (j.n | 0) + 1, n = verse(c - 1); if (n) { note(n.i, j.tune, 0.05 + 0.02 * (c % 3 === 1), 0.7, n.up); T.beat = Math.max(T.beat, 0.28); }
        if (c % D.every === 12) { const list = D.road.map((_, i) => i).filter(i => !((j.said | 0) >> i & 1)); if (list.length) { const i = pick(list); j.said = (j.said | 0) | 1 << i; road(D.road[i]); } } if (c >= D.at && !j.wrote) { j.wrote = 1; saveSoon(); const w = askOf("piano", j.ed); text(w.name, w.emoji, D.waiting, w.color); } } }
}
export function wire() {
    hook("prerender", dt => { try { tick(Math.min(0.05, dt || 0.016)); } catch (e) { oops("tow", e); } });
    on("crash", e => { if (e && ctx.state === "playing") bump(e); });
    on("stat", e => { if (e && e.id === "potholes") hurt(3.5, "pothole"); });
}
