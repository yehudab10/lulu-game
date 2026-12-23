// features/casino/purse.js — 💰 every bet in the casino goes through here (the owner: real bets with her coins, no daily
// cap — AGENTS golden rule 5's one recorded exception — but no way to farm it):
//   • wager(bet, decide): the bet leaves the wallet FIRST (wallet.spend writes the shared save at once; never below 0,
//     no credit), THEN decide() draws the outcome (odds.js, crypto RNG), and the result is SETTLED in the save at once —
//     the win waits in `pending` until the reels show it (collect()). Reload mid-spin → the outcome stands: the next
//     boot pays the pending win. Nothing is drawn from the save, so a reload can't re-roll.
//   • the LEDGER: a small note in this device's storage (NOT in the 💾 save code) of every settled bet (seq + net). A
//     restored older save code on this device can't un-lose a bet: at the next boot the losses (or wins) since that code
//     are applied again, never below 0. (Another device has no ledger — the code carries the casino's own count, and the
//     relay has no casino state: that's the one way round it, and it needs the owner's OK for a server change.)
//   • the visit: the coins she walked in with → the JOKE "responsible gaming" notice once she's lost over 80 % of them.
import { emit } from "../../core/ctx.js";
import { store, save3d, saveNow, wallet, flushShared } from "../../core/save.js";
import { TUNE } from "./data.js";

const LEDGER = "luluCasinoLedger";
const hadStore = !!(save3d.f && save3d.f.casino);
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
/** The casino's own save: id (whose ledger), seq (bets settled), net (won − bet, all time), pending (a win the reels
 *  haven't shown yet), bet / won (totals), visits, best (biggest single win), big (biggest bet); host.js: tier, invited (the
 *  real day of Lenny's last invitation), promise (he promised a stay before the hotel took guests); blackjack.js: hand. */
export const S = store("casino", { id: "", seq: 0, net: 0, pending: 0, bet: 0, won: 0, visits: 0, best: 0, big: 0, tier: 0, invited: -99, promise: false, hand: null, craps: null, holdem: null, roul: null });
if (!S.id) S.id = newId();

function readLedger() { try { const o = JSON.parse(localStorage.getItem(LEDGER) || "null"); return o && typeof o === "object" ? o : null; } catch (e) { return null; } }
function writeLedger() { try { localStorage.setItem(LEDGER, JSON.stringify({ id: S.id, seq: S.seq, net: S.net })); } catch (e) { /* full / private */ } }

/** What boot found: { held: n (a pending win paid now), restored: delta (an older save code's bets re-applied) }. */
export const BOOT = { held: 0, restored: 0 };
(function reconcile() {
    const L = readLedger();
    // (a save with no casino record at all — a code made before the casino existed — is this device's own history)
    if (L && L.id && !hadStore && L.seq > 0) S.id = L.id;
    if (L && L.id === S.id && L.seq > S.seq) {
        const d = Math.round((L.net || 0) - (S.net || 0));
        BOOT.restored = d;
        if (d) wallet.add(d);              // (a loss: flushShared clamps the wallet at 0 — never below)
        S.seq = L.seq; S.net = L.net;
        if (S.pending > 0) S.pending = 0;  // (that code's unshown win is part of the history just re-applied)
        S.hand = null; S.craps = null; S.holdem = null; S.roul = null;     // (…and so are its open hands / bets)
    }
    if (S.pending > 0) { BOOT.held = S.pending; wallet.add(S.pending); S.pending = 0; }
    if (BOOT.restored || BOOT.held) flushShared();
    saveNow();
    writeLedger();
})();

/** Can she bet `n` right now? (the wallet only — the 18+ switch / Dina / the room are index.js's business) */
export const canBet = n => Number.isFinite(n) && n > 0 && wallet.coins >= n;

/** Take a stake (a bet, a double): it leaves the wallet NOW (written at once) and is on the ledger. → false (can't cover). */
export function take(n, game = "slots") {
    if (!Number.isFinite(n) || n <= 0 || (n | 0) !== n) return false;
    if (!wallet.spend(n)) return false;
    S.seq++; S.net -= n; S.bet += n;
    if (n > S.big) S.big = n;
    V.lost += n; V.played = true;
    saveNow(); writeLedger();
    emit("stat", { id: "casinoBets", n: 1 });
    return true;
}
/** A settled win (coins paid back INCLUDING the stake): on the ledger + held in `pending` until it shows (collect). */
export function give(n, game = "slots") {
    n = Math.max(0, Math.round(n || 0));
    if (!n) return 0;
    S.seq++; S.net += n; S.won += n; S.pending += n;
    if (n > S.best) S.best = n;
    saveNow(); writeLedger();
    return n;
}
/**
 * One bet in one go (a slot spin): the bet is taken, THEN decide() → { win, ...anything } (win = coins paid back INCLUDING
 * the stake, 0 = lost). Returns that result, or null (she can't cover it). The win is NOT in the wallet yet: collect(result).
 */
export function wager(bet, decide, game = "slots") {
    if (!take(bet, game)) return null;
    const r = decide() || { win: 0 };
    r.win = give(r.win, game); r.bet = bet; r.game = game; r.paid = false;
    emit("casino:bet", { game, bet, win: r.win });
    return r;
}
/** It has shown (the reels stopped, the dealer turned her cards): the win goes into the wallet (once). */
export function collect(r) {
    if (!r || r.paid) return;
    r.paid = true;
    if (r.win > 0) {
        S.pending = Math.max(0, S.pending - r.win);
        wallet.add(r.win);
        flushShared();
        V.lost -= r.win;
        emit("stat", { id: "casinoWins", n: 1 });
    }
    saveNow();
}

// ── the visit (walked in → walked out) ──
export const V = { inside: false, walkIn: 0, net0: 0, played: false, lost: 0, warned: false };
export function visitStart() { V.inside = true; V.walkIn = wallet.coins; V.net0 = S.net; V.played = false; V.lost = 0; V.warned = false; S.visits++; saveNow(); }
/** What the games made her (+) or cost her (−) since she walked in; null = she hasn't bet yet. */
export const tonight = () => (V.played ? Math.round(S.net - V.net0) : null);
export function visitEnd() { V.inside = false; }
/** The joke notice is due (once a visit): she's lost over 80 % of what she walked in with. → true the once. */
export function warnDue() {
    if (V.warned || !V.inside || V.walkIn < TUNE.warnMin) return false;
    if (V.lost < V.walkIn * TUNE.warnAt) return false;
    V.warned = true;
    return true;
}
export const purseDebug = { S, V, BOOT, readLedger, writeLedger, LEDGER };
