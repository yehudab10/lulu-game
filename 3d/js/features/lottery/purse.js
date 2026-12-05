// features/lottery/purse.js — 💰 every ticket goes through here, on the casino's rules (features/casino/purse.js — the
// same approach, its own records: a ticket isn't a casino bet):
//   • buy(): the price leaves the wallet FIRST (wallet.spend writes the shared save at once; never below 0, no credit),
//     THEN the outcome is drawn (crypto — odds.js) and the ticket is SAVED with it: a scratch-off's prize + its print's
//     seed, a Kvetch 5 ticket's quick-pick numbers (+ its prize, fixed by the date's numbers). Reloading shows the very
//     same card; nothing can be re-rolled.
//   • pay(): a revealed win goes into the wallet once (small ones at a machine; ≥ TUNE.big waits for City Hall —
//     claimBig(), minus the city's "processing fee").
//   • the LEDGER: a small note in this device's storage (NOT in the 💾 save code) of every ticket bought (seq + net).
//     A restored older save code on this device can't un-lose a ticket: at the next boot the losses (or wins) since
//     that code are applied again, never below 0 (the wallet clamps at 0).
import { emit } from "../../core/ctx.js";
import { store, save3d, saveNow, wallet, flushShared } from "../../core/save.js";
import { GAMES, DRAW, TUNE } from "./data.js";
import { rand01, prizeOf, quickPick, drawNumbers, drawPrize } from "./odds.js";
import { ticketDay, drawn, nowMs } from "./clock.js";

const LEDGER = "luluLottoLedger";
const hadStore = !!(save3d.f && save3d.f.lottery);
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
/** The lottery's save: id (whose ledger), seq (tickets bought), net (prizes − prices, all time, counted at purchase),
 *  spent / won (totals), best (biggest prize), t: the tickets in her bag —
 *  { id, k: "s" (scratch-off) | "d" (Kvetch 5), g, p (price), win, seed | nums + day, at, st } where st is
 *  "new" (unscratched / not checked yet) · "paid" · "lost" · "big" (waiting for City Hall) · "claimed". */
export const S = store("lottery", { id: "", seq: 0, net: 0, spent: 0, won: 0, best: 0, t: [] });
if (!S.id) S.id = newId();
if (!Array.isArray(S.t)) S.t = [];

function readLedger() { try { const o = JSON.parse(localStorage.getItem(LEDGER) || "null"); return o && typeof o === "object" ? o : null; } catch (e) { return null; } }
function writeLedger() { try { localStorage.setItem(LEDGER, JSON.stringify({ id: S.id, seq: S.seq, net: S.net })); } catch (e) { /* full / private */ } }

/** What boot found: { restored: delta (an older save code's tickets re-applied) }. */
export const BOOT = { restored: 0 };
(function reconcile() {
    const L = readLedger();
    if (L && L.id && !hadStore && L.seq > 0) S.id = L.id;
    if (L && L.id === S.id && L.seq > S.seq) {
        const d = Math.round((L.net || 0) - (S.net || 0));
        BOOT.restored = d;
        if (d) { wallet.add(d); flushShared(); }        // (a loss: the wallet clamps at 0 — never below)
        S.seq = L.seq; S.net = L.net;
    }
    saveNow();
    writeLedger();
})();

/** Settled tickets past the history's length go (the unsettled ones always stay). */
function prune() {
    const done = S.t.filter(x => x.st === "paid" || x.st === "lost" || x.st === "claimed");
    if (done.length <= TUNE.keep) return;
    const drop = new Set(done.slice(0, done.length - TUNE.keep));
    S.t = S.t.filter(x => !drop.has(x));
}
/** Kvetch 5 tickets she holds for the coming draw. */
export const drawHeld = (day = ticketDay()) => S.t.filter(x => x.k === "d" && x.day === day).length;
/** Test knob: force the next outcome (a scratch-off's prize / a quick pick). */
export const FORCE = { prize: null, nums: null };

/**
 * Buy one ticket: "gefilte" / "kugel" / "mazel" / "parking" (a scratch-off) or "kvetch5" (the nightly draw).
 * The price is taken, THEN the outcome is drawn and saved. → the ticket, or { why: "broke" | "full" }.
 */
export function buy(g) {
    const isDraw = g === "kvetch5", G = isDraw ? DRAW : GAMES[g];
    if (!G) return { why: "none" };
    if (isDraw && drawHeld() >= TUNE.perDraw) return { why: "full" };
    if (!wallet.spend(G.price)) return { why: "broke" };
    const t = { id: newId(), k: isDraw ? "d" : "s", g, p: G.price, win: 0, at: nowMs(), st: "new" };
    if (isDraw) {
        t.day = ticketDay(t.at);
        t.nums = FORCE.nums ? FORCE.nums.slice() : quickPick(DRAW);
        t.win = drawPrize(DRAW, t.nums, drawNumbers(DRAW, t.day));
    } else {
        t.win = FORCE.prize != null ? FORCE.prize : prizeOf(G);
        t.seed = Math.floor(rand01() * 4294967296) >>> 0;
    }
    FORCE.prize = null; FORCE.nums = null;
    S.t.push(t);
    S.seq++; S.net += t.win - t.p; S.spent += t.p;
    if (t.win > S.best) S.best = t.win;
    prune();
    saveNow();
    writeLedger();
    emit("lottery:buy", { game: g, price: t.p });
    emit("stat", { id: "lottoTickets", n: 1 });
    return t;
}
/** The ticket's outcome is on screen now (scratched / checked after the draw): a small win into the wallet (once), a
 *  big one waits for City Hall. → "paid" | "big" | "lost" (or its state, unchanged, when it was settled already). */
export function settle(t) {
    if (!t || t.st !== "new") return t ? t.st : null;
    if (t.k === "d" && !drawn(t.day)) return "new";
    if (t.win <= 0) t.st = "lost";
    else if (t.win >= TUNE.big) t.st = "big";
    else { t.st = "paid"; wallet.add(t.win); flushShared(); S.won += t.win; emit("stat", { id: "lottoWins", n: 1 }); }
    emit("lottery:settle", { game: t.g, win: t.win, st: t.st });
    prune();
    saveNow();
    return t.st;
}
/** The big wins waiting for City Hall: { n, sum, fee, net, list }. */
export function bigWaiting() {
    const list = S.t.filter(x => x.st === "big");
    const sum = list.reduce((a, x) => a + x.win, 0), fee = Math.round(sum * TUNE.fee);
    return { n: list.length, sum, fee, net: sum - fee, list };
}
/** City Hall's window: every big win paid, minus the fee. → { net, fee } | null. */
export function claimBig() {
    const b = bigWaiting();
    if (!b.n) return null;
    for (const x of b.list) x.st = "claimed";
    wallet.add(b.net); flushShared();
    S.won += b.net;
    emit("lottery:claim", { sum: b.sum, fee: b.fee });
    emit("stat", { id: "lottoWins", n: b.n });
    saveNow();
    return { net: b.net, fee: b.fee };
}
/** Unscratched scratch-offs in her bag. */
export const waiting = () => S.t.filter(x => x.k === "s" && x.st === "new");
/** Kvetch 5 tickets whose draw has happened but she hasn't checked. */
export const toCheck = () => S.t.filter(x => x.k === "d" && x.st === "new" && drawn(x.day));
export const purseDebug = { S, BOOT, FORCE, readLedger, writeLedger, LEDGER };
