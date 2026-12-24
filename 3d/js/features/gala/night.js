// features/gala/night.js — 🥂 THE EVENING, act by act: the chart → the carpet → dinner (she walks about) → her speech → what the chart was
// worth (a fight, an almost, or nothing at all) → the bill. The room is hall.js, the puzzle chart.js, the fight fight.js; this holds the
// people, the cameras and the order of things. She can walk out at any time: then they go on without her, and the bill has her address.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { dissolve } from "../../core/transition.js";
import { portrait } from "../../core/portrait.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, canvasPlane } from "../interiors/fx.js";
import { wear } from "../broadway/onstage.js";
import { thinSkin } from "../homes/skinrig.js";
import { applause, crowdLaugh, babble, SFX } from "../broadway/sound.js";
import { snd } from "../ruckus/sound.js";

import { ROOM, L, PLANNER, CAUSES, SPEECH, ROOMSAYS, HALLS, BANDS, ICES, TABLES, BID } from "./data.js";
import * as R from "./rules.js";
import { RM, BOX, AT, STAGE, MIC, ICE, buildHall, crowdTick, seatAt, low, text } from "./hall.js";
import { chart, closeChart } from "./chart.js";
import { makeIce } from "./ice.js";
import { fight } from "./fight.js";
import { auction, hideBid } from "./auction.js";
import { mimi } from "./mimi.js";
import * as FR from "./friends.js";
import { S, who, settle, payBill, note } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)], C = CAUSES.reduce((o, c) => (o[c.id] = c, o), {});
export const cause = id => C[id] || CAUSES[0];
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const NG = { rt: null, err: null, fast: false, force: {} };          // tests: fast = short waits; force.speech = ["them", …], force.greet
const fail = (w, e) => { if (!NG.err) NG.err = w + ": " + String((e && e.stack) || e).slice(0, 600); console.error("[gala]", w, e); };
const P = { emoji: PLANNER.emoji, color: PLANNER.color };
const up = () => innerHeight > innerWidth;

css("gala", `body.ga-show #stickZone, body.ga-show .touch-hand { opacity: 0 !important; pointer-events: none !important; }`);
// ── the room ──
function build(rt) {
    const G = FR.FR.guest, p = G ? Object.assign({}, G.plan, R.relations(G.plan.ids)) : S.cur; if (!p) return; const c = cause(p.cause), B = rt.data.ga = { p, guest: G, phase: "chart", mood: { laugh: 0, clap: 0, fright: 0, hush: 0, shown: 0 }, guests: new Map(), move: [], shot: null, t: 0, ice: null, settled: false, speech: {}, talked: {} }; NG.rt = rt;
    const hall = HALLS.find(h => h.id === p.hall) || HALLS[0], few = 1 - 0.16 * Math.max(0, p.regrets.length - 1); B.Q = buildHall(rt, Object.assign({ causeShort: c.short }, p), Math.round(hall.s * few));
    // the twelve: real people, out of sight until they arrive
    for (const id of p.ids) { const w = who(id), q = rt.person("ga:" + id, w.key, { x: 0, z: -20, ry: 0 }, { name: w.name, colors: w.colors, collide: false, faceLulu: false }); q.gid = id; q.fam = !!w.fam; q.who = w; q.stunt = true; q.p.obj.visible = false; if (w.wear && w.wear.length && !w.fam) { try { rt.own({ dispose: wear(q.p, w.wear) }); } catch (e) { /* plain */ } } B.guests.set(id, q); }
    // the staff: Mrs. Tischler, the photographer, the man from the cause, the band
    const pl = rt.person("planner", PLANNER.key, { x: 1.6, z: -6.0, ry: Math.PI * 0.8 }, { name: PLANNER.name, colors: PLANNER.colors }); wearOn(rt, pl, PLANNER.wear);
    const ph = rt.person("photo", "npcMan", { x: -2.2, z: -10.9, ry: 0.9 }, { name: "The photographer", colors: { Top: "#455A64", Bottom: "#263238", Hair: "#212121" }, faceLulu: false }); wearOn(rt, ph, [["cap", "#263238"]]);
    const lady = /^(Mrs|Miss)/.test(c.man), cm = rt.person("causeman", lady ? "npcWoman" : "npcMan", { x: 3.9, z: 8.7, ry: Math.PI }, { name: c.man, colors: { Top: "#00695C", Bottom: "#37474F", Hair: "#A1887F" } }); wearOn(rt, cm, ["specs"]);
    const nb = (BANDS.find(b => b.id === p.band) || BANDS[0]).p; for (let i = 0; i < nb; i++) { const x = nb === 1 ? 3.4 : 1.4 + i * (5 / Math.max(1, nb - 1)), z = 11.2 + (i % 2) * 0.7; const m = rt.person("band" + i, "npcMan", { x, z, ry: Math.PI + 0.15 }, { name: "The band", y: STAGE.y, collide: false, faceLulu: false, colors: { Top: "#FAFAFA", Bottom: "#212121", Hair: ["#3E2723", "#BDBDBD", "#212121"][i % 3] } }); if (nb > 1) wearOn(rt, m, [["bowler", ["#4E342E", "#37474F", "#6D4C41"][i % 3]]]); horn(rt, m, nb === 1 ? "keys" : ["tuba", "fiddle", "horn"][i % 3]); }
    B.band = { x: 4.4, z: STAGE.z - 0.75 };
    // the cakes, and her in ice
    cakes(rt); const k = (ICES.find(i => i.id === p.ice) || ICES[0]).k; try { B.ice = makeIce(p.melt, k); B.ice.g.position.set(ICE.x, 0.5, ICE.z); B.ice.g.rotation.y = 2.5; rt.add(B.ice.g); } catch (e) { fail("ice", e); }
    hots(rt, B);
    if (FR.inGroup()) theirTable(rt, B, rt.data.ga.Q.look); if (G) { chairs(B); for (const q of B.guests.values()) sit(B, q); B.mood.shown = 1; B.music = 1; B.melt = 0.2; B.meltIn = 200; B.phase = "visit"; mutter(rt, B); pl.p.obj.position.set(1.1, 0, -5.4); rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { if (!rt.disposed) rt.bubble(L.guest.replace("{name}", G.name), pl.p.obj, 3.6, { hold: true }); } }); return; }
    FR.heard(name => { const D = B.fight && B.fight.D; if (!D || D.ph !== "cloud" || !D.inside.length) return; D.hot.action(name); });
    rt.timers.push({ once: true, t: NG.fast ? 0.1 : 0.9, gate: false, fn: () => { if (!rt.disposed) begin(rt).catch(e => fail("begin", e)); } });
}
const wearOn = (rt, q, list) => { if (low()) shade(q, false); try { rt.own({ dispose: wear(q.p, list) }); } catch (e) { /* plain */ } };
/** An instrument: a few shapes in their hands. */
function horn(rt, q, kind) {
    const g = new THREE.Group(), M = (c, m = 0.6) => rt.own(new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: 0.35 })), add = (geo, mt, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(rt.own(geo), mt); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
    if (kind === "keys") { const w = M("#ECEFF1", 0), k = M("#17131B", 0); add(new THREE.BoxGeometry(1.1, 0.09, 0.34), k, 0, 0.92, 0.42); add(new THREE.BoxGeometry(1.0, 0.02, 0.16), w, 0, 0.975, 0.36); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.04, 1.0, 0.04), k, 0, 0.45, 0.42, 0, s * 0.6); }
    else if (kind === "fiddle") { const w = M("#A1551F", 0.1); const a = add(new THREE.SphereGeometry(0.13, 12, 8), w, 0.13, 1.33, 0.26); a.scale.set(1, 1.3, 0.35); a.rotation.z = 1.1; add(new THREE.BoxGeometry(0.34, 0.025, 0.025), M("#3E2723", 0), 0.34, 1.4, 0.28, 0, 0.35); }
    else { const b = M("#D4A92A"), s = kind === "tuba" ? 1 : 0.55; add(new THREE.CylinderGeometry(0.3 * s, 0.07 * s, 0.5 * s, 18, 1, true), M("#D4A92A"), 0.12, kind === "tuba" ? 1.72 : 1.36, kind === "tuba" ? 0.3 : 0.5, kind === "tuba" ? 0.25 : 1.5); g.children[0].material.side = THREE.DoubleSide; add(new THREE.TorusGeometry(0.19 * s, 0.055 * s, 8, 18), b, 0.06, 1.18, 0.3); }
    q.p.obj.add(g); q.horn = kind; q.post = (p, dt, t) => { const on = NG.rt && NG.rt.data.ga && NG.rt.data.ga.music; if (on) p.obj.rotation.z = Math.sin(t * 4.2 + p.obj.position.x) * 0.045; };
}
function cakes(rt) {
    const M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })), pink = M("#F8BBD0"), white = M("#FFF8F0"), red = M("#D81B60"), cy = (m, r, y0, y1, x, z) => { const o = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(r, r, y1 - y0, 20)), m); o.position.set(x, (y0 + y1) / 2, z); rt.add(o); };
    for (const [x, s] of [[5.2, 0.8], [5.95, 1.15], [6.65, 0.8]]) { cy(white, 0.27 * s, 0.78, 0.78 + 0.2 * s, x, 6.5); cy(pink, 0.2 * s, 0.78 + 0.2 * s, 0.78 + 0.36 * s, x, 6.5); cy(white, 0.12 * s, 0.78 + 0.36 * s, 0.78 + 0.48 * s, x, 6.5); cy(red, 0.035 * s, 0.78 + 0.48 * s, 0.78 + 0.54 * s, x, 6.5); }
}

