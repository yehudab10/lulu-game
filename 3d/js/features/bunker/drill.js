// features/bunker/drill.js — 🚨 THE DRILL AND THE FALSE ALARM (roadmap 101, step 3): an evening underground, played. Everybody on her list comes through the round door; Mendy
// counts (somebody's missing); then there's a noise that isn't his whistle. Things happen to eleven people with one bathroom. It's Mr. Fleisher's leaf blower: she can see it
// through the periscope or a crack of the lid, and tell them, or keep it to herself; or it's morning and he knocks. She can always go up. Three of them won't.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { tone, noise } from "../interiors/fx.js";
import { rumble } from "../../input.js";
import * as Scope from "./scope.js";
import { walkOff } from "./list.js";
import { lowTier } from "../interiors/dress.js";
import { SV, LS, R, pick, fill, saveSoon } from "./state.js";
import { Bag } from "./kit.js";
import { put, W, D as DEEP, HALL, CELLAR, CINE, LANE } from "./walls.js";
import { D, INCIDENTS, STAY, STAYL } from "./drilldata.js";
import { MENDY } from "./data.js";

const P2 = Math.PI / 2, T = { x: -0.7, z: 0.5 }, seat = i => { const a = i * P2 + 0.7; return [T.x + Math.sin(a) * 1.15, T.z + Math.cos(a) * 1.15, a + Math.PI, 1]; };
/** Where people settle: [x, z, facing, sitting]. */
const AT = [seat(0), seat(1), seat(2), [-3.95, 1.7, -P2], [3.95, -3.3, Math.PI], [3.7, -2.3, Math.PI], [1.3, 3.25, 0.2], [-2.5, 3.2, 0.3], [-3.0, -3.2, Math.PI], [3.5, 2.9, -2.3], [seat(3)[0], seat(3)[1], seat(3)[2], 1]];
const HIDE = { cellar: [CELLAR.x1 - 1.1, CELLAR.z1 - 1.0, -2.2], cinema: [CINE.x1 - 1.6, CINE.z0 + 1.0, -1.2], lane: [LANE.x + 0.9, 3.6, Math.PI], bath: [4.28, -DEEP + 0.5, 0], cupboard: [-4.2, -DEEP + 0.9, 0.5] };
const keyOf = g => g.key, opOf = (rt, rec) => ({ emoji: rec.g.emoji || "🛏️", color: rec.g.look ? rec.g.look.Top : "#4E6B3A", person: rec });
export const max = () => (lowTier() ? 7 : 10);
/** The models tonight needs. */
export const need = () => [...new Set(R.bodies(LS, max()).map(keyOf))];

function go(rec, path, sp = 2.1, then = null) { rec.pose = {}; rec.collide = false; rec.moving = true; rec.post = (q, dt) => { const g = path[0], o = q.obj.position; if (!g) { rec.moving = false; rec.post = null; if (then) then(); return; } const dx = g[0] - o.x, dz = g[1] - o.z, d = Math.hypot(dx, dz); if (d < 0.08) { path.shift(); return; } const s = Math.min(d, dt * sp); o.x += dx / d * s; o.z += dz / d * s; const w = Math.atan2(dx, dz), a = w - q.obj.rotation.y; q.obj.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); }; }
const via = (x, z) => [[0, -6.6], [0, -4.0], x < -1 ? [-2.7, -1.9] : x > 2.8 ? [1.4, -2.7] : [1.4, -1.0], ...(z > 1.6 ? [x < -1 ? [-2.7, 1.8] : [1.5, 2.3]] : []), [x, z]];
function settle(rec, s) { rec.p.obj.rotation.y = s[2]; rec.pose = s[3] ? { sit: true } : {}; rec.home = { x: s[0], z: s[1], ry: s[2] }; }

