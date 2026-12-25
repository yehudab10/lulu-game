// features/broadway/room.js — 🎟️ INSIDE THE SCHMALTZ: the lobby's people, the ticket, Mr. Fein at the doors, her seat, and the evening going on
// whether she's there or not (clock.js). The house is house.js, the play stage.js + shows/, what she does in her seat watch.js.
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { dissolve } from "../../core/transition.js";
import { kit } from "../wallst/kit.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { LOTTO, ROOM, H, L, TICKETS, HALF, PERFS, XS, ROWS, rowZ, floorAt, NAME, CHAT } from "./data.js";
import { onAt, perf, nowS, fill, dice, hold, pause, skip, shared, force } from "./clock.js";
import { buildHouse } from "./house.js";
import { Stage } from "./stage.js";
import { Pit, preload, SFX, babble } from "./sound.js";
import { Caption, seatMode, hintText, eyeOf } from "./watch.js";
import { tonight, NOTE } from "./mishaps.js";
import * as F from "./friends.js";
import { bluma, WHO, seen as seenBy } from "./onstage.js";
import { SHOWS, score, lenOf, loadSongs, POSTERS } from "./shows/index.js";

kit("broadway_kit", -H.z0 * 2);          // (its door at z = z0)
SHARED[ROOM] = () => "schmaltz";
export const S = store("broadway", { tix: null, seen: {}, candy: 0, out: 0, nights: 0 });
export const R = { rt: null, err: null };
const fail = (w, e) => { if (!R.err) R.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[broadway]", w, e); };
const len = id => lenOf(id);
export const state = () => { const o = onAt(nowS(), len); if (o) o.len = len(o.P.show); return o; };
const mates = () => (ctx.together && ctx.together.mates ? ctx.together.mates() : []);
const pick = a => a[Math.floor(Math.random() * a.length)];
/** Her ticket, if it's for performance n. */
export const ticketFor = n => (S.tix && S.tix.n === n ? S.tix : null);
/** A won seat is for whoever is there on time: a minute and a half late = standing at the back, later still = the man from Teaneck has it. */
export function late(o) { const k = ticketFor(o.P.n); if (!k || (k.from !== "lotto" && k.from !== "friend") || k.in) return null; if (o.t > LOTTO.gone) { S.tix = null; saveSoon(); return "gone"; } if (o.t > LOTTO.grace && k.kind !== "back") { k.kind = "back"; saveSoon(); return "back"; } return null; }
export function giveTicket(n, kind, from = "") { S.tix = { n, kind, from }; saveSoon(); emit("broadway:ticket", { n, kind, from }); }

/** A free seat for her ticket: by an aisle, nobody (a friend, a neighbour she'd squash) in it. */
function seatFor(rt, kind) {
    const T = TICKETS.find(t => t.id === kind) || TICKETS[0]; const busy = (x, z) => mates().some(m => Math.abs(m.x - x) < 0.4 && Math.abs(m.z - z) < 0.5);
    if (T.box) { for (const [x, z] of [[H.box.x, H.box.z + 0.35], [H.box.x, H.box.z - 0.55], [-H.box.x, H.box.z + 0.35], [-H.box.x, H.box.z - 0.55]]) if (!busy(x, z)) return { x, z, kind, box: true, aisle: { x: Math.sign(x) * 7.0, z: -2.0 } }; }
    for (const r of T.rows || [7, 8]) for (const i of [8, 5, 6, 7, 9, 10, 11, 12]) { const x = XS[i], z = rowZ(r); if (!busy(x, z)) return { x, z, r, kind, aisle: { x: (x <= 0 ? -1 : 1) * H.aisle, z } }; }
    return { x: XS[8], z: rowZ(5), r: 5, kind, aisle: { x: -H.aisle, z: rowZ(5) } };
}
function build(rt) {
    const D = buildHouse(rt, POSTERS()); rt.data.bw = { D, st: null, pit: null, cap: new Caption(), id: null, seat: null, rt, turn: null, strikes: 0, doorK: 1, lk: 1, going: false, quietT: 0, phone: null }; R.rt = rt; hold(true); loadSongs();
    // the people of the house
    rt.person("office", "npcWoman", { x: H.W / 2 - 1.0, z: -16.3, ry: -Math.PI / 2 }, { name: L.office, collide: false, colors: { Top: "#6A1B9A", Bottom: "#3D6E92", Hair: "#C98F45" } });
    rt.person("fein", "npcMan", { x: 0, z: H.zw - 1.1, ry: Math.PI }, { name: L.usher, colors: { Top: "#8E1626", Bottom: "#1E1D28", Hair: "#E8E3DC" } });
    rt.person("candyman", "npcMan", { x: -H.W / 2 + 0.75, z: -18.0, ry: 0.9 }, { name: "Mr. Lekach (candy)", collide: false, colors: { Top: "#FAFAFA", Bottom: "#4E342E", Hair: "#5A3A22" } });
    rt.person("bluma", "npcWoman", { x: 3.6, z: H.zw - 1.0, ry: Math.PI }, { name: WHO, colors: { Top: "#1B1B22", Bottom: "#2A2A33", Hair: "#B23A2E" } });
    rt.hot({ id: "bluma", x: 3.6, z: H.zw - 2.0, r: 1.3, who: "bluma", label: "📋 Talk to Bluma, the stage manager", action: r => bluma(r) });
    rt.hot({ id: "office", x: H.W / 2 - 2.6, z: -16.3, r: 1.5, who: "office", label: "🎟️ Ask at the box office", action: r => office(r) });
    rt.hot({ id: "fein", x: 0, z: H.zw - 2.0, r: 1.4, who: "fein", label: "🔦 Talk to Mr. Fein, the usher", action: r => usher(r) });
    rt.hot({ id: "candy", x: -H.W / 2 + 2.2, z: -16, r: 1.5, label: "🍬 Very loud candy · 3 💰", action: r => { if (!r.pay(3)) return r.say("Mr. Lekach (candy)", "Three coins. For this noise? It's a bargain.", { emoji: "🍬" }); S.candy = Math.min(12, (S.candy || 0) + 4); saveSoon(); SFX.crinkle(); return r.say("Mr. Lekach (candy)", "Four in a bag. Unwrap them slowly. It doesn't help, but you'll feel polite.", { emoji: "🍬", person: r.byId.candyman }); } });
    rt.hot({ id: "seat", x: 0, z: 0, r: 1.3, label: () => { const o = state(); return o && !o.on && o.t < 0 ? "💺 Sit down" : "💺 Sit down, quietly"; }, enabled: r => !!r.data.bw.seat && r.lulu.obj.position.z > H.zw, action: r => sit(r) });
    rt.hot({ id: "sneakSeat", x: 0, z: 0, r: 1.0, label: "💺 Take somebody's seat", enabled: r => { const B = r.data.bw, h = hotOf(r, "sneakSeat"), p = r.lulu.obj.position; if (B.seat || p.z < H.zw + 1) return false; h.x = p.x; h.z = p.z; return true; }, action: r => { r.data.bw.seat = seatFor(r, "back"); r.data.bw.stolen = true; return sit(r); } });
    // (somebody in the lobby always has an opinion)
    rt.every(9, 15, r => { const o = state(), p = r.lulu.obj.position; if (!o || o.on || r.busy || p.z > H.zw) return; const L_ = o.t > o.len ? CHAT.after : CHAT.before, at = new THREE.Vector3(-4.6, 1.9, -15.8); if (p.x > 1) at.set(5.1, 1.9, -13.2); r.bubble(pick(L_), at, 3); }, { first: 4 });
    stageFor(rt);
}
const hotOf = (rt, id) => rt.hots.find(h => h.id === id);
/** The right play on the stage (built when it's next, taken down when the house has emptied). */
function stageFor(rt) {
    const B = rt.data.bw, o = state(), key = o && o.P.n + "|" + o.P.show; if (!o || B.id === key || !score(o.P.show)) return; if (B.st) { B.pit.stop(); B.st.dispose(); }
    try { B.id = key; B.mishap = R.mishap !== undefined ? R.mishap : tonight(o.P.n); B.st = new Stage(rt, B.D, score(o.P.show), { mishap: B.mishap }); B.st.aside = (n, x, d, ink) => B.cap.say(n, x, d, ink || "#C5E3A0"); B.up = null; B.pit = new Pit(B.st); preload(o.P.show === "kugel" ? "show-kugel" : "show-radiator"); if (rt.set.scene.userData) B.st.g.updateMatrixWorld(true); const tk = ticketFor(o.P.n); B.seat = tk ? seatFor(rt, tk.kind) : null; B.strikes = 0; B.chosen = null; B.heck = 0; B.snuck = false; B.phone = { at: score(o.P.show).quietAt || 60, off: false, rung: false }; placeSeat(rt); } catch (e) { fail("stage", e); }
}
function placeSeat(rt) { const B = rt.data.bw, h = hotOf(rt, "seat"); if (B.seat && h) { h.x = B.seat.aisle.x; h.z = B.seat.aisle.z; } if (B.mark) { B.mark.visible = !!B.seat; if (B.seat) B.mark.position.set(B.seat.x, floorAt(B.seat.x, B.seat.z) + 0.55, B.seat.z); } }
/** What the box office sells at o: the show that's on or coming; the one after it once this one has ended (it sold seats to a play that was over). */
export const selling = o => { if (o.t <= o.len) return o; const P = perf(o.P.n + 1); return { P, t: Math.min(-1, nowS() - P.at), on: false, len: len(P.show) }; };
const when = o => { const p = PERFS[o.P.k]; return o.t >= 0 ? "now" : p.at; };

async function office(rt) {
    const o0 = state(), o = o0 && selling(o0); if (!o) return; const who = L.office, person = rt.byId.office, title = SHOWS[o.P.show].title, have = ticketFor(o.P.n);
    const opts = TICKETS.map(t => `${t.name} · ${t.price} 💰`); const i = await rt.choose(who, have ? L.officeHas((TICKETS.find(t => t.id === have.kind) || {}).name || "a seat") : o.t >= 0 ? L.officeOn(title) : L.officeHi(title, when(o)), [...opts, "Not now"], { emoji: "🎟️", person }); const t = TICKETS[i]; if (!t) return;
    if (!rt.pay(t.price)) return rt.say(who, L.poor, { emoji: "🎟️", person }); giveTicket(o.P.n, t.id, "office"); if (rt.data.bw.id === o.P.n + "|" + o.P.show) { rt.data.bw.seat = seatFor(rt, t.id); rt.data.bw.stolen = false; placeSeat(rt); } emit("stat", { id: "theaterTickets", n: 1 }); return rt.say(who, t.say, { emoji: "🎟️", person });
}
async function usher(rt) {
    const B = rt.data.bw, o = state(), person = rt.byId.fein, tk = ticketFor(o.P.n), who = L.usher;
    const lt = late(o); if (lt) { B.seat = lt === "gone" ? null : seatFor(rt, "back"); placeSeat(rt); if (lt === "gone") return rt.say(who, LOTTO.say.gone, { emoji: "🔦", person }); await rt.say(who, LOTTO.say.back, { emoji: "🔦", person }); }
    if (tk || B.in) { if (tk) tk.in = 1; if (o.on && !gapNow(B.st, o.t)) { const i = await rt.choose(who, L.late[0], ["I'll wait", "Slip in now"], { emoji: "🔦", person }); if (i === 1) { B.sneak = 6; SFX.creak(); } return; } return rt.say(who, tk ? (tk.from === "lotto" ? LOTTO.say.usher : L.ticket[tk.kind] || L.ticket.back) : "You're in. Go in. Why are you talking to me?", { emoji: "🔦", person }); }
    const i = await rt.choose(who, pick(L.noTicket), ["I'll buy one", "Something for your trouble · 20 💰", "Walk past him"], { emoji: "🔦", person });
    if (i === 1) { if (!rt.pay(20)) return rt.say(who, "With what? With THAT?", { emoji: "🔦", person }); B.in = true; return rt.say(who, "I see nothing. I've got a flashlight and I see nothing.", { emoji: "🔦", person }); }
    if (i === 2) { if (Math.random() < 0.45) { B.in = true; B.watched = true; return rt.say("", "He's explaining the word \"intermission\" to a man from Teaneck. You walk in like you own the place.", { emoji: "🔦" }); } S.out++; return rt.say(who, "Excuse me. EXCUSE me. That's a door. You're a person without a ticket. Do you see the problem?", { emoji: "🔦", person }); }
}
/** Is it between two scenes (± a few seconds)? */
const gapNow = (st, t) => !st || t < 0 || st.S.gaps.some(g => t >= g - 1 && t < g + 9);

/** Excuse me, excuse me: along the row into B.seat. */
function slideTo(B, L0) {
    const seat = B.seat, from = L0.position.clone(), n = Math.min(2.4, Math.max(0.5, Math.hypot(seat.x - from.x, seat.z - from.z) / 1.6)); let k = 0;
    B.slide = dt => { k = Math.min(1, k + dt / n); L0.position.set(from.x + (seat.x - from.x) * k, floorAt(seat.x, seat.z), from.z + (seat.z - from.z) * k); L0.rotation.y += (Math.atan2(0 - seat.x, 9 - seat.z) * (seat.box ? 1 : 0.4) - L0.rotation.y) * Math.min(1, dt * 7); return k >= 1; };
}
/** Two friends on one won ticket sat down on the same chair at the same moment: the one who isn't first in the alphabet of ids moves over. */
function squashed(rt, dt) {
    const B = rt.data.bw; if ((B.sqT = (B.sqT || 0) - dt) > 0 || B.slide || !B.seat || (B.up && B.up.on)) return; B.sqT = 0.8; const m = mates().find(q => q.sit && Math.abs(q.x - B.seat.x) < 0.3 && Math.abs(q.z - B.seat.z) < 0.4); if (!m) return; const mine = /^mp:/.test(m.uid) ? "mp:" + (ctx.mp && ctx.mp.myId) : ctx.party && ctx.party.uid; if (!mine || String(m.uid) > String(mine)) return;
    const k = seatFor(rt, B.seat.kind); if (k.box !== B.seat.box) return; Object.assign(B.seat, k); slideTo(B, rt.lulu.obj);
}
async function sit(rt) {
    const B = rt.data.bw, L0 = rt.lulu.obj; rt.busy = true; if (skipMates(B.seat.x, B.seat.z)) { const k = seatFor(rt, B.seat.kind); if (!!k.box === !!B.seat.box) { B.seat.x = k.x; B.seat.z = k.z; B.seat.r = k.r; B.seat.aisle = k.aisle; } } const seat = B.seat;      // (a friend sat down there meanwhile)
    // (her own day, nobody else's: she may shut her eyes till the curtain; the shared clock waits for nobody, so there Mr. Fein says how long)
    { const o = state(), m = Math.round(-o.t / 60); if (!o.on && o.t < -45 && !force.t) { if (!shared()) { if (await rt.choose(L.usher, `Curtain in ${Math.max(1, m)} min. You want I should wake you?`, ["Wake me for the curtain", "I'll look around"], { emoji: "🔦" }) === 0) skip(Math.max(0, -state().t - 14)); if (B.seat !== seat) return; } else setTimeout(() => { if (B.seated && !rt.disposed && state().t < -30) B.cap.say(L.usher, `Curtain in ${Math.max(1, m)} min. Talk to your neighbor. Quietly. No. Quieter.`, 4.5); }, 5200); } }
    if (seat.box) await new Promise(res => { dissolve(() => { L0.position.set(seat.x, floorAt(seat.x, seat.z), seat.z); res(); }); });
    // along the row: excuse me, excuse me
    slideTo(B, L0);
    B.cols = rt.cols.map(c => c.on); for (const c of rt.cols) if (/^(seats|box|rail)/.test(c.id)) c.on = false; B.seated = true; if (B.mark) B.mark.visible = false; emit("broadway:seat", { seat }); const o0 = state(), n0 = o0.P.n; let why = "up", seenT = 0, hinted = 0, left = false;
    if (S.hint !== 1) { S.hint = 1; saveSoon(); const h = hintText(); if (h) { ctx.G.hint = h; hinted = 9; document.body.classList.add("bw-hint"); } }
    if (o0.t < -4 && !o0.on) { B.cap.say(L.usher, L.phones, 4.2); if (B.mishap && o0.t < -11) setTimeout(() => { if (B.seated && !rt.disposed && state().t < -2) B.cap.say(L.usher, NOTE[B.mishap], 4.6); }, 4600); }
    await rt.runMode(seatMode(rt, { seat, cap: B.cap, now: state, stage: () => B.st, candies: () => S.candy > 0, canStand: () => { const o = state(); return o.t > o.len - 26 || calling(B, o); }, called: () => calling(B, state()), up: () => B.up && B.up.on,
        act: (id, s) => behave(rt, id, s), leave: () => { why = "up"; left = true; return true; },
        tick: (dt, s) => { const o = state(); if (hinted > 0 && (hinted -= dt) <= 0) { ctx.G.hint = ""; document.body.classList.remove("bw-hint"); } document.body.classList.toggle("bw-dark", o.on); if (o.on && o.P.n === n0) seenT += dt; if (B.throwOut) { why = "out"; return true; } if (o.P.n !== n0 || o.t > o.len + 22) { why = "end"; return true; } return false; },
    }));
    if (B.up && B.up.on) { B.up.on = false; B.up.out = true; }      // (up from her chair while she was in the line on the stage: it kept putting her back on her mark, with no button left to leave by)
    if (hinted) ctx.G.hint = ""; document.body.classList.remove("bw-hint"); B.seated = false; B.slide = null;      // (up before she got to her seat: the walk along the row ends too, or it put her back in it)
    rt.cols.forEach((c, i) => { if (/^(seats|box|rail)/.test(c.id)) c.on = B.cols[i]; }); const a = seat.aisle, o = state();
    if (seenT > 100) { const id = o0.P.show, s = S.seen[id] || (S.seen[id] = { n: 0, last: -1 }); if (s.last !== n0) { s.n++; s.last = n0; S.nights++; saveSoon(); emit("broadway:seen", { show: id, n: s.n, P: n0 }); emit("stat", { id: "showsSeen", n: 1 }); } }
    if (seat.box) await new Promise(res => { dissolve(() => { L0.position.set(a.x > 0 ? H.aisle : -H.aisle, floorAt(0, a.z), a.z); res(); }); }); else L0.position.set(a.x, floorAt(0, a.z), a.z); L0.rotation.y = Math.PI; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI;
    if (why === "out") { B.throwOut = false; S.out++; S.tix = null; B.seat = null; saveSoon(); await rt.say(L.usher, L.out, { emoji: "🔦", person: rt.byId.fein }); L0.position.set(0, 0, H.z0 + 2.4); L0.rotation.y = Math.PI; } else if (left && o.on) rt.bubble(L.leaveMid, rt.byId.fein.p.obj, 3);
    placeSeat(rt);
}
/** What she does in her seat, and what comes of it. */
function behave(rt, id, s) {
    const B = rt.data.bw, st = B.st, o = state(), quiet = o.on && st && st.mood.laugh < 0.1 && st.mood.clap < 0.1;
    const stare = k => { B.turn = { t: 0, d: 2.6, k }; };
    if (id === "stand" && calling(B, o)) { s.stand = false; s.pose = null; B.up = { on: false, hits: 0, going: true }; const c = st.S.call; dissolve(() => { if (B.seated) { B.up.on = true; SFX.pop(); } }); return; }
    if (id === "clap" && B.up && B.up.on && st.beat != null && Math.abs(st.beat - Math.round(st.beat)) < 0.22) { B.up.hits++; st.mood.clap = 0.6; }
    if (id === "candy") { if (S.candy > 0) { S.candy--; saveSoon(); } SFX.crinkle(); if (quiet) { stare(0.7); B.strikes += 0.7; B.cap.say("Row D", pick(L.candyShh), 1.8, "#FFC58A"); SFX.shh(); } }
    if (id === "shout") { if (!o.on || !st) return; const A_ = (st.S.answers || []); const h = B.heck || 0, q = A_[(o.P.n + h) % Math.max(1, A_.length)]; B.heck = h + 1; stare(1); B.strikes += h ? 1.4 : 0.6; if (q) { B.cap.say("Lulu", q[0], 1.7, "#FF8AC4"); babble(q[0], { f: 300, size: 1.2 }, 1.6); setTimeout(() => { if (rt.disposed || !B.seated) return; const c = st.S.cast[q[1]] || {}; B.cap.say(c.name || "", q[2], 2.8, c.ink); if (c.voice) babble(q[2], c.voice, 2.4); st.mood.laugh = 1; B.laughT = 1.6; }, 1800); } }
    if (id === "laugh" && quiet && s.laughT > 2) B.strikes += 0.15; if (id === "clap" && s.stand) s.spirit = 1;
    if (B.strikes >= 3) B.throwOut = true;
}
/** ☝️ GET UP HERE: near the end somebody on stage points at her — if she sits where they can see her, or she's been a good crowd. Once a show. */
function calling(B, o) { const c = B.st && B.st.S.call; if (!c || B.up || !o.on || o.t < c.t || o.t > c.t0 - 0.6) return false; if (B.chosen == null) { const S_ = B.rt && B.rt.data.seatS; B.chosen = (B.seat && (B.seat.box || (B.seat.r || 0) >= 6)) || (S_ && S_.spirit > 0.62) || dice(o.P.n, "call") < 0.3; if (B.chosen) { const w = B.st.S.cast[c.who]; B.cap.say(w.name, c.ask, 3.4, w.ink); if (w.voice) babble(c.ask, w.voice, 3); B.st.A[c.who].p.act("point", 2); } } return !!B.chosen; }
/** She's in the line: the same steps as everybody, half a second behind and enjoying it. */
function onStage(rt, dt, o) {
    const B = rt.data.bw, st = B.st, c = st.S.call, p = rt.lulu; if (o.t > c.t1 || !o.on) { if (!B.up.out) { B.up.out = true; const n = B.up.hits; dissolve(() => { if (B.up) B.up.on = false; }); S.stage = (S.stage || 0) + 1; saveSoon(); seenBy(1.5, 20); emit("broadway:onstage", { show: st.S.id, hits: n, first: S.stage === 1 }); emit("stat", { id: "onStage", n: 1 }); setTimeout(() => { if (B.seated && !rt.disposed) B.cap.say("Row D", n > 7 ? "You were WONDERFUL. You kicked my nephew, but you were wonderful." : "You were up there! You looked very… surprised.", 3, "#FFC58A"); }, 900); } return; }
    rt.luluPose = {}; B.post = F.inLine(st, p, o.t);
}
const _eye = new THREE.Vector3(), _st = { fill: 0, t: 0, eye: _eye };
function tick(rt, dt) {
    const B = rt.data.bw; if (!B) return; let o = state(); if (!o) return;
    if (B.id !== o.P.n + "|" + o.P.show && !B.seated && !(B.role && !force.t)) { stageFor(rt); o = state(); }
    if (B.slide && B.slide(dt)) B.slide = null; else if (B.up && B.up.on) onStage(rt, dt, o); else if (B.seated && !B.slide && B.seat) { const p = rt.lulu.obj.position; p.x = B.seat.x; p.z = B.seat.z; squashed(rt, dt); }
    const st = B.st, inHouse = rt.lulu.obj.position.z > H.zw - 0.3, near = rt.lulu.obj.position.z > H.zw - 5.5; B.D.house.visible = B.D.stage.visible = near || rt.set.camera.position.z > H.zw; if (st) st.g.visible = B.D.house.visible; B.D.lobby.visible = !B.seated;
    // the stage at this second (the engine's own clock never enters it)
    if (st) { const T = Math.max(-30, Math.min(o.t, st.S.len)); if (o.t > -40 && (inHouse || near)) st.set(o.t > st.S.len ? st.S.len : T, dt); else if (B.idleT !== o.P.n) { B.idleT = o.P.n; st.set(-30, 0); } if (B.laughT > 0) { B.laughT -= dt; st.mood.laugh = Math.max(st.mood.laugh, 0.9); } if (B.role) B.role.tick(dt); F.taken(st, B.role);
        if (o.on || (o.t > -14 && o.t < o.len + 1)) { B.pit.tick(o.t); B.live = true; } else if (B.live) { B.live = false; B.pit.stop(); st.on = (k, q) => B.pit.cue(k, q); A.setMusic("../story-relax.mp3"); A.duckMusic(0.2); } if (!B.live && o.t < -14 && !B.hum) { B.hum = true; } if (B.live) { B.hum = false; A.duckMusic(inHouse ? 0.85 : 0.25); if (A.setMusicMuffle) A.setMusicMuffle(inHouse ? 0 : 0.7); } }
    if (!inHouse) B.D.lights({ lobby: true, house: 1, wash: 0, washC: "#fff", tint: 0.75, tintC: "#FFC27A", spot: null, spotK: 0 });
    // the doors: open till the curtain; then between the scenes; or when she slips in
    const gap = gapNow(st, o.t), tk = ticketFor(o.P.n), ok = !!tk || B.in; if (B.sneak > 0) B.sneak -= dt; const open = (!o.on || gap || B.sneak > 0 || inHouse); B.doorK += ((open ? 1 : 0) - B.doorK) * Math.min(1, dt * 5); for (const p of B.D.leaves) p.rotation.y = p.userData.k * -1.75 * B.doorK; for (const c of B.D.doors) c.on = !inHouse && (!ok || !open);
    if (B.wasOpen === false && open && o.on && tk && !inHouse) { rt.bubble(L.lateGo[0], rt.byId.fein.p.obj, 2.6); } B.wasOpen = open; if (B.sneak > 0 && inHouse && !B.snuck) { B.snuck = true; B.turn = { t: 0, d: 3, k: 0.8 }; B.strikes += 0.5; rt.bubble(L.sneak, rt.byId.fein.p.obj, 3); }
    // the house
    if (B.D.house.visible && dt > 0) {
        const every = ctx.gfx && ctx.gfx.tier === "low" ? 3 : 2; B.f = (B.f || 0) + 1; if (B.f % every === 0 || B.f < 3) { _eye.copy(rt.set.camera.position); const m = st ? st.mood : {}; _st.going = o.t > o.len; _st.her = rt.lulu.obj.position; _st.lobby = !B.seated && !inHouse; _st.showing = o.on; _st.fill = fill(o.t, o.len); _st.t = o.t; _st.beat = st && B.live ? st.beat : null; _st.clap = m.clap; _st.laugh = m.laugh; _st.gasp = m.gasp; _st.stand = m.stand; _st.look = st ? st.look : null; _st.skip = B.seated ? skipSeats(B) : skipMates;
            if (B.turn) { B.turn.t += dt * every; const u = B.turn.t / B.turn.d; if (u >= 1) B.turn = null; else _st.turn = { x: rt.lulu.obj.position.x, z: rt.lulu.obj.position.z, k: B.turn.k * Math.sin(Math.min(1, u) * Math.PI) }; } if (!B.turn) _st.turn = null; B.D.audience(_st); }
        // her phone, if nobody silenced it
        const ph = B.phone; if (B.seated && ph && !ph.rung && o.on && o.t > ph.at && o.t < ph.at + 2 && dice(o.P.n, "ring") < 0.34) { ph.rung = true; SFX.ring(); B.turn = { t: 0, d: 4.5, k: 1 }; B.strikes += 1; B.cap.say("Lulu", L.ring[0], 2.4, "#FF8AC4"); setTimeout(() => { if (!rt.disposed && B.seated) B.cap.say(L.usher, L.ring[2], 3); }, 2600); }
    }
    if (B.seated || (inHouse && o.on)) B.cap.show(st && o.t > -11 && o.t < o.len ? st.line : null, st ? st.S.cast : {}, o.t, dt); else if (B.cap.cur) B.cap.clear();
    B.D.chand.rotation.y += dt * 0.1;
}
const skipMates = (x, z) => mates().some(m => Math.abs(m.x - x) < 0.45 && Math.abs(m.z - z) < 0.6);
const skipSeats = B => (x, z) => { const s = B.seat; if (!s) return false; if (!s.box && Math.abs(z - s.z) < 0.3 && Math.abs(x - s.x) < 0.4) return true; return skipMates(x, z); };

defineInterior({
    // (its two spotlights make every shader here its own: asked for on her way to the door — interiors/roomkit.js › kitMore; the list: scripts/roomkit.js --check schmaltz)
    stageLights: { spots: 2, specs: [
        {t: "b",side: 0,tr: 1,inst: 2},
        {t: "s",side: 2,skin: 1},
        {t: "b",side: 0,skin: 1},
        {t: "s",side: 0,maps: ["map"],ground: 1},
        {t: "b",side: 2,maps: ["map"],tm: 0},
        {t: "s",side: 2,maps: ["map"],ground: 1},
        {t: "s",side: 0,ground: 1},
        {t: "b",side: 0},
        {t: "s",side: 0,ground: 1,vc: 1,color: 3},
        {t: "b",side: 0,vc: 1,color: 3},
        {t: "b",side: 0,vc: 1,color: 3,tm: 0},
        {t: "b",side: 0,maps: ["map"],tr: 1,bl: 2,tm: 0},
        {t: "s",side: 0,vc: 1,color: 3,npc: 1},
        {t: "s",side: 0,vc: 1,color: 3},
        {t: "s",side: 0},
    ] },
    id: ROOM, name: NAME, short: "the theater", emoji: "🎭", title: "🎭 THE SCHMALTZ THEATER", tagline: "a hundred and eighty seats · one good one",
    model: "broadway_kit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1A0A10", ceil: 4.2,
    bounds: { x0: -H.W / 2 + 0.4, x1: H.W / 2 - 0.4, z0: H.z0 + 0.5, z1: H.rail - 0.45 }, ground: floorAt, cam: { dist: 6, height: 3 },
    build(rt) { try { build(rt); } catch (e) { fail("build", e); } },
    tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick", e); } },
    shareBits: F.shareBits, mate: F.mate,
    dispose(rt) { const B = rt.data.bw; R.rt = null; F.clearUp(); hold(false); if (!B) return; if (A.setMusicMuffle) A.setMusicMuffle(0); B.cap.clear(); document.body.classList.remove("bw-seat", "bw-dark");
        // (gone in the middle of her own part: arrested, taken home, the title screen. The three keys stayed on every screen after it, and the house's clock stood still at the bus's private show)
        if (B.play) B.play.end(); if (B.private) force.t = null; if (B.pit) B.pit.stop(); if (B.st) B.st.dispose(); if (B.D && B.D.dispose) B.D.dispose(); rt.data.bw = null; },
});
on("pause", ({ paused }) => { if (R.rt) pause(paused); });
export { seatFor, stageFor, tick as debugTick, sit, skip, shared, force, eyeOf, HALF, CHAT, ROWS };