// ── who's where ──
/** A shadow only for whoever stands (seated ones are in the table's): half the room's triangles; none on LOW. */
function shade(q, on) { on = on && !low(); if (q.gaShade === on) return; q.gaShade = on; q.p.obj.traverse(m => { if (m.isMesh) m.castShadow = on; }); }
/** Walk a guest along a path, then a chair (or stand there). */
function send(B, q, path, speed = 1.5, then = null) { B.move = B.move.filter(m => m.q !== q); q.stunt = true; q.p.obj.visible = true; shade(q, true); B.move.push({ q, path: path.slice(), speed, then }); }
function sit(B, q) { const i = B.p.ids.indexOf(q.gid), t = B.p.seat[i], s = B.chair.get(q.gid); const at = seatAt(t, s); q.p.obj.visible = true; q.p.obj.position.set(at.x, 0.02, at.z); q.p.obj.rotation.set(0, at.ry, 0); q.pose = { sit: true }; q.stunt = false; shade(q, false); q.home = { x: at.x, z: at.z, ry: at.ry }; }
/** The way from the carpet to a chair, round the tables, never through one. */
function wayTo(at, from = [0, -5.4]) { const s = Math.sign(at.x), lane = Math.abs(at.x) > 3 ? s * 5.0 : s * 0.7; return [from, [lane === s * 0.7 ? lane : lane * 0.9, -4.0], [lane, at.z], [at.x, at.z]]; }
function chairs(B) { B.chair = new Map(); const n = TABLES.map(() => 0); B.p.ids.forEach((id, i) => { const t = B.p.seat[i]; if (t >= 0) B.chair.set(id, n[t]++); }); }

