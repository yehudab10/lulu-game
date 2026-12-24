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
| one / two / five vending machines, a played hour (decent) | 84 / 172 / 432 | 112 / 224 / 547 |
| three machines she rarely visits (lazy) | 71 | 104 |
| one / five / twelve good machines, a played hour (excellent) | 222 / 975 / 1,765 | 354 / 1,302 / 2,164 |
| 5 good machines + the Gelt Street cart (excellent) | 1,626 | 1,953 |
| the hot dog cart, a played hour | 83 / 281 / 651 | the same: it is 5–10 minutes of the hour, so ~1,000–1,700 for its minutes |
| orders in her own shop, an hour (lazy / decent / excellent) | 67 / 324 / 573 | 170 / 510 / 836 |
| foiling robberies, an hour | 264 / 556 / 1,054 | 384 / 800 / 1,448 |
| her pen of hens, a day (4 minutes) | 16 | 56 |
| tipping the paper, for the half hour (landing a) | 70 | 477 |
| a neighbor's favor (~2 min) | 15 | 31 |
| the stage: open mic / the radiator / the lead, a go | 12 / 12 / 31 | 17 / 17 / 31 |
| the Dent's popcorn shift · Uncle Refael's car · a JFK taxi run | 18 · 20 · 40 | 27 · 32 · 60 |
| the lost tour in Jerusalem · a dare with a friend | 42 · 15 | 75 · 25 |
| City Hall's paving story (once a town) | 6–10 a step, 15 a day | 45–60 a step, 120 a day |

