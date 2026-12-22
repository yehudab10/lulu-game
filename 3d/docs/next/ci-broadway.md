# 🎭 The Schmaltz Theater (`ci/broadway`, roadmap 85 C) — hand-over

What it is: FEATURES.md › broadway · how: ARCHITECTURE › The Schmaltz Theater · the plan with the owner's words: `ci-timessq.md` › C. Switch `3d/js/features/broadway/data.js › SWITCH` (ON).
Look at any second: `BW_SHOTS=1 BW_OUT=<dir> BW_AT="kvetch:122,kvetch:210" [BW_UPRIGHT=1 | BW_TV=1] [BW_SEAT=back|front|box] [BW_MISHAP=mouse] SMOKE3D_ONLY=broadwaylook node scripts/smoke3d.js`
(one show a run); motion: `BW_STRIP=kvetch:122:126:0.4`; the lobby: `BW_LOBBY=1`. In the console: `__lulu3d.ctx.broadway.debug.at("kugel", 170)`, `.mishap("power")`, `ctx.broadway.ticket("front")`.

## Decided
- **Four performances a game day** instead of matinee + evening: a game day is half an hour, two would have meant waiting up to 15 minutes. The longest wait is about 10.
- **The two shows take turns** (evening shows alternate by the day). The third, Twelve Angry Mechutanim, hangs in the lobby as COMING SOON: it waits for a song (after December 25) or for being written as a plain play.
- **The lotto is by the game's day**, for the 8 pm show; drawn at 6 pm = about five and a half real minutes to get there. 1 in 6. It never nags: a miss says nothing.
- **Friends:** a win tells her party (once); the first three get a seat beside her. Everyone else's evening is the same second anyway.
- **What the audience does is hers to lead**: clapping on the beat makes them clap a little more; the strikes and the usher are only hers.
- **The balcony is closed** ("for cleaning, 1961"): no fourth price, a joke instead.
- The recording is the slave, the clock is the master: a phone that stalls is put back on the beat within a second.

## Left, in the plan's order
1. **The stage career** (`careers` role row + FAME): costume on the corner → busker → "Radiator #2" → understudy → the lead. The played work = `room.js › onStage` grown up: she already stands in the
   line and dances the chorus's steps (`S.call.move`); hits are counted (`B.up.hits`). Needs: a `fame` number (events `broadway:onstage`, `broadway:seen` are there), pay inside careers' slope,
   her name on the marquee (`town.js › marquee`), an actor's part handed to her (`Stage.actor` with her own person).
2. **Putting on her own show** (money → fame): pick the play, the lead, the budget, the ads (`ci/adspend`), opening night, the Shmooze's critic in row C, the review on scandal's front page, weeks of takings that
   fade. A gamble; a sim test proves it is no faucet (rule 5).
3. **Fame ↔ the town:** a better table at the Grill, a client who wants to meet her, recognised by a cop; a scandal closes the show. Rows through `connect` / `react` (two are in: Ima, Sol).
4. **The crooked side** (rule 14): counterfeit tickets by the subway, a paid review, a box for an official, laundering through an empty house.
5. Gelt Street's people in the good seats after the bell; the ticket stub in the scrapbook, a poster on her wall; Twelve Angry Mechutanim.

**Contract with ci/adspend (their word, 2026-12-22):** expose fame as `ctx.broadway.fame()` → 0…100 and the ads read it by themselves (from 12 up a company a week asks for her face; the pay
follows the fame). Kvetch is one of the advertisers (id `kvetch`); a show of hers can take a wall for a week with `ctx.timessq.show(id, ad)` / `release(id)`. Not built here yet.

## Tests
The close set is green on the merged head. `native` fails two checks (`ota: a copy that never reaches the title…`, `stuck: the panel appears`) with and without this branch: seen on ed4283d too.

## Not checked
A real phone: how it SOUNDS (tests are silent: the babble's loudness against the song, the band's tunes), the song's start on an iPhone, the app's copy fetching the songs from lulu.boats.
Two players side by side in the house (seats next to each other follow from `ctx.together.mates()`; the shared clock does the rest).