function tick(rt, dt) {
    const B = rt.data.ga; if (!B) return; const show = /carpet|speech|auction|verdict|bill/.test(B.phase) && !(B.fight && B.fight.D && B.fight.D.ph === "cloud"); if (show !== B.showOn) { B.showOn = show; document.body.classList.toggle("ga-show", show); } B.t += dt; const M = B.mood, cam = rt.set.camera.position; M.clap = Math.max(0, M.clap - dt * 0.55); M.laugh = Math.max(0, M.laugh - dt * 0.6); crowdTick(B.Q, M, B.t, cam); lighter(rt, B, cam);
    for (let i = B.move.length - 1; i >= 0; i--) {
        const m = B.move[i], o = m.q.p.obj, w = m.path[0]; if (!w) { B.move.splice(i, 1); if (m.then) m.then(); continue; } const dx = w[0] - o.position.x, dz = w[1] - o.position.z, d = Math.hypot(dx, dz), s = m.speed * dt * (NG.fast ? 6 : 1);
        o.position.y = 0; if (d <= Math.max(0.05, s)) { o.position.x = w[0]; o.position.z = w[1]; m.path.shift(); m.q.p.update(dt, { walk: m.speed }); continue; } o.position.x += dx / d * s; o.position.z += dz / d * s; m.q.p.face(w[0], w[1], dt, 9); m.q.p.update(dt, { walk: m.speed });
    }
    if (B.posing) for (const q of B.posing) { q.p.face(B.poseAt ? B.poseAt[0] : -3, B.poseAt ? B.poseAt[1] : -7, dt, 8); q.p.update(dt, { talk: q.gaTalk }); }
    if (B.ice) { if (B.phase !== "chart" && B.melt < 1) B.melt = Math.min(1, B.melt + dt / B.meltIn); B.ice.set(B.melt || 0); B.ice.tick(dt); }
    if (B.music) band(B, dt);
    if (B.fight && B.fight.tick) B.fight.tick(dt);
    if (B.guest) follow(rt, B, dt);
    if (B.mimi) B.mimi.tick(dt); else if (B.phase === "dinner" && !B.guest && !NG.force.noMimi) { try { B.mimi = mimi(rt, { send: (q, path, v, then) => send(B, q, path, v, then), flowers: B.Q.flowers, blooms: B.Q.blooms, phase: () => B.phase }); rt.timers.push({ once: true, t: 5, gate: false, fn: () => { if (!rt.disposed && B.mimi) B.mimi.start(); } }); } catch (e) { B.mimi = { tick() { }, took: [], stop() { } }; fail("mimi", e); } }
}
/** The band: six songs, five of them the same one, faster. */
const TUNE = [0, 4, 7, 4, 5, 9, 7, 5, 4, 7, 5, 4, 2, 5, 4, 0], BASS = [0, 0, 5, 0, 7, 5, 0, 0];
function band(B, dt) { if (ctx.skipping) return; B.bt = (B.bt || 0) - dt; if (B.bt > 0) return; const fastr = B.music > 1 ? 0.15 : 0.25; B.bt = fastr; const i = B.bi = (B.bi | 0) + 1, v = (B.mood.hush ? 0.012 : 0.03) * (B.music > 1 ? 1.7 : 1), n = TUNE[i % 16]; tone(392 * Math.pow(2, n / 12), fastr * 0.9, "triangle", v); if (i % 2 === 0) tone(98 * Math.pow(2, BASS[(i >> 1) % 8] / 12), fastr * 1.6, "sine", v * 2.2); if (B.p.band === "all" && i % 3 === 0) tone(392 * Math.pow(2, (n + 1) / 12), 0.1, "sawtooth", v * 0.35); }

/** Twenty real people in one room: from a few steps off each is drawn with a lighter copy of the same figure (made one a frame, ours to
 *  throw away with the room; not on HIGH). */
const THIN = { low: 3.6, medium: 6.5 };
function lighter(rt, B, cam) {
    const at = THIN[(ctx.gfx && ctx.gfx.tier) || "medium"]; if (!at || B.phase === "charting") return; let made = false; B.thin || (B.thin = new Map());
    for (const q of rt.people) { const m = q.p.obj.children[0], G = q.p.bake && q.p.bake.geo; if (!G || !m || m.name !== "NpcSkin" || !q.p.obj.visible) continue; const o = q.p.obj.position, d = Math.hypot(o.x - cam.x, o.z - cam.z), far = d > at + (q.gaThin ? -0.5 : 0.5); if (far === !!q.gaThin) continue; if (far && !B.thin.has(G)) { if (made) continue; made = true; try { B.thin.set(G, rt.own(thinSkin(G, 0.05, 0.6))); } catch (e) { B.thin.set(G, G); } } q.gaThin = far; m.geometry = far ? B.thin.get(G) : G; }
}
const unthin = rt => { for (const q of rt.people || []) if (q.gaThin) { q.p.obj.children[0].geometry = q.p.bake.geo; q.gaThin = false; } };
// ── the lens ──
const _e = new THREE.Vector3(), _l = new THREE.Vector3();
/** Hold a picture: eye, look, fov (upright: from further back). cut: no glide. null = her own camera. */
function shot(rt, eye, look, fov = 44, cut = false) {
    const B = rt.data.ga; if (!eye) { B.shot = null; rt.camFn = null; const c = rt.set.camera; if (B.fov0) { c.fov = B.fov0; c.updateProjectionMatrix(); } return; }
    const c = rt.set.camera; if (!B.fov0) B.fov0 = c.fov; const u = up(); B.shot = { eye: new THREE.Vector3(...eye), look: new THREE.Vector3(...look), fov: u ? Math.min(64, fov * 1.36) : fov, cut }; if (u) B.shot.eye.sub(B.shot.look).multiplyScalar(1.12).add(B.shot.look);
    if (!B.at) B.at = new THREE.Vector3(); if (!rt.camFn) { c.getWorldDirection(_l); B.at.copy(c.position).addScaledVector(_l, 4); }
    rt.camFn = (r, dt, snap) => { const s = B.shot; if (!s) return false; const k = snap || s.cut ? 1 : 1 - Math.exp(-dt * 3.2); s.cut = false; c.position.lerp(s.eye, k); B.at.lerp(s.look, k); _e.copy(B.at); c.lookAt(_e); if (Math.abs(c.fov - s.fov) > 0.05) { c.fov += (s.fov - c.fov) * k; c.updateProjectionMatrix(); } return true; };
}
const waiter = (rt, B) => s => (B.skip || NG.fast ? rt.wait(0.03) : rt.wait(s));

// ── act by act ──
async function begin(rt) {
    const B = rt.data.ga, p = B.p, pl = rt.byId.planner; if (!B || B.phase !== "chart" || rt.busy) return; rt.busy = true;
    try {
        if (!B.faces) await faces(rt, B); if (!p.greeted) { p.greeted = true; saveSoon(); await rt.say(PLANNER.name, L.chart, Object.assign({ person: pl }, P)); } if (rt.disposed) return;
        const G = { ids: p.ids, seat: p.seat, feuds: p.feuds, likes: p.likes, face: id => B.faces.get(id), name: id => who(id).name }, tops = B.Q.top.filter(Boolean); for (const o of tops) o.visible = false; pl.p.obj.visible = false; rt.lulu.obj.visible = false; B.phase = "charting"; let r;
        try { r = NG.force.chart ? NG.force.chart(G) : await chart(rt, G); } finally { for (const o of tops) o.visible = true; if (!rt.disposed) { pl.p.obj.visible = true; rt.lulu.obj.visible = true; } } saveSoon(); if (rt.disposed) return;
        if (r === "her") { sleepy(p); await rt.say(PLANNER.name, L.herDid, Object.assign({ person: pl }, P)); } if (r === "later") { B.phase = "chart"; return; } await carpet(rt, B);
    } catch (e) { fail("begin", e); } finally { if (!rt.disposed) rt.busy = false; }
}
/** Mrs. Tischler does it with her eyes closed: whoever's still standing, anywhere there's a chair. */
export function sleepy(p) { const n = TABLES.map((_, t) => p.seat.filter(s => s === t).length); p.ids.forEach((_, i) => { if (p.seat[i] >= 0) return; const F = TABLES.map((_, t) => t).filter(t => n[t] < R.SEATS), t = F[Math.floor(Math.random() * F.length)]; p.seat[i] = t; n[t]++; }); saveSoon(); }
/** Everybody's face, from the real person, one a frame. */
async function faces(rt, B) {
    B.faces = new Map(); const back = rt.camFn; for (const [id, q] of B.guests) { const o = q.p.obj; o.position.set(0, 0, 8.4); o.rotation.set(0, Math.PI, 0); o.visible = true; q.p.update(0.016, {}); o.updateMatrixWorld(true); let c = null; try { c = portrait(who(id).name, { person: q }); if (c) { const n = document.createElement("canvas"); n.width = n.height = 132; n.getContext("2d").drawImage(c, 0, 0, 132, 132); c = n; } } catch (e) { c = null; } B.faces.set(id, c); o.visible = false; o.position.z = -20; await rt.wait(0.01); if (rt.disposed) return; } rt.camFn = back;
}

