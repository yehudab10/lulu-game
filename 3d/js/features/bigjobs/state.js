// features/bigjobs/state.js — 💼 her save, the played day, and the small things every part of a big job uses.
import { HUSH, clearFor } from "../foot/bubbles.js";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, JOBS, L } from "./data.js";
import * as R from "./rules.js";

const Q = typeof location !== "undefined" ? location.search : "";
const OFF = /[?&]bigjobs=0/.test(Q);
/** next: the played day somebody needs her · offer: who is asking { id, ed, day, met, met: talked } · job: what she's doing { id, ed, step, … } ·
 *  done: [{ id, q, g, n, day }] · wait: letters for a later day. */
export const S = store("bigjobs", { v: 1, day: null, played: 0, mins: 0, next: null, offer: null, job: null, done: [], n: 0, wait: [], earned: 0 });
for (const k of ["done", "wait"]) if (!Array.isArray(S[k])) S[k] = [];
export const LOG = [], F = { holy: null, u: null, fast: false };          // tests: holy · u = the die · fast = short waits
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 120) LOG.shift(); };
export const err = { last: "" };
export const oops = (w, e) => { if (!err.last) err.last = w + ": " + String((e && e.stack) || e).slice(0, 700); console.error("[bigjobs]", w, e); };
export const roll = () => (F.u != null ? (Array.isArray(F.u) ? (F.u.length ? F.u.shift() : Math.random()) : F.u) : Math.random());
// (the ones she heard last don't come round again at once: "She's leading us the long way" five times in one walk)
const HEARD = new WeakMap();
export const pick = a => { let h = HEARD.get(a); if (!h) HEARD.set(a, h = []); const keep = Math.min(4, Math.floor(a.length * 0.6)), L = a.map((_, i) => i).filter(i => !h.includes(i)), i = L[Math.floor(Math.random() * L.length)]; h.push(i); while (h.length > keep) h.shift(); return a[i]; };
export { saveSoon, wallet, emit };

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !OFF && ctx.enabled("bigjobs") && !dina() && !(ctx.region && ctx.region.abroad) && !(ctx.G && ctx.G.tutorial);
export const holy = () => (F.holy != null ? F.holy : holyNow());
/** She is walking about, nothing else has her. */
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && ctx.foot.phase === "walk" && !ctx.view;
const inGame = () => { try { const a = ctx.party && ctx.party.activity; return !!(a && a.k && !/^(lobby|roam|trip)$/.test(a.k)); } catch (e) { return false; } };
export const free = () => onFoot() && !ctx.dialogOpen && !ctx.foot.chasing && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && !inGame();
export const me = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null);
export const dist = (p, x, z) => (p ? Math.hypot(p.x - x, p.z - z) : 1e9);
export const inTown = id => !!(ctx.town && ctx.town.active && !ctx.town.transitioning && ctx.town.id === id);

