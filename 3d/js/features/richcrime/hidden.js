// features/richcrime/hidden.js — 🐐 THE MONEY on the island: what is there, what it costs to move, and what a played day may bring out.
// It is out of reach of a judge's fine and of THE BILLS because it is in neither her pocket nor the bank; that is the whole trick, and it is
// the only place in this folder where coins come back to her: her own, less the fee, never one more than she sent (rules.js › simIsle).
import { ctx, on } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import { S, emit, saveSoon, wallet, letter, story, note, roll, live, holy, herName, onDay, did, warrant } from "./state.js";
import { ISLE, ISLE_L as L, ZIF, FEIFER as F, TAX, SWITCH } from "./data.js";
import * as R from "./rules.js";

/** S.isle = { name, n, since, paper: "hand" | "box" | "goat" | "gone", liked, found: { how, day, told } | null, frozen, quiet, tries: {} } */
export const isle = () => S.isle || null;
export const open = () => !!(S.isle && S.isle.paper !== "hand");
export const amount = () => (S.isle ? S.isle.n | 0 : 0);
export const fmt = n => Math.round(n).toLocaleString("en-US");
const leak = () => { try { const m = ctx.secretary && ctx.secretary.on && ctx.secretary.mine && ctx.secretary.mine(); return m ? +m.leak || 0 : 0; } catch (e) { return 0; } };
const herStory = () => { try { return !!(ctx.scandal && ctx.scandal.on && ctx.scandal.herHeat && ctx.scandal.herHeat() > 0.15); } catch (e) { return false; } };

export function buy(name) {
    if (!live() || !SWITCH.isle || S.isle || !wallet.spend(ISLE.open)) return false;
    S.isle = { name, n: 0, since: S.played, paper: "hand", liked: 0, found: null, frozen: false, quiet: 0, tries: {}, visits: 0 }; saveSoon();
    note("isle", { name }); emit("richcrime:papers", { what: "island", name }); return true;
}
/** Coins to the island. → what arrived (0 = she hasn't got them) */
export function send(n) {
    const I = S.isle; n = Math.round(n); if (!I || I.frozen || I.found || !open() || I.paper === "gone" || n < ISLE.least || !wallet.spend(n)) return 0;
    const k = R.sent(n); if (!I.n) I.since = S.played; I.n += k; I.sum = (I.sum | 0) + n; saveSoon(); note("send", { n, k }); emit("richcrime:hidden", { phase: "in", n: k }); did("hide", { crooked: 1 }, [], "trade"); return k;
}
/** All of it home, less the fee. → what came */
export function bring() { const I = S.isle; if (!I || I.frozen || I.found || I.paper === "gone" || !I.n) return 0; const b = R.home(I.n); I.n = 0; wallet.add(b); saveSoon(); note("bring", { b }); emit("richcrime:hidden", { phase: "out", n: b }); return b; }
/** He ate the only copy: Mr. Feifer prints another, out of what's there. */
export function reprint(box = true) { const I = S.isle; if (!I || I.paper !== "gone") return 0; const c = Math.ceil(I.n * ISLE.newPaper); I.n -= c; I.paper = box ? "box" : "hand"; saveSoon(); note("reprint", { c }); return c; }

/** Is the charge still waiting for a judge? (Lost, bought off or pushed off her file any other way: nothing keeps the island sealed.) */
const onFile = () => { try { const s = shared.get(), all = [].concat(s.wanted || [], (s.lockup && s.lockup.charges) || []); return all.some(c => c === TAX.charge || c === TAX.bribe); } catch (e) { return true; } };
// ── a played day out there ──
onDay(() => {
    const I = S.isle; if (!I || holy() || !live()) return;
    if (I.frozen && !onFile()) { I.frozen = false; I.quiet = S.played + TAX.quiet; saveSoon(); letter(F.name, ZIF.court.free, F.emoji, F.color); note("unsealed", {}); return; }
    if (I.found) { if (S.played - I.found.day >= TAX.waits) late(); return; }
    if (I.visitDue && S.played >= I.visitDue) return interview();
    if (!I.n || I.frozen || I.paper === "gone" || S.played < (I.quiet | 0)) return;
    if (roll() < R.dayP({ n: I.n, days: S.played - I.since, leak: leak(), story: herStory(), goat: I.paper === "goat", liked: I.liked > 1 })) out(R.outHow(roll(), { leak: leak(), goat: I.paper === "goat" }));
});
/** It comes out. */
export function out(how) {
    const I = S.isle, N = herName().toUpperCase(); if (!I) return; note("out", { how });
    if (how === "ate") { I.paper = "gone"; saveSoon(); letter(F.name, L.letters.ate, F.emoji, F.color); emit("richcrime:hidden", { phase: "eaten", n: I.n, how }); return; }
    if (L.head[how]) story(L.head[how](N)); if (how === "talks") letter("Mrs. Glick", L.letters.talks, "📻", "#6A1B9A");
    I.found = { how, day: S.played }; saveSoon(); letter(ZIF.name, ZIF.letter[how] || ZIF.letter.paper, ZIF.emoji, ZIF.color);
    if (how !== "tax" && ctx.highlife && ctx.highlife.on) letter("Mr. Zeitlin", L.zeitlin, "🧾", "#37474F");
    emit("richcrime:hidden", { phase: "found", n: I.n, how }); emit("richcrime:papers", { what: "island", name: I.name, n: I.n });
}
function charge(c) { const I = S.isle; I.found = null; I.frozen = true; saveSoon(); warrant(c); emit("richcrime:hidden", { phase: "charged", n: I.n, how: c }); }
function late() { letter(ZIF.name, ZIF.late, ZIF.emoji, ZIF.color); charge(TAX.charge); }