async function carpet(rt, B) {
    const p = B.p, w = waiter(rt, B); B.phase = "carpet"; B.skip = false; B.meltIn = 150; B.melt = 0; chairs(B); note("carpet", {}); FR.publish(p); emit("gala:open", { cause: p.cause, hall: p.hall }); p.started = true; saveSoon();
    if (NG.force.seated) { for (const q of B.guests.values()) sit(B, q); B.mood.shown = 1; B.music = 1; shot(rt, null); B.phase = "dinner"; mutter(rt, B); return; }          // (tests + pictures: straight to the table)
    let done = false; const mode = rt.runMode({ up: "SIT THEM DOWN", update(r, dt, Pr) { if (Pr.back && !ctx.dialogOpen) B.skip = true; return done; } });
    await new Promise(r => dissolve(() => { const o = rt.lulu.obj; o.position.set(1.95, 0, -7.0); o.rotation.y = -2.3; rt.faceTo = null; const pl = rt.byId.planner.p.obj; pl.position.set(-5.2, 0, -5.0); pl.rotation.y = 1.9; rt.byId.photo.p.obj.position.set(-1.75, 0, -10.2); B.music = 1; shot(rt, [-3.9, 1.6, -6.0], [1.3, 1.02, -7.95], 44, true); r(); })); const face = B.guests; await w(0.9);
    const ph = rt.byId.photo.p, flash = () => { if (B.skip) return; SFX.pop(); ph.act("show"); rt.burst(new THREE.Vector3(-1.55, 1.6, -9.9), ["#FFFFFF", "#FFF9C4"], 8, 1.4, 0.05); B.flash = 1; }; const greetAt = [2, 7];
    // (what she has on: features/jewels)
    let shine = 0; try { shine = ctx.jewels && ctx.jewels.on ? ctx.jewels.worth() : 0; } catch (e) { /* nothing on */ } if (shine > 0 && !B.skip) { flash(); rt.bubble(shine > 5000 ? L.shine[1] : L.shine[0], ph.obj, 2.4, { hold: true }); rt.lulu.act("show"); await w(2.2); }
    for (let i = 0; i < p.ids.length; i++) {
        const q = face.get(p.ids[i]), W = q.who; if (rt.disposed) return; q.p.obj.position.set(0, 0, -12.7); q.p.obj.rotation.set(0, 0, 0); B.posing = (B.posing || []).filter(x => x !== q); let there; const arr = new Promise(r => { there = r; }); send(B, q, [[0.35, -10.2], [1.0, -8.6]], 1.75, () => there()); if (B.skip) { B.move = B.move.filter(m => m.q !== q); there(); } await Promise.race([arr, w(3)]);
        if (!B.skip) { B.poseAt = [-3.2, -6.4]; B.posing = [q]; flash(); if (i % 3 === 1) rt.bubble(pick(L.photo), ph.obj, 1.6); q.p.act(pick(["wave", "bow", "thanks"])); const line = Array.isArray(W.hi) ? pick(W.hi) : W.hi; await w(i % 3 === 1 ? 1.65 : 0.35);          // (one at a time: the photographer first)
        q.gaTalk = true; rt.bubble(line, q.p.obj, 2.7, { hold: true }); babble(line, { f: 190 + (i * 37) % 160, size: 1 }, 1.8); await w(2.3); q.gaTalk = false; }
        if (!B.skip && greetAt.includes(i)) { const k = NG.force.greet != null ? NG.force.greet : await rt.choose("Lulu", L.greet, L.greetOpts, { emoji: "🥂" }); if (rt.disposed) return; if (k >= 0) { const kind = ["warm", "rude", "who"][k]; (p.greet || (p.greet = {}))[q.gid] = kind; rt.lulu.act(["wave", "shrug", "facepalm"][k]); rt.bubble(pick(L.greetSay[kind]), q.p.obj, 2.3, { hold: true }); q.p.act(["thanks", "no", "facepalm"][k]); await w(1.9); } }
        B.posing = []; const t = p.seat[i], at = seatAt(t, B.chair.get(q.gid)); if (B.skip) sit(B, q); else send(B, q, wayTo(at), 1.9, () => sit(B, q)); B.mood.shown = Math.max(B.mood.shown, (i + 1) / p.ids.length);
    }
    B.posing = null; for (const q of B.guests.values()) if (B.skip && q.stunt) { B.move = B.move.filter(m => m.q !== q); sit(B, q); } B.mood.shown = 1; for (let i = 0; i < 30 && B.move.length && !NG.fast; i++) await rt.wait(0.2); for (const q of B.guests.values()) if (q.stunt) { B.move = B.move.filter(m => m.q !== q); sit(B, q); }
    if (rt.disposed) return; done = true; await mode;
    // who sent regrets
    const pl = rt.byId.planner; if (p.regrets.length) { pl.p.obj.position.set(1.1, 0, -5.2); pl.p.obj.rotation.y = -0.6; shot(rt, [-1.7, 1.6, -3.2], [1.1, 1.15, -5.6], 44); await rt.say(PLANNER.name, p.soon ? L.soon : L.regrets, Object.assign({ person: pl }, P)); for (const id of p.regrets.slice(0, 3)) { if (rt.disposed) return; const W = who(id); await rt.say(W.name + " (a card)", W.no, { emoji: "💌", noPerson: true }); } }
    if (rt.disposed) return; await rt.say(PLANNER.name, L.dinner, Object.assign({ person: pl }, P)); if (rt.disposed) return; const o = rt.lulu.obj; o.position.set(0, 0, -4.3); o.rotation.y = 0; shot(rt, null); try { ctx.cam.free.recentre(0); } catch (e) { /* */ } B.phase = "dinner"; note("dinner", {}); mutter(rt, B);
}
/** Dinner: what people say to their plates (and to whom they shouldn't). */
function mutter(rt, B) { B.mut = (B.mut || 0) + 1; rt.every(3.4, 5.6, r => { if (!/dinner|visit/.test(B.phase) || r.busy) return; const L0 = r.lulu.obj.position, near = [...B.guests.values()].filter(q => !q.stunt).sort((a, b) => dist(a, L0) - dist(b, L0)).slice(0, 5), q = pick(near.filter(q => q !== B.mutBy)) || near[0]; if (q) { B.mutBy = q; q.grum = (q.grum | 0) + 1; r.bubble((q.grum % 3 === 1 && grumble(B, q)) || pick(q.who.eat), q.p.obj, 2.9); q.p.act(pick(["eat", "gab", "nod", "drink"])); } }, { first: 1.6, gate: false }); }
const dist = (q, o) => Math.hypot(q.p.obj.position.x - o.x, q.p.obj.position.z - o.z);
const J = B => R.judge(B.p.ids, B.p.seat, B.p.feuds, B.p.likes);
/** Somebody next to the wrong person says so under his breath. */
function grumble(B, q) { const j = J(B), f = j.bad.find(f => f.a === q.gid || f.b === q.gid); if (f) return `*to the salad* ${f.a === q.gid ? f.say[0] : f.say[1]}`; const g = j.grumps.find(g => g.id === q.gid); return g ? pick([`Whose idea was this table?`, `Is it me, or is it ${TABLES[g.t].name}?`]) : null; }

