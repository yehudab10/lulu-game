// ─────────────────────────────────────────────────────────────────────────
//  features/regulars — 🫶 PEOPLE WHO ASK FOR HER (roadmap 104 B, ci/bigjobs; the owner 2026-12-23: "increase more potential for more money else
//  where"). Six people she already works for without knowing it: a fare, a delivery, a guest's car, a customer. The second job of a kind is for somebody who
//  remembers the first. They tip (10 % … 40 % of the job's own pay), stand somewhere she can find them, tell her how it's going, one chapter
//  at a time, and next time they ask whether she remembers. She does: they ask for HER, tip more, send a cousin. She doesn't: they're hurt.
//    data.js who they are + every word · rules.js the maths, pure (and the sim) · index.js this: the jobs' events, the street, ✋
//  Nothing new on the screen: a tip is one line, the rest is said by a person or written in 💬 Messages. Nothing in Dina's mode, on Shabbos / Yom Tov.
//  ctx.regulars = { on, list(), debug } · events regulars:met { id } · regulars:tip { id, n } · regulars:chapter { id, ch } · regulars:end { id }.
//  `?regulars=0` off; tests: &enable=…regulars,bigjobs. The people on the street are bigjobs' Actor (features/bigjobs/street.js).
// ─────────────────────────────────────────────────────────────────────────
import { overCar } from "../bigjobs/overcar.js";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { Actor } from "../bigjobs/street.js";
import { SWITCH, PEOPLE, L } from "./data.js";
import * as R from "./rules.js";

