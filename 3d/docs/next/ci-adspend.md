# 💡 Who is on the screens (`ci/adspend`, roadmap 85 B) — hand-over

What it is: FEATURES.md › adspend · how: ARCHITECTURE › Who is on the screens · the plan: `ci-timessq.md` › B. Switch `3d/js/features/adspend/data.js › SWITCH` (ON).
Look: walk to the south end of the plaza (Mordy, town-local −92.5, 229.5), or `__lulu3d.ctx.adspend.debug`: `V.off = <ms>` moves its clock, `R` = the rules, `V.force = 0` = found out.
Pictures: `AS_SHOTS=1 [AS_UPRIGHT=1] [AS_ONLY=<regex>] [AS_OUT=<dir>] SMOKE3D_ONLY=adspendlook`.

## For the coordinator: the relay
`server/ads.mjs` adds `/ads/config`, `/ads/now`, `/ads/put`, `/ads/down` + ONE table `ads` (id, player id, size, code, from, until). `WORLD.ads` is 1: ON since 2026-12-22 (deployed off first).
Requests: a session near the square asks the config once and the list at most every 5 minutes; a write only when somebody buys. Nothing typed is ever kept (a code of picks, checked by the game's own `decode`).
≤ 4 ads an account, ≤ 300 in the world, a week at most. A deleted account's ads go with it. Test: `node server/test-ads.mjs`. Off / on / gone: `adspendmp`.

## The numbers (test `adspendrules` prints them)
- Two years of auctions: size and spending agree (rank 0.86 on average); ~15 companies up; ~1 screen of 42 asks for an ad; somebody is dark ~45 % of the days.
- A year of her ads, coins a week after the price of the ad: a shop she hardly opens loses with any ad (about −100 with the smallest); the usual shop +25 if she asks what people like, −11 if she guesses; a busy one
  +280; the giant corner for one shop always loses (−320 … −1,200), all of them at once too. The most anybody makes is ~550 a week on top of ~3,600 of work: a wager on her business, nothing without the work.
- A false claim every week: worse than an honest ad for the usual shop; once is found 1 in 6 times, the fifth in a row 2 in 3.

## Speed (software WebGL, on foot at night, 2 alternated pairs, off on on off; the square, Gelt Street beside it in the same run)
LOW without the ads 77 / 84 ms, with 78 / 103 (Gelt Street 92 / 91, 98 / 105: the last run was slower everywhere) · MEDIUM without 130 / 135, with 128 / 128 (Gelt Street 152 … 174). ~4 draws more. Nothing left behind after six visits.
`timessqspeed`'s triangle line is red on MEDIUM (~198k against ~157k) with the ads and without them: it was so before this branch.

## Decided
- **The figures' step is a fair coin on the SHARED tape** (like Kumquat's keynote): everybody's price moves alike, nobody can know, buying before Thursday brings nothing after fees.
- **The tape's seed is a choice.** `stocksrules` measures ONE 80-year path. With the seed "ads:" the reader and the insider fell just under their lines; with three others every line held. "ada:" is one of those three; no line of that test was loosened.
- **An ad doesn't move a player's own listed shop.** Its price is the relay's books of real sales; if the ad brings real buyers it shows there by itself. A listed shop pays less for the big walls.
- **Her orders, not free customers:** the ad works on the margin of orders she fills. No work, no return.
- The boss's decision shows on the wall like a player's ad (the company's own picture). Kumquat's campus isn't asked: it has its own meeting work.
- Mordy is not the scheduler Mordy. He says so.

## Left (small, not started)
1. **Swap a screen's picture for a night** (rule 14, the plan's 5): climb up after dark, the guard, what it says then.
2. **The same ads in the subway cars** (`ci/subway` owns the car's inside): `ctx.adspend.debug.R.boardAt(now)` + `face()` give the picture.
3. **A famous face in a company's ad** (with `ci/broadway`).

## Not checked
A real phone · how it reads after months of play (the tests move the clock).