function hots(rt, B) {
    const at = () => B.phase === "dinner", here = () => /dinner|visit/.test(B.phase); rt.hot({ id: "gaPlan", x: 0.9, z: -5.4, r: 1.5, who: "planner", label: L.back, enabled: () => B.phase === "chart" && !!B.faces, action: r => { r.busy = false; return begin(r); } });
    AT.forEach(([x, z], t) => rt.hot({ id: "gaT" + t, x: x * 0.52, z, r: 1.35, label: L.table, enabled: here, action: r => ask(r, B, t) }));
    rt.hot({ id: "gaMic", x: MIC.x, z: STAGE.z - 0.9, r: 1.5, label: L.mic, enabled: at, action: r => speech(r, B) });
    rt.hot({ id: "gaIce", x: ICE.x + 0.9, z: ICE.z - 0.9, r: 1.3, label: L.iceL, enabled: () => here() || B.phase === "after", action: r => { const k = B.melt < 0.34 ? 0 : B.melt < 0.75 ? 1 : 2; return r.say("Somebody with a glass", fill(pick(L.iceSay[k]), { name: who(B.p.melt).name }), { emoji: "🧊", noPerson: true }); } });
    rt.hot({ id: "gaBand", x: B.band.x, z: B.band.z, r: 1.3, label: L.bandL, enabled: here, action: r => { B.music = B.music > 1 ? 1 : 2; return r.say("The band", pick(L.bandSays), { emoji: "🎺", person: r.byId.band0 }); } });
}
/** ✋ a table: somebody there tells her how it's going. */
async function ask(rt, B, t) {
    const L_ = B.p.ids.filter((_, i) => B.p.seat[i] === t), k = B.talked[t] = (B.talked[t] | 0) + 1, id = L_[(k - 1) % L_.length], q = B.guests.get(id), W = q.who; q.p.lookAt(rt.lulu.obj.position.x, rt.lulu.obj.position.z, 4);
    const line = id === "ima" && k < 3 ? L.foil[k - 1] : grumble(B, q) || pick(W.eat); await rt.say(W.name, line.replace(/^\*to the salad\* /, ""), { emoji: "🍽️", person: q });
}

