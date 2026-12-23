# 🧳 The big polish: everywhere else she can go (`ci/polish-away`, roadmap 92)

Tool: `node scripts/looktest/away.js <places|all> [noon,night]` photographs every away place with the game's own camera and prints draws + triangles (`UP=1` upright, `RAIN=1`, `TIER=low`). `enable=all` is NOT everything in a test page (some thirty features want their own name): the tool names them all.

## What playing it showed, best first
1. **Israel was the heaviest place in the game, for nothing.** Each city's props were ONE mesh: Tel Aviv's 234,000 triangles, drawn twice a frame (the sun's shadow too) whichever way she looked. → step 1.
2. **Away places died at night.** Lit windows threw no light, the shuk had no lamps, the beach was full of sunbathers at midnight and in the rain. → step 1.
3. JFK's landside is bare ground and blank walls next to the newer places; the terminal's travellers are the old look.
4. Arrivals: she comes up the stairs at Times Square-ish with her back to it, under a sign that says LOWER MANHATTAN.
5. The crowd bunches into tight packs that march in step (Yaffo, Gordon St).

## Step 1: Israel light on its feet, and awake after dark
- `jerusalem/geo.js › Parts.build(group, mats, { cell })`: one mesh a block of ground; `nearOnly`: small things out of the picture past 150–170 m.
- `town/spill.js`: the light that falls out of shop windows, off bulbs, round a fire (one additive mesh a place, vertex-coloured, no texture, hidden by day). Towns abroad + Coney get it from the engine (`T.litFronts`); at home `storefronts` already does this.
- The shuk stands in the light of its own bulbs; Ben Yehuda + Rothschild under their strings; the sea wall's line of light; the bar's dance floor in colours.
- The beach has two shifts: the day people leave block by block at dusk (and in rain), umbrellas fold, then couples on the sand and a kumzitz round a fire (✋ SIT BY THE FIRE).

Triangles, MEDIUM, noon, every feature on, 844 × 390 (`scripts/smooth/draws.js › COUNT`):
| where | before | after |
|---|---|---|
| Tel Aviv, the Tayelet | 582k | 238k |
| Tel Aviv, Rothschild | 748k | 481k |
| Jerusalem, Zion Square | 429k | 364k |
(The rest of what's left is mostly people: the crowd picks who's near by chance, so ± 50k.)

## Step 2: arriving
`features/arrivals/`: the first look at eight places + a line about today. The square's own welcome sign (`towns/manhattan.js › welcomeAt`).

## Step 3: JFK's grounds
`airport/grounds.js` (forecourt, zebra, the Lost Suitcase, flags, waiting travellers, carts, the clipped JFK, flower beds, the night's light), the casino's back + sides dressed.
Budget: `airport` allows 120k triangles + her car on the kerb; the first version was 13k over. Now small things stand in blocks, drawn only within 65 m; see step 9 for the numbers.

## Step 4: the crowd
Nobody is put back at the very END of a street any more (`homes/crowd.js › respawnNear` held them there: 31 of 393 on one exact spot at the end of Gordon St, now 0).

## Step 5: the people in rooms
Terminal 4½, the hotel lounge, the plane, Ben Gurion, the Stock Exchange floor and the campus hall fill up with homes' far figure (70 triangles, no arms, no face) five metres from her. `lodGeometry(fine)` is a 400-triangle one with arms, hands, eyes and shoes for rooms (LOW keeps the old). Terminal: 129k → 133k triangles. The greeters' signs no longer read backwards from behind.

## Step 6: Manhattan
- Gelt Street's 48 walkers were drawn in full 300 m behind her in Times Square-ish (`wallst/outside.js`): 480k → 320k triangles in the square.
- The towers' street floor + Gelt Street's five buildings had blank walls on every side but the front: windows + piers (one box through the building does two sides).
- The square has its own welcome sign.

## Step 7: the sky
Golden hour → sunset: the sky's fill goes lilac while the sun goes orange (`atmos/sky.js`, everywhere in the game). Both were orange: walls, paving, faces and shadows were one flat terracotta.

## Step 8: a reason to come back to the beach
`telaviv/fire.js`: a guitar round the fire; sit down and somebody tells a story, another one each evening (seven). Not on Shabbos, not in the rain, pays nothing.

## Decided
- The Sandy Shekel's dance floor stays as it was on Shabbos (`ci/telaviv`: "Tel Aviv stays open"); the new fire doesn't burn then.
- The first look at a place runs once a save, five seconds, ends at a touch; no setting for it (`prefers-reduced-motion` skips it).

## Step 10: Israel light on its feet, for real
The hand-over said "what's left is mostly people". It wasn't: buildings + props + their shadows were 60% of the picture. `town/detail.js` + `geo.js › sift`
(ARCHITECTURE › Small pieces far off). `scripts/smooth/whatdraws.js`, 480 × 222, noon, street middle, both ways, thousands of triangles:
| | before | this | this + polish-home's lighter figures (measured on a local merge) |
|---|---|---|---|
| Rothschild, MEDIUM | 450 / 336 | 305–365 (swings with who walks by) | 273 / 264 |
| Strauss, MEDIUM | 435 / 472 | 305–350 | 257 / 267 |
| Rothschild, LOW | not measured before | 344 / 262 | 184 / 168 (goal 150: NOT there) |
| Strauss, LOW | not measured before | 228 / 220 | 142 / 153 |
The street itself (buildings, props, shadows): Tel Aviv about 290 → 200, Jerusalem about 290 → 185. **The goal (300 / 150) is NOT met on main yet**: MEDIUM needs polish-home's lighter
people, Tel Aviv on LOW some 20–30 more off the street. Measure again once those are on main.
Two mistakes the pictures caught, now in the test `lightstreets`: the houses lost their outer walls; people built of boxes lost their shadow, then their heads.

## Step 11: rooms + places, upright
- A room that still had to load began with the lens in the door's wall, looking down on her head (the theaters, The Dent): same settled first picture now.
- Kugel Acres after dark; its gate's board hid her on an upright phone (the arch is higher now).
- The arcade's + the casino's ceiling: both black over a third of an upright phone. The comedy cellar's captions no longer sit on the controls hint.
- Coney: the two bare lots behind the booths (`coney/garden.js`); the open lots counted as solid blocks and hid everybody on the boards.
- Looked at upright and left alone: the arrivals, Manhattan, Times Square-ish, the hotel lounge, the yeshiva, the comedy cellar.

## Step 12: played, not looked at
With the pad: the ticket at TKA → check-in → security → passport control → gate 18 → the jet bridge → the flight → Ben Gurion → the sherut → Jerusalem → Tel Aviv (the scooter). With a thumb, phone upright: the casino
(slots, craps, roulette, blackjack, the Wheel of Kugel, Bagel Drop), the arcade, the comedy cellar, Coney. **NOT played yet:** hold'em, the hotel, the way home, a night abroad, a Broadway show, a film, The Dent, the farm; nothing on a phone held sideways.

Fixed (what a player met → why):
1. The comedy club: ✋ Sit down did nothing, nor did asking Shlomo to go on; the Grill's booth on Broadway neither. The ✋ marks the room busy, then calls the action, and the action gave up on a busy room. Their tests called the functions, never the ✋. Test `realpress` presses.
2. The casino's buffet "opening soon" since the casino opened → a counter, Mrs. Lefkowitz, a plate for 18 coins (🍽️ fed). The cage offered to "buy or cash in chips" and did nothing (there are no chips) → it tells her how the night is going.
3. With reduced motion on, the dark cut of a conversation could stay over the whole picture for good when a game took the camera (`talkcam.js › dipShade`).
4. "You stepped out of the line" while the game was still walking her into it.
5. The gate's label said "Gate 18" three times (`jfk.js › statusLine(t, at)`).
6. Ben Gurion's signs were half inside the stone wall; the plane's TKA sign was behind a blue box.
7. "Find a car to borrow" was the first goal on screen in Israel.
8. Every bench in Tel Aviv lay a quarter turn off its own legs. The beach bar's back (what she sees first) was a blank dark slab.
9. She arrived in Jerusalem straight behind a lamppost: a step to the side now.
10. Perl told her "You're sitting" while she stood. Lenny introduced himself twice in one sentence.

Seen, not fixed: 
- Terminal 4½'s long open side is a flat blue-gray nothing where the floor ends; a window wall onto the planes would finish the room (mind `airport`'s triangle budget).
- The wait for a flight is real minutes (15 when I bought mine), and nothing tells her what to do with them; the lounge, the deli and the hotel are right there.
- The blackjack table's felt is cut off left and right on an upright phone.

## Step 13: the hotel, a show, a film, the flight home (session 4; a finger, phone sideways + upright)
**The sweep first:** every use of "is the room busy?" in `features/` was read, and test `everypress` presses every ✋ of every room (`EVERYPRESS=all`, three shards). No fourth button that gives up on its own press. (Fed prison, the trains and the salon can't be walked into like that: read only.)
Fixed (what a player met → why):
1. **No way to get up from a seat with a finger** at Broadway, the movies and the comedy club: the mode ends on "back", and touch had no "back" there. → GET UP (`engine.js › intUp`, a mode says `up: true`).
2. **Her hotel room stood on a black floor** (guest wing + pool darker too): the floor's shading is ONE picture of the lobby; 40 m away every floor read its edge. → taken again where she is (`ground.js › moved`).
3. The TKA lobby: Doris's pigeonholes, three clocks, a red bar and the bar's bottles hung in the air; the long walls were bare. → a key cabinet, shelves, six drawn posters (`hotel/posters.js`, one draw).
4. A black bar over the guest wing's doors (a cleared canvas on an opaque material). 5. The cockpit's ✋ was behind Lou's counter: nobody could reach it. 6. Breakfast rolled through her.
7. Every room's wall clock was hung in the middle of the wall over whatever was there → the next free piece of wall (`alive › clockWall`).
8. At the comedy club she sat with her back to the comic (the ✋ kept turning her to the chair).
9. The way home: "You're going to Israel"; and the gate could close while its agent was scanning her: she boarded a flight her phone said she'd missed (`tickets.js › HOLD`).
10. The first-time key hint lay under the round buttons at a show, upright.
Tests: `awaypress` (red on ca0cc7314 in every part), `everypress`, `realpress`.

**NOT played yet:** The Phantom of the Kugel, the other two films, her own part on stage, the farm's animals (only looked at, upright, by day), Times Square by night, a night abroad, hold'em. The flight home sideways only.
Seen, not fixed: a caption at a show may be as wide as the screen; the hotel desk's option text is small on an upright phone; `hotel` › "stuck inside the hotel's shell" went red once in four runs under load (its random spot 1.4, -9.1).
**Traps:** in a test page a teleport inside the hotel (`position.set(x, 0, z)` with the lobby's bounds) puts her in the wrong part: use `rt.data.goRoom(rt)`. A press at Ben Gurion puts her in a real LINE: wait for it.

## Step 14: can a finger get out again? (session 5; touch, upright + sideways)
**The sweep:** all 58 room modes (`rt.runMode`) and every street scene (`ctx.foot.script`) in `features/` were read for how they end. Test `waysout`: the source (a mode left with "back" must say `up`) + a real press on the real button in each, both ways up.
Fixed: no way out for a finger on stage, at her own show, at the comedy club's microphone, in the projection booth, at the bowling lane (ten frames!), in the street act; no way out for ANYBODY from a shift and a shoot at the Dent and from the city bus
(walk off: nothing paid, nothing counted; the bus: 🔔 Hop off here). In any room LEAVE vanished as long as a ✋ ran on (shifts, classes, the seminar) though the pad's B worked: it comes back after a second.
**In every room the ✋ was on the LEFT, beside the walking stick** (the car's column): now under the right thumb like on the street (`interiors/engine.js`, css). The arcade keeps its own.
Read and left alone: jail + the prison (their ways out are the game), cards (Done), the coach (✋ sleeps to the end), the subway car (LEAVE = the next stop), short scenes that end by themselves (the pet show's rounds, darts, the dance floor, a wrap).
**Times Square by night, played:** the red steps were hollow (she walked in under them, the whole picture dark red) → she climbs them; on an upright phone she sat on them behind the walking stick → in the picture. "One light on, on the whole block" under a hundred screens → the city has its own lines.
**The subway by finger:** hall → tap in → platform → bench → train → inside, all by finger. The bench says "Stand up" while she sits.
**The farm by finger, day + night:** upright the lens hung in the hayloft (all brown) → `addLid`. Yankel's list scrolls. Tests `redsteps`, `farmloft`.

**NOT played yet:** the track under the platform and getting off at the other end; the farm's feed, brush, hens and petting (the ✋ only read, except Yankel); Phantom of the Kugel, the two other films, her part on stage played to its end, a night abroad, hold'em.
Seen, not fixed: she walks through the people sitting on the red steps; the steps are dark at night (the real ones glow). Yankel's face is nearly black after dark.
**A phone in my hand:** `scripts/looktest/finger.js` (`UP=1 CLOCK=21:30 PORT=7001 node …`, then POST a line of JS: `walk(x, z)`, `press(/re/)`, `btns()`, `shot("a")`): real touches on the real page, one page that stays open. Its first touch must land on the walking stick's ring.

## Step 15: four evenings out, played to the end (session 6; a finger, upright + sideways)
**The subway, street → Times Square-ish → home.** The hall at Avenue J said "TIMES SQ-ISH, last stop" and put her off at Broadway: every sign + ✋ names the NEXT stop, "then …" the rest. Tapping in swung the lens round to her face: **in any room, a ✋ on a THING kept
the lens turning to it even when the scene walked her past it** (`interiors/engine.js › orbitCamera`, `thing`). The platform's roof was plain black from below (`platform.js › canopy`). At Broadway the market strip hid the direction signs. Upright, the first look at a place cut
Lulu off (`arrivals › keepHer`).
**The farm.** The handful (a coin, 22 s) and the brush were only timers: nothing in her hand → `farm/hold.js`: a paper cone she holds up, emptier as they eat; a brush; both gone when they're gone. Behind Yankel's stand the awning hid her (`bigThing`).
**The theater.** The Phantom, watched + played in the lead to the bows: fork, tray and gown stuck out through the closing curtain (`stage.js › shut`); Bluma's face was black afterwards (`core/portrait.js`: a room with its lights down gets a lamp for the picture); the keyboard hint stayed for good when the
player changed from keys to touch in the first 8 s (`engine.js › on("device")`).
**The films.** The Hungry Games + Despicable Meir seen whole on a contact sheet (`CN_SHOTS=1 CN_SHEET=meir:4:999:7 SMOKE3D_ONLY=cinemalook`): Table Nineteen's card read backwards; else nothing.
**A night abroad (Jerusalem, the King Dovid).** No front doors (buried in the stone); she came out INSIDE the wall; three clocks without faces, a fourth over the keys, an empty frame over the bed. **The hotel's hour was Israel's real hour, the street's the game's**: night at the desk, noon on the step → one hour
(`stays.js › ilHour`; Shabbos + checkout stay on the real calendar). "Sleep till morning" left it night → `ctx.atmos.sleepTill(h)` moves her OWN sky on (also at the TKA); online the sky is everybody's, so only her room keeps its morning. "I'll leave it here. Nobody'll notice" with no car on the continent → her own lines (`FOOT_INTRO_LINES.noCar`).
Tests: `subwayfinger`, `farmhold`, `ilhotelnight` (red before the fix for the way out).

**NOT played:** dinner in a restaurant abroad (only the hotel's breakfast), the flight there and home again (step 13 did home, sideways), Tel Aviv's hotel and the hostels by finger (the same code: `ilhotel`), the Coney line's terminal, a caught fare, the hens' eggs, her own part in a FILM, hold'em. Nothing on a real phone.
Seen, not fixed: the King Dovid throws no light on its steps at night (`town/spill.js` could); the ✋ at Avenue J's doors competes with "Kick the bumper" of a car parked there; "Side job · here!" stays on the HUD while she rides to Manhattan; ROLL / JUMP show on the stairs down to the train and do nothing;
her skirt goes through a seated rider's knees; the Times Square red steps are still dark at night.
**Tool:** `finger.js` has `put(x, z, h)`; its first touch only wakes the controls. A `put` during a place's first look (5 s) is undone.

## Step 16: the flight there, Tel Aviv's beds, and what nobody had played (session 7; a finger, upright + sideways)
**The list, most visible first** (✓ = fixed below):
1. In the plane she was the back of a head behind a row of seats for the whole flight; when the meal came the attendant's hair filled half the picture for the rest of it; the tray was never seen; the seat-back map was on the side the man in front leans on.
2. Israel at night at every hour: coming out of the hotel in Tel Aviv (or any room abroad) put her "on the highway" at km 603 = past the last stop = the Vegas strip, always dark.
3. Passport control at JFK: standing right at the officer, the ✋ says "Sit down" or the gate desk; the gate desk then jokes about the pilot instead of saying "passport first". A player can miss the flight here.
4. The Sababa Sands has no front door: a flat blue wall. Both beds in Tel Aviv put her out with the lens in the wall: the back of her head fills the phone.
5. "Step out on the balcony" is a flat painting: no balcony, no Lulu.
6. The breakfast buffet: she talks about a mountain on her plate; there is no plate.
7. The terminal's hanging signs are black slabs from behind, and that's the side she sees after security.
8. "There is no flight" (Lulu, at security, with a ticket in her hand). "Good morning, Jerusalem!" in Tel Aviv. Shiri at the desk is a man.
9. "Lake photo" + "Side job" as her goals in Israel.
10. Coming home: Ima stood behind the taxi drivers' signs; hers couldn't be read, and the ✋ was "Watch the arrivals door". Lulu said "An airport!" as if it were her first.
11. Coney's terminal: over the turnstile, and again when the officer comes, the picture was one blank gray for a second (the lens above the ceiling).
12. Ben Gurion's first look, phone upright: a fountain and a palm; "passport control first", and it wasn't in the picture.
13. Eggs: nothing in her hand on the way to Yankel. Her own name in a film, phone upright: cut off on the left.
14. (left) The hostel's clock hangs over its window; Terminal 4½'s long side is a flat blue-gray nothing.
Pictures: `3d/docs/qa/polish-away-flight-before-after.jpg`, `polish-away-sands-before-after.jpg`.

**Fixed (where):** 1 `cabin.js › LENS` + `meal` + the attendant's place. 2 `journey/state.js › onRoad`: a car number past 400 km is no highway. 3 `jfk.js › stampNext`, `data.js › gateFirst`. 4 `ilhotel/outside.js › lobbyFront`, `stays.js › toStreet` (the lens looks along the
front). 5 `ilhotel/balcony.js`. 6 `rooms.js › plateUp`. 7 `gate.js › drawBack` (+ the back of the subway's board). 8 lines; the desk is Shai now. 9 `day/index.js › overseas`. 10 `jfk.js › arriveHome`. 11 a room mode may say `orbit: true` (`engine.js › orbitOn`): the walking lens
stays; **a mode with no lens of its own in a room with a ceiling needs it** (hop + the officer have it; the others weren't looked at for this). 12 `bengurion.js`. 13 `farm/hold.js › "eggs"`, `films/parts.js › nameCard`.
`ilhotel`'s balcony check: sea ≥ 35 % and more sea than sky as before; `viewMix` looks through her now and counts the balcony by itself (≤ 35 %), "room" is the room's own walls.
Test `awaytrip` (13 checks red on f4e178fad).
**Played and left alone:** check-in's line, security, the jet bridge, the hostel's bunk, the hens' nests + selling, her three shoots at the Dent + the premiere, a ticket at Coney, the TKA's morning. **Somebody at home notices:** yes, `connect/tales.js › israel` (Ima, the street, the shops, food), read only.
**There is no restaurant to sit down in abroad** (bar, kiosk, café table with a limonana, sabich, the shuk, the hotels' buffet): a dinner at a table (a waiter, small salads, a bill) is the biggest thing missing in both cities.
**NOT played:** the flight home sideways AND upright in one go (its ends were entered by a shortcut; the cabin is the same room), business class with the new lens, a missed flight, the suite's balcony, a bunk at Yalla Yalla, Ruchie's couch by finger, hold'em. Nothing on a real phone.
Seen, not fixed: people walk through the counter at TKA's island; bubbles pile up in the security line on an upright phone; coming home by the Q at Avenue J at night a black wall fills the left third; in Ben Gurion's line something black stands at the lens's lower left; "Zayde in a fedora" has no fedora;
at the TKA she can stand in the edge of her bed.

## Step 17: a restaurant to sit down in (session 8; a finger, upright + sideways)
**What There Is (מה שיש), Ben Yehuda, Jerusalem** (`features/dinner/`; 3d/FEATURES.md › dinner; ARCHITECTURE › A dinner at a table). Its own front over a shop's; Nissim, Savta Flora, eight salads, a dish a weekday, tea, a bill in ₪, dishes when she's broke. Played whole at both
tables with a finger. Test `dinner`. People talk about it (`connect/tales.js › dinnerOut`), a passer-by sends her there.
**The kerb (`abroad` 1 red in 3).** The sherut can't leave by itself: a ✋ that came as the last letter landed answered with the FIRST row (Jerusalem). A player who taps to hurry the words does that too → `core/dialog.js › fresh`: for 0.22 s after the words
finish by themselves a press isn't an answer (tapping a row still is; a press that finishes the words itself works as before). The test also stopped pressing while the rows are still coming.
**Business class** had never been looked at: the wall in front of her hid her dinner and half her face (`cabin.js`: a low wall, the screen comes up for the map). The meal upright has her whole head. Test `bizcabin`.
**NOT played:** a missed flight, the suite's balcony, a bunk at Yalla Yalla, Ruchie's couch by finger, the whole flight home in one go; a friend at the dinner table (`mate` is written, never seen with two pages); the other five dishes (seen on the table; only chicken + kebabs were eaten);
economy's meal upright (same lens as business, seen there).
`roomsign` is red on plain main ("Find a car to borrow" is null, twice). Seen, not fixed: in Tel Aviv there's still only the bar + the kiosk; 🍽️ is drawn as a slice of pizza on the ✋.

## Job 3: the car whose place isn't a number
Cause found with the trap (`SMOKE3D_NANTRAP=1` on any test, `scripts/lib/nantrap.js`): HER car had no place for a frame (unstuck puts it back at once), so `ctx.car.s` wasn't a number either, and whoever was sent "near her" in that frame got
the same (`community/fleet.js › respond`: a Hatzalah car) and kept it for good. `core/driving.js › roadPos` now keeps her last road position. What takes HER car's place away outside a test is not known (the trap watches her car too).

## Job 2: Israel's triangles, measured by the session before this one
ba3513ea6 + main e32fa3346 (polish-home's lighter people), merged locally, WITHOUT step 12; `scripts/smooth/whatdraws.js`, noon, 480 × 222, one run, both ways along the street, shadows included:
MEDIUM (goal 300k): Rothschild 275k / 251k, Strauss 254k / 263k. LOW (goal 150k): Rothschild 154k / 146k, Strauss 139k / 147k. So one view of four is 4k over on LOW: town blocks 84k, props 45k in 45 draws, people 3k.
Totals swing by about 20k with who walks by; other streets and a real phone not measured. Step 12 adds a few boxes to the beach bar only.

## Job 4: `townlaps`
The game, not the test. An avenue walker picks her way by which fronts have business. Features take empty fronts (the newsroom, the gym…) just after a town stands; a screen that asked a moment too early kept "for lease" for a quarter of a
game hour, and people already out never changed their way at all: 6–30 of 786 walked somewhere else than on the friend's screen (6 s later still). Now the answer is asked again when a front is taken (`storefronts › claimCount`) and
somebody who's out changes over when nobody can see it (`avenue.js › unseen`). The test gives the friend who has only just arrived ≤ 10 s, then all 786 must agree.

## Found on the way
- `storefronts` › "lakewood: the FOR LEASE fronts listed" is a race, on plain main too (164f6f8bc: red 1 of 4): Lakewood has four empty fronts and player shops take all four within two seconds of her arrival; the test passes when it looks first. For connect (playershops).
- `alive` › "purposeSimcha: ≥ 1 prop moves" is red on plain main (164f6f8bc) as well.
- A traffic car without a position (NaN) stayed for good and threw her off the map from anywhere, on foot (`traffic.js`, `foot/index.js › trafficStep`). Fixed + a check in
  `unstuck`. WHO gives a car such a place is not known: `scripts/lib/nantrap.js` names the code when it happens; the console says "a car without a place".
- `townlaps` is red on plain main too (1–6 of 786 walkers elsewhere a lap on; polish-home's / newlook's). `unstuck`'s "one flat colour" near the rest area: a correct picture of open sand.

## Hand-over (2026-12-23): a fresh session goes on from here
**State:** steps 1–17 done; go on with step 17's "NOT played" + the older lists. (Before: step 15's "NOT played" + "Seen, not fixed"; step 14's "NOT played yet".) (The list below is from before steps 10 + 11: 1, 2, 4 and most of 5 are done.) Not PLAYED through, only looked at and tested: a whole show, a film, an arcade game, a hand at a table.
**Pictures** (`3d/docs/qa/polish-away-*.jpg`): `night-before` / `night-after`, `arrive-timessq`, `arrive-israel` (Tel Aviv's first frame has been moved since: not photographed again), `jfk`, `gelt`, `sunset-before-after` (top before, bottom after), `sunset-beach-highway`. All sideways; **nothing here was looked at on a phone held upright**, nor on a real phone.

**Left, best first**
1. **Tel Aviv + Jerusalem: measure again with polish-engine's own tool.** Its 954k (Rothschild Blvd) + 744k (Strauss St) on MEDIUM were taken WITHOUT this branch. In my views Rothschild went 748k → 481k; Strauss St I never measured. What's left is mostly people: `homes/crowd.js` draws everybody within 30 m in full (a woman 5,772, a man 4,928; Jerusalem allows 34). A full body only within ~12 m, `skinFar` beyond, is the first thing to try; polish-home / newlook own the bodies.
2. Look at everything above upright (`UP=1 node scripts/looktest/away.js …`), Tel Aviv's arrival first.
3. JFK has 5,000 triangles to spare (`airport`, the whole file: 132.5k of 137.5k).
4. Coney's forecourt between Surf Ave and the boards is a big bare floor while no lot stands on it.
5. Looked at once or not at all, not worked on: the casino's floor, the hotel lobby, the theaters, the arcade, the cinema, the comedy cellar, the yeshiva, the farm at night.

**Traps that cost me time**
- `runlocal.js` with a file name that doesn't exist runs NOTHING; piped into `tail` it still says exit 0. Read `--status`.
- A part of a test (`AIRPORT_PART=perf`) reads lower than the whole file. Only the whole file counts.
- `ctx.G.invT` set high in a test page = her car blinks (the crash shield): not a bug.
