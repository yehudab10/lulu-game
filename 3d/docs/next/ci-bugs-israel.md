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
9. **A van she was taken out of (a friend's JOIN, the police) never ended**: every other van in the country refused her from then on. (`sherut/index.js`, `street.js`; check: `sherut`)
10. **The little car's dash stayed on the glass** when the road ended some other way. (`rental/drive.js`; check: `rentalreload`)
11. **Nothing on a phone said how to get up**: a bench, the sea wall, a sunbed, the fountain, a see-saw, a lamp post, a bus, a tram, at home and abroad. The ✋ stays and says GET UP / GET OFF / STAY ON. The swing and the hopscotch had nothing at all to press: PUMP, HOP. (`useit/*`; checks: `useit`, `useitplay`)
12. In an airport line the lens looked at her back and the queue stood under the words: it looks up the line now. (`abroad/line.js`; `abroad`)
13. The dark travel card could stay over the title screen. (`abroad/kit.js`)
14. Side jobs and the Parking Challenge told her to go out driving while she stood in Tel Aviv; Contacts said "On the road" there. (`phone/apps.js`, `onegame/index.js`, `community/calls.js`)
15. On a Shabbos morning at the beach she said "Friday on the beach". (`telaviv/night.js`; check: `telaviv`)
16. Words: the terminal doors' ✋ had none (GO IN), "Messages" named for two rows that live in "My stuff", a beach line at the wrong hour.
17. **With a friend at the beach:** having a swim she stood ON the sea on the other's screen; on a rented scooter she ran at nine metres a second on nothing. (`telaviv/beach.js › sunk`, `scooter.js › pals`, `party/remote.js › poseWalker`; check: `abroadjoin`)
18. **Every start and every arrival on foot in Israel began with the lens inside her**, for half a second: the "climbing out of the car" shot, with no car there, squeezed into her own middle. No car, no such shot; and a wall right behind her on both
    sides leaves her own camera. (`foot/index.js`; checks: `jerusalem`, `telaviv`)
19. **The van's driver announced the town she was leaving** ("The airport! Who has a flight?" on the way out of it). (`sherut/cabin.js`)
20. **Jerusalem's tram ran on Shabbos**, right past her "Listen. No tram.", and she could ride it. It keeps Shabbos and Yom Tov by Israel's clock now; the board says so and the bench is a bench. (`town/rail.js › rests`, `useit/station.js`; check: `jerusalem`)
21. **Names that don't exist in the running game** (every `ctx.x.y`, `import * as`, imported object and gesture in the source held against the live game): the station's man could come for her at the Kotel, or out of a wall; the courthouse took a
    vending machine while her own case was on; the cats' choir under a window never came if the houses were a second late; "Calm screen" didn't calm the pushcart; the subway's conductor never knew her coins; a Tushla never told her what AUTO is; an
    app's flight board had no times; the falafel recipe found on her made nobody at home talk; the note about her new look reached nobody; thirteen winners stood still where they should cheer. (`iltrouble/street`, `route`, `animals/locals`,
    `bigjobs/room`, `subway/acts`, `dealers/schlep`, `useit`, `abroad.clockOf`, `ilstreet`, `whatsnew`)
