// features/vanish/after.js — 📮 what comes after: for a few played days a file may come back. The client books a vacation in the very town; he buys an umbrella from a mustache he knows; too many of them in
// one town and somebody writes home. She may tell the truth (then two people who weren't speaking speak), talk her way out, pay it back, or warn the one over there. Doing nothing: he finds out by himself.
import { ctx, on } from "../../core/ctx.js";
import * as R from "./rules.js";
import { CASES, AFTER as T, LULU } from "./data.js";
import { S, F, holy, wallet, spend, pick, fill, face, ME, say, choose, herSay, text, roll, log, oops, saveSoon, emit } from "./state.js";
void LULU;
const PL = () => ctx.gone.debug.PLACES, town = p => (PL()[p] || {}).town || "", other = t => (t === "telaviv" ? "jerusalem" : "telaviv"), first = n => n.split(" ").filter(x => !/^Mrs?\.|^Dr\./.test(x))[0];
const where = f => { const e = ctx.gone.get("vanish:" + f.c); return e ? e.place : f.place; };          // (she may have moved them since)
const words = (f, more = {}) => { const c = CASES[f.c], t = town(where(f)); return Object.assign({ a: c.a.name, n: first(c.t.name), t: c.t.name, p: T.town[t] || t, o: T.town[other(t)] }, more); };
const file = () => S.trouble && S.files.find(f => f.c === S.trouble.c);
/** What the town makes of it is ci/missing's (ctx.missing, optional): "They say …". */
export const clue = (what, c, w = 1) => { try { if (ctx.missing && ctx.missing.clue) ctx.missing.clue(what, { w, about: "vanish:" + c, on: "lulu" }); } catch (e) { oops("clue", e); } };
/** While a file is open the story needs them where they are (nobody else may send them home). */
const hold = (c, on) => { const e = ctx.gone.get("vanish:" + c); if (e) ctx.gone.add(Object.assign(e, { keep: !!on })); };
const close = st => { const f = file(); if (f) { f.st = st; hold(f.c, false); } log("after", { c: S.trouble && S.trouble.c, st }); emit("vanish:after", { c: S.trouble && S.trouble.c, how: st, client: f && CASES[f.c].a.name, name: f && CASES[f.c].t.name }); S.trouble = null; saveSoon(); };
/** As much of n as she has. */
const giveBack = n => { const k = Math.min(n, wallet.coins); if (k > 0) spend(k); return k; };
export function begin(f, kind) { S.trouble = { c: f.c, corner: f.corner | 0, kind, day: S.played }; hold(f.c, true); saveSoon(); const a = CASES[f.c].a; text(a.name, a.emoji, a.color, fill(T.text[kind], words(f))); log("trouble", { c: f.c, kind }); }
/** A played day has gone by: what she left lying comes home by itself; else, maybe, somebody finds out. */
export function day() {
    if (holy()) return; const f0 = file(); if (S.trouble && !f0) S.trouble = null;
    if (S.trouble) { if (S.played - S.trouble.day >= R.AFTER.until && !S.job) burst(); return; } if (S.job || S.offer) return;
    const files = S.files.map(f => Object.assign({}, f, { place: where(f) })); for (let i = 0; i < files.length; i++) if (R.open(files[i], S.played) && roll() < R.risk(files[i], files, town)) { begin(S.files[i], R.kindOf(files[i], files, town)); return; }
}
export function burst() {
    const f = file(), a = CASES[f.c].a, k = S.trouble.kind; text(a.name, a.emoji, a.color, fill(T.late[k], words(f))); giveBack((f.paid || 0) + (k === "seen" ? R.AFTER.stamp : 0)); clue(T.clue[k], f.c, k === "trip" ? 1 : 2); close("found"); herSay(T.her[0], 4);
}
/** ✋ the client, at the corner. */
export async function settle(scene, A) {
    const f = file(); if (!f) { S.trouble = null; return; } const c = CASES[f.c], k = S.trouble.kind, w = words(f), full = f.paid || 0, fr = { framed: true }, he = x => say(c.a.name, fill(x, w), face(c.a, A.p, fr));
    await scene(async sc => {
        if (await he(T.open[k]) < 0 || sc.cut) return; const i = await choose("Lulu", T.ask, [T.opts.truth, fill(T.opts[k], w), fill(T.opts.back, { c: full })], Object.assign({}, ME, fr)); if (sc.cut || i < 0) return;
        if (i === 0) {
            for (const x of T.truth) { await he(x); if (sc.cut) return; } const call = T.call[f.c]; await say(c.t.name, fill(call[0], w), face(c.t, null, fr)); if (sc.cut) return; if (A.p) A.p.act("cry"); await he(call[1]); if (sc.cut) return;
            await he(fill(T.peace[0], { c: R.AFTER.truth })); if (sc.cut) return; giveBack(R.AFTER.truth); close("peace"); if (A.p) A.p.act("hug"); await say("Lulu", T.peace[1], Object.assign({}, ME, fr)); return;
        }
        if (i === 1) { if (roll() < R.AFTER.talk) { await he(T.fooled[k === "trip" ? 0 : k === "seen" ? 1 : 2]); if (!sc.cut) close("talked"); return; } await he(pick(T.caught)); if (sc.cut) return; const n = Math.round(full / 2); if (giveBack(n) < n) await he(T.poor); close("half"); return; }
        if (giveBack(full) < full) await he(T.poor); close("refund"); await he(T.refund);
    });
}
/** Over there: she can warn them that he's coming. Anything else is the ordinary talk (ctx.gone). */
async function warn(row, io) {
    const t = S.trouble; if (!t || t.kind !== "trip" || row.id !== "vanish:" + t.c) return false; const f = file(); if (!f) return false; const w = words(f), o = { emoji: "😱", color: CASES[f.c].t.color, person: io.person }, i = await io.choose(row.newName, fill(T.warn[0], w), T.warn[1].map(x => fill(x, w)), o); if (i < 0) return true;
    if (i === 0) { await io.say(row.newName, fill(T.warn[2], w), o); const to = Object.keys(PL()).filter(p => town(p) === other(town(row.place)))[0]; ctx.gone.move(row.id, to); close("moved"); } else await io.say(row.newName, fill(T.warn[3], w), o); return true;
}
// (somebody else ended their hiding: an old story, nobody comes back about it)
on("gone:back", e => { if (!e || e.by !== "vanish" || e.how === "moved on") return; const c = String(e.id).slice(7), f = S.files.find(x => x.c === c && !x.st); if (f) { f.st = "home"; if (S.trouble && S.trouble.c === c) S.trouble = null; saveSoon(); } });
on("boot", () => { if (ctx.gone && ctx.gone.handle) ctx.gone.handle("vanish", warn); });
void F;