/** Before the room is shown: the people, still up the ladder. */
export function people(rt) {
    const L = R.bodies(LS, max()), E = rt.data.E = { L: [], calm: 0, how: "", alarm: false, over: false, t: 0, hum: 0, n: LS.drills }; rt.lulu.obj.position.set(0.9, 0, -2.5); rt.lulu.obj.rotation.y = Math.PI + 0.35;
    L.forEach((g, i) => { const rec = rt.person("d_" + g.id, g.key, { x: (i % 2 - 0.5) * 0.7, z: HALL.z0 + 0.8, ry: 0 }, { name: g.short || g.name, colors: /^npc/.test(g.key) ? g.look : null, collide: false, r: 0.3 }); rec.g = g; rec.p.obj.visible = false; rec.at = AT[i % AT.length]; E.L.push(rec); });
    const m = rt.person("mendy", MENDY.key, { x: 2.0, z: -3.6, ry: Math.PI + 0.6 }, { name: MENDY.name, colors: MENDY.colors }); m.g = { look: MENDY.colors, emoji: MENDY.emoji }; E.mendy = m; E.red = rt.pointLight("alarm", "#FF3B2F", 0, 13); E.red.position.set(0, 3.0, -1.0); const b = new Bag(); b.cyl(0.13, 0.16, 0.08, "#33403D", 0, -0.12, 0, {}, 12); b.ball(0.13, "#FF4A3A", 0, 0, 0, { m: "glow", sy: 1.15 }, 12); b.box(0.05, 0.2, 0.02, "#FFE3D8", 0, 0.01, 0.125, { m: "glow" }); E.bulb = put(rt, b, "BunkerBeacon", "other", false); E.bulb.position.set(-1.35, 2.72, -DEEP + 0.24); E.bulb.visible = false; return E;
}
/** The evening itself. */
export async function run(rt) {
    const E = rt.data.E, gone = () => rt.disposed || E.over, M = (t, s = 3.4) => rt.bubble(t, E.mendy.p.obj, Math.max(s, t.length / 16), { hold: true }), v = { n: E.L.length + 1, m: E.L.length, a: Math.max(2, E.L.length - 1), b: E.L.length };
    // in they come
    const miss = E.L.length > 4 ? E.L.find(q => q.g.id === "hershel") || E.L[(E.n * 3 + 2) % E.L.length] : null, where = miss && (miss.g.id === "hershel" && LS.did.hershel === "bath" ? "bath" : ["cellar", "lane", "cinema"].filter(p => SV.parts.includes(p)).concat(["cupboard"])[E.n % (1 + ["cellar", "lane", "cinema"].filter(p => SV.parts.includes(p)).length)]);
    await rt.wait(0.8); for (const [i, q] of E.L.entries()) { if (gone()) return; if (q === miss) { const h = HIDE[where]; q.p.obj.position.set(h[0], 0, h[1]); q.p.obj.rotation.y = h[2]; q.p.obj.visible = where !== "bath" && where !== "cupboard"; continue; } q.p.obj.visible = true; tone(300 + i * 30, 0.05, "triangle", 0.05); go(q, via(q.at[0], q.at[1]), 2.3, () => settle(q, q.at)); const l = D.come[q.g.id] || (q.g.tenant ? D.come.t : ""); if (l && i % 2 === (E.n & 1)) rt.timers.push({ once: true, t: 2.4, gate: false, fn: () => { if (!rt.disposed && !E.over) rt.bubble(l, q.p.obj, Math.max(2.6, l.length / 17)); } }); await rt.wait(1.5); }
    await till(rt, () => E.L.every(q => !q.moving), 14); if (gone()) return;
    // COUNT!
    tone(2300, 0.5, "square", 0.05, 2500); noise(0.4, 0.06, 5200); rumble(0.2, 0.4, 200); E.mendy.p.act("cheer"); M(D.whistle, 1.8); await rt.wait(2.0); if (gone()) return;
    if (miss) { M(fill(D.missing, v), 5); await seek(rt, E, miss, where); if (gone()) return; }
    M(fill(D.all, v), 4.5); for (const q of E.L) q.p.act("clap"); await rt.wait(4.6); if (gone()) return;
    // …that isn't the whistle
    E.alarm = true; rumble(0.5, 0.3, 700); for (const q of E.L) { q.p.act("look"); } M(D.hum[1], 3.4); await rt.wait(3.6); if (gone()) return; for (const [i, q] of E.L.entries()) if (i % 2) q.p.act("hide"); rt.data.opening = false; M(D.hum[2], 3.6); await rt.wait(3.8); if (gone()) return; M(D.shut, 3); const a = pick(E.L); rt.bubble(pick(D.panic), a.p.obj, 3); eyes(rt, E, v); await rt.wait(3.2);
    // the evening
    for (const q of R.plan(INCIDENTS, LS.on.filter(id => rt.byId["d_" + id]), SV.parts, E.n, 5)) { if (gone()) return; if (E.how === "told") break; await incident(rt, E, q.i, q.who.map(id => rt.byId["d_" + id])); if (gone() || E.how === "told") break; await rt.wait(E.how === "secret" ? 1.5 : 2.6); }
    if (gone()) return; await till(rt, () => !rt.busy && !rt.mode, 60); if (gone()) return; if (E.how !== "told") await morning(rt, E, M); if (rt.disposed || E.over) return; await end(rt, E, M);
}
const till = async (rt, f, s) => { for (let i = 0; i < s * 5 && !f() && !rt.disposed; i++) await rt.wait(0.2); };
/** Somebody's missing: she looks. The one who hides can't keep quiet. */
function seek(rt, E, miss, where) {
    const spots = [["cupboard", "bk_c1"], ["bath", "bk_c2"], ...["cellar", "cinema", "lane"].filter(p => SV.parts.includes(p)).map((p, i) => [p, "bk_c" + (3 + i)])], old = rt.hots; let left = 40, hint = 2.5; const ghost = new THREE.Object3D(); ghost.position.set(HIDE[where][0], 0.6, HIDE[where][1]); rt.add(ghost);
    return new Promise(res => {
        const done = () => { rt.hots = rt.hots.filter(h => !/^bk_c\d/.test(h.id)); miss.p.obj.visible = true; if (where === "bath" || where === "cupboard") { miss.p.obj.position.set(HIDE[where][0], 0, HIDE[where][1] + 0.7); } tone(660, 0.1, "square", 0.05, 990); miss.p.act("shrug"); const l = pick(D.found); rt.bubble(l, miss.p.obj, 3.4, { hold: true }); const p = miss.p.obj.position; go(miss, (where === "cellar" ? [[W + 0.6, -3.1], [3.4, -3.1]] : where === "cinema" ? [[W + 0.6, 2.3], [3.4, 2.3]] : where === "lane" ? [[LANE.x + 1.1, -3.1], [-3.6, -3.1]] : []).concat([[miss.at[0] + (p.x > 0 ? 0.2 : -0.2), miss.at[1]], [miss.at[0], miss.at[1]]]), 2.2, () => settle(miss, miss.at)); E.tick = null; rt.wait(2.2).then(res); };
        for (const [p, id] of spots) { const h = HIDE[p]; rt.hots.unshift(Object.assign({ r: p === "bath" || p === "cupboard" ? 1.25 : 1.7, x: h[0], z: h[1] + (p === "bath" || p === "cupboard" ? 0.75 : 0), id, label: D.look, action: async () => { rt.lulu.act("open"); tone(200, 0.18, "triangle", 0.06, 260); await rt.wait(0.5); if (rt.disposed) return; if (p === where) done(); else rt.bubble(pick(D.nobody), rt.lulu.obj, 2.2); } })); } void old;
        E.tick = dt => { left -= dt; hint -= dt; if (hint <= 0) { hint = 7; rt.bubble(D.hint, ghost, 2.4); tone(900, 0.05, "sine", 0.05, 700); } if (left <= 0) done(); };
    });
}
/** The two ways to find out what's humming. */
function eyes(rt, E, v) {
    const peek = async (g, slit) => { await Scope.look(rt, g, { only: "blow", slit }); if (rt.disposed || E.over || E.how) return; await rt.wait(0.2); await rt.say("Lulu", D.truth.seen[Math.min(E.n, D.truth.seen.length - 1)], { emoji: "🍂" }); const i = await rt.choose("Lulu", fill(D.truth.q, v), D.truth.a, { emoji: "🍂" }); if (rt.disposed || i < 0) return; E.how = i === 0 ? "told" : "secret"; if (i === 1) rt.bubble(D.truth.secret, rt.lulu.obj, 4); else if (E.skip) E.skip(); }; E.peek = peek;
    rt.hot({ id: "bk_lid", x: 0, z: HALL.z0 + 1.35, r: 0.95, label: D.up, enabled: () => E.alarm && !E.how && !E.over, action: async () => { rt.lulu.act("ladder", 1.2); for (let i = 0; i < 4; i++) rt.wait(i * 0.25).then(() => tone(420 + (i % 2) * 60, 0.05, "triangle", 0.05, 360)); await rt.wait(1.1); if (!rt.disposed) await peek(null, true); } });
}
/** Something with eleven people and one bathroom: they call her; not coming is an answer too. */
function incident(rt, E, I, who) {
    const [a, b = a] = who.filter(Boolean); if (!a) return Promise.resolve(); let left = 26, busy = false; const n0 = a.g.short || a.g.name;
    return new Promise(res => {
        const close = () => { E.tick = null; E.skip = null; rt.hots = rt.hots.filter(h => h !== hot); E.now = null; res(); }, hot = rt.hot({ id: "bk_inc", x: 0, z: 0, r: 2.0, who: a.id, track: true, label: `💬 ${n0}`, action: async () => {
            busy = true; const oa = opOf(rt, a), ob = opOf(rt, b), i = await rt.choose(n0, I.q, I.a.map(q => q.a), oa); if (rt.disposed) return; if (i < 0) { busy = false; return; } const A = I.a[i], who2 = A.by ? b : a; E.calm += A.d; E.did = (E.did || 0) + 1; if (A.act) for (const q of E.L) q.p.act(A.act); if (A.d < 0) who2.p.act("no"); await rt.say(who2.g.short || who2.g.name, A.r, A.by ? ob : oa); close();
        } }); E.now = I.id; E.skip = () => { if (!busy) close(); }; a.p.act("wave"); rt.bubble("Lulu!", a.p.obj, 2);
        E.tick = dt => { if (busy || rt.mode) return; const was = left; left -= dt; if (Math.floor(was / 6) !== Math.floor(left / 6)) { a.p.act("wave"); rt.bubble(left < 12 ? "LULU!" : "Lulu?", a.p.obj, 1.8); } if (left <= 0) { E.calm--; rt.bubble("Never mind. It solved itself. Badly.", a.p.obj, 3); close(); } };
    });
}
/** It got light, up there. Somebody knocks. */
async function morning(rt, E, M) {
    E.alarm = false; await rt.wait(1.6); if (rt.disposed || E.over) return; for (const q of E.L) q.p.act("look"); for (const k of [0, 0.3, 0.6]) rt.wait(k).then(() => noise(0.07, 0.2, 420)); const g = new THREE.Object3D(); g.position.set(0, 1.4, -DEEP + 0.4); rt.add(g); rt.data.opening = true; await rt.wait(1.4); if (rt.disposed) return; rt.bubble(D.morning[1], g, 5.4, { hold: true }); await rt.wait(5.6); if (rt.disposed) return; M(D.morning[2], 2.8); await rt.wait(3.0); if (rt.disposed) return; rt.bubble(D.morning[3], g, 4.6, { hold: true }); await rt.wait(4.2); if (rt.disposed) return; for (const q of E.L) q.p.act(E.how === "secret" ? "laugh" : "facepalm"); if (E.how === "secret" && E.L[0]) { rt.bubble(D.knew, E.L[0].p.obj, 5, { hold: true }); await rt.wait(5); } else E.how = "morning"; if (E.how === "secret") E.calm += 2;
}
async function end(rt, E, M) {
    E.alarm = false; if (E.how === "told") { rt.bubble(D.tell[0], rt.lulu.obj, 3.2); await rt.wait(3.0); if (rt.disposed) return; for (const q of E.L) q.p.act("shrug"); if (E.L[0]) rt.bubble(D.tell[1], E.L[0].p.obj, 2.6); await rt.wait(2.4); if (rt.disposed) return; }
    M(D.mendy, 4.2); await rt.wait(4.2); if (rt.disposed) return; const g = E.L.find(q => q.p.obj.visible); if (g) rt.bubble(pick(E.calm >= 2 ? D.good : D.bad), g.p.obj, 3.6); await rt.wait(2.6); if (rt.disposed) return; over(E, E.how);
    // up they go, one ladder; three stay where they are
    let i = 0; for (const q of E.L) { if (LS.stay[q.g.id]) continue; q.faceLulu = false; q.collide = false; const p = q.p.obj.position; walkOff(q, [[p.x < -1 ? -2.7 : 1.4, Math.min(p.z, -1.6)], [0, -3.8], [0, -6.6], [0, HALL.z0 + 0.8]], 0.4 + i++ * 1.0, true); } walkOff(E.mendy, [[0.6, -3.8], [0, -6.6], [0, HALL.z0 + 0.8]], 0.6 + i * 1.0, true); rt.hots = rt.hots.filter(h => h.id !== "bk_lid"); rt.data.goers = i + 1;
    const S = E.L.filter(q => LS.stay[q.g.id]); await rt.wait(3 + i * 0.9); if (rt.disposed || !S.length) return; for (const [k, q] of S.entries()) { if (rt.disposed) return; rt.bubble(D.stay[k % 3], q.p.obj, 4.4, { hold: true }); await rt.wait(3.6); } S.forEach(q => stayer(rt, q, q.g.id));
}
/** It counts: what they'll say about it upstairs, who stays, how they feel about her. */
function over(E, how) {
    if (E.over) return; E.over = true; E.alarm = false; LS.drills++; const up = how === "left" ? -1 : E.calm >= 2 ? 1 : E.calm <= -3 ? -1 : 0; for (const id of LS.on) if (up) LS.mood[id] = Math.max(-1, Math.min(2, (LS.mood[id] || 0) + up)); LS.stay = how === "left" ? {} : R.stayers(LS, SV.parts); LS.asked = 0; saveSoon(); emit("bunker:drill", { how, calm: E.calm, n: LS.drills, stay: Object.keys(LS.stay).length });
    if (how === "left" && ctx.phone && ctx.phone.inbox) { try { ctx.phone.inbox.post({ from: MENDY.name, emoji: MENDY.emoji, color: MENDY.color, msg: pick(D.left), thread: MENDY.name, need: true, about: "bunker" }); } catch (e) { /* */ } }
}
/** She goes up in the middle of it (she always may). */
export function leaving(rt) { const E = rt.data.E; if (E && !E.over && E.alarm) over(E, "left"); else if (E) E.over = true; }
/** The noise, the red lamp, the dust; a mode's clock. */
export function tick(rt, dt) {
    const E = rt.data.E; if (!E) return; E.t += dt; if (E.tick) E.tick(dt); const on = E.alarm && !E.over, u = (Math.sin(E.t * 0.8) + 1) / 2; E.hum += ((on ? 0.35 + u * 0.65 : 0) - E.hum) * Math.min(1, dt * 2); const lit = on && !E.how; E.red.intensity = lit ? 20 + Math.sin(E.t * 3.4) * 18 : 0; E.bulb.visible = lit && Math.sin(E.t * 3.4) > -0.5; E.bulb.rotation.y = E.t * 5; E.dim = (E.dim || 0) + ((lit ? 1 : 0) - (E.dim || 0)) * Math.min(1, dt * 3); rt.data.table.intensity = rt.data.tableI * (1 - 0.62 * E.dim); if (E.key == null) E.key = rt.set.keyLevel; rt.set.keyLevel = E.key * (1 - 0.45 * E.dim); rt.data.lamp.rotation.x = Math.sin(E.t * 21) * 0.02 * E.hum;
    if (E.hum > 0.08) { if (Math.floor(E.t * 7) !== Math.floor((E.t - dt) * 7)) { tone(66 + u * 14, 0.17, "triangle", 0.075 * E.hum, 60); noise(0.15, 0.016 * E.hum, 190); } if (Math.floor(E.t / 2.6) !== Math.floor((E.t - dt) / 2.6)) rt.burst({ x: (Math.random() - 0.5) * 6, y: 3.3, z: (Math.random() - 0.5) * 6 }, ["#C9BFA8", "#A89F8A"], 7, 0.35, 0.035, 1.6, 0, 2.2); }
}