22. **On Yom Kippur Tel Aviv danced**: the beach was full, the bars sold and the floor had its DANCE. That one day it is quiet by Israel's clock. (`jerusalem/clock.js › kippurIL`, `telaviv/night.js`)
23. **Ima's text named the wrong hour** ("It's 4 a.m. here" at noon in New York): it reads her own clock now; on Shabbos nobody sends Lulu to the tram, and a room without a title no longer says "undefined". (`abroad/index.js`, `ilhotel/rooms.js`, `interiors/engine.js`)
24. **The whole picture a wall, no Lulu** (every ✋ of both cities looked at from four sides, the lens held against what stands before it): her back to a stall of the shuk, to Mrs. Ganz's garden wall, to Jaffa Gate, to the Kotel's side walls, to the Sababa Sands' doors, by the building site's fence and under its booth's roof. Their stones were circles too thin for the lens to count as a wall (`tall` now says so), two had a gap; Jaffa Gate's towers were hollow, she walked right in. (`foot/jump.js`, `jerusalem/oldcity.js`, `shuk.js`, `index.js`, `sem/campus.js`, `dinner/index.js`, `ilhotel/outside.js`, `onpaper/site.js`; check in `jerusalem`)
25. **Rothschild's fig trees and Jerusalem's trees and tram poles hid her**: they are cut away between the lens and her now, like every tree at home. (`jerusalem/geo.js › thin`)
26. **The lost tour's own picture had the BEN YEHUDA sign in front of it**, Josh behind it: the shot is only taken from where everybody can be seen. (`purpose/tourjob.js`)
27. **A 26 m tower stood in Dizengoff's shops at both ends of the street, across the sidewalk**, and she walked through it: the skyline's rows end before the town's own houses now. Every street of every town checked from above for the same: nothing else. (`town/towns/telaviv.js`; check in `telaviv`)
28. **The same hidden Lulu elsewhere** (every sidewalk of every town walked from three sides): Coney's terminal, the hot dog stand, the midway's poles and THE OCEAN sign; the harbor park's trees by West St; the palms of Tel Aviv and the Dead Sea. (`coney/kit.js`, `shore.js`, `stand.js`, `index.js`, `chopper/harbor.js`, `deadsea/shore.js`, `telaviv/beach.js`)
29. **A building stood across the road inside the Hollandaise Tunnel**, hedge and trees and all: everybody who drove into or out of Manhattan that way went through it. The far bank's skyline has a gap there now. (`town/towns/manhattan.js`; check in `manhattanground`, red before)
30. **Kugel Acres: every tree and the big board swallowed her**, and in the barn the lens went up through the hayloft and showed planks. Trees and board are cut away, the lens stays under the loft also when she stands in front of it. (`farm/build.js`, `foot/jump.js › LIDS`)
31. **The bank's own machine in the wall and its service hatch could not be reached**, in both home towns: the bank's block was solid ground, and the machine stood 2 m inside it (the hatch has a key for sale). Now there is a little porch in front of the machine she walks up to. (`useit/town.js › openPorch`; test `useit`)
32. **A ✋ that said "null"** (the seat at the late evening after the speeches, a leak that has dried, the cage at the bank). A ✋ without words is not there. (`interiors/engine.js › findNear`; test `interiors`)
33. **Nobody could ever get in to Mrs. Adler**: the last row of desks at the Kollege stood 42 cm in front of the Learning Lab's gate, so the technician's job and the BCBA's could not be started on foot. The lab's fence is open on the aisle's side. (`careers/kollege/room.js`; test `careersbt` walks from the door to her)
34. **The pot of cholent on a family's stove could hardly ever be picked**: the tap and the oven a step off won wherever she stood. (`homes/house.js`; test `homelife`)

35. **From Coney and Manhattan no place in the world had a direction**, and no friend either: "Take me there" showed a name and nothing else. A friend in Coney was "head out of town" (there is no road there). A place in Israel, asked for at home ("You heard about: the Dead Sea"), said "leave Midwood" and on the highway nothing at all. She is sent to what comes first now: the Q, the tunnel, JFK, the sherut. (`together/where.js › wayOver`, `pins/index.js › target`; tests `coney`, `pinroute`)
36. **Captain Hoch flew through every storm**, though he has words for it: he asked the weather for a number, and the weather is a word. (Out at sea he takes her home in any weather.) (`chopper/index.js › storm`; test `chopperback`, with real rain)
37. Tests that were wrong, not the game: `workstouch` pressed a choice 0.08 s after it came up (a finger in the first 0.3 s doesn't count, on purpose); `finance3` counted on a letter and a meeting being among the day's three jobs, some days they aren't. `airport-stage3` picked up its JFK fares in the middle of Lakewood (a driving job never starts in a town any more): it picks up on the road now and drives in. `ruckustraps` walked past its rake at a slant whenever the camera stood askew.

38. **Hatzalah, Chaverim and Shomrim never reached her on foot in a town**: they drove to her parked car, wherever that stood, and round it till they gave up. They start in her street now and come to her: five seconds. (`community/fleet.js › steer`, `help.js › nearHer`; test `community`)
39. **On Kings Highway (and Seventh-ish Avenue in Manhattan) Chaverim never came at all**: a slanted street has no ends in the town's data, so the van was put nowhere. (`community/fleet.js › streetSpan`; test `hometown`)
40. **The game stood still for good with nothing on the screen** when the scene changed under the open phone (its pause stayed). Seen by driving it from outside; no sure way to it in play is known. (`core/screens.js › unpause`, `phone/index.js`; test `phone`)
41. The phone in Coney and Manhattan: Contacts said "On the road", Shomrim "This is a highway"; the Map in Coney, Manhattan and Israel said of every other town how far it is "up the road". (`community/calls.js`, `pins/index.js › groups`; test `coney`)
42. **The sea went quiet beside her** when she walked down the boardwalk (Coney, Tel Aviv): it was heard from where her car is. (`coney/shore.js`, `telaviv/beach.js`; test `soundsea`)

43. **"Time trial · Go" in Jerusalem put her pink car, which is parked at JFK, on Yaffo Street**, and she drove it (Coney the same, where nobody has a car). She runs it on her feet there now, with the same clock and finish; the three games of bumping cars say no. The goal had only a Hebrew name. (`openworld/index.js › noCar, atIt, playStep`; test `coney`)

44. **Dina's tablet showed her bedroom, not the game**: the driving buttons lay over the picture of her room and the road was nowhere. And at "Pick a Bruck Sister" both girls stood with the sun behind them, faces nearly black, and "Tap a sister" didn't answer a tap on the girl, only on her card. (`dina/index.js`, `dina/select.js`; test `dina`)

45. **Shabbos coming in while she stood in the lanes or the arcade changed nothing**: lanes were rented, knishes and credits sold, machines played. What runs ends, nothing new begins. (`lanes/index.js`, `arcade/index.js › resting`; test `lanes`)

46. **Every room she had ever been in stayed in the phone's memory, 5 to 30 MB a visit**: after an hour or two of going in and out of places a phone would have thrown the page away. Her clothes kept a list of every figure of her ever made, the shops one of every keeper she had met, and each held its whole room. The page stays level now (24 visits: 959 → 957 MB; before, 28 visits: 1,186 → 1,544 MB). (`clothes/wear.js › mine`, `shops/kit.js › last`; test `leaksrooms` counts the rooms that are still alive.) What's left of it, about 1 MB a family house, is in the people's shadow batch (`lod.js`): told the session that owns it.

47. **The Bais Yaakov line, phone upright: Lulu wasn't in the picture of her own game** (the lens looked ahead of her). (`community/by.js › blendCam`; test `community`)
48. **On the coaster with a friend, the friend's name filled the top of the picture**: its size was reckoned from where she had got on. (`party/remote.js`; test `coneyparkpals`)
49. **Signs in mirror writing**: speed limits, street directories, the coach's board, the tunnels' limit, Dead Battery Park, a wreck's sign, the yacht's, the casino's by the road: one plane drawn from both sides. Two faces now, the back the same words or bare. (`core/signplane.js`; test `storefronts` looks for such planes in every street)
50. Avigail's MAZEL TOV lay on itself (the big word and the kallah's bubble); on Lulu's hangar the two lines lay in each other. (`foot/wedding.js`, `power/jetstand.js`)
51. **In Coney's midway nothing was solid at three booths and the big wheel**: she walked over the counter, through the walls, through Mr. Fink. (`coneypark/booths.js`, `wheel.js`; test `coneypark`)

