// ─────────────────────────────────────────────────────────────────────────
//  features/connect — 🤝 A WORLD THAT KNOWS HER (ci/connected; the owner 2026-12-06: "You know how the game can let high
//  casino rollers stay in the TKA for free in luxury? … I want to make the whole game feel more connected built off that
//  idea … not in ways for the sake of connecting but more so in a way that makes sense.")
//
//  One small shared piece; the connections themselves are DATA (data.js › ROWS):
//   • STANDING is derived, never a new bar: the counters features already keep (the shared save's stats, the rooms'
//     visits, cameras' tickets, lanes' best, the casino's all-time bets, her homes) — read on demand (C below).
//   • WORD GETS AROUND through features/memory's capped log (`ctx.memory.remember("w:<id>")`, no second log): a big win,
//     a wrecked test car… + memory's own records (booked).
//   • A row is DELIVERED by a person: the one in the room she walks into (a bubble a beat after the title card), a 📱 text
//     from someone who'd text her, or the place's own one-line `ctx.connect.greet(place)`. The person says WHY.
//   • Effects go through doors that exist: ctx.perks boosts, ONE waiting offer (a room's fee waived — the interiors
//     engine's Room.pay asks `waive` —, a till price — garage/buy.js asks `discount` —, Sal's opening — `take("sal")`), a
//     📍 lead (ctx.pins), a refusal (`refused("testdrive")`). Never coins. A cap per real day on everything.
//   • Nothing in Dina's mode; a row with a bet behind it is off when ctx.adult is.
//   • 📱 💬 Messages › 🤝 Who knows you: each person, one line of what she is to them.
//
//  Service ctx.connect: did(id, data) · word(id, days) · greet(place) → line | "" · waive(roomId, n) → n | 0 ·
//  discount(price) / discounted(off) · take(where) → offer | null · refused(what) · offer · known() · check() ·
//  ROWS / PEOPLE (add a row: ctx.connect.add(row)) · debug.
//  Events: connect:fire {id, who, where} · connect:use {id, kind, where, n}.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, shared, save3d, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { input } from "../../input.js";
import { ROWS, PEOPLE, TUNE, PLACE } from "./data.js";

export const S = store("connect", { v: 1, used: {}, offer: null, refuse: {}, known: {}, loss: { d: "", n: 0 } });
if (!S.used || typeof S.used !== "object") S.used = {};
if (!S.refuse || typeof S.refuse !== "object") S.refuse = {};
if (!S.known || typeof S.known !== "object") S.known = {};
if (!S.loss || typeof S.loss !== "object") S.loss = { d: "", n: 0 };

const DAY = 86400000;
const now = () => Date.now();
export const dayKey = (d = new Date()) => { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const endOfDay = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
// (off = no word, no line, no offer: Dina's mode, and a ?test run that didn't opt in — `&enable=connect` — so a connection
//  never changes another feature's tested price / line)
const dina = () => { const G = ctx.G || {}; return !ctx.enabled("connect") || G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const party = () => !!(ctx.party && ctx.party.active);
export const log = [];
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: now() }, d)); if (log.length > 60) log.shift(); };
const K = { played: 0, last: null };

// ── word gets around (features/memory's log) ─────────────────────────────
/** Remember something notable she did (other places read it back with word(id, days)). */
export function did(id, data = {}) {
    if (dina()) return null;
    note("did", { id });
    if (ctx.memory && ctx.memory.remember) return ctx.memory.remember("w:" + id, data);
    return null;
}
/** The last record of `id` within `days` real days (memory's own kinds work too: "booked") → record | null. */
export function word(id, days = 3) {
    if (!ctx.memory || !ctx.memory.recall) return null;
    const L = ctx.memory.recall(id === "booked" ? "booked" : "w:" + id) || [];
    const r = L[L.length - 1];
    return r && r.at && now() - r.at <= days * DAY ? r : null;
}
// the events features already emit → word
on("casino:jackpot", e => { if (e && e.win >= TUNE.bigWin) did("bigwin", { win: e.win | 0, how: "casino" }); });
on("casino:bet", e => {
    if (!e) return;
    const d = dayKey();
    if (S.loss.d !== d) S.loss = { d, n: 0 };
    S.loss.n = Math.max(0, S.loss.n + (e.bet | 0) - (e.win | 0));
    saveSoon();
    if ((e.win | 0) >= TUNE.bigWin && (e.win | 0) > (e.bet | 0) * 4) did("bigwin", { win: e.win | 0, how: "casino" });
});
on("lottery:settle", e => { if (e && (e.win | 0) >= TUNE.bigWin) did("bigwin", { win: e.win | 0, how: "lottery" }); });
let wreckAt = 0;
on("wreck", () => { wreckAt = now(); });
on("shops:test", e => { if (e && e.phase === "end" && (e.why === "left" || (e.why === "abort" && now() - wreckAt < 4000))) did("testwreck", { why: e.why, car: e.id }); });