// ── 👯 a friend's evening, and the table for friends ──
const FT = { x: 1.7, z: 6.7 }, FS = [[-1.0, 0.45], [1.0, 0.45], [-0.62, -0.95], [0.62, -0.95], [0, -1.12], [0, 1.1]];
/** A small table by the stage with a card on it: whoever of her group is here sits down there (a real chair, everybody sees it). */
function theirTable(rt, B, Lk) {
    const M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })), cl = M(Lk.cloth), gold = M(Lk.trim), add = (g, m, x, y, z) => { const o = new THREE.Mesh(rt.own(g), m); o.position.set(FT.x + x, y, FT.z + z); rt.add(o); return o; }; add(new THREE.CylinderGeometry(0.62, 0.7, 0.73, 20), cl, 0, 0.385, 0); add(new THREE.CylinderGeometry(0.26, 0.26, 0.01, 14), gold, 0, 0.756, 0); for (const [x, z] of FS) { add(new THREE.BoxGeometry(0.38, 0.05, 0.38), gold, x, 0.445, z); add(new THREE.BoxGeometry(0.3, 0.42, 0.3), gold, x, 0.21, z).scale.set(0.8, 1, 0.8); const b = add(new THREE.BoxGeometry(0.4, 0.46, 0.04), gold, x * 1.19, 0.72, z * 1.19); b.rotation.y = Math.atan2(-x, -z); }
    const card = canvasPlane(rt.set, 0.42, 0.24, (g, w, h) => { g.fillStyle = "#FFF8EA"; g.fillRect(0, 0, w, h); text(g, "LULU'S", w / 2, h * 0.32, h * 0.34, "#E91E63", w - 16); text(g, "FRIENDS", w / 2, h * 0.7, h * 0.34, "#2B1B2E", w - 16); }, { px: 256, double: true }); card.mesh.position.set(FT.x, 0.88, FT.z); card.mesh.rotation.y = Math.PI; rt.add(card.mesh); rt.cols.push({ id: "friends", x0: FT.x - 0.6, x1: FT.x + 0.6, z0: FT.z - 0.6, z1: FT.z + 0.6, on: true });
    rt.hot({ id: "gaSit", x: FT.x, z: FT.z - 1.0, r: 1.8, label: L.seat, enabled: () => /dinner|visit/.test(B.phase) && !B.fight, action: async r => {
        const o = r.lulu.obj, M_ = FR.friendsIn(), s = FS.find(([x, z]) => !M_.some(m => Math.hypot(m.x - FT.x - x, m.z - FT.z - z) < 0.45)) || FS[0]; o.position.set(FT.x + s[0], 0.02, FT.z + s[1]); o.rotation.y = Math.atan2(-s[0], -s[1]); r.faceTo = null; r.luluPose = { sit: true }; if (!B.friend) { B.friend = true; note("friendsTable", { n: M_.length }); } let eat = 3;
        await r.runMode({ up: true, orbit: true, update(_, dt, Pr) { if ((eat -= dt) < 0) { eat = 4 + Math.random() * 4; r.lulu.act(pick(["eat", "drink", "clap"])); } r.luluPose = { sit: true }; return !!Pr.back || !!B.fight || !/dinner|visit/.test(B.phase); } }); if (r.disposed) return; r.luluPose = null; o.position.set(FT.x + s[0] * 1.6, 0, FT.z + s[1] * 1.6);
    } });
}
/** At a friend's: what happens there happens here (her words, the two who stand up, the end). */
function follow(rt, B, dt) {
    if ((B.fT = (B.fT || 0) - dt) > 0 || B.phase === "after") return; B.fT = 0.4; const n = FR.now(); if (!n) { if ((B.quiet = (B.quiet | 0) + 1) > 12) { B.phase = "after"; rt.bubble(L.guestEnd, rt.byId.planner.p.obj, 3.4, { hold: true }); home(rt, B); } return; } B.quiet = 0; if (n.n === (B.seenAct | 0) || !n.n || B.fight) return; const first = B.seenAct == null; B.seenAct = n.n; if (first && n.k !== "e" && n.k !== "f") return;
    if (n.k === "s") { const k = ["open", "mid", "end"][n.a[0] | 0], q = k && SPEECH[k][n.a[1] | 0]; if (!q) return; const m = FR.friendsIn().find(x => x.uid === B.guest.uid); rt.bubble(fill(q[1], { c: cause(B.p.cause).name }), new THREE.Vector3(m ? m.x : MIC.x, STAGE.y + 1.9, m ? m.z : MIC.z), 4.6, { hold: true }); const Q = [...B.guests.values()].filter(x => !x.stunt), z = pick(Q); rt.timers.push({ once: true, t: 3, gate: false, fn: () => { if (rt.disposed || B.fight) return; if (q[0] === "them") { applause(2, 0.3); B.mood.clap = 1; } else B.mood.laugh = 0.7; if (z) rt.bubble(pick(ROOMSAYS[q[0]]), z.p.obj, 2.2); } }); }
    else if (n.k === "f") theirFight(rt, B, n.a).catch(e => fail("their fight", e)); else if (n.k === "e") { B.phase = "after"; if (n.a[0] === "boring") rt.bubble(L.boring[0], pick([...B.guests.values()]).p.obj, 2); rt.timers.push({ once: true, t: 5, gate: false, fn: () => { if (!rt.disposed) { rt.bubble(L.guestEnd, rt.byId.planner.p.obj, 3.4, { hold: true }); home(rt, B); } } }); }
}
async function theirFight(rt, B, [a, b, kind]) {
    const p = B.p; if (!p.ids.includes(a) || !p.ids.includes(b) || !/^(spat|brawl)$/.test(kind)) return; const V = { kind, spark: Object.assign({ say: ["…", "…"] }, p.feuds.find(f => (f.a === a && f.b === b) || (f.a === b && f.b === a)) || { a, b, say: ["You still have my cake on you.", "I'm keeping it. It's EVIDENCE."] }, { t: p.seat[p.ids.indexOf(a)] }) };
    B.fight = { V }; await rt.wait(0.1); const N = B.fight = fighters(rt, B, V, R.brawlers(p.ids, p.seat, J(B), V)); N.pulled = FR.pulled; rt.busy = true; try { await fight(rt, N); } finally { B.fight = null; if (!rt.disposed) { shot(rt, null); rt.busy = false; } }
}
// ── 🎤 her speech ──
const SAYS = { open: ["Thank you for coming to see me", "I know everybody in this room", "It isn't about me. It's about…"], mid: ["When I was little…", "Some of you haven't talked for years…", "Every day, somewhere…"], end: ["To the woman in the ice!", "Say one nice thing to each other", "About that envelope…"] };
async function speech(rt, B) {
    const p = B.p, c = cause(p.cause), w = waiter(rt, B), o = rt.lulu.obj, sp = B.speech = {}; B.phase = "speech"; B.skip = false; B.mood.hush = 1; note("speech", {});
    await new Promise(r => dissolve(() => { o.position.set(MIC.x, STAGE.y + BOX, MIC.z); o.rotation.y = Math.PI; rt.faceTo = null; rt.lock = true; shot(rt, [MIC.x + 1.3, 1.95, 6.7], [MIC.x + 0.2, up() ? 1.3 : 1.18, MIC.z], 40, true); r(); })); snd("squeak"); await w(0.7);
    for (const [i, k] of ["open", "mid", "end"].entries()) {
        const n = NG.force.speech ? SPEECH[k].findIndex(s => s[0] === NG.force.speech[i]) : await rt.choose("Lulu", L.speech[k], SAYS[k], { emoji: "🎤", person: rt.lulu }); if (rt.disposed) return; const [tag, line] = SPEECH[k][n < 0 ? 0 : n]; sp[tag] = (sp[tag] | 0) + 1; FR.act("s", i, Math.max(0, n)); rt.luluPose = { talk: true }; if (rt.lulu.act) rt.lulu.act(["wave", "point", "bow"][i]);
        if (!NG.fast) await rt.say("Lulu", fill(line, { c: c.name }), { emoji: "🎤", person: rt.lulu }); if (rt.disposed) return; rt.luluPose = null;
        // the room: a table that heard itself in it
        const j = J(B), hot = tag === "them" && j.bad.find(f => !(who(f.a).fam || who(f.b).fam)), t = hot ? hot.t : (i * 2 + p.ids.length + n) % 4; look(rt, t); const Q = p.ids.filter((_, s) => p.seat[s] === t).map(id => B.guests.get(id)), q = hot ? B.guests.get(hot.a) : pick(Q);
        if (tag === "them") { applause(2, 0.3); B.mood.clap = 1; } else if (tag === "me") { SFX.wah && i === 2 && SFX.wah(); if (i !== 2) crowdLaugh(1.2, 0.3); B.mood.laugh = 0.7; } else SFX.squeak(); rt.bubble(pick(ROOMSAYS[tag]), q.p.obj, 2.4, { hold: true }); q.p.act(tag === "them" ? "thanks" : tag === "me" ? "sigh" : "shrug"); await w(2.4); if (i < 2) shot(rt, [MIC.x + (i ? -1.5 : 1.1), 1.9, 6.9], [MIC.x + 0.1, up() ? 1.3 : 1.18, MIC.z], 40);
    }
    if (rt.disposed) return; await rt.say(PLANNER.name, L.booed, { emoji: "☕", noPerson: true }); if (rt.disposed) return; await hammer(rt, B); if (rt.disposed) return; rt.lock = false; o.position.set(-0.1, 0, STAGE.z - 1.2); o.rotation.y = Math.PI; B.mood.hush = 0; await verdict(rt, B);
}
/** 🔨 Over her shoulder: the lectern, the thing on its stand, the whole room with its hands in its lap. */
async function hammer(rt, B) {
    const pl = rt.byId.planner, w = waiter(rt, B), o = rt.lulu.obj; if (!NG.fast) await rt.say(PLANNER.name, BID.go, Object.assign({ person: pl }, P)); if (rt.disposed) return; B.phase = "auction"; await new Promise(r => dissolve(() => { o.position.set(MIC.x, STAGE.y + BOX, MIC.z); o.rotation.y = Math.PI; pl.p.obj.position.set(-0.2, 0, 7.6); pl.p.obj.rotation.y = 0; shot(rt, up() ? [MIC.x + 0.1, 2.9, 11.65] : [MIC.x - 0.55, 2.7, 12.75], up() ? [MIC.x + 1.5, 0.95, 4] : [MIC.x + 1.25, 0.9, 4], 46, true); r(); })); document.body.classList.add("ga-show"); B.mood.hush = 1;
    const A = B.bids = await auction(rt, { seed: B.p.seed, bidders: () => [...B.guests.values()].filter(q => !q.stunt && B.p.seat[B.p.ids.indexOf(q.gid)] >= 2), hammer: () => rt.lulu.act("place"), fast: NG.fast, waiter: w }); note("auction", A); emit("gala:auction", { sum: A.sum, hers: A.hers });
}
function look(rt, t) { const [x, z] = AT[t], s = Math.sign(x); const k = up() ? 1.3 : 1; shot(rt, [x - s * 3.4 * k, 2.15 * (up() ? 1.12 : 1), z - 2.5 * k], [x, up() ? 0.95 : 0.82, z], 42); }

