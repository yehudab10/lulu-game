# ci/bugs-town: bug hunt 3 of 7, the home towns on foot (2026-12-25 21:00 → 2026-12-26 21:00 UTC)

Fixes only. How I play: a page I drive by hand with a finger at 390x844 / 844x390, and random players who walk through town, press every ✋
and interrupt themselves (phone, pause, arrest, reload, out of town). Plus checks over the whole source: undefined names, imports, `ctx.x.y`
that doesn't exist in the running game, events nobody sends.

## Fixed
1. **The bunker hides her from the cops** (it was meant to and never did: `ctx.law.stars` doesn't exist). With a cop right behind her it doesn't, like at home. Test `bunker`.
2. **The people who vanished go home at night**: at home their carts stood manned at three in the morning (`ctx.atmos.hour` doesn't exist). Test `gone`.
3. **Lulu moves again in street scenes**: she stood still while she frightens, claps, eats, takes, gives, sings (`ctx.foot.lulu` didn't exist; vanish, missing, gone, animals, ilbeach, iltrouble). A bug report now says where she stands on foot, too. Test `foot`.
4. **Stars after a BONK** (a robbery that ends under a kugel pan: `ctx.foot.stars` didn't exist). Test `foot`.
5. **The hotwire slider let nobody go**: ✋ at somebody's car and the only ways out were taking it or setting off its alarm. The stick (let go, pushed again) or back walks her off; a slip already made still counts when she comes back. Test `foot`.
6. **Every front door in town went dead**: knocked, and gone before anybody came (the title from the phone, any end of her walk): no door opened its menu again until the page was reloaded. The wait after a knock never heard that the scene was over (`homes/index.js › doorstep.abort`). Test `homes`.
7. **Arrested while she looks frightening** (vanish): the bar stayed on the screen and nobody in that story spoke to her again. Test `vanish`.
8. **Stare back** (Lakewood) cut off by the title: never offered again. Test `yeshiva2`.
9. **Shloime + Toby's secret** cut off while Raizy walks up: the wait went on for ever (and threw an error twenty times a second), the couple never spoke to her again. Test `family`.
10. **The porch pirate lay on the sidewalk for good** once she took the box (or the Shomrim, or another player, had him: he stood there frozen). He gets up and goes. Test `crime2`.
11. **"Lulu's eyes" in a borrowed van, truck, bus or ambulance was a black wall**: the lens sat inside the bodywork. Now it sits in front of it; low cars and her own are as they were. Test `foot`.
12. **Out of Tunkel's basement, the pet show and Avigail's wedding she stood on a country road, miles from Midwood**, her car left behind. The town keeps a list of scenes it can host; the two stairs between rooms and the wedding weren't on it, and the bank's own list threw the town out a second time. Now a room reached on foot in a town is always in that town. Tests `kugel`, `animalsshow`, `family`.
13. **At the bank nobody could see the teller**: her window was a solid board, and every chat with her was filmed down a brass rail that filled half the phone. It's glass now. Behind it: in six rooms (bank, police, hospital, courthouse, school, bar) the walls and counters are drawn in one piece and the originals hidden, and the talk camera skipped everything hidden. Test `bank`.
14. **Buying at the bakery, the pizza shop and the market's counters** threw the lens 11 m back: the counter was a stamp under a blank wall. It stays with her. Tests `shops3`, `market`.
15. **One robbery cut off (the title in the middle of the till) and no robbery anywhere started again** until the page was reloaded: `RB.job` was only cleared after a wait that never ends once the room is gone. All five jobs inside rooms. Test `robbery`.
16. **Games in rooms went on listening after she was taken out of them**: Tunkel's plates, Dr. Lulu's chair, three of the villain jobs, both safes, the boss's hands, the late-notice counter, two in the wreck. Taps scrubbed an invisible plate, number keys turned an invisible safe. New `rt.onGone(fn)` in the rooms engine. Test `kugel`.
17. **Mottel's cases of stock said "0 each"**; they cost 34. Test `route`. (Looked at every line of text in the game that is handed a value it doesn't use: the only one.)
18. **The bank, the realtor (and her viewings), Uncle Refael's lots, Bling Bay and the clothes shop were open on Shabbos and Yom Tov** (decided by the coordinator: shut, like the rest). They ask the same hours as the pizza shop; the map's row says shut for all the stores. Whoever is inside finishes, round the back at night is as it was, the bank takes a payment that falls due by itself, 📱 and the ATM work. New test `shabbosshut`.
    …and, by a walk past every door of both towns on Shabbos: East Midwood Lanes, the Midwood Shmooze, Shpilkis Appetizing, the Kvell Method (Lakewood). Left open: the hospital, the precinct, the court, City Hall, the DMV's door, the shul, the college (not stores).
19. **A place on the map whose line changes** (Tunkel's: "half yours") said for ever what it said first.
20. **Somebody telling her a story went on with it on the title screen, and into the next run** (the phone in the middle of a chat, "Title screen"): Mendy, and every story that doesn't look at the answer. Nobody talks on the title now. Test `sweeplogic2`.
21. **Arrested in the middle of a chat, the chat ran on through the arrest** and the officer's own lines were lost. Whoever is cut off is finished; the one who cut in keeps the floor. Test `sweeplogic2`.
22. **The line about what's in her hand was cut off on a phone** when her bag had more in it ("Pan on your head — it's pou"), and the bag's pictures sat on each other. Test `houseitems`.
23. **After the title screen in the middle of a bank job, no bank job ever started again** until the page was reloaded: "Do it now, as I am" did nothing, in any bank. The job she dreamed is put away now. Test `bankplay3`.
24. **Three texts on each other / cut off on a phone**: "A cop's after you — RUN!" across the COP CHASING panel when the camera was close; the ❚❚ of a long arrest on "TAKING LULU TO THE STATION"; a long room name ("Beis Medrash Gadol Ha…") takes two lines when it must. Test `sweeplogic2` (the name by eye).
25. **The carrot stayed in her hand** in a tenant's house when Moish got the goat out after all (or the goat stays). Test `landlady`.
26. **Wrong words**: "the Kleins lives here" (sign inside, ✋ at the door, 🏠 in the phone), "A handy things (4 licenses left)" at the landlord's. Test `landlady`.
27. **The baking panel lay on the title screen**, and on the next run, for half a minute after leaving in the middle of baking in her own shop. Test `playershops`.
28. **The Fixer's jobs showed their picture twice** in the line at the top ("📦 📦 Deliver it").
29. **Out of her own house, Lulu's back filled the whole phone**: she stood so close to the door that the camera had 1.2 m. She comes out a step down the path, as out of everybody else's house. Test `realestatehome`.
30. **Held sideways, what Lulu says lay on the words of the BLEND IN panel** (and of any panel in the middle). Test `community`.
31. **At a shop's counter held sideways, Done (and Buy) were under the edge of the screen** when the thing picked had a long line (Thursday-night cholent). They stay at the bottom of the card. Test `market`.
32. **Photo mode opened inside a tree** (on the very street where ▶ PLAY starts: a green screen, no Lulu): the leaves before the lens thin out there too now. Test `pets`.
33. **Her pet vanished the moment she took out the camera.** It stays where it stands, rope and all. Test `pets`.
34. **In the car on an upright phone a rich wallet ran under the 🎵** (six digits and four things working on her). It goes to its own line. Test `hudfit`.
35. **Wall clocks in the wrong place**: on the sem's whiteboard over the lesson, on the realtor's listings, on the hostel's map; and two clocks with two times in the Kollege and the pet store. Test `alive`.
36. **Wanted, on a phone held sideways, the 🚨 lay in the middle of a room's name** ("Chutzpah Cap●al") where the plaque had stepped under the room's own sign. Test `roomsign`.
37. **The hostel's snorer lay half off the top bunk, in the air.** By eye.
38. The sem and its dorm had a pizza slice on their sign: a hat and a bed.
39. **Dancing on the corner in Times Square, on a phone: ROLL and JUMP stayed under the three steps, and STOP lay under the track.** Test `broadwaystreet`.
40. **Popping dents on a phone: the panel lay across the stick, ROLL and JUMP** and said "Press ✋" where there is none. They step aside, it says Tap, and a tap anywhere counts. Test `carcare`.
41. **In every one-tap game on the street (a chant, a clap) the ✋ went on saying the last thing it had said, DRIVE for instance.** TAP. Test `sweeplogic2`.
42. **Lulu walked through the walls of her family's house** (and through the hedge round the garden) from the moment she had been away once: home from another town, "home" from the phone, a new day. The town is built anew then, and the house's walls were only ever added to the first one. All six towns compared, first visit against second: only this house had it. Test `hometown`.
43. **Avenue J, at the sheitel shop's corner: one brown wall and no Lulu.** The camera's line slipped past the building's corner (found by hunter 5). By eye, with the camera's tests.
44. **A controller on an upright phone: its chip lay on the title's logo** once the coins had six digits. By eye, 390, 360 and 320 px wide.
45. **Going public: stuck for good at Window 3.** The app shut (or the police) between paying for Form G-1 and choosing an auditor: Gittel said "the audit first" for ever, and no auditor came. The same if she gave up the shop she had filed for. And a lawyer or auditor who was paid just before she was called away charged again. Each step now goes on where it was. Test `ipo`.
46. **Paid, and called away in the middle of the answer: the coins were gone and nothing was hers.** Looked for in every feature; put right where it is real money: the dean's gift (up to 12,000) and his second building (5,000), the evening at Tushla's lot (2,500; also lost by any reload that evening, now her name stays on the list until the drive), the two agents (paid, and the file stayed open), the votes on the boardwalk, the landlady's answers, the spoons; and the errand in Saadia's chair, where it was her PAY that got lost. Left: things of 60 coins and less. Tests `richcrimecousin`, `roadstereve`; the others by reading, their own tests run.
47. **Coins without end at the house called Seconds.** Her own evening upstairs pays (up to 1,800), then Mr. Swain says two lines, and only then was the evening over. The app shut on those lines: he let her back in, and paid again, as often as she liked; and a knock at the door could be shut away the same way. How it ends is settled once now, the takings too. Test `hungryup` (without the fix 1,800 for 900). Searched for in every feature with a script, the hits read: nowhere else.
48. **The auction of what the late Lulu left: called away in the middle, the sold things were gone and her half of the money too.** Her part was only counted at the last hammer. It is remembered lot by lot now, and comes after her. Test `latelulu` (without the fix 0 for 540).
49. **The sem's graduation, a gift handed over, the shelf of imported things: taken out of the room in the middle (the police, the title), and it was shut until the game was started again;** and the graduation hoodie never came. Test `purpose3` (four checks red without the fix).
50. **A whole career nobody could walk to: Mrs. Adler in the Kollege's Learning Lab** (the shifts, the big exam, the job). The way to her gate was 42 cm wide between the last bench and the fence, and Lulu needs 64. The last row stands 30 cm further forward. Test `careerskollege`.
51. **The DMV: the photo camera stood in the only opening to the test desks and the eye chart.** It takes up what it is now, not half a metre. Test `dmv`.
52. **The Exchange: at the foot of the gallery's stairs nothing happened;** ✋ was offered only from behind the side wall, and somebody up on the gallery was in her way down on the floor. Test `wallst`.
53. **Coins that came a line too late:** the regulars' present at the end of their story, the expert's fee on Mr. Grubman's floor, the stranger's gas money at JFK, the wall she let them take out for the film. Called away on that line, she got nothing and it couldn't be asked for again. The search is a test now: `paidfirst` (`node scripts/paidfirst.js` names file and line; 54 places read and written down in `scripts/lib/paidfirst.json`), the rule stands in ARCHITECTURE beside the wallet.
54. **📱 Going public: tapping "Sell 50 of yours" twice quickly sold a hundred;** the button now goes grey on the first tap (so does "Collect").
55. **📸 Photo mode, standing on something high (steps, a terrace, a deck): two fingers up brought the lens down to her feet,** a little under the hem of her skirt. It stops at the hem everywhere now, like the camera she walks with. Test `play`.
56. **🛍️ Where to shop on a phone held sideways:** the pinned Done button was narrower than the list, half words stuck out left and right of it. It is as wide as the list. Looked at, three pictures.
57. **📸 She takes out the camera and what she wanted a picture of is gone:** the runaway goats with their kugel wagon, stray cats, pigeons, her bodyguards, the parking spot and the searchers of `missing`, Mr. Swain. Two dozen features ask "is she on foot?" on every frame, heard "she's in photo mode" and cleared up. While the camera is out they run as behind the pause menu now (`app.js › worldHooks`). Compared at 157 places in both towns, before: things gone at most of them; after: only somebody who walks in at a door. Tests `bigshot`, `missing`.
58. **In every room: walking towards the lens until the wall stopped it left nothing but her hair in the picture,** for as long as she stood there (at 7 of 8 places in the bar). Standing still there the lens goes round her to where there is room (`interiors/engine.js › ROOMY.pin`; not while she steers, not at the door). Test `roomcam`.
59. **Court in Midwood: Abba's stomach stood through the front of the lectern** every time he spoke; he stands a step further back. Looked at, upright phone.
60. **📱 The Community service page ended in "[object Object]"** for everybody who has hours to do. Test `richcrime`.
61. **Sal Mazel, haggling:** "On the table: 12,000 · his patience: 👤👤👤 💰": the coin stood behind his patience, the faces were little busts, and out of patience it read "his patience: 💰". Price, coin, faces; with none left it says one more word and he's done. Looked at.
62. **"⭐ Your first hitchhiker +50"** for anybody at all in her passenger seat: a cab fare, the car salesman on a test drive. Only for a hitchhiker now, still once (whoever had it keeps it). Test `earn`.
63. **The secret of Shloime and Toby could hardly begin:** beside them outside the pizza shop she was offered the meter, a bumper or somebody's car (their own ✋ at 3 places of 81), and they sat on air at the kerb between the bumpers: the "little table" was never built. They come first now, and sit by the shop's wall at a table with one slice; the same ✋ at the makolet. Test `family` (it had only asked whether a ✋ exists).
64. **Nobody could ever open a glovebox:** "Check the glovebox" and "Kick the bumper" stood at the same end of every parked car, and the kick won each time (0 of 30). Right behind the car it is the glovebox now, beside it the kick, at the front the hotwire. Test `robbery3` (it had run without the other one).
65. **The junction boxes, cameras and bumpers took the ✋ from up to three metres off:** standing at the lawyer Gimpel, the stairs to the Q, a goat's rope or a shop door she was offered "flip the big switch" / "kick the bumper". They come first only right at them. Every ✋ in both towns looked at from 16 places: whatever still loses is meant to. Test `tamper`.
    The test `airport-stage3` was red on main: it started taxi rides inside a town, which no player can any more (side jobs begin on the road). The test drives in now.
    49 to 52 come from two searches through everything: places that wait for something that never comes, and a walk (flood fill, `scripts/lib/reach.js`) from the door to every ✋ of 93 rooms and 125 houses (17 rooms need a real way in and weren't walked). The rest of those rooms: every ✋ can be walked to. A third search played every ✋ of the same rooms, went out the moment coins came, back in, and once more after a reload: nothing paid twice; no "undefined", no {name} left open in any text or sign.
    On Shabbos the court and the Kollege's counter are open (City Hall and the DMV: see 81).
66. **A shop's awning, a pine of the bunker lot, a tree at the Kumquat park or at a building of hers could stand between the lens and her and hide her completely** (looking along Main Street there was only awning). They are cut away now like every other tree. Tests `sweepcamera`, `bunker`, `campus`.
67. **Reporting the three-cup man worked once:** she calls 911, is gone before the cop gets there (the title, a drive home, the other town), and for the rest of the day "Report him" did nothing and no cop made him fold any more. He starts afresh now each time she comes to town. Test `crime2`.
68. **"Where is everybody?": the sandwich nobody picked up could not be looked at.** It is one of the clues, but Mr. Swain stands a step from it and took the ✋ wherever she stood (0 of 48 places, 20 now). Right at it, it's the sandwich. Test `missing`.
69. **The lookalike took her 90 coins twice:** hired to be the man, and the police or the title in the middle: her coins were gone and he wanted them again. He remembers being paid now. The same for the 90 he gets to stay. And a neighbor went on asking for his ladder over her handcuffs. Test `missinglook2`.
70. **"🌶️ No pepper spray!" in red when she put her fists up or hit:** if the other one walked off, or her fists came down, just as the finger touched the button, the tap went to the pepper spray (with some in her pocket it sprayed). That tap is the fists' now. Test `ruckustouch`. (The test `ruckus` was red on main since the traffic of Midwood was put right: a patrol car now passes just as she hits somebody, and she is arrested in the middle of the test, as she should be. The test keeps the police away now, as the crime tests do.)
71. **One brown screen for as long as somebody talked:** in any room, using something with her back to a wall (the chair in the tea shop on Kings Highway), the camera turned to have the thing before her, into the wall and her own head, and stayed there till the last tap. It goes round to where there's room now. Test `roomcam`.
72. **📸 in a shop or at home: turn the picture round and there was only the back of a wall** (3 of 12 pictures in six rooms). The lens stops at the walls now, as it does while she walks about in there. Test `roomcam`.
73. **A photo taken in the bank was called "the open road"** (on the postcard, the polaroid and in the album). A room says its own name now. Test `roomcam`.
74. **The boss who falls asleep at his desk was hidden behind her hair** from two of the six sides she can press ✋ from: the picture is a fixed one and she stood in it wherever she was. She steps beside the desk. Tests `bossnap…`.
75. **On the coast she drove out on the sea, and walked on it** (some 20 to 40 m: the water begins 26 to 39 m from the road, the car's limit was 70 m, hers 52). Both stop at the water's edge. And two places by the road stood in it with their backs, up to 8 m: the weigh station and the lot with the fancy cars; they have dry ground now. (`journey/env.js › seaAt`, `core/driving.js`, `foot/bounds.js`; test `drywater`. Told hunter 2.)
76. **Round the end of the Lookout's fence the car drove on over the lake and through the hills**, on foot the same. Both keep to the shore and the foot of the hills. (`world/places.js › lookoutEdge`, asked by `core/driving.js` and `foot/bounds.js`; test `world`.)
77. **Uncle Refael's car lot lies open to the street, but an invisible wall behind the price boards kept her off it**, in Lakewood and in Midwood; and the cars on it were air. The camera, the watchdog and the ✋ all took her for standing there, and the test put her there instead of walking. She walks in between the cars now, and a car stops her at its bumper, unless it's out on a test drive. (`town/build.js`, `town/kit.js › hideTagged`; test `shops`.) The same mistake looked for in every town, by a walk over all open ground from where she arrives: every place with a name can be walked to.
78. **Coney: two things she walked into.** The hot-dog stand was open at both sides (she stood in the grill), and either side of its station the coaster's track, at the height of her chest, went through her with the train on it. Both are solid. Found by a look from above at everything between 0.5 and 1.7 m high that has no obstacle under it, in Midwood, Lakewood, Coney and at the Dead Sea; everything else it named was leaves, traffic or a bumper's edge. (`coney/stand.js`, `coneypark/coaster.js`; test `coney`.)
79. **She walked out of Jerusalem, Tel Aviv and Manhattan past the end of a street and on without end**, over the empty plain behind the town; at the corner of Strauss and HaNevi'im right through the houses that are only drawn there. The limit on foot counted metres to the side of a street, never past its end. Now 50 to 62 m past the last street is the end; the Old City, the beach and Dead Battery Park are open as before, and that corner's terrace is solid. (`town/index.js › edgeAt`, `foot/bounds.js › limit`, a line of data per town, `jerusalem/look.js`; tests `jerusalem`, `telaviv`.)
80. **Jerusalem: she waded to her waist through the stone terraces either side of the way inside Jaffa Gate, and stood among the oranges in the market's last stall.** Both are solid; the way to the Kotel is as wide as the lane after it. (`jerusalem/oldcity.js`, `jerusalem/shuk.js`; test `jerusalem`.)
81. **City Hall's windows and the DMV's window 1 and test desk took coins and started things on Shabbos and Yom Tov.** One dry line now, nothing is paid, nothing begins; the buildings stay open to walk about in, and taxes can be paid from the 📱. Not looked at: the Kollege's own counter (its shifts rest already), the court, the expediter in City Hall's lobby. (`cityhall/lobby.js`, `dmv/office.js`; test `shabbosshut`.)
82. **Beside a house front, looking along it, a wall stood between the lens and Lulu.** The camera knew only a block's outline, two metres behind the fronts; now it knows each building's own walls, and stops only where one truly hides her. Measured with the same looks close to the fronts in Midwood (11,232): 36 with a wall between before, 9 after, and those are thin posts and an awning's edge, not walls; the lens is pulled in as often as before (43.6%), a call costs the same. My old figure of 2 in 100 was too high: it counted spots nobody can stand on, fences and car roofs. In the other five towns such looks were rare before too (Lakewood 3 of 8,016). (`town/walls.js`, `foot/jump.js › camClip`, on foot only; test `townstanding`.)
83. **She walked through what stands on the sidewalks**: benches, poles, bins, crossing buttons, junction boxes, menu boards, the tram stop, the café's parasol, the bunker's scopes, the ticket booth in Times Square, the coaster's posts. Swept with a cut at knee height through everything in six towns; it stops her now, and only her: cars, crowd and camera ask another list. (`town/walls.js › Posts`, `town/standing.js`; test `townstanding`.)
84. **Manhattan: a house stood right across Broke Street**, another reached over Gelt Street, and cars and Lulu went through them. Three rows of towers were on the wrong side of their streets, inside blocks that are full already. They stand east of Water St and north of Canal St now. (`towns/manhattan.js`; test `manhattanground`.)
85. **Lakewood's half-court covered the whole sidewalk of County Line Rd.** It stands 3.6 m further in; three trees made room. (`useit/play.js`, `towns/lakewood.js › noTrees`; test `useitplay`.)
    The hem rule, looked at with a probe on every picture the game draws (also the small ones): 39 stories played with the security cameras, the bunker's ladder and periscope, friends, stages, helicopter, photo mode, rooms: no lens under a hem looking up. The probe was tried first with a lens put there on purpose.
    Tests put right: `nudnikcaught` (it stopped waiting just before the desk), `roll` (the pickpocket ran past her own parked car, where the same button rightly vaults), `houseswalk` (Zeidy was sitting in both armchairs). `animalslocals`, `soundsync`, `roomuse`: green alone.

(Slice 3 = 15 to 21, handed over 26 Dec 00:47 UTC.)

Until 25 Dec 22:15 my pages ran without the features that name themselves in a test (farm, animals, market, phonestore, soldiers, react, secretary, Manhattan and more). What was only played before that is played again.

(Slice 1 = 1 to 9, handed over 21:50 UTC at 3c0687712. Slice 2 = 10 to 14, handed over 22:45 UTC.)

## Told the session it belongs to
- 4: the cinema counter, "Something else…" crashes (`B is not defined`, cinema/room.js:52), played.
- 2: the vending route at the precinct while wanted (`ctx.law.wanted()` is a number), read.
- 5: ilstreet/war.js `react.deed`, iltrouble/street.js `town.here`, ilstreet/life.js `foot.quiet`, read.

## Seen, not fixed
- `ruckus` was now and then red ("she winds up again"): the test lost a race with the bubbe, who walks off as the winner after her one hit. Test fixed, the game was right.

## Every feature: played, when, what was found

Empty = not played yet. A feature that was only read, or only ran inside a random player's walk, is empty too.

| feature | played | found |
|---|---|---|
| abroad | 26 Dec: its rooms only (the bridge, the cabin, Ben Gurion): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| accounts |  |  |
| adspend |  |  |
| airport | 26 Dec: its rooms only (JFK's hall): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | the stranger's gas money: 53 |
| alive | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| animals | 25 Dec: through the store to the pet show and out | the town was gone when she came out |
| apps |  |  |
| appschool | 26 Dec: its rooms only (the greenhouse): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| arcade | 25 Dec: every ✋ inside, three times with other answers | nothing wrong |
| arrivals |  |  |
| artblock | 26 Dec: a random player on the block with `?artblock=1`, afternoon to night | nothing wrong |
| atmos |  |  |
| bank | 25 Dec: every ✋ inside, three times with other answers; the teller by hand | a board for a window, a brass rail over the picture |
| banter | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| bigidea | 25 Dec: the sheet at City Hall, the title under it | nothing wrong |
| bigjobs | 26 Dec: its rooms only (the printer, the wedding, the stairs): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| bigshot |  |  |
| bossnap |  |  |
| broadway | 26 Dec: its rooms only (the Schmaltz): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| bugreport |  |  |
| bunker | 25 Dec: every ✋ inside, three times with other answers | slice 1: the cops |
| buzz |  |  |
| calm |  |  |
| cameos |  |  |
| cameras |  |  |
| campus | 26 Dec: its rooms only (five of them): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| carcare |  |  |
| cardoors |  |  |
| careers | 26 Dec: its rooms only (the Kollege): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | the lab at the Kollege couldn't be reached: 50 |
| cars | 25 Dec: every borrowed body and every car she can buy, through her eyes | black wall in closed cars |
| casino | 26 Dec: every ✋ with three answers, left and back in, reload | nothing wrong |
| chopper |  |  |
| cinema | 26 Dec: its rooms only (the Dent): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| cityhall | 25 Dec: every ✋ inside, three times with other answers | nothing wrong |
| clothes | 25 Dec: every ✋ inside, three times with other answers; both racks looked at | nothing wrong |
| coach |  |  |
| comedy |  |  |
| community | 26 Dec: every call to Hatzalah, Chaverim, Shomrim and 911 on foot; the BLEND IN line with a random player | 30 |
| computer |  |  |
| coney | 26 Dec: every place walked to, everything seen from above that isn't solid | 78 |
| coneypark | 26 Dec: walked round, from above | 78 |
| connect |  |  |
| corporate | 26 Dec: its rooms only (the office): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| crime | 25 + 26 Dec, 390x844: the porch pirate by hand; the cups table, the watches and the shopping cart by finger, the cart both ways and into the wall, twelve rides in a row | porch pirate stays down, 67 |
| deadsea | 26 Dec: from above, every place walked to | nothing wrong |
| dealers | 26 Dec, 390x844: the lot, a car's card, haggling with Sal, a test drive with the camera, the phone and a reload in the middle | 61, 62 |
| decor | 26 Dec, 390x844, her own home with a rich save: every ✋, couch bought by finger, walls, bed, the stash | nothing wrong (29 at the door) |
| dina | 26 Dec: a random finger through the bus, the race home, her room, stickers, nap, 390x844 and 844x390 | nothing wrong |
| dinner | 26 Dec: its rooms only (Whatever There Is): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| dmv | 26 Dec: every ✋ walked to; Shabbos | 51 |
| drlulu | 25 Dec: test and the locked door on Shabbos | chair went on listening |
| dualsense |  |  |
| earn |  |  |
| estate | 26 Dec: the list of everything she owns with a rich save; its counter in the late story in slice 3 | nothing wrong |
| evil | 26 Dec: its rooms only (its room): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| exits | 26 Dec: with the road players only | nothing wrong |
| family | 26 Dec, 390x844: all six of Shloime + Toby's scenes, played to the end, four of them cut off at the title too | 63 |
| farm | 25 Dec: Yankel's menu, bought a chick and a goat, petting | nothing wrong |
| fedprison | 26 Dec: its rooms only (the block): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| feds | 26 Dec: read the talk with the two agents | 46 |
| feel |  |  |
| finance | 26 Dec: its rooms only (the bank and the desks on Gelt Street): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| foot | 25 Dec: by hand with a finger (hotwire, doors, cut off mid-scene), random players in both towns by day and night | hotwire, gestures, stars, eyes (list above) |
| fresh |  |  |
| friends |  |  |
| fuel |  |  |
| gala | 26 Dec: its rooms only (the hall and the party in the garage): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| gallery | 26 Dec: its rooms only (Mr. Nu's): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| garage |  |  |
| gone | 26 Dec: Herschel sent to Tel Aviv, kept over a reload | slice 1: carts at night |
| goodfor | 25 Dec with the rooms: check-up, watch sheet, permit, safe box, coffee, nap | nothing wrong |
| guys |  |  |
| hands | 26 Dec, 390x844: hands on the van in the pothole, then the title, an arrest, the phone, home | nothing wrong |
| heist | 26 Dec, 390x844 by finger: dial, pull, three bags, out the front with them, into a shop with them, the title halfway and on the street | 23: no job ever again |
| highlife | 26 Dec: its rooms only (the penthouse and the three flats): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| highwaylook |  |  |
| homes | 25 Dec: by hand (knock, lock, title in the wait), random players, walked out of a house in the middle of 48 things; 26 Dec: 80 houses of both towns, 532 places in them, the picture looked at | 1 (front doors) |
| horizon |  |  |
| hotel | 26 Dec: its rooms only (the lobby and the lounge): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| houseitems | 26 Dec: random players with a full bag; the chip in rain | words cut off on a phone |
| hungry | 26 Dec: her own evening upstairs, called away on the last lines and back | 47 |
| hustle |  |  |
| ilbeach |  |  |
| ilhotel | 26 Dec: its rooms only (four of them): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| ilstreet |  |  |
| iltrouble | 26 Dec: its rooms only (the station): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| impound |  |  |
| install |  |  |
| insure |  |  |
| interiors | 25 Dec: police, hospital, school, bar, bank left in the middle of every ✋ | nothing wrong |
| ipo | 26 Dec: read to the end; Window 3, the auditor, the lawyer cut off after each payment, against the local relay | 45 |
| jerusalem | 26 Dec: walked out at every street's end, everything seen from above that isn't solid | 79, 80 |
| jewels | 26 Dec: its rooms only (the shop): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| journey | 26 Dec: two random road players, upright and sideways, 6000 steps each, half of them on the coast; the whole lap looked at from above for things without an obstacle | 75 |
| km101 | 26 Dec: its rooms only (the stop): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| kugel | 25 Dec, 390x844: the whole dinner with a finger, "left my wallet", the cellar, out, in again, reload down there, the stairs from the restaurant | the town was gone when she came out |
| landlady | 26 Dec, 390x844: all five jobs, auction by finger to the hammer, sign / poach / rumor / offer, the title in the middle of the auction | 25, 26 |
| landmarks |  |  |
| lanes | 25 Dec: left in the middle of 13 things | nothing wrong |
| latelulu | 26 Dec: read to the end (policy, list, cheque, auction, every way back); the auction left in the middle and finished | 48 |
| law |  |  |
| life | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| looktest |  |  |
| lottery |  |  |
| lulu | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| manhattan | 26 Dec: walked out at eight places | 79 |
| market | 25 Dec: every ✋ inside, three times with other answers; the deli by hand | the lens flew off at the counter |
| memory | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| meta |  |  |
| misrad | 26 Dec: its rooms only (the office): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| missing | 26 Dec, 390x844: every ✋ of each of its days by finger, played to the end, walked out of, and arrested in the middle | 68, 69 |
| moves |  |  |
| multiplayer |  |  |
| native |  |  |
| netping |  |  |
| nozoom |  |  |
| onegame |  |  |
| oneinch | 25 Dec: both people by day, the push cut off by leaving and by the title, in again | nothing wrong |
| onpaper | 26 Dec: its rooms only (the flat): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| openworld |  |  |
| outwork | 26 Dec: its rooms only (the film set): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | the wall she let them take out: 53 |
| parking |  |  |
| partners |  |  |
| party |  |  |
| perks |  |  |
| pets | 25 Dec: every ✋ inside, three times with other answers in the store; a dog walked round with a random player | nothing wrong |
| phone |  |  |
| phonestore | 25 Dec: every ✋ inside, three times with other answers; cards looked at | nothing wrong |
| pins |  |  |
| places | 26 Dec: every room's ✋; the weigh station from the road | 75 |
| play | 26 Dec, 390x844 by finger: camera on foot, poses, filter, frame, the picture, the album, delete, out again; 26 Dec: photo mode in six rooms, turned right round | 32, 72, 73 |
| playershops | 26 Dec, 390x844: the lease at the landlord's, every shelf, stocking, price, the oven by finger, orders shut on Shabbos, the title while baking | 26, 27 |
| power | 26 Dec: its rooms only (the jet): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| props | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| purpose | 26 Dec: the graduation cut off on the way and after it; gifts and the shelf read | 49 |
| qtrain | 26 Dec: its rooms only (the Q in Manhattan and Coney): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| react | 25 + 26 Dec: on all the time while random players walked both towns (some 20 runs of 10 to 20 minutes, day and night, every picture that looked odd opened) | nothing wrong |
| realestate | 25 Dec: bought, walked in, sold from inside (by code); realtor by random players | nothing wrong |
| regulars | 26 Dec: met four, talked to three of them two days running, the hurt one | nothing wrong |
| rental | 26 Dec: its rooms only (the lot): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| repairs |  |  |
| richcrime | 26 Dec: the dean's table cut off after the gift | 46 |
| rides |  |  |
| roadevents |  |  |
| roadster | 26 Dec: the evening cut off after the ticket | 46 |
| robbery | 25 Dec: the pizza till cut off by the title; the makolet's till, the rest by the ✋ tours | every robbery dead after a cut-off job |
| roll |  |  |
| route | 25 Dec: Mottel's menu (seen by a random player) | cases said "0 each" |
| ruckus | 26 Dec, 390x844: some 900 presses and holds at people in both towns, bare-handed and with all 18 things, knocked out, rolled, reloaded; the gym: a bout to the end, left, photographed, arrested out of it | 70 |
| scandal | 26 Dec, by finger: three secrets, each answer, her own story and both ways back, upright and wide; read | nothing wrong |
| seasons | 25 Dec: Friday night and Shabbos noon, door by door | five places open on Shabbos: asked |
| secretary |  |  |
| secrets |  |  |
| sem | 25 Dec: every ✋ inside, three times with other answers, both buildings | nothing wrong |
| shabbos | 25 Dec: Shabbos coming in with a price card open and in a test car | five stores were open |
| sherut |  |  |
| shops | 25 Dec: bakery left in the middle of every ✋, pizza in and out by day and night; 26 Dec: Refael's lot in both towns, on foot | 77 |
| shul | 25 Dec: left in the middle of every ✋ | nothing wrong |
| soldiers | 26 Dec, Tel Aviv, 390x844, by finger: caught twice on a scooter (the warning, the bench), every answer of the post, the falafel and the bag, the title in the middle of a talk | nothing wrong |
| stocks |  |  |
| storefronts | 25 Dec: every front door in both towns, cut off by leaving, the title, an arrest; day and night; 26 Dec: into 45 shops of Midwood, the ✋ and the owner, seen from all sides | 71 |
| streets |  |  |
| subway | 26 Dec, 390x844 and 844x390, rich save: booth, bench, tap, stairs, platform, on the train at Avenue J, off at Broadway; over the turnstile in front of the officer; title, reload and arrest in the hall, on the platform, in the car | nothing wrong |
| tamper |  |  |
| telaviv | 26 Dec: walked out at every street's end, from above | 79 |
| timessq |  |  |
| together |  |  |
| town | 25 Dec: random players in both towns, day and night, upright, sideways, desktop | scenes on foot lost the town |
| trade |  |  |
| underworld | 25 + 26 Dec: pickpocket and crooked cops with the random players; all three of the Fixer's jobs, the title and an arrest in the middle | 28 |
| unstuck |  |  |
| usables |  |  |
| useit |  |  |
| vanish | 25 + 26 Dec, 390x844, by finger from the collar to the pay: frightening him, the flat, the photograph, a reload before the money | slice 1: the bar stayed |
| wallst | 26 Dec: every ✋ walked to | 52 |
| weave |  |  |
| whatsnew |  |  |
| works | 26 Dec: its rooms only (the plans): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| world | 26 Dec: the Lookout by car and on foot, round both ends of its fence | 76 |
| wrecks |  |  |
| yacht | 26 Dec: its rooms only (the saloon): every ✋, three times with other answers, again after going out and after a reload; every ✋ can be walked to | nothing wrong |
| yeshiva | 25 Dec: every ✋ inside, three times with other answers | nothing wrong (slice 1: stare back) |

Up to eleven ✋ in each of some 95 rooms pressed once upright and once sideways, the picture measured while somebody talks (400 talks): 71 and 74 came from that. The same at 700 places in the streets of both towns (83 talks). Rooms that need a real way in (the subway, a wedding, the film set, the coach) were not in it.

**Closed (28 Dec, `ci/fix-open`):** what is put up for a while is solid while it stands: the LOST GOAT posters (they hung in the air 1.7 m before the shops; each has a board on two legs now), the crime job's cart, the people on the beach (the towels are walked on), her chairs and poles there. `town/props.js › out / solidProps`; tests `solidthings`, `solidbeach`.

**A question, not touched:** on Shabbos and Yom Tov Tuvia tows her car and brings it for money, like any day (`cars/index.js › towTick`, `impound/`). It is written down nowhere whether he rests; the shops, the showroom and the lottery do.

## Open (found by the nightly run of 2026-12-28)

- **137 Minivan Way, Lakewood: the FOR SALE sign lost to the house's own door.** Closed 28 Dec (`ci/fix-open`): it was so at every home of both towns, a step to the side of the sign. At the sign the family's door gives way (`realestate › atSign`, `homes › doorSpot`); on the step it's the door. Test `signdoor`.