// ── standing: derived from what features already count ───────────────────
let s2c = null, s2t = 0;
const s2 = () => { if (!s2c || now() - s2t > 400) { s2c = shared.get(); s2t = now(); } return s2c; };
/** The last row that fired ({ id, who, where, line, at }): talk.js lets it have the room. */
export const debugLast = () => K.last;
/** What a row reads (see data.js). */
export const C = {
    stat: id => ((s2().stats || {})[id] | 0),
    visits: id => { const f = save3d.f.interiors; return (f && f.visits && f.visits[id]) | 0; },
    word,
    coins: () => wallet.coins,
    /** A house that is falling down in the town she is in, that nobody has bought (features/wrecks). */
    wreck: () => !!(ctx.wrecks && ctx.wrecks.on && ctx.wrecks.offer && ctx.town && ctx.town.active && ctx.town.id === ctx.wrecks.offer.town),
    wearing: id => { try { const o = ctx.clothes && ctx.clothes.current(); return !!o && Object.values(o).includes(id); } catch (e) { return false; } },
    local: () => { try { return ctx.perks && ctx.perks.localTown ? ctx.perks.localTown() : ""; } catch (e) { return ""; } },
    get town() { return ctx.town && ctx.town.active ? ctx.town.id : ""; },
    wanted: () => { try { return (ctx.law.warrants || []).length > 0; } catch (e) { return false; } },
    loss: () => (S.loss.d === dayKey() ? S.loss.n | 0 : 0),
    bet: () => { const f = save3d.f.casino; return (f && f.bet) | 0; },
    lanesBest: () => { try { return (ctx.lanes && ctx.lanes.best) | 0; } catch (e) { return 0; } },
    tickets: () => { try { return ctx.cameras ? ctx.cameras.tickets() : []; } catch (e) { return []; } },
    hotelGuest: () => { try { return !!((ctx.hotel && ctx.hotel.stay && ctx.hotel.stay()) || (ctx.perks && ctx.perks.inStay && ctx.perks.inStay("hotel"))); } catch (e) { return false; } },
    tkaSuite: () => { try { return !!(ctx.ilhotel && ctx.ilhotel.tkaSuite()); } catch (e) { return false; } },
    flewBusiness: () => { try { const t = ctx.abroad && ctx.abroad.ticket; return !!(t && t.cls === "business"); } catch (e) { return false; } },
    notoriety: () => { try { return ctx.memory ? ctx.memory.notoriety() : { level: 0 }; } catch (e) { return { level: 0 }; } },
    played: () => K.played,
    /** Is it the talk of the town (talk.js, tales.js › id)? → { at, v } | null */
    tale: (id, days) => { try { return ctx.talk ? ctx.talk.has(id, days) : null; } catch (e) { return null; } },
};

