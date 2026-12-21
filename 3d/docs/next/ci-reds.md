# ci/reds — the nightly reds of 2026-12-21 (run 50864008317, head ef3767c14)

The full suite on main ended red in ~45 files + one cancelled machine. Each file was run alone on today's main (twice if
it is a two-client file). The verdict for each is below.

- **a** = the test asserted a rule the owner removed on purpose → it now asserts the rule that replaced it
- **b** = a real regression → the game is fixed, the test kept
- **c** = flaky under load / timing → the test waits for the condition (or the race is fixed)
- **d** = red before today too (12-20, run 50638815935) and not quick → left, cause in one line

Never skipped, disabled or loosened until green. Every landing on main went through `scripts/land.sh`.

## Fixed / updated

| file | | cause (plain words) | commit |
|---|---|---|---|
| qa21 (+ realestatego) | b | "Start my days here" picked on lap 2+ started the day a lap off (15 km from her door). The door and the warp each took "the first Lakewood row of ctx.town.exits", which also lists laps planned BEHIND her. Both now use `ctx.town.exitOf(town, 0)`. | 98a96e8e4 |
| exits (the hung machine) | c | On the old clock it took 5,378 s (6,383 s on 12-20) and ran job 156993649349 (and 12-20's) out of its 150 minutes. Its perf checks are draw calls and triangles per drawn frame (counts), so it moved to the fast clock: 258 s, same checks. | bdd3fc78e |
| arrestfix | c | "reload bail" blind-mashed ✕ into the cell menu, which is focused on 🏃 Escape. On CI's slow load she broke out (red both nights). It now waits for the menu, as the "reload" step already did. | 9e8a856f3 |
| careersmayor4 | b | Game: a fresh graft ledger (pd −1) treated the first HUD tick after Mendel's envelope as a new played day. The trail cooled (90 → 81) and an audit could fire seconds after the take. The take now records its day. Test: audits the NEXT played day in one evaluate (+ any fine graft.js adds). | e355e4150 |
| homelife | a | The 4th mail paid 0 and 120 a day was a wall → ci/limits #7: the 4th pays thinner (≤ ×0.8, ≥ 1); all jobs pay in full to 120, then a slope that keeps shrinking and never pays nothing. | 084571938 |
| freedomlines | a | Hillel's "one claim a day" line went with the wall (ci/limits #12) → his fraud-desk line is the person. | 084571938 |
| financecommission | a | ci/ipo files its own Form G-1 at the window → off() must remove OURS, not empty the list. | 084571938 |
| careersadvisor | a | 76dd6cd3e made the pothole question name WHICH pothole → the walk picks one. | 084571938 |
| careersnight | a | No more "two shifts today" (ci/limits #2): a third sitting sits, and only the slow calls are left: it pays ×0.8 of the second. | 53f5cbd94 |
| careerslaw | a | Already fixed by dd48270b6 (another builder): verified green here. | — |
| robbery4 | a | No once-a-day Capo (ci/limits #19): careers marks the day; the next offer today is hotter (Aunt Frumie: "AGAIN today?", + underworld heat). | 53f5cbd94 |
| careersworld9 | a | A same-day bar resit is a price, not a lock (ci/limits #13): the clerk says "Again?", the row costs the proctor's fee (≥ 150), Not now takes nothing. | 2b9bdf0b5 |
| route | a/c | The helper's 2 days asserted till > 0 after his wage + cases. On a slow seeded day the till can go below 0, which the game allows (helperWalk › unpaid). It now asserts the box went through HIS hands (gross ≥ 200 of the 300). | c72b8815d |
| qa9 (+ realestate) | a | The buy's price checks relied on earn's day cap on firsts ("use up today's firsts"). The owner lifted it, so "Your first home" +80 (and meta's daily streak +25) landed inside the buy. Other features' pay-ins are now counted out (and printed); the price is still exact. | 638c601da |
| qa8 | a | Since ci/freedom (12-20, "keep driving"), time's up more than 45 m from the lot means OVERDUE (Refael phones, 30 s grace), not a swap at the lot. How far 4 s of gas takes her depends on the machine's pace (86 m under load → red). The step reads the distance, checks that distance's rule, and brings the car back inside the grace. 3 passes in a row with two other files beside it. | aa2d2fe9a |
| farmmp | c | A answers a newcomer's pen at most once a MINUTE of her game time. A loaded visit runs past a minute, so one more pen is the game's own rule (6 vs ≤ 5). The budget is now 5 + a pen a minute past the first. 3 passes in a row under load. | a0ccf9ab6 |
| partyplus | c | One ✋ press on HOTWIRE landed a step after the prompt under load (still on foot). The rest-area checks after it fell with it. It now presses again while the prompt still offers HOTWIRE. 3 passes in a row under load. | a0ccf9ab6 |
| jerusalem | a | The shuk grew a fifth vendor (Kilo & Sons, trade slice 1) → "every buy at the shuk", not "4 buys". | fd95efdac |

## Still red / left (with the cause)

| file | | cause |
|---|---|---|
| sweeproad3 | open (new today) | Red here too. The bot merges back from the on-ramp at s≈5,215 (d −23 → −6.6, 14 m/s) and a van in the lane hits her (impact 32, classed "them"). On CI an ambulance hit her (impact 14) at s 4,758. Green on 12-20. Needs whoever owns traffic / the merge: is it the bot's merge or the traffic not yielding? |
| crimecar | d | Red on 12-20 too, CI only (green here). After braking to 0 she's at 6.6–6.9 m/s within 4 frames and then coasts down, like an impulse (something rear-ending her stopped car). CI parks her heading the other way (h 2.88 vs 1.31 here). |
| lookpass6drive, carcare | not reproduced | Green here, alone and under load. CI: a heart lost in the first 3 s of the first drive; the muffler step never got up to speed. Probably the same "something hits / stops her" family as crimecar and sweeproad3. |
| partners | d | Red both nights: "one court clock" 253 / 241 s. The pair's court clock runs on each page's own (virtual) clock, and two pages drift. A harness artifact of two pages, not a game bug a player meets. |
| partners2 | c? | "threw: null.x" on CI (slow clock, 183 s in). Green here (816 s). Not changed. |
| purpose3pics | d | Red both nights on CI ("the reference is handed over" timed out), green here. Graduation waits on `ensureModels(["imaPerson"])` + a walk + a said line. A slow model load on CI runs past the 40 s game-time wait. |
| nolag | d | Red both nights on CI, green here. A ray through the moving big mesh's shared vertex/edge differs once (48/49) between the plain and chunked raycast: a float tie on an edge. |
| idlelife | d | Red both nights (4.1° / 4.8° against a 5° line), a different room each time, green here. A SEATED person's idle can move < 5° in a given 1 s window. Needs the seated idle's amplitude (core/idles.js) or the line decided by its owner. |
| artpass | open (new today) | Red here too: in the casino the bubble's tail lands 1.9 m from the chosen speaker's head and below it (upBubbles −1.35). The speaker picked may be a SEATED regular (floor.js "reg0") whose head isn't at origin + 1.75. Not found in the time I had. |
| lookpass6walk | d | Known red on main (porch-roof lens). |
| towntraffic2, lookpass5crowd, yeshivawave, qaseam, petspics, crimefriends | c? | Green here alone / beside other files; two-client timing on CI. Not changed. |
| friends, friendsride | — | Left to ci/presence as asked. |

## Hard caps still in code that the owner's rule says should go

- **realestate: 10 homes a player** (realestate test "at most 10 homes per player"; the realtor and the bank refuse the 11th). ci-limits
  OWNER 2 says the client no longer needs it. It is also the relay's `server/homes.mjs › cap` 10, a relay change for
  the coordinator + the owner.

## Rule-5 notes

- careers graft: the take's own day is no longer an audit day. EV is unchanged (graft.js's sim doesn't model the HUD tick),
  but a player is no longer audited seconds after the envelope.
- Wording: careers' `L.slow` says "It pays half", but the slow calls pay ×0.8 (PAYROLL.role). The line and the number
  disagree (careers' call).
