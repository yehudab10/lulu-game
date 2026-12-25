# ci/polish48: polish of everything new since 2026-12-23 (base acec3eabe)

Fixes only: no new features, pop-ups, modes or coins. How I look: `SMOKE3D_VIEW=390x844 SMOKE3D_ONLY=<file> node scripts/smoke3d.js --shots`
(every picture at a phone's size; `scripts/lib/layoutaudit.js` prints what is cut off or on top of each other), then 844x390.

## The list (worst first; ✅ done)
1. The dark round, looked at upright, then sideways: latelulu, insure, estate, hungry, drlulu, bossnap, gone, vanish, missing, kugel, oneinch, weave, computer, hands
2. The camera's 6.7 m jump near lap metre 10600 (`sweeproad3`)
3. "First time here +25" on her speech bubble in the shul
4. `route`: any hotwired minivan is "Ima's minivan"
5. The bank job, the state line, chases, the roadster (a friend sees the two officers, the dogs, the light)
6. Israel: the two hotel lobbies, the makolet's old till, the bribes envelope
7. The rich life: the gala's brawl talks over itself
8. The four pairs of stories that never hear of each other (ci-weave.md)

Shared with `ci/glowup6` (2026-12-25): it owns core/ (renderer, quality, camera), models.js, lights, materials, people, instancing, the Blender models. A fault there is written down here, not fixed here.

## Done so far
- Every dark story looked at at 390x844. Fixed: a visitor's words lay on the picture she copies (Dr. Lulu), the target and the photo both cut off (the hitwoman), Tunkel's bill under the coins, Zzz on her words and Mrs. Shpitz's head in a tree (one inch), the clock on "LULU'S PLACE", "TALK TO a MAN".
- The shul waits for "First time here"; Ima's minivan is only Ima's (and keeps its handling after a stop); one voice at a time in a brawl (gala, bar); dents clear of the Roadster's doors.
- The tower hotel's lobby is the other way round, with the sea; the makolet's till is played by hand (`robbery/streettill.js › byHand`, the same sums).
- A friend in her group sees the dogs, missiles, officers (roadblock, state line) and the helicopter's light: `x.fo`, <= 6 things on the update she already sends, 0 messages (`law › partyOut`).
- Four pairs of stories hear of each other, a line each, once (`weave/dark.js › aside`).
- Upright phones: the sergeant and the judge in Israel, the one-fry dinner, the film set's words (under the set), the two-player bank job's line, both feds whole (`feds/agents.js › twoShot`).
- Sideways (844x390, 24 files looked at): a room's name plate stops beside the hearts / the phone button (`hud.js › dockSign`).
- Slice 1 (46473fa1) is on main.
- Slice 2 (96f92138) is on main.
- **Slices 3 + 4: played, not only looked at.** `SMOKE3D_STRIP=<dir>` keeps a small picture every ~15 game frames of any test file, with what is said (`scripts/lib/playstrip.js`; one sheet: `python3 scripts/lib/playstrip.py <dir>/<test> [from] [count] [cols]`; `flags.txt` = slides, spins, lines said again, lines on each other). A test that TELEPORTS her gives odd pictures too: check with the test before believing one. All four groups went through it. Fixed:
  - Jerusalem's office, sideways or on a desktop: the two stamps "on three" were played against the back of a wall (`misrad/office.js › three`; now a check in `misrad`).
  - Coney's and Tel Aviv's sand and sea turned into pavement near the lens for a second: triangles kilometres long; now pieces of 60 m.
  - Late Lulu's rooms and the boss nap: cuts instead of floor sweeps (`interiors/film.js`: `to(shot, { cut: true })`), nobody talks on top of the other or says the same line twice running, she walks in already in the coat.
  - The raid ends on her and the crate, not on the back of her head. The shared taxi cuts from the windshield to a face. The balloons on the beach and the goat-hair tent no longer fill the picture.
  - Off the road her car no longer vanishes in its own dust (`car.js`: by the second, thinner near the lens).
  - The boss's nap on a wide screen: Leah's head filled the picture (`bossnap/play.js`).
- Memory, ten visits there and back (2 → 10): City Hall, Kilometer 101, the station, the Tel Aviv flat, Lou's room: flat. Mr. Swain, the client on her corner, the umbrella table and Mrs. Zilberquit together: slice 5. The rest: slice 5.
- Desktop 1280x720: 24 files looked at. `gala`'s "whole chart" check only knew phone sizes (slice 5).
- Night: the five street spots of the dark round, readable.
- `darkround` (new test): the whole dark round switched on, by the REAL calendar (a weekday: they stand there; Shabbos: nobody does, no coin moves) and through a REAL reload in the middle of four stories.
- `roomsign`: the test was stale (no line about borrowing a car when her own stands there is right); fixed, with a check for the other half.
- Slices 3 + 4 (4a204ce6) are on main.
- **Slice 5: the other three groups by night, on Shabbos and through a reload.**
  - Yom Tov in Israel: the shuk, the Dead Sea, the beach job, the building office, the station and the guys' phone calls only knew Shabbos and stayed open. `ctx.il.shabbosIL()` with no date now says yes on Yom Tov too (`jerusalem/clock.js › yomTovIL`); a shut stall says CHAG SAMEACH; the shared taxi keeps its own card for each.
  - `ilround`, `richround` (new tests, `scripts/lib/rounds.js`): by the real calendar a weekday, Shabbos and a Thursday that is Pesach; then something of hers in each saved story and a real reload.
  - `SMOKE3D_HOUR=21.5` holds any test file's sky at that hour. 36 files of Israel, the bank job and the rich life filmed so: all readable, nothing to fix.
  - Memory: `darkstreet` (eight rounds past every street person of the dark round, Mr. Grubman and weave's three included) and `sherutleak` (ten rides): nothing of theirs stays. The shapes that crept up were the world's own, seen for the first time (clouds, a train, planes, passing cars). Insurance has no street people. The taxi leaves one bare material (no picture, no shape) a round trip: owner not looked for.
  - `gala`'s chart check asks the real screen size.

## Seen, not fixed
- `ruckus` ("she winds up again") is flaky on clean main too: 2 of 3 runs red there, 2 of 4 on this branch.
- The bribe envelope still works only at the car window (agreed with the coordinator: each bribe is a place of its own).
- One inch: the "?" over the sleeping man can lie on her words for a moment, sideways. It is what tells her he heard, so it stays.
- On foot beside the highway, a truck that stops behind her can swallow the camera until it drives on (seen once, `roadsterget`). The camera is `ci/glowup6`'s.
- The camera's 6.7 m jump near lap metre 10600: three drives from 9800 to 11400 on 2026-12-25 were calm. Not reproduced.
- Slice 1 moved the wall clock in a home of her own onto the wall where pictures hang (`gallery` red); slice 2 puts it back and hangs her name card lower.