// ── the one waiting offer + the effects ───────────────────────────────────
const offerLive = () => !!(S.offer && S.offer.until > now());
const A = {
    row: null,
    /** ONE offer waits at a time (a fee waived, a price, an opening): { kind: waive | off | open, where, max | pct + cap, say, days }. */
    offer(o) {
        S.offer = Object.assign({ id: A.row && A.row.id, who: A.row && A.row.who, at: now() }, o, { until: o.days ? now() + o.days * DAY : endOfDay() });
        saveSoon();
    },
    boost(id, from) { if (ctx.perks && ctx.perks.give) ctx.perks.give(id, { from }); },
    ping(id) { try { if (ctx.pins && ctx.pins.ping && !ctx.pins.current) ctx.pins.ping(id, { from: "connect" }); } catch (e) { /* not on the map */ } },
    refuse(what) { S.refuse[what] = { until: endOfDay(), id: A.row && A.row.id }; saveSoon(); },
    word: did,
};
/** Is `row` allowed now (not counting its own `when`)? */
function open(row) {
    if (dina()) return false;
    if (row.adult && !ctx.adult) return false;
    const u = S.used[row.id], days = (row.cap && row.cap.days) || 1;
    if (u && (days <= 1 ? dayKey(new Date(u)) === dayKey() : Math.abs(now() - u) < days * DAY)) return false;   // (once a real day / in N days)
    if (row.offer && offerLive()) return false;
    return true;
}
function when(row) { try { return !!row.when(C); } catch (e) { return false; } }
/** Fire `row`: its line (the caller shows it), its effect, it's remembered. → the line. */
function fire(row, name) {
    let line = "";
    try { line = String(row.line(C)); } catch (e) { console.warn("[connect] line", row.id, e); return ""; }
    A.row = row;
    try { row.effect(C, A); } catch (e) { console.warn("[connect] effect", row.id, e); }
    A.row = null;
    S.used[row.id] = now();
    const P = PEOPLE[row.who] || {};
    let k = "";
    try { k = row.knows ? String(row.knows(C)) : ""; } catch (e) { /* */ }
    S.known[row.who] = { name: name || P.name || row.who, line: k, at: now(), id: row.id, place: row.place || "" };
    saveSoon();
    K.last = { id: row.id, who: row.who, where: row.where, line, at: now() };
    note("fire", { id: row.id });
    emit("connect:fire", { id: row.id, who: row.who, where: row.where });
    return line;
}
/** Somebody's thank-you (favors.js): the same effects a row has. who: a PEOPLE-like { name, line, place } for 🤝 Who knows you. */
export function thank(id, give, who) {
    A.row = { id, who: who.key || id };
    // (one offer waits at a time: with one already waiting she gets their good word instead)
    const o = give.offer && !offerLive() ? give.offer : null, b = give.boost || (o ? "" : "charm");
    try { if (o) A.offer(Object.assign({}, o)); if (b) A.boost(b, who.name); } catch (e) { console.warn("[connect] thank", id, e); }
    A.row = null;
    S.known[who.key || id] = { name: who.name, line: who.line, at: now(), id, place: who.place || "" };
    saveSoon();
}
const rowsAt = where => ROWS.filter(r => r.where === where);
/** A place asks: is there a word for her here? → the person's line (effect applied) or "". */
export function greet(place) {
    if (dina()) return "";
    for (const r of rowsAt("greet:" + place)) if (open(r) && when(r)) return fire(r);
    return "";
}
/** Is `what` refused today ("testdrive")? → the reason row id or "". */
export function refused(what) {
    const r = S.refuse[what];
    return r && r.until > now() && !dina() ? r.id || what : "";
}
/** A room's fee: waived by the waiting offer? → n (paid by the house) | 0. Interiors' Room.pay asks. */
export function waive(roomId, n) {
    const o = S.offer;
    if (!offerLive() || o.kind !== "waive" || o.where !== roomId || !(n > 0) || n > (o.max || 0) || n < (o.min || 0) || dina()) return 0;
    S.offer = null; saveSoon();
    note("use", { id: o.id, n });
    emit("connect:use", { id: o.id, kind: "waive", where: roomId, n });
    H.toast(o.say || "🤝 on the house", "gold", { prio: 2, key: "connect" });
    return n;
}
let pendingOff = 0;
/** garage/buy.js asks at the till: the regulars' price where she's standing? → coins off (taken on discounted()). */
export function discount(price) {
    pendingOff = 0;
    const o = S.offer, rt = current();
    if (!offerLive() || o.kind !== "off" || !(price > 0) || dina()) return 0;
    if (!rt || !rt.def || rt.def.id !== o.where) return 0;
    pendingOff = Math.max(0, Math.min(o.cap || price, Math.round(price * (o.pct || 0)), price));
    return pendingOff;
}
export function discounted(off) {
    if (!(off > 0) || !S.offer) return;
    const o = S.offer;
    S.offer = null; saveSoon(); pendingOff = 0;
    note("use", { id: o.id, n: off });
    emit("connect:use", { id: o.id, kind: "off", where: o.where, n: off });
    H.toast(`${o.say || "🤝"} · −${off} 💰`, "gold", { prio: 2, key: "connect" });
}
/** A place takes its waiting offer (Sal's opening) → the offer (gone after) | null. */
export function take(where) {
    const o = S.offer;
    if (!offerLive() || o.where !== where || dina()) return null;
    S.offer = null; saveSoon();
    note("use", { id: o.id });
    emit("connect:use", { id: o.id, kind: o.kind, where });
    return o;
}

