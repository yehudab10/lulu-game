// features/space/after/friends.js: 👯 a friend beside her, and a friend at the microphone. Everybody flies their OWN whole ride on their own screen (orbit/ride.js), leaving at the same second of the clock they share:
// nothing is handed over, so nobody can hold, hurt or lose anybody. A friend who loses the line just flies on and comes down by themselves; one who gets out, gets out. It costs a friend nothing and pays nothing.
// Asked through friends' own quiet invitation (ctx.group.invitable "space.seat"): nobody goes up who didn't say yes. On the wire: one field on the update that goes out anyway, and ONE event a flight for whoever is around.
//   d.x.rkt = [1, role 0 microphone · 1 asked · 2 came, key, liftoff (tenths of a second, 0 = not yet), where (AT), whose the other couch is, microphone: number, line · heard: number, from whom · x, y, z (cm), yaw (1/100), the paint of her own rocket (site/livery.js › code) or -1]
//   ctx.mp.event("rkt", { t, h: that paint }) once the straps are shut: the same launch, the same second, for everybody around
// The count waits for a friend's straps (FRIEND.hold seconds, only her own flight, nobody else's launch), then goes. Everything read from a friend is checked in read().
import * as THREE from "three";
import * as Livery from "../site/livery.js";
import { ctx, on, emit, hook } from "../../../core/ctx.js";
import * as H from "../../../hud.js";
import { models } from "../../../models.js";
import { spawnPerson } from "../../../core/people.js";
import { personKey } from "../../party/remote.js";
import * as clock from "../clock.js";
import { SITE } from "../data.js";
import { RD, SEATED, SHOT, lulu, say, tall } from "../orbit/ride.js";
import { RIDE } from "../orbit/orbit-data.js";
import { tell } from "../ways/talk.js";
import { ROOM } from "../site/rooms-data.js";
import { FRIEND as W } from "./after-data.js";

/** Where somebody is: on the way to the site · by the tower · going in · on the couch · strapped in · loose in the cabin · in Far Rockaway · outside · on the way down · on the grass */
export const AT = { coming: 0, here: 1, in: 2, seat: 3, tied: 4, loose: 5, station: 6, out: 7, down: 8, grass: 9 };
const F = { role: 0, key: "", by: "", yes: new Map(), until: 0, mate: "", t0: 0, wait: 0, code: 0, on: null, mic: [0, 0], heard: [0, ""], seen: new Map(), q: [], qt: 0, said: new Set(), bye: 0, booked: 0, told: "", fig: null, last: null, lost: 0, want: null, sent: 0, events: 0, pub: "", ready: 0, slow: 0 };          // ready: the ride's own code (it comes late): 0 not asked · 1 on its way · 2 here
const P = () => (ctx.party && ctx.party.active ? ctx.party : null), me = () => (P() ? P().uid : ""), fill = (t, f, w = "") => String(t).replace(/\{f\}/g, f).replace(/\{w\}/g, w), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const mates = () => (P() ? P().members().filter(u => u !== me()) : []);
export const nameOf = uid => { let n = ""; try { n = P() && P().displayName ? P().displayName(uid) : ""; } catch (e) { /* gone */ } return String(n || "Your friend").slice(0, 24); };
const toast = t => H.toast(t, "pink", { prio: 2 });

