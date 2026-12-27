# ci/bugs-road: bugs on the road and with the law (bug hunter 2 of 7, 2026-12-25 21:00 → 12-26 21:00 UTC)

Fixes only. How I play: the real game in a browser at 390x844, 844x390 and 1280x720 with keys and taps, plus a robot that presses at random for hours.

## Fixed
| # | what a player saw | now |
|---|---|---|
| 1 | Out of gas: the line that says so was black letters on the night sky | the pill every other line has |
| 2 | Out of gas, the brake drove her backwards up the highway for ever | the brake only stops her |
| 3 | A borrowed car that ran dry: every later car of that kind had no gas pedal either, whatever its gauge said (saved, too) | another car is another tank; getting out and in again no longer rolls a new level |
| 4 | A gas can she had paid for was gone after a reload | it is still in her hand |
| 5 | 0 coins and a nearly full tank: a whole quarter tank went on account | only what went in |
| 6 | A driving job taken in a town (📱 Jobs, first thing in her own driveway): the pickup lay hundreds of metres off any street | "Get back on the highway first", as it always was with friends |
| 7 | Driving DOWN the lap (the far carriageway) every job was laid out for the other side: the fare waited behind her, a payphone she could never reach held all other offers back, the Fixer's tail could not be shaken off | pickups, drop-offs, payphones, the hall, the tail are ahead of her on her own side |
| 8 | A cab fare climbing in: the car rolled backwards at 9 mph | it stands still |
| 9 | Self-driving switched on going down the lap: the car turned round in the road; adaptive cruise and the draft saw nobody ahead | they work both ways |
| 10 | In a police car going down the lap she pulled over somebody behind her on the other side | somebody ahead of her |
| 11 | Two of her cars in the impound, both paid from the Map: the second payment wiped out the first, the coins were gone and the car stayed there | each payment is its own; Tuvia brings one after the other |
| 12 | The highway's gas pumps did nothing on a second visit, or with any warrant on file | they fill, every time |
| 13 | A flat tire followed her into the next car, also into another car of the same kind | a flat stays with its car |
| 14 | Mendel's garage took the coins once and then never offered again for new dents | he does |
| 15 | A test drive taken off the wrong way wasn't missed by the dealer | it is |
| 16 | "Go there" to her own house and the doors on the map were shut for as long as an old warrant was on file | only while somebody is after her |
| 17 | Shmuel's wanted car and his drop-off always lay up the lap, behind her when she drove down | ahead of her, on her side |
| 18 | Nobody could ever be a judge at the desk (the rung was always read as 0); the class and the clerk's shift kept their camera and their case after she walked out | fixed |
| 19 | The Parking Challenge: "Hold E to unlock" got her out of the car | it unlocks; that hold is used up |
| 20 | The Parking Challenge: ❚❚ › Leave while she stood in the START box began level 1 again half a second later, over and over | it stays left till she pulls out and in again |
| 21 | Pressed against the far fence in the fields the speedo said 75 mph while the car stood | it says 0 |
| 22 | The crash scene (and any cutscene straight from driving) began by looking up an empty road, or at the last scene's place, for a second and a half | it begins with what the lens sees and turns to the shot |
| 23 | A helicopter trip cut off in the air (the game closed, the title) or a machine that wouldn't start: the 260 coins were gone | he owes her that same trip, free. Never coins (e767d8357 gave coins back: with a discount or a card that made coins out of nothing; don't land that commit) |
| 24 | Asking for a vending spot with a warrant on file: at the precinct nothing happened at all, the courthouse didn't mind | both say no, in their own words |
| 25 | If a script broke in the middle of an arrest, court, booking, the cell, a sentence or a walk-out, she sat there for good (⏭ too; only the title helped) | every scene ends its own way: taken in, postponed or the verdict runs its course, on to the cell, out but still wanted, served, outside. Nothing paid before a verdict (`lawbroke`) |
| 26 | Pulled over with a suspended license (or drunk): the officer said why, and then "Know why I pulled you over?" | "And do you know what ELSE you did?" |
| 27 | While one of her cars was in the impound, another one she left by the road was never written down as left (it turned up at home by itself), and swapping cars could mark the wrong one as impounded: 60 coins to get back a car nobody took | the law has only the car it has; a save that already holds such a car gets it back home at load, free (it alone has neither a reason nor a day; checked in every version since 11-27) |
| 28 | For as long as an old warrant lay on file (weeks): the PS5 controller flashed police red and blue, the college never held her graduation, Ima never rang before Shabbos on the road, the ad for one more build said "busy" | only while somebody is after her right now (`ctx.law.hunted`). The controller's light: changed by reading, no controller here to look at |
| 29 | The lunch cart on a phone: the stick, JUMP and ROLL lay on the three dishes, upright and sideways (seen by hunter 3) | they step aside while she serves |
| 30 | Sal's test drive began with the "pulling in" scene when she had come to him on foot | she just drives off |
| 31 | A robbery, a cameo or a job's call could start in the middle of Sal's (or the Tushla's) test drive | one thing at a time, as with Uncle Refael's |
| 32 | A robbery, a cameo or a job's call could start in the middle of her race against the clock or photo hunt (and of a game with friends) | one thing at a time |
| 33 | At the DMV: she paid Mendy 25 for his certificate, but it only counted once he had finished whispering; leaving or reloading during his line ate the coins | it counts the moment she pays (`dmv/office.js`; check in `dmvcert`, red before) |
| 34 | Marshal Dooley: his check was paid (45) but counted only after his thank-you; a reload in between ate it | it counts the moment she pays (`feds/marshals.js`; check in `fedsmarshal`, red before) |
| 35 | At every police stop on the highway the row of road coins stayed: the officer walked through them and one hung in front of his face, as big as a wheel | not drawn round her car while a scene plays there, back right after, none taken (`feel/coinsaway.js`; check in `feel`, red before) |
| 36 | After every dive out of a moving car she stood up, and then spun three times through the asphalt (only her shoes stuck out) | she stays on her feet (`streets/jack.js`; check in `streets`, red before) |
| 37 | Every time she rolled out of Paint & Pray the camera sat in the booth's roof for half a second: a yellow wall over the whole screen | the scene's own camera follows her until there is room behind her (`streets/paint.js`; check in `streets`) |
| 38 | On an upright phone a rider's line was cut off ("To the wedding — STEP O…") and the bubbles on the road had lost their little tails | two lines, whole, with the tail (`roadevents/common.js`; check in `roadevents`) |
| 39 | A loose ♂ stood in Fabio's lines at the salon beside the drawn icon (and wherever an icon is joined with ♂ / ♀) | swapped as one (`core/icons.js`; check in `icons`) |
| 40 | Story, upright phone: Heshy and Avigail talk to her at the roadside and nobody saw them: both stood off the sides of the picture | over her shoulder: she, they and Avigail's smoking car are in it (`journey/story.js`; check in `journey`) |
| 41 | Story: Ima's and Avigail's lines beside her car ran off the edge of an upright screen ("Two hands on the") | the bubble slides over so the line is whole (`journey/story.js`) |
| 42 | Driving a borrowed police car she pulls somebody over, and the car she stopped was never in the picture: the scene looked backwards, at nothing | from behind her cruiser on to the car in front (`law/bust.js`; check in `rides`, upright and sideways) |
| 43 | "The Parking Challenge is at the the Oy Vey-sis rest area" | "at the Oy Vey-sis" (`parking/index.js`) |
| 44 | A wreck's scene on an upright phone (a third of all wrecks): the furious driver stood on the very edge, his line cut in half, and she wasn't in the picture; the ambulance came up unseen | over her shoulder: she, he, his whole line, the ambulance (`core/frame.js`, `cameos/crash.js`, `er.js`; check in `cameos`) |
| 45 | In the emergency room Nurse Tammy's lines came with the doctor's face and the doctor's with a strange woman's | everybody's own face (`cameos/er.js`; check in `cameos`) |
| 46 | Officer Krupnik and Velvel at the roadside, upright phone: off the side of the picture | the money hunter fixed the same thing first (`underworld/deal.js`): theirs is kept, mine taken out |
| 47 | The little portrait beside the words: her own speech bubble was in it, a white sheet across her face (any room) | bubbles are left out (`core/portrait.js`; check in `clothes`, red before) |
| 48 | On the street Shloime, Toby and Fayge spoke with the face of whoever walked past, a baby's too | a passer-by's face is no longer guessed in a crowd: a drawing instead (`core/portrait.js`; check in `family`) |
| 49 | Blending in with the school line on an upright phone: only the girls in the picture, Lulu off the edge | she is in it (`community/by.js`; check in `community`) |
| 50 | Viewing a house: the camera looked at the tree over the FOR SALE sign, Lulu behind it | another hunter fixed the same scene at the same time, for every house and the upright phone: theirs is kept, all of mine is taken out again |
| 51 | A patient in bed talked with a picture of the blanket | their face, from above (`core/portrait.js`) |
| 52 | Under a dark evening sky the face beside the words was a black square | its own little lamp there too (`core/portrait.js`) |
| 53 | "The file" and lines nobody says (signs, phones) came with the face of whoever stood near; the realtor and a promotion too | none, or the right one (`portrait.js`, `corporate`, `careers/engine.js`, `realestate`) |
| 54 | "Buy a pickle (1 coins)" | "Buy a pickle · 1" with the coin (`cityhall/data.js`) |
| 55 | Out of the airport hotel in the morning: one flat grey screen, no Lulu, until she was walked away blind (the lens stood inside the leaning glass front) | she stands on the carpet, the lens stops at the glass (`hotel/index.js`, `airport/index.js`; check in `hotelwake`, red before) |
| 56 | Avigail's wedding, narrow phone: "(bestie seating)" ran under the pause button | on its own line (`foot/wedding.js`; by eye not yet) |
| 57 | The board on her own hangar: the two lines were painted into each other | one under the other (`power/jetstand.js`; by eye) |
| 58 | Chaverim at the roadside, upright phone: the man who fixes her car worked off the edge of the picture, she sat there alone | both in it (`community/help.js`; check in `calls`, red before) |
| 59 | On foot with her own car right behind her, looking all the way up: the lens was inside the car, now and then a seat or a door filled the whole screen | the car isn't drawn while the lens is in it (`feel/lensincar.js`; check in `feel`, red before) |
| 60 | Dovid & Bubbe's arcade without credits: she presses at a machine and nothing happens. The answer ("the card machine's by the door") was said by Dovid behind her back, and what somebody out of the picture says is never drawn. The same at every ✋ in every room whose answer comes from somebody she isn't looking at | the direct answer to her ✋ is always shown, at the edge on their side (`interiors/engine.js`, `fx.js`; check in `arcade`) |
| 61 | A friend keeps watch in town and leaves the group right after her crime paid: the friend's 20 % was held back and never came back | it's hers at once (`partners/lookout.js`; check in `crimefriends`, red before: 8 of 10); the same car flagged down a second time counts as a new flag (`partners/index.js`; read, not played) |
| 62 | Caught on foot beside her own car: the officer walked through the car and stood in its seat, she was walked through it and through the cruiser's hood, and on an upright phone her hood filled the picture | both walk round (`law/roundcar.js`, `law/arrest.js`), the lens stands where neither the car nor a wall is in the way; check in `arrestfix`, red before; by eye on the highway (3 places) and on Ocean Parkway |
| 63 | (red on main) her sideways phone, in through the passenger door: the lens swung 0.63 m a frame, over its own 0.6 limit | the swing is a touch slower (`core/camera.js` ARC_MPS); `camgarage` green again |
| 64 | Into the shul: she stood in the middle of the room with her back to it, looking at the way out (the door's place was only known after she'd been put down) | in from her own door, the shul before her (`shul/room.js`; check in `shul`); all 116 rooms measured, no other does this |
| 65 | Gumballs, soda, coffee, ice pops, the jukebox: "1... — a classic." (the *clink* and the coin are taken out of a bubble, the number stayed) | the lines say what she got (`shops/rooms.js`, `shops/makoletprops.js`, `lanes/index.js`) |
| 66 | The sock man on Agrippas: a red sock hung down the middle of his face in the talk box | their own cart is left out of their picture (`gone/stage.js`; check in `weavejlm`, red before) |
| 67 | Coney's rides: riders with green faces, red hands (the shirt's color dyed the whole figure), her own ride and the coaster | only the shirt is dyed (`coneypark/kit.js` shirts; check in `worksride`; by eye) |
| 68 | Down in Tunkel's cellar: the ladies' skirts came through their aprons, a dark triangle in the middle of the picture | the apron hangs over the skirt (`kugel/cellar.js`; by eye) |
| 69 | Every visit to the fund's floor, the regulator, the pet show left something on the graphics card (30 meshes and a sign, 11 and a sign, the animals), the prison camp a fence texture | gone with the room (`finance/stage.js`, `animals/show.js`, `fedprison/camp.js`; 100 rooms in and out four times each: what still grows is 1 to 3 small things in all, then level; check in `leaksrooms` for the show, red before) |
| 70 | Out of the theater (the comedy, the gala, the cinema, a gallery opening) while they clap: the audience went on, loud, over the street and the title | quiet when she's out of the door (`broadway/sound.js`; check in `broadway`; found by listening for what still sounds on the title after 90 test files: nothing else did) |
| 71 | Paint & Pray's roll-up door was a whisper, and `soundmix` red by chance about every third time (−47 to −51 dB, the limit is −50) | 2.5 dB louder (`streets/common.js`) |
| 72 | Careers: the lost boy's face in the talk box was a red balloon, Bubbe Raizy's was her bun | their faces (`core/portrait.js`, `careers/scene.js`; check in `careerspics`, red before) |
| 73 | Caught at somebody's front door with a tree by it: the tree in front of her, the officer behind its trunk | the lens and he keep clear of trees, posts and stands (`law/roundcar.js`; check in `homes`) |
| 74 | Ima at the stove, a clerk at a shelf, anybody who only turns their head to her: their face in the talk box was the back of it, for the whole conversation (one picture is kept 25 s) | the picture is taken from where the head looks (`core/portrait.js`; check in `icons`, red before) |
| 75 | Mr. Tunkel bends over the table with the kugel: in the talk box the wallpaper over his shoes, his ear in the corner | the picture follows a head that bends (`core/portrait.js`; by eye, eight faces in `kugel`) |
| 76 | The camera button pressed twice: "Far chase" over the view through Lulu's eyes, always the name before (the signs stood in line); music off and on again the same | the sign up is replaced (`hud.js` toast `last`, `app.js`; check in `atmos`; measured before: 7 presses, 6 wrong names) |
| 77 | Two people talking under a banner, the phone on its side: the older line was moved up over the newer one and lay across the banner's words | beside it where there's room (`foot/bubbles.js`; check in `bubbletail`, red before) |
| 78 | Knocked out, the phone on its side: the stars round her head twinkled through the words "BACK ON YOUR FEET" | a rising floater starts under the banner, as it does under the news lines (`foot/bubbles.js`; check in `bubbletail`, red before) |
| 79 | Hitting a cop on foot: "BONK!" lay across "A cop's after you, RUN!", neither could be read | two rising words at one spot make room for each other (`foot/bubbles.js`; check in `bubbletail`, red before) |
| 80 | Somebody looking down at their work when the talk began (Sergeant Mizrahi at his papers) was the top of their head in the little portrait, for the whole talk | they lift their head for that one picture (`core/portrait.js`; check in `icons`, red before) |
| 81 | The radio's card, the phone on its side: the station's name and the 📱 key showed through its words | those two step aside while the card is up, it says both itself (`hustle/ui.js`; check in `hustle`, red before) |
| 82 | Three lines at once near the top of a sideways screen: one lay half under another, neither could be read. A line nobody sees (the calm budget) also pushed the others about | the older one goes wherever there is room beside all the newer ones, or waits unseen; a hidden line takes no room (`foot/bubbles.js`; check in `bubbletail`, red before) |
| 83 | Driving with a controller on a sideways phone, gadgets bought: the news ("Chase cam", "+50") was read through the rocket and shield chips, and half of "LULU FM" looked out over them | the news stands beside the chips; the small words step aside while a chip is over them (`hud.js`; check in `garage`, red before) |
| 84 | A drawn noise in the dialogue box ("BEEEEP!" at the court's metal detector) covered the speaker's name and the first words | it pops over the box (`core/showit.js`; check in `showit`, red before) |
| 85 | Sukkos in Midwood: 24 of 59 front-yard sukkahs stood in or under a tree, the trunk in the doorway; sitting inside she was behind it | each takes a clear spot in the same yard, all 59 still there (`seasons/places.js`; check in `seasons`) |
| 86 | The Greenhouse, the phone on its side: the talk with Yanky was filmed from inside a bush, half the picture was leaf | the plants belong to the room now, so the camera steps round them (`appschool/room.js`; check in `computerschool`, red before) |
| 87 | Scrubbing the crates in Jerusalem, the phone on its side: her head was cut off at the eyes | she fits (`iltrouble/scrub.js`; by eye) |
| 88 | Serving her sentence, the phone on its side: the plaque, the bar and her own words stood over the two of them, nobody was seen doing the time | the plaque is in the corner, the lens closer (`law/ui.js`, `law/jail.js`; check in `law`, red before) |
| 89 | On foot, sideways, thumb buttons: news stood half behind her own words, "−14 medical bill" with its number hidden | at the edge, there are no pedals up there on foot (`style3d.css`; check in `radiobadge`, red before) |
| 90 | Chez Fabio, sideways: the caption lay across the card's title, with the same words the card says; Avigail's porch showed "\*knock knock knock\*" with the stars | the card says it alone; plain words (`cameos/salon.js`, `cameos/avigail.js`; by eye) |
| 91 | Drifting (or tailgating) right after a WHEELSPIN: "DRIFT · BLUE" with "a hair too early" still under it | a new name clears the old small line (`moves/common.js`; check in `moves`, red before) |
| 92 | Driving on a sideways phone, a long hint ("EXIT ONLY…", "Uncle Refael's: get out and walk up…") lay across her car | it stands low, between GET OUT and the buttons (`hud.js`; check in `radiobadge`, red before) |
| 93 | A driver's or the parking attendant's words lay on the road sign ("Brooklyn 1.9 mi") | every bubble keeps under the sign, as the ones on foot did (`hud.js`; check in `radiobadge`, red before) |
| 94 | Two passers-by could wave with the same word ("Shalom!") within half a minute | not what somebody else just said (`homes/crowd.js`; `calm` caught it once, by chance) |
| 95 | JFK arrivals: the people with signs held their arms out at the chest while the signs hung in the air above them, two half behind each other ("LOMO? (THE TALL ONE)") | the signs are in their raised hands, side by side (`airport/terminal.js`, `terminal-crowd.js`; check in `awaytrip`, red before) |
| 96 | The arcade's prize counter, sideways: a prize's long name lay on her coins; the app handbook wrote "store...." | smaller letters for a long name (`arcade/play.js`; check in `arcade`, red before); one dot (`apps/workshop.js`) |
| 97 | On foot, sideways: a text from Ima at the left, and somebody's words over the end of it ("the bent one. Where…") | the words stand beside it (`hud.js` bubbleSpot; check in `bubbletail`, red before) |
| 98 | The bank crew's parts: the line broke right after "(", the hand alone on the next one | "Crack the vault: ✋ at the vault, inside" (`heist/crew.js`; by eye not yet) |
| 99 | Every road sign on the highway had its two posts in FRONT of the board, through the letters ("MAZELATI: HAN -BUILT IN MONSEY, I ALY") | behind it (`world.js`; check in `dealers`, red before) |
| 100 | At her own front door she walked right through Ima and Dina, two heads in one | she stops beside them, the door stays in reach (`foot/index.js`; check in `home`, red before) |
| 101 | The nurse's bandage game, upright with thumbs: "WRAP 2 / 3" lay behind the walk stick | the ring stands above it (`careers/bedside.js`; by eye) |
| 102 | Landing the helicopter on a sideways phone: "Stick: hold it over the H" lay on the H itself, at every landing spot | with no ✋ up the hint stands low, between the stick and the other buttons (`hud.js` dockPrompt; check in `radiobadge`, red before) |
| 103 | Hiding from a cop in the school line, sideways: the panel and the card "blend into the line" (she was in it already) covered her and the girls | the card goes when she's in, the panel stands at the left (`community/by.js`; check in `community`, red before) |
| 104 | Arriving in a town, sideways: the WELCOME card lay on the top of a text ("Your license is SUSPENDED", from nobody) | the text stands under the card (`hud.js`; check in `bubbletail`, red before) |
| 105 | Driving into a town, sideways: that WELCOME card lay on the speedometer too | it ends before it (`style3d.css`; check in `radiobadge`, red before) |
| 106 | The phone, "On my screen": "Delivery: THE NOSH PIT0.3 mi", with the icon twice, once alone over the words | the words apart, the icon once, one line (`hud.js` awayList, `phone/onscreen.js`; check in `hudaway`, red before) |
| 107 | In a room: a new line came up on top of the one before ("...hello?" across the owner's words) and slid off it in half a second | it comes up in its free place (`interiors/fx.js`; check in `artpass`, red before) |
| 108 | With friends on the road: the "Day 1 +25" chip lay on the title and first name of the party's board | it goes under the board (`meta/progress.js` dockStreak; check in `lookpass6drive`, both ways up, red before) |
| 109 | Tzvika's shop in the shuk: the big picture of "Dead-ish Sea Mud" was a bottle of nail polish, the one of "Bomba" a red bag of chips | the pack itself, as on its tile (`shops/card.js`, `purpose/goods.js`; check in `purpose3pics2`, red before) |
| 110 | The phone shop, 7 Pro Max Ultra with a trade-in: the old and the new price together stuck out over the tile | another hunter's smaller type (landed first), and if it is still too wide today's price alone (`shops/card.js` askFit; check in `phonestore2`, red before) |
| 111 | A barn by the highway: she drove a metre and a half into its wall, could stay stuck in there, and the rescue moved her 4 m | she stops at the wall: a solid is now looked at from as far as it is wide (`core/driving.js`; check in `unstuck`, red before) |

The gowns (bride, detective, judge, the Shabbos coat: upside down, wide at the waist and narrow at the hem) were given to `ci/glowup6` (models), who rebuilt them on that branch.

Found and given to the hunter whose area it is: cinema till (the job row throws), the Commission's tip check, a missing "near the Kotel", robberies inside party games.



**A test I broke myself:** `airport-stage3` was red on main since my fix 6 landed (it started taxi rides from a town's street, which fix 6 forbids; for players nothing was wrong, JFK is on the highway). Two others mended the test at the same time; theirs is kept.

**A gap in my own playing, found 2026-12-26 00:00 UTC:** in a test page about 35 features only turn on when they are named (`enable=all` is not enough: abroad, bank, buzz, careers, dmv, feds, fedprison, finance, party, pets, phonestore, power, purpose, react, robbery, scandal, secrets, soldiers, tamper, trade, yacht ...). Everything I played by hand and with the robot before that was without them. The test files name what they need, so their results stand. From here on every feature is named. Robot since then, all named, three screen sizes: about 5,200 random actions (highway, home, jail, court, crashes, phone): no error, nothing stuck, and in the last 1,300 no "undefined", "NaN" or unfilled {word} on the screen.

Reloads: 31 at random moments (driving, on foot, a few in rooms; three screen sizes), the whole save compared before and after: coins the same every time, nothing lost.

Cross-checks over the whole game's code (without `space`), all clean unless a fix above says otherwise: services and members that don't exist, events and event fields nobody sends, states that don't exist, exports, hooks nobody runs, badges and counters nobody counts, {placeholders} nobody fills, delayed actions that don't check whether she is still there.

Checked across the whole game and found in order (26 Dec): what still sounds on the title and on the road after 90 test files (only no. 70); 100 rooms in and out four times, what stays on the graphics card (no. 69);
a wallet of 98,765,432 coins on a 360x640 phone (66 pictures); a spelling list over every line a player can read (330 odd words, all Yiddish, sounds or on purpose); keys and fingers held while the window, the phone or the app goes away.

Left open, given to `ci/glowup6` (renderer): a party race's countdown over plain blue. While the race's shaders are made the game draws nothing and the last picture stays (`core/warm.js` hold). If the canvas is resized in that time it is emptied, and stays empty until the hold ends (up to ~6 s). Seen in every `party-grid` picture, where the test's own picture tool does the resizing; AUTO graphics does the same calls when it slides the resolution (`app.js` applyGfxPending), which was not caught happening. Wanted: that change waits until the hold is over. Its neighbour was seen once and never again: a new start on a badly overloaded machine with her car on black and no road yet.

Left open, seen in the last pictures, after the code was frozen for the last test run:

- In the woods past Lakewood's last street, sideways: right after she passes a thick trunk the camera is squeezed between it and her back, and her hair fills the picture until she walks on (`foot/jump.js` camClip: a trunk of 0.8 m or more is a wall; picture `qa3-lakewood-edge` at 844x390).
- On the lost tour in Jerusalem a café parasol close to the camera can cover half the picture, and half of her (`purpose3pics2-tc-tour-following`). Nothing makes a parasol see-through there.

## Every feature folder
"auto:" = the test files of the feature, driven by their own steps on an upright phone (390x844), and I looked at the pictures; not my own fingers.

| feature | how it was played, what was found |
|---|---|
| abroad | auto: 4 of its tests played on an upright phone (abroad, abroadjoin, abroadjoinhome, abroadmp), 48 pictures looked at; 1 sideways with the thumb buttons on |
| accounts | auto: 2 of its tests played on an upright phone (accounts, accountsfriends), 12 pictures looked at; 1 sideways with the thumb buttons on |
| adspend | auto: 2 of its tests played on an upright phone (adspend, adspendmp), 4 pictures looked at |
| airport | auto: 3 of its tests played on an upright phone (airport, airport-stage3, airport-terminal), 55 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| alive | auto: 8 of its tests played on an upright phone (alive, polish1door, polish1pics, polish1skirt …), 52 pictures looked at; 1 of them sideways too; 7 sideways with the thumb buttons on |
| animals | auto: 12 of its tests played on an upright phone (animals, animalscity, animalsherd, animalsherdmp …), 103 pictures looked at; 1 of them sideways too; 2 sideways with the thumb buttons on |
| apps | auto: 8 of its tests played on an upright phone (apps, appsay, appsbuild, appschool …), 83 pictures looked at; 3 sideways with the thumb buttons on |
| appschool | auto: 3 of its tests played on an upright phone (appschool, appschoolgrove, appschoolroom), 13 pictures looked at |
| arcade | auto: 4 of its tests played on an upright phone (arcade, arcade2, arcade3, arcadetouch), 115 pictures looked at; 3 of them sideways too; 4 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| arrivals | auto: 1 of its tests played on an upright phone (arrivals), 4 pictures looked at |
| artblock | auto: 6 of its tests played on an upright phone (artblock, artblockcheck, artblockcloth, artblockoff …), 20 pictures looked at; 1 sideways with the thumb buttons on |
| atmos | by eye: night rain, noon fog, night snow, dusk rain, up and down the lap: played, nothing wrong; 2026-12-26: weather + hours, picture by picture: nothing wrong |
| bank | auto: 18 of its tests played on an upright phone (bank, bankcards, bankcrew, bankcrew3 …), 133 pictures looked at; 1 of them sideways too; 9 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| banter | auto: 1 of its tests played on an upright phone (banter), 26 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| bigidea | auto: 7 of its tests played on an upright phone (bigidea, bigideaagainst, bigideapals, bigideapermit …), 39 pictures looked at; 2 sideways with the thumb buttons on |
| bigjobs | 2026-12-26: its getaway tests + pictures: nothing wrong |
| bigshot | auto: 5 of its tests played on an upright phone (bigshot, bigshotfry, bigshotpay, bigshotshop …), 53 pictures looked at; 2 of them sideways too; 5 sideways with the thumb buttons on |
| bossnap | auto: 6 of its tests played on an upright phone (bossnap, bossnapbad, bossnapleft, bossnappace …), 39 pictures looked at |
| broadway | auto: 5 of its tests played on an upright phone (broadway, broadwayspeed, broadwaystage2, broadwaytalk …), 12 pictures looked at |
| bugreport | auto: 1 of its tests played on an upright phone (bugreport), 6 pictures looked at; 1 sideways with the thumb buttons on |
| bunker | auto: 8 of its tests played on an upright phone (bunker, bunkerart, bunkerdrill, bunkerdrill2 …), 50 pictures looked at; 2 of them sideways too; 7 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| buzz | auto: 2 of its tests played on an upright phone (buzz, buzzhabit), 20 pictures looked at; 2 sideways with the thumb buttons on |
| calm | auto: 1 of its tests played on an upright phone (calm), 5 pictures looked at |
| cameos | every one by hand with a pause and keys mashed (porch, ride, salon, ER, wreck): 22; 2026-12-26: picture by picture (salon, ER, porch): 39 |
| cameras | driven past on Ocean Parkway, twice in her own car (a ticket each time) and once in a stranger's (a flash, no ticket): nothing wrong. The ladder after it only read |
| campus | auto: 5 of its tests played on an upright phone (campus, campusjobs, campuslab, campusrooms …), 1 pictures looked at; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| carcare | by hand on a Tuesday: the wash, the body shop, tires, the muffler, Gas & Gossip: in, one Back, out; three crashes = three dents: played, nothing wrong |
| cardoors | 2026-12-26: its tests + pictures: nothing wrong |
| careers | auto: 39 of its tests played on an upright phone (careers1, careers2, careersadvisor, careersbcba …), 206 pictures looked at; 10 sideways with the thumb buttons on |
| cars | by hand with the impound: 11 |
| casino | auto: 7 of its tests played on an upright phone (casino, casinobd, casinobj, casinocr …), 72 pictures looked at; 7 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| chopper | by hand: a chase on the stairs, pause and phone in the air, a reload in the air: 23 |
| cinema | auto: 4 of its tests played on an upright phone (cinema, cinemadice, cinemaspeed, cinemastar), 3 pictures looked at |
| cityhall | auto: 5 of its tests played on an upright phone (cityhall, cityhall2, cityhall3, cityhall4 …), 51 pictures looked at; 1 of them sideways too; 4 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| clothes | auto: 2 of its tests played on an upright phone (clothes, clothesjfk), 18 pictures looked at; 2 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| coach | auto: 3 of its tests played on an upright phone (coach, coachfriends, coachride), 15 pictures looked at; 2 sideways with the thumb buttons on |
| comedy | auto: 2 of its tests played on an upright phone (comedy, comedyfriends), 11 pictures looked at |
| community | auto: 2 of its tests played on an upright phone (calls, community), 48 pictures looked at; 2 sideways with the thumb buttons on |
| computer | auto: 15 of its tests played on an upright phone (computer, computerbag, computerbooks, computerevidence …), 186 pictures looked at; 9 of them sideways too; 11 sideways with the thumb buttons on |
| coney | auto: 15 of its tests played on an upright phone (coney, coneyfriends, coneyleaks, coneylife …), 79 pictures looked at; 2 of them sideways too; 4 sideways with the thumb buttons on |
| coneypark | auto: 7 of its tests played on an upright phone (coneypark, coneyparkmp, coneyparkmp2, coneyparkpad …), 67 pictures looked at; 2 of them sideways too; 3 sideways with the thumb buttons on |
| connect | auto: 1 of its tests played on an upright phone (connected), 6 pictures looked at; 1 sideways with the thumb buttons on |
| corporate | auto: 4 of its tests played on an upright phone (corporate, corporate2, corporate3, corporate4), 0 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| crime | 2026-12-26: pictures: nothing wrong |
| deadsea | auto: 4 of its tests played on an upright phone (deadsea, deadseapals, deadseashabbos, deadseatouch), 20 pictures looked at; 1 of them sideways too; 4 sideways with the thumb buttons on |
| dealers | self-driving, cruise, test drive by hand: 9, 15; 2026-12-26: cards, tablet, showroom: nothing wrong |
| decor | auto: 1 of its tests played on an upright phone (decor), 12 pictures looked at; 1 sideways with the thumb buttons on |
| dina | auto: 1 of its tests played on an upright phone (dina), 50 pictures looked at; 1 sideways with the thumb buttons on |
| dinner | auto: 1 of its tests played on an upright phone (dinner), 8 pictures looked at |
| dmv | by hand: suspended on a job (no stop, right) and without one: the stop, a pause in it, the arrest, a reload in the cell: 26. The office played whole on an upright phone (number, chair, fee, test, pause in it, booking, reload, road test in the bay): 33 |
| drlulu | auto: 3 of its tests played on an upright phone (drlulu, drlulumore, drlulustories), 32 pictures looked at; 2 of them sideways too; 3 sideways with the thumb buttons on |
| dualsense | only its test pad here: light bar, triggers and the speaker need a real controller |
| earn | auto: 3 of its tests played on an upright phone (earnjobs, earnshifts, earnvalet), 8 pictures looked at; 3 sideways with the thumb buttons on |
| estate | auto: 2 of its tests played on an upright phone (estate, estateall), 9 pictures looked at |
| evil | auto: 7 of its tests played on an upright phone (evil, evilends, evilmore, evilrest …), 98 pictures looked at; 6 of them sideways too; 7 sideways with the thumb buttons on |
| exits | Mendel, rest areas by hand: 14; 2026-12-26: picture by picture by day + night: nothing wrong |
| family | auto: 1 of its tests played on an upright phone (family), 4 pictures looked at; 1 sideways with the thumb buttons on |
| farm | auto: 4 of its tests played on an upright phone (farm, farmhold, farmloft, farmmp), 14 pictures looked at; 1 sideways with the thumb buttons on |
| fedprison | auto: 2 of its tests played on an upright phone (fedprison, fedprisonyard), 20 pictures looked at; 2 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| feds | the state line by hand: a bank job over the line, back over it, a dive just before it: played, nothing wrong. The Line Office, the box, the marshals, the audit: looked at picture by picture on an upright phone: 34, 35 |
| feel | 2026-12-26: 35 |
| finance | auto: 3 of its tests played on an upright phone (finance7, financepics, financerooms), 18 pictures looked at; 2 sideways with the thumb buttons on |
| foot | out and in at 20 awkward spots: 19; 2026-12-26: pictures: nothing wrong |
| fresh | by its test (`webfresh`); an update landing in the middle of a real run on a phone can't be tried here |
| friends | auto: 6 of its tests played on an upright phone (friends, friendscars, friendsjoin, friendsride …), 39 pictures looked at; 1 sideways with the thumb buttons on |
| fuel | by hand (dry, reverse, borrowed, can, pumps twice, warrant) + robot: 1-5, 12 |
| gala | auto: 1 of its tests played on an upright phone (gala), 0 pictures looked at |
| gallery | auto: its room: every ✋ (up to 12 a room) broken off and tried again |
| garage | cars left, swapped, borrowed, a reload at each step (Midwood, the far shoulder): 27; 2026-12-26: missiles, shield, spray, picture by picture: nothing wrong |
| gone | auto: 3 of its tests played on an upright phone (gone, gonehome, gonejlm), 20 pictures looked at; 1 of them sideways too; 3 sideways with the thumb buttons on |
| goodfor | auto: 1 of its tests played on an upright phone (goodfor), 0 pictures looked at |
| guys | auto: 2 of its tests played on an upright phone (guys, guysjobs), 4 pictures looked at; 2 sideways with the thumb buttons on |
| hands | auto: 8 of its tests played on an upright phone (hands, handsgetaway, handskinds, handspad …), 48 pictures looked at; 1 of them sideways too; 8 sideways with the thumb buttons on |
| heist | auto: 1 of its tests played on an upright phone (heist), 40 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| highlife | auto: 7 of its tests played on an upright phone (highlife, highlifeevening, highlifepenthouse, highlifeplaces …), 62 pictures looked at; 7 sideways with the thumb buttons on |
| highwaylook | 2026-12-26: its test: nothing wrong |
| homes | auto: 1 of its tests played on an upright phone (homes), 24 pictures looked at; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| horizon | 12-26, six places on the lap, noon to night, upright: fine |
| hotel | auto: 3 of its tests played on an upright phone (hotel, hotel2, hotelwake), 64 pictures looked at; 1 of them sideways too; 3 sideways with the thumb buttons on; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| houseitems | auto: 1 of its tests played on an upright phone (houseitems), 6 pictures looked at |
| hungry | auto: 6 of its tests played on an upright phone (hungry, hungryfriends, hungryhands, hungrytable …), 49 pictures looked at; 1 sideways with the thumb buttons on |
| hustle | by hand, every job up and down the lap: 6-8 |
| ilbeach | auto: 4 of its tests played on an upright phone (ilbeach, ilbeachpals, ilbeachpaper, ilbeachparty), 18 pictures looked at; 4 sideways with the thumb buttons on |
| ilhotel | auto: 1 of its tests played on an upright phone (ilhotel), 44 pictures looked at; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| ilstreet | auto: 1 of its tests played on an upright phone (ilstreet), 0 pictures looked at |
| iltrouble | auto: 4 of its tests played on an upright phone (iltrouble, iltroublecake, iltroublenames, iltroublework), 36 pictures looked at; 2 of them sideways too; 4 sideways with the thumb buttons on |
| impound | by hand, two cars held: 11 |
| install | auto: 1 of its tests played on an upright phone (install), 2 pictures looked at; 1 sideways with the thumb buttons on |
| insure | auto: 3 of its tests played on an upright phone (insure, insurespot, insurestop), 0 pictures looked at |
| interiors | auto: 5 of its tests played on an upright phone (interiors, roomdress, roomlight, roomsign …), 88 pictures looked at; 2 of them sideways too; 1 sideways with the thumb buttons on; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| ipo | auto: 1 of its tests played on an upright phone (ipo), 3 pictures looked at |
| jerusalem | auto: 6 of its tests played on an upright phone (gonejlm, jerusalem, jlmdo, jlmlook …), 156 pictures looked at; 6 sideways with the thumb buttons on |
| jewels | auto: 5 of its tests played on an upright phone (jewels, jewelscrook, jewelsmoney, jewelsstreet …), 2 pictures looked at; 1 sideways with the thumb buttons on |
| journey | 2026-12-26: story whole, picture by picture upright: 40, 41 |
| km101 | auto: 1 of its tests played on an upright phone (km101), 0 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| kugel | auto: 1 of its tests played on an upright phone (kugel), 96 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| landlady | auto: 1 of its tests played on an upright phone (landlady), 12 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| landmarks | 2026-12-26: its test + pictures: nothing wrong |
| lanes | 2026-12-26: bowling, picture by picture upright: nothing wrong |
| latelulu | auto: 3 of its tests played on an upright phone (latelinks, latelulu, lateways), 0 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| law | by hand in chases, court and jail on an upright phone, four reloads in the cell (same charges, same bail) + robot: 10, 25 |
| life | auto: 3 of its tests played on an upright phone (life, life2, life3), 48 pictures looked at; 3 of them sideways too; 3 sideways with the thumb buttons on |
| looktest | auto: 1 of its tests played on an upright phone (looktest), 2 pictures looked at; 1 sideways with the thumb buttons on |
| lottery | auto: 1 of its tests played on an upright phone (lottery), 10 pictures looked at; 1 sideways with the thumb buttons on |
| lulu | auto: 3 of its tests played on an upright phone (lulu, luluskeleton, newlulu), 10 pictures looked at; 3 sideways with the thumb buttons on |
| manhattan | auto: 3 of its tests played on an upright phone (manhattandrive, manhattangelt, manhattanground), 0 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| market | auto: 1 of its tests played on an upright phone (market), 16 pictures looked at; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| memory | auto: 1 of its tests played on an upright phone (memory), 18 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| meta | auto: 1 of its tests played on an upright phone (meta), 38 pictures looked at; 1 sideways with the thumb buttons on |
| misrad | auto: 4 of its tests played on an upright phone (misrad, misradarrive, misradchair, misradstation), 10 pictures looked at; 4 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| missing | auto: 11 of its tests played on an upright phone (missing, missingboard, missingfeds, missinglook …), 66 pictures looked at; 3 of them sideways too; 11 sideways with the thumb buttons on |
| moves | draft and drift with the autopilot: 9; 2026-12-26: every move, picture by picture: nothing wrong |
| multiplayer | auto: 2 of its tests played on an upright phone (mpworld, multiplayer), 28 pictures looked at; 2 sideways with the thumb buttons on |
| native | auto: 1 of its tests played on an upright phone (native), 4 pictures looked at; 1 sideways with the thumb buttons on |
| netping | auto: 1 of its tests played on an upright phone (netping), 2 pictures looked at; 1 sideways with the thumb buttons on |
| nozoom | auto: 1 of its tests played on an upright phone (nozoom), 2 pictures looked at; 1 sideways with the thumb buttons on |
| onegame | auto: 2 of its tests played on an upright phone (flow, onegame), 28 pictures looked at; 1 of them sideways too; 2 sideways with the thumb buttons on |
| oneinch | auto: 1 of its tests played on an upright phone (oneinch), 22 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| onpaper | auto: 3 of its tests played on an upright phone (onpaper, onpaperpaths, onpapertouch), 30 pictures looked at; 1 of them sideways too; 3 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| openworld | the solo time trial and photo hunt: 32 |
| outwork | auto: 5 of its tests played on an upright phone (outworkboat, outworkfilm, outworkparade, outworksky …), 0 pictures looked at |
| parking | by hand (box, unlock, leave, out of the car): 19, 20 |
| partners | 12-26, two pages on the local relay (`crimefriends`), its pictures upright, the code read: no. 61 |
| party | auto: 6 of its tests played on an upright phone (party, partyfoot, partyhang, partyheist …), 110 pictures looked at; 6 sideways with the thumb buttons on |
| perks | auto: 1 of its tests played on an upright phone (perks), 10 pictures looked at; 1 sideways with the thumb buttons on |
| pets | auto: 5 of its tests played on an upright phone (pets, petskit, petsmp, petspics …), 372 pictures looked at; 5 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| phone | auto: 6 of its tests played on an upright phone (phone, phoneaudit, phonestore, phonestore2 …), 100 pictures looked at; 4 sideways with the thumb buttons on |
| phonestore | auto: 3 of its tests played on an upright phone (phonestore, phonestore2, phonestore3), 40 pictures looked at; 3 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| pins | auto: 1 of its tests played on an upright phone (pins), 6 pictures looked at; 1 sideways with the thumb buttons on |
| places | auto: 2 of its tests played on an upright phone (places, places2), 48 pictures looked at; 1 of them sideways too; 2 sideways with the thumb buttons on |
| play | auto: 3 of its tests played on an upright phone (play, playershops, playgate), 54 pictures looked at; 1 of them sideways too; 3 sideways with the thumb buttons on |
| playershops | auto: 1 of its tests played on an upright phone (playershops), 5 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| power | auto: 2 of its tests played on an upright phone (power, powerjet), 26 pictures looked at; 2 sideways with the thumb buttons on |
| props | auto: 2 of its tests played on an upright phone (propsanim, propsbag), 0 pictures looked at |
| purpose | auto: 7 of its tests played on an upright phone (purpose1, purpose2, purpose2c, purpose3court …), 104 pictures looked at; 7 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| qtrain | auto: 5 of its tests played on an upright phone (qtrain, qtraincar, qtrainfriends, qtrainstops …), 5 pictures looked at |
| react | auto: 1 of its tests played on an upright phone (react), 16 pictures looked at |
| realestate | auto: 6 of its tests played on an upright phone (realestate, realestatefriends, realestatego, realestatehome …), 26 pictures looked at; 1 of them sideways too; its room: every ✋ (up to 12 a room) broken off and tried again |
| regulars | auto: 1 of its tests played on an upright phone (regulars), 8 pictures looked at |
| rental | auto: 1 of its tests played on an upright phone (rental), 7 pictures looked at |
| repairs | 2026-12-26: its test + pictures: nothing wrong |
| richcrime | auto: 1 of its tests played on an upright phone (richcrimeisle), 0 pictures looked at |
| rides | every vehicle by hand (in, trick, out, in, wreck): played, nothing wrong; 2026-12-26: 42 |
| roadevents | every event by hand with an ill-timed get-out, crash, chase or call: played, nothing wrong; 2026-12-26: every event, picture by picture: 38 |
| roadster | by hand, 15 flights at random spots up and down the lap: 21, otherwise nothing wrong |
| robbery | auto: 1 of its tests played on an upright phone (robbery), 12 pictures looked at; 1 of them sideways too; 1 sideways with the thumb buttons on |
| roll | 2026-12-26: its two tests + pictures: nothing wrong |
| route | asked for spots with and without a warrant: 24 |
| ruckus | auto: 2 of its tests played on an upright phone (ruckus, ruckustouch), 1 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| scandal | auto: 2 of its tests played on an upright phone (scandal, scandalher), 4 pictures looked at |
| seasons | auto: 1 of its tests played on an upright phone (seasons), 22 pictures looked at; 1 of them sideways too |
| secretary | auto: 3 of its tests played on an upright phone (secretary, secretaryclerk, secretarywork), 0 pictures looked at |
| secrets | auto: 6 of its tests played on an upright phone (secrets, secrets2, secrets3, secrets4 …), 27 pictures looked at; 1 of them sideways too |
| sem | auto: 1 of its tests played on an upright phone (sem), 13 pictures looked at; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| shabbos | auto: 1 of its tests played on an upright phone (shabbos), 17 pictures looked at |
| sherut | auto: 2 of its tests played on an upright phone (sherut, sherutfriends), 1 pictures looked at |
| shops | auto: 4 of its tests played on an upright phone (shops, shops2, shops2orders, shops3), 44 pictures looked at; 1 of them sideways too; its room: every ✋ (up to 12 a room) broken off and tried again |
| shul | auto: 1 of its tests played on an upright phone (shul), 15 pictures looked at; its room: every ✋ (up to 12 a room) broken off and tried again |
| soldiers | auto: 1 of its tests played on an upright phone (soldiers), 28 pictures looked at |
| stocks | auto: 1 of its tests played on an upright phone (stocks), 3 pictures looked at |
| storefronts | auto: 2 of its tests played on an upright phone (storefrontrefuge, storefronts), 10 pictures looked at |
| streets | by hand (paint booth in a chase with a pause, flat, chop shop): 13, 17; 2026-12-26: picture by picture: 36, 37 |
| subway | auto: 3 of its tests played on an upright phone (subway, subwayfriends, subwaytouch), 4 pictures looked at |
| tamper | by hand: the hold let go, paused, a chase in the middle of it, a reload with three things messed with: played, nothing wrong; 2026-12-26: picture by picture: nothing wrong |
| telaviv | auto: 1 of its tests played on an upright phone (telaviv), 6 pictures looked at |
| timessq | auto: 1 of its tests played on an upright phone (timessq), 0 pictures looked at |
| together | auto: 1 of its tests played on an upright phone (together), 16 pictures looked at |
| town | auto: 4 of its tests played on an upright phone (town, townlaps, towntraffic, towntraffic2), 51 pictures looked at; 1 sideways with the thumb buttons on |
| trade | 2026-12-26: market, customs, Pinter, picture by picture both ways: nothing wrong |
| underworld | by hand, jobs both ways: 7 |
| unstuck | auto: 3 of its tests played on an upright phone (unstuck, unstuck-air, unstuck2), 6 pictures looked at |
| usables | auto: 1 of its tests played on an upright phone (usables), 2 pictures looked at |
| useit | auto: 4 of its tests played on an upright phone (useit, useitbus, useitplay, useitplay2), 32 pictures looked at; 2 of them sideways too |
| vanish | auto: 7 of its tests played on an upright phone (vanish, vanishafter, vanishhands, vanishkeep …), 39 pictures looked at; 1 of them sideways too; 3 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| wallst | auto: 2 of its tests played on an upright phone (wallst, wallststreet), 0 pictures looked at; its rooms: every ✋ (up to 12 a room) broken off and tried again |
| weave | auto: 7 of its tests played on an upright phone (weave, weavedark, weavedrive, weavegone …), 74 pictures looked at; 7 sideways with the thumb buttons on |
| whatsnew | auto: 1 of its tests played on an upright phone (whatsnew), 2 pictures looked at; 1 sideways with the thumb buttons on |
| works | auto: 11 of its tests played on an upright phone (works, workspals, workspower, worksride …), 170 pictures looked at; 7 of them sideways too; 11 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| world | the map's doors with a warrant: 16; 2026-12-26: title in every size + holiday pictures: nothing wrong |
| wrecks | 2026-12-26: picture by picture: nothing wrong |
| yacht | auto: 7 of its tests played on an upright phone (yacht, yachtart, yachtlook, yachtpad …), 3 pictures looked at; 2 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
| yeshiva | auto: 1 of its tests played on an upright phone (yeshiva), 9 pictures looked at; 1 sideways with the thumb buttons on; its room: every ✋ (up to 12 a room) broken off and tried again |