52. **Out of the TKA Hotel the whole picture was a wall, no Lulu**, until she walked on: the lens stopped 14 cm behind the glass front. (`hotel/index.js › colliderSpecs`; test `hotelwake`)
53. **The same at the highway's school (every one of them), at the plane in front of the hotel, and at Kumquat Park's Visitor Center, Keynote Hall and Atrium**: the walls had a gap at the door, and the lens went in. (`foot/street.js`, `campus/build.js › doorSolid`; every `doorsweep-…` test now looks, after every door, whether she is in the picture)

54. **On a phone set to German (Spanish, Arabic …) sums in a row went wrong**: four tips of 900 read 900, 1.800, 900, 1.800, and "1,500" stood beside "1.500". The game speaks English, so do its numbers. (every `toLocaleString()`, `hud.js › mergeText`)
55. **Every time home stood somewhere else (a lap on, back from Lakewood) one more Lulu went on living in the house that was gone**: her bones and dress worked out every frame, with the whole house, for the rest of the day. The longer the evening the slower the phone. (`world/home.js › dropHome`; test `leakstown`)
56. **On Shabbos and Yom Kippur a man with a flat phoned Chaverim and Lulu got 15 coins for calling them; Ima picked up her phone to talk about a sweater.** Now only somebody hurt needs help on those days (Hatzalah), and Ima doesn't answer. (`community/scenes.js › carsOut`, `community/party.js`, `community/calls.js`; test `community`)
57. **On a phone the way to a place broke off**: "a plane from JFK first: leave…", with room beside it. The whole line is there now, in two rows. (`together/pointers.js`; test `together`)
58. **Drivers' honks at her and the police siren's yelp were never heard, and while one should have sounded every other sound round her stood still** (louder / nearer stopped changing): a sound that is cut short was told to stop before it started. (`spatial.js › bind`; test `feel`)
59. **The writing on the road lay upside down for the driver**: TOLL AHEAD, SLOW, SCHOOL, R X R, the arrows before the toll (they pointed back at her) and START on the parking lots, the yellow chevrons before every jump ramp. (`roadevents/common.js › roadPaint`, `parking/course.js`, `play/spots.js`; tests `roadevents`, `play`)
60. "MASTER PARKER … ★ 24 ·" left its dot hanging: the amount after it has a box of its own. (`hud.js › paintToast`)
61. **An ambulance behind her stopped car could stand there for 45 seconds**: it pulled out right in front of an oncoming bus, the two stood nose to nose, and it came back in through her car; or the bus waited at its line for the crossing the ambulance stood in. (`community/fleet.js › goAi`, `town/cars.js › boxBusy`; test `community`)
62. **Words cut off at the edge of their sign**: "(the oven, not the pizza)", "PRIVATE BANKING · BY APPOINTMENT", "ELEVATOR · FLOORS 1–4 · STAFF", "TOMORROW: ALSO MEATLOAF", "MR. SHTICK — KNOCK FIRST", DOWNSTAIRS at Fayge's, the bus stop's small print, the coach's side, the casino's banner, MINOR and JACKPOT on the babka tower. (`interiors/fx.js › drawLines` and five more; test `silentline`)
63. **Trying clothes on in the shops she saw the back of her head, from above** (sideways also under the question): never what she had on. The lens stands in front of her now, she looks into it, head to feet, above the question; the same at the shop's standing mirror and after buying. (`clothes/stage.js › mirrorOn`; test `clothes`)
64. **Shuki's lot: seventeen flags hung in the sky with nothing holding them.** The rope they hang on was never drawn; it is now, from pole to pole, and swings with them. (`rental/lot.js`; test `rental`.)
65. **"One hand in the drawer" in What's new never had its 📍** although it is about a place on the Map: it named a place that doesn't exist (`whatsnew/notes.js`; test `whatsnew` asks for the place of every note).
66. **The road sign on a small phone sideways cut its line off** ("BUBBE'S HOUSE · GOOD S…", "PARTY RACE · 2.4 k…"): it takes a second line there. A town's welcome lost its end sideways too, on every phone ("the beach is that way → (everything is that …"). (`style3d.css`; test `exitsign`.)
67. **Things that hung in the air.** Every one of the 116 rooms, all of Jerusalem and more was measured: cut into its pieces, which of them touch nothing? (`scripts/lib/floating.js` does the same in the tests.) Found and put on something:
    - the traffic court's and Doc-in-a-Box's benches (planks), Hatzalah's ambulance (no wheels), the first-aid screen (`places/roadrooms*.js`; test `roomdress`);
    - every chair on Wall Street (Shtick & Sons, the Grill, the Goat, the penthouse and the three homes) (`wallst/`; test `wallst`);
    - Kumquat Park's cafeteria seats and the keynote hall's chairs (`campus/rooms.js`; test `campusrooms`), the DMV's three stools (`dmv/office.js`; test `dmv`);
    - the federal camp's mess benches and visitors' chairs, and its signs LAW LIBRARY, VISITING, LAUNDRY and YARD (`fedprison/camp.js`; test `fedprison`);
    - the arrivals barrier at Ben Gurion, the seats in the plane, JFK's baggage scale screen, the casino's three slot signs;
    - in Jerusalem the braces on every tram pole and the washing on the balconies; the café chairs on Rothschild;
    - rows of bulbs with no wire: Kilometer 101, the hostel, Rothschild, the comedy club, the wedding.
    - the benches in the beis medrash of the yeshiva, the porch bench of the houses in Midwood, the sign of the Kugel Lounge.
    - the pennants over Uncle Refael's car lot had no line; the pretzel and candy carts in Coney had wheels on one side only; the phones in Times Square hung a foot above the hands; the lifeguard at the Dead Sea spoke from a tower with nobody on it: his chair stood on the sand underneath, his thatch cut through the platform. He sits up there now.