// ── what she says to Ziffer ──
/** → { ok, line } — `how`: pay | deny | envelope | goat */
export function answer(how) {
    const I = S.isle; if (!I || !I.found) return null; const n = I.tries[how] | 0, h = I.n;
    if (how === "pay") {
        const t = R.taxOn(h), rest = h - t; if (rest < 0 && !wallet.spend(-rest)) return { ok: false, line: ZIF.broke(fmt(-rest)) };
        if (rest > 0) wallet.add(rest); I.n = 0; I.found = null; I.quiet = S.played + TAX.quiet * 2; S.sheet.taxes = (S.sheet.taxes | 0) + 1; saveSoon(); did("paidUp", { trusted: 2, crooked: -1 }, ["gold"]); note("paid", { t, rest }); emit("richcrime:hidden", { phase: "settled", n: Math.max(0, rest), how }); emit("stat", { id: "taxSticker", n: 1 }); return { ok: true, line: ZIF.paid[0], more: ZIF.paid[1], rest };
    }
    I.tries[how] = n + 1;
    if (how === "envelope") {
        const e = R.envelopeFor(h); if (!wallet.spend(e)) { I.tries[how] = n; return { ok: false, line: "It's an empty envelope. He waits, politely, for you to notice." }; }
        if (roll() < R.wayP(how, n)) { I.found = null; I.quiet = S.played + TAX.quiet; saveSoon(); emit("richcrime:hidden", { phase: "slipped", n: h, how }); return { ok: true, line: ZIF.envYes }; } charge(TAX.bribe); return { ok: false, line: ZIF.envNo };
    }
    if (how === "goat") { I.found = null; I.visitDue = S.played + 1; I.quiet = S.played + 2; saveSoon(); return { ok: true, line: ZIF.goatGo }; }
    if (roll() < R.wayP("deny", n)) { I.found = null; I.quiet = S.played + TAX.quiet; saveSoon(); emit("richcrime:hidden", { phase: "slipped", n: h, how }); return { ok: true, line: ZIF.denyYes }; }
    charge(TAX.charge); return { ok: false, line: ZIF.denyNo };
}
/** He flew out to interview the goat. */
function interview() {
    const I = S.isle; I.visitDue = 0; const p = Math.min(0.85, R.wayP("goat", (I.tries.goat | 0) - 1) + (I.liked > 1 ? 0.2 : 0));
    if (roll() < p) { I.n = Math.floor(I.n * (1 - TAX.keep)); I.quiet = S.played + TAX.quiet; saveSoon(); letter(ZIF.name, ZIF.goatWin, ZIF.emoji, ZIF.color); emit("richcrime:hidden", { phase: "slipped", n: I.n, how: "goat" }); }
    else { letter(ZIF.name, ZIF.goatTalk, ZIF.emoji, ZIF.color); charge(TAX.charge); }
}
// ── ⚖️ the judge has spoken: the seal comes off ──
on("law:verdict", e => {
    const I = S.isle; if (!I || !I.frozen || !e || !(e.charges || []).some(c => c === TAX.charge || c === TAX.bribe)) return;
    const guilty = e.verdict !== "dismissed", left = R.afterCourt(I.n, guilty); I.frozen = false; I.quiet = S.played + TAX.quiet;
    if (guilty) { I.n = 0; if (left > 0) wallet.add(left); } saveSoon(); letter(F.name, guilty ? ZIF.court.guilty : ZIF.court.free, F.emoji, F.color); note("court", { guilty, left }); emit("richcrime:hidden", { phase: "settled", n: left, how: guilty ? "guilty" : "free" });
});