// ── the wire ──
const num = (v, a, b) => (typeof v === "number" && Number.isFinite(v) && v >= a && v <= b), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, UID = /^[A-Za-z0-9_-]{0,24}$/;
/** What one of them sent, checked; anything odd = nothing. Pure. */
export function parse(a) {
    if (!Array.isArray(a) || (a.length !== 14 && a.length !== 15) || (a.length === 15 && !int(a[14], -1, 9999)) || a[0] !== 1 || !int(a[1], 0, 2) || typeof a[2] !== "string" || !/^[a-z0-9]{1,8}$/.test(a[2]) || !num(a[3], 0, 1e12) || !int(a[4], 0, 9) || typeof a[5] !== "string" || !UID.test(a[5]) || !int(a[6], 0, 1e6) || !int(a[7], 0, W.say.length - 1) || !int(a[8], 0, 1e6) || typeof a[9] !== "string" || !UID.test(a[9])) return null;
    for (let i = 10; i < 14; i++) if (!num(a[i], -2000, 2000)) return null; return { role: a[1], key: a[2], t0: a[3] / 10, code: a[4], seat: a[5], micN: a[6], micI: a[7], heardN: a[8], heardBy: a[9], x: a[10] / 100, y: a[11] / 100, z: a[12] / 100, yaw: a[13] / 100, hull: a[14] ?? -1 };
}
/** A second of the shared clock somebody says they leave (or left): only if it can be true. */
export const plausible = (t0, now = clock.now()) => Number.isFinite(t0) && t0 > now - clock.AFTER && t0 < now + 60;
function read(uid) { const p = P(); if (!p || !uid || !p.members().includes(uid)) return null; const q = p.peer(uid); if (!q || (p.fresh && !p.fresh(q, 7000))) return null; return parse(q.x && q.x.rkt); }
/** Her own rocket's paint as one small number (site/livery.js), when that is what goes up; -1 = the company's. */
const hullOf = r => { if (!r || (r.way !== "own" && r.role !== "owner")) return -1; try { return Livery.code(ctx.space.ways.hull()) ?? -1; } catch (e) { return -1; } };
function put(role, code, r = null) {
    const f = r && r.fl && code === AT.station ? r.fl : null, c = v => clamp(Math.round((v || 0) * 100), -2000, 2000), a = role == null ? null : [1, role, F.key || "x", Math.round(F.t0 * 10), code, F.mate || "", F.mic[0], F.mic[1], F.heard[0], F.heard[1], f ? c(f.c.x) : 0, f ? c(f.c.y) : 0, f ? c(f.c.z) : 0, f ? c(Math.atan2(Math.sin(f.yaw), Math.cos(f.yaw))) : 0, hullOf(r)], k = JSON.stringify(a);
    if (k === F.pub || !P()) return; F.pub = k; try { P().setX("rkt", a); } catch (e) { console.error("[space] friends", e); }
}

// ── who can ──
const region = () => !ctx.region || ctx.region.id === "us", dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
/** Why not, for whoever is asked: "" = they can. */
export function cant() { const w = W.why; return !region() ? w.abroad : dina() ? w.dina : !ctx.space.live() ? w.off : clock.rest() ? w.rest : ctx.law && (ctx.law.chasing || ctx.law.wanted > 0) ? w.chase : !["playing", "footRun", "interior"].includes(ctx.state) ? w.busy : RD.on ? w.up : ""; }
const ticket = () => { try { return ctx.space.ways.ticket; } catch (e) { return null; } }, why = () => { const t = ticket(); return cant() || (!t ? W.why.seat : t.way === "crooked" || t.role === "stow" ? W.why.hide : ""); };
const free = () => ctx.state === "footRun" && !ctx.dialogOpen && !ctx.paused && !RD.on && ctx.foot && ctx.foot.phase === "walk";
/** She's on foot by the tower. */
function here() { if (!ctx.foot || !ctx.foot.active || !ctx.foot.pos || ctx.state !== "footRun") return false; const f = ctx.space.site.built && ctx.space.site.built() ? ctx.space.debug.Site.siteDebug.R.f : null; if (!f) return false; const q = f.to(ctx.foot.pos.x, ctx.foot.pos.z); return Math.hypot(q.x - SITE.tower.x, q.z - SITE.tower.z) < W.near; }
function start({ members, me: my, by, seed }) {
    if (!members.includes(my)) return; const key = (seed >>> 0).toString(36).slice(0, 8);
    if (my === by) { if (why()) return; F.role = 1; F.key = key; F.by = ""; F.yes = new Map(members.filter(u => u !== my).map(u => [u, ctx.time + W.yes])); toast(fill(W.hers, members.filter(u => u !== my).map(nameOf).join(" and "))); return; }
    if (RD.on || (F.role === 1 && F.yes.size)) { toast(fill(W.had, nameOf(F.mate || [...F.yes.keys()][0] || F.by))); return; } const no = cant(); if (no) { toast(fill(W.not, nameOf(by), no)); return; }
    Object.assign(F, { role: 2, key, by, until: ctx.time + W.yes, mate: "", t0: 0, told: "", slow: 0 }); warm(); toast(fill(W.theirs, nameOf(by)));
}
/** The ride's own code is asked for as soon as she says yes, and again every few seconds if it got lost. */
let askT = 0;
function warm() { if (F.ready === 1 || performance.now() < askT) return; F.ready = 1; askT = performance.now() + 4000; Promise.resolve(ctx.space.ride.warm()).then(y => { F.ready = y ? 2 : 0; }, () => { F.ready = 0; }); }
/** Friends who said yes and stand by the tower (ways' `near`). */
export function near() { const L = []; if (F.role === 1) for (const [uid, t] of F.yes) { const d = t > ctx.time ? read(uid) : null; if (d && d.role === 2 && d.key === F.key && d.code === AT.here) L.push({ id: uid, name: nameOf(uid) }); } return L; }
/** The paint of the rocket a friend is getting into or flying (a number for livery.js › decode), before its second is known: null = none of their own. */
export const theirs = () => { for (const uid of mates()) { const d = read(uid); if (d && d.role === 1 && d.code >= AT.in && d.code <= AT.tied && d.hull >= 0) return d.hull; } return null; };
/** Friends who are up there now. */
export const riders = () => mates().map(uid => [uid, read(uid)]).filter(([, d]) => d && d.role > 0 && d.code >= AT.in && d.code <= AT.down).map(([uid, d]) => ({ uid, d, name: nameOf(uid) }));

