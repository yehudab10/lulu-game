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

How 31, 33 and 34 were found: a map of where her feet can go, in every room (118) and every street of the towns, with every ✋ tried from every place she can stand. 35: every pin asked for its direction, from every town. 36: every `ctx.a.b` in the code looked up in the running game. 38, 39, 41: every page and button of the phone pressed in Midwood, Coney, Manhattan and Jerusalem, and every answer read.

## Feature by feature (played how · found)
| feature | played | found |
|---|---|---|
| airport | JFK end to end on a phone: her car parked off the highway, check-in, security, passport, gate, home again with Ima · every ✋ in the terminal (32) and Ben Gurion's hall with random answers · pulled out in the middle of each | 12, 16 |
| arrivals | landing at home and in Israel, Ima at the doors | nothing |
| abroad | tickets, missed, standby, deported, stowed away, reload at every step, 0 coins (the way home is always free) | 1, 2, 8, 12, 13 |
| hotel | lobby (46 ✋), the plane, the room (service, robe, window, night, breakfast), the pool, the lift, leaving in the robe, landscape phone | nothing |
| ilhotel | all five houses, the desk on Shabbos and Yom Tov, reload in each | 7 |
| telaviv | every ✋ on the street to its end, sunbeds, wall, fountain, scooter (hop off, doors, sitting, sand), ten corners by day / night / rain / Shabbos | 11, 15 |
| jerusalem | every ✋ on the street to its end, tour, shuk, the wall, ten corners by day / night / snow / Shabbos, reload | 6, 7, 11 |
| ilstreet | stands, shops, snowman, sneaking, interrupted | nothing |
| ilbeach | chairs business on a phone, interrupted | 16 |
| iltrouble | station, sergeant, scrubbing, every answer | 7 |
| guys | calls, carrying, posts: read + the tests | nothing |
| misrad | every ✋, his chair, pulled out | nothing left after 7 |
| km101 | every ✋, the meal, reload inside | 7 |
| deadsea | floating, mud, paper, kiosk, reload | 7 |
| rental | both ways on a phone, upright and wide, every stop, reload on the road and at the desk, Shabbos | 3, 4, 5, 10 |
| sherut | all routes, pulled into it from the middle of every ✋ in both cities, taken out of it | 9 |
| onpaper | Kobi, the columns, moving in, the elevator and the tank on a phone, left alone, pulled out | 7 |
| sem | main house and dorm, every ✋, Shabbos | 7 |
| dinner | What There Is: the long meal to its end, pulled out | nothing |
| useit | with Israel's seats | 11 |

Not yet: accounts, adspend, alive, animals, apps, appschool, arcade, artblock, atmos, bank, banter, bigidea, bigjobs, bigshot, bossnap, broadway, bugreport, bunker, buzz, calm, cameos, cameras, campus, carcare, cardoors, careers, cars, casino, chopper, cinema, cityhall, clothes, coach, comedy, community, computer, coney, coneypark, connect, corporate, crime, dealers, decor, dina, dmv, drlulu, dualsense, earn, estate, evil, exits, family, farm, fedprison, feds, feel, finance, foot, fresh, friends, fuel, gala, gallery, garage, gone, goodfor, hands, heist, highlife, highwaylook, homes, horizon, houseitems, hungry, hustle, impound, install, insure, interiors, ipo, jewels, journey, kugel, landlady, landmarks, lanes, latelulu, law, life, looktest, lottery, lulu, manhattan, market, memory, meta, missing, moves, multiplayer, native, netping, nozoom, onegame, oneinch, openworld, outwork, parking, partners, party, perks, pets, phone, phonestore, pins, places, play, playershops, power, props, purpose, qtrain, react, realestate, regulars, repairs, richcrime, rides, roadevents, roadster, robbery, roll, route, ruckus, scandal, seasons, secretary, secrets, shabbos, shops, shul, soldiers, stocks, storefronts, streets, subway, tamper, timessq, together, town, trade, underworld, unstuck, usables, vanish, wallst, weave, whatsnew, works, world, wrecks, yacht, yeshiva
