// features/bigjobs/stairs.js — 🎹 FOUR FLIGHTS TO THE FIFTH FLOOR, in a house cut open so all of it can be seen. She pushes, Shia from 1B pulls. Each
// push on the beat is one step up and the next note of the piano's song; off the beat it hits something, and too much of that and it comes back down.
// On every landing it has to be turned, and a neighbor has something to say about it. The last flight can go out of the window instead.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { wear } from "../broadway/onstage.js";
import { Bag, board, words } from "../works/parts.js";
import { STAIRS as D, PIANO, JOBS } from "./data.js";
import { S, saveSoon, askOf, finish, pick, F, note as log, oops, roll } from "./state.js";
import { RT, Beat, ringOf, stub, Lens, up as tall } from "./room.js";
import { pianoBag } from "./tow.js";
import { note, crash, play } from "./music.js";
import * as R from "./rules.js";

const FH = 3.2, SX = 2.5, LW = 1.75, Z = 0, N = D.steps, FLIGHTS = 4, SLOPE = Math.atan2(FH, SX * 2), WX = SX + LW;
stub(models, "bj_stairs", [-3.4, 0.4, 0], [-3.2, 0, Math.PI / 2]);
const side = f => (f % 2 ? -1 : 1);                                    // flight f climbs toward side(f)
export const ST = { rt: null, auto: null, force: {} };                  // tests: auto = how well somebody plays it (0 … 1); force.{doors, hoist}
const jobNow = () => (S.job && S.job.id === "piano" ? S.job : null);
const own = (rt, o) => { o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); return o; };