const OFF = typeof location !== "undefined" && /[?&]regulars=0/.test(location.search), IDS = Object.keys(PEOPLE);
export const S = store("regulars", { v: 1, day: null, played: 0, n: {}, who: {}, ask: null, asked: -9, tips: 0 });
for (const k of ["n", "who"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
const F = { holy: null, order: null }, LOG = [], A = {}, W = { busy: false, err: "" };
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 60) LOG.shift(); }, oops = (w, e) => { if (!W.err) W.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[regulars]", w, e); };
const pick = a => a[Math.floor(Math.random() * a.length)], rec = id => S.who[id] || (S.who[id] = R.blank());
export const live = () => SWITCH.on && !OFF && ctx.enabled("regulars") && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "") && !(ctx.region && ctx.region.abroad);
const holy = () => (F.holy != null ? F.holy : holyNow());
function text(id, msg) { const p = PEOPLE[id]; note("text", { id, msg }); try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${p.emoji} ${p.name}`, emoji: p.emoji, color: p.color, msg, thread: "regular:" + id, title: p.name, need: true, dur: 5 }); } catch (e) { /* no phone */ } }

// ── a job is done: was it for one of them? ──
const KIND = { cab: "cab", delivery: "food" }, EARN = { delivery: "box", valet: "valet", shift: "shift", ride: "ride", shopOrder: "order" };
/** kind: cab | food | box | valet | shift | ride | order · pay: what the job itself paid. → who, or "" */
export function done(kind, pay) {
    if (!live() || holy() || !(pay > 0)) return ""; S.n[kind] = (S.n[kind] | 0) + 1; saveSoon(); if (S.n[kind] < R.TUNE.second) return "";
    // (who asked for her first; then who she knows least)
    const L_ = IDS.filter(id => PEOPLE[id].kinds.includes(kind) && R.wants(rec(id))).sort((a, b) => (S.ask && S.ask.id === b) - (S.ask && S.ask.id === a) || rec(a).jobs - rec(b).jobs), id = L_[0]; if (!id) return "";
    const p = PEOPLE[id], r = rec(id), fresh = !r.met, n = R.served(r, pay, S.played); if (S.ask && S.ask.id === id) S.ask = null; saveSoon();
    if (n > 0) { S.tips += n; addCoins(n, "regular:" + id); emit("stat", { id: "regularTips", n }); emit("regulars:tip", { id, n, name: p.name }); setTimeout(() => { try { H.toast(`${p.emoji} ${pick(p.tip)} +${n} 💰`, "gold", { key: "regular" }); } catch (e) { /* no hud */ } }, 2600); }
    if (fresh) { emit("regulars:met", { id, name: p.name }); setTimeout(() => text(id, p.first), 6000); } note("served", { id, kind, n }); return id;
}
on("hustle:end", e => { try { if (e && e.result === "pass" && KIND[e.id]) done(KIND[e.id], e.pay); } catch (x) { oops("job", x); } });
on("earn:job", e => { try { if (e && e.phase === "done" && EARN[e.kind]) done(EARN[e.kind], e.pay); } catch (x) { oops("job", x); } });

// ── they stand somewhere ──
const her = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.phase === "walk" && !ctx.view ? ctx.foot.pos : null);
function people() { const on_ = live() && !holy(); for (const id of IDS) { const r = S.who[id], want = on_ && !!(r && r.met); if (want && !A[id]) { const p = PEOPLE[id]; A[id] = new Actor(Object.assign({ name: p.name, emoji: p.emoji, color: p.color, key: p.key, colors: p.colors, wear: p.wear }, p.at)); pinOf(id); } if (!want && A[id]) { A[id].remove(); delete A[id]; } } }
function pinOf(id) { const p = PEOPLE[id]; try { ctx.pins.add({ id: "regular:" + id, name: p.name, icon: p.emoji, cat: "town", town: p.at.town, local: p.at.local, sub: p.sub }); ctx.pins.discover("regular:" + id); } catch (e) { /* no map */ } }

/** ✋: how it's going. */
export async function talk(id) {
    const p = PEOPLE[id], r = rec(id), a = A[id], o = { emoji: p.emoji, color: p.color, person: a && a.p }, act = g => { try { if (a && a.p) a.p.act(g); } catch (e) { /* gone */ } }; if (W.busy) return; W.busy = true; if (a) a.talking = true;
    try {
        if (r.cross || r.gone) { const names = L.names(p.name), at = S.played % 3, list = names.slice(1); list.splice(at, 0, names[0]); const i = await choose(p.name, L.cross(p.name), list, o); if (i < 0) return; const ok = list[i] === p.name; if (ok) { R.madeUp(r, S.played); act("nod"); } else act("shrug"); saveSoon(); note("sorry", { id, ok }); await say(p.name, ok ? L.ok : L.no, o); return; }
        r.day = S.played; if (!R.hasNews(r, p.ch.length)) { saveSoon(); const L2 = p.luft && ctx.roadster && ctx.roadster.mine ? p.luft.concat(p.idle) : p.idle, k = r.said = (r.said | 0) + 1; await say(p.name, L2[(k - 1) % L2.length], o); return; }
        const was = r.ch ? p.ch[r.ch - 1] : null;
        if (was) { const list = was.a.slice(), right = list[0]; if ((S.played + r.ch) % 2) list.reverse(); list.push(L.who); const i = await choose(p.name, was.q, list, o); if (i < 0) return; const ok = list[i] === right, how = R.answered(r, ok); saveSoon(); act(ok ? "hop" : "shrug"); note("asked", { id, ok }); await say(p.name, list[i] === L.who ? L.whoHurt : pick(how === "warm" ? L.warm : L.hurt), o); if (!ok) return; }
        const c = p.ch[r.ch]; await say(p.name, c.t, o); r.ch++; const last = r.ch >= p.ch.length && !r.end; if (last) { r.end = 1; addCoins(R.TUNE.end, "regular:end"); } saveSoon(); emit("regulars:chapter", { id, ch: r.ch }); note("chapter", { id, ch: r.ch });
        if (r.cousin === 1) { r.cousin = 2; saveSoon(); await say(p.name, p.cousin, o); } if (last) { act("give"); await say(p.name, L.end(R.TUNE.end), o);          // (the coins are hers BEFORE he says it: closing the page on his last words lost them for good)
            emit("regulars:end", { id, name: p.name }); }
    } finally { W.busy = false; if (a) a.talking = false; }
}

// ── time ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) {
    if (S.day === d) return; if (S.day != null) S.played++; S.day = d; saveSoon(); if (holy() || !live()) return; let said = 0;
    for (const id of IDS) { const r = S.who[id]; if (!r) continue; const how = R.dayPassed(r, S.played); if (how && !said++) text(id, how === "gone" ? PEOPLE[id].gone : PEOPLE[id].alone); }
    // (one of them asks for her, by name, now and then)
    if (!said && S.played - S.asked >= R.TUNE.asks) { const c = IDS.filter(id => S.who[id] && S.who[id].bond >= 1 && !S.who[id].gone && !S.who[id].cross); if (c.length) { const id = c[S.played % c.length]; S.ask = { id, day: S.played }; S.asked = S.played; S.who[id].wait = 0; const q = S.who[id], n = q.q = (q.q | 0) + 1; text(id, PEOPLE[id].asks[(n - 1) % PEOPLE[id].asks.length]);          // (in turn: the same words twice running are a machine)
        } } saveSoon();
}
if (typeof setInterval === "function") setInterval(() => { try { if (!live() || ctx.paused || !ctx.G || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return; newDay(); for (const id in S.who) if (S.who[id].wait > 0) S.who[id].wait -= 5; } catch (e) { oops("clock", e); } }, 5000);
on("boot", () => {
    if (!SWITCH.on || OFF) return; let t = 0; hook("hud", dt => { if ((t -= dt || 0.016) > 0) return; t = 0.5; try { people(); } catch (e) { oops("people", e); } });
    for (const id of IDS) ctx.foot.addSpot({ id: "regular:" + id, get r() { return overCar(2.1); }, first: true, short: "TALK", pos: () => (A[id] && A[id].p && !W.busy && !ctx.dialogOpen && her() ? A[id].p.obj.position : null), label: () => L.label(PEOPLE[id].name), act() { talk(id).catch(e => { W.busy = false; oops("talk", e); }); return true; } });
});
ctx.regulars = { get on() { return live(); }, list: () => IDS.filter(id => S.who[id] && S.who[id].met).map(id => Object.assign({ id, name: PEOPLE[id].name }, S.who[id])), debug: { S, F, A, LOG, R, PEOPLE, done, talk, newDay, err: () => W.err, days(n = 1) { for (let i = 0; i < n; i++) newDay((S.day == null ? 0 : S.day) + 1); return S.played; } } };
