# 💡 Who is on the screens (`ci/adspend`, roadmap 85 B) — hand-over

What it is: FEATURES.md › adspend · how: ARCHITECTURE › Who is on the screens · the plan: `ci-timessq.md` › B. Switch `3d/js/features/adspend/data.js › SWITCH` (ON).
Look: walk to the south end of the plaza (Mordy, town-local −92.5, 229.5), or `__lulu3d.ctx.adspend.debug`: `V.off = <ms>` moves its clock, `R` = the rules, `V.force = 0` = found out.
Pictures: `AS_SHOTS=1 [AS_UPRIGHT=1] [AS_ONLY=<regex>] [AS_OUT=<dir>] SMOKE3D_ONLY=adspendlook`.

## The relay
`server/ads.mjs`, reviewed + deployed + ON since 2026-12-22 (`WORLD.ads` 1). **A small second deploy is due:** the code of her face in a company's ad (`co-kumquat-f1`, `rules.js › decode`) is new;
until the relay has it, it says "ad" and that one ad is on her own phone only. No new table, endpoint or request. The night swap doesn't use it: one small room event (`adswap`).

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

## For the others
- `ci/subway`: `ctx.adspend.cards(n, seed)` → `[{ lines, bg, fg, draw(g, w, h) }]` fits `car.js › shell(rt, { ads })`. Told them; the car is theirs.
- `ci/broadway`: `ctx.broadway.fame()` → 0 … 100 is all this needs. Told them. Until then only her own hits make her known.

## Decided after the first landing
- **A company that goes dark leaves a hole.** At first the others on the same screen filled its turn and nobody could see anything (the pictures showed it). Now its turns stay empty till Sunday's auction.
- The night swap's three pictures are fixed; other players' swaps can't pile up on a wall that is already swapped. The most famous girl in town makes ~70 coins a week of her face.

## Left
Nothing of this plan. The cards in the car and the theater's fame arrive with their own branches.

## Not checked
A real phone · how it reads after months of play (the tests move the clock).