// ── what the chart was worth ──
/** What fight.js needs to know of this room. */
function fighters(rt, B, V, list) { const p = B.p; return { V, list, rec: id => B.guests.get(id), mood: B.mood, band: B.band, shot: (e, l, f) => { shot(rt, e, l, f); if (!e) try { const o = rt.lulu.obj; o.position.set(0.1, 0, Math.min(8.2, B.fight.D.z + 4.4)); o.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; } catch (x) { /* */ } }, louder: () => { B.music = 2; const b = rt.byId.band0; if (b) rt.bubble(pick(L.louderSay), b.p.obj, 2.2, { hold: true }); snd("bell"); }, seatOf: id => seatAt(p.seat[p.ids.indexOf(id)], B.chair.get(id)), bystander: () => { const Q = [...B.guests.values()].filter(q => !q.stunt && !q.fam && !(V.spark && (q.gid === V.spark.a || q.gid === V.spark.b))); return Q.length ? pick(Q) : null; } }; }
async function verdict(rt, B) {
    const p = B.p, w = waiter(rt, B), j = J(B), V = R.verdict(j, B.speech), rnd = R.dice(p.seed ^ 0x3c), res = { V, pulled: 0, hers: false, inIt: [] }; B.res = res; B.phase = "verdict"; note("verdict", { kind: V.kind });
    // a scene at the family's table first: with food, not fists
    if (V.scene) { look(rt, V.scene.t); for (const [k, id] of [[0, V.scene.a], [1, V.scene.b]]) { const q = B.guests.get(id); q.p.act(k ? "flinch" : "point"); rt.bubble(V.scene.say[k], q.p.obj, 2.8, { hold: true }); await w(2.7); if (rt.disposed) return; } }
    if (V.kind === "spat" || V.kind === "brawl") {
        rt.busy = true; const pl = rt.byId.planner; rt.bubble(fill(L.spark, { t: ["one", "two", "three", "four"][V.spark.t] }), pl.p.obj, 1.8); const list = R.brawlers(p.ids, p.seat, j, V), N = B.fight = fighters(rt, B, V, list);
        emit("gala:fight", { a: V.spark.a, b: V.spark.b, kind: V.kind }); FR.act("f", V.spark.a, V.spark.b, V.kind); const F = await fight(rt, N); if (rt.disposed) return; Object.assign(res, F); B.fight = null; shot(rt, null); rt.busy = true; await w(0.8);
    } else if (V.kind === "brink") {
        look(rt, V.spark.t); const a = B.guests.get(V.spark.a), b = B.guests.get(V.spark.b); a.p.act("point"); rt.bubble(V.spark.say[0], a.p.obj, 2.4, { hold: true }); await w(2.4); rt.bubble(V.spark.say[1], b.p.obj, 2.4, { hold: true }); await w(2.6); B.mood.hush = 1; await w(1.0); a.p.act("sigh"); rt.bubble(L.brink[0], a.p.obj, 2.2, { hold: true }); await w(2.2); b.p.act("thanks"); rt.bubble(L.brink[1 + (p.seed & 1)], b.p.obj, 2.4, { hold: true }); await w(1.2); applause(3, 0.4); B.mood.clap = 1.5; await w(1.6);
    } else {
        if (j.grumps.length) { const g = j.grumps[0], q = B.guests.get(g.id); look(rt, g.t); q.p.act("no"); rt.bubble(g.why.length < 90 ? g.why : "No. I'm sorry. No.", q.p.obj, 2.8, { hold: true }); await w(2.6); if (rt.disposed) return; send(B, q, wayTo({ x: q.p.obj.position.x, z: q.p.obj.position.z }).reverse().concat([[0, -13.2]]), 2.2, () => { q.p.obj.visible = false; }); await w(1.8); await rt.say(PLANNER.name, fill(L.grump, { t: { kitchen: "door", exit: "draft", band: "tuba", ice: "drip" }[TABLES[g.t].id] }), { emoji: "📋", person: rt.byId.planner }); }
        if (V.kind === "boring") { B.music = 0; for (let i = 0; i < L.boring.length; i++) { const t = [0, 1, 3, 2][i % 4]; if (i % 2 === 0) look(rt, t); const Q = p.ids.filter((_, s) => p.seat[s] === t).map(id => B.guests.get(id)), q = Q[i % Q.length]; rt.bubble(L.boring[i], q.p.obj, 1.9, { hold: true }); q.p.act(["nod", "yawn", "sigh", "look"][i % 4]); await w(1.75); if (rt.disposed) return; } B.music = 1; await rt.say(PLANNER.name, L.boringEnd, Object.assign({ person: rt.byId.planner }, P)); }
    }
    if (rt.disposed) return; await theBill(rt, B, rnd);
}

