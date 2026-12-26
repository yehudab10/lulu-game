# ci/bugs-touch: bug hunter 1 of 7 (phones, touch, every way out)

How it is played: a live game in a phone's size with real fingers (two at once too), every room walked into and every ✋ in it pressed, a finger that
presses anything at the wrong moment, and the game's own test stories played again with a player's interruptions put between their steps
(the app put away and back, the phone turned, the 📱 opened and shut).

Outdoors (2026-12-26): a script walks all seven towns and one whole lap of the highway (every 3 m), collects each different ✋ it is offered and presses it with
a real finger: towns upright (379), sideways with an iPhone's edges (323), upright again with a save that is far along; the highway upright (55); Midwood with a controller only.
It presses the way out each time and must be walking again. Whoever moves about (a pet, a passer-by, a parked car) is often gone by the time it presses: those were met by chance only.

## Closing report (2026-12-26, 20:10 UTC)
Covered: every feature folder has a row below (its own test stories with a player's interruptions between the steps; `dualsense` not played, it needs the real thing). All seven towns
and a highway lap with a real finger, 95 rooms at three phone sizes, random presses in rooms for hours (phones, and an iPad's size), typing in the text fields that open without a server,
the page thrown away in 94 rooms and in seven places in Israel.
Fixed: 1 to 105, except 104 (taken back: it was no bug). The checks for 87 to 103 and 105 were run against the game as it was before: all of them fail there but one. That one (93, the arrows to a friend)
stops with an error there instead, because it asks for a function that is new, so it proves nothing about the old game. The one for 96 passed there too at first; it waited for the wrong thing, and is put right.
The checks for 1 to 86 were not run that way again.
Open: nothing here was seen on a real iPhone or iPad (a browser with an iPhone's size and edges was used) · a real controller for `dualsense` · Lakewood's half-court covers 5 m of County Line Rd's sidewalk
(the town hunter knows) · the save-code box on a phone's side when the keyboard shortens the page (pasting works) · about half of the replays under an iPhone's edges were done; the rest of that list was not reached.

## Fixed
1. A thumb on the stick or on GAS: every button that waits for a click (📱, ❚❚, a chip, an answer) was dead, because a browser makes no click of a tap that has company. The second finger's tap counts now (`input.js › bindSecondFinger`; check in `movetouch`).
2. The app put away with a thumb on the glass: she could walk on, the car could stay on the gas, a button stay down. All let go now (`input.js › letGo`; `movetouch`).
3. The dance at the bar ran on the sound's clock: with the sound asleep (a call, a phone that hasn't let the page sing yet) it never ended, and it had no way out. It counts game time then, and has ENOUGH; the darts too (`interiors/bar.js`, `perks/bar.js`).
4. The black card between two places (the hotel's elevator, the plane, the Q) had no way out if the line stalled: after 12 s a ❚❚ is there and 🆘 takes her out (`unstuck › BETWEEN`; test `unstuckbetween`).
5. Leaving a hearing in the middle of a sentence was an error in the console (`places/courts.js`).
6. The pause menu wiped the card it opened over: the app put away (or ☰) at a casino table, and the table was gone, a blackjack hand played out without her; a shop's shelf shut. The card is back after ▶ Resume (`hud.js › stashScreen`; check in `casinobj`).
7. Esc on an open card in a room opened the pause menu, though its button says Back: it is Back now; a pad's ☰ still pauses (`app.js › step`).
8. A tap that hurries somebody's words along could land on an answer that came up under the finger that moment: 0.3 s after they come up a finger doesn't answer yet (`core/dialog.js`; `movetouch`).
9. WALK / STEER was written across the stick on a phone with a home bar: under it now (`style3d.css`).

10. On the coach nobody ever whispered about a real safe: it asked homes by a name homes never had (found by hunter 3 reading; `coach › gossip`; check in `coachride`).

11. **Thrown out of her game:** Back tapped twice in a page of the pause menu (Quests, Scrapbook, Settings, Where to shop): the menu came up with "Title screen" under the finger, and the second tap took it. Right after a card comes up a tap on another button than the one just tapped doesn't count (`hud.js › cameUp`; new test `doubletap`).
    Only in the same spot (within 40 px): a quick tap somewhere else on a card that has just opened still counts.
12. **A dead phone over a frozen game:** the pause menu's 📱, then 📸 Camera, while somebody was talking to her: the camera said no, the phone had already closed itself, and its picture stayed: Back, Menu and Esc did nothing, only a reload helped. The phone is still in her hand now (`phone/ui.js › handOff`; new test `phonecamera`).
13. After the pause menu a room's name plate came up over what somebody was saying (`interiors/engine.js › signFree`; `roomuse`).
14. Fabio's salon: once in the chair there was no way out without a new style and color, and her own hair was gone for good. "Not today" (and Back) lets her out with the hair she came with (`cameos/salon.js`; `cameos`).
15. Dina's bedroom on a phone: no ❚❚ (her run and her cookie game have it), so no settings and no way out in sight, and the door is off an upright picture. The button stands in the gap that was left for it (`dina/home.js`; new test `dinaroompause`).
16. ⏭ SKIP was 32 px tall for a finger: 44 now (`core/skip.js`).
17. Court on a small upright phone: the JURY MOOD card lay across the verdict ("GUILTY, FINED"). The verdict stands under it (`law/ui.js › --under-meter`; new test `courtphone`).
18. The thumb that points at a button on the street went on tapping at the courtroom's empty floor after an arrest: it goes with any change of scene (`core/coach.js`; `courtphone`).
19. The emergency room and Avigail's porch on a narrow phone: the chips at the top left lay on the start of the words beside them. The words go under them (`cameos/common.js › --under-chips`; looked at 16 moments of a visit, none overlap).
20. Upright, a room's sign lost the end of a long line ("a TV nobody should …"): and so did a city's welcome ("everything costs mor…"): they may take a second line (`style3d.css › #tripLabel.room .xs-sub`; five rooms looked at at 375x667).
21. The Tushla dealer on a small phone sideways: "Test drive to the Lookou" was cut at both ends (`dealers/config.js`; looked at in `dealersui` at 667x375).
22. A phone sideways while driving: the badges of tucked-away messages sat right on the 📻 button, so a tap for the next station opened a message instead. The line only knew about the hearts, ❚❚ and 📱 (`hud.js`, four lists). Test `radiobadge` (new).
23. The Apps workshop on the phone: scrolled text peeked out in a strip above the Try · Steps · Pip · Book tabs (`apps/workshop.js`; check in `appsbuild`). My own `courtphone` check depended on luck (one trial in ten is a mistrial, without a verdict): it always gets a witness and a fine now.
24. A real iPhone's camera cut-out: sideways it sat right on the GIVE button and the belt at Kilometer 101, on the rented car's hand button and on the bug tab; upright on the little car's dash and what is said over it. They keep to the safe edges now (`km101/meal.js`, `rental/drive.js`, `rental/lot.js`, `bugreport/index.js`; test `notch`, new, with `lib/notchaudit.js`: the title, driving and the phone with a notch, both ways).
25. …and the cards that stand at the side of a phone held sideways (the cell and the lawyers, the garage, the talks on the street, the end of a trip, the party, Shabbos, the title) reached under the camera: they keep to the safe edge (same test).
26. The narrowest phones (320 px: a small iPhone, or any iPhone on "Display Zoom: Larger"): the REVERSE pedal lay on a third of the steering stick, and ROLL on its edge on foot. They step aside (`style3d.css`; check in `radiobadge`).
27. 📻 hung 8 px lower than 📱 and touched it on every phone: side by side now (`style3d.css`; same check).
28. The arcade's hoops: the word on the power bar was cut to "OWE" on every screen: POWER stands on its side now (`arcade/play.js`).
29. A sound of somebody in the room (the bank's sleeper: "SNORE!") burst right over an open card, on the sum she was about to sign for: heard, not drawn, while a card is up (`core/showit.js`; check in `showit`).
30. A speech bubble stood behind the stand-in ❚❚ of a scene without a phone (Avigail's wedding: a word was gone); it keeps off that button and SKIP now (`hud.js`; check in `radiobadge`).
31. A phone held sideways: news lines stood where the banner opens ("COMBO ×1.5" read through "NEW MOVE: DODGE ROLL!"): they step down under it (`hud.js › toastsClear`; check in `radiobadge`). With a controller on a phone held sideways the news also lay on the speedometer: it stands beside the banner, narrower, above it.
32. A small phone held upright (375x667), driving: every news line stood right on the speedometer: it steps up now (`hud.js › toastsClear`; check in `radiobadge`).
33. **A long question on any phone held upright broke off after its fourth line: she had to answer something she couldn't read.** The end of the line stays in view as it is typed, what went up is faded and a finger pulls it back (`core/dialog.js › textEnd`; test `dialoglong`, new).
34. An answer of two or three lines was squashed to one line's height once the list had to scroll: its words hung out above and below the button. And on the lowest phones the first answer was scrolled half out of view (same file, same test).
35. **A small iPhone held sideways (667x375, any phone 540 to 820 px wide): the first picture of the game was a brown wall.** The menu stood in the middle, her house had no room beside it and the lens backed into the neighbours' house. The menu stands on the left there too, the house beside it (`style3d.css`; check in `notch`).
36. The same phones: the book's picture lay on the word "Scrapbook" on the title; at 320 px the menu's tab read "Scrap…" (same check). And a long room name ("First Minivan Bank of La…") wraps there (check in `roomsign`).
37. **At a rest area, beside Mendel's garage or Feldman's depot, the whole picture could be one grey wall, no Lulu:** their walls are rows of small circles, and the lens took only big ones for walls (`exits/layout.js`, `exits/build.js`, `playershops/look.js`, `depot.js`; test `restlens`, new). Found by replaying `unstuck` with interruptions. The old shed at the airport had the same walls (`secrets/places.js`; check in `secrets4`).
38. In a room, held sideways: news lay on the chips at the right ("The Schwartzes called it in!" on "REPORTED — get out!"), and on an iPhone with a camera cut-out Lulu's comment while driving slid under the camera (`hud.js`; check in `radiobadge`).
39. **The title on any phone held upright, on a day with a streak or a holiday: the chips at the top lay on LULU'S.** The logo stands under the last row of them now (`core/screens.js`, `style3d.css`; check in `notch`).
40. The title: "Open warrants" was dark red words on a dark road: on a light ground now (`style3d.css`).
41. Avigail's wedding on a phone held upright: the heading ran under ❚❚; it wraps beside it (`foot/wedding.js`).
42. The arcade held upright: STEP AWAY stood halfway up the left side, right under the dance game's left arrow: a thumb tapping "left" walked her out of the game. It is in the bottom corner for every machine now (`arcade/play.js`; check in `arcadetouch`). In Dina's bus scene the words stood on "Skip" with a controller (`dina/common.js`).
43. Dina's mode on an iPhone with a camera cut-out, held sideways: the pause button lay on the end of her bar ("Mom: kitchen"); the bar makes room (`dina/common.js`; check in `dinaroompause`).
44. **Viewing a house for sale on a phone: at 6 of Lakewood's 7 houses you didn't see both of them** (Lulu outside the picture, hidden behind the realtor, or behind a fir: one fixed camera for every house, made for a wide screen). The lens picks a clear spot, steps back upright until both fit, leaves before her are cut, and the realtor stands across the walk from her (`realestate/index.js › lawnSpot`; test `lawnshot`, new).
45. **The title with a controller, a holiday and a streak at once, phone upright: the chips ran off both sides of the screen** (an old rule kept them in one row to save the logo; the logo moves by itself now). They wrap (`style3d.css`; `notch` counts chips off the side).
46. The menu's Scrapbook tab read "Scrapbo…" on 360 px phones too: no tab pictures up to 380 px (`notch` at 320, 360, 375).
47. Picking up the phone's glass after a controller: the help line still said "(L-stick) · A to hop in" beside the WALK pad. It goes with the controller and comes back with it (`foot/index.js`, check in `world`).
48. **⚠️ The game could stand still for good: pausing while a scene was fading out** (the salon's door, the hospital's discharge: a 0.4 s timer that doesn't know about ❚❚). The scene went on underneath, put "its" card away (the pause menu) and left the game paused: no menu, nothing moved, every room after it opened black. Found by the restless finger with a rich save. Now her pause menu can't be put away by anybody but her (`hud.js › gateHide`, `core/screens.js`), and if another card or a scene without a pause takes its place, the game goes on. New test `pausehold` (red on the old game).
49. **Lulu's words lay on her own coat** (or shrank) in the bar, the airport, her flat… on every first visit: "First time here +25" was a ceiling to the bubble. The words now rest on top of the news, at full size, and step past WANTED (`interiors/fx.js`, check in `artpass`).
50. In the Loft and on the Chutzpah floor the room's name plate lay on Lulu's head: it followed the objective line, which had hopped under the window. The plate goes by its own rule, never lower than her hair; a window wider than the screen isn't a sign (`hud.js`).
51. Sneaking in a house on a phone: the meter showed the pepper spray's 🌶️ as the button for "crouch" (hers says SNEAK), and its bar stuck out of its box (`homes/house.js`, check in `homes`).
52. Up to four answers are all there to see: since the squashed-answers fix (34) "Maybe later" at the King Dovid's desk was under the fold (`core/dialog.js`; `hotel2`).
53. **⚠️ TV mode switched on in a phone held sideways: a long question filled the box and the answers under it had no height: nothing to press, no way out.** On a phone the TV layout keeps the phone's type; on a real TV a long line steps down too; and whatever the sizes, the question gives way before the answers do (`core/dialog.js`; `dialoglong` in TV mode at four sizes, 7 px → 64 px and more).
54. The Potato Cellar on a phone, standing: the comedian's words lay on the stick and on LEAVE. They stand between the thumbs (sideways) / over them (upright); the theatres' halls share the caption (`broadway/watch.js`; check in `comedy`).
55. A police chase on foot on a phone: "NITRO sprint", a button that isn't there. It says "stick all the way" (`foot/index.js`; check in `footbounds`).
56. TV mode on a phone: the title's pictures lay on "Garage" and "Scrapbook", the menu's tabs read "Gar…" (`style3d.css`; `notch` at four sizes).
57. A new run starting where another car of hers was left: the lens took that car for a truck behind her and sat in Lulu's hair through the countdown (`core/camera.js › trafficClip`; check in `lenstraffic`).
58. **Many hands on a phone: "Let go" lay on HEAVE (sideways), on the stick and on ROLL (upright): she pulled, and let go of the rope.** The ring and "Let go" stand beside / above the stick, the words and the bar up top (`hands/hud.js`; check in `hands`).
59. The bunker's periscope sideways: what she sees was written over the stick and DONE (`bunker/scope.js`; check in `bunker`). Both found by a new watcher that plays every story as a touch phone and reports what lies on a button; `scripts/lib/thumbs.js` is the same question for a test.
60. Somebody far away in a shop spoke in letters 6 px tall on a sideways phone ("No dogs! Health department!"): a bubble doesn't shrink below a readable size (`interiors/fx.js`).
61. The closet and the jewel mirror on a phone: the hearts, the coins and "Put it away" lay on her face and on any hat she tried. They step aside while she looks (`style3d.css › mirror-up`; check in `clothes`).
62. Decorating her own house on a phone (upright; sideways too since slice 11): the bed she was choosing stood behind the card. The picture moves up into the free part (`decor/picker.js › lift`; check in `realestate`).
63. The pet store with four pets at home: Ima's answer ran out of the button on both sides (`pets/store`; check in `petstore`). Only somebody with four pets ever sees it: found with the rich save.
64. On stage in the Potato Cellar upright, her jokes lay on WALK OFF (`broadway/play.js`).
65. **⚠️ The travel card ("Israel · Ben Gurion") could stay over everything for good**: when somebody else took her out of the trip in that second (a friend's host starting the game), nobody lifted it any more, and there's no pausing under it. The plane's, the elevator's and the Q's cards clean up when they are left early, and a room that has finished loading late doesn't pull her out of where she is by then (`abroad/kit.js`, `ilhotel/stays.js`, `qtrain/engine.js`; check in `unstuckbetween`). Found by the restless finger.
66. In the middle of something in a room (a film, a mirror, a lane of bowling) LEAVE was shown and did nothing, now and then right under the button that does ("GET UP"). There only that thing's own way out is shown (`interiors/engine.js › canLeave`; check in `waysout`).
67. A dog of hers lay down before the closet's mirror, over the shoes and tights she was choosing: it waits outside the picture (`pets/rooms.js`; check in `clothes`).
68. Hanging a picture on a phone: the stick stood under the buttons (it was meant to be hidden; the rule had a wrong name) (`gallery/hang.js`; check in `gallery`).
69. Signing or arguing at the insurance window on a phone upright: "Hold to sign" lay on the stick, which does nothing there: the stick is put away while the paper is on the counter (`insure/window2.js`; check in `insure`, red on the old game).
70. Driving on a phone held sideways with many chips on the left: Lulu's line could land on the stick (once the chips reached down past its top, the stick no longer counted as in the way) (`hud.js › dockSpot`; check in `artpass`).
71. A shop counter on a phone held sideways: what the thing does was squeezed into a column 85 px wide, its end cut off under the buttons, beside half an empty card. It has the whole width under the tiles now, and the card is lower, so more of the room shows (`shops/card.js`; check in `market`).
72. The swan boat in the Late Lulu story, phone upright: the words she presses to fall in lay on the stick she steers with, so steering could tip the boat too early. They stand above the stick (`latelulu/swan.js`; check in `latelulu`).
73. The insurer's visit in the same story: LEAVE peeked out from under his words between two questions (`latelulu/rooms.js`).
74. The stock exchange: "Go up to the visitors' gallery", "Up you come!", and she stayed at the foot of the steps. She calls up to it and is answered from above, as it always was (`wallst/exchange.js`; words only).
75. With a controller, B did nothing at a question whose way out was worded "Just saying hi", "Stand up", "Not yet", "Later" or "Nothing" (the realtor, the private table and others), while it works at "Not now". B takes the last answer when it reads like a way out, never one that decides something (`core/dialog.js › cancelIndex`; check in `dialoglong`).
76. iPhone: after typing (a name, a note) the page can stay pushed up by the keyboard, and every button sits above where the finger finds it. It goes back to its place when the last text field is left (`input.js`; check in `platform` with a scrolled page; not seen on a real iPhone).
77. Once she has moved out, Ima's exercise bike stands right before her old closet: in the mirror it hid her skirt and shoes (seen at tablet size, it is the same on a phone). What stands between a closet's mirror and her fades, as it does for a room's own camera (`interiors/engine.js` camFn.fades, `clothes/stage.js`; check in `clothes`).
78. The yeshiva: a man who stood between the camera and her was faded out of the way, but only his body: his hat, his head and one arm hung in the air beside her. He goes whole (`interiors/engine.js` userData.wholeOf, `yeshiva/crowd.js`; check in `yeshiva`). The other room crowds are one mesh a person or already go whole.
79. An upright phone or tablet at a shelf card or a small game without a camera of its own (the Kumquat store, the bowling alley, the hotel, the yeshiva and others): the picture was taken from behind the room's front wall, with a beam across her head or nothing but wall. The camera stops in front of the wall (`interiors/engine.js › shellClip`; every room measured at 390x844 before and after; check in `campusshop`).
80. Phone upright: the arrows on the crate under the dripping ceiling, the three arrows of the pet show and the two buttons at a picture swap lay on the stick, which does nothing there. It is put away (`insure/spot.js`, `animals/show.js`, `gallery/crook.js`; checks in `insurespot`, `animalsshow`, `gallery3`).
81. The bunker's one bathroom: while she was in there the picture stood squashed in a corner (a slab of orange pipe, or the floor). It shows the closed door from the hall (`bunker/room.js`; check in `bunker`).
82. DEAD BUTTONS: after one shift as a nurse or as a trader, the ring / the SHOUT button went see-through but stayed there: until a reload every tap in the lower middle of the screen went to it, over the pause menu, the title and the shop cards (the talk box lies above it). Unseen, they let taps through now; SHOUT is off the stick too (`careers/bedside.js`, `finance/trader.js`; checks in `careersworld5`, `finance2`, both red on the old game). The buttons watcher now also looks for anything unseen that swallows a tap, in every test story it plays.
83. Games played with a finger on the picture (washing a plate, scrubbing crates, the bank's dial, painting a wall, the hummus plate, the falafel counter, the poster, the photographer's lens, pouring and sharing the soup, the card press; bowling, where a swipe that began left of the middle threw no ball): the walking stick's unseen touch zone covers the lower left 45 x 60 % of the screen, and a finger set down there did nothing or pushed the sponge the other way. On an upright phone that was 50 of 88 spots of the dirty plate. The stick is put away while such a game runs (`finger: true` on a mode or a script, `input.js › fingerPlay`; checks in `kugel`, `iltroublework`, `hungryhands`, `bankjob`, `lanes`).
84. A chant at a protest, phone upright: its words lay on the ✋ she claps with. They stand above it (`cityhall/protest.js`; check in `cityhall5`).
85. CAN'T BE PLAYED ON A PHONE: a small game that says "✋ Fasten the red one to BELL" showed no ✋ button on a touch screen: only some games had one. The three wires in a wreck could not be done by touch at all; sneezing in the dentist's chair, nodding for the boss and "That'll do" had no button either. The ✋ is there whenever the prompt is (`interiors/engine.js`; `wreckswork` presses the real button, red on the old game).
86. The same in the car: stopped beside a party-games cabinet or double-parked, the prompt said ✋ and a phone has no ✋ in the car, so neither could be used while driving. Each has its button (`openworld/spots.js`, `crime/doublepark.js`; checks press the real buttons: new test `cartouch`, and `crime`). All other prompts in the car were read: they have theirs.
87. **An iPhone held sideways: words over somebody at the edge of the picture lay half under the camera.** Every line said over a head (street, rooms, court, at the wheel) keeps clear of the phone's own edges now, and reads them again when the phone turns (`hud.js bubbleSpot`; check in `notch`).
88. **The party-games board and cabinet on a phone: nine rows, and Back far under the edge.** Back stays at the foot of the card, the rows scroll behind it (`openworld/hud.js`; check in `cartouch` at three sizes). Found by a script that walks a whole town, presses every ✋ it is offered with a real finger and looks for the way out: all seven towns, about 330 different ones: one trap, 94.
89. The gala's seating chart on an iPhone held sideways: the outer chairs and "They can come in" ran under the camera and the round corners. The chart is laid out between the phone's edges (`gala/chart.js`, `hud.js phoneEdges`; check in `gala`).
90. Dina's plushie game: BACK had the TV's size and place on every phone, a corner of it under an iPhone's camera (one style rule had lost its "TV only"; `dina/index.js`; check in `dina`).
91. An iPhone held sideways: wide cards opened from the title (Shared Road, the scrapbook, "Where to shop") began under the camera, and every card and talk in TV mode (`style3d.css`, `core/dialog.js`, `meta/style.js`, `shops/guide.js`; check in `notch`).
92. **The swings and the see-saw stood across the side street's sidewalk, their edge on the roadway, in Midwood and in Lakewood.** The yard is turned a quarter and stands on the school's own grass beside the building; the block's unseen wall is open toward the side street and shut along the building and at the back (`useit/play.js`; check in `useitplay`, both towns).
93. An iPhone held sideways: the arrows to a friend or to her 📍 stood under the camera (`together/pointers.js`; check in `together`).
94. **The Dead Sea's mud could not be left with DONE.** The ✋ that ends a game on the street was read once more in the same frame and began the nearest ✋ again: DONE put her straight back in the mud. A press that ended something is spent now, for every such game (`foot/index.js updateScript`; check in `deadseatouch`, both ways up).
95. A protest's chant on a phone held sideways lay on the ✋ she claps with (`cityhall/protest.js`; `cityhall5` at four sizes, with the longest words).
96. The city bus, still standing at the stop she got on at: the big ✋ said HOP OFF and did nothing until it drove. It lets her off there too (`useit/busstop.js`; check in `useitbus`).
97. On the street: "✋ HAIL RIDE" (and what she was walking up to) stayed written until the car had stopped, its button long gone (`foot/index.js`; check in `foot`).
98. Controller and keyboard: ○ / Esc did nothing on a bench, a bus stop, a swing or the see-saw, while it gets her up from every seat indoors. It does outdoors too (`useit/index.js`, `useit/play.js`; check in `useit`).
99. **A talk with more answers than an upright phone can show (Mottel, Mordy, the ride builder): "Not now" was under the fold.** The box stays as low as it was; the way out is held at its foot, the other answers scroll behind it (`core/dialog.js`; check in `dialoglong`, by finger and by controller).
100. **The smallest phones upright (320×568): in the clothes shop and in a shop with a few perks running, Buy or Try it on was cut and Done lay under the edge.** They keep to the foot of every such card, the shelves scroll behind them (`decor/picker.js`; check in `market`).
101. **She sat down and the seat faded away under her**: the rule that clears what stands between the lens and her also took the very chair or sofa she was on (pizza shop, bakery, courthouse, the flats on Wall Street), and she squatted over its shadow. Seen from the front or the side her seat stays now; from behind it still clears (`interiors/engine.js seatNow`; check in `highlifeplaces`).
102. **The four Wall Street flats: she did not sit ON the sofa.** It is solid and pushed her off its own seat, by the loveseat onto nothing at all; and the stick slid her about the room sitting. She sits on it, and the stick or ○ gets her up (`wallst/penthouse.js`; `highlifeplaces`). A script then sat her down on every seat of every room and measured what is under her: 68 seats, all right but these four.
103. Jerusalem, clapping along with the busker, on a phone: the song's name lay on the ✋ she claps with, and held upright the row ran off both sides of the screen. The name goes over the claps and the row stands above the buttons, both ways round (`jerusalem/do.js`; check in `jlmdo`).
104. Taken back: Kilometer 101's LEAVE was no bug (it asks where to on every real visit; it does nothing only when a script puts her there from home, see below). The change made for it is out again; the check that LEAVE asks where to, on Shabbos too, stays in `km101`.
105. Jerusalem on the smallest phones: the bar for lifting a sign and for the snowman's head lay over the top of the ✋ she holds. It stands above it (`ilstreet/sneak.js`; check in `waysoutjlm` at 320×568).
Also played with a real finger: holding ✋ at a prank in town (the button goes away under the finger, the hold counts): fine, new test `tampertouch`.

Also measured, nothing wrong: every HUD piece at once (an errand, a robbery, a timed job, a chase, 2x coins, news, a banner, Lulu talking) at nine phone sizes from 320x640 to 844x390, driving, on foot and in a room, and at 130 % HUD size: nothing overlaps, nothing is cut off.

## Seen, not a bug / not reproduced
- Typing on a phone whose keyboard makes the page itself shorter (some Android browsers): bug note, save code, Notes app, plaque, yacht name keep the finger's field in view and what was typed, both ways round. Only on a phone's side the box for a save code is under the card's buttons then; pasting works. Left.
- The page thrown away and opened again (an iPhone does that to a tab it needs the memory of), from inside 94 rooms at home and seven places in Israel, then PLAY: she stands on her feet, no error, no coins gone.
- Tablet upright, two long speech bubbles up and a news line arrives: it can lie over a corner of the older bubble for the few seconds it stays (no free place within reach of its speaker). Left.
- Sideways, a question with five answers shows four and an arrow down: that is how the box scrolls.
- Kilometer 101, LEAVE does nothing: only when a test puts her there from a street at home (the van asks "Where to?" by `ctx.abroad.at`). A real visit always has it.
- `houseitems` "twice quickly", `bossnaptwo`: red only because the interruption fell between two quick presses / paused one of two friends. The boss's scene goes on alone after 5 s.
- `km101` "no bubble on the belt" (measured in the frames right after the phone was turned), `misradarrive` (the test holds a key the whole way; it's let go when the app is put away): the interruption, not the game.
- `playershop`, an error at the counter: only when a script opens the room without a shop; her own and a friend's door always say whose it is.
- `multiplayer` (one look after 0.8 s of real time), `partyclock` (10.1 ms, the limit is 10): a busy machine with four games on it. `partyclock` is played again.
- Memory (an iPhone closes a tab that grows too big): four rounds through all seven towns and three laps of the highway: script memory grows about 1 to 4 MB a round, pictures and shapes stay level. Nothing piles up.
- Code an iPhone wouldn't understand: the page needs iOS 16.4 (its module map) and says so on an older one; everything newer than that is asked for first, with another way beside it. By reading, not on a phone.

## Every feature: played how, what was found
Replayed since 2026-12-25 21:15 UTC. "Replayed" is a test story played by a script with a player's interruptions in it, not by hand. An empty row is not played yet.

| feature | |
|---|---|
| abroad | 1 of its stories replayed with interruptions, nothing broke; hotel elevator, the ride menu sideways: fine; the stalled card, fixed (4) |
| accounts | 1 of its stories replayed with interruptions, nothing broke |
| adspend | 1 of its stories replayed with interruptions, nothing broke |
| airport | 1 of its stories replayed with interruptions, nothing broke |
| alive | 1 of its stories replayed with interruptions, nothing broke |
| animals | 1 of its stories replayed with interruptions, nothing broke |
| apps | 2 of its stories replayed with interruptions, nothing broke |
| appschool | 1 of its stories replayed with interruptions, nothing broke |
| arcade | 3 of its stories replayed with interruptions, nothing broke |
| arrivals | 1 of its stories replayed with interruptions, nothing broke |
| artblock | 2 of its stories replayed with interruptions, nothing broke |
| atmos | 1 of its stories replayed with interruptions, nothing broke |
| bank | 1 of its stories replayed with interruptions, nothing broke |
| banter | 1 of its stories replayed with interruptions, nothing broke |
| bigidea | 1 of its stories replayed with interruptions, nothing broke |
| bigjobs | 2 of its stories replayed with interruptions, nothing broke |
| bigshot | 5 of its stories replayed with interruptions, nothing broke |
| bossnap | 6 of its stories replayed with interruptions (looked at: bossnaptwo); two players, one pauses: goes on alone, fine |
| broadway | 9 of its stories replayed with interruptions, nothing broke |
| bugreport | 1 of its stories replayed with interruptions, nothing broke |
| bunker | 7 of its stories replayed with interruptions, nothing broke |
| buzz | 1 of its stories replayed with interruptions, nothing broke |
| calm | 1 of its stories replayed with interruptions, nothing broke |
| cameos | 1 of its stories replayed with interruptions, nothing broke; salon by hand and by the restless finger: no way out without new hair, fixed (14) |
| cameras | 1 of its stories replayed with interruptions, nothing broke |
| campus | 1 of its stories replayed with interruptions, nothing broke |
| carcare | 1 of its stories replayed with interruptions, nothing broke |
| cardoors | 2 of its stories replayed with interruptions, nothing broke |
| careers | 1 of its stories replayed with interruptions, nothing broke |
| cars | 2 of its stories replayed with interruptions, nothing broke |
| casino | 7 of its stories replayed with interruptions, nothing broke; by hand, desktop and phone: table wiped by the pause menu, fixed (6) |
| chopper | 7 of its stories replayed with interruptions, nothing broke |
| cinema | 7 of its stories replayed with interruptions, nothing broke |
| cityhall | 1 of its stories replayed with interruptions, nothing broke |
| clothes | 2 of its stories replayed with interruptions, nothing broke |
| coach | 1 of its stories replayed with interruptions, nothing broke; gossip, fixed (10) |
| comedy | 1 of its stories replayed with interruptions, nothing broke |
| community | 1 of its stories replayed with interruptions, nothing broke |
| computer | 12 of its stories replayed with interruptions, nothing broke |
| coney | 2 of its stories replayed with interruptions, nothing broke |
| coneypark | 5 of its stories replayed with interruptions, nothing broke |
| connect | 1 of its stories replayed with interruptions, nothing broke |
| corporate | 1 of its stories replayed with interruptions, nothing broke |
| crime | 1 of its stories replayed with interruptions, nothing broke |
| deadsea | 2 of its stories replayed with interruptions, nothing broke |
| dealers | 1 of its stories replayed with interruptions, nothing broke |
| decor | 1 of its stories replayed with interruptions, nothing broke |
| dina | 2 of its stories replayed with interruptions, nothing broke; every scene of her day by hand at 375x667: no way to pause in her bedroom, fixed (15) |
| dinner | 1 of its stories replayed with interruptions, nothing broke |
| dmv | 1 of its stories replayed with interruptions, nothing broke |
| drlulu | 7 of its stories replayed with interruptions, nothing broke |
| dualsense | no story of its own; not played (needs the real controller) |
| earn | 1 of its stories replayed with interruptions, nothing broke |
| estate | 1 of its stories replayed with interruptions, nothing broke |
| evil | 7 of its stories replayed with interruptions, nothing broke |
| exits | 1 of its stories replayed with interruptions, nothing broke |
| family | 1 of its stories replayed with interruptions, nothing broke |
| farm | 1 of its stories replayed with interruptions, nothing broke |
| fedprison | 1 of its stories replayed with interruptions, nothing broke |
| feds | 2 of its stories replayed with interruptions, nothing broke |
| feel | 1 of its stories replayed with interruptions, nothing broke |
| finance | 1 of its stories replayed with interruptions, nothing broke |
| foot | 1 of its stories replayed with interruptions, nothing broke |
| fresh | in `webfresh`: the website finds the newer game, nothing broke |
| friends | 1 of its stories replayed with interruptions, nothing broke |
| fuel | 1 of its stories replayed with interruptions, nothing broke |
| gala | 2 of its stories replayed with interruptions, nothing broke |
| gallery | 3 of its stories replayed with interruptions, nothing broke |
| garage | 1 of its stories replayed with interruptions, nothing broke |
| gone | 1 of its stories replayed with interruptions, nothing broke |
| goodfor | in `places2`: check-up, watch sheet, permit, deposit box, coffee, nap; nothing broke |
| guys | 2 of its stories replayed with interruptions, nothing broke |
| hands | 8 of its stories replayed with interruptions, nothing broke |
| heist | 1 of its stories replayed with interruptions, nothing broke |
| highlife | 1 of its stories replayed with interruptions, nothing broke |
| highwaylook | 1 of its stories replayed with interruptions, nothing broke |
| homes | 1 of its stories replayed with interruptions, nothing broke |
| horizon | far scenery, seen on every drive; nothing to press |
| hotel | 1 of its stories replayed with interruptions, nothing broke |
| houseitems | 1 of its stories replayed with interruptions (looked at: houseitems) |
| hungry | 10 of its stories replayed with interruptions, nothing broke |
| hustle | 1 of its stories replayed with interruptions (looked at: hustle) |
| ilbeach | 1 of its stories replayed with interruptions, nothing broke |
| ilhotel | 1 of its stories replayed with interruptions, nothing broke |
| ilstreet | in `waysoutjlm`: sign, snowman, chair, crates left by a finger, both ways up |
| iltrouble | 1 of its stories replayed with interruptions, nothing broke |
| impound | 1 of its stories replayed with interruptions, nothing broke |
| install | 1 of its stories replayed with interruptions, nothing broke |
| insure | 3 of its stories replayed with interruptions, nothing broke |
| interiors | 1 of its stories replayed with interruptions, nothing broke; about 85 rooms walked into, every ✋ pressed; dance (3), name plate (13), fixed |
| ipo | 1 of its stories replayed with interruptions, nothing broke |
| jerusalem | 1 of its stories replayed with interruptions, nothing broke |
| jewels | 6 of its stories replayed with interruptions, nothing broke |
| journey | 1 of its stories replayed with interruptions, nothing broke |
| km101 | 1 of its stories replayed with interruptions (looked at: km101); see above: fine |
| kugel | 1 of its stories replayed with interruptions, nothing broke |
| landlady | 1 of its stories replayed with interruptions, nothing broke |
| landmarks | 1 of its stories replayed with interruptions, nothing broke |
| lanes | 1 of its stories replayed with interruptions, nothing broke |
| latelulu | 1 of its stories replayed with interruptions, nothing broke |
| law | 1 of its stories replayed with interruptions, nothing broke; arrest, booking, cell, lock and court by finger at 375x667: 17, 18, fixed |
| life | 1 of its stories replayed with interruptions, nothing broke |
| looktest | 1 of its stories replayed with interruptions, nothing broke |
| lottery | 1 of its stories replayed with interruptions, nothing broke |
| lulu | 1 of its stories replayed with interruptions, nothing broke |
| manhattan | 1 of its stories replayed with interruptions, nothing broke |
| market | 1 of its stories replayed with interruptions, nothing broke |
| memory | 1 of its stories replayed with interruptions, nothing broke |
| meta | 1 of its stories replayed with interruptions, nothing broke; Back tapped twice in Quests / Scrapbook, fixed (11) |
| misrad | 5 of its stories replayed with interruptions, nothing broke |
| missing | 1 of its stories replayed with interruptions, nothing broke |
| moves | 1 of its stories replayed with interruptions, nothing broke |
| multiplayer | 1 of its stories replayed with interruptions (looked at: multiplayer) |
| native | 1 of its stories replayed with interruptions, nothing broke |
| netping | 1 of its stories replayed with interruptions, nothing broke |
| nozoom | 1 of its stories replayed with interruptions, nothing broke |
| onegame | 1 of its stories replayed with interruptions, nothing broke; a new player's first minutes at 375x667: fine |
| oneinch | 1 of its stories replayed with interruptions, nothing broke |
| onpaper | 1 of its stories replayed with interruptions, nothing broke |
| openworld | 1 of its stories replayed with interruptions, nothing broke |
| outwork | 1 of its stories replayed with interruptions, nothing broke |
| parking | 1 of its stories replayed with interruptions, nothing broke |
| partners | 1 of its stories replayed with interruptions, nothing broke |
| party | 2 of its stories replayed with interruptions (looked at: partyclock) |
| perks | 1 of its stories replayed with interruptions, nothing broke; darts have a way out (3) |
| pets | 4 of its stories replayed with interruptions, nothing broke |
| phone | 5 of its stories replayed with interruptions (looked at: phonesimple); every page at 375x667 and 667x375; dead phone after the camera, fixed (12) |
| phonestore | 3 of its stories replayed with interruptions, nothing broke |
| pins | 1 of its stories replayed with interruptions, nothing broke |
| places | 1 of its stories replayed with interruptions, nothing broke; hearing left mid-sentence, fixed (5) |
| play | 2 of its stories replayed with interruptions, nothing broke |
| playershops | 1 of its stories replayed with interruptions, nothing broke |
| power | 1 of its stories replayed with interruptions, nothing broke |
| props | 1 of its stories replayed with interruptions, nothing broke |
| purpose | 1 of its stories replayed with interruptions, nothing broke |
| qtrain | 6 of its stories replayed with interruptions, nothing broke |
| react | 1 of its stories replayed with interruptions, nothing broke |
| realestate | 1 of its stories replayed with interruptions, nothing broke |
| regulars | 1 of its stories replayed with interruptions, nothing broke |
| rental | 1 of its stories replayed with interruptions, nothing broke |
| repairs | 1 of its stories replayed with interruptions, nothing broke |
| richcrime | 8 of its stories replayed with interruptions, nothing broke |
| rides | 1 of its stories replayed with interruptions, nothing broke |
| roadevents | 1 of its stories replayed with interruptions, nothing broke |
| roadster | 1 of its stories replayed with interruptions (looked at: roadster) |
| robbery | 1 of its stories replayed with interruptions, nothing broke |
| roll | 1 of its stories replayed with interruptions, nothing broke |
| route | 1 of its stories replayed with interruptions, nothing broke |
| ruckus | 3 of its stories replayed with interruptions, nothing broke |
| scandal | 1 of its stories replayed with interruptions, nothing broke |
| seasons | 1 of its stories replayed with interruptions, nothing broke |
| secretary | 1 of its stories replayed with interruptions, nothing broke |
| secrets | 1 of its stories replayed with interruptions, nothing broke |
| sem | 1 of its stories replayed with interruptions, nothing broke |
| shabbos | 1 of its stories replayed with interruptions, nothing broke |
| sherut | 1 of its stories replayed with interruptions, nothing broke |
| shops | 2 of its stories replayed with interruptions, nothing broke |
| shul | 1 of its stories replayed with interruptions, nothing broke |
| soldiers | 1 of its stories replayed with interruptions, nothing broke |
| stocks | 1 of its stories replayed with interruptions, nothing broke |
| storefronts | 1 of its stories replayed with interruptions, nothing broke |
| streets | 1 of its stories replayed with interruptions, nothing broke |
| subway | 3 of its stories replayed with interruptions, nothing broke |
| tamper | 1 of its stories replayed with interruptions, nothing broke |
| telaviv | 1 of its stories replayed with interruptions, nothing broke |
| timessq | 2 of its stories replayed with interruptions, nothing broke |
| together | 1 of its stories replayed with interruptions, nothing broke |
| town | 1 of its stories replayed with interruptions, nothing broke |
| trade | 1 of its stories replayed with interruptions, nothing broke |
| underworld | 1 of its stories replayed with interruptions, nothing broke |
| unstuck | 2 of its stories replayed with interruptions, nothing broke; the card between two places, fixed (4) |
| usables | 2 of its stories replayed with interruptions, nothing broke |
| useit | 5 of its stories replayed with interruptions, nothing broke |
| vanish | 7 of its stories replayed with interruptions, nothing broke |
| wallst | 1 of its stories replayed with interruptions, nothing broke |
| weave | 1 of its stories replayed with interruptions, nothing broke |
| whatsnew | 1 of its stories replayed with interruptions, nothing broke |
| works | 5 of its stories replayed with interruptions, nothing broke |
| world | 1 of its stories replayed with interruptions, nothing broke |
| wrecks | 3 of its stories replayed with interruptions, nothing broke |
| yacht | 7 of its stories replayed with interruptions, nothing broke |
| yeshiva | 1 of its stories replayed with interruptions, nothing broke |