// ── the house ──
const WALLS = ["#D9C2A0", "#BFD2C4", "#E6C4B2", "#BCD0E0", "#EFDDAE"], DOORS = ["#6D4C41", "#7E57C2", "#5D4037", "#00897B", "#AD1457"];
function house(rt) {
    const b = new Bag(), BR = "#9C4A36", BR2 = "#7E3A2A", W2 = WX + 0.02, top = FH * 5;
    b.box(26, 0.3, 9, "#8C939B", 0, -0.18, 1.2); b.box(26, 0.02, 1.4, "#AEB5BC", 0, -0.01, 1.8);
    for (let f = 0; f < 5; f++) {
        const y = f * FH; b.box(W2 * 2, FH, 0.12, WALLS[f], 0, y + FH / 2, -2.36); b.box(W2 * 2, 0.95, 0.04, "#8A6A4E", 0, y + 0.475, -2.28); b.box(W2 * 2, 0.06, 0.07, "#6B4F39", 0, y + 0.98, -2.27);
        if (f) { b.box(W2 * 2, 0.16, 1.5, "#A98660", 0, y - 0.08, -1.55); b.box(W2 * 2, 0.17, 0.05, "#7B5B3E", 0, y - 0.085, -0.8); }
        // the landings where the flights meet
        for (const s of [-1, 1]) { const has = f === 0 ? s < 0 : f === 4 ? true : s === side(f - 1) || s === -side(f); if (!has) continue; const x = s * (SX + LW / 2); if (f) { b.box(LW, 0.16, 1.62, "#B08D66", x, y - 0.08, Z); b.box(LW, 0.17, 0.05, "#7B5B3E", x, y - 0.085, 0.81); } b.box(LW * 0.7, 0.012, 0.9, ["#8E2430", "#33691E", "#1A3A6B", "#6A1B4D", "#8E2430"][f], x, y + 0.008, -0.1); }
        // the apartment door, its bell and its mat; a lamp; a picture nobody chose
        const dx = (f === 0 ? -1 : side(f - 1)) * (SX - 0.25); b.box(1.16, 2.24, 0.06, "#EFE6D8", dx, y + 1.12, -2.28); if (f === 0 || f === 4) { b.box(0.94, 2.08, 0.05, DOORS[f], dx, y + 1.06, -2.23); for (const yy of [0.55, 1.5]) b.box(0.58, 0.68, 0.02, "#E9DCC9", dx, y + yy, -2.2); b.ball(0.045, "#FFD54F", dx + 0.36, y + 1.02, -2.17, { m: "shiny" }); } b.ball(0.03, "#FFD54F", dx + 0.72, y + 1.2, -2.25, { m: "glow" }); b.box(0.9, 0.02, 0.4, "#5D4037", dx, y + 0.012, -1.95);
        b.cyl(0.02, 0.02, 0.4, "#6B4F39", 0, y + FH - 0.4, -1.5); b.cone(0.24, 0.2, "#F3E3C0", 0, y + FH - 0.62, -1.5); b.ball(0.09, "#FFF2C9", 0, y + FH - 0.74, -1.5, { m: "glow" });
        const px = -dx * 0.5; b.box(0.72, 0.56, 0.05, "#C9A227", px, y + 1.75, -2.27); b.box(0.6, 0.44, 0.055, ["#90CAF9", "#A5D6A7", "#FFCC80", "#CE93D8", "#FFF59D"][f], px, y + 1.75, -2.265); b.ball(0.1, ["#5D4037", "#D84315", "#4E342E", "#1B5E20", "#C62828"][f], px, y + 1.72, -2.24, { sz: 0.15, sx: 1.4 });
    }
    // the flights: treads, a stringer under them, a banister on the wall's side
    for (let f = 0; f < FLIGHTS; f++) {
        const s = side(f), y = f * FH, tx = SX * 2 / N, ty = FH / N; for (let i = 0; i < N; i++) { const x = s * (-SX + (i + 0.5) * tx); b.box(tx + 0.02, ty, 1.36, i % 2 ? "#B7936B" : "#AA865E", x, y + (i + 0.5) * ty, Z); b.box(tx * 0.98, 0.012, 0.7, ["#8E2430", "#33691E", "#1A3A6B", "#6A1B4D"][f], x, y + (i + 1) * ty + 0.004, Z); }
        b.beam([s * -SX, y - 0.02, 0.7], [s * SX, y + FH - 0.02, 0.7], 0.2, "#7B5B3E", 0.05); b.beam([s * -SX, y + 0.95, -0.72], [s * SX, y + FH + 0.95, -0.72], 0.07, "#5D3A24"); for (let i = 0; i <= 6; i++) { const u = i / 6, x = s * (-SX + u * SX * 2); b.box(0.035, 0.95, 0.035, "#EFE6D8", x, y + u * FH + 0.47, -0.72); }
    }
    // the cut: brick at both ends, a roof, the front stoop
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const y = i * 0.4; if (s > 0 && y > FH * 3 + 0.3 && y < FH * 5 - 0.7) continue; if (s < 0 && y < 2.4) continue; b.box(0.34, 0.37, 3.4, i % 2 ? BR : BR2, s * (WX + 0.19), y + 0.2, -0.75); }
    b.box(W2 * 2 + 1.0, 0.3, 3.7, "#5B5F66", 0, top + 0.12, -0.75); b.box(W2 * 2 + 1.1, 0.24, 0.2, BR2, 0, top + 0.38, 1.0); b.box(0.5, 1.0, 0.5, BR, -2.6, top + 0.75, -1.2); b.box(0.62, 0.1, 0.62, "#5B5F66", -2.6, top + 1.27, -1.2);
    // the hook over the big window on the right, and the wall across the alley
    b.beam([WX - 0.4, top - 0.2, 0], [WX + 2.5, top - 0.2, 0], 0.16, "#37474F"); b.torus(0.1, 0.03, "#90A4AE", WX + 2.2, top - 0.38, 0, { m: "shiny" }); for (const s of [-1, 1]) b.box(0.1, 0.14, 2.2, "#EFE6D8", WX + 0.2, FH * 4 + (s > 0 ? 2.3 : 0.02), -0.3);
    for (let i = 0; i < 46; i++) b.box(4.5, 0.37, 0.3, i % 2 ? "#8D7A6B" : "#7F6D5F", WX + 8.2, i * 0.4 + 0.2, -1.0); for (let f = 0; f < 5; f++) for (const x of [WX + 6.8, WX + 9]) { b.box(1.0, 1.4, 0.06, "#EFE6D8", x, f * FH + 1.7, -0.82); b.box(0.84, 1.24, 0.07, (f * 3 + x | 0) % 3 ? "#FFE7A8" : "#3C4A5C", x, f * FH + 1.7, -0.81, { m: (f * 3 + x | 0) % 3 ? "glow" : "solid" }); }
    const o = own(rt, b.build("StairHouse", { shadow: false })); o.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); rt.add(o);
    // an evening behind it, over the roofs
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d"), G = g.createLinearGradient(0, 0, 0, 512); G.addColorStop(0, "#3E4F86"); G.addColorStop(0.45, "#B57A8E"); G.addColorStop(0.75, "#F4B27A"); G.addColorStop(1, "#F9D79A"); g.fillStyle = G; g.fillRect(0, 0, 512, 512); let a = 5; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 24; i++) { const x = i * 22, h = 60 + r() * 90; g.fillStyle = `rgba(${50 + i % 3 * 10},${44 + i % 3 * 8},${74},.92)`; g.fillRect(x, 512 - h, 24, h); g.fillStyle = "#FFE29A"; for (let k = 0; k < 5; k++) if (r() > 0.45) g.fillRect(x + 5 + (k % 2) * 9, 512 - h + 10 + k * 15, 4, 6); if (i % 5 === 1) { g.fillStyle = "#4A3A4E"; g.fillRect(x + 6, 512 - h - 18, 12, 14); } }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const sky = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(70, 46)), rt.own(new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }))); sky.position.set(0, 15, -13); rt.add(sky);
}
/** One apartment door on hinges, and who lives behind it. */
function neighbor(rt, B, i) {
    const n = D.doors[i], f = i + 1, x = side(f - 1) * (SX - 0.25), y = f * FH, k = new Bag(); k.box(0.94, 2.08, 0.06, DOORS[f], 0.47, 1.04, 0); for (const yy of [0.55, 1.5]) k.box(0.62, 0.72, 0.02, "#FFFFFF", 0.47, yy, 0.035, {}); for (const yy of [0.55, 1.5]) k.box(0.56, 0.66, 0.025, DOORS[f], 0.47, yy, 0.037); k.ball(0.045, "#FFD54F", 0.84, 1.02, 0.06, { m: "shiny" }); const o = own(rt, k.build("Door" + i, { shadow: false })); o.position.set(x - 0.47, y, -2.24); rt.add(o);
    const q = rt.person("bjN" + i, n.key, { x: x, z: -2.05, ry: 0 }, { name: n.who.split(",")[0], colors: n.colors, collide: false, faceLulu: false, y }); q.stunt = true; q.p.obj.visible = false; q.y = y; B.nb[i] = { q, door: o, open: 0, want: 0, x };
}

