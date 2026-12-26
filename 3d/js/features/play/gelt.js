// features/play — 🪙 HER GOLDEN DREIDELS BECOME COINS, once (the owner, 2026-11-29: "dreidels in the road seem pointless —
// remove them. Convert existing dreidels to coins.").
//
// The road's golden dreidels are gone (their spots are ordinary road coins now — spots.js). What she had collected
// (lulu3dSave → f.play.dreidels, her lifetime count) is paid out ONE time, the first time this version loads:
//   RATE coins a dreidel — what one was worth in play (every 18 paid a 36-coin CHAI!, i.e. 2 a dreidel) — capped at CAP.
// The flag (f.play.gelt) lives in the same save as the count, so it can't pay twice: a 💾 save code restored from before
// the change brings back BOTH the old count and the old wallet (it converts once more, correctly); a code from after it
// carries the flag; a code with no 3D part keeps this device's flag. Never below zero; the count itself is kept (history).
// One quiet gold toast the first time she's somewhere a toast shows — no pop-up.
import { ctx, on } from "../../core/ctx.js";
import { wallet, saveNow, flushShared } from "../../core/save.js";
import * as H from "../../hud.js";
import { SAVE, stat } from "./common.js";

export const RATE = 2;
export const CAP = 3000;

/** Coins for n dreidels. */
export const geltFor = n => Math.max(0, Math.min(CAP, Math.floor(Math.max(0, +n || 0)) * RATE));

let pending = null, shown = "";
/** Convert once (idempotent). → { n, coins } paid now, or null. */
export function convert() {
    if (SAVE.gelt && SAVE.gelt.done) return null;
    const n = Math.max(0, Math.floor(+SAVE.dreidels || 0)), coins = geltFor(n);
    SAVE.gelt = { done: true, n, coins, at: Date.now() };
    saveNow();                  // (the flag is on disk BEFORE the coins are: a tab closed in between can't pay twice)
    if (coins > 0) {
        wallet.add(coins);
        flushShared();
        stat("dreidelGelt", coins);
        pending = { n, coins };
    }
    return coins > 0 ? { n, coins } : null;
}

on("boot", () => { try { convert(); } catch (e) { console.error("[play] gelt", e); } });
// the toast: the first time she's on the title or out in the world
on("state", ({ to }) => {
    if (!pending || !/^(title|playing|footRun)$/.test(to)) return;
    const { n, coins } = pending;
    pending = null;
    shown = `✨ Your ${n.toLocaleString("en-US")} golden dreidel${n === 1 ? "" : "s"} became ${coins.toLocaleString("en-US")} coins`;
    H.toast(shown, "gold", { key: "dreidel-gelt" });
});

export const geltDebug = { convert, get pending() { return pending; }, /** the toast this page showed ("" = none) */ get shown() { return shown; }, RATE, CAP, geltFor };
