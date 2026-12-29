// features/bigidea/mates.js — 🤝 TWO PLAYERS BEHIND ONE IDEA (roadmap 88 › join in). One asks, the owner says yes; both see it, both
// help, both answer for it. The relay keeps who (server/ideas.mjs › PARTNERS, WORLD.ideaMates); nothing here without it.
//   the partner pays her part once (ideas.js › shareOf) and half of every upkeep, on her own phone; a shop earns her a rate on what SHE
//   put in; found out = she's in 2B too. No coins ever go from one player to the other, no text is sent.
//   her answers are said now and count on the next beat (the row's `p`): the owner's phone stays the one that counts the beats.
// S.with[id] = { name, paid, town, up (calm beats paid), did: [beat, who, act, name], had, caught } — the runs themselves are read, never saved.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { N, post, sure, probe } from "../works/net.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { REPLIES } from "./people.js";
import { MATES, UI } from "./data.js";

export const EVERY = 120;
const S = E.S, sec = () => performance.now() / 1000, R = { at: -1e9, busy: false };
if (!S.with || typeof S.with !== "object" || Array.isArray(S.with)) S.with = {};
if (!Array.isArray(S.asked)) S.asked = [];
export const can = () => !!(N.on && N.named && N.cfg && N.cfg.mates && E.live());
export const askedFor = run => S.asked.includes(run.id);
/** May she ask to go in on this one? (another player's, no partner yet, still going) */
export const open = run => can() && !!run && !!run.foreign && !run.part && !run.duo && E.ON(run);
const fill = (s, run, name) => s.split("{name}").join(name).split("{gist}").join(I.gist(run.idea));
const ima = msg => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: MATES.text.from, emoji: "💜", color: "#7E57C2", msg, thread: "ima", need: true }); } catch (e) { /* no phone */ } };
const blocked = () => { try { return new Set(((ctx.friends && ctx.friends.blocked) || []).map(b => String(b.n || "").toLowerCase())); } catch (e) { return new Set(); } };
/** Who's waiting for her word about this run (nobody she has blocked). */
export const waiting = run => { const no = blocked(); return !can() || run.m || !E.ON(run) ? [] : (run.asks || []).filter(n => !no.has(String(n).toLowerCase())); };
export const allWaiting = () => (can() ? E.going().reduce((n, r) => n + waiting(r).length, 0) : 0);

/** She asks. → what the man with the clipboard says */
export async function ask(run) {
    if (!open(run)) return { ok: false, say: MATES.say.off }; if (!canPay(I.shareOf(run.idea, E.worldOf(run)))) return { ok: false, say: MATES.say.broke };
    const a = await post("ask", { id: run.id }); if (a.ok || a.why === "asked") { if (!S.asked.includes(run.id)) S.asked.push(run.id); if (S.asked.length > 20) S.asked.shift(); saveSoon(); }
    return { ok: !!a.ok, say: a.ok ? MATES.say.ok : MATES.say[a.why] || MATES.say.off };
}
/** The owner's word: yes or no to somebody who asked, or goodbye to the partner she has. */
export async function decide(run, name, yes) {
    const a = await post("mate", { id: run.id, name, yes: yes ? 1 : 0 }); if (a.ok && a.row) E.take(run, a.row); else if (a.why === "gone") run.asks = (run.asks || []).filter(n => n !== name);
    saveSoon(); return !!a.ok;
}
/** A partner answers one of them. It counts on the next beat. → { ok, say } | { no } */
export async function help(run, who, act) {
    const W = E.worldOf(run), A = I.acts(run, who, W).find(a => a.id === act && I.MATE_ACTS.includes(a.id)), w = S.with[run.id]; if (!A || !w) return { no: "" }; if (A.cost && !canPay(A.cost)) return { no: UI.broke };
    const a = await sure("help", { id: run.id, who, act }); if (!a.ok && !(a.lost && a.why === "once")) return { no: a.why === "once" || a.why === "busy" ? MATES.think : a.why === "off" || a.why === "rate" ? MATES.say.off : UI.wait };
    if (A.cost) buyExtra("idea", "mate:" + who, A.cost); w.did = [a.at || run.b + 1, who, act, (run.fights.find(f => f.who === who) || {}).name || ""]; saveSoon(); emit("bigidea:helped", { id: run.id, who, act }); return { ok: true, say: MATES.think };
}
export async function leave(run, why = "") { const w = S.with[run.id]; if (!w) return; await post("leave", { id: run.id }); gone(run.id, why || MATES.leave + "."); }
function gone(id, text) { const r = E.GUESTS.part.find(x => x.id === id); delete S.with[id]; E.GUESTS.part = E.GUESTS.part.filter(x => x.id !== id); if (text) E.tellNews(r || null, text); saveSoon(); emit("bigidea:parted", { id }); }