- One house's rent (67 a played day for ~2 minutes at the mailbox) stays: it's her coins working, not her minutes.
- **Best mixed player: 2,726 → 3,498 an hour at 1 h a day (+28 %), 2,367 → 3,061 at 4 h (+29 %)**: both landings and the crook's week in,
  against before today; a third was the most allowed. (Without the crook's week: 3,053 and 2,694.)
- **Hours to the Gelt Street homes** (85,000 / 340,000 / 900,000 / 2,200,000): the best line, 12 machines, 65 / 209 / 527 / 1,263 h →
  53 / 171 / 429 / 1,030 h; the jet, trade, houses, earn, careers: unchanged.
- The open mic is still thin for its minutes (~480 an hour): a perfect hour of it is held under an honest one, and it pays in being
  known. The first two or three machines are ~450–610 for the minutes at them, and grow. The table holds those two at half the bar.
- The stage's pay is held under an honest hour played flat out (`broadwayrules`), so it stays the lowest of the side jobs.

## Found on the way (not changed)

- **The drive jobs are far above the bar**, much further than the table used to say: see "On the clock" below. Not cut in this landing.
- `features/evil` and the computer's odd jobs were put right by their own sessions the same day; both are in the three-player table now.
  Evil: ~20 minutes of her hands a scheme (added up from the jobs' own timers, not played with a stopwatch) = ~2,470 an hour, level with
  the best honest hours. Caught about 1 time in 120: `TUNE.raid.p` is the number if it should be more of a gamble.
- The gallery's crooked side is in the table now, by its own three players, twenty in a row (a job is ~9–10 minutes, 134–149 honest
  coins): a copy passed off as real, careful 811 once / 711 a job, careless 82, reckless −477; the "stolen" piece 521 / 575 / 202 / −497.
- `features/richcrime`'s envelopes: in the table. The fat one: 279 once / 250 a job careful, careless 81, reckless −187 for ~5 minutes
  (75 honest).
- `features/jewels`' two crooked roads are still "loses on average" (its rules say so on purpose: a sink): the coat's glass passed off as
  real works 12 times in 100, and lifting a piece gets steadily worse and never recovers. Its owner should give the careful player a way.
- Hard walls still standing (golden rule 14): JFK's taxi 3 a day, couch coins 30, Cookie Catch 300, City Hall's story 120 a day (once a town).

## On the clock: the drive jobs (played 2026-12-23, one to three goes each, a plain driver at ~58 mph in traffic, `ctx.time`)

Every one can be started from 📱 💼 Jobs at any time, and "Another one" starts the next at once, so nothing makes her wait.

| job | the clock | a go, with the card and the phone | pay a go (decent, busts counted) | an hour of nothing else |
|---|---|---|---|---|
| a cab shift, 3 fares | 170 s, 175 s | ~3 min (the table said 5) | 153 (the runs paid ~200) | ~3,000 |
| a hot delivery | 42 s, 42 s | ~0.9 min (said 2.5) | 90 (100–127) | ~6,000 |
| the getaway drive | 108 s; busted once at 128 s | ~2.2 min (said 5) | 180 (394 clean) | ~4,900 |
| the Fixer's package | 52 s, 54 s | ~1.1 min (said 5) | 104 (129–153) | ~5,700 |
| the Fixer's wheelman | 63 s, 98 s; busted once at 45 s | ~1.7 min (said 6) | 172 (279–374) | ~6,000 |
| lose the Fixer's tail | 70 s is all it gives her (the test driver never lost it) | ~1.3 min (said 5) | 112 | ~5,200 |
| the Parking Challenge, levels 1–4 | 124 s (the tests' own parker, 31 s a level) | ~3.2 min (said 5) | 296 (was 370) | ~5,600 (was ~6,900) |

The best honest hour in the game is ~2,000–2,200 (twelve good machines). So these are two to three times the best thing she can build,
from the first day, with no capital.

**Decided by the owner, 2026-12-23:** "Make the parking challenge slightly less and increase more potential for more money else where- I'm open
to ideas as well". The Parking Challenge pays level × 20 + 12 a star (was × 25 + 15), a fifth less, flat: no slope on it. The other six are as
they were.

**NOT DECIDED: a natural thinning for the other six (a proposal; nothing is built).** Nobody who plays each once in a while should feel it:

- Each go of the SAME job pays × 0.85 of the last, and each go of ANY of them × 0.93 (the same people see the same pink car). Half
  of it is forgotten in 15 minutes of play. Never under 0.3 of the pay for a go: it slopes, it never shuts.
- One go of each, one after another (10 minutes): 86 % of today's pay on average. The first go of the day: all of it.
- An hour of one job only: cab ~1,750, delivery ~2,500, getaway ~2,000, package ~2,400, wheelman ~2,350, tail ~1,750. All
  six in turn for an hour: ~2,800 (now ~5,500). Still the best hour for a good driver, no longer three of them.
- Said by people, not by a table. Cab: Dvorah, "Everybody's home already. I sent you EVERYBODY." Delivery: "Avenue M had two cholents
  today. They're lying down." Getaway: "The bingo
  hall hired a guard. He's eighty. He LOOKS at people." The Fixer: "You again? My people are starting to KNOW that car."
- Where: one small helper (a sum that fades with played time, like `robbery/rules.js › tiredNow`) read by `hustle/jobs.js › finishJob`,
  `underworld/fixer.js › earn`. It makes some players' hour poorer, so it wants the owner's word first.

## A new job in the table (`scripts/money-benchmark.mjs`) — for ci/bigjobs, ci/earnown and whoever is next

1. Keep the job's numbers and sums in a PURE file (`rules.js` / `data.js` / `pay.js`: no DOM, no `ctx`), so Node can import them. Never copy a
   number into the table.
2. **An honest job of a few minutes:** one line in `sideJobs()`: `add("group", "the line", pay, minutes, "honest", "what can go wrong")`.
   `pay` = a go by a decent player, failures counted. `minutes` = played with the clock on (`ctx.time` before and after, the card and the walk
   counted), not guessed: the guesses were up to four times too long. Held to ≥ 0.85 of an ordinary hour (894, ~15 coins a minute).
   `"drive"` = printed, not held.
3. **A business she builds** (it earns by her turning up): `row(group, line, who, perHour, capital, minutes of HER time, risk, src)` for lazy /
   decent / excellent, and one line per size through `curves.push({ name, tot: [1, 2, 3… units] })`: that is the check that more never makes
   less. Her own minutes must be in it: nothing pays unattended (golden rule 5).
4. **A crooked job:** `three({ group, job, size, mins, days, clean, once, careful, careless, reckless, bust, src })`, coins A JOB:
   `once` = the careful player's first; the other three = a long run (12–20 in a row) from your own `simulate({ who })`. `who` is
   `robbery/players.js › WHO3`; heat, faces, clothes, a lawyer and the court are in `robbery/rules.js` and `law/held.js` to borrow.
   `days` = played days between two by a careful player (it feeds the best mixed player). `crookedBand()` then holds it: careful ≥ 1.1 × the
   honest coins of its minutes, once and in the long run, and ≤ 3 honest hours; careless about even or behind; reckless loses.
   `size`: "small" (best clean < 298), "middle" (≤ 1,073), "big" (1,609–3,576); any other word = no size rule.
5. `node scripts/money-benchmark.mjs` prints it all with the violations last; `SMOKE3D_ONLY=moneybench` holds it. **Watch the best mixed
   player:** she is at +28 % / +29 % of what she was on 2026-12-23 morning (2,726 / 2,367), and the most allowed was a third. The table's own
   check compares with and without the crook's week only, so compare with those two numbers by hand, or ask for a new ceiling.

## Decided

- The Parking Challenge a fifth less, flat (the owner, above).

- Nothing in the shops got dearer. The casino, lottery, cards: untouched. No betting surface changed (Marty's tip is the stock market's
  inside knowledge, as before: a crime with a tape).
- The jobs' minutes (`robbery/data.js › PACE`) are what it takes to do them properly, the trip to the wash included.
- Changing clothes counts for a face, not for her car: patrols still know the car (law's own rule).