// ── one ride, from the friends' side ──
// (on the way to the moon the engines push, too: that is not the way down)
export function codeOf(r) { if (r.phase === "field") return AT.grass; if (r.to === "moon" && /^m_/.test(r.phase)) return r.at === "out" || r.phase === "m_wake" || r.phase === "m_land" ? AT.out : AT.loose; if (r.re) return AT.down; if (r.at === "out") return AT.out; if (r.at) return AT.station; if (r.phase === "lift" || r.phase === "arm" || r.phase === "enter") return r.seated ? AT.seat : AT.in; if (r.phase === "straps") return AT.seat; if (["count", "climb", "hush"].includes(r.phase)) return AT.tied; return AT.loose; }
function begin(r) { F.on = r; F.role = F.role === 2 && r.way === "friend" ? 2 : 1; const m = (r.with || [])[0]; F.mate = typeof m === "string" ? m : ""; if (!F.key || (F.role === 1 && !F.mate)) F.key = Math.floor(Math.random() * 2 ** 31).toString(36); Object.assign(F, { t0: 0, wait: 0, lost: 0, want: null, last: null, q: [], qt: 0, bye: 0, heard: [0, ""] }); F.said.clear(); F.seen.clear(); show("going up"); if (F.mate) { r.pace = () => (F.want === "wait" ? clock.now() + RIDE.hold : F.want); if (mates().includes(F.mate)) seat(r, F.mate).catch(e => console.error("[space] friends", e)); } }
function end() { F.on = null; F.fig = null; F.yes.clear(); F.by = ""; F.t0 = 0; F.mate = ""; F.bye = 6; show(null); }
let shown = null; const show = t => { if (shown === t) return; shown = t; try { if (P() && P().presence) P().presence(t ? { mode: "space", icon: "🚀", label: t } : null, t ? { sticky: true } : undefined); } catch (e) { /* no group */ } };
/** Her ride's seconds are set to T, and the clock with them (the wait itself is the ride's own: r.pace). */
function set(r, T, t0 = clock.now() - T) { r.T = T; if (Math.abs(r.t0 - t0) > 0.02) { r.t0 = t0; clock.book({ t0, id: "ride", who: "Lulu", end: "go", crewed: true }); emit("space:book", { t0 }); } }
function alone(r, line) { const n = nameOf(F.mate); F.mate = ""; F.want = null; if (F.fig) F.fig.leave(); if (line) lulu(r, fill(line, n), 3); }
function pace(r, dt) {
    const now = clock.now(); if (F.t0) { if ((F.mate || P()) && r.strapped && r.T < 25 && (Math.abs(r.t0 - F.t0) > 0.05 || Math.abs(now - F.t0 - r.T) > 0.5)) set(r, Math.min(25, now - F.t0), F.t0); return; }      // (a second that was told is kept, whoever sits beside her. A slow screen: the clock goes on without it, so it steps after it)
    const d = F.mate ? read(F.mate) : null, same = d && d.key === F.key;
    if (F.role === 1) {
        if (!r.strapped) return; if (F.mate && same && d.code >= AT.here && d.code < AT.tied && F.wait < W.hold && r.pace) { F.wait += dt; F.want = "wait"; return; }
        if (F.mate && (!same || d.code < AT.tied)) alone(r, same ? W.lines.late : W.lines.left); F.t0 = now - r.T; F.want = F.t0; F.sent++; try { if (ctx.mp && ctx.mp.event) ctx.mp.event("rkt", { t: Math.round(F.t0 * 10), h: hullOf(r) }); } catch (e) { /* alone */ } return;
    }
    if (!same || !F.mate) { if ((F.lost += dt) > 4 || !F.mate) { if (F.mate) alone(r, W.lines.left); F.role = 1; F.key = Math.floor(Math.random() * 2 ** 31).toString(36); } else F.want = "wait"; return; }
    F.lost = 0; if (!d.t0) { if (!r.pace) { alone(r, W.lines.alone); return; } F.want = "wait"; return; }
    const T = now - d.t0; if (!plausible(d.t0, now) || T > -4 || (d.seat && d.seat !== me())) { alone(r, W.lines.alone); return; }      // (too late for this one: hers goes a little after)
    if (!r.strapped) { if (r.phase === "straps") r.shut.fill(1); return; } F.t0 = F.want = d.t0; set(r, T, d.t0);
}
/** What the two of them say to each other, each line once, the same on both screens. */
function pair(r) {
    if (!F.mate || !F.fig || r.hushT > 0) return; const c = codeOf(r), T = r.T, go = (id, x) => { if (F.said.has(id) || !x) return; F.said.add(id); const [who, t] = W.two[id], mine = (who === "a") === (F.role === 1); if (mine) lulu(r, t, 2.8); else speak(r, t); };
    const near2 = F.last && F.fig.where; go("seat", near2 && c === AT.seat && F.last.code >= AT.seat); go("ready", near2 && F.t0 && T > -12.5 && T < -10.5); go("up", near2 && T > 9 && T < 20); go("black", near2 && T > 50 && T < 55); go("loose", near2 && c === AT.loose && r.phase === "drift"); go("glass", near2 && r.phase === "window" && r.t > 11); go("home", near2 && c === AT.down && r.phase === "burn" && r.t > 16); go("grass", c === AT.grass && F.last && F.last.code >= AT.down && (r.legT || 0) > 1.5);
}
const speak = (r, t) => { const f = F.fig; if (!f || !f.where) return; f.act.talk(Math.min(2.4, 0.4 + t.length * 0.05)); say(r, f.m.head, t, 2.8, 0.28); };
/** Somebody at the microphone: heard one after the other, when there's room for it, and answered. */
function radio(r, dt) {
    for (const uid of mates()) { const d = read(uid); if (!d || d.role !== 0 || d.key !== F.key || !d.micN) continue; const was = F.seen.get(uid) || 0; if (d.micN > was) { F.seen.set(uid, d.micN); if (F.q.length < 3) F.q.push({ uid, n: d.micN, i: d.micI }); } }
    F.qt = Math.max(0, F.qt - dt); if (F.qt > 0 || !F.q.length || r.hushT > 0 || r.phase === "hush" || !r.cab || (r.T > -11 && r.T < 1)) return; const m = F.q[0], L = W.say[m.i], at = r.inside && !r.at ? r.cab.speaker : r.head;
    if (!m.s) { m.s = 1; F.qt = 2.4; say(r, at, `${nameOf(m.uid)}: ${L[1]}`, 2.6, r.at ? 0.5 : 0.05); return; } F.q.shift(); F.heard = [m.n, m.uid]; lulu(r, L[2], 2.6); F.qt = 3.2;
}

