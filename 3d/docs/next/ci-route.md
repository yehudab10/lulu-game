# ci/route — A ROUTE OF HER OWN (roadmap 79 B)

The owner, 2026-12-21: "come up with some more ways for players to make more money." Mid/late-game earners that scale with
what she puts in (capital, rounds, risk). `features/route/` — every number in `data.js`, its own `SWITCH` (`?route=0|1`).
Never a faucet (golden rule 5): coins come only from NPC customers buying HER stock; never a cap (rule 14): the world limits it.

## The pieces
1. **Vending machines she owns** (slices 1–2). Mottel Pushkin ("I'm getting out of the business") stands by Glatt Mahal's
   loading dock in each town: a dented machine (cheap, jams more) or a new one off his catalogue, and the dock's cases of
   stock at Glatt Mahal's prices (into her car — the trunk holds so many cases). At a SPOT (the hospital's doors, the precinct,
   City Hall, the courthouse, the yeshiva's coffee room, Glatt Mahal's front, Gelt Street's exchange lobby) a PERSON says yes or no
   and names the rent: a cut, a flat fee a day, or a favour (the precinct's desk drinks free). The machine stands there (one
   instanced model — two draws for every machine in town). It sells on the shared world clock by the hour + the weekday
   (pure `rules.js › settle`, computed when she comes back — nothing ticks in the background), only what is in it. She collects,
   refills, sets the price. Running costs: rent (rises when the landlord sees it doing well), stale stock, jams (a whack), theft
   (`ctx.route.thieves` — a tiny hook for ci/thieves), and Big Shloimy, whose route it was (slice 2).
2. **The food cart** (slice 3): a City Hall permit (fee + a wait she can pay to hurry + Inspector Pinchas; or the crooked road),
   a pitch (Midwood / Lakewood / Gelt Street's lunch rush), a short menu cooked from stock, the lunch line as a played moment.
3. **The helper** (slice 4): runs the cart while she's away for a wage, sometimes skims; she can catch him.

## The world limits it (no counters)
Every spot has only so many thirsty people by the hour; a second machine in the same building splits them; restocking takes her
time and her car's space; rent rises with sales; stale stock, jams and theft. No cap on how many she owns — the sim shows the
tenth machine is a worse deal than the third.

## Lines
Cartoon; snacks and drinks only (no alcohol, no cigarettes, nothing 18+); nothing holy is a product or a gag; the yeshiva's
machine doesn't sell on Shabbos / Yom Tov, City Hall and the court are shut then; Dina's mode gets nothing; solo save only.

## Sim
`node scripts/route-sim.mjs` (pure Node, also run by the smoke test `route`): 30 game days with 1 / 3 / 10 machines and a
neglected route. Numbers: see the report in AGENTS.md's row / the landing note.

## Status
- [x] slice 1 — one machine: buy → a spot → stock → collect (+ price, jams, rent rises, stale stock)
- [x] slice 2 — Big Shloimy (undercut, gum, buy-out), theft (`ctx.route.thieves`) — NOT done: machines INSIDE other features' rooms (they stand by the doors)
- [ ] slice 3 — cart + permit + lunch line
- [ ] slice 4 — the helper