function build(rt) {
    const j = jobNow(); rt.bounds = { x0: -50, x1: 50, z0: -50, z1: 50 }; rt.lock = true; const B = rt.data.bj = { nb: [], f: j ? j.floor | 0 : 0, step: 0, x: 0, y: 0, tilt: 0, ry: 0, hop: 0, wob: 0, hang: null, dark: 0, i: 0, phase: "in", err: null, quiet: 0, dir: 1 }; RT.rt = ST.rt = rt;
    house(rt); const k = new Bag(); pianoBag(k); const g = B.g = new THREE.Group(), o = own(rt, k.build("StairPiano", { shadow: true })); o.position.y = 0; g.add(o); g.name = "BjPiano"; B.body = o; rt.add(g);
    for (let i = 0; i < 3; i++) neighbor(rt, B, i); const M = D.movers.getzel, z = B.getzel = rt.person("getzel", "npcMan", { x: -1, z: 0, ry: 0 }, { name: M.name, colors: M.colors, collide: false, faceLulu: false }); z.stunt = true; try { rt.own({ dispose: wear(z.p, M.wear) }); } catch (e) { /* plain */ }
    const w = askOf("piano", j ? j.ed : 0), m = B.boss = rt.person("boss", w.key, { x: 3.5, z: -0.9, ry: -0.9 }, { name: w.name, colors: w.colors, collide: false, faceLulu: false, y: FH * 4 }); m.stunt = true; m.who = w; try { rt.own({ dispose: wear(m.p, w.wear) }); } catch (e) { /* plain */ }
    B.ring = ringOf(rt, 1.15); rt.add(B.ring.g); B.ring.g.visible = false; const rope = B.rope = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.022, 0.022, 1, 6)), rt.own(new THREE.MeshStandardMaterial({ color: "#C8A46A" }))); rope.visible = false; rt.add(rope);
    rt.pointLight("main", "#FFE2B4", 26, 15, 1.3); B.lamp = rt.lightsList[rt.lightsList.length - 1]; rt.pointLight("up", "#FFD9A0", 9, 9, 1.4, true).position.set(0, FH * 4 + 2.2, 1.6);
    B.lens = new Lens(rt); B.lens.hold(); stand(B, B.f, -0.95); pose(rt, B, 0.016, true); frame(rt, B, true);
    if (!j) { rt.timers.push({ once: true, t: 0.2, gate: false, fn: () => rt.leave() }); return; }
    rt.timers.push({ once: true, t: F.fast ? 0.05 : 0.7, gate: false, fn: () => { if (!rt.disposed) go(rt, B).catch(e => { B.err = String((e && e.stack) || e); oops("stairs", e); if (!rt.disposed) rt.leave(); }); } });
}
/** The piano on flight f, `s` = −1 (the landing below) … 0 … N steps … N + 1 (the landing above), as steps. */
function stand(B, f, s) { B.f = f; B.step = s; const d = B.dir = side(Math.min(f, FLIGHTS - 1)), tx = SX * 2 / N, u = s < 0 ? -SX + s * 0.92 : s > N ? SX + (s - N) * 0.92 : -SX + s * tx; B.tx = d * u; B.ty = f * FH + Math.max(0, Math.min(N, s)) / N * FH; B.tt = s >= 0.4 && s <= N - 0.4 ? SLOPE * d : 0; }
const yAt = (f, d, x) => { const u = d * x; return f * FH + Math.max(0, Math.min(1, (u + SX) / (SX * 2))) * FH; };
function pose(rt, B, dt, snap = false) {
    const k = snap ? 1 : 1 - Math.exp(-dt * 9), o = B.g, L = rt.lulu.obj, z = B.getzel; if (B.hang) hang(rt, B, dt); else { B.x += (B.tx - B.x) * k; B.y += (B.ty - B.y) * k; B.tilt += (B.tt - B.tilt) * k; }
    B.hop = Math.max(0, B.hop - dt * 3.4); B.wob += (0 - B.wob) * Math.min(1, dt * 2.2); const h = Math.sin(B.hop * Math.PI) * 0.12;
    o.position.set(B.x, B.y + 0.03 + h, B.hang ? 0.1 : Z + 0.12); o.rotation.set(0, B.ry, B.tilt + Math.sin(rt.t * 17) * 0.07 * B.wob);
    if (B.top) return top_(rt, B, dt); const d = B.dir, reach = 1.18 + (B.tt ? 0.06 : 0), lx = B.x - d * reach, gx = B.x + d * (reach + 0.02), push = { stop: true, walk: B.hop > 0.2 ? 1.4 : 0 };
    if (B.hang) { L.position.set(WX - 1.0, B.hang.y0, 0.15); L.rotation.y = Math.PI / 2; rt.luluPose = { stop: true }; z.p.obj.position.set(WX - 1.75, B.hang.y0, -0.1); z.p.obj.rotation.y = Math.PI / 2; z.p.update(dt, { stop: true }); return; }
    const fl = Math.min(B.f, FLIGHTS - 1); L.position.set(lx, yAt(fl, d, lx), Z + 0.1); L.rotation.y = d * Math.PI / 2; rt.luluPose = push; z.p.obj.position.set(gx, yAt(fl, d, gx), Z + 0.02); z.p.obj.rotation.y = -d * Math.PI / 2; z.p.update(dt, { stop: true, walk: B.hop > 0.2 ? 1.2 : 0 });
}
/** At the top: everybody stands and listens. */
function top_(rt, B, dt) { const L = rt.lulu.obj; L.position.set(-0.1, FH * 4, 0.1); L.rotation.y = 0.9; rt.luluPose = {}; const z = B.getzel; z.p.obj.position.set(-1.5, FH * 4, -0.7); z.p.obj.rotation.y = 0.9; z.p.update(dt, { sit: false }); }
function hang(rt, B, dt) {
    const H = B.hang; H.t += dt; H.gust = (H.gust || 0) + (0 - (H.gust || 0)) * dt * 0.5; const amp = 0.55 + 0.3 * Math.sin(H.t * 0.43) + H.gust, a = Math.sin(H.t * H.w) * amp * 0.42; H.a = a; const x = WX + 2.2 + Math.sin(a) * 2.4; if (!H.out) { B.x += (WX + 2.2 - B.x) * Math.min(1, dt * 1.6); if (Math.abs(B.x - WX - 2.2) < 0.08) H.out = true; } else if (H.inn) B.x += (1.9 - B.x) * Math.min(1, dt * 2.4); else B.x = x;
    B.y += (H.y - B.y) * Math.min(1, dt * 5); B.tilt = H.out && !H.inn ? a * 0.8 : B.tilt * (1 - Math.min(1, dt * 4)); const ty = FH * 5 - 0.4, r = B.rope; r.visible = !H.inn; const px = WX + 2.2, py = B.y + 1.5, dx = px - B.x, dy = ty - py, l = Math.hypot(dx, dy); r.scale.y = l; r.position.set((px + B.x) / 2, (ty + py) / 2, 0.1); r.rotation.z = -Math.atan2(dx, dy);
}
function frame(rt, B, cut = false) {
    const T = tall(); if (B.top === 2) { B.lens.rate = 1.1; B.lens.set(T ? [0.4, FH * 2.5, 21.5] : [0, FH * 3.1, 15.5], [0.3, FH * (T ? 2.45 : 3.1), -1], T ? 52 : 40, cut); return; }
    if (B.top) { B.lens.rate = 2.4; B.lens.set(T ? [1.7, FH * 4 + 1.9, 12.2] : [1.0, FH * 4 + 1.55, 6.6], [T ? 1.7 : 1.0, FH * 4 + (T ? 0.9 : 1.25), -0.6], T ? 50 : 42, cut); return; }
    if (B.talk) { const x = B.talk.x, y = B.talk.y, d = Math.sign(x); B.lens.rate = 3.2; B.lens.set(T ? [x - d * 2.7, y + 1.75, 4.6] : [x - d * 2.9, y + 1.7, 4.2], [x + d * (T ? 0.1 : 0.35), y + (T ? 0.85 : 1.0), -1.4], T ? 50 : 38, cut); return; }        // (from the inner side: past Lulu's shoulder, not through her)
    if (B.hang) { B.lens.rate = 2.6; B.lens.set(T ? [WX + 1.2, B.y + 1.9, 16.5] : [WX + 0.4, B.y + 1.2, 9.4], [WX + (T ? 1.2 : 0.5), B.y + (T ? 0.7 : 1.0), 0], T ? 52 : 42, cut); return; }
    B.lens.rate = 2.6; B.lens.set(T ? [B.x * 0.84, B.y + 2.2, 12.8] : [B.x * 0.45, B.y + 1.9, 9.6], [B.x * (T ? 0.84 : 0.62), B.y + (T ? 1.5 : 1.15), 0], T ? 50 : 42, cut);
}
function tick(rt, dt) {
    const B = rt.data.bj; if (!B) return; pose(rt, B, dt); frame(rt, B); B.i += dt;
    for (const n of B.nb) { n.open += (n.want - n.open) * Math.min(1, dt * 5); n.door.rotation.y = -n.open * 1.9; n.q.p.obj.visible = n.open > 0.12; if (n.q.p.obj.visible) { n.q.p.obj.position.set(n.x, n.q.y, -2.05 + n.open * 0.55); n.q.p.obj.rotation.y = 0; n.q.p.update(dt, Object.assign({ talk: rt.talker === n.q && ctx.dialogOpen }, B.top === 2 ? { clap: B.clap > 0 } : null)); } }
    B.boss.p.update(dt, { talk: rt.talker === B.boss && ctx.dialogOpen, clap: B.clap > 0 }); B.lamp.position.set(B.x * 0.7, B.y + 2.6, 3.2);
    const lv = B.dark ? 0.12 : 1; B.lv = (B.lv == null ? 1 : B.lv) + (lv - (B.lv == null ? 1 : B.lv)) * Math.min(1, dt * 5); B.lamp.intensity = 26 * B.lv; if (B.key0 == null) B.key0 = rt.set.keyLevel != null ? rt.set.keyLevel : 1; if (rt.set.keyLevel != null) rt.set.keyLevel = B.key0 * (0.25 + 0.75 * B.lv);
}