// ── the friend, seen ──
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), COUCH = [-SEATED[0], SEATED[1], SEATED[2]];
/** The friend comes in: a figure like theirs, put into the other couch by the ride itself (orbit/ride.js › couch: suit, straps, light). Out of the couch it is moved from here. */
async function seat(r, uid) {
    const p = P().peer(uid) || {}, k = personKey(p.hs), per = spawnPerson(models[k] ? k : "luluPerson", { colors: typeof p.hc === "string" && /^#[0-9a-f]{6}$/i.test(p.hc) ? { Hair: p.hc } : null }); per.obj.name = "Space_friend"; per.obj.visible = false; r.trash.push({ dispose() { per.obj.removeFromParent(); if (per.dispose) per.dispose(); if (F.fig && F.fig.p === per) F.fig = null; } });
    const c = await ctx.space.ride.couch(per), m = r.mate; if (!c || !m || m.p !== per) return; if (r.over || F.on !== r || F.mate !== uid) { c.out(); return; }
    F.fig = { uid, p: per, obj: per.obj, act: m.act, suit: m.suit, belt: m.belt, m, where: "", bob: 0, leave() { try { if (ctx.foot.clearSay) ctx.foot.clearSay(m.head); } catch (e) { /* said nothing */ } m.act = this.act; c.out(); F.fig = null; } }; per.obj.visible = m.belt.visible = false;
}
/** Where the friend is to be seen from where she is: "couch" | "glass" | "station" | "" */
export function where(mine, d, asleep) { if (!d) return ""; const c = d.code; if (mine <= AT.tied) return mine >= AT.seat && c >= AT.seat && c < AT.down ? "couch" : ""; if (mine === AT.loose) return asleep ? "couch" : c === AT.loose ? "glass" : c === AT.tied || c === AT.seat ? "couch" : ""; if (mine === AT.station) return c === AT.station ? "station" : ""; if (mine === AT.down) return c === AT.down || (asleep && c <= AT.loose) ? "couch" : ""; return ""; }
function draw(r, dt) {
    const f = F.fig; if (!f || RD.on !== r || !r.cab) return; const d = F.mate ? read(F.mate) : null; if (d && d.key === F.key) { F.last = d; f.gone = 0; } else if (F.last) f.gone = (f.gone || 0) + dt;
    const asleep = f.gone > 6, mine = codeOf(r), w = where(mine, F.last, asleep), o = f.obj, turn = f.where !== w; if (asleep && !F.said.has("gone") && w) { F.said.add("gone"); lulu(r, fill(W.lines.gone, nameOf(f.uid)), 3); } if (!w && turn && F.last && !asleep && F.last.code >= AT.down && mine < AT.down && !F.said.has("went")) { F.said.add("went"); lulu(r, fill(W.lines.went, nameOf(f.uid)), 3); }
    o.visible = !!w && !(r.cab.group.visible === false && w !== "station"); f.belt.visible = o.visible && w === "couch"; f.m.act = w === "couch" ? f.act : null; if (!w) { f.where = w; return; } const g = w === "station" ? r.stn.g : r.cab.group; if (o.parent !== g) g.add(o); f.bob += dt; const t = f.bob, floating = w !== "couch", k = turn && (f.where === "" || w === "station" || f.where === "station") ? 1 : 1 - Math.exp(-dt * (w === "station" ? 5 : 1.6));
    if (w === "couch") { _p.set(...COUCH); _q.setFromEuler(_e.set(0, Math.PI, 0)); }
    else if (w === "glass") { const G = SHOT.glued(tall()), x = tall() ? 0.52 : 0.82; _p.set(x + 0.014 * Math.sin(t * 0.37), G.p[1] + 0.05 + 0.03 * Math.sin(t * 0.47 + 2), G.p[2] - 0.14); _q.setFromEuler(_e.set(G.r[0], Math.PI - G.r[1], -G.r[2] + 0.03 * Math.sin(t * 0.3), "YXZ")); f.act.set(o.position.distanceTo(_p) > 0.5 ? "fly" : "look", 1, 6); }
    else { _q.setFromEuler(_e.set(0.15 + 0.05 * Math.sin(t * 0.4), F.last.yaw, 0.04 * Math.sin(t * 0.33), "YXZ")); const c = _v.set(0, 1, 0).applyQuaternion(_q); _p.set(F.last.x, F.last.y, F.last.z).sub(c); f.act.set(o.position.distanceTo(_p) > 0.25 ? "fly" : "float", 1, 6); }
    o.position.lerp(_p, k); o.quaternion.slerp(_q, k); f.act.look.x += ((asleep ? 0.45 : 0) - f.act.look.x) * Math.min(1, dt * 2); f.act.look.y += ((asleep || floating ? 0 : 0.35 * Math.max(0, Math.sin(t * 0.21))) - f.act.look.y) * Math.min(1, dt * 2); f.m.y = f.act.look.y; if (f.m.head.parent !== g) g.add(f.m.head); f.m.head.position.set(0, 1.62, 0).applyQuaternion(o.quaternion).add(o.position); if (floating) { f.act.update(dt, null); f.suit.hair(1, r.secs); } f.where = w;
}
const _v = new THREE.Vector3();

// ── the microphone downstairs ──
const stage = d => { const T = d.t0 ? clock.now() - d.t0 : -99; return d.code >= AT.down ? "down" : d.code >= AT.loose ? "there" : T >= 0 ? "up" : "pre"; };
function roomIn() { const R = ctx.space.debug.Site.siteDebug.R, rt = R && R.room; if (!rt || rt.data.mic) return; rt.data.mic = 1; rt.hot({ id: "mate", x: -2.95, z: 1.75, r: 1.2, label: () => fill(W.mic, (riders()[0] || {}).name || ""), enabled: () => !!riders().length && !rt.busy, action: r => talk(r) }); }
async function talk(rt) {
    const o = { emoji: "🎙️", color: "#2F8F8B" }; for (let guard = 0; guard < 40; guard++) {
        const u = riders()[0]; if (!u) return; const st = stage(u.d), all = W.say.map((x, i) => [i, x]).filter(([, x]) => x[0] === st), off = F.mic[0] % all.length, L = [...all.slice(off), ...all.slice(0, off)].slice(0, 3), i = await rt.choose(W.micWho, W.micLine[st], [...L.map(([, x]) => x[1]), W.over], o); if (!L[i]) return;
        F.role = 0; F.key = u.d.key; F.t0 = 0; F.mate = ""; F.mic = [F.mic[0] + 1, L[i][0]]; F.bye = 30; put(0, 0); const t = performance.now(); let ok = false; while (performance.now() - t < W.ack * 1000 && !ok) { await new Promise(q => setTimeout(q, 150)); const d = read(u.uid); if (!d) break; ok = d.heardBy === me() && d.heardN === F.mic[0]; }
        if (rt !== ctx.space.debug.Site.siteDebug.R.room) return; await rt.say(ok ? u.name : W.micWho, ok ? L[i][1][2] : W.none, o); if (!ok) return;
    }
}

// ── all the time ──
let tick4 = 0;
function tick(dt) {
    const r = RD.on; if (r && F.on !== r) begin(r); if (!r && F.on) end();
    if (r && !ctx.paused) { pace(r, dt); if (F.mate || F.q.length || mates().length) { radio(r, dt); pair(r); } }
    if ((tick4 -= dt) > 0) return; tick4 = 0.12; if (!P()) { F.pub = ""; if (!r) { F.yes.clear(); F.by = ""; F.role = F.bye = 0; } return; }
    if (r) { const c = codeOf(r); put(F.role, c, r); show(c <= AT.tied ? "going up" : c === AT.down ? "coming down" : "in space"); return; }
    if (F.bye > 0) { F.bye -= 0.12; if (F.bye <= 0) { F.role = 0; put(null); } else if (!F.by && !F.yes.size) { if (F.role) put(F.role, AT.grass); others(); return; } }
    if (F.role === 1 && F.yes.size) { for (const [u, t] of F.yes) if (t < ctx.time || !mates().includes(u)) F.yes.delete(u); if (F.yes.size) put(1, here() ? AT.here : AT.coming); else { F.role = 0; put(null); } }
    else if (F.role === 2 && F.by) guest(); others();
}
function guest() {
    if (ctx.space.ride.busy) return;      // (she's on her way in)
    if (ctx.time > F.until || !mates().includes(F.by)) { F.by = ""; F.role = 0; put(null); return; } const ok = !cant() && here(); put(2, ok ? AT.here : AT.coming); const d = read(F.by); if (!d || d.key !== F.key || d.role !== 1 || d.code < AT.in) return;
    // (its second is told, or it's gone, and she stands on the grass: she hears it, and nobody holds a couch any more)
    if (d.code > AT.tied || d.t0) { const by = F.by; F.by = ""; F.role = 0; put(null); if (d.code <= AT.down && F.told !== d.key) { toast(fill(W.missed, nameOf(by))); if (d.t0) book(d.t0, nameOf(by), d.hull); } return; }
    if (d.seat !== me()) { if (F.told !== d.key) { F.told = d.key; toast(W.full); } return; } if (!ok || !free()) return;
    // (nobody pressed anything, so nobody tells her to press again: she stands there, hears once that the lift is slow, and goes in the moment it's here; the one who asked waits 20 s for her)
    if (F.ready !== 2) { warm(); if ((F.slow += 0.12) > 2 && F.slow < 99) { F.slow = 99; toast(W.slow); } return; } const go = ctx.space.ride.go({ way: "friend", role: "friend", with: [F.by], quick: (ctx.space.S.flights || 0) > 0, to: ctx.space.moon && ctx.space.moon.along ? ctx.space.moon.along(F.by) : undefined }); go.catch(e => console.error("[space] friends", e));
}
/** Friends' flights from the update: whoever comes by later sees the same launch, too. */
function others() { if (!ctx.space.live() || clock.rest() || RD.on) return; for (const uid of mates()) { const d = read(uid); if (d && d.role > 0 && d.t0 && d.code >= AT.tied) book(d.t0, nameOf(uid), d.hull); } }
function book(t0, who, hull) { if (RD.on || !ctx.space.live() || clock.rest() || !plausible(t0) || Math.abs(F.booked - t0) < 0.5) return false; const now = clock.at().flight; if (now.crewed && Math.abs(now.t0 - t0) > 0.5 && clock.now() < now.t0 + clock.AFTER) return false; F.booked = t0; clock.book({ t0, id: "mate", who: String(who || "Somebody").slice(0, 24), end: "go", crewed: true, hull: int(hull, 0, 9999) ? hull : null }); F.events++; return true; }
/** A friend who rides isn't also standing at the foot of the tower. */
function hide() { const p = P(); if (!p || !p.remoteCar) return; for (const uid of mates()) { const d = read(uid); if (!d || d.role === 0 || d.code < AT.in || d.code > AT.grass) continue; const rc = p.remoteCar(uid), w = rc && rc.walker; if (w && w.obj && (d.code < AT.grass || F.on)) w.obj.visible = false; } }

export function wire() {
    const reg = () => { if (ctx.group && ctx.group.invitable) ctx.group.invitable({ id: "space.seat", icon: "🚀", title: W.title, blurb: W.blurb, max: 4, canStart: why, start }); }; reg();
    ctx.space.ways.near = near; ctx.space.ways.add(at => {
        if (at !== "tower" || !P() || !ctx.group || !ctx.group.roaming) return []; if (F.role === 2 && F.by) { const n = nameOf(F.by); return [{ id: "held", label: fill(W.held, n), act: () => tell("tzenner", fill(W.heldLine, n), "nod") }]; }
        return !why() && !F.yes.size ? [{ id: "ask", label: W.ask, act: () => { if (!mates().length) return tell("tzenner", W.nobody, "shrug"); const no = ctx.group.offer("space.seat"); return tell("tzenner", no || W.asked, no ? "no" : "nod"); } }] : [];
    });
    on("mp:event", e => { if (e && e.k === "rkt" && e.d && typeof e.d.t === "number") book(e.d.t / 10, e.peer && e.peer.name, e.d.h); }); on("interior:enter", e => { if (e && e.id === ROOM.control) roomIn(); }); on("title", () => { F.yes.clear(); F.by = ""; F.role = 0; });
    hook("tick", dt => { try { tick(dt); } catch (e) { console.error("[space] friends", e); } }, 40);      // ("tick": on foot, in a room and up there; "update" is only for driving)
    hook("prerender", dt => { if (F.on) draw(F.on, dt); hide(); }, -62); hook("prerenderView", dt => { if (F.on) draw(F.on, dt); }, -62);      // (up there the ride has a picture of its own: the world's hook sleeps)
}
export const friendsDebug = { F, AT, theirs, hullOf, tick, draw, talk, roomIn, read, parse, plausible, cant, why, near, riders, where, codeOf, start, book, here, W };