// ── the ones who won't go ──
const SPOT = { film: [7.54, CINE.z0 + 3.2, P2, 1], bowl: [LANE.x + 1.15, -2.4, 0], view: [-2.75, -3.35, Math.PI], can: [-3.95, 1.0, -P2], ask: seat(2) };
/** On any other day: they're still here. */
export function stayed(rt) { for (const [id, how] of Object.entries(LS.stay)) { const g = R.guest(id, LS); if (!g) { delete LS.stay[id]; continue; } const s = SPOT[how] || SPOT.ask, rec = rt.person("d_" + id, g.key, { x: s[0], z: s[1], ry: s[2] }, { name: g.short || g.name, colors: /^npc/.test(g.key) ? g.look : null, pose: s[3] ? { sit: true } : {}, r: 0.32 }); rec.g = g; stayer(rt, rec, id); } }
export const needStay = () => [...new Set(Object.keys(LS.stay).map(id => R.guest(id, LS)).filter(Boolean).map(keyOf))];
function stayer(rt, rec, id) {
    const how = LS.stay[id], g = rec.g, op = opOf(rt, rec), n = g.short || g.name; if (!how) return; let k = 0; rt.hot({ id: "bk_stay_" + id, x: 0, z: 0, r: 1.7, who: rec.id, track: true, label: `💬 ${n}`, enabled: () => !!LS.stay[id], action: async () => {
        if (how === "ask") { const i = Math.min(LS.asked, 2); LS.asked++; saveSoon(); if (i < 2) return rt.say(n, STAY.ask.say[i], op); return coax(rt, "ask"); }
        await rt.say(n, STAY[how].say[k++ % 2], op); if (how !== "can" || rt.disposed) return; const i = await rt.choose(n, "…", [STAYL.take, "Stay, then"], op); if (i === 0) { rt.lulu.act("give"); coax(rt, "can"); }
    } });
}
/** What gets one of them up the ladder has just happened. */
export function coax(rt, how) {
    const id = R.coax(LS, how); if (!id) return false; saveSoon(); const rec = rt.byId["d_" + id]; if (rec && !rt.disposed) { const p = rec.p.obj.position; rec.p.act("nod"); rt.bubble(STAY[how].go, rec.p.obj, Math.max(4, STAY[how].go.length / 17), { hold: true }); rec.faceLulu = false; rec.collide = false; const path = (p.x > W ? [[CINE.x0 + 0.6, 1.0], [W, 2.3], [2.9, 1.6]] : p.x < -W ? [[LANE.x + 1.1, -3.1], [-3.4, -3.0]] : []).concat([[p.x < -1 || p.x < -W ? -2.7 : 1.4, -1.8], [0, -3.8], [0, -6.6], [0, HALL.z0 + 0.8]]); walkOff(rec, path, 3.2, true); }
    emit("bunker:coaxed", { how, left: Object.keys(LS.stay).length }); if (!Object.keys(LS.stay).length) rt.wait(9).then(() => { if (!rt.disposed) rt.bubble(STAYL.gone, rt.lulu.obj, 4); }); return true;
}
export const hello = rt => { const L = Object.keys(LS.stay).map(id => rt.byId["d_" + id]).filter(Boolean); if (L.length) rt.timers.push({ once: true, t: 5.4, gate: false, fn: () => { if (!rt.disposed && !rt.busy) rt.bubble(pick(STAYL.hi), pick(L).p.obj, 3); } }); };