// ── delivery 1: the person in the room she walks into ─────────────────────
function personIn(rt, ids) {
    for (const id of ids || []) { const r = rt.byId && rt.byId[id]; if (r && r.p && r.p.obj) return r; }
    return null;
}
/** Is their face in the picture? (Sheldon said it behind the lens, from the shoe counter: to nobody.) */
const FACE = new THREE.Vector3();
function seen(rt, who) {
    const cam = rt.set && rt.set.camera; if (!cam) return true;
    try { who.p.obj.getWorldPosition(FACE); FACE.y += 1.45; cam.updateMatrixWorld(); FACE.project(cam); } catch (e) { return true; }
    return FACE.z < 1 && Math.abs(FACE.x) < 0.98 && FACE.y < 0.98 && FACE.y > -1;
}
/** They're beside her and behind the lens (Sheldon at the shoe counter): while she stands still and leaves the lens alone, it comes
 *  round to them, the way a head turns when somebody clears their throat. */
function glance(rt, who) {
    if (rt.glancing || !(rt.orbitOn && rt.orbitOn()) || !ctx.cam || !ctx.cam.free) return;
    rt.glancing = true;
    const o = who.p.obj.position, l = rt.lulu.obj.position, to = Math.atan2(o.x - l.x, o.z - l.z), t0 = rt.t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const step = () => {
        const d = wrap(to - ctx.cam.free.yaw), idle = !rt.active && !ctx.dialogOpen && Math.hypot(rt.vel.x, rt.vel.z) < 0.3 && !input.lookX && !input.lookY;
        if (rt.disposed || current() !== rt || !idle || Math.abs(d) < 0.5 || rt.t - t0 > 2.5) { rt.glancing = false; return; }
        ctx.cam.free.yaw += d * 0.09;
        rt.wait(1 / 30).then(step);
    };
    step();
}
/** Once she's close enough to SEE them say it (the far end of a shop is off an upright phone's screen, and a speck on one
 *  held sideways): fn() when she is within `r` m of `who` with nothing else going on and their face in the picture
 *  (or after TUNE.saySeen s beside them all the same); never, if she leaves first. */
export function whenNear(rt, who, fn, r = TUNE.sayNear, unseen = 0) {
    const o = who.p.obj.position, l = rt.lulu && rt.lulu.obj && rt.lulu.obj.position;
    const ok = () => (!l || Math.hypot(l.x - o.x, l.z - o.z) <= r && !rt.active && !ctx.dialogOpen) && !(rt.lineUp && rt.lineUp.at === who.p.obj && rt.t < rt.lineUp.till - 0.4);      // (…and they finish the sentence they are on)
    const near = ok(), see = near && (unseen >= TUNE.saySeen || seen(rt, who));
    if (see) { fn(); return; }
    if (near) glance(rt, who);
    rt.wait(0.3).then(() => { if (!rt.disposed && current() === rt) whenNear(rt, who, fn, r, near ? unseen + 0.3 : 0); });
}
export function arrive(rt) {
    if (!rt || !rt.def || dina() || party()) return null;
    for (const row of rowsAt(rt.def.id)) {
        if (!open(row) || !when(row)) continue;
        const who = personIn(rt, row.person);
        if (!who) continue;
        const line = fire(row, who.name);
        if (line) whenNear(rt, who, () => { try { rt.bubble(line, who.p.obj, Math.max(TUNE.sayFor, line.length / 17), { hold: true }); } catch (e) { console.warn("[connect] bubble", e); } });
        return row.id;
    }
    return null;
}
on("interior:enter", e => {
    const rt = current();
    if (!rt || !rt.def || !e || rt.def.id !== e.id || dina()) return;
    if (!rowsAt(e.id).length) return;
    try { rt.wait(TUNE.sayAfter).then(() => { if (!rt.disposed && current() === rt) arrive(rt); }); } catch (e2) { /* */ }
});

// ── delivery 2: a 📱 text from someone who'd text her ────────────────────
/** Check the text rows now (the ticker does this every TUNE.tick s while she's free). → the row id that fired | null. */
export function check() {
    if (dina() || !ctx.phone || !ctx.phone.text) return null;
    for (const row of rowsAt("text")) {
        if (!open(row) || !when(row)) continue;
        const line = fire(row);
        if (!line) continue;
        const P = PEOPLE[row.who] || {};
        try { ctx.phone.text({ from: `${P.icon || "💬"} ${P.name || row.who}`, emoji: P.icon, color: P.color, msg: line, thread: "connect:" + row.who, need: true, dur: 5 }); } catch (e) { console.warn("[connect] text", e); }
        return row.id;
    }
    return null;
}
let tickT = 0;
on("run:start", () => { K.played = 0; });
on("boot", () => {
    setInterval(() => {
        const st = ctx.state;
        if (st !== "playing" && st !== "footRun") return;
        if (ctx.paused) return;
        K.played += 1;
        if ((tickT += 1) < TUNE.tick) return;
        tickT = 0;
        if (ctx.engaged && ctx.engaged()) return;          // (one activity at a time: never mid-chase / mid-job)
        if (ctx.dialogOpen) return;
        try { check(); } catch (e) { console.warn("[connect] check", e); }
    }, 1000);
});