68. **Waiting for a standby seat to Tel Aviv, twenty minutes, and it went without her** when the pause menu, or another app, was up at the moment the gate closed: she had two seconds. The ten the code meant were cut off by another line; it is 25 now. (`abroad/tickets.js`, `jfk.js`; test `abroad`.)
69. **Straight through a glass wall**: Mr. Shtick's office on Gelt Street had a hole in its barrier, not in its glass; his desk and the Kugel Lounge's armchairs at JFK could be walked through too. Every room was compared: what stops her against what she sees. (`wallst/boiler.js`, `abroad/jfk.js`; test `wallst`.)
70. **Flicker**: two colours in one plane, so the picture jumps between them. The ice table at a gala (white and gold in wedges), the lamps at Tunkel's, the parasol on the island. All 115 rooms, Manhattan and the Dead Sea were measured for it; there were only these. (`gala/hall.js`, `kugel/set.js`, `richcrime/island.js`.)
71. **People standing in things.** Every room, and the pavements of Midwood and Lakewood, were asked who stands inside something: Mr. Feivish in the take-a-number machine at the brokerage, the traffic judge in his bench, the man in the scarf halfway through a gallery wall, eight neighbours with a burglar-alarm board through their knees, one in a tree, one of the late crowd by the pizza shop in a parked car. They stand beside them now. (`finance/data.js`, `places/roadrooms.js`, `gallery/room.js`, `homes/crowd.js`, `homes/safes-street.js`; tests `finance1`, `homes`.)
72. **Campaign posters stood on nothing** in the front yards: two stakes each. (`careers/campaign.js`)
73. **Lulu walked into the shops and houses from behind.** Every block has its ring of barriers, but at an empty lot (the lots for an idea, her own lot, the little parking lot) the ring is open; over the lot she got to the back walls, and those let her through: she stood inside the stores of Avenue J and Kings Highway and looked out through their windows. In such a block the buildings are solid themselves now. (`town/build.js › wallsOf`; test `workstown`)
74. **…and behind the lot the game did not believe in back yards:** the lens went straight through the neighbours' house, and after two seconds of standing still the rescue put her out on the street. What lies between those buildings is ground now, for both. (`ctx.town.yardAt`, `foot/jump.js`, `unstuck`; test `workstown`)
75. **Manhattan had no edge:** she walked over the river west of West St and over the harbour, into the grass bank over the tunnels, through the houses past the end of the hedge, and through the glass into the gallery's window, beside the potato. Water, bank, houses and glass stop her; the tunnels are open as before. The far houses are solid in every town. (`town/build.js › shoreOf`, `town/landmarks.js`, `manhattan/inside.js`, `gallery/model.js`; test `manhattanground`)
76. **Sukkos: a tree grew through one sukkah in five in Midwood** (14 of 65), and before Pesach a street tree through 8 of 68 piles at Lakewood's kerbs. They stand beside the tree, or on the other side of the door. (`seasons/places.js`; test `seasons`)
77. **Ima's own sukkah stood inside the neighbours' house:** built for a wider lot, nobody could see it or get in. It's on the front lawn, and "Sit in the sukkah" with it. (`world/home.js`, `useit/yard.js`; test `seasons`)
78. **Inside any sukkah she was gone from three sides of four:** its walls between the lens and her are cut away, like leaves. (`seasons/dress.js`, `world/home.js`)
79. **Chanukah in Midwood: the strings of lights hung in the sky over the roofs.** They went over the highest window, and that is the one in the roof; now under the eaves. (`seasons/places.js`; test `seasons`)
80. **On Sukkos and Yom Kippur the people on their way to shul walked through a lamp post in Midwood, a stop sign and a hydrant in Lakewood:** they take the side of the pavement with nothing on it. (`seasons/places.js`, `ctx.town.thingAt`)
81. **One bad number for one frame stayed in the engine's sound for ever:** every frame an error from then on, and getting out, the phone and the pause menu fell over with it, also after the rescue had put the car right. (`audio.js`; test `roadfeel`)
82. **The client whose forged paper was found out took back nothing if she had spent the coins in those 45 seconds** (the letter named the sum all the same), and forgot it altogether after a reload. She takes what is there, and comes back for it. (`misrad/chair.js`; test `misradchair`)
83. **It rained inside Manhattan's tunnels, under the shuk's tin roof and in the barn.** (`ctx.atmos.shelter`: a roof out of doors says where it is; tests `manhattanground`)
84. **The river flickered through the roadway of the tunnels:** the two lay a centimetre apart. The water leaves the tubes out. (`town/build.js`; test `manhattanground`) (The helicopter's view of the harbour read the river's size and threw an error every frame after that: mine, found before it landed; from the air the river is whole. Test `choppercloud`.)
85. **Deep in a tunnel the game thought she was on Canal Street:** the sign said so, and everything that asks for the road at her place got one over there. A street longer than 500 m from its middle has a place of its own now. (`town/plan.js › streetOfS`)
86. **One bad speed for one frame, and the picture was black for good:** the rescue put the car back on the road, but the lens, the springs under the car, its lean and its wheels kept the bad number, and sometimes the rescue itself said "too far". On foot her legs stayed stiff for ever. (`unstuck/index.js › healLens`, `car.js › place`, `foot`; test `unstuck`)
87. **In the rain the town got darker with every shop she visited, until it was black** (phones on LOW and MEDIUM). While the picture is drawn there the fog is pulled in, and the sky, ticking in the middle of that, took its own rained-on light for the day's: 64 m of sight, then 26, then 10. It ticks before the drawing now. (`atmos/index.js`; test `atmos`) Autumn leaves no longer blow through a tunnel.
88. **On HIGH graphics every street lamp wore a ball of light with a hard edge.** HIGH draws in linear light, where the straight ramp of the halo's picture ends in a rim. It runs out gently now, on LOW too. (`town/build.js`, `atmos/lights.js`)
89. **The body shop, the tire man and the muffler man all said "We wash cars… I make the foam"**, and Gitty in Lakewood said "Hershel says it's the cleanest car". Each keeper talks about their own trade, under their own name. (`carcare/data.js`; test `carcare`)
90. **Just inside many rooms a yellow USE button was lit with no word what for, and pressed it threw her straight out again.** The door she came in by waits till she has stepped in before it says "Leave"; its button on a phone waits with it now. (`interiors/engine.js`; test `interiors`)
91. "That man said good morning like he meant it" at midnight → she only thinks it in the morning. (`memory/talk-data.js`) "Nice day!" at midnight in the rain, "Snow on a Friday" on a Tuesday, the mailman's "Morning!" at four in the afternoon → only when it fits. (`homes/crowd.js › fits`; test `pull`)
92. **People named the wrong town.** In a house in Midwood: "Best audience in Lakewood", "Yes, Lakewood police?", in court "It's LAKEWOOD!"; with a lampshade on her head in Jerusalem "Midwood fashion week starts NOW", with a broom "You're welcome, Midwood"; every tap in the world ran "Lakewood water". (`homes/data.js`, `houseitems/index.js › here`, `usables/kinds.js`, `robbery/data.js`; test `houseitems`)
93. A long client name on the stock office's order ticket ran over the word CLIENT and off the paper → it stays beside it. In the phone store's sale the pill with the old and the new price was wider than its card and lay over the next one → it fits. (`finance/stage.js › line`, `shops/card.js › askFit`)
94. The Ballroom's board lost letters at both ends ("RIVKY & DOVI · MAZEL TOV") → as big as fits. On a phone held sideways the fright gauge of "Gone" lay across both faces → below them. (`family/avigail.js`, `vanish/room.js`)
95. "DOUBLE-PARKING EMPIRE — 1 cars held up" → 1 car. And more words that named an hour at any hour: on Avigail's porch "It's 2 in the afternoon" at midnight (it says the real time now), the soldiers' "It's eleven in the morning", the hotel DJ's. (`crime/doublepark.js`, `cameos/avigail.js`, `soldiers/data.js`, `ilhotel/data.js`)