// ── going up ──
const wait = (rt, s) => rt.wait(F.fast ? 0.03 : s);
const sayG = (rt, B, t, s = 0) => rt.bubble(t, B.getzel.p.obj, s || Math.max(1.5, t.length / 18), { hold: true });
const press = (P, late) => { if (ST.auto == null) return !!(P.interact || P.confirm); return late; };
/** A hand that isn't there: when somebody `ST.auto` good would press. */
const autoAt = (b, x) => { if (ST.auto == null) return false; if (b.ax == null || b.an !== b.n) { b.an = b.n; b.ax = (Math.random() - 0.5) * 2 * (1 - ST.auto) * 0.62; } return !b.done && b.t - b.period >= b.ax - 0.02 && x !== false; };

async function go(rt, B) {
    const j = jobNow(); rt.busy = true; B.phase = "go"; const G = { name: "Shia", emoji: "🧢", color: "#1565C0" };
    if (!j.total) { await rt.say(G.name, D.hi, Object.assign({ person: B.getzel }, G)); if (rt.disposed) return; }
    if (ctx.G) ctx.G.hint = D.hint; const mod = B.mod = j.mod || {};
    while (j.floor < FLIGHTS) {
        const f = j.floor; let out = false; stand(B, f, -0.95);
        if (f === FLIGHTS - 1) { const i = ST.force.hoist != null ? ST.force.hoist : await rt.choose(D.last.who, D.last.says, D.last.opts, Object.assign({ person: B.getzel }, G)); if (rt.disposed) return; out = i === 0; j.window = out ? 1 : 0; }
        const r = out ? await hoist(rt, B, j) : await flight(rt, B, j, f, mod); if (rt.disposed) return; if (r === "leave") { if (ctx.G && ctx.G.hint === D.hint) ctx.G.hint = ""; rt.busy = false; return void rt.leave(); }
        j.floor = f + 1; saveSoon(); emitStep(j); if (out) break; if (j.floor >= FLIGHTS) break;
        await neighbor_(rt, B, j, f, mod); if (rt.disposed) return; j.mod = mod; if (await pivot(rt, B, j) === "leave" || rt.disposed) { if (!rt.disposed) { rt.busy = false; rt.leave(); } return; } saveSoon();
    }
    if (ctx.G && (ctx.G.hint === D.hint || ctx.G.hint === D.hoistHint)) ctx.G.hint = ""; await finale(rt, B, j);
}
const emitStep = j => log("floor", { floor: j.floor, tune: Math.round(j.tune * 100) / 100, off: j.off, total: j.total });
const rest = async (rt, B) => { const i = await rt.choose("Shia", "You want to put it down? It isn't going anywhere. That's the problem with it.", ["Keep going", "Put it down for now"], { emoji: "🧢", color: "#1565C0", person: B.getzel }); return i === 1; };

