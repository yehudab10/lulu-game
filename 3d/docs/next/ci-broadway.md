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

- **The career is not a careers ROLE** (no desk, no exam, doesn't take one of her three jobs, no real-day waits): Bluma keeps its own ladder; only the pay goes through careers' payroll.
- **Two ways on stage:** NOW = the short version on her own clock (`force`), so nobody waits ten minutes to play; or the real curtain, for 2.3 × the pay and 1.7 × the fame.
- **Understudy and lead are the same part**; the lead's name goes on the marquee (`car().r >= 5`), on her own screen only: the marquee can't be everybody's star at once.
- **A flop pays a little and is a little fame**: the hook is the best joke in it.
- **Her own show runs on real time** (sixteen game nights = eight hours; the box waits for ever), on the marquee at the early and the late show. Weeks of real days would have been forgotten.
- **Openings in a week thin each other** (× 0.8): that, not a limit, is why it's no faucet.

## Left
1. **Fame ↔ the town:** done = lines on the square, Ima, Sol, a scandal closes the show. Left = a better table at a restaurant, a cop who recognises her, a client who wants to meet her (rows in `connect` / `react`).
2. **Fake tickets by the subway** as a man on the street (now they're a row at Morty's); Gelt Street's people in the good seats after the bell; the stub in the scrapbook, a poster on her wall.
3. **Twelve Angry Mechutanim** (waits for a song; the coordinator holds the allowance).

**Pictures:** `BWS_SHOTS=1 BW_OUT=<dir> [BW_UPRIGHT=1] [BWS_PARTS=kvetch:5] SMOKE3D_ONLY=broadwaystage` (parts, lines, the hook) · `broadwaystreet` (the corner) · `broadwayown` (`BWO_PLAY=goat`).

## Tests
The close set is green on the merged head. `native` fails two checks (`ota: a copy that never reaches the title…`, `stuck: the panel appears`) with and without this branch: seen on ed4283d too.

## Not checked
A car parked at the kerb can stand in the lower part of the picture at the corner on a phone held upright (`street.js › camera`): she stays in sight, it isn't pretty. The real show with her in it, from curtain to curtain (`real: true`), wasn't played through: only the short one. A real phone: how it SOUNDS (tests are silent: the babble's loudness against the song, the band's tunes), the song's start on an iPhone, the app's copy fetching the songs from lulu.boats.
How the stage game FEELS in a real hand (the hit window is ± 0.36 s, by tests and eye only). A friend's phone while she's on stage (`bwr` hides the actor she stands in for; not run with two pages).
Two players side by side in the house (seats next to each other follow from `ctx.together.mates()`; the shared clock does the rest).
