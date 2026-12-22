# ci/reds2 — the night of 2026-12-22 (run 51103012556, head 8264a1356)

14 red files + four machines that ran out of their 150 minutes. Same verdicts as below (a rule gone · b the game fixed · c load / timing · d left).

## The game was wrong (b)

| file | cause (plain words) |
|---|---|
| towntraffic | **Vans through vans in Midwood, online:** a block's loop van turns out of the avenue through the through traffic's lane, two clocks with nothing to do with each other: 844 overlaps in 3 h of the shared clock. Loops beside a corridor now go round in a whole number of its slots and start between two of them (`openworld/towntraffic.js › tuneLoops`): 0. **Offline:** the town's own drivers crossed that lane without a look (about one a 10 minutes) → they look where those cars WILL be (`flowMeets`, `town/cars.js › clearToGo`), don't turn into a block with a double-parked van in their lane (they stood behind it for good), pick another way after 6 s at the line, cross one at a time, and a car in the box stops only for what is ON its way: own drivers on the move at a look a minute apart 36 % → 99.9 % (18 seeds, 3 h, no overlap). `TT_PART=flow TT_SEEDS=1,2,3` runs only that part (~1 min). **The bus that crept:** it rode the device's clock, everybody else game time → offline both ride game time, and the bus looks before it turns. The test now scans an hour of the clock + three ten-minute seeds, stepped by hand: no luck in it. |
| careersplaw | **✋ ARREST did nothing on a quick line:** it asks the relay twice in a row and the relay takes one write per 0.6 s from a player → refused ("rate"), no arrest. It waits and says it again, as the election's writes do. |
| lookpass5jump | Jumping just after a turn or a step, her legs sprang up to 46° in one frame (the planted feet let go at once). They ease out: ≤ 22°. The test asks at the moments that showed it. |
| idlelife (budget) | On public comment night City Hall sends its two waiting people home; taken out before they were ever drawn, they kept their places in the skinned-people budget for another 10 s of play. Whoever is taken out of a scene now leaves it at the next look. |

| friendsgames | **The 3-2-1 of a race rolled both cars BACK at up to 4.6 m/s** (the brake pedal is reverse at a standstill), one of them out of town. They're held now; the test asks they stand still till GO. |
| partners2 | Two friends caught and out again who start a new crime together within seconds were each chased alone (their last crew's tail counted as "already partners"). They're partners again. |

## A rule that's gone (a)

tamper (🚓 Precinct is a CONTACT since ci/phone, not a row in Messages) · careersbcba (a same-day resit is a price: "Again? Today?") · qa26b (📱 Jobs: what she CAN take first, why she can't drive one is one line under it — the owner, 12-21).

## Load, timing, the test itself (c)

| file | cause |
|---|---|
| native (the rollback) | **The rollback works.** The test's "broken" update wasn't broken any more: it took out the game's `<script>` tag by its exact text, the tag had grown an `onerror`, so the copy booted fine and there was nothing to roll back (the "stuck" panel: the same copy). It takes it out again, and a change that changes nothing now throws. |
| careersmayor | CI also takes pictures; the picture pitched one door before "every door signs" was on. |
| coneyparkmp, coneyparkmp2, careersfamnet, careersplawcourt, crimefriends | Two pages at 1–3 frames a second: messages, seats and rides live on the wall clock, waits on game time (30 s of it = 10 minutes). → the real-time clock, below; the wheel's two get in together. |
| sweepphone2 | Her mother had walked round to her side in the 40 frames before the question; the test faces her where she is. |
| lookpasshotwire | The nearest parked car stood at the Q's stairs with a train in: RIDE THE Q is right there. Another car. |
| airport-terminal | The family of twelve walked past the duty-free cart, whose ✋ was then nearer. |
| poseperf | On a busy machine a round still ran partly interpreted (every number boxed). The best of up to five: what the code leaves is there every round. |
| crimecar | Her cart compared with a place read before the wait (3.04 m, line 3). Both at once. |
| partners ("one court clock", red every night) | Not a drift: the pair's clock stands at 8 s while one is on her way in and starts over at 22 when she's there. The test put its 240 s on top before the guest's had started over (22 − 8 = 14 s apart). It waits for both; the line is 3 s now, it was 6. |
| friends | Only the group's host ends a race; the test asked A. |
| sharedrooms, careersshare | On the fast clocks a wait's `import("./js/…")` was looked up beside `core/testclock.js`. It means the page's folder now. |
| worldlook3 | The kerbs were re-parked since 12-05: no car near any of its views, and a car beside her on foot is lifted out as its own object, which the count left out. |
| carcare ("never got up to speed", not reproduced last night) | Seven seconds of gas from the kerb with no hand on the wheel ended in whatever stood there. She starts rolling down a clear avenue. |
| friendsride ("ask me") | The chip looks for an ask every 0.4 s; the test looked for the chip after 0.13 s. It waits for it (≤ 5 s) and says why if it isn't there. |
| partyhang | Its second gesture came inside the 0.9 s after the greeting's own wave. |
| multiplayer | Sleeps in real time beside a scripted peer: stays on the old clock (203 s). |
| petspics | One frame; a goofy dog stops for a sniff. Two seconds of looks. |

airport (the kerb, reported red on main by ci/subway): not reproduced: the kerb parts pass on that main and the whole file passes here, on the new clock.

## The two that were not explained (one still half open)

- **qafriends** (b, half fixed): the passenger's camera jumping when the driver is arrested. One cause found and fixed: being let out
  SNAPPED a camera still swinging round behind the driver's car (caught once, 6.2 m, on the frame of `stop`); it glides now (`openworld/ride.js` › `outCam`).
  **A second one is left, 1 in 27 repeated arrests after the fix:** 11.4 m in one frame, from behind the car to in front of it, SIX FRAMES BEFORE she's let
  out — so not the let-out, but while the glide from getting in (on foot, her free camera turned away → the seat) should still be running. Cause not
  known; the glide in `core/camera.js` (`startBlend` / `applyBlend`) is where to look first. The 22 m jump of the night was never caught
  itself, so which of the two it was isn't known. To repeat: `QAF_ARRESTS=9 SMOKE3D_ONLY=qafriends npm run smoke:3d` (two in three start on foot, looking away).
- **qa14** (c, explained): the test drove the lap with nobody steering, so she drifted off a bend or ran into a road crew's barricade in her lane (caught
  at the very place CI stopped). It steers now, and a stretch whose lane is taken is judged on the inner lane. 2 of 2 red before, 4 of 4 green after.
- **lookpass5jump**'s cousin, the arms off a walk: 25.4° a frame at take-off (the line for a stand is 25°); not touched.

## The night run finishes

- **`fast: "real"`** (`core/testclock.js` › REAL): game time = real time at 30 steps a second, only the drawing thinned out. For two friends on the
  relay (30 files that took 25,000 s on the old clock) and the long single files that need honest timings (airport: 5,735 s).
- **`SMOKE3D_TOURS=0`** in the night run: the files' own picture tours (no check lives in one) stay home; 22 files had put themselves on the slow
  clock for them (9,800 s, about 2,000 without).
- **`scripts/suiteplan.js`** packs by the last nights' MEASURED times (`durations.js --nightly`), and each machine writes its times after every
  file: one that was killed used to upload nothing, so the files that were too slow were never measured. It warns when a machine is planned past 100 min.

---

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