// ── 🧾 the little more ──
async function theBill(rt, B, rnd) {
    const p = B.p, V = B.res.V, c = cause(p.cause), pl = rt.byId.planner, o = rt.lulu.obj, w = waiter(rt, B); B.phase = "bill"; FR.act("e", V.kind); rt.busy = true; await new Promise(r => dissolve(() => { o.position.set(0.1, 0, -4.2); o.rotation.y = 0.4; pl.p.obj.position.set(1.15, 0, -3.3); pl.p.obj.rotation.y = -2.2; const m = rt.byId.causeman.p.obj; m.position.set(-1.1, 0, -2.9); m.rotation.y = 2.5; shot(rt, null); try { ctx.cam.free.recentre(0.4); } catch (e) { /* */ } r(); }));
    const gone = B.mimi ? B.mimi.took.length : 0, n = R.raised(p.seed, B.speech, B.bids ? B.bids.sum : 0), bill = R.bill(p, V.kind, p.seed, gone); B.bill = bill; const say = (t, x = {}) => rt.say(PLANNER.name, t, Object.assign({ person: pl }, P, x));
    await say(L.bill); if (rt.disposed) return; let i = NG.fast ? 0 : await rt.choose(PLANNER.name, `${bill.due.toLocaleString("en-US")} coins.`, L.billOpts(bill.due.toLocaleString("en-US")), Object.assign({ person: pl }, P)); if (rt.disposed) return;
    if (i === 1) { for (let k = 0; k < bill.rows.length; k += 3) { await say(bill.rows.slice(k, k + 3).map(r => `${r[0]}: ${r[1].toLocaleString("en-US")}`).join(" · ")); if (rt.disposed) return; } }
    const short = bill.due - Math.min(wallet.coins, bill.due); let how = "paid"; if (short > 0) { const t = L.billShort, k = NG.fast ? 0 : await rt.choose(PLANNER.name, fill(t[0], { h: (bill.due - short).toLocaleString("en-US"), n: short.toLocaleString("en-US") }), t[1], Object.assign({ person: pl }, P)); if (rt.disposed) return; how = k === 1 ? "sink" : "owed"; }
    payBill(bill.due, how); B.settled = true; if (how === "sink") { await new Promise(r => dissolve(r)); snd("splat"); await say(L.sink, { emoji: "🍽️" }); } if (rt.disposed) return;
    await say(fill(L.raised(n, c.short), {})); if (rt.disposed) return; await rt.say(c.man, fill(c.thanks, { n }), { emoji: "🙏".length ? "💚" : "", person: rt.byId.causeman }); if (rt.disposed) return; B.mood.clap = 1; applause(2.5, 0.3);
    const mem = R.remember(V, B.res.inIt, B.res.pulled, rnd); settle({ kind: V.kind, a: V.spark && V.spark.a, b: V.spark && V.spark.b, n, cost: bill.total, mem, pulled: B.res.pulled, hers: B.res.hers, melt: B.melt >= 0.7, bought: B.bids ? B.bids.hers : 0, mimi: gone, coat: B.mimi && B.mimi.answer }); if (!rt.disposed) await say(L.done); if (rt.disposed) return; B.phase = "after"; rt.busy = false; shot(rt, null); await w(0.1); home(rt, B);
}
/** They go home, by twos and threes, with swans. */
function home(rt, B) { let i = 0; for (const q of B.guests.values()) { if (q.stunt) continue; const k = i++; rt.timers.push({ once: true, t: 3 + k * 1.5, gate: false, fn: () => { if (rt.disposed || q.stunt) return; if (k % 3 === 0) rt.bubble(pick(["Lovely. Where's my coat?", "I took a swan. I took two.", "Same time next year? No? Good."]), q.p.obj, 2.2); send(B, q, wayTo({ x: q.p.obj.position.x, z: q.p.obj.position.z }).reverse().concat([[0, -13.2]]), 1.6, () => { q.p.obj.visible = false; }); } }); } }

defineInterior({
    id: ROOM, name: "The Gala", short: "the gala", emoji: "🥂", title: "🥂 AN EVENING FOR LULU", tagline: "in honor of Lulu, by Lulu", needs: () => !!(S.cur || FR.FR.guest), privateHome: true,
    model: "gala_kit", models: ["npcMan", "npcWoman", "imaPerson", "avigailPerson", "luluPerson"], music: "../story-relax.mp3", light: "indoor", sky: "#1A1016", ceil: RM.H - 0.3, cam: { dist: 5.4, height: 2.7 },
    build(rt) { try { build(rt); } catch (e) { fail("build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick", e); } },
    dispose(rt) { closeChart(); hideBid(); FR.heard(null); { const b0 = rt.data.ga; if (b0 && b0.guest) FR.gone(); else FR.publish(null); } document.body.classList.remove("ga-show"); const B = rt.data.ga; NG.rt = null; if (!B) return; try { if (B.mimi) B.mimi.stop(); unthin(rt); } catch (e) { /* gone */ } try { if (B.fight && B.fight.stopFight) B.fight.stopFight(); } catch (e) { /* gone */ } for (const k of ["man", "woman"]) if (B.Q && B.Q.H[k] && B.Q.H[k].dispose) B.Q.H[k].dispose(); if (B.ice) B.ice.dispose(); rt.data.ga = null; if (!B.guest && B.phase !== "chart" && B.phase !== "charting" && !B.settled) { const b = R.bill(B.p, "left", B.p.seed); payBill(b.due, "left"); settle({ kind: "left", n: R.raised(B.p.seed, B.speech), cost: b.total, mem: {} }); } },
});
export { begin, speech, carpet, J };
