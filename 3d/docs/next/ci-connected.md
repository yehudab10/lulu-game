# ci/connected — a world that knows her (the owner 2026-12-06: "make the whole game feel more connected … in a way that makes sense")

## Plan (≤ 15 lines)
1. `features/connect/` → `ctx.connect`: STANDING derived from counters features already save (shared `stats`, interiors' visits,
   cameras' tickets, lanes' best, realestate's homes, casino/lottery events) — no new bar. WORD GETS AROUND = memory's capped log
   (`ctx.memory.remember("word", …)`), no second log.
2. Connections are DATA rows (`features/connect/data.js`): `{ id, when(c), who, where, line, effect, cap, adult }`, delivered by
   the person at the place (a room's bubble on `interior:enter`, or the place's one-line `ctx.connect.greet(where)`) or a 📱 text.
   ≤ 1 offer waiting (an armed waiver / a held car), a cap per real day, nothing in Dina's mode, bet causes behind `ctx.adult`.
3. Effects through existing doors: `ctx.perks.give` (boosts), a room fee waived (interiors `Room.pay` asks `ctx.connect.waive`),
   a price (garage/buy.js `pay` asks `ctx.connect.discount`), a lead (`ctx.pins`), a refusal (Refael's test drive), Sal's opening.
4. 📱 💬 Messages › 🤝 Who knows you (a pinned row: each person, one line of what she is to them).
5. Test `scripts/tests3d/connected.js` — every row: cause → place → the line names it → the effect is on → the cap holds → no coins.
