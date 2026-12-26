# ci/bugs-money: bug hunter 7 of 7 (money, saves and reloads, the phone, her computers, court and prison)

Started 2026-12-25 21:01 UTC, until 2026-12-26 21:00 UTC. Fixes only.

How I look: (1) reading for holes, then playing each suspicion; (2) **the reload sweep**: while the existing test files play, the save is
copied in the middle of every new state; each copy is then opened as a real reload on a phone (390x844), PLAY is tapped, and she must be able to
walk or drive, with the same coins, no error and no broken word; (3) the phone, every row by real taps.

## Fixed
1. **A bank loan's court date was gone after a reload.** The letter said "Courtroom 2B", the docket had nothing. It is put back at boot (`bank/loans.js`).
2. **A second hearing of the same kind never came** (behind on the same loan again; an appeal filed anew after losing; the Ordinance when the
   Council couldn't be reached: the home stayed taken). A case heard once is heard again when there is something to hear (`places/courts.js`).
3. **A fine could be paid twice.** The judge took it, and the case was closed only after the captions: the app closed in those seconds
   brought her back to the cell, to be tried, fined and given a strike again. Closed at the verdict now; a jail sentence is kept the same way (`law/court.js`).
   Check for 1 to 3: `scripts/tests3d/moneyreload.js`.
4. **Rent left in the mailbox was gone** when a new tenant was found before she had been there (`realestate/rent.js`; check in `realestate`).
5. **The phone's Map with a few cars of her own:** Shops, Town and Help showed only names of towns, no place (her cars used up the five rows a
   folded list shows); a car's picture stood on a line of its own above its words.
6. **Contacts › the realtor with a home of her own:** the "Go there" buttons covered the addresses.
7. **An answer nobody saw:** a phone page that said no ("Lose the cops first!") said it behind the open phone. It's on the handset now, for every page (`hud.js › setMenuToast`).
8. **Stocks:** half the company names stood 30 px further right, and "Call Mendy" lay on his words.
9. **Tuvia's Towing** said "All your cars are home or with you" right above the car of hers in the impound (`cars/index.js`).
10. **A ship called "The Wet Mistake"** was "The The Wet Mistake" on the bills, at the broker's and on the helipad (`yacht/data.js › bare`).
11. **Notes about a house were cut in the middle of a word**, the last number of a safe's code gone with it; and the cut note never matched
    itself, so it stood there several times and pushed other clues out (`homes/safes.js › note`).
12. **My stuff › Trade** was squeezed into columns a word wide; **Pets:** the "at home" tag was a big empty blob.
   Check for 5 to 12: `phonerich`.
13. **Settings:** the rows other features add had their names in the middle and their explanations in a third column (`core/screens.js › settingRow`; check in `phonerich`).
    **What's new** ended in half a sentence. **Garage** said "You have 7 cars. to switch." on a phone.
14. **With fingers, a page whose only button is Back opened scrolled to its end** (Side Jobs, sideways). A new screen starts at its top (`hud.js › showScreen`).
15. **My stuff and the computer's Books** showed the picture of Trade and of her secretary twice (`phone/inbox.js › pinRow`; check in `phonerich`).
16. **Out of prison by phone, and stuck on the title screen.** Inside the federal camp, 📱 My home › "Go there now" (and the town car, for 120 coins)
    opened the locked room and dropped her on the title, still serving. A locked room opens for no ride now (`interiors/engine.js › leave`), the
    house says why, the car takes no coins, and whoever ends up outside mid-sentence is fetched back (`fedprison/index.js`; check in `fedprison`).
