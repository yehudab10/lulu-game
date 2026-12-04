# ci/lottery — 🎟️ lottery tickets (the owner, 2026-12-04: "Maybe lottery tickets now that the game is 18+.")

## Plan (≤ 15 lines)
1. `features/lottery/` → `ctx.lottery`: THE TRI-STATE MAZEL LOTTERY (a parody: own name, own games, no real marks). Behind `ctx.adult` + not Dina.
2. `odds.js` (pure): 4 scratch-offs as prize tables (Gefilte Gold 2 · Find the Kugel 5 · Mazel Millions 20 · Alternate Side Parking 50,
   return 0.65–0.72) + the nightly KVETCH 5 (pick 5 of 32, quick-pick only, return ≈ 0.5); `rtp()` for the test; the card's printed
   layout = a pure function of (game, prize, seed); the night's numbers = a hash of the New York date (same for everyone).
3. `purse.js`: the casino's rules — the price leaves the wallet FIRST, the outcome (the prize + the card's seed / her numbers) is drawn
   with crypto and SAVED at purchase; its own device ledger (seq + net) so an older save code can't un-lose a ticket; never below 0.
4. `scratch.js`: the card — a printed canvas under a silver canvas; finger / mouse drag, pad stick + hold ✕, keys arrows + hold Space;
   flakes, a scratchy noise, a little rumble; each spot reveals when it's mostly clear, then the result on the card; unscratched
   tickets wait in her bag (📱).
5. `terminal.js`: a little lotto machine (one merged mesh + a screen showing the last draw / OUT OF ORDER) beside the makolet's counter
   (both towns) and Midwood's 24 HR Gas & Gossip, via useit's `addUse` (no edits to shops / carcare). Closed on Shabbos / Yom Tov.
6. `phone.js`: 💬 Messages › 🎟️ pinned row: her tickets, the countdown, ▶ watch tonight's draw (balls pop one by one), scratch a waiting card.
7. Small wins paid at a machine; ≥ 500 claimed at City Hall's Taxes window (ctx.cityhall.windows hook; a 10 % "processing fee").
8. Tests `scripts/tests3d/lottery.js`; rule 5 + STORE_LISTING 5b lines; batch 1 = scratch-offs, batch 2 = the draw + City Hall.

## Left
- Landed in ONE landing (everything was built + tested together; a split would only have cost a second CI + smoke cycle).
- The draw on the TVs (features/usables owns the TV screens — needs a public hook there; not done).
- A third seller (the rest areas' pumps are drive-in only — no on-foot counter to put a machine by).
- City Hall's Taxes window can be the "back in 5 minutes" one for an hour: a big win then waits (by design, a joke).