/** A row she's a partner in → the run she lives with. */
function runOf(row, now) { const run = I.replay(row), i = run && I.rowIdea(row); return run && i ? Object.assign(run, { by: "player", part: 1, foreign: 1, name: String(row.n || "").slice(0, 24) || "Somebody", duo: `${row.n} and ${row.m}`, i0: i, w: row.w, a: [], c: [], town: row.town, yes: row.yes | 0, no: row.no | 0, t0: row.t, age: run.st === "stands" ? Math.floor(Math.max(0, now - row.t) / 7200000) : 0 }) : null; }
/** What the relay says about both sides of it. */
export async function sync(force) {
    if (R.busy || !E.live() || (!force && !N.on)) return; R.busy = true; R.at = sec();
    try {
        if (!N.on && !(await probe())) return; if (!can()) return; const h = await post("hello"); if (!h.ok) return; const now = Date.now() + N.skew;
        for (const row of h.mine || []) { const r = S.runs.find(x => x.id === row.id); if (r) E.take(r, Object.assign({}, row, { p: (row.p || []).concat((r.p || []).filter(x => x[0] > row.b)) })); }
        S.asked = S.asked.filter(id => (h.asked || []).includes(id) || (h.with || []).some(r => r.id === id)); const part = [];
        for (const row of h.with || []) {
            const run = runOf(row, now); if (!run) continue; let w = S.with[row.id];
            if (!w) {      // (they said yes: she pays her part now, once)
                const n = I.shareOf(run.i0, I.worldFor(row)); if (!canPay(n) || !buyExtra("idea", "share:" + row.id, n).ok) { post("leave", { id: row.id }); S.asked = S.asked.filter(x => x !== row.id); ima(fill(MATES.text.poor, run, run.name)); continue; }
                w = S.with[row.id] = { name: run.name, paid: n, town: row.town, up: 0, had: run.had.includes("forged") ? 1 : 0, caught: run.caught | 0 }; S.asked = S.asked.filter(x => x !== row.id); ima(fill(MATES.text.yes[Math.floor(I.roll(row.id, "yes") * 2)], run, run.name)); emit("bigidea:partner", { id: row.id, name: run.name, paid: n });
            }
            run.paid = w.paid; part.push(run); E.GUESTS.part = E.GUESTS.part.filter(x => x.id !== run.id).concat(run); E.GUESTS.list = E.GUESTS.list.filter(x => x.id !== run.id);
            if (w.did && run.b >= w.did[0]) { const f = run.fights.find(x => x.who === w.did[1]), L = REPLIES[w.did[2]][f && !f.left ? 0 : 1]; if (L.length) E.tellNews(run, `${w.did[3]}: “${L[run.b % L.length]}”`, { t: "mate" }); delete w.did; }
            if (!w.had && run.had.includes("forged")) { w.had = 1; emit("bigidea:blame", { id: run.id }); }
            if ((run.caught | 0) > (w.caught | 0)) { w.caught = run.caught; emit("bigidea:caught", { id: run.id }); }
        }
        E.GUESTS.part = part; for (const id of Object.keys(S.with)) if (!part.some(r => r.id === id)) gone(id, fill(MATES.over, { idea: { do: "ban", what: "pigeons", where: "midwood", how: "own", seed: 1 } }, S.with[id].name)); saveSoon();
    } catch (e) { console.warn("[bigidea] mates", e); } finally { R.busy = false; }
}
/** A morning or an evening: her half of the upkeep. Nobody pays it for her. */
on("bigidea:calm", () => { for (const r of E.GUESTS.part.slice()) if (r.st === "stands") { const n = Math.ceil(I.price(r.idea, E.worldOf(r)).keep.hers / 2); if (n > 0 && (!canPay(n) || !buyExtra("idea", "half:" + r.id, n).ok)) leave(r, MATES.rent); } });
let t = 0;
hook("hud", dt => { if ((t -= dt) > 0) return; t = 5; if (sec() - R.at < EVERY || ctx.paused) return; if (Object.keys(S.with).length || S.asked.length || S.runs.some(r => r.row && E.ON(r))) sync(); });
export const matesDebug = { R, sync, runOf };
