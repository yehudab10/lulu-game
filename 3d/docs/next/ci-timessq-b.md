# 🚕🥯 Times Square-ish, part 2 (`ci/timessq2`, roadmap 85 A): the traffic, the hustlers, the extras

What it is: FEATURES.md › timessq · how: ARCHITECTURE › Times Square-ish · before it: `ci-timessq-a.md` · the plan: `ci-timessq.md`.

## Done
1. **The annoying traffic** (`flow.js`, `traffic.js`, `agent.js`). 2. **The costume hustlers** (`costumes.js`, `hustlers.js`, `lines.js`), her turn in the bagel (`corner.js`). 3. The extras so far: **her face on the screen** (`live.js`), **the red steps** (`steps.js`), **the pretzel cart + the Singing Cowboy** (`corners.js`).

## Left (from the plan's list, all small)
The man with the "free" CDs · "you like comedy?" ticket sellers (they lead to the Comedy Cellar, which has no room yet) · the souvenir shop (a snow globe for her shelf: a decor piece) · the caricature artist · Dec 28: look at the ball once more on main.

## Decided
- **One stream, one side.** The cabs go round the bow-tie one way; the other half of every street stays open. That is what makes "always a way through" true by construction, and it needs no luck from the traffic code.
- **Every platoon is the same journey a minute apart**, so a whole jam is one small table, and the people's turns to cross are worked out from its gaps.
- **The light rules the cabs, not her.** She can run it: the people jump aside and yell. What costs her is standing in the box.
- The ticket: 20, ×1.5 for each more that day. Officer Tuchman needs about nine seconds to walk over and four to write.
- The hustlers cost 6 and up, on purpose about what a pretzel costs. The officer gets rid of them, at a price for the rest of the day.
- The bagel is one of the day's SHIFTS (earn's ledger): playing it earns no more a day than carrying boxes.
- The town's own drivers no longer turn into the square (`towns/manhattan.js › keepOut`).

## Pictures
`TS_SHOTS=1 TS_ONLY='^(bus|pedicab|van|cross|jam|agent|box)-(day|night|rain)' SMOKE3D_ONLY=timessqlook` · `HU_SHOTS=1 [TS_UPRIGHT=1] [TS_WHEN=night|rain] SMOKE3D_ONLY=timessqhustle` (`TS_OUT`, `TS_TIER`, `TS_DSF` as before).

- `CROWD.extra` is emptied by the crowd after it has drawn it, so it doesn't matter who ticks first.
- Her face borrows `w3-big` only while somebody stands on the star; the company that paid for it gets it straight back.

## Checked on main, 2026-12-22
- The ball as players have it: `node scripts/ball-as-players.js <folder>` (no test switches, the clock near midnight): it comes down, confetti, fireworks, 2027. Two players at midnight: `timessqfriends`. The trains with the new stop: every `qtrain*` test but `qtrainlook` (pictures only).
- Speed on LOW, medians, the square / Gelt Street: noon 82 / 103 ms, night 87 / 97 ms (night measured before the star, the cart and the cowboy). MEDIUM night 131 / 149 ms (traffic only), with more triangles than Gelt Street (as before this part).

## Good to know
- LOW is near `timessqspeed`'s triangle limit (302 000–312 000 of about 314 000): whatever comes next must be small there or take something out.
- The loop tests take the traffic as they find it (the world's clock), so a rare fault shows once in a few runs: after touching `traffic.js` or `flow.js` run `timessqloop` + `timessqloop2` at least three times.
- `adspendmp` failed once here ("its switch is off"): main had just turned `WORLD.ads` on. Not looked into (ci/adspend's).

## Not checked
A real phone · how it sounds · her face on the screen with a second player on the star (the code reads the same list the crowd's friends use; only the tests' one player has stood on it).