// ── words ──
// (one line at a time: the next one takes the last one's place, whoever said it, and hers goes when Lulu has walked off)
let said = null;
function show(obj, t, sec, who) { if (said && said.b) said.b.until = 0; clearFor(ctx.foot.obj); const b = ctx.foot.say(obj, t, sec, { own: true }); said = b ? { b, obj, who, end: ctx.time + sec } : null; }
export const talking = () => !!said && ctx.time < said.end;
HUSH.push((anchor, own) => !own && talking());          // (idle remarks, hers or a passer-by's, wait till it's been read)
export function hushFar() { if (!said) return; if (ctx.time > said.end) { said = null; return; } const p = said.obj && said.obj.position; if (said.who === "them" && p && me() && dist(me(), p.x, p.z) > 15) { said.b.until = 0; said = null; } }
export const herSay = (t, sec = 0) => { try { if (t && ctx.foot && ctx.foot.obj) show(ctx.foot.obj, t, sec || Math.max(2.2, t.length / 17), "her"); } catch (e) { /* not on foot */ } };
export const heSays = (p, t, sec = 0) => { try { if (p && t) show(p.obj, t, sec || Math.max(2.6, t.length / 16), "them"); } catch (e) { /* not on foot */ } };
const opts = who => ({ emoji: who.emoji || "💼", color: who.color || "#6D4C41", person: who.p || undefined });
export const tell = (who, t) => say(who.name, t, opts(who));
export const ask = (who, t, list) => choose(who.name, t, list, opts(who));
/** Somebody writes to her: a row in 💬 Messages. */
export function text(from, emoji, msg, color = "#6D4C41") {
    note("text", { from, msg });
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${from}`, emoji, color, msg, thread: "bigjobs:" + from, title: from, need: true, dur: 5 }); } catch (e) { /* no phone */ }
}
export const did = (k, marks) => { try { if (ctx.react && ctx.react.did) ctx.react.did("bigjob:" + k, marks, ["feldman", "gold"], "street"); } catch (e) { /* no react */ } };

// ── who is asking ──
export const defOf = id => JOBS[id];
export const askOf = (id, ed) => { const J = JOBS[id], A = J.asks[(ed | 0) % J.asks.length]; return Object.assign({ name: A.who, emoji: J.emoji, color: J.color, key: A.key || J.key, colors: A.colors, wear: A.wear || [] }, { A, J }); };

// ── places: a town's own metres → the world ──
export function at(town, local) { if (!inTown(town) || !ctx.town.plan) return null; const w = ctx.town.plan.world(local[0], local[1]); return { x: w.x, z: w.z }; }
export function dirOf(face) { const P = ctx.town.plan, a = P.world(0, 0), b = P.world(face[0], face[1]); return { x: b.x - a.x, z: b.z - a.z }; }

// ── the line under the hearts, the pin on the Map ──
let chip = null;
/** What to do next, in one line; "" = nothing. go() → { x, z } | null: which way (a small arrow beside it). */
export function line(t, icon = "💼", go = null) {
    if (!chip || !chip.isConnected) {
        if (!t) return;
        chip = document.createElement("div"); chip.className = "day-chip bj-chip"; H.hudSlot("left").appendChild(chip);
    }
    if (chip.dataset.t === t && chip.dataset.i === icon) return;
    chip.dataset.t = t; chip.dataset.i = icon; chip.textContent = t; chip.classList.toggle("hidden", !t);
    H.objective(chip, { prio: H.OBJ.errand + 2, id: "bigjob", icon, badge: false, label: t, at: go || (() => null) });
}
export const PIN = "bigjob:here";
/** Where that is: a pin on the Map, and the way there (📍). def = { town, local | spot, name } | null */
export function pin(def, ping = true) {
    if (!ctx.pins || !ctx.pins.add) return;
    const k = def ? JSON.stringify(def) : ""; if (pin.k === k) return; pin.k = k;
    ctx.pins.remove ? ctx.pins.remove(PIN) : 0; if (!def) return;
    ctx.pins.add(Object.assign({ id: PIN, icon: "💼", cat: "town", sub: "a very big job" }, def)); if (ping) try { ctx.pins.ping(PIN, { from: "bigjob" }); } catch (e) { note("noPing", { e: String(e) }); }
}

// ── the end of a job ──
/** It's over: how well (0 … 1) → she's paid, and the next person hears about her. o: { pay (another amount: a crooked end), tale: {…} } */
export function finish(q, o = {}) {
    const j = S.job; if (!j) return null;
    const g = o.grade || R.gradeOf(q), n = o.pay != null ? o.pay : R.payOf(q), rec = { id: j.id, ed: j.ed, q: Math.round(q * 100) / 100, g, n, day: S.played };
    S.job = null; S.n++; S.done.push(rec); while (S.done.length > 24) S.done.shift(); S.next = S.played + R.gapAfter(g, roll()); S.earned += n;
    pin(null); line("");
    if (n > 0) { addCoins(n, "bigjob:" + j.id); H.toast(`+${n.toLocaleString("en-US")} 💰`, "gold", { prio: 3, key: "bigjob" }); }
    emit("stat", { id: "bigJobs", n: 1 }); if (g === "great") emit("stat", { id: "bigJobsGreat", n: 1 });
    emit("bigjobs:done", Object.assign({ id: j.id, g, q: rec.q, n, who: askOf(j.id, j.ed).name }, o.tale || {})); note("done", rec);
    did(j.id + ":" + g, o.crooked ? { crooked: 1 } : g === "flop" ? { wild: 1 } : { trusted: 1, kind: 1 }); saveSoon();
    return rec;
}
/** She gives it back. Nothing is paid, nobody is ruined; it is remembered. */
export function drop() {
    const j = S.job; if (!j) return; const w = askOf(j.id, j.ed); S.job = null; S.next = S.played + R.gapAfter("flop", roll()); pin(null); line(""); text(w.name, w.emoji, L.drop.said[j.id]);
    emit("bigjobs:drop", { id: j.id }); note("drop", { id: j.id }); saveSoon();
}
/** She said yes. */
export function begin(id, ed) { S.offer = null; S.job = { id, ed, step: "", secs: 0, day: S.played }; note("begin", { id, ed }); emit("bigjobs:start", { id }); saveSoon(); return S.job; }

// ── time: played days (highlife's and realestate's clock), and minutes of play ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) {
    if (S.day === d) return; if (S.day != null) S.played++; S.day = d;
    if (!holy()) { const due = S.wait.filter(w => w.at <= S.played); S.wait = S.wait.filter(w => w.at > S.played); for (const w of due.slice(-2)) text(w.from, w.emoji, w.msg, w.color); }
    // (somebody else did it: a cousin, usually)
    const o = S.offer; if (o && S.played - o.day >= R.SUPPLY.waits && !holy()) { const w = askOf(o.id, o.ed); if (o.met) text(w.name, w.emoji, L.gone[o.id]); S.offer = null; S.next = S.played + 2; pin(null); note("gone", { id: o.id }); }
    saveSoon();
}
if (typeof setInterval === "function") setInterval(() => {
    try { if (!live() || ctx.paused || !ctx.G || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return; newDay(); S.mins += 1 / 12; if (S.job) S.job.secs = (S.job.secs || 0) + 5; } catch (e) { oops("clock", e); }
}, 5000);
on("run:start", () => { try { if (live()) newDay(); } catch (e) { oops("day", e); } });

/** Does somebody need her now? → the offer (made now if it's time) | null */
export function offerNow() {
    if (S.offer || S.job) return S.offer;
    if (S.next == null ? !R.firstDue(S.played, S.mins) : S.played < S.next) return null;
    const done = S.done.map(d => d.id); let id = R.nextJob(done); if (SWITCH[id] === false) return null;
    S.offer = { id, ed: R.editionOf(id, done, JOBS[id].asks.length), day: S.played, met: false, seen: 0 }; saveSoon(); note("offer", { id }); return S.offer;
}