// ── 📱 💬 Messages › 🤝 Who knows you ─────────────────────────────────────
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** Who knows her: [{ who, icon, name, at (the place), line }] newest first. */
export function known() {
    return Object.keys(S.known).map(k => { const P = PEOPLE[k] || {}, r = S.known[k]; return { who: k, icon: P.icon || "🤝", name: r.name || P.name || k, at: r.place || P.at || "", line: r.line || "", t: r.at || 0 }; })
        .sort((a, b) => b.t - a.t);
}
/** The waiting offer as one sentence: "🍕 A slice on the house — waiting for you at Slice of Sinai (from Shloimy)." */
export function waitingLine() {
    if (!offerLive()) return "";
    const o = S.offer, P = PEOPLE[o.who] || {};
    const place = o.place || PLACE[o.where] || P.at || "";      // (o.place: the giver's own — react's Shloimy → Slice of Sinai)
    const what = String(o.wait || "something on the house");
    return `${o.icon || P.icon || "🤝"} ${what.charAt(0).toUpperCase() + what.slice(1)}${place ? ` — waiting for you at ${place}` : " — waiting for you"}${o.from ? ` (from ${o.from})` : ""}.`;
}
function pinHtml() {
    const L = known();
    // (features/react: one line per group — how the block, the precinct, the bar… see her)
    let rx = "";
    try { rx = ctx.react && ctx.react.seenHtml ? ctx.react.seenHtml() : ""; } catch (e) { /* */ }
    if (!L.length) return rx || `<p class="lp-empty">Nobody's noticed you yet. Go be somebody's regular.</p>`;
    let h = rx + L.map(k => `<div class="btn lp-row cn-row"><span class="lp-av">${k.icon}</span><span class="lp-tx"><b>${esc(k.name)}${k.at ? ` <i>· ${esc(k.at)}</i>` : ""}</b><small>${esc(k.line)}</small></span></div>`).join("");
    if (offerLive()) h += `<p class="lp-fine">${esc(waitingLine())}</p>`;
    return h;
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "connect", order: 57, visible: () => !dina() && (Object.keys(S.known).length > 0 || !!(ctx.react && ctx.react.readable && (ctx.react.seen().length || ctx.react.ledgerShown()))),
            row: () => { const L = known(); return { icon: "🤝", color: "#00897B", title: "Who knows you", sub: L.slice(0, 3).map(k => `${k.icon} ${k.name}`).join(" · ") }; },
            render(el) { el.innerHTML = pinHtml(); } });
    } catch (e) { console.warn("[connect] phone", e); }
});

// ── the service ───────────────────────────────────────────────────────────
ctx.connect = {
    did, word, greet, refused, waive, discount, discounted, take, check, known, waitingLine,
    get offer() { return offerLive() ? Object.assign({}, S.offer) : null; },
    ROWS, PEOPLE, TUNE,
    /** Another feature's connection: one data row (see data.js). */
    add(row) { if (row && row.id && !ROWS.some(r => r.id === row.id)) ROWS.push(row); },
    /** A favour someone owed her (features/react): put ONE waiting offer, the same as a row's A.offer — false while one is
     *  already waiting (still one at a time) or in Dina's mode. o: { kind, where, max | pct, say, wait, days, who }. */
    give(o) { if (dina() || offerLive() || !o || !o.kind || !o.where) return false; A.offer(Object.assign({ id: "react:" + (o.who || "favour") }, o)); return true; },
    debug: {
        S, C, log, K, arrive, open, fire: id => { const r = ROWS.find(x => x.id === id); return r ? fire(r) : ""; },
        get last() { return K.last; },
        reset() { S.used = {}; S.offer = null; S.refuse = {}; S.known = {}; S.loss = { d: "", n: 0 }; K.last = null; log.length = 0; saveSoon(); },
    },
};