17. **The Commission never looked at a trade on a fresh tip:** the trade kept the mark but didn't say it out loud (`stocks/index.js`; check in `stocks`; its test had
    handed itself a made-up one). **The clerk** never saw a ban on her own company (`secretary/doors.js` asked a function that doesn't exist). Both found by hunter 2.
18. **A burst pipe** was claimed at its full cost even when her pocket only covered part of it (`insure/index.js`; only without Mr. Zeitlin's tab).
19. **Court: a heard case could be re-opened too widely** (my own line in 892ae899): any heard case whose matter still stood was new again the same moment, the neighbours' lawsuits too. Now only a case that says `again` (the bank's loan, the Ordinance, the shop's appeal). A hearing that PAYS her: once, proven. Check: `moneyreload`.
20. **Arcade: raw code in the hint** with keys or a controller ("<span class="glyph k">Esc</span> step away") at every machine; and the scoreboard only got half of a phone's width, so its words ran out of their boxes. Check: `arcade`.
21. **"1 days left", "1 more points", "1 tickets"**: about 50 lines in 38 files say it right for one.
22. **Loan paperwork sideways on a phone**: Sign and Not now were below the edge. Check: `bankloans`.
23. **Work on Shabbos**: somebody on the street waved for a ride, a lost wallet paid a thank-you, Uncle Refael's trade-in waited at his shut showroom, a HELP WANTED board bounced. Now they wait till after. Checks: `earnjobs`, `parkinglot2`.
24. **A bought thing never came** (Kilometer 101's milk to go): once the camera had looked at a thing on a counter, copying it threw, because the rooms engine kept a list of meshes in the mesh's own userData. It is kept beside it now, for every room. Check: `km101`.
25. **The movie theater's counter**: "Something else…" (work there, the letter in the sign) did nothing at all: a name that didn't exist. Check: `cinemajob`. A linter over the whole game found no other one.
26. **The ❚❚ that stands in for the phone in a scene** had its bars in the corner of the circle. Check: `unstuck`.
27. **Messages at the top were cut after two lines** on an upright phone ("Don't lose t…") unless their author had marked them. All may use four now.
28. Words: "The The Kugel" in the computer store, "I know a Avrum", the gym's signs could run past their edge.
29. **No stick and no pedals on a phone**: the title screen (or anything else that ends the room) in the middle of an arcade game, or of the mini cabinet at home, left the machine's look on the page, which hides them; only a reload brought them back. Check: `arcade`.
30. **The game stood still behind nothing** ("💡 Put something here nobody's tried", an empty lot, 📱): when she could start none of the ideas the card had drawn (no coins, a day of rest), it had no idea to show, threw, and left the game paused with no card and no button. It always has a sentence now, and a card that can't be drawn lets go. The title screen from under it (and from under the ad studio) no longer leaves it "open" for good. Check: `bigidea`.
31. **Kings Highway swallowed her**: with her back to a shop there the lens stood inside it and she was gone behind the lit window. The street is slanted, and its two rows of shops were in no list of walls (those are straight). They have boxes of their own now, for the lens only (`town/plan.js › ROWS`). Check: `storefronts`.
32. **The weekly simcha at the ballroom**: she arrived inside the wall between its two rooms, the lens in her face. By the door now. Every other room looked at: fine. Check: `purpose2`.
33. The Kumquat store's name plate lay over her head on an upright phone for its first seconds.
34. The broker at Nickel & Dime was called "[object Object]"; a stage direction left its full stop behind ("I'm stamping it.. That's"). Checks: `stocks`, `showit`.
35. **A shut door told the wrong hour on Shabbos and Yom Tov**: day-and-night Glatt Mahal "opens tomorrow 12 am" on Shabbos, a shop "opens 10 am" on the
    morning of Yom Tov. It says "opens after Shabbos" / "after Yom Tov", or the true next day (`storefronts/hours.js › nextOpen`; check in `storefronts`).
36. **The suitcase trade's "all 5 · 400 💰"** left out the better price of an order the buyer had given her: it paid more than it said (`trade/index.js › quote`;
    check in `tradefarm`).
37. **The daily streak was lost without missing a day**: its day turned at midnight in London, 7 in the evening in New York. Monday before supper and Tuesday after
    it counted as a missed day, and the badge for seven days began again. It goes by her own midnight now; the classic game shares the count and got the same line
    (`meta/progress.js › dayNum, streakOn`; check in `meta`).
38. **A wall clock on the corner of the realtor's listings**, and "Everything's sold! Come back tomorrow." written into the board's frame. The clock keeps off
    every board and poster a room draws itself now (`alive/index.js › drawn`; every room looked at, see below).
39. The message after a deportation was cut after four lines on an upright phone. A long one shows whole now (up to six lines).
40. **"Everything moves with a save code": her own apps didn't.** What she built in the Workshop lives beside the save and stayed on the old phone; unless she had
    sent it to the Grove it was gone. It rides along now, with what her apps remember (her Notes), joins what is on the new phone, and neither side loses an app (`apps/workshop.js › merge`,
    `meta/screens.js`; check in `appsbuild`).
41. **A double tap on "Buy it" bought two** (two pairs of Kumquat Buds, 44 coins). The same thing isn't bought again within half a second
    (`shops/card.js`; check in `evening`).
42. The coach asked the device's own date for Shabbos, not the game's calendar like everything else (`coach/index.js › service`; `evening` was red every Saturday).
43. Words cut in the middle on pictures: a speed camera's photo ("LIMIT 25 · OCEAN") and the companies on the Gelt Street Exchange's board ("Gold Star Beha").
    Whole now (`cameras/index.js`, `wallst/exchange.js › whole`; check in `wallst`).
44. At the casino's door a gold pillar of the canopy stood between the lens and her and hid all of her on a phone. The pillars open along the line of sight now,
    as lamp posts do (`casino/building.js`; check in `casino`).
45. **Nobody ever saw Avigail at her own door.** The hall behind it is a solid box, and its front stood in the open doorway with Avigail behind: only her hand came
    through, and her picture beside her words was a dark square. The hall is drawn from inside now and she stands in it (`cameos/avigail.js`; check in `cameos`).
46. In the Story Trip, when Heshy or Avigail flags her down, an upright phone showed the end of her car and nobody. Both are in the picture now
    (`journey/story.js`; check in `journey`).
47. When she plays the cop and pulls somebody over, the picture looked back down the road: the car she stopped, and the driver she was talking to, were behind the
    lens. Over her cruiser at the other car now (`law/bust.js › lawStop`; check in `rides`).
48. Race to a pin: a place's name ended in the middle of a word ("ST. SHLOIMY'S MEDICAL CEN…") (`openworld/index.js`).
49. The same with Officer Krupnik on the shoulder and Velvel at his shed: upright, he talked and the picture was a field (`underworld/deal.js`; looked at again).
50. Back from a flight at Hoch Air, the lens came to rest inside the house, under its stairs: a black screen without her. The house is a wall to the lens now and the
    stairs open along the line of sight (`chopper/model.js, index.js`; check in `outworksky`).
51. Avigail's wedding in the hall: on a narrow phone the title ran under the ❚❚ button (`foot/wedding.js`).
52. Words: the K9 clamped onto her "pant leg" (she wears a skirt); Mr. Gelbfish leased "a handy things", "a car care" (a handy things shop).
53. "Open warrants: …" on the title was dark red on dark grass: nobody could read it. On a light chip now (`law/index.js`; looked at upright, sideways, desktop).
54. Arrested in a town: the cruiser pulled up at an EMPTY LAWN with the precinct's sign hanging in the air. What a town draws is judged in its tick, and a scene that neither drives nor walks runs no tick: it kept what was in sight where she was arrested. Any scene in a town is judged for its own lens now (`town/index.js › cullScene`); check in `places`. On an upright phone the shot also shows the whole cruiser (`places/out.js`).
55. Whoever speaks right at a wall, a shelf or a curtain had a picture of that WALL for a face in the dialogue box. In rooms the portrait takes the side of the face that is clear, and cuts what is left in front of it (`core/portrait.js › clearSide`); check in `icons`.
56. Paint & Pray gave her the wheel back while the lens behind her still stood inside the booth's roof: a second of purple wall, no car. She rolls 7 m further first, and "FRESH PAINT" shows when she has the wheel (`streets/paint.js`; upright + sideways; check in `streets`).
57. Two cars impounded in two towns: once the first was fetched, the Map's pin stayed at the EMPTY lot. It moves to the other town (`impound/index.js › chipTick`; check in `impoundfix`).
58. Two payments were booked as paid, then somebody talked, and only THEN came the coins: closing the page on his last words lost them for good (a Misrad errand, the last chapter of a regular's story). The coins come first now (`misrad/chair.js`, `regulars/index.js`). Closing a hurt regular's question with ✕ no longer counts as the wrong name.
59. Dawn mist, steam and exhaust: a big soft puff ended in a hard straight line where it met the road, and a bank of mist right at the lens was a white sheet over the scene (seen over an arrest). They thin out at the ground and at the lens (`life/puffs.js`).
60. A speaker's face flashed BIG in the bottom left corner of the screen for one frame, whenever a line was said after the frame was drawn (`app.js › ctx.uncorner`, `core/portrait.js`, `drlulu/chair.js`; check in `icons`, red on the old code).
61. Arrested on foot by somebody who didn't say where she stood (a bribe that was a trap, another player, the pills): she sat at the wheel of her car from one moment to the next. She stands where she stood (`law/service.js › arrest`; check in `impoundfix`).
62. An exam passed, then the phone's clock put back a day: the desk (police, sanitation, …) said nothing at all when she came for the job, ever, until that day came round (`careers/desks.js › licence`).
63. **A phone that doesn't store (all cookies blocked, storage full): coins she earned were gone a second later, and what she bought cost nothing.** What can't be written is kept while the page is open and written as soon as the storage takes it again (`core/save.js`; new test `savefull`). Started with the storage blocked from the first moment: the title, PLAY, walking and coins all work.
64. A phone that took the graphics back while the game lay in the background: everything came back, but the shine in the cars' paint stayed away till the sky changed (`core/gfx.js › watchLoss`; title, road, street and room looked at before and after; check in `gfx`).
65. A face in the dialogue box on the open sea was a dark head in a black square (nothing is drawn behind it that near, and somebody in the shade by day got no light): the sky is behind them now, and a little light on them (`core/portrait.js`; Sergeant Wasser looked at).
66. At the hotel's plane at JFK its wing hid her head while Lou talked to her: the plane thins out between the lens and her now, like trees and poles (`hotel/shell.js`; upright + sideways).
67. Old saves: the rich save loaded again and again with a tenth of its numbers gone or -1 (4 + 2 times, ~190 numbers each, title, PLAY, walking, the phone): one crash, the Jobs line on the title (`hustle/log.js`).
68. **At the front door of JFK's hotel, looking away from it, the whole screen was one flat wall and no Lulu** (3 of 8 directions, everybody who comes out of it): its glass front leans out over her and the lens only knew the wall's foot. It stays outside the glass now, on foot and in the car (`hotel/index.js › camClip`, `foot/index.js › airClip`; looked at from 8 sides; check in `hotel`).
69. **Signs on posts read in a mirror from behind** ("LETOH AKT" from the hotel's own door): the hotel's, the coach stop's two, a street's directory, the market stands', the cameras', the tunnel's toll boards, Mordy's board, the photo man's sign, the flags, the yacht's plate, the banner behind the little plane. New `core/twoway.js › readBoth(material)` turns the picture round on the back.
70. On Shabbos the landlord behind every FOR LEASE sign signed a lease or sold her the building; he does no business on a holy day (`playershops/index.js`; check in `playershops`). (The lots, the realtor, Bling Bay and the lanes: hunter 3's list, 18.)
71. **The pet store on a phone held upright: she pays for the wash and sees a brown plank** (the lens stood inside the wall of tanks beside the tub), and a post stood before the vet's table. Straight on now (`pets/store/layout.js`; looked at; check in `petstore`).
72. Robbing somebody set off two red lines on top of each other ("SCORCHING — the street's talking" and "A cop's after you — RUN!"): a line that rises over her head keeps off the news lines (`foot/bubbles.js › news`; check in `sweeplogic2`).
73. The bar and the cheder on Main Street were open on Shabbos and Yom Tov (jukebox, a class at its desks), the last doors that were: they keep the shops' hours now and the ✋ says when they open again (`foot/index.js › rests`; check in `foot`).
74. The boards in Manhattan's tunnel and on its streets ("TIMIL DEEPS"), the bank's hanging sign, the HELP WANTED card and the suitcase tag were mirror writing from behind. Found with a scan of every two-sided picture in five towns and every room that opened. (`core/twoway.js › readBoth`; check in `manhattanground`)
75. The wedding valet's stand stood as a black box between the camera and her on a phone held upright: it is cut away now (`earn/valet.js`; check in `earnvalet`).
76. Road and tunnel signs with three lines had them on top of each other in the middle of an empty board: they share the board's height (`world.js › signEntry`).
77. In a room, a desk that fades because it stands between the camera and her left its glowing monitor hanging in the air on her back (precinct, and any painted picture or loose thing on faded furniture): what stands on a piece goes with it (`interiors/engine.js › ridersOf`, `interiors/dress.js › picturesOn`; check in `careersworld2`).
78. What Bubbe says at the end of a trip was cut off, with the tops of the next line's letters peeking out, on a phone with half its screen empty: whole when held upright, one clean line sideways (`journey/trip.js`; check in `cardui2`).
79. The arcade's and Pincus's gym's doors said GO INTO / DOWN TO while they were shut (at night, on Shabbos and Yom Tov) and nothing happened: the ✋ says CLOSED and when it opens (`arcade/index.js`, `ruckus/gym.js`; check in `arcade`).
80. On the simpler Lulu weaker phones get, things she wears didn't sit on her: the seminar headset stood across her head from front to back, in the air, the police belt was a hoop, the Shpilkis shades were on her forehead, the pearls inside her chest, the arcade visor in her hair (`careers/uniforms.js`, `clothes/wear.js`; looked at all 41 things on both Lulus, from the front and the side; no check of its own).
81. The phone's clock put ahead (to see tomorrow sooner) and back again left things waiting for that far day: no rent from her houses, a planted bed that stood still and taken, a pet petted out, a suspension or "you were let go" of months, a promotion, a licence, the heist's wait, favours, places on their guard. A moment that lies in the future is over now, and nothing is paid for putting the clock back (`realestate/rent.js`, `mortgage.js`, `careers/rules.js`, `farming.js`, `turf.js`, `pets/rules.js`, `dmv/licence.js`, `heist`, `robbery/rules.js`, `playershops`, `connect`, `finance`, `corporate`; new test `clockback`).
82. From midnight to nine in the morning (the device's clock) every stock on the phone, at the broker's and on the exchange's board said +0.0 %, with the market open: before nine the day's change counts from yesterday's bell. Prices and what a trade costs are as they were (`stocks/index.js`; check in `stocks`; that test was red on main: it counted nine listings and Tushla is the tenth).
83. One sky-blue screen for a moment when somebody starts to speak: the face in the box is drawn into the game's own canvas, and a frame that draws nothing (a paused picture, shaders on their way) didn't paint over it. The next frame draws now, whatever else (`app.js › uncorner`; check in `icons`).
84. The supper with friends, on a phone held upright: Mr. Swain and she were both cut in half when he hands her the apron (and she had her back to us, the apron out of sight), and a friend who had just gone through the floor still had a name tag down there (`hungry/table.js › fall`, `together/rooms.js`; pictures).
85. The same supper: a friend in an apron walks out, and the apron stays behind, hanging in the air (`hungry/table.js › apronOn`; pictures).
86. Settings: the first heading ("SCREEN") was half under the ring of the row that is picked; the scrapbook's tab arrows were two different pictures; "tackles" had a picture no phone page draws (`style3d.css`, `input.js`, `core/icons.js`; looked at).
87. JFK: every talk in the terminal left the camera where it was — ducking under the ropes, Officer Segal's whole scene was the top of Lulu's head. The hall's people are drawn as one crowd: the talk camera now finds who of them is speaking and keeps the others out of its way (`core/talkcam.js crowdTalker`: also the flight, Ben Gurion, the seminary); Segal comes through the arch to her side (`airport/terminal.js`; check in `airport-terminal`).
88. The farm's tractor drove by itself: a borrowed ride hides its driver, and this one has no roof. Lulu sits on the seat (`careers/tractor.js rider`; `careersfarm2`).
89. Signs with two sides stood in a mirror from behind: PETTING ZOO over the farm's gate, the stand, the pond, the pens, the college's PARK board, a ladder of Times Square's (`farm/geo.js face`, used by all three; `careersfarm2`).
90. "Your beds 1 wants you" → "1 bed wants you" (`careers/farmwork.js`).
91. The Lab: the boy on the trampoline was a ghost while Lulu counted his jumps, and so was the family at the goodbye. Whoever the walking camera had made see-through stayed so in the pictures set by hand (`careers/kollege/klass.js`; looked at).
92. The Lab's rug: the child sat in the carpet up to the chest (he is moved down twice: by the pose and by the scene); he kneels on it (`careers/session.js`, `bcbawork.js`; looked at).
93. On the floor itself Lulu's shins came straight through her skirt: the hem goes with them now (`lulu/person.js shinA`; looked at, both Lulus; `modestsit`, `modestsitnew`).
94. Out of the casino's door the picture was one dark wall until she moved: the lens stood right behind a palm. The palms open along the line of sight like the pillars (`casino/building.js`; `carthief`).
95. A shop's card on a phone's side: the asking price ("Buy · 5 ?") broke in two lines over the thing's name. One line, always (`shops/card.js askFit`; `shoplift`).
96. Peeking for a safe in a house without a street door of its own threw an error, and nothing was said (`homes/safes.js leadFor`).
97. JFK's customs walk (weak phones): people without a face or arms stood in the front of the picture. The named ones, however far off, used up the places; the six nearest the lens are always whole now, in every hall with this crowd (`airport/terminal-crowd.js`; `tradewalk`).
98. The bank job's own line broke right after its bracket, "Crack the vault (" and a hand alone on the next: said without one (`heist/crew.js`).
99. City Hall, her own window as a clerk: the customer was all eyebrows and arms, and the line behind were ghosts. A person faded to nothing still cut a hole in whoever stood behind (`interiors/engine.js fadeObj`, every room), and the walking camera's fades stayed on in her window's picture (`careers/clerkshift.js`; `careers2`).
100. The face in the talk box was cut through the middle, showed hair, a wall, a broom or nobody: a townsperson who leaned, bowed or slumped (their body moves in its drawing), who carried something (the middle of the picture was the thing), or who looked over a shoulder. All 312 people in all rooms looked at, before and after (`core/portrait.js`).
101. The bar's bouncer held his arms before his eyes: folded for arms without elbows (`interiors/bar.js`; looked at).
102. The greenhouse on a phone's side: two big leaves covered Yanky and half the picture while he spoke. The bushes were unknown to the camera (`rt.set.add`), and only what stood before LULU's face ever faded, never before the other's (`appschool/room.js`, `interiors/engine.js fadeOccluders`; looked at).
103. Tushla's tablet on a phone's side: "MODEL" was half under the picked car's frame, a five-figure price dropped its coin to a line of its own, the last pick stood half in the fade (`dealers/config.js`; looked at).
104. In court as a witness on a TV the answers covered her mouth (`places/courts.js` SHOT.stand; looked at).
105. **She walked straight through what stands on the pavement**: the makolet's counter, freezer and gumballs, Shmerel's table, the lotto machines, the wedding valet's stand (its sign through her head), the City Hall charger, the street directories, Pickleman's stand, the camera poles, her own vending machines and lunch cart, and the notice boards' panel. Solid for feet now (`town/props.js` solidProps; cars pass as before, so no new crashes). Found by walking her into every standing thing in every town; checks in `shops` and `earnvalet`. Left: a few lamp posts, the Jerusalem tram stop's glass, the menu board by What There Is, the bunker lot's scopes.
106. Somebody standing by the one who speaks was in the little face too (Lulu's hair across Pinkas): left out of that one picture (`core/portrait.js`).
107. Serving time on a phone's side: what she said lay right across her, under the plaque and its bar. The cell sits lower there (`law/scene.js` frameFor).
108. The photo album on a phone's side: "Back to the camera" was cut off by the card's edge. On a TV the two rows of photo buttons lay over her car: one row (`play/photo.js`).
109. The scrapbook and the quests on a TV: a strip of the list showed under the Back button (`meta/style.js`).
110. My cars: "In the driveway" ran out of its tile (`shops/home.js`, `card.js`).
111. The Drain (Tunkel's cellar) on a phone's side: the button lay on the paper's last line (`kugel/cellar.js`).
112. In the cell the lock on the gate hung right across her face (`law/jail.js` cellShot).
113. The save code on a phone's side: three buttons one over the other lay on its own line of text. One row (`meta/style.js`).
114. ⚙️ › Your name on a phone's side: Back was under the edge of the card. Two columns (`accounts/ui.js`).
115. Driving with things in her pockets on a phone's side (controller): the chips lay on the station's name and the pad's key, and the news lines lay under the chips (`hud.js` fitHud / toastsClear).
116. The bank's card on a phone's side: "Withdraw all" and Done stood alone on a second row. One row (`bank/ui.js`).
117. The title's drawers with a controller on an upright phone: "Scrap…" (`style3d.css`).
118. Getting out of the car 8 m past a road sign: the lens stood in the sign, the whole screen was one green letter. A sign right at the lens is cut away (`world.js` signMaterial, exit signs, Chez Fabio, Shmuel's, Paint & Pray; check in `foot`).
119. Photo mode on a computer: two rows of buttons and the help line lay across her and her car. One row (`play/photo.js`).
120. Riding the cart down aisle 3: a ceiling light lay across the whole picture (`market/room.js`; looked at).
121. Joining a friend on a phone's side: half the letters, Join and Back were under the edge of the card (`party/ui.js`).
122. The lawyers with Abba among them on an upright phone: Back was cut off (`law/ui.js`).
123. Two speed-camera letters at once on a phone's side: the card opened at its end, the button half off (`cameras/index.js`).
124. Chez Fabio on a phone's side: his line lay on the card's title, which says the same (`cameos/salon.js`).
125. TRIP COMPLETE on a phone's side: the last two buttons were under the edge (`journey/trip.js`).
126. The day an evil shop is closed: the detective had her word standing in the hood of a parked car (`evil/front.js` clearTo).
127. Avigail's wedding: a pole of the chuppah stood right in front of the couple, and what people said lay under the title and the pause button (`foot/wedding.js`, `hud.js` BUB_SEL). (`foot` was red once at 390x844, "HAIL RIDE" prompt; green twice after.)
128. **A party's lobby on a phone's side: START wasn't on the screen at all** (143 px under the card's edge); upright "Leave party" was cut in half (`party/ui.js`; check in `party`).
129. **With a controller or the keyboard a long page whose only button is Back (the jobs log, letters, credits) opened at its end, and nothing scrolled it up**: its top could not be read. It opens at the top; up / down scroll it (`hud.js` showScreen, readOn; check in `hustle`).
130. STORY COMPLETE on a phone's side: its title and its last two buttons were off the card (`journey/trip.js`; check in `journey`). Test only: `foot`'s "HAIL RIDE" check counted browser frames, not the game's own steps, and was red now and then.
131. In the misrad's talk box the people who carry something were a trophy, a birdcage, a fern: their face now (`misrad/props.js`; looked at, nine faces).
132. The story map on a phone's side: the picked chapter lay on the title (`journey/map.js`).
133. The Classic 2D friends card on a phone's side: the code's letters, Connect and Back were under its edge (`multiplayer/ui.js`; looked at in four states).
134. The arcade's Party games card: a game's name stood in a column a word wide beside its line, and on a phone's side one game of eight showed. Name over line now, two columns on its side (`openworld/hud.js`; looked at both ways up).
135. The cell card on a phone's side with a friend in the cell: the waves to her were under the card's edge (`law/ui.js`; looked at).
136. **Lulu set down somewhere and speaking in that same moment (the court's metal detector) had a piece of wall for a face, for the whole visit**: her head was looked for where she had stood before (`core/portrait.js`; check in `icons`, red without it).
137. In a foot chase the red "A cop's after you" lay across the name of the move she just made (`foot/bubbles.js`; looked at).
138. A small phone on its side (667x375; looked at): Uncle Refael's two buttons stood on two rows over the last car; "Test drive · 60 s" broke over three lines; a party's results lost the top of their title and the foot of their buttons (`shops/card.js`, `shops/dealer.js`, `party/ui.js`).
139. A small phone on its side: a phone call's card and the "NEXT STOP" banner lay on the car she steers (`journey/phone.js`, `journey/trip.js`; looked at, 667 and 844 wide).
140. Ordering a Tushla on a phone's side: the car had scrolled away while she picked its paint and wheels; it stays beside them now (`dealers/config.js`; looked at).
141. In the cell with a cellmate or a friend: who spoke last lay across the other's words. The older line goes above it, or waits (`law/ui.js`; check in `partners`, red without it).
142. Naming the yacht on a small phone's side: "Not now" was cut in half (`yacht/broker.js`; looked at).
143. **A party's lobby on a short upright phone (640 high: a small phone, or a browser with its bars) with two friends in: START was cut in half, "Leave party" off the card**; the results' last button too (`party/ui.js`; looked at).
144. **The phone turned while somebody asks her something long: the end of the question was hidden, with nothing to say so** (Sal's offer in the prison yard: "…and thick books get audited"). Every talk box in the game (`core/dialog.js`; check in `dialoglong`, red without it).
145. Small upright phones (360x640; looked at): Uncle Refael's and "Where to shop"'s Done were off the card; "Keep driving → Avigail's place" ran out of both ends of its button; STORY COMPLETE lost its title and its last two buttons (`shops/card.js`, `shops/guide.js`, `journey/trip.js`).
146. Ordering a Tushla on any upright phone: the car had scrolled away while she picked its paint; it stays on top now (`dealers/config.js`; looked at, 360 and 390 wide).
147. BOOKED! on a short upright phone: Court was cut off (`law/ui.js`; looked at).
148. **The Controls page told her wrong:** "Look behind" stood under On foot, where it does nothing (it's the wheel's, and Driving didn't have it), with the same button as the row over it; "Map / scrapbook" had a dash for a button on an Xbox or Nintendo pad and the keyboard (`core/screens.js`; check in `lookpass4controls`, red without it). No button does anything else than before.
149. TV mode on a phone held upright: Settings broke "Graphics" into "Grap / hics" (`style3d.css`; looked at).
 Test only: `places` ("back out of the court", red now and then for weeks on a busy machine: it told her to leave under an open line, and the press that closed the line came down on the street, at the court's door. No player can leave under a line).
 Test only: `laptopcarry` (its car stood in the wall of the house, where no player can park; it stands at its own place now) and `bubbletail` (measured a line in the middle of its slide when a passer-by spoke that moment; one that stays on another still fails) and `earnplay` (one random play against one: when the first pair doesn't show it, two more pairs are played and all of them count).

## Looked at, not a bug
- An old save: every group of values any feature keeps (35) emptied at once; the title, PLAY, all 35 phone pages and nine new days: no error, no broken number.
- A car left standing in Manhattan when the app closes: it's written down as left there at the next start, not lost.
- "seat null" on a cinema ticket in the scrapbook: only a test's made-up visit; the cinema always gives a seat.
- Shomrim "the geese are after me" closes the phone at once when help is already on the way: the line about it is said right after.
- The reload sweep: 214 saves from the middle of 51 test files opened again; nobody stuck, no coin lost or doubled (one difference was my own tester paying bail). Then 97 rooms, in and out: the music returns, no error, nothing left on the screen; and 30 days of bills with zero coins and everything owned: never below zero, she plays on.
- A black or orange slab over a dining table, for a moment, while a guest at supper (picture test, sideways): the software renderer cuts the big floor box under the camera wrongly. It comes and goes with a hair of camera movement, rays hit nothing there, and hiding any one piece doesn't remove it. Not the game as far as I can prove here.
- Her computer "doesn't open again" after Close: only when Close is tapped twice within a frame and it is asked for in the same instant (about 60 times by finger); the
  next press always opens it.
- The shops take a little less than the tag says: that is the perk (😎), never more than the tag.
- The save grows nowhere without a limit (every list that is only added to was looked up).
- Two tabs: the newest owns the save, the old one says so.

- "First time here +25" across somebody's words: only the first instant; the words slide clear of it (timed in five rooms).
- The empty blue picture at a party race's countdown: the road waits for its last shaders, only while the count is up (the slower the machine, the longer).

## Open / for others
- `coach/index.js › gossip` asks `ctx.homes.safes.lead`, which nobody ever wrote: the gossip on the coach never names a real house. Nothing breaks.

- Left alone: shops sell chametz food on the middle days of Pesach; a few lamp posts, the Jerusalem tram stop's glass, a menu board and the bunker lot's scopes can still be walked through.
- Pictures looked at: every test with pictures, on a phone upright and on its side; 44 of them also at 667x375 and 20 at 360x640. Not at those two sizes: the rest. In the last round 92 tests whose names say camera, leak or friends' rooms were not run for pictures.

## Every feature
"reload" = went through the reload sweep; "taps" = played by hand with real taps; "read" = code only so far.

| feature | how, when | found |
|---|---|---|
| abroad | ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| accounts | read; ⟨1 of its stories played⟩ | nothing wrong so far |
| adspend | ⟨2 of its stories played⟩ |  |
| airport | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| alive | ⟨1 of its stories played⟩ |  |
| animals | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| apps | pictures at 390 + 844, 25 Dec; ⟨pictures of 4 of its stories on an upright phone looked at⟩ | nothing wrong |
| appschool | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; 3 of its stories played⟩ |  |
| arcade | all machines, pictures at 390, 25 Dec; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 3 of its stories on an upright phone looked at⟩ | 20 |
| arrivals | ⟨1 of its stories played⟩ |  |
| artblock | ⟨1 of its stories played⟩ |  |
| atmos | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| bank | read whole; taps 390 + 844; test, 25 Dec; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, reload in the middle, sideways, title screen in the middle; pictures of 5 of its stories on an upright phone looked at⟩ | 1, 2 |
| banter | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| bigidea | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| bigjobs | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; 1 of its stories played⟩ |  |
| bigshot | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| bossnap | ⟨1 of its stories played⟩ |  |
| broadway | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; 1 of its stories played⟩ |  |
| bugreport | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| bunker | ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| buzz | ⟨pictures of 2 of its stories on an upright phone looked at⟩ |  |
| calm | ⟨1 of its stories played⟩ |  |
| cameos | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| cameras | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| campus | ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| carcare | ⟨every ✋ on the streets of six towns; 1 of its stories played⟩ |  |
| cardoors | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| careers | ⟨pictures of 10 of its stories on an upright phone looked at⟩ |  |
| cars | Map + Tuvia by taps; ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ | 5, 9 |
| casino | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| chopper | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| cinema | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; 1 of its stories played⟩ |  |
| cityhall | taxes read; phone page by taps; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | nothing wrong |
| clothes | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| coach | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| comedy | ⟨1 of its stories played⟩ |  |
| community | every contact by taps, both ways up; ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ | nothing wrong |
| computer | home screen + five pages by taps, upright; 6 reloads; ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 15 |
| coney | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| coneypark | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| connect | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| corporate | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| crime | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| deadsea | ⟨pictures of 2 of its stories on an upright phone looked at⟩ |  |
| dealers | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| decor | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| dina | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| dinner | ⟨1 of its stories played⟩ |  |
| dmv | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| drlulu | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| dualsense | read line by line (lights and trigger reports checked against the public driver); needs the real controller to play | nothing wrong so far |
| earn | read whole but valet's art, 25 Dec; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 23 |
| estate | read; reload | nothing wrong so far |
| evil | ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| exits | ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| family | ⟨every ✋ on the streets of six towns; pictures of 2 of its stories on an upright phone looked at⟩ |  |
| farm | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| fedprison | read whole; the ride in, the search, 17 spots and the phone inside played; reloads; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; 2 of its stories played⟩ | 16 |
| feds | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| feel | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| finance | ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| foot | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| fresh | read; its own test (`webfresh`) | nothing wrong so far |
| friends | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| fuel | ⟨every ✋ on the streets of six towns⟩ |  |
| gala | ⟨2 of its stories played⟩ |  |
| gallery | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle⟩ |  |
| garage | title menu by taps; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 13 |
| gone | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| goodfor | read; the check-up, the watch sheet and the parking permit pressed by the player at their desks; its test (`places2`) | nothing wrong so far |
| guys | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; 1 of its stories played⟩ |  |
| hands | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| heist | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| highlife | Mr. Zeitlin by taps; the town car; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 16 |
| highwaylook | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| homes | only her notes in the phone; ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ | 11 |
| horizon | read; seen in every outdoor picture, day, dusk and night | nothing wrong so far |
| hotel | ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| houseitems | its test; items used on foot by the street player | nothing wrong so far |
| hungry | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| hustle | Side Jobs log by taps; 4 reloads; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 14 |
| ilbeach | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| ilhotel | ⟨its 4 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| ilstreet | pictures of the falafel stand and the shops on an upright phone | nothing wrong so far |
| iltrouble | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| impound | ⟨1 of its stories played⟩ |  |
| install | ⟨1 of its stories played⟩ |  |
| insure | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| interiors | ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, reload in the middle, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| ipo | ⟨1 of its stories played⟩ |  |
| jerusalem | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| jewels | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| journey | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| km101 | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; 1 of its stories played⟩ |  |
| kugel | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| landlady | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| landmarks | every one driven up to and walked round on an upright phone, pictures looked at | nothing wrong so far |
| lanes | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| latelulu | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| law | court + jail read; cell, bail, judge, breaking out played with 60,000, 25 and 0 coins; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, reload in the middle, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 3 |
| life | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| looktest | a test page for pictures, no part of the game; its test | nothing wrong so far |
| lottery | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| lulu | ⟨1 of its stories played⟩ |  |
| manhattan | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| market | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| memory | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| meta | scrapbook (all tabs), quests, settings, save codes read; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 13 |
| misrad | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| missing | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| moves | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| multiplayer | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| native | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| netping | read; its test (what the phone shows about the line) | nothing wrong so far |
| nozoom | its test; double taps and pinches by the player on a phone | nothing wrong so far |
| onegame | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| oneinch | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| onpaper | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| openworld | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| outwork | ⟨pictures of 2 of its stories on an upright phone looked at⟩ |  |
| parking | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| partners | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| party | ⟨pictures of 2 of its stories on an upright phone looked at⟩ |  |
| perks | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| pets | phone page by taps; ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 12 |
| phone | every app and row by taps, upright + sideways, rich and new player; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 5 to 8, 15 |
| phonestore | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| pins | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| places | courts read, played (cell, bail, judge) 25 Dec; ⟨its 3 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, reload in the middle, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 2 |
| play | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| playershops | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| power | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| props | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| purpose | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| qtrain | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| react | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| realestate | phone pages by taps; rent + mortgage read; ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ | 4, 6 |
| regulars | ⟨1 of its stories played⟩ |  |
| rental | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle⟩ |  |
| repairs | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| richcrime | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| rides | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| roadevents | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| roadster | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| robbery | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| roll | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| route | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| ruckus | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| scandal | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| seasons | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| secretary | phone page by taps; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 15 |
| secrets | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| sem | ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| shabbos | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| sherut | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| shops | ⟨its 2 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| shul | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| soldiers | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| stocks | phone page by taps; ⟨1 of its stories played⟩ | 8 |
| storefronts | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, reload in the middle, sideways, title screen in the middle; every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| streets | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| subway | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| tamper | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| telaviv | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| timessq | ⟨5 of its stories played⟩ |  |
| together | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| town | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| trade | phone page by taps; first half read; ⟨pictures of 1 of its stories on an upright phone looked at⟩ | 12 |
| underworld | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| unstuck | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| usables | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| useit | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| vanish | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| wallst | ⟨its 5 rooms: every ✋ pressed by a player, rich, 0 coins, double taps, sideways, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| weave | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| whatsnew | by taps, both ways up; ⟨1 of its stories played⟩ | 13 |
| works | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| world | ⟨every ✋ on the streets of six towns; pictures of 1 of its stories on an upright phone looked at⟩ |  |
| wrecks | ⟨pictures of 1 of its stories on an upright phone looked at⟩ |  |
| yacht | its rows and names; ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle; 1 of its stories played⟩ | 10 |
| yeshiva | ⟨its room: every ✋ pressed by a player, rich, 0 coins, double taps, title screen in the middle⟩ |  |