55 came from counting what piles up in memory, 56 from the calendar (20 days of the year on the street, fifteen Shabbosos by the clock), 58 from listing every sound that runs. 59: after the first upside-down word, all writing in the world was measured (every wall, sign and road in the towns, the highway and 118 rooms): nothing else is mirrored or upside down. 62: every word drawn on a canvas measured against its canvas (13,000 of them).

How 31, 33 and 34 were found: a map of where her feet can go, in every room (118) and every street of the towns, with every ✋ tried from every place she can stand. 35: every pin asked for its direction, from every town. 36: every `ctx.a.b` in the code looked up in the running game. 38, 39, 41: every page and button of the phone pressed in Midwood, Coney, Manhattan and Jerusalem, and every answer read.

Reported, not mine to fix: the taillights of the van, the town minivan and Chaverim's van stand in the middle of the car (`3d/blender/lib_car.py › end_y`; to `ci/glowup6`, 26 Dec 10:20).

## Feature by feature (played how · found)
| feature | played | found |
|---|---|---|
| abroad | tickets, missed, standby, deported, stowed away, reload at every step, 0 coins (the way home is always free) | 1, 2, 8, 12, 13 |
| accounts | its page alone, without a server · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| adspend | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| airport | 26 Dec: the parking lot and the kerb of JFK, what stops her against what she sees · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing wrong |
| alive | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| animals | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| apps | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| appschool | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| arcade | every machine started, paused in the middle, 🆘, Shabbos coming in · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 45 |
| arrivals | landing at home and in Israel, Ima at the doors | nothing |
| artblock | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| atmos | 26 Dec: rain in every covered place out of doors: tunnels, the shuk, the vaults of the Old City, the barn · 26 Dec: rain in town with shop visits on LOW, night on LOW, MEDIUM and HIGH · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 83, 87, 88 |
| bank | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (both towns); its rooms looked at on HIGH · 16 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 9 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| banter | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| bigidea | 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| bigjobs | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| bigshot | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Koppel's in Midwood) · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| bossnap | 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| broadway | 26 Dec: the Schmaltz on HIGH · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| bugreport | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| bunker | 26 Dec: Forever-ish as a visitor, phone sideways; the bunker walked into on HIGH · 8 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 5 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| buzz | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| calm | with every page of the phone at 320 and 390 wide · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| cameos | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| cameras | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| campus | 26 Dec: the Atrium, the shop and the lab walked into on HIGH · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| carcare | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (wash, body shop, tires, muffler, gossip, without a car) · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 89 |
| cardoors | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| careers | 36 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| cars | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| casino | 26 Dec: walked in on HIGH · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| chopper | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (both roofs, a ride) · 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| cinema | 9 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| cityhall | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (both towns); its rooms looked at on HIGH · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| clothes | a blouse, a coffee and a coat tried on and bought, upright, sideways and on a computer · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 63 |
| coach | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (the Midwood stop) · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| comedy | 26 Dec: the Potato Cellar on HIGH · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| community | Yom Kippur and Shabbos on the street, fifteen weeks of them by the clock · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 56 |
| computer | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Dreidel, buying) · 17 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| coney | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| coneypark | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| connect | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| corporate | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Gold Star, the Kugelman Building); its rooms looked at on HIGH · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | 90 |
| crime | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| deadsea | floating, mud, paper, kiosk, reload | 7 |
| dealers | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (both lots, the charger) · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| decor | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| dina | the whole evening on a phone: the sisters, the bus, the race, the porch, every thing in her room, the tablet, the pause | 44 |
| dinner | What There Is: the long meal to its end, pulled out | nothing |
| dmv | 26 Dec: walked in on HIGH · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| drlulu | 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| dualsense | 26 Dec: walked, drove, menus and hand games with a pretend controller, its glyphs on every screen looked at | nothing wrong; the light bar and the triggers need a real controller |
| earn | 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| estate | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| evil | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Mr. Gesheft: two schemes bought) · 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 7 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| exits | 26 Dec: both rest areas on foot · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| family | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Fayge's, Avigail's, the Ballroom, home) · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| farm | 26 Dec: the barn in the rain · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 83 |
| fedprison | every ✋ of the yard · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| feds | 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| feel | which sounds still run after a room, a vehicle and an arrest · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 58 |
| finance | 26 Dec: the order ticket's writing measured · 10 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | 93 |
| foot | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| fresh | 26 Dec: an old tab pressing PLAY with a newer game live, offline, a slow server (test `webfresh`, its page driven like a player's) | nothing wrong; the real servers' time stamps can only be seen live |
| friends | its page from the phone and the title, alone · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| fuel | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| gala | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (the lady with the clipboard) · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| gallery | 26 Dec: walked into its window · 26 Dec: walked in on HIGH · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | 75 |
| garage | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| gone | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Bling) · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| goodfor | the desk, the box at the bank, the permit, the coffee: as ✋ of their rooms | nothing |
| guys | calls, carrying, posts: read + the tests | nothing |
| hands | 26 Dec: all six kinds of push / pull / hold / pass in the street and one in a room, replayed on an upright phone and looked at; on a controller; two players at once (test `handsmp`) · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing wrong |
| heist | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| highlife | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Forever-ish); its rooms looked at on HIGH · 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| highwaylook | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| homes | about 94 homes of Midwood walked through, every ✋; what they hold in memory · 26 Dec: what the street calls out by hour, day and weather · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 34, 46, 91, 92 |
| horizon | 26 Dec: from the highway, two directions each, dawn / noon in the rain / night / sunset in fog | nothing wrong |
| hotel | lobby (46 ✋), the plane, the room (service, robe, window, night, breakfast), the pool, the lift, leaving in the robe, landscape phone | nothing |
| houseitems | 26 Dec: what she says with each thing, town by town · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 92 |
| hungry | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Mr. Swain) · 10 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| hustle | seven jobs, each broken off by getting out, 🆘, going home, an arrest, the pause · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| ilbeach | chairs business on a phone, interrupted | 16 |
| ilhotel | all five houses, the desk on Shabbos and Yom Tov, reload in each | 7 |
| ilstreet | stands, shops, snowman, sneaking, interrupted | nothing |
| iltrouble | station, sergeant, scrubbing, every answer | 7 |
| impound | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| install | its row in the Menu, looked at only (a real phone installs it) · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| insure | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| interiors | the bar, the school, the hospital, the precinct, the bank: every ✋ to its end; a map of where her feet can go in every room · 26 Dec: 80 rooms walked into on HIGH, phone sideways · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 31–34, 46, 90 |
| ipo | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| jerusalem | 26 Dec: the shuk in the rain · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 83 |
| jewels | 26 Dec: walked in on HIGH · 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| journey | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| km101 | every ✋, the meal, reload inside | 7 |
| kugel | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Tunkel's); its rooms looked at on HIGH · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| landlady | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| landmarks | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| lanes | every ✋ of the room, paused in the middle, 🆘, Shabbos coming in · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 45 |
| latelulu | 8 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| law | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (the precinct and the courthouse in both towns); its rooms looked at on HIGH · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| life | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| looktest | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| lottery | a card bought and scratched with a finger, kept, left · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| lulu | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| manhattan | every ✋ of its streets to the end; the way in and out · 26 Dec: the whole shore, the tunnels' banks and the far houses, on foot · 26 Dec: both tunnels from the highway to the street, dry and in the rain · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 29, 75, 83, 84, 85 |
| market | every ✋ of the makolet, bought, paused, Shabbos coming in · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| memory | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| meta | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| misrad | 26 Dec: the forged errand that is found out, spent in between and after a reload · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 82 |
| missing | 10 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| moves | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| multiplayer | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| native | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| netping | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| nozoom | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| onegame | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| oneinch | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| onpaper | Kobi, the columns, moving in, the elevator and the tank on a phone, left alone, pulled out | 7 |
| openworld | the hunts and the time trial in Israel, Coney and Manhattan, on foot · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 43 |
| outwork | 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| parking | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| partners | 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| party | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| perks | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| pets | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (the pet store); its rooms looked at on HIGH · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| phone | every page and every button of it pressed in Midwood, Coney, Manhattan, Jerusalem and on the road, and the answers read · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 40, 41 |
| phonestore | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at; its rooms looked at on HIGH · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| pins | every place on the map asked for its direction, from every town; every pin walked to · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 35 |
| places | 26 Dec: got out at the rest areas, the trooper post, the weigh station, Hatzalah's station, walked in, pressed what there was, phone sideways · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| play | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| playershops | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| power | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| props | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| purpose | 8 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| qtrain | the Q's car at both ends, every ✋ · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| react | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| realestate | the realtor's and a house for sale, every ✋ · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| regulars | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| rental | both ways on a phone, upright and wide, every stop, reload on the road and at the desk, Shabbos | 3, 4, 5, 10 |
| repairs | with tampering: the crews come after she was away · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| richcrime | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (the mailboxes) · 8 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| rides | bus, ambulance, ice cream truck, truck, police car, each left by foot, home, 🆘, arrest, a town, a flight, the phone; what still sounds afterwards · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 58 |
| roadevents | its pictures: tolls, trains, school, works, riders · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 59 |
| roadster | 9 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| robbery | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| roll | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| route | 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| ruckus | 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Pincus's Gym); its rooms looked at on HIGH · 10 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| scandal | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| seasons | the whole year in Midwood, 20 days and evenings: stalls, sukkahs, menorahs, the parade, the groups, the van · 26 Dec: Midwood and Lakewood dressed for twelve days, everything on the ground against the trees and signs · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 56, 76, 77, 78, 79, 80 |
| secretary | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 2 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| secrets | 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| sem | main house and dorm, every ✋, Shabbos | 7 |
| shabbos | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| sherut | all routes, pulled into it from the middle of every ✋ in both cities, taken out of it | 9 |
| shops | the pizza shop and the bakery, every ✋; Shabbos coming in · 26 Dec: as a visitor, phone sideways: walked in, pressed what there was, got out again, every step looked at (Refael's Bling Bay) · 4 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 46 |
| shul | every ✋, paused in the middle · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| soldiers | the three scenes on Yaffo and Ben Yehuda, left in the middle by 🆘, phone, home · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| stocks | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| storefronts | every shop front of the seven towns: its ✋ can be walked to · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| streets | 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| subway | the hall, the platform, the car, the old station: every ✋; the random player rode it · 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| tamper | the four things on the street, then away to Lakewood and back · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| telaviv | every ✋ on the street to its end, sunbeds, wall, fountain, scooter (hop off, doors, sitting, sand), ten corners by day / night / rain / Shabbos | 11, 15 |
| timessq | the schmaltz and the dreidel shop, and every ✋ on the square · 6 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| together | where friends are, from Coney, Manhattan and abroad · the way to a place, at 320, 390, 844 and 1280 wide · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 35, 57 |
| town | every street of every town walked by a bot, every ✋ reached; in and out by every road · 26 Dec: every spot of Midwood, Manhattan and Tel Aviv she can reach, against what she sees there; over the empty lots into the back yards · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 27–30, 73, 74 |
| trade | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| underworld | the Fixer's jobs broken off five ways · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| unstuck | 🆘 in the middle of every ✋ of 13 rooms and of seven road jobs · 26 Dec: standing still in back yards · 26 Dec: bad numbers in her car's place and speed, in her own place, speed, height and heading · 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 74, 86 |
| usables | with every ✋ of the rooms · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| useit | with Israel's seats | 11 |
| vanish | 5 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 4 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| wallst | every ✋ of its 12 rooms · 26 Dec: eight of its rooms walked into on HIGH · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| weave | 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| whatsnew | its card from the title and the Menu, at 320, 390, 568 and 844 wide · 1 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |
| works | 11 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 1 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| world | a first start with an empty save on a phone; her porch, the car; home built again and again · 26 Dec: Ima's yard on Sukkos and Chanukah · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | 55, 77 |
| wrecks | 3 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| yacht | 26 Dec: the saloon on HIGH · 7 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors · 3 replayed sideways (844x390) on 26 Dec, every picture looked at | nothing |
| yeshiva | every ✋ of the room · 2 of its stories replayed on an upright phone, watched for ✋ out of reach, broken words, errors | nothing |

