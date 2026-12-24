# ci/polish-connect: money, work, power, the phone, the menus, and how the whole game connects (roadmap 92)

## 1. What I found (2026-12-23)
- **The map:** `node scripts/connect-map.mjs` (~4 s, no browser): who notices whom; `<feature>` = every link by name;
  `--dead` = events nobody outside their own folder hears. The other four builders can use it as it is.
- **Hundreds of things she does are heard by nobody.** The coaster, the comedy stage, a film part, the farm, sem, a
  listing on Gelt Street, a graduation: each feature keeps its own count, and no person anywhere else ever brings it up.
- **The gossip engine is there, and starved:** react's deeds travel along who-knows-whom into the group chat, but most features
  call `ctx.react.did(kind, marks, [])` with no witness (nobody knows, so it never travels) and no words for the kind
  ("did something a little crooked").
- **A new player isn't told what there is.** Most places are hidden on the Map until she walks past; nobody mentions them.
- **Phone + menus:** in good shape since roadmap 81. Money: the yardstick reads sane.

## 2. The list, best first
1. **THE TALK OF THE TOWN** (big): people anywhere bring up what she did elsewhere. `connect/tales.js` (data) + `talk.js`.
2. **WORD OF MOUTH** (big, same engine): people tell her about what she's never tried; the place goes on her Map.
3. **Comebacks with teeth**: prices, doors, favours that follow a tale (rows in `connect/data.js`).
4. Gossip gets its witnesses and words (react's `SAW` / `TELL`).
5. Menus: one name per thing. (Tried + put back: hiding "Classic 2D friends" in the pause menu. It is the only way into a friend's room without leaving the run; test `multiplayer`.)
6. Rich play: does owning things stay interesting? (done: Part 2 below)

**Where it stands (2026-12-23):** 1, 2, 4 built; 3 has nine rows; plus Ima's list knows her life (`connect/list.js`), lines in a room
wait till she is near (`whenNear`) and aren't talked over, a passer-by's bubble sits over their own head, the Wallet shows
the coins on her, What's new says "9+". Tests `talk`, `talkrules` green;
the close set is running on 38d67d3e9 in a second copy (`git worktree`), then `scripts/land.sh`.
Since then (after 38d67d3e9, connect only): `standing.js`, the people who depend on her; `talk` + `talkrules` green on it.
**The close set on 38d67d3e9: 69 of 72 green.** `multiplayer` = mine, fixed (above). `careersmafia` (back out of the shop) and
`careers2` (a fifth answer on the clerk's random form; the check wants four) pass alone on this branch AND on main.
**Part 1 is READY, not on main** (`scripts/land.sh` refused by the session's permission check; the coordinator has 33983cc21).
**Seen by eye, upright, line readable over the right head:** pizza, bakery, home, clothes shop, bar, precinct, City Hall, the street.
**Known flaw (fixed in part 2):** on a FIRST visit "First time here +25" (earn) lies over the line for a second or two, worst in City Hall.
Fix: let `talk.js › speak` wait until that floater is gone. **Not judged:** the bank + the Lanes (the test teleport stood her in the wrong spot),
every other room in `talk.js › VOICES`; all of them sideways except pizza + home; `shares`, `star`, `theBoss`, `storeOwner` in play.
**Next:** 6 (more rich play), and playing the far places upright for the same "said from across the room" flaw.

## PART 2 (2026-12-23): rich play, played
**What a rich save was like:** six rented homes, a shop, machines, five played days: nobody said a word, nothing happened, six mailboxes
moved. A tenant was one line at a mailbox; you could rent to the same person twice; his house had Lulu's mattress and "LULU'S PLACE" on the wall.
**Now** (`features/landlady/`, ARCHITECTURE › Landlady): one thing a played day, never two waiting. Ten tenants with stories and five jobs done by
hand · Mrs. Luxenbaum, the rival, with an auction on the lawn, and an end · five people who come with a shop, a machine, a company, the mayor's
chair, fame, whose answers lean on what ELSE she owns. 54 chapters, one new tale row each kind in connect. Only sinks.
**Also fixed:** the line waits for "First time here +25" (`talk.js › afterFloaters`; the landlady's rooms use it too) · a tenant's house is furnished
as theirs · no two homes with the same tenant · a tenant was away ten days in a row (the hash) · three rooms in `VOICES` had wrong person ids
(all others checked in the running game).

## PART 3 (2026-12-23): played by eye, one name per thing, a second-hour player
**Played** as a mayor, a CEO, a star and a shop owner, Midwood upright + Lakewood sideways, every answer of Mr. Adler, Shaya, Perel and Pinny (Mrs. Zilber: the first); every room of `VOICES` both ways.
Fixed: Shaya from accounting stood at City Hall (the office door had no facing) · Lulu's back hid whoever she talked to · their line was said
twice · a text printed its sender's emoji twice (`phone.text`, everybody's) · a line said behind the lens (Lanes, hospital, the Dent):
`connect/index.js › whenNear` waits till the face is in the picture.
**One name per thing** (rules: `3d/docs/words.md`): `core/labels.js` writes every price (coin + number) and every person ("Talk to …") on the ✋ line and on
answers · City Hall in both towns · American spelling in 215 files, tests' patterns with them (checked: every pattern in every test against every
old and new sentence) · lift → elevator · ‹ is the one way back · "Tops + coats · 5" read as a price, now (5).
**A second-hour player:** leads told her a place exists; nobody WANTED anything from there. `connect/favors.js`: eight favors, on the Map and Ima's list.

**Tests (2026-12-23):** the close set, 137 files: 134 green at once; `appslang` = the apps manual, written again (green); `highlifepenthouse` passed alone;
`abroadstow` failed one run in three on main too (the test's half ticket), fixed, 5 of 5. The set ran on 87a0a29a; after it only spelling,
`scripts/american.js` + the guard, the manual and that test. **Not judged by eye:** Mrs. Zilber's later answers, the `storefront` owner, the auction's new camera.

## PART 4 (2026-12-23): by eye, the ✋ of things, favors, an evening
**By eye, upright + sideways.** Mrs. Zilber (all eight answers: text, price, faces) and a storefront's owner (two shops): right. The auction was not:
- Its dialog showed a WALL for the auctioneer. Anybody right at the lens is left out of the frame by their layers (`core/lensfolk.js`), and the portrait drew
  them in that state: every conversation in the game could do it. Fixed in `core/portrait.js`.
- Upright, Lulu was cut in half at the edge (the lens now backs up until all three fit), a passer-by walked through the shot
  (`ctx.cam.cinematic(…, { cast })`: nobody stands between the lens and the people named), and the shot began from wherever the last scene had left the lens.
**The ✋ of things:** ~200 labels ("Read the notice board"), found in the source and by walking through every room in the running game. `talkrules` stops a plain name
(only labels written as plain text inside `rt.hot({…})`: one built in code or kept in a data file is not seen by it).
**Favors:** fourteen now, at most two a person and one at a time. New: `bed` (the hotel's night), `door` (the closed station), `lab`, `sign` (sem), `card` (a postcard), `hotdog`.
The subway's LEGENDS are not a favor: one train in fifty has one, so nobody could go and do it. The closed station is always there.
**The evening** (a 640-coin save, Midwood, upright; rooms entered by code, no driving, nothing overseas): fixed: "First time here" in her own house · two coffees in
one bakery at 5 and 1 · "once a run" (nobody knows what a run is) · the Map's arrow chains · a bakery drawn as a slice of pizza · the walk-to-your-car hint
following her down the avenue. That is six, not ten: the owner's "worst ten" is still open.
**Looked wrong, isn't:** no dinner at seven, because `decor/hours.js` is off in a `?test` page (add `&househours=1`); same for anything a feature switches off in tests.

## PART 5 (2026-12-23): the favors to their end, an evening, the first minute
**🚨 LIVE BUG FOUND + FIXED, NOT LANDED (74a89c77, one commit on main 164f6f8b):** driving PAST Manhattan's tunnel mouths on the highway (5,030 m up, ~10,900 m
down) put her on Manhattan's river: `manhattan/swap.js` asked how far along the road she was, not whether she was in the tube. So Midwood to JFK, the new
places, Lakewood. The rescue refused as well ("too far") and ❚❚ › I'm stuck did nothing. Test `drivepast`: red on clean main (f2a51933), green with the fix.
**The fourteen favors, played by stick from asked to thanked.** What stood in the way:
- `eggs` (a new player's likely first) could not be done: the only eggs were her own hens', a chick for 40 coins + three real days. Now three lie in the coop's
  nest boxes while he waits (`farm/live.js › pickErrand`); his, not hers to sell.
- `planes`, `door`: "one small fine" up to 60; the smallest there is costs 90. `sign` (and Dr. Gross in landlady): nothing at the hospital asked the waiver; the ER's bill does now.
- `sister`: half the cars on the Q are empty (149 of 300); while she's asked there is somebody. `dovid`: 4 visits in 10; while asked, he's there.
- `door` counted only on the first visit ever. `lunch` thanked her for a bowl when she had bought a juice. `carton`: any goods counted, now halva.
- Nothing told her it had counted: she says so ("I have to tell the pizza man"). Once in the town, the Map leads to the thing itself (`near`), at JFK to the hotel's door + the plane.
- Coney: both pins stood short of their ✋, Frieda shut before nine without a word. The platform: a train every 134 s and no idea when; Lulu reads the sign.
- The edge arrow was an equal-sided triangle: the same picture every third of a turn, so "behind you" read "ahead". It's a dart.
- Somebody who speaks behind the lens (Sheldon): the lens comes round to them (`connect/index.js › glance`).
**The evening** (640 coins, 18:36 on; upright by thumb, highway by pad). Fixed: GO INSIDE on the very first screen did nothing when pressed (a door a few steps
ahead is named, not in reach: now the press walks her there, every door in the game) · Ima: "Home for dinner!" to somebody getting up from dinner · Dina at the table and on the porch ·
"No car? No problem." beside her car · "Go out the front door" asked "Heading out?" · a shift's pay cut off its toast · "125 🪙 175" · black portraits after dark, Dina's without a
face · "THE GROSSES" (KNOCK AT…) · "Lake photo 73 mi back" on the boardwalk · "Next stop: the ocean" on the way home from it.
**The first minute:** Ima's first words lost their turn to a passer-by's "The Q! It stops!", and her list was cut off by her own nudge. Heard now, in order (0.9 s, 5.4 s), nobody
else speaks for 16 s, and Dina has one line before the first drive.
**Tests:** close set on 7f5ebd27, 89 files: 83 green. The six reds = `whatsnew` twice (a note 2 characters too long), `homes` twice (it wanted the old door label), `bubbletail` (the
first minute's hush: it also silenced answers to a press, fixed; the test now starts as a second visit) and `manhattandrive` (red on clean f2a51933 too). `homes`, `bubbletail`, `whatsnew`
green after the fixes (15708433c); `favors`, `talk`, `drivepast`, `talkrules`, `whatsnew` green again on 0f9ca0f99 (merged with main e4653cf1c). `unstuck` was stopped part-way, no red; `unstuck2` green.
**How far each was played:** `carton` = asked + thanked only; flying the halva home was not. Three rooms' thanks were checked by data, not in the picture (hospital, Dent: my walker came late).
The trip through Manhattan's tunnel itself and Lakewood by night: not played. The first TEN minutes: only the first one.

## PART 6 (2026-12-23): minutes 2 to 10, an evening in Lakewood, bed
**Played** upright: a new save by pad + thumb (first shift, bowling, the first drive to the lake, dinner, the phone, a chase, an arrest, a knock-out); then the evening
(Lakewood's exit, a pizza shift, the pizza shop, the coach stop, 22:00 at home). Skipped by code: Midwood's highway from 3.9 to 11.2 km, and the walk between Midwood's places after the coach stop.
**What stood in a new player's way, fixed:**
- Upright, Ima's very first words were never on the screen: her door is off its side (`bubbles.js`: `edge`).
- Every goal line said how far, never where. An arrow beside the distance (`hud.js › aimTick`, `at:`): Ima's list, shifts, careers' calls, rides, valet, lost things, Refael, the getaway car.
  On the highway it follows the road. The light over a highway place on her list never showed either (`places.spots()` has no x / z).
- The first shift could be up to ~1,000 m of zigzag in 190 s: not possible on foot. Doors come in walking order and fit the clock (`shifts.js › goodRound`).
- At her own car the ✋ said SHOOT A HOOP. On foot, a goal out of town led half a mile to the ramp: her car first. "Find a car to borrow" beside her own.
- Anybody walking past pulled the lens from 8 m to the top of her head (`crowd.js`: only somebody who stays there).
- A neighbor's text opened a chat with nothing to press; the answer was another row (`addPin`'s `thread`). Its answers now say what she knows.
- After dinner nothing was on the screen and nobody spoke: Ima sends her somewhere new (`day › AFTER_DINNER`, first six days, by day).
- Shops: the one big button was Pocket it, buying was a tap on the small picture. Buy it is the big one.
- ❚❚ lay on SKIP in every long scene. The coach stop: behind the shelter's wall, no word how long, still seated when it came. Bed was a joke beside the bed.
- Words: "Talk to Last in line", an Erev-Shabbos shopper on a Wednesday, `"Psst` (a ✋ cut inside somebody's own words), "full this run".
**Tests:** `firstten` (16 checks) + `evening` (11): on the code before (69cd393ca) every one red except "seen from the foot of the bed"; green now.
Close set on 0fa9540dc: 93 of 95 at once; then 22 more files (the lens, coach, shoplift, talk, favors, unstuck…). Not green, and compared with clean main (6cfdc7807):
`camfix` driveway (red on main 5 runs of 5, here 4 of 5) · `jerusalem` tram's next stop (red on main) · `careersmafia` back out of the shop (main 1 of 5; here 2 of 8) ·
`careers2` (the clerk's random form) and `qaweekend` "no coins out of honking" (a hitchhiker + a first-time bonus fell into its count): red once here, green on the next run, not seen red on main in one run.

## PART 7 (2026-12-23): the traffic stop, the coach, the halva, her own bed
**The traffic stop** (landed: d25b31bc). The lens stood behind the officer and looked at Lulu's back; upright he was off the side. Now from past her front wing, both faces in,
above the answers too; she looks up at him (`banter.listen`), with her own face in the box whenever she talks from the car. In a borrowed truck or bus: along its side. Test `stoplook`.
**The coach, Lakewood → Brooklyn at night, played whole.** It was dark grass for six minutes: no window, no seat, no passengers, not even Lulu, voices from nowhere. Now `coach/cabin.js`:
her at her window with the others behind her, the lens goes to whoever speaks, 11 little scenes (+ the lines other features give Shimon, + one tale about her), once the coach from outside.
Also: ✋ says how many minutes are left · the nap left her 90 s to sit through, now she wakes on the ramp · Shimon could shout "Lakewood!" in Brooklyn · the coach vanished beside her ·
the road's coins spun through the floor · **"SOMEONE'S AT YOUR CAR! Run back, quick!"** came up five miles away (`heist`: only within 90 m now) · the ✋ label ran off an upright screen. Test `coachride`.
**The halva, with a real flight** (ask → JFK → the cabin → Ben Gurion → the shuk → back → customs → Glatt Mahal; skipped by code: driving to JFK and home, waiting for the gate).
The Map said "the end of the shuk" to the last, and nobody said what's next: favors have `stage` now. The cashier heard nothing though she stands beside Mr. Pinter: thanks in the same room.
Shira: "you bought NOTHING?" over full bags · the shuk's light stood "715 m, leave Midwood" at Ima's porch (`pins`: cleared when she lands) · Ima's list had "0.6 mi back" + an arrow
in rooms and in the plane · every long ✋ takes a second line upright (`style3d.css`). Test `halva` (a flight's own steps are `abroad`'s).
**The bed in a house of her own, by eye:** five beds + the first night's mattress, both ways up. She and her blanket floated 40 cm over the mattress: the height is measured now (`perks/home.js › bedTop`).
The canopy's post stood before her face, a wide screen was too far away, her line about the empty house came up over her asleep. Test `ownbed`.
**Tests:** close set on d80ec93ec, 111 files: 110 green; `talkrules` red (favors.js had grown an import: fixed, green). After that three small coach fixes (day, LOW) + a merge of main: `coachride`, `coach`, `halva`, `ownbed`, `stoplook`, `talkrules`, `favors`, `talk`, `perks`, `whatsnew`, `core`, `pack`, `evening`, `firstten` green again on d746d5438 (`coach` was a race in its own new wait: fixed, 3 of 3).

## PART 8 (2026-12-23): a player who has had the game for a week
**Played** (upright by pad + thumb, some of it sideways): a nurse with 1,970 coins and a rowhouse of her own (5,050), one start a day from Monday 9 to Wednesday 18 November, the phone's rows,
a whole shift (three calls), Glatt Mahal's street, her own house in the evening. Built by code, not lived: the hire, the house, the days before. Places entered by code.
**The list, most visible first** (✔ = fixed here)
1. ✔ **She has a home and nobody ever comes.** A week of hints to buy one, then an empty room with ✋ on furniture. Now one visitor an evening (`connect/guests.js`, `door.js`; FEATURES › connect): eight people, eleven story chapters, two reasons that come back.
2. ✔ Yesterday's work was over the moment it was paid. The family of the last call comes to her door, glad or not.
3. ✔ Clocking in as a nurse: "House calls first", the first call was bed four in that same room, and it was empty until she had gone out and come back in. He is there now, and the desk says so.
4. ✔ On shift, inside, her screen said what is next on Ima's list. The shift's own line stays up in rooms.
5. ✔ 📱 Messages: eight unread letters from City Hall, seven of them the same tax. One matter is one message now (`inbox.post({ about })`), with the total; it goes when the tax is paid (`inbox.forget`).
6. ✔ Ima's list: "What's left: , go to work" (Yossi's lunch had no words) · "the Thursday-night shopping" on a Tuesday · "go bowling" every day of the week (one of three now, by the day).
7. ✔ A shift's pay broke into two columns (`hud.js › paintToast`: every toast with a drawn icon in the middle) · "Nurse · Nurse" · "First time here" in the house she bought · a shift left on Monday still ran on Tuesday.
8. ✔ "The Q! It stops! Everywhere! Forever!" on four evenings of seven: three train lines, eight now.
9. My stuff has rows for things she doesn't have ("No ticket yet", a broker, "Do something nobody's done before"), and her house isn't in it (it is on the Map). Not touched: they're the only doors to those features. **A call for the coordinator** (golden rule 13b).
10. She buys a house and her days still start on Ima's porch until she finds "Start my days here" inside. The visitors could say it.
11. The first second outside her rowhouse the lens stands right behind her head (picture; seen once, not looked into).
12. Not looked at: Shabbos in her own house (nobody knocks, on purpose), a week with a car loan, with a warrant, with a pet, a Lakewood home; a controller only through its buttons.
**Seen by eye:** Mrs. Klein, Ima 1, Fayge 1 + the drawing, the tax man, Dina (sideways), Mrs. Fefferkorn 1. **Not seen, only checked as data:** every second chapter, Faigy, the bad call, the feathers upright, a three-room house.
**Tests:** `guests` (14 checks) + `guestrules` (node) are new. Close set on da087d9a, 86 files: 83 green. Red: `cityhall2` (mine: the next day's bill took the place of the stern letter and the lien; they have their own `about` now) ·
`careersworld` (mine: a call that ends after its shift) · `earnshared` "B earned nothing" (green on the next run here and once on clean main 9b9e73ff; not explained). The first two fixed and green; `talk` (not in the close set; mine: Ima could name a place with no pin) fixed and green. The other 745 files `affected.js` names (hud.js is everybody's) were not run: the nightly's.

## PART 9 (2026-12-23): 📱 My stuff, and a player of three weeks
**My stuff.** Her homes have one row right under the Wallet (somebody waits at the door, coins or a bill in the mailbox, the bank; inside: Go there now / Show me the way / Start my days here: part 8's
item 10), her shop one after it. A row may say `none: true`: she hasn't got one. It stands below under "Not yours yet", as an invitation (stocks, a ticket, a secretary, the big idea, a machine, going public, the arcade).
**Played:** mornings, evenings, a Shabbos and the phone of a save with two houses, a shop, a nurse's job and three arrests (built by code), Midwood only; days = `Date` shifted, 11 starts. What it forgot, repeated or got wrong:
1. ✔ **On Shabbos morning Ima sent her to work.** "Do a little job, gelt doesn't grow on trees", three shifts in shut shops, photos for the paper. Now no list and she says so, no shifts, no photos (`restday`). NOT looked at: 💼 side jobs in the car (`hustle`), the depot, rides.
2. ✔ **Every day began with the same sentences.** The town's counter of what Lulu has said (`town/life.js`), its group chat, the people with a few lines (town, rest areas, yeshiva, soldiers, Mrs. Adler) and her thoughts walking alone started at line 1 at every start. Kept now, or begun by the day; five thoughts became twenty, and some are about her own life (`MINE`).
3. ✔ **After about two weeks nobody came to her door again** (eleven chapters, all told). Now: reasons that come back (Knish with her shoelaces, Knish after five quiet evenings, a customer about the empty shelves, somebody who heard the town's biggest news), five new chapters, and THE HOUSEWARMING she can feel coming; the plate stays on the wall.
4. ✔ Her mornings at her own door were silent: a word about last night, else about the day (`MORNING`).
5. ✔ Ima's fun thing: a pool of four, by a hash ("pet a dog" three days running); her "new place" every third day was always the same one (day % 3, every 3 days). Nine things, the whole pool goes round first.
6. ✔ A face in the dialog box was the wall behind a person whom the room had made see-through (`core/portrait.js`: everybody's).
**Seen by eye, both ways up:** My stuff, the homes page, the shop's page (sideways), the housewarming in a two- and a three-room house, the plate, Knish. **Only checked as data:** the other new chapters, the three who heard the news, the customer, Knish's quiet evenings, `cook`, "Show me the way" to a rented house on the street itself.
**Tests:** new `mystuff`, `restday`; `guests` + `guestrules` grew. Results of the close set: at the end of this part.
**The close set** (117 files, on the commit before the shots for each speaker and before the last merge of main): 114 green. Red: `hudaway` (red on clean main too: it pins a day, then finds no list) · `careers2` (the clerk's random form; green on the next
run) · `phonestore2` "back out" (not mine: 1 of 5 runs on clean main fails the same way: the test's own presses answer "Stay a bit"; here 2 of 3). The other ~740 files `affected.js` names (`core/portrait.js` is everybody's) were not run: the nightly's.
**Trap:** a merge with a conflict in `notes.js`, and the commit was in the same command: markers in a commit (never pushed). Merge, look, guard, then commit.

## PART 10 (2026-12-23): Ima's list is out for good
The owner: "remove the imas list task, seems unnecessary and not sure it's what I want new players to see right away." No other to-do list, no tracker, no pop-up takes its place.
**Gone:** `features/day` (the list, its chip, light, `together.js`, `pay.js`), `connect/list.js`, `purpose/week.js`, the errands other features gave it, the phone's list page, pins' `nextPlace`, needs.js' list half,
the example app `k.errands`, the benchmark's list line, `earnShifts.nearest`, `OBJ.list` (a town's street name is `OBJ.trip`), the "put away until tomorrow" memory in `hud.js` (only the list used it), the home beat after the
drive home (`worldHomeBeat`, `places.home.comeHome`: only the list started it).
**Where the rest went:**
- What hung on `day:home` hangs on the real dinner, `decor:dinner { healed, first }` (first = today's first): Fed (perks, purpose's gift week), connect's tale. Stat `homeDinners` once a day; earn's one-time first (60) instead of the list's two.
- Ima's last word at the table is open to others: `ctx.houseHours.words` (`fn() → line | { line, then() } | ""`). In order: buzz (a habit, drunk, hungover; she used to TEXT it from across the table), connect's `sendOut()`
  (her first six dinners: "You ate? Good. Now go bowling…", the place on the Map with its light; `leads.js › SEND`), else a word about a day without a siren.
- At the door: "Good Shabbos" / "Good Yom Tov" (`depart.js › IMA.holy`), nobody nags about the car that day.
- Mrs. Fruchter's shopping at Glatt Mahal hung on the list and could not be done without it: main's fix (`askOpen("shop")`, `whose()`), without Ima's half.
- `ctx.apps`: `day.errands` keeps its name and answers with the errands + favors she said yes to, or an empty list. `.day-chip` lives in `style3d.css`.
- The kitchen's whiteboard says DAYS SINCE (Abba lost his keys: 0).
- Old saves load: `day`, `purposeWeek`, `hudaway` stay in the save, nobody reads them (test `imadinner` starts from one).
**Tests:** new `imadinner` (`dinner` is the restaurant's); `nolist` says there is nothing left; `hudaway` plays the gesture on a delivery's line; `restday`, `firstten`, `firstscreen`, `hudfit`, `hudworst`, `purpose2/2c/3`, `market`, `talk`… keep what they guarded besides the list.
`day` and `lookpassbeam` went (only the list, only its light). **Not checked:** whether the light of the Map / a shift (`openworld/marks.js`) washes out a shop's front at night on HIGH as the list's did before it was tuned.
**Is a new player lost without it? No.** A new save as players have it, upright, on foot, five minutes of game time (`zz_first15`, not in git: hops along the avenue and says hi; every bubble, toast, ✋ and line written down):
1 s the car is hers and when dinner is · 12 s Dina · ~60 s her first hello (+50) · ~2 min a neighbor: the stores are hiring, it goes on her Map · then the bakery, pizza (a shift), City Hall. Nothing was added.
NOT played: minutes 5 to 15, sideways (the walker got stuck), starting with the car instead of on foot. Seen by eye: the first screen, the street, dinner both ways up, the whiteboard.
**Money:** the yardstick (a decent player's SECOND hour) fell 951 → 894, though hours 1 + 2 together pay the same (2,393 → 2,408: she works in the time the list took). So two crooked jobs came down to stay inside their bands:
the ATM's best day 2300 → 2285, the loud bank job 1.35× → 1.28×. `moneybench`'s knob check compares the whole day now (hour 1 alone shifts by which jobs fit).
**Odd, not looked into:** a passer-by said "Gut voch!" at five minutes; the date was a Wednesday.
**Tests.** The close set on 611ea45d (merged with main fec5c17d), 107 files: 98 green at once. The nine reds, each run again:
mine and fixed: `appsbuild` (nine apps), `purpose2c` (`whose()` with nobody's shopping), `hometown` + `realestatehome` (they went home by "dinner"; Ima's house is `home({ family: true })`) · the test's own fault, fixed: `halva` (a line measured a
frame after it was put up; red on clean main too), `careersnight` (now and then somebody offers an envelope: a fourth pick) · red on clean main too, not mine: `roomuse` (the shot lets go mid-use), `arcadetouch` (hoops sideways) ·
`sweeproad` "no jump glitch" (the car moved 30 m in one frame in a crash): once red here, green after; green in its one run on main. Not explained.
Then 25 files on the head merged with that evening's main (c09d23aa): 23 green, `roomuse` as above, `moveout` "a friend on Ima's porch is drawn" red once, green on the next run and in its one run on main (not explained).
The other ~740 files `affected.js` names (`hud.js`, `style3d.css`, `index.html` are everybody's) were not run: the nightly's.
**Traps:** a merge leaves half-merged chunks in `3d/play/` that the pack takes for good (its names are hashes): delete the ones guard names, then `node scripts/pack.js`. `git merge` with uncommitted work says no; read its answer.

## PART 11 (2026-12-23): minutes 5 to 15, and what the game knows about her life
**A new save, by pad, upright, sideways and by car** (minutes 0–7 upright on foot, 0–2.5 sideways, 0–2.5 by car in Midwood, then the highway's first minute and a half; the drive from the porch to Avenue P
was driven once and skipped once). Minutes 7 to 15 were NOT played in one go. Fixed:
- **Whoever never pressed SAY HI was wanted nowhere:** seven minutes across Midwood, only small talk. Now somebody she can see stops, waves and calls it ("Lulu! You've never bowled at Sheldon's? …"), the place goes on
  her Map: `talk.js › callOut`, `TUNE.call` (from 75 s, 110 s between two, until she has heard of five places, not with a light / a goal line / a favor on, never on Shabbos or from a child). Played without pressing anything: 114 s a shift, 226 s the Lanes, 354 s the Dent.
  At NIGHT too: the game's clock starts at the device's own hour, so whoever starts at nine in the evening has a dark street for her first twelve minutes. A lead has `hours` now (arcade, pet store, greenhouse, Kumquat): nobody sends her
  to a shut door. And her first four hellos lead somewhere: the first thing a new player heard was whose safe is new (`homes/crowd.js › slip`). From the sidewalk to
  the car too, when she nearly stands. By car nobody had said a word for two minutes.
- At her own car a new player's ✋ was SHOOT A HOOP (the +12 basketball instead of the drive): never within 9 m of the car before her first drive. · "Gut voch!" on a Wednesday, "Motzei Shabbos pizza line" on a Monday.
**Shabbos:** no payphone, no board, no call, no fixer; 💼 Jobs = Dvorah's machine; a real taxi's shift: Lulu says dispatch isn't answering. (JFK's fares, the chop shop, a friend's shared job: part 12.)
**A player of three weeks with two shops, a home in Lakewood, a warrant, a cat, a car on a loan** (built by code; evenings and mornings played):
- **🚨 A day that starts in Lakewood never did.** ▶ PLAY waited for Midwood only; Lakewood wasn't in, so `depart.js` quietly put her on Ima's porch, on every fresh start of the game. `playgate.js › awayTown`.
- Her first picture there was the inside of a street tree: `foot/jump.js › clearYaw` (`ctx.foot.faceClear`), also for "Go there now".
- The cat took the ✋ at doors: at the precinct's steps it said PET KNISH. A pet is `ambient` now. "YOUR HOUSE" / "KNISH" → GO INTO YOUR HOUSE / PET KNISH.
- **A warrant was a red pill and nothing else.** Now Ima (at the door, at the table), the desk officer, the pizza man, the bank, the street know (`standing.js`, rows with `urgent`), Refael gives no test drive, and Officer Knish
  comes to her door with the paper: settle it there (the window's own price), feed him, or "she doesn't live here". Behind on a loan: Mendy, in person. A pet: Mr. Pressburger from the other side. A second store: the customer
  has to choose. In Lakewood nobody "walks her home" to Midwood. Tales: a car taken back, a car paid off.
**The unexplained reds, explained (all three the tests' own):** `sweeproad` 30.0 m in one frame = the test's own `s + 30` teleport, with a game frame between it and `W.moved` (forced such a frame: red before, green after) ·
`moveout` a made-up friend: the game rings her doorbell, nobody answers, she's written down as "not playing" before she's drawn (read in the code, not reproduced in 3 runs) · `phonestore2` "the phones card": a press in the first
0.22 s of a question is ignored on purpose (red 5 of 5 on clean main too); "back out": blind ✕ at the door (the reading from part 9; not reproduced here).
**Seen by eye:** the bakery, pizza shop, City Hall, pet shop front, her car both ways up; the Lakewood start; Knish's whole visit, Mr. Knobl's, upright. **Only checked as data / by a test:** Mendy's and Mr. Pressburger's visits, the
customer's choice, the family's Lakewood words, Refael's no.
**Tests:** new `pull`, `herlife`; `guestrules` grew. On 5a342530 (the sha sent): 30 files, all green. The close set on the earlier 07de2e20, 96 files: 94 green; `qatown` "the camera stays back" (red 3 of 3 on clean main) and
`petspics` "the dog is in the picture" (red 1 of 3 on clean main, green 3 of 3 here) are not from this branch. The other ~700 files `affected.js` names were not run: the nightly's.
**Trap:** the `pack` test writes 3d/play and 3d/index.html where it runs: a `git checkout` in that copy then refuses, quietly if it stands in a `&&` chain. Look at the commit before you quote a result.

## PART 12 (2026-12-23): a second tap on PLAY, a card in the street, fifteen minutes in one go
- **▶ PLAY after a lost connection** (`playgate`, red once in three at the landing): the title asks for her street again the moment a try fails, so a try is always in the air; the one from BEFORE her tap failed a second after it, and
  the tap was told "Couldn't load your street" on a line that was fine. A new load would not have been enough: it picks up single files already in the air (`models.js › pending`). Now a failure says when its oldest file was
  asked for (`oldestAsk`, `ctx.town.lost(id)`), and only a try that began with the tap counts. Test `playgate` forces it: red on d27f533d, green 3 of 3 with the fix; and a real second failure is still said.
- **🚨 A card in the street had no buttons and no walls.** With a pad or a keyboard the bank's letter from her mailbox and the Big Idea's sentence could not be closed; the stick walked her down the street behind the card and ✕ pressed the ✋
  behind it. `foot/index.js › cardUp`: she stands still, the ✋ is off, the card gets the presses (a feature that runs its own `foot.script` is in another phase, nothing is fed twice). The ring starts on a button she can press.
- **"Ask inside."** The HELP WANTED sign says it and the street says "Walk in!"; inside there was nobody to ask. Bakery + pizza: a card on the end of the counter, ✋ Ask about the job, and to somebody who never worked a shift the person
  behind the counter says so (`earn/shifts.js › INSIDE`, `talk.js › JOB`). The other shops' signs still only work outside.
- **Shabbos:** JFK's fares, the chop shop's call, a job with a friend rest too.
- **At her door:** Mendy comes before the tax man (a missed payment takes her car, 48 coins of tax don't), out of her pocket and not off her account. The morning her second car is gone, or back, she says so.
- "🎬 The Dent (movies)" → GO INTO THE DENT · "No car? No problem." from somebody with a car in the driveway.
**Played:** a new save, upright, 0 to 17 minutes without a restart, by a player who does what she's told (goes where somebody sends her, walks in, says hi once a minute): the job 34 s, the Lanes 99 s, the Dent 225 s, Coney 335 s, Glatt Mahal 442 s,
the coach 575 s, the farm 901 s. From 637 s to 888 s she stood before the Big Idea's card, because my player didn't know how to close it. It walked into two rooms only (the bakery, Glatt Mahal); the Lanes, the Dent's room, the Q were reached or skipped, not played.
**A repossession**, by the bank's own clock (24 played days, broke): the letters, the tow, the car at Refael's lot, the statement, paid off, the car home. The tow truck itself is never seen: it happens between two days.
**Seen by eye:** Mendy's whole visit, the statement, the card on the counter, the question, the first shift from inside. **Not looked at:** the pizza shop's card (same room plan), any of it sideways.

## PART 13 (2026-12-24): the new places, played by somebody with 200 coins and by somebody who owns all of it

Two saves, the same walks (200 s each, one walk per cell): Avenue M, Kings Hwy, Broadway; a weekday at 4:30, an evening, a Friday night. "Lines" = bubbles over anybody's head she could read.

| | Avenue M | Kings Hwy | Broadway (124 s) |
|---|---|---|---|
| new, 200 coins | 14 | 12 | 5 |
| three million coins, owns nothing | 13 | 12 | – |
| owns everything | 15 | 18 | 10 |
| Friday night | 10 | 9 | – |

**The calm budget holds on the street** (a line every 13–17 s, one or two of them to HER). What nagged was elsewhere:
- **Feitel** (bigshot) said the line for "I want a word" every 16 s until she talked to him: three times down Kings Hwy. Now twice, then he only waves.
- **The Gevaldik Grill's** invitation came again every three days and every copy lay there unread: nine unread in two weeks, five of them the same sentence. One matter, one letter (`about: "invite"` / `"statement"`), gone when the table is; and `inbox.post` never keeps the same unread words twice, whoever sends them.
- **The helicopter's hangar** was charged only while she stood within reach of Hoch Air's lot (the tick returned before it, without a site), silently, and lost after two unpaid DAYS. It's a line on THE BILLS now, like the yacht and her men.
- **A player with three million** heard about the arcade, the movies and the train, like the one with 200: word of mouth went strictly from the cheapest up. From tier 3 on every second tip is the dearest she hasn't had.
- **Nobody talked at** Karatnik's and NU.; the jewels', the helicopter's purchase and the art thief's events were heard by nobody. Now they are (FEATURES › connect › THE BIG THINGS TOO).
- Two Getzels (the computer store; the pictures under the Dent): cousins now, one line. Two Mendys (the bank's; the bunker's) and two Zalmens are left alone: it's Brooklyn.
- Shabbos: Gesheft, Koppel and his men, Mrs. Tischler and the stores rest; the walk is quiet. The new player with 200 coins: Gesheft's "psst" and people calling her somewhere she can afford; she looked, she didn't try to buy anything.

**Not played:** a gala, the yacht at sea, the raid, the island and the bunker from the inside (each was played by the session that built it) · friends · sideways.

## PART 14 (2026-12-24): the rest of the new places, bought in play

A save with 20,000 coins, everything through the ✋ and the talk; one page upright, one sideways. Played from end to end: a small gala (seats left to Mrs. Tischler, speech, auction, the cake, the bill, the paper + Ima next morning) · plot 4, the way down, the list, the drill (leaf blower told) · the helicopter to Manhattan, round the harbor, home, to JFK · the yacht for sale taken out by finger, sideways · the raid and the evidence room (up to the stamp) · Forever-ish (ice, drip, hat).

**Found and fixed**
- **Two things with one name in one object: twelve of them.** JavaScript keeps the last. The vet was called "[object Object]"; a vending machine beside Big Shloimy's sold NaN (his price 3 had become the sentence on his sign); the band's question at the gala was two of the band's lines; the raid's "the desk is empty" was a letter; three clothes counters had no color. `scripts/dupkeys.js`, run by `guard.js` (check 8), finds them in 3 s with the parser inside Node.
- **In the air a pickpocket took 30 coins from her** and somebody brought them back at 300 m. Flying and sailing are activities now (`ctx.addActivity("flight" | "sail")`); a thief on his way gives up when she boards.
- **Lower Lakewood's sign** stood between her and the lens exactly where the Map leads her (a screen full of the letter D), and she could walk through it. Both signs and the trailer are walls (`camWall`).
- **Over Manhattan's harbor, from Lakewood and from JFK** she saw Ima's laundry and the end of the Avenue: lines by where she took off.
- **At the gala** two neighbors told a girl with no house she was their landlady (`BLOCK` / `TENANT`), and the same guest told the salad the same thing four times.
- **The bills:** what she still owes Mrs. Tischler is a line on Mr. Zeitlin's next statement; what Karatnik holds is a ROW on his card with the price and the days left, never a line: whether it comes home is her choice.

**Not played:** a big gala and the car's birthday · the yacht bought (240,000), her own ship from the H · the helicopter bought · Even Longer, the jar, the birthday · the shelf in the evidence room, the lawyer, the decoys · with friends · the raid's evidence was put in by hand, not earned.

## PART 15 (2026-12-24): tonight's jobs, found and bought in play

Played: the piano (Mrs. Perlstein found her on the sidewalk; straps, a bit of towing, four flights, 1,960 coins) · a wreck from the first crack to the couple who love doors (bought 2,050, sold 2,090 with half the jobs done: 565 behind, as meant) · the yacht bought (240,000) and the Flamenbaums' fiftieth on it · the helicopter bought (64,000) and Mr. Bibber flown to Lakewood · a walk through Lakewood.

**Found and fixed**
- **The piano was in Midwood because she closed the game** (perfect tune, full pay, no drive). The trailer counts how far it was towed (`piano.js › rolled`, `FAR` 3,000 m): less, and suddenly in Midwood → it's with Yossel, straps on, and he writes.
- **Leaning on a parked car** was a "crash" every frame: 2 % of the tuning each, all of it in two seconds. Found by the big jobs' own session the same night; theirs stayed (`tow.js › bump`).
- **A robbery took the goal line** while she backed up to the piano: at a big job (within 110 m of where it goes on, or driving with it) and in the parade she is busy (`ctx.engaged()`: `bigjob`, `parade`).
- **The film's scout** stood on the lawn in the second she paid for a wreck, and talked over her: outwork's people are there when she arrives, never out of the air within 18 m.
- The goal line after the fourth strap says "Bring the car"; opening the wires in a wreck shows its 60 coins like every other job.

**Looked at and right:** they know her other things (tales for all of it; the yacht's fuel + paint and the hangar on one bill), Mr. Bibber + Hoch take turns talking, Mrs. Wolf's skirt on the suitcase.

**Not played:** the other three big jobs · the regulars · a wreck kept and rented, taxes on it · the film · the parade (she needs three cars) · the big gala · the raid with evidence she earned · the whole highway with the trailer · friends.

## PART 16 (2026-12-24): the rest of the big jobs, a wreck kept, the film, the parade, the big gala, the raid (ci/connect16)

Played by touch at 844×390 and 390×844, from 225 coins where a player would have that: the teachers (18 min, 10 of 11 home, the hired one caught: 1,190) · the pages + the printer (Q train both ways it goes, press by touch, 2,050) · the
wedding (four errands by car, 24 plates: 1,070) · Mrs. Nachman and Bashie (remembered, insulted, made up) · a wreck bought, kept, rented (69 a day), its tenant's wall, the mailbox · the film · the parade with three cars, once badly, once well · the gold room gala
(162,000, a brawl) · three crooked businesses → eight points of evidence → word, van, letter, knock → the evidence room.
**Moved by hand:** which big job comes next, the played days, the wreck's repairs (part 15 did them), the regulars' jobs, the customers' clock of the crooked businesses, three cars, the gala's coins, the ship + diamond, the raid's days.

**Found and fixed**
- **The teachers' goal line led to a 99¢ store** (`spot: "kh"` is a row of shops, not the station). The Q to Coney, and on foot the Q to Manhattan for the printer.
- **Six chapters "in the wind" were caught in seven seconds:** they all hung around her head. Now along the whole block, over her head in a gust; about a minute, and jumping helps.
- **Four pickpockets in a quarter of an hour at Coney, one in the middle of the principal's story:** she is busy while asked, with a line of teachers behind her, and for four minutes after each step.
- **The first teacher stood between Lulu and the lens.** Two by two, to her sides.
- "9 of 9 · somebody's reading the rest"; "Some of them ate" after 24 plates of 24; the same sentence five times in one walk (`state.js › pick` keeps a memory); the same text twice from a regular.
- **A shirt the color of skin** (`#A1887F`: one passer-by in eleven, plus a few with names). Test `skintops` reads every top in the game.
- **The film, upright: the telephone, the neighbor and the window were outside the picture,** and he heard them anyway.
- **The parade never showed her cars** on a phone. · **The gala's chart** said "Nobody's holding a fork wrong" over two lightnings, beside an empty box.
- **Net worth was homes + cars.** A ship for 240,000 counted for nothing, for her standing in town and for the Bureau: with a ship at the pier and forty coins the raid cost seven.
- **LIFT with the piano on the hook:** the car flew, the trailer stayed on the road. It flies now, and lands on a chord.
- The mailbox read the same tax letter six times over; two shelves' ends cut off upright in the evidence room.

**Looked at and right:** the raid takes the computers and the phone and nothing else; the sign way costs nothing; Perel is at the door of a kept house; the tenants and "She OWNS now" on the street.

**Not played:** the raid's other three ways by eye (lawyer, cookies, walking out: `computerevidence` plays them) · the bad ends of the crooked businesses by eye · a regular's fifth chapter · friends · second tellings (`ed: 1`) of the big jobs.
**Not happy with:** the wait for a Q train on the platform (up to two minutes by the sign, longer than the ride) · leaving a house you fixed, the lens stands in her neck for a moment · two people of a brawl may still talk over each other.

## HAND-OVER (for the next session)
**After part 16:** its "not played" and "not happy with" · **after part 15:** the owner's evening in Lakewood · none of the new people comes to her door (`guests.js`): Mr. Langer with his nine feet would.
**After part 12, best first:** "ask inside" at the clothes shop, the realtor, City Hall · a new save that takes the train to Coney at minute six and sees where that leads · a lien on a house and the hearing, by eye · the Lakewood player's dinner at Ima's (an hour's drive: does anybody mind when she never comes?) ·
visitors in a Lakewood house sideways · the picture of the crash scene at the town's edge (`communityScene`: the lens stood behind a billboard, once).
**The play page's kit** (walker by A*, driver by the street graph, `day(iso)`, a line recorder) went with the container; it took an hour. Its recipe is item 4 below.
**Part 8's own leftovers:** items 9–12 above · visitors in a three-room house by eye (the kitchen is its own room there) · tenants' neighbors, a friend's visit (`together`) and the visitors don't know each other · more `again` reasons: the cop's
calls work already, a shop's customer, a passenger, a won case would be a row each (`GUESTS`) · nothing yet follows from Mrs. Fefferkorn's `warm` except her own words.
**Part 9's own leftovers:** a player with a second business, a Lakewood home, a warrant, a pet, a car loan: not played · the rest of Shabbos (side jobs in the car) · neighbors on the street don't know they were at her housewarming except by the tale ·
friends' visits (`together`) still know none of these people · upright, the first picture of the housewarming cuts people off until the lens has looked round.
**The play page is gone with each container** (it isn't in git; name every feature in `&enable=`, also the ones that aren't a folder: `talk`, `landlady`, `safes`… = every `ctx.enabled("…")` in 3d/js). Rebuild it from item 4 below; worth having: `day("2026-11-17T19:30")` = an init script that shifts `Date` + the same date in `shabbosDate` / `seasonDate`, and a save put in by an init script
(the game saves over localStorage on its way out).
**Rule:** any pose where the lens can stand at her feet gets a check or a picture for what it sees from there (lying down, she was seen toward an open hem).

**Left, best first**
1. A coach ride with a friend: not looked at. The other favors with a trip in them (`nephew`, `sign`, `card`) have no `here` line.
2. Leaving Pizza Shmizza the line stands between her and the lens. Lulu sleeps with her eyes open (the model has no lids). East Midwood Lanes' window shows groceries (newlook).
3. `playershops` orders have no distance on their line, so no arrow. Labels in CAPS on the street that name the thing.
4. A page to play in: `scripts/tests3d/zz_repl.js` (kept out of git by `.git/info/exclude`): code over HTTP; A* over `ctx.unstuck.normal`; a driver over `plan.js › pathNodes` that brakes and
   backs out; the exit by `ctx.town.debug.rampRoute`; `Date` shifted by an init script, then boot again; `testclock.js › TC.idleMs = 1e9` so the game waits while you think. State = `"interior"` before you trust `__interiors.room`.
   Clear localStorage before each boot (an arrest in one try put the next one in court). A room's bubbles are painted on a canvas: hook `interiors/fx.js › Bubbles.say`.

**Left from part 4 (1 = mostly done above)**
1. The rest of the evening, by real walking and driving: the highway, Lakewood, a side job from start to end, the coach, the phone's Messages, night and bed. Four more flaws at least.
2. The new favors played to their end in the game (their data and rules are tested; only the eggs one is played by a test). First `door` and `lab`: the longest ways.
3. Labels in CAPS on the street ("THE IMPOUND LOT", "THE MAILBOX") still name the thing.

*(below: part 3's hand-over; its item 1 is done, item 2 is mostly done)*
**How it works:** connect = `tales.js` what she did · `leads.js` where she's never been · `favors.js` who needs something from there · `standing.js` who
depends on her · `list.js` Ima's list · `talk.js` the engine (`TUNE`, `VOICES`) · `data.js` rows with a consequence. Landlady = `people.js` / `posts.js` /
`rival.js` the words, `rules.js` the numbers, `jobs.js` the hands-on, `index.js` the engine. Nothing pays coins.
Tests: `talkrules`, `landladyrules` (node, seconds), `landlady` (30 s), `talk` (~1 min), then `connected,react,day,homes,realestate*`.
**A page to play in:** a local `scripts/tests3d/zz_repl.js` that takes code over HTTP beats ten test runs. `&enable=all` is NOT everything: careers,
purpose… read their own name in the list, so name every feature folder. `ctx.talk.debug.K.log` holds 60 lines, then its length stops growing.

**Left, best first**
1. Things' ✋ labels ("The notice board", "The bed") name the thing, not what happens. People are done. ~70 of them; words.md rule 5.
2. The second favor of each person, and favors for what `connect-map.mjs --dead` still shows: sem, hotel's night, the Lab, the subway's legends.
3. After Mrs. Luxenbaum has made peace a rich save has tenants' stories only: a second rival who learns from the first, or her nephew.
4. The Shmooze's front page doesn't know the tales. Friends: connect's talk, the favors and the landlady are off in a party.

**Traps met:** hiding the pause menu's "Classic 2D friends" breaks joining a friend's room mid-run · never chain commit / push after a merge with
`;` · a bubble anchor already at head height needs `userData.atHead` · a dialogue choice types itself out first: a test's first click only finishes the
typing · a room's key light is `rt.set.keyLevel`, set again every frame · a count written "· 5" on a button is drawn as a price.

## 3. Decided
- No pop-up, no menu, no new phone row: a line is said by somebody standing there. A place somebody mentions goes on the Map.
- A tale is only about what somebody could have SEEN: an unseen crime is never brought up.

## 4. The map (before; islands first)
| feature | noticed by | notices | people told | unheard events |
|---|---|---|---|---|
| install | 0 | 0 | 0 | 0 |
| nozoom | 0 | 0 | 0 | 0 |
| highwaylook | 0 | 2 | 0 | 0 |
| lulu | 0 | 2 | 0 | 0 |
| props | 0 | 2 | 0 | 0 |
| looktest | 0 | 3 | 0 | 0 |
| whatsnew | 0 | 3 | 0 | 0 |
| artblock | 0 | 4 | 0 | 0 |
| bugreport | 0 | 10 | 0 | 0 |
| qtrain | 0 | 11 | 0 | 0 |
| goodfor | 0 | 13 | 0 | 0 |
| fresh | 1 | 2 | 0 | 0 |
| dualsense | 1 | 7 | 0 | 0 |
| trade | 1 | 10 | 0 | 5 |
| secretary | 1 | 21 | 3 | 6 |
| horizon | 2 | 0 | 0 | 0 |
| cardoors | 2 | 1 | 0 | 0 |
| netping | 2 | 1 | 0 | 0 |
| alive | 2 | 6 | 0 | 0 |
| apps | 2 | 24 | 0 | 4 |
| roll | 3 | 4 | 0 | 2 |
| ipo | 3 | 8 | 3 | 6 |
| subway | 3 | 18 | 5 | 16 |
| highlife | 3 | 23 | 0 | 16 |
| calm | 4 | 8 | 0 | 0 |
| fuel | 4 | 13 | 0 | 5 |
| comedy | 6 | 5 | 0 | 4 |
| shul | 6 | 10 | 0 | 1 |
| jerusalem | 6 | 12 | 0 | 12 |
| telaviv | 6 | 13 | 0 | 4 |
| yeshiva | 6 | 14 | 0 | 2 |
| fedprison | 6 | 16 | 0 | 0 |
| coneypark | 7 | 9 | 0 | 1 |
| campus | 7 | 10 | 1 | 15 |
| cinema | 7 | 10 | 0 | 7 |
| market | 7 | 10 | 0 | 9 |
| sem | 7 | 10 | 4 | 15 |
| coach | 7 | 12 | 4 | 6 |
| scandal | 7 | 18 | 4 | 6 |
| works | 8 | 5 | 0 | 6 |
| lottery | 8 | 6 | 0 | 2 |
| stocks | 8 | 7 | 0 | 3 |
| farm | 8 | 8 | 0 | 13 |
| soldiers | 8 | 8 | 0 | 3 |
| carcare | 8 | 14 | 0 | 5 |
| tamper | 8 | 15 | 0 | 1 |
| secrets | 8 | 18 | 0 | 9 |
| dina | 9 | 4 | 0 | 2 |
| native | 9 | 5 | 0 | 2 |
| family | 9 | 7 | 0 | 1 |
| route | 9 | 7 | 0 | 15 |
| casino | 9 | 9 | 0 | 9 |
| impound | 9 | 9 | 0 | 2 |
| coney | 9 | 10 | 0 | 10 |
| parking | 9 | 10 | 1 | 2 |
| ilhotel | 9 | 11 | 13 | 10 |
| unstuck | 9 | 11 | 0 | 1 |
| lanes | 9 | 13 | 0 | 6 |
| arcade | 9 | 15 | 0 | 6 |
| robbery | 9 | 17 | 2 | 7 |
| play | 10 | 6 | 0 | 0 |
| ruckus | 10 | 15 | 5 | 1 |
| crime | 10 | 17 | 0 | 1 |
| phonestore | 10 | 19 | 1 | 9 |
| accounts | 11 | 2 | 0 | 1 |
| friends | 11 | 8 | 0 | 12 |
| onegame | 11 | 11 | 0 | 2 |
| broadway | 11 | 12 | 0 | 12 |
| shabbos | 11 | 12 | 0 | 5 |
| dmv | 11 | 18 | 2 | 4 |
| moves | 12 | 9 | 0 | 6 |
| wallst | 12 | 11 | 0 | 5 |
| hotel | 12 | 16 | 0 | 28 |
| animals | 12 | 23 | 8 | 11 |
| purpose | 12 | 24 | 2 | 13 |
| feel | 13 | 6 | 0 | 3 |
| roadevents | 13 | 10 | 0 | 8 |
| garage | 13 | 12 | 0 | 3 |
| pets | 13 | 13 | 1 | 14 |
| memory | 14 | 9 | 0 | 2 |
| together | 14 | 11 | 0 | 6 |
| connect | 14 | 18 | 0 | 2 |
| manhattan | 15 | 7 | 0 | 4 |
| partners | 15 | 9 | 0 | 5 |
| underworld | 15 | 23 | 0 | 1 |
| day | 15 | 90 | 0 | 4 |
| clothes | 16 | 12 | 0 | 6 |
| decor | 16 | 13 | 0 | 2 |
| shops | 16 | 20 | 4 | 7 |
| exits | 17 | 9 | 0 | 10 |
| cameos | 17 | 11 | 0 | 6 |
| places | 17 | 12 | 0 | 4 |
| playershops | 17 | 19 | 2 | 11 |
| useit | 18 | 9 | 0 | 28 |
| cameras | 19 | 15 | 0 | 1 |
| bank | 19 | 19 | 6 | 11 |
| power | 19 | 22 | 5 | 6 |
| earn | 19 | 93 | 1 | 3 |
| usables | 20 | 3 | 0 | 1 |
| repairs | 20 | 6 | 0 | 4 |
| timessq | 20 | 20 | 0 | 11 |
| world | 22 | 16 | 0 | 3 |
| homes | 22 | 22 | 0 | 32 |
| cityhall | 22 | 23 | 1 | 9 |
| meta | 22 | 91 | 0 | 8 |
| cars | 23 | 12 | 0 | 2 |
| storefronts | 23 | 12 | 2 | 4 |
| dealers | 23 | 19 | 0 | 6 |
| houseitems | 23 | 25 | 1 | 1 |
| realestate | 23 | 28 | 0 | 11 |
| perks | 24 | 17 | 0 | 1 |
| heist | 24 | 19 | 0 | 8 |
| bigidea | 24 | 20 | 0 | 21 |
| hustle | 24 | 99 | 0 | 4 |
| streets | 26 | 13 | 0 | 6 |
| life | 28 | 17 | 0 | 6 |
| buzz | 29 | 18 | 0 | 1 |
| rides | 30 | 11 | 0 | 14 |
| community | 30 | 13 | 0 | 6 |
| banter | 31 | 91 | 0 | 0 |
| openworld | 32 | 13 | 0 | 5 |
| react | 33 | 15 | 3 | 4 |
| interiors | 35 | 15 | 0 | 0 |
| atmos | 39 | 8 | 0 | 0 |
| seasons | 39 | 8 | 0 | 3 |
| abroad | 40 | 17 | 15 | 10 |
| pins | 46 | 9 | 0 | 1 |
| adspend | 52 | 14 | 1 | 8 |
| multiplayer | 57 | 24 | 0 | 10 |
| airport | 59 | 16 | 20 | 21 |
| corporate | 62 | 11 | 1 | 12 |
| phone | 69 | 17 | 0 | 0 |
| finance | 77 | 13 | 1 | 14 |
| law | 87 | 25 | 0 | 13 |
| careers | 88 | 96 | 7 | 16 |
| town | 100 | 20 | 0 | 9 |
| party | 102 | 26 | 0 | 9 |
| foot | 111 | 26 | 0 | 9 |
| journey | 115 | 10 | 0 | 4 |
