// ─────────────────────────────────────────────────────────────────────────
//  features/lottery — 🎟️ THE TRI-STATE MAZEL LOTTERY (the owner, 2026-12-04: "Maybe lottery tickets now that the game
//  is 18+"). A parody state lottery — its own name and games, no real lottery's marks.
//
//   data.js     every name, line + number (the scratch-offs' prize tables, the Kvetch 5's pay table, City Hall's fee)
//   odds.js     the maths, PURE: every game's exact return (all well under 1 — the test checks each from its table), the
//               card's print from (game, prize, seed), the night's numbers from the date (the same for everyone)
//   clock.js    when the Kvetch 5 is drawn: once a real day, 9 PM New York time
//   purse.js    every ticket: the price taken BEFORE anything is drawn, the outcome saved with the ticket, never below 0,
//               the device ledger (an older save code can't un-lose a ticket), small wins paid, big ones held
//   scratch.js  🪙 the scratch card (touch / pad / keys): silver you really scratch, flakes, a hiss, a rumble
//   machine.js  the lotto machines (beside each makolet + Midwood's Gas & Gossip) and their card
//   claim.js    🏛️ big wins (≥ 500) at City Hall's Taxes window, minus the city's "processing fee"
//   phone.js    📱 💬 Messages › 🎟️: her tickets, the countdown, ▶ watch the draw
//
//  THE 18+ SWITCH: `ctx.adult` (core/ctx.js). Off (the iPhone app until an 18+ build is approved): every machine reads
//  OUT OF ORDER, nothing can be bought, no 📱 row, City Hall pays nothing out. Dina's mode: no machines at all.
//  It's a wager — AGENTS golden rule 5's recorded casino exception (owner, 2026-12-04): a real house edge, no way to
//  farm it, the 📺 rewarded ad is never offered around it. Closed on Shabbos / Yom Tov (like the makolet).
//
//  ctx.lottery = { open (on sale right now), buy(game), tickets(), bigWaiting(), claimBig(), drawNumbers(day), debug }
//  Events: lottery:open {at} · lottery:buy {game, price} · lottery:settle {game, win, st} · lottery:claim {sum, fee}
//  Stats (shared save): lottoTickets, lottoWins. 3D save: "lottery" (purse.js); device ledger "luluLottoLedger".
// ─────────────────────────────────────────────────────────────────────────
import { ctx } from "../../core/ctx.js";
import { GAMES, DRAW, TUNE } from "./data.js";
import * as O from "./odds.js";
import * as CL from "./clock.js";
import { S, BOOT, buy, settle, bigWaiting, claimBig, waiting, toCheck, purseDebug } from "./purse.js";
import { machineDebug, selling } from "./machine.js";
import { scratchDebug } from "./scratch.js";
import { claimAtWindow } from "./claim.js";
import { phoneDebug } from "./phone.js";

ctx.lottery = {
    get open() { return selling(); },
    buy: g => (selling() ? buy(g) : { why: "closed" }),
    tickets: () => S.t.slice(),
    bigWaiting, claimBig: () => (ctx.adult ? claimBig() : null),
    drawNumbers: day => O.drawNumbers(DRAW, day || CL.lastDrawn()),
    debug: { S, BOOT, GAMES, DRAW, TUNE, O, CL, settle, waiting, toCheck, purse: purseDebug, machine: machineDebug, scratch: scratchDebug, phone: phoneDebug, claimAtWindow },
};