/** One flight, N steps, on the beat. */
async function flight(rt, B, j, f, mod) {
    const quiet = mod.quiet === f, b = new Beat({ period: D.beat * (quiet ? 1.22 : f === 2 ? 0.94 : 1), win: D.win * (mod.wide === f ? 1.35 : mod.tight === f ? 0.72 : 1), perfect: D.perfect }); let step = 0, bad = 0, slips = 0, idle = 0, over = 0, asked = null, res = "", darkAt = f === 2 ? 5 : 99, lit = false; B.ring.set(0, 0, false); b.win = Math.min(0.44, b.win + (j.slow || 0)); stand(B, f, 0.001);
    const done = rt.runMode({ up: "PUT IT DOWN", tap: true, prompt: () => (over || asked ? "" : "Push!"), update(r, dt, P) {
        if (over) return (over += dt) > 0.7; if (asked) return false; if (P.back) { asked = rest(rt, B).then(x => { asked = null; if (x) { res = "leave"; over = 1; } }); return false; }
        if (step >= darkAt && !lit) { lit = true; B.dark = 1; sayG(rt, B, D.lights[0], 3.2); tone(140, 0.12, "square", 0.05); setTimeout(() => { if (!rt.disposed) rt.bubble(D.lights[1], rt.lulu.obj, 3.4, { hold: true }); }, F.fast ? 10 : 3300); } if (B.dark && step >= darkAt + 5) { B.dark = 0; tone(420, 0.05, "square", 0.05); }
        // (two quiet knocks and the beat: it can be heard as well as seen)
        const q = Math.floor(b.k * 3); if (q !== b.q) { b.q = q; if (q > 0 && q < 3) tone(quiet ? 620 : 880, 0.035, "sine", B.dark ? 0.09 : 0.045); }
        const e = b.tick(dt, press(P, autoAt(b))); B.ring.g.position.set(B.x, B.y + 0.75, 0.75); B.ring.set(b.k, dt, true); B.ring.g.scale.setScalar(1); if (B.dark) B.ring.move.material.opacity *= 0.4;
        if (e === "perfect" || e === "good") { j.total++; idle = 0; const n = mod.help === f ? 2 : 1; for (let k = 0; k < n && step < N; k++) { step++; const m = j.total * 2 + k; if (k) setTimeout(() => note(m, j.tune, quiet ? 0.04 : 0.1), 170); else note(m, j.tune, quiet ? 0.045 : e === "perfect" ? 0.13 : 0.095); } if (e === "perfect") bad = Math.max(0, bad - 1); B.hop = 1; B.ring.hit(true); stand(B, f, step); if (step % 5 === 2) sayG(rt, B, pick(D.good), 1.3); if (step >= N) { over = 0.001; B.ring.set(0, 0, false); stand(B, f, N + 0.95); } }
        else if (e === "off") { j.total++; j.off++; bad++; idle = 0; j.tune = Math.max(0.1, j.tune - (quiet ? 0.008 : 0.012)); B.wob = 1; B.lens.shake = 0.6; B.ring.hit(false); tone(90, 0.16, "sine", 0.2, 60); crash(j.tune, 0.022); if (bad >= 3) { bad = 0; j.tune = Math.max(0.1, j.tune - 0.03); const to = Math.max(0, step - (slips < 2 ? 2 : 1)); for (let k = step; k > to; k--) setTimeout(() => note(k, j.tune, 0.09), (step - k) * 90); step = to; stand(B, f, Math.max(0.001, step)); B.lens.shake = 1; b.win = Math.min(0.44, b.win + 0.06); b.period = Math.min(1.6, b.period + 0.07); sayG(rt, B, pick(slips++ % 2 ? D.slow : D.slip), 1.9); } else sayG(rt, B, pick(D.off), 1.3); }
        else if (e === "miss") { if (++idle % 4 === 0) sayG(rt, B, pick(D.wait), 2.2); if (mod.pipes === f && Math.random() < 0.3) { tone(210, 0.5, "square", 0.035, 200); b.t -= 0.12; } }
        return false;
    } }); await done; B.dark = 0; B.ring.set(0, 0, false); if (slips > 1) j.slow = Math.min(0.2, (j.slow || 0) + 0.06); if (res !== "leave") await wait(rt, 0.3); return res;
}
/** On the landing it has to be turned round: twice, when it lines up. */
async function pivot(rt, B, j) {
    const f = j.floor; stand(B, f, -0.95); const d = side(f); let t = 0, ok = 0, over = 0, asked = null, res = "", next = 0; const w = 2.1 + f * 0.25; let aim = 0.17, at = 0.1; B.hop = 0; const say0 = ctx.G ? ctx.G.hint : ""; if (ctx.G) ctx.G.hint = D.pivotHint;
    await rt.runMode({ up: "PUT IT DOWN", tap: true, prompt: () => (over || asked ? "" : "Turn it!"), update(r, dt, P) {
        if (over) { B.ry += (0 - B.ry) * Math.min(1, dt * 7); return (over += dt) > 0.6; } if (asked) return false; if (P.back) { asked = rest(rt, B).then(x => { asked = null; if (x) { res = "leave"; over = 1; } }); return false; }
        t += dt; const a = Math.sin(t * w) * 1.15; B.ry = a * d; const near = Math.abs(a); B.ring.g.position.set(B.x, B.y + 0.75, 0.9); B.ring.set(1 - Math.min(1, near / 1.15), dt, true);
        const go_ = ST.auto != null ? near < at && t > next : !!(P.interact || P.confirm); if (go_ && t > next) { next = t + 0.45; j.total++; if (ST.auto != null) at = 0.05 + Math.random() * (1 - ST.auto) * 0.6; if (near < aim) { ok++; note(j.total * 2, j.tune, 0.12); B.hop = 0.8; B.ring.hit(true); if (ok >= 2) { over = 0.001; B.ring.set(0, 0, false); sayG(rt, B, pick(D.pivotGood), 1.6); } } else { j.off += 0.5; j.bonks++; aim = Math.min(0.4, aim + 0.035); j.tune = Math.max(0.1, j.tune - 0.012); crash(j.tune, 0.04); B.lens.shake = 0.8; B.wob = 0.8; B.ring.hit(false); sayG(rt, B, pick(D.pivotOff), 1.7); } }
        return false;
    } }); B.ry = 0; B.ring.set(0, 0, false); if (ctx.G && ctx.G.hint === D.pivotHint) ctx.G.hint = say0; return res;
}
/** Somebody opens a door. */
async function neighbor_(rt, B, j, i, mod) {
    const n = D.doors[i], N_ = B.nb[i], o = { emoji: "🚪", color: n.colors.Top, person: N_.q }; N_.want = 1; tone(520, 0.12, "triangle", 0.05, 380); B.talk = { x: N_.x, y: N_.q.y }; await wait(rt, 0.6); if (rt.disposed) return;
    const c = ST.force.doors ? ST.force.doors[i] : await rt.choose(n.who, n.says, n.opts, o); if (rt.disposed) return; const k = c === 0 ? 0 : 1; j.peace += k ? 0.45 : 1; mod[n.fx[k]] = i + 1; log("door", { i, k });
    if (n.fx[k] === "help") { play(j.tune, 12, F.fast ? 0.01 : 0.3, 0.1); B.hop = 0.6; await wait(rt, 3.7); if (rt.disposed) return; } if (n.fx[k] === "loud") { crash(j.tune, 0.05); await wait(rt, 0.7); if (rt.disposed) return; }
    N_.q.p.act(k ? "shrug" : "nod"); await rt.say(n.who, k ? n.loud : n.tip, o); B.talk = null; if (i !== 2 || k) N_.want = k && i === 1 ? 1 : 0;
}
/** Out of the window and up the wall: pull when it hangs straight. */
async function hoist(rt, B, j) {
    B.hang = { t: 0, w: 2.35, y0: FH * 3, y: FH * 3 + 0.3, a: 0, out: false, inn: false }; const H = B.hang; H.y = FH * 3 + 0.25; let pulls = 0, over = 0, next = 0, aim = 0.085, at = 0.05, asked = null, res = ""; const need = 9; if (ctx.G) ctx.G.hint = D.hoistHint; B.dir = 1; tone(240, 0.5, "sawtooth", 0.03, 420);
    await rt.runMode({ up: "PUT IT DOWN", tap: true, prompt: () => (over || asked ? "" : "Pull!"), update(r, dt, P) {
        if (over) { over += dt; if (over > 0.5) H.inn = true; return over > 2.1; } if (asked || !H.out) return false; if (P.back) { asked = rest(rt, B).then(x => { asked = null; if (x) { res = "leave"; over = 1.7; } }); return false; }
        const a = Math.abs(H.a), t = H.t; B.ring.g.position.set(WX + 2.2, B.y + 0.8, 0.95); B.ring.set(1 - Math.min(1, a / 0.34), dt, true); if (a > 0.31 && H.a < 0 && t > (H.bonk || 0)) { H.bonk = t + 4; j.bonks++; j.tune = Math.max(0.1, j.tune - 0.02); crash(j.tune, 0.06); B.lens.shake = 1; sayG(rt, B, pick(D.hoistBad), 2); H.gust = Math.max(0, H.gust - 0.3); }
        if (Math.random() < dt * 0.22) { H.gust = 0.42; noise(0.9, 0.05, 700); }
        const go_ = ST.auto != null ? a < at && t > next : !!(P.interact || P.confirm); if (go_ && t > next) { next = t + 0.42; j.total++; if (ST.auto != null) at = 0.02 + Math.random() * (1 - ST.auto) * 0.3; if (a < aim) { pulls++; H.y = FH * 3 + 0.25 + (FH + 0.05) * pulls / need; note(j.total * 2, j.tune, 0.12); B.hop = 0.4; H.gust *= 0.6; B.ring.hit(true); if (pulls % 3 === 1) sayG(rt, B, pick(D.hoistGood), 1.6); if (pulls >= need) { over = 0.001; B.ring.set(0, 0, false); } } else { j.off++; aim = Math.min(0.17, aim + 0.012); H.gust = Math.min(0.75, H.gust + 0.24); j.tune = Math.max(0.1, j.tune - 0.01); tone(300, 0.18, "sawtooth", 0.05, 170); B.ring.hit(false); } }
        return false;
    } }); B.ring.set(0, 0, false); B.rope.visible = false; B.hang = null; B.tx = 1.9; B.ty = FH * 4; B.tt = 0; return res;
}
/** The fifth floor. */
async function finale(rt, B, j) {
    B.phase = "top"; B.top = 1; B.f = FLIGHTS - 1; B.tx = 1.3; B.ty = FH * 4; B.tt = 0; B.dir = -1; await wait(rt, 1.2); if (rt.disposed) return; const w = B.boss.who, o = { emoji: w.emoji, color: w.color, person: B.boss }, xs = [0.95, 2.35, 1.65];
    if (!F.fast) for (let k = 0, i; k < 3; k++) { i = k ? await rt.choose(w.name, D.wheres[k - 1], D.where, o) : await rt.choose(w.name, D.top, D.where, o); if (rt.disposed) return; B.tx = xs[k]; B.hop = 0.6; note(j.total * 2 + k, j.tune, 0.1); await wait(rt, 0.5); } if (!F.fast) { await rt.say(w.name, D.wheres[2], o); if (rt.disposed) return; }
    // (the man with the same piano: she lifts the lid)
    if (j.swap) { const bad = j.u < R.CROOKED.piano.p; await rt.say(w.name, bad ? PIANO.lid.bad : PIANO.lid.good, o); if (rt.disposed) return; if (bad) { await rt.say(w.name, PIANO.lid.end, o); finish(0, { pay: 0, grade: "flop", crooked: true, tale: { swap: 1, caught: 1 } }); return end(rt); } }
    for (const n of B.nb) n.want = 1; B.top = 2; if (!F.fast) await rt.say(w.name, D.listens, o); if (rt.disposed) return; const s = play(j.tune, F.fast ? 2 : 24, 0.36, 0.12); for (let i = 0; i < (F.fast ? 1 : 24); i++) setTimeout(() => { B.hop = 0.35; }, i * 360); await wait(rt, s + 0.6); if (rt.disposed) return; B.clap = 1; await wait(rt, 1.6); if (rt.disposed) return; B.top = 1; B.clap = 0;
    let q = R.pianoQ({ tune: j.tune, off: j.off, total: Math.max(20, j.total), bonks: j.bonks, peace: j.peace / 3 }); if (j.swap) q = Math.min(q, R.CROOKED.piano.q); const g = R.gradeOf(q); await wait(rt, 0.5); await rt.say(w.name, D.end[g], o); if (rt.disposed) { finish(q, { tale: { swap: j.swap } }); return; }
    B.boss.p.act("give"); rt.burst(new THREE.Vector3(1.6, FH * 4 + 1.8, 0.4)); finish(q, { crooked: !!j.swap, tale: { swap: j.swap, window: j.window } }); await wait(rt, 1.4); end(rt);
}
const end = rt => { if (rt.disposed) return; rt.busy = false; rt.leave(); };

defineInterior({ id: "bjStairs", needs: () => !!(S.job && S.job.id === "piano"), name: "The stairs", short: "the stairs", emoji: "🎹", title: "🎹 The stairs", tagline: "five floors, no elevator, one piano", model: "bj_stairs", models: ["npcMan", "npcWoman"], light: "dusk", sky: "#C98E86", bounds: { x0: -50, x1: 50, z0: -50, z1: 50 }, cam: { dist: 6, height: 2 }, ceil: 40, sharedLife: false, build, tick, dispose(rt) { if (ctx.G && (ctx.G.hint === D.hint || ctx.G.hint === D.hoistHint || ctx.G.hint === D.pivotHint)) ctx.G.hint = ""; if (RT.rt === rt) RT.rt = ST.rt = null; } });
