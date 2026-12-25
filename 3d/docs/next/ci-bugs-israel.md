# ci/bugs-israel: bug hunt 5 of 7 — the airport, flights, Israel, abroad (2026-12-25 21:00 → 2026-12-26 21:00 UTC)

Fixes only. How I play: a page that stays open and takes orders (real taps, `390x844` and `844x390`), and the test files.

## Fixed (worst first)
1. **A reload on the plane (or the jet bridge) stranded her.** Her ticket said "on the plane" for good: in Israel the desk said "Yalla!", gate C4 said nothing, no flight home ever; at JFK no other ticket could be bought. Now ▶ PLAY puts her back in her seat, out and home; a desk she stands at anyway puts her on the next flight. (`abroad/index.js › resumeFlight`, `tickets.js › inAir / offPlane`; check: `abroad` part `midair`)
2. **Joining a friend from Ben Gurion's hall** threw her to the title screen and out of the group; from a plane too; from the title screen (in Israel) she was in the group but never came to her friend. (`openworld/index.js › noWayOut`, `abroad/index.js › og.home`; check: `abroadjoin`)
3. **Shuki's deposit could be collected again and again**: paid out, the page closed on his last sentence, and it was owed again. (`rental/lot.js › desk`; check: `rentalreload`)
4. **Shabbos coming in while she stood in Shuki's lot**: "nobody settles today" and no way out. She's let go, the car waits. (same check)
5. **The road south on a phone**: no way to pause; and what a stop is for ("Kilometer 101", "Give Shuki his car") was never shown to anybody, the whole HUD was hidden. (`rental/drive.js`; same check)
6. **Yom Tov in Israel by America's calendar**: shut on America's second day (nobody there keeps it), open on the evening it came in. Now one day, by Israel's candles and stars. (`jerusalem/clock.js › chagDay`; check: `ilround`)
7. **"It's Shabbos, motek" on Yom Tov**: the sergeant, the building site, Kilometer 101, the Dead Sea, the hotels, the shuk, the sem. (`clock.js › restSay`; same check)
8. A standby who had just won her seat: the doors could close on her while she read it. (`jfk.js`)

## Feature by feature (played how · found)
| feature | played | found |
|---|---|---|
