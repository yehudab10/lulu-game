# ci/bigjobs — somebody has a very big problem, and regulars (roadmap 104)

The owner, 2026-12-23: "Make the parking challenge slightly less and increase more potential for more money else where- I'm open
to ideas as well". The parking half is `ci/paywell`. This is the bigger HONEST money: something to look forward to and get good at.

## Landing A: THE BIG JOB (`features/bigjobs/`)

Now and then a PERSON comes up to Lulu on the street with one big silly problem. She plays it with her own hands, 12–25 minutes,
in steps. How WELL it goes is the pay: flop ~350, decent ~1,200, excellent 2,000–2,600. Nothing can be lost by trying honestly.

**When** (supply, never a timer on the screen): somebody needs it. The first one comes on her second played day (or after 40 played
minutes). After a job the next person hears about her 5–8 played days later (sooner after a job people talk about, later after a flop).
She may say "not now": they wait at their spot (a pin on the Map, one text) for three played days, then somebody's cousin did it.
Nobody works or asks on Shabbos / Yom Tov. Dina's mode: nothing. Abroad: nothing. A job in progress is saved step by step.

| job | who | her hands | the crooked road |
|---|---|---|---|
| 🎹 THE PIANO | Mrs. Perlstein, the grandmother's piano, Lakewood → a fifth floor in Midwood | tow it down the highway (it plays at every bump, the tuning suffers), then five flights in a cutaway of the house: push, balance, rest on the landings, neighbors with opinions, stairs or the window | a man with the same piano, no grandmother in it |
| 🥘 A WEDDING FOR 400 | the bride's mother, the caterer fled | fetch what a wedding needs from people in town who all have a condition, then serve three courses in the hall with her own two hands | the caterer's locked truck is right there |
| 📄 THE ONLY COPY | a nervous author, 900 pages, a gust of wind | catch the chapters on the street, get three back from people who are READING them, put them in order at a Manhattan printer's | write the missing chapter herself |
| 👩‍🏫 ELEVEN TEACHERS | a principal at Coney Island, one head short eleven times | find them by what people say, then walk them back in a line: they wander off | a woman who will be Mrs. Katz for 40 coins |

- **Pay** (`rules.js › payOf(q)`, pure): one curve for all four, q = 0…1 from what she did. Said by the person who pays, never a table.
- **Later**: `connect/tales.js` rows, a line from the person when she passes, the thing itself stays in the world where it can.
- **Second time round**: another person, another twist (editions in `data.js`), so a job isn't the same twice in a row.
- **Friends** (rule 11): her job is her own business; the trailer, the teachers and the pages are drawn for people near her where the
  existing `ctx.mp.showMine` can carry them (≤ 3 things); the rooms are private. Nothing new on the wire.
- **Money**: `scripts/tests3d/bigjobsrules.js` = the sim (careful / careless / lazy) + rows for `scripts/money-benchmark.mjs`.

## Landing B: REGULARS (`features/regulars/`)

Six people with names whom she already serves in the jobs that exist (cab, delivery, valet, shift, an order in her shop). Served well
they ask for HER, tip more, bring a cousin; forgotten or treated badly they are insulted and say so. A story each, a chapter at a time.
Up to +40 % on an ordinary job, only while she keeps treating them well. No menu, no pop-up: they say it, or a text.

## Decided

- Supply is counted in played days, like realestate / highlife / gala do, so no clock runs while she's away.
- Two jobs can't be on at once: a person has two hands.
- The scenes are rooms on the interiors engine (stairwell, hall, printer) and the living street (pages, teachers, the tow).

## Hand-over

**Landing A is built, ON** (2026-12-24): all four jobs, each with two tellings; `?bigjobs=0` turns it off.

- The sim (`bigjobsrules`, 20,000 played days a player): careful ~2,270 a job in 17 min, one every 5.6 played days · decent ~1,320 ·
  careless ~680 (still ahead of the honest minutes) · lazy ~360. The best mixed player (3,498 an hour at 1 h a day with `ci/paywell` in):
  +6.6 %; at 4 h a day under 2 %. The crooked shortcuts: the other piano ~280 on average, the caterer's truck about −33 (it saves the
  driving), a hired Mrs. Katz about even. `scripts/money-benchmark.mjs` has the rows (group `bigjobs`), read from the same rules.
- The minutes (`rules.js › MINUTES`) are added up from the clocks of the played parts and the way there, not one stopwatch run.
- Nobody gets stuck: after a slip the count gets slower and the window wider (stairs), the landings and the rope the same.
- A job keeps over Shabbos / Yom Tov: everybody has gone home, the line and the pin come back afterwards.
- Not drawn for other players: the trailer with the piano, the pages in the wind (code-built, `showMine` wants a model).
- Pictures: `node scripts/looktest/bigjobs.js side|up <dir> <stairs|door|pivot|dark|hoist|teachers[,line|all]|pages|reader|printer|shopfront|wedding|tow|strap|kitchen|stairsdoor> [tier]`.

**Landing B is built, ON** (2026-12-24; `features/regulars/`, `?regulars=0` off): six people, five chapters each.

- They hang on the events the jobs already send (`hustle:end`, `earn:job`): no job, no pay and no slope was changed.
- A tip is 10 to 40 % of what the job paid; the same person needs something again after 35 minutes of play (25 with a cousin).
- The money table's best mixed player with A and B in: 3,498 → 3,735 at 1 h a day (+6.8 %), 3,268 → 3,497 at 2 h (+7.0 %), 3,061 → 3,241 at
  4 h (+5.9 %). `moneybench` now fails past +15 %. An hour of nothing but cab fares: +20 % careful, +6 % careless, +4 % lazy.
- On the street they come before the parked car next to them (`first`), so they stand by the shop fronts, away from doors.

**Ideas left:** a third telling of each big job · regulars in Lakewood · the trailer and the pages drawn for people near her.
