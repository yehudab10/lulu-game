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

Found and given to the hunter whose area it is: cinema till (the job row throws), the Commission's tip check, a missing "near the Kotel", robberies inside party games.



**A test I broke myself:** `airport-stage3` was red on main since my fix 6 landed (it started taxi rides from a town's street, which fix 6 forbids; for players nothing was wrong, JFK is on the highway). Two others mended the test at the same time; theirs is kept.

**A gap in my own playing, found 2026-12-26 00:00 UTC:** in a test page about 35 features only turn on when they are named (`enable=all` is not enough: abroad, bank, buzz, careers, dmv, feds, fedprison, finance, party, pets, phonestore, power, purpose, react, robbery, scandal, secrets, soldiers, tamper, trade, yacht ...). Everything I played by hand and with the robot before that was without them. The test files name what they need, so their results stand. From here on every feature is named. Robot since then, all named, three screen sizes: about 5,200 random actions (highway, home, jail, court, crashes, phone): no error, nothing stuck, and in the last 1,300 no "undefined", "NaN" or unfilled {word} on the screen.

Reloads: 31 at random moments (driving, on foot, a few in rooms; three screen sizes), the whole save compared before and after: coins the same every time, nothing lost.

Cross-checks over the whole game's code (without `space`), all clean unless a fix above says otherwise: services and members that don't exist, events and event fields nobody sends, states that don't exist, exports, hooks nobody runs, badges and counters nobody counts, {placeholders} nobody fills, delayed actions that don't check whether she is still there.

## Every feature folder
| feature | how it was played, what was found |
|---|---|
| abroad | not yet |
| accounts | not yet |
| adspend | not yet |
| airport | not yet |
| alive | not yet |
| animals | not yet |
| apps | not yet |
| appschool | not yet |
| arcade | not yet |
| arrivals | not yet |
| artblock | not yet |
| atmos | by eye: night rain, noon fog, night snow, dusk rain, up and down the lap: played, nothing wrong; 2026-12-26: weather + hours, picture by picture: nothing wrong |
| bank | not yet |
| banter | not yet |
| bigidea | not yet |
| bigjobs | 2026-12-26: its getaway tests + pictures: nothing wrong |
| bigshot | not yet |
| bossnap | not yet |
| broadway | not yet |
| bugreport | not yet |
| bunker | not yet |
| buzz | not yet |
| calm | not yet |
| cameos | every one by hand with a pause and keys mashed (porch, ride, salon, ER, wreck): 22; 2026-12-26: picture by picture (salon, ER, porch): 39 |
| cameras | driven past on Ocean Parkway, twice in her own car (a ticket each time) and once in a stranger's (a flash, no ticket): nothing wrong. The ladder after it only read |
| campus | not yet |
| carcare | by hand on a Tuesday: the wash, the body shop, tires, the muffler, Gas & Gossip: in, one Back, out; three crashes = three dents: played, nothing wrong |
| cardoors | 2026-12-26: its tests + pictures: nothing wrong |
| careers | not yet |
| cars | by hand with the impound: 11 |
| casino | not yet |
| chopper | by hand: a chase on the stairs, pause and phone in the air, a reload in the air: 23 |
| cinema | not yet |
| cityhall | not yet |
| clothes | not yet |
| coach | not yet |
| comedy | not yet |
| community | not yet |
| computer | not yet |
| coney | not yet |
| coneypark | not yet |
| connect | not yet |
| corporate | not yet |
| crime | 2026-12-26: pictures: nothing wrong |
| deadsea | not yet |
| dealers | self-driving, cruise, test drive by hand: 9, 15; 2026-12-26: cards, tablet, showroom: nothing wrong |
| decor | not yet |
| dina | not yet |
| dinner | not yet |
| dmv | by hand: suspended on a job (no stop, right) and without one: the stop, a pause in it, the arrest, a reload in the cell: 26. The office played whole on an upright phone (number, chair, fee, test, pause in it, booking, reload, road test in the bay): 33 |
| drlulu | not yet |
| dualsense | not yet |
| earn | not yet |
| estate | not yet |
| evil | not yet |
| exits | Mendel, rest areas by hand: 14; 2026-12-26: picture by picture by day + night: nothing wrong |
| family | not yet |
| farm | not yet |
| fedprison | not yet |
| feds | the state line by hand: a bank job over the line, back over it, a dive just before it: played, nothing wrong. The Line Office, the box, the marshals, the audit: looked at picture by picture on an upright phone: 34, 35 |
| feel | 2026-12-26: 35 |
| finance | not yet |
| foot | out and in at 20 awkward spots: 19; 2026-12-26: pictures: nothing wrong |
| fresh | not yet |
| friends | not yet |
| fuel | by hand (dry, reverse, borrowed, can, pumps twice, warrant) + robot: 1-5, 12 |
| gala | not yet |
| gallery | not yet |
| garage | cars left, swapped, borrowed, a reload at each step (Midwood, the far shoulder): 27; 2026-12-26: missiles, shield, spray, picture by picture: nothing wrong |
| gone | not yet |
| goodfor | not yet |
| guys | not yet |
| hands | not yet |
| heist | not yet |
| highlife | not yet |
| highwaylook | 2026-12-26: its test: nothing wrong |
| homes | not yet |
| horizon | 12-26, six places on the lap, noon to night, upright: fine |
| hotel | not yet |
| houseitems | not yet |
| hungry | not yet |
| hustle | by hand, every job up and down the lap: 6-8 |
| ilbeach | not yet |
| ilhotel | not yet |
| ilstreet | not yet |
| iltrouble | not yet |
| impound | by hand, two cars held: 11 |
| install | not yet |
| insure | not yet |
| interiors | not yet |
| ipo | not yet |
| jerusalem | not yet |
| jewels | not yet |
| journey | 2026-12-26: story whole, picture by picture upright: 40, 41 |
| km101 | not yet |
| kugel | not yet |
| landlady | not yet |
| landmarks | 2026-12-26: its test + pictures: nothing wrong |
| lanes | 2026-12-26: bowling, picture by picture upright: nothing wrong |
| latelulu | not yet |
| law | by hand in chases, court and jail on an upright phone, four reloads in the cell (same charges, same bail) + robot: 10, 25 |
| life | not yet |
| looktest | not yet |
| lottery | not yet |
| lulu | not yet |
| manhattan | not yet |
| market | not yet |
| memory | not yet |
| meta | not yet |
| misrad | not yet |
| missing | not yet |
| moves | draft and drift with the autopilot: 9; 2026-12-26: every move, picture by picture: nothing wrong |
| multiplayer | not yet |
| native | not yet |
| netping | not yet |
| nozoom | not yet |
| onegame | not yet |
| oneinch | not yet |
| onpaper | not yet |
| openworld | the solo time trial and photo hunt: 32 |
| outwork | not yet |
| parking | by hand (box, unlock, leave, out of the car): 19, 20 |
| partners | 12-26, two pages on the local relay (`crimefriends`), its pictures upright, the code read: no. 61 |
| party | not yet |
| perks | not yet |
| pets | not yet |
| phone | not yet |
| phonestore | not yet |
| pins | not yet |
| places | not yet |
| play | not yet |
| playershops | not yet |
| power | not yet |
| props | not yet |
| purpose | not yet |
| qtrain | not yet |
| react | not yet |
| realestate | not yet |
| regulars | not yet |
| rental | not yet |
| repairs | 2026-12-26: its test + pictures: nothing wrong |
| richcrime | not yet |
| rides | every vehicle by hand (in, trick, out, in, wreck): played, nothing wrong; 2026-12-26: 42 |
| roadevents | every event by hand with an ill-timed get-out, crash, chase or call: played, nothing wrong; 2026-12-26: every event, picture by picture: 38 |
| roadster | by hand, 15 flights at random spots up and down the lap: 21, otherwise nothing wrong |
| robbery | not yet |
| roll | 2026-12-26: its two tests + pictures: nothing wrong |
| route | asked for spots with and without a warrant: 24 |
| ruckus | not yet |
| scandal | not yet |
| seasons | not yet |
| secretary | not yet |
| secrets | not yet |
| sem | not yet |
| shabbos | not yet |
| sherut | not yet |
| shops | not yet |
| shul | not yet |
| soldiers | not yet |
| stocks | not yet |
| storefronts | not yet |
| streets | by hand (paint booth in a chase with a pause, flat, chop shop): 13, 17; 2026-12-26: picture by picture: 36, 37 |
| subway | not yet |
| tamper | by hand: the hold let go, paused, a chase in the middle of it, a reload with three things messed with: played, nothing wrong; 2026-12-26: picture by picture: nothing wrong |
| telaviv | not yet |
| timessq | not yet |
| together | not yet |
| town | not yet |
| trade | 2026-12-26: market, customs, Pinter, picture by picture both ways: nothing wrong |
| underworld | by hand, jobs both ways: 7 |
| unstuck | not yet |
| usables | not yet |
| useit | not yet |
| vanish | not yet |
| wallst | not yet |
| weave | not yet |
| whatsnew | not yet |
| works | not yet |
| world | the map's doors with a warrant: 16; 2026-12-26: title in every size + holiday pictures: nothing wrong |
| wrecks | 2026-12-26: picture by picture: nothing wrong |
| yacht | not yet |
| yeshiva | not yet |
