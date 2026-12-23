# ci/paywell — the money jobs that were too strict

The owner, 2026-12-23: "I feel like maybe some money jobs that currently don't make much or lose on average are too strict- they
should maybe be better."

`node scripts/money-benchmark.mjs` is the table. An ordinary honest hour (a decent player's second hour of jobs) = **894**.

## The idea

A crooked job used to be in band when one careful job paid a little (less than the honest minutes it cost) and farming it lost. So
playing well was never worth it. Now each one is measured for three players (`features/robbery/players.js`):

| player | what she does | held to |
|---|---|---|
| careful | looks it over first, changes her clothes after a face is known, works two towns, lies low, takes a lawyer | ≥ 1.1 × the honest coins of the minutes, once AND a job over a long run; ≤ 3 honest hours |
| careless | the same jobs a few a day, nothing prepared | about even or behind |
| reckless | back to back, the same place, the same dress | loses |

What the player does is in the game, not only in the sim: `robbery/careful.js`, `law/held.js`, `heist/job.js`, `campus/labrules.js`,
`fedprison/rules.js › salUses`. The old robbery sim was also harsher than the game (it seized money she never got, stacked the same
charge on file once a job, sent every federal charge to the camp whatever the verdict); that is put right.

## Landing (a): before → after (net coins a job, played well)

| job (minutes) | honest | before, once | now once | now, long run | careless | reckless |
|---|---|---|---|---|---|---|
| heist › the bank job (quiet) (30) | 447 | 167 | 1313 | 1303 | -123 | -713 |
| heist › the bank job (classic) (30) | 447 | 216 | 1512 | 1479 | -195 | -839 |
| heist › the bank job (loud) (30) | 447 | 136 | 1611 | 1578 | -341 | -921 |
| robbery › pocket (1.7) | 25 | 0 | 36 | 34 | 26 | -2 |
| robbery › con (1.7) | 25 | not in the table | 35 | 32 | 15 | -4 |
| robbery › mug (1.7) | 25 | not in the table | 39 | 30 | 11 | -6 |
| robbery › car (1.5) | 22 | not in the table | 33 | 29 | 12 | -13 |
| robbery › porch (1.7) | 25 | -2 | 38 | 35 | 10 | -20 |
| robbery › sneak (4) | 60 | 6 | 91 | 77 | -29 | -48 |
| robbery › talk (4) | 60 | not in the table | 97 | 68 | -34 | -47 |
| robbery › stickup (5) | 75 | 12 | 87 | 98 | -50 | -65 |
| robbery › breakin (4) | 60 | not in the table | 90 | 69 | -36 | -51 |
| robbery › fraud (5) | 75 | not in the table | 115 | 118 | -86 | -199 |
| robbery › atm (20) | 298 | 111 | 555 | 612 | -113 | -363 |
| robbery › envelope (25) | 373 | 167 | 1525 | 1500 | 15 | -97 |
| robbery › truck (30) | 447 | 502 | 2092 | 2070 | -137 | -509 |
| robbery › cage (45) | 671 | 321 | 1824 | 2022 | -418 | -803 |
| campus › the leak (Moti) (45) | 671 | 840 | 1223 | 1233 | -618 | -867 |
| fedprison › Sal's books (over Velvel) (5) | 75 | 0 | 120 | 119 | -83 | -322 |
| fedprison › the carpet job (60) | 894 | 514 | 1503 | 1009 | -562 | -1005 |
| scandal › hush money, once a month (30) | 447 | 139 | 956 | 528 | 106 | -1066 |
| careers › graft (a take at her desk) (3) | 45 | 10 | 110 | 62 | 13 | -20 |

- Hush money: once a month + the rest to the paper. Graft: a take now and then. Sal's books: over Velvel's price, a wash a week.
- Marty's tip: worth 0 before; he says up and is right 3 in 4 (± 12 %), once a prison term, the Commission reads her tape.
- The small street crimes to their day's full amount: 20 / 70 / 103 an hour → 112 / 425 / 626 (lazy / decent / excellent).
- The best mixed player (route + cart + the best jobs + a careful crook's week): 2,726 → 2,875 an hour at 1 h a day, 2,367 → 2,462 at 4 h.
  **Hours to the Gelt Street homes by the honest lines: unchanged** (nothing honest moved in this landing but the paper's fee).

## Landing (b): the thin honest jobs (coins; an ordinary honest minute = 15)

| job | before | now |
|---|---|---|
| one / two / five vending machines, a played hour (decent) | 84 / 172 / 432 | 150 / 305 / 661 |
| three machines she rarely visits (lazy) | 71 | 140 |
| 5 good machines + the Gelt Street cart (excellent) | 1,626 | ~1,930 |
| the hot dog cart, a played hour | 83 / 281 / 651 | the same: it is 5–10 minutes of the hour, so ~1,000–1,700 for its minutes |
| orders in her own shop, an hour (lazy / decent / excellent) | 67 / 324 / 573 | 170 / 510 / 836 |
| foiling robberies, an hour | 264 / 556 / 1,054 | 384 / 800 / 1,448 |
| her pen of hens, a day (4 minutes) | 16 | 56 |
| tipping the paper, for the half hour (landing a) | 70 | 477 |
| a neighbor's favor (~2 min) | 15 | 31 |
| the stage: open mic / the radiator / the lead, a go | 12 / 12 / 31 | 35 / 17 / 31 |
| the Dent's popcorn shift · Uncle Refael's car · a JFK taxi run | 18 · 20 · 40 | 27 · 32 · 60 |
| the lost tour in Jerusalem · a dare with a friend | 42 · 15 | 75 · 25 |
| City Hall's paving story (once a town) | 6–10 a step, 15 a day | 45–60 a step, 120 a day |

- One house's rent (67 a played day for ~2 minutes at the mailbox) stays: it's her coins working, not her minutes.
- **Best mixed player: 2,726 → 3,171 an hour at 1 h a day (+16 %), 2,367 → 2,758 at 4 h (+17 %)**, both landings and the crook's week in.
- **Hours to the Gelt Street homes** (85,000 / 340,000 / 900,000 / 2,200,000): the best line, 12 machines, 65 / 209 / 527 / 1,263 h →
  about 54 / 175 / 440 / 1,055 h; the jet, trade, houses, earn, careers: unchanged.
- The stage's pay is held under an honest hour played flat out (`broadwayrules`), so it stays the lowest of the side jobs.

## Found on the way (not changed)

- **Uncapped and well above the bar, missing from the table until now:** the Parking Challenge (~370 coins for levels 1–4 in ~5 min, again
  and again), Hustle's cab / delivery / getaway (~1,800–2,200 an hour), the Fixer's jobs (~1,250–1,700). Skilled, active work, but
  nothing thins. The minutes are estimates. For the coordinator / the owner to decide.
- `features/evil` and the computer's odd jobs were put right by their own sessions the same day; both are in the three-player table now.
  Evil: ~20 minutes of her hands a scheme (added up from the jobs' own timers, not played with a stopwatch) = ~2,470 an hour, level with
  the best honest hours. Caught about 1 time in 120: `TUNE.raid.p` is the number if it should be more of a gamble.
- The gallery's forgeries (`ci/gallery`) are not in the table yet: their owner is still tuning them.
- Hard walls still standing (golden rule 14): JFK's taxi 3 a day, couch coins 30, Cookie Catch 300, City Hall's story 15 a day.

## Decided

- Nothing in the shops got dearer. The casino, lottery, cards: untouched. No betting surface changed (Marty's tip is the stock market's
  inside knowledge, as before: a crime with a tape).
- The jobs' minutes (`robbery/data.js › PACE`) are what it takes to do them properly, the trip to the wash included.
- Changing clothes counts for a face, not for her car: patrols still know the car (law's own rule).
