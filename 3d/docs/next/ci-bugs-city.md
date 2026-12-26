# ci/bugs-city: bug hunter 4 of 7 (Manhattan, Coney Island, the trains, the shows, the offices, the rich evenings)

Fixes only. How I play: a real browser at 390x844 and 844x390 with real taps, plus an automatic player that walks every ✋, every dialog choice and
every mini-game, the least-used first, and reports crashes, rooms that stay busy and modes that "back" does not end.

## Found and fixed

1. **The tunnel toll**: she paid, stood there half a minute (a phone call), the arm came down and that lane never took her money again. A paid lane now stays open while she is in it.
2. **The tunnel toll**: the other car at the plaza could appear inside her car and drive through it, and her paid arm became "his" (a toll-evasion notice though she paid). It now comes up ahead of her and waits behind her.
3. **The Dent**: "Something else…" at Zelig's counter crashed, so nobody could ever get the job there or buy the letter for the sign.
4. **The Dent**: "starts in 1 minutes".
5. **The Schmaltz**: GET UP while the cast had her up on the stage left her standing in the line, unable to move, with no button, until the number was over.
6. **The Schmaltz**: for 40 seconds after a show the window (and the half-price booth) sold seats, up to 180 coins, to the show that had just ended.
7. **The Schmaltz**: a question left open too long (sit down / Bluma's "tonight's show") moved the clock past the curtain, or sat her down on a seat of a show that was gone.

8. **Cut short in the middle** (the title screen, taken home, arrested, a friend's warp): a room's own waiting promise never comes back then, so whatever it had put up stayed. `scripts/tests3d/cutshort.js` (new: one row a scene).
   - the Dent: after a shift or a film shoot broken off, a phone had **no walking stick** any more, anywhere, until the page was loaded again; its three big buttons stayed too
   - the Schmaltz: her part on stage or the short of her own show broken off left the three dance keys (◄ E ►) on top of every screen, and the theater's clock stood still at the bus's private show
   - careers: a class, a session in the Learning Lab, a window or office shift broken off never ended: she stayed "on shift", no other job could begin (`K.indoor`); the clipboard stayed on the screen
   - the finance desks: the sheet and the trader's SHOUT! button stayed
   - a seat's hint ("clap · get up") stayed at the bottom of the street
   - the engine now says `interior:leave` whenever a room goes, however; two files had listened for that word and nobody ever said it. 20 more clean-ups that only ran when she walked out by the door (auction, insurance, Dr. Lulu, the pet show, JFK's lines, the gallery's hanging, the mirror…) listen to it now.
9. **Keyboard**: every "back" hint said "Esc" (51 places: get up, walk off, step away), but Esc opens the pause menu; Backspace is the key. The hints say Backspace.
10. **The shows on a desktop**: the words of the play lay on top of the controls' hint and of "E Sit here".
11. **Photo mode on a desktop**: the line with the controls lay behind the panel; Done said Esc (Backspace is the key).
12. **The arcade**: taken out in the middle of a cabinet game, its scoreboard stayed on every screen and a phone had no walking stick and no ✋ (another area's file, same mistake as 8).
13. **A chase**: the red "COP CHASING" banner stayed over a room she ducked into; it comes back on the street.
14. **Coney Island's booths and the arcade**: the street's sign showed through the scoreboard on a phone.
15. **Her pet**: with it beside her in a room, then arrested or taken home from the menu, it stayed behind in a room that was gone, and never walked with her again until the page was loaded anew.
16. **The will's sheet at City Hall**: taken out of the room while reading it, it stayed on every screen.
17. **Cards out on the street** (naming the yacht, the note at the wall, a plaque, the car dealers): the title screen with the card open left the question hanging, and the person who asked (Mr. Knotkin) was "busy" until the page was loaded again.
18. **Leaving in the middle of a talk on the street** (the title screen, taken home): the person talking went on with the next line over PLAY's buttons, or on her own porch in the new run, with a price on it. The talk ends where she left it.
19. **Moti in the Kumquat lot and Mr. Feldman at his depot** moved twice a second, in jerks.
20. **The parade**: said yes to twice while the cars were still coming (a slow phone), the first parade stood on Avenue K for good.
21. **The Learning Lab** (behavior technician, BCBA): saying goodbye and at the write-up she stood on the toy train and inside a small chair.
22. **The farms**: a tree between the lens and her filled the whole screen; its leaves thin out now, as the towns' do.
23. **Shpilkis's back table**: the card players floated 40 cm over their stools; and a shift's clock broke onto a second line of its chip.
24. **A chair or a person in the camera's way in a room**: things drawn many times all went at once. One seat in the way and all 180 of the Schmaltz were gone, its audience sitting in the air; one customer at the Dent, and all of them. Somebody made of parts lost only the body: at City Hall's comment night a neighbour was two arms and two legs. Only the one in the way goes now, and goes whole.
25. **The mayor, the realtor and the broker** stood right through their own chairs. They sit.
26. **A stranger's name** in the next seat of the coaster (a ride with somebody not in her group) was wider than the phone.
27. **Going public on the phone**: the market said no in its own code words ("No — lockup.", "No — till."). It says it in sentences.
28. **People sitting on nothing**: Malky at Hatzalah's radio, Shira at her desk in the dorm, Bubbe at a simcha, Geula at Tel Aviv's city hall (no chairs at all); Zaidy on the beach (his chair was left out on a slow phone); Lenny and Big Moe in the lock-ups and three passengers in the TKA lounge, up to half a metre over their seats. Test `seats` (new): in each of those rooms whoever sits, sits on something.
29. **The Gevaldik Grill**: money in with the cousin, out of the door before the cheque, back to the same table, and he asked again, as often as she liked, with odds slightly in her favour. Each of the three asks once a dinner (`highlifeevening`).
30. **Bar stools** (the hotel's, the bowling alley's): she sat with her lap through the top. **The yacht's bed and both its sofas' end seats** threw her off after a blink (a long thing only let go if its middle was near). In the prison's visiting room the ✋ was for the agent's own chair, with him in it: gone, and no seat offers itself any more while somebody sits there. **The pool's loungers**: her feet came out underneath (`seats`).
31. **The casino's host** turned see-through while he was the one talking to her at the private table.

32. **Shut on Yom Tov, but the door said Shabbos.** On a weekday Yom Tov (Pesach, a Tuesday) some 35 shut doors, signs and people said "Closed for Shabbos". Now they say Yom Tov, and Yom Kippur on Yom Kippur; the subway's ticket booth and the hotel's pool too (`seasons/restword.js`; Israel already had its own). Check in `seasons`.
33. **"Opens tomorrow" on the first day of a two-day Yom Tov.** It doesn't open tomorrow. The door now names the first real day; a day-and-night shop says "opens after Yom Tov". Check in `storefronts`.
34. **The Sunday farmers' market stood on a Yom Tov Sunday.** It rests now. (No check of its own: only read and changed.)
35. **Coney's gulls and ship ran a thousand times too fast.** The clock counts milliseconds and was read as seconds: 18 of 22 gulls changed their post within 1.2 seconds, the ship crossed the horizon in about a second. Now 1 of 22, and the ship takes its 20 minutes. Check in `coneylife`.
36. **At JFK with friends, the planes had the same mistake with the party's clock.** Found by reading and shown with a made-up party clock, not with two real players. Check in `airport`.

37. **Three knocks on the door were one thump** (Lulu with a mustache, the bedroom): the sound's delay was handed over and ignored. Now they come one after the other. (Changed by reading; nobody has listened to it.)

38. **Brooklyn Kollege was open on Yom Tov and Shabbos**, the only one of Midwood's 166 doors (tried one by one on Simchas Torah), with everything else in careers at rest. Now its door says so and she stays outside. Check in `careerskollege`.

39. **Mrs. Shtark was "he".** Selling a secret to her: "Mrs. Shtark told everyone where he got it"; asking her for hush money: "your name next to his"; and a broker's voice about Mrs. Lefkowitz: "when his order hits". The lines take any name now. Check in `scandalrules`.

40. **Shabbos in Israel came at the wrong hour on a phone outside New York** (playing offline; online it was right). Israel's clock was "this phone's clock + 7 hours": in Jerusalem the shuk was shut on Friday morning and OPEN on Shabbos at noon; in Los Angeles it stayed shut into Saturday night. It asks for Jerusalem's real time now, which also puts right the weeks in spring and autumn when the difference isn't 7 hours. Shown with a phone set to Jerusalem, Los Angeles and New York. Check in `jerusalem`.
41. **Coney's hot-dog stand was shut under the noon sun**, and the clocks on the boardwalk told another time than her phone: Coney asked the real hour, every other place asks the sky's. Check in `coneylife`. The same in Costless's window (night outside at noon) and the arcade's birthday party (only between 11 and 6 by the real clock): changed the same way, no check of their own.

42. **Mr. Klinger, who rings the bell at the Exchange, was never in the picture** while she talked with him: he stands on a balcony above it. The picture goes up to him now, upright and sideways, and comes back. Check in `wallst`.

43. **"When's the viort?"** (twice): a vort. The only slip a spell check over all the game's words found.
44. Tests that were wrong, not the game: `stocks` counted nine companies at the Exchange; since SCHLEP-X there are ten, and all ten fit on the board. It was red on main.

45. **Her own Broadway show, paid for and gone:** the coins left first, then she played the whole opening, and only then was the show written down. The app shut or a call in between, and there was neither show nor coins. The night is kept now: "It's my opening night" at the producer's. With her in the lead it goes on without her, half as good as it could be, so a bad night can't be played over. Check in `broadwayown`. (From the road hunter.)
46. **The graduation had no confetti:** it called for something that doesn't exist. (From the town hunter.)

47. The bank's window: the coin and the bank pictures, "On you" and "In the bank" stood in the middle over a number on the left (the computer's bookkeeping program has a style by the same name, and it reached the bank too) → label and number stand together again.
48. The pet store's titles were written in the phone shop's orange, spread-out lettering (same cause: one style name in two shops) → the pet store's own look.
49. The electric cars' card lost its own small print style (two pieces of style were filed under one name; the game takes only the first) → both are there. `platform` now checks every feature's styles for both mistakes.
50. "1 coins" in the works' boxes, the mailboxes, Gelt Street's collect line and an evil shop's till → "1 coin". "You're inside An apartment on the second floor" on the phone's map → "an apartment".

51. The golden toilet said "Good morning" at midnight, and Ima's line about the last coach home came by the phone's clock (both asked the phone what time it is) → they go by the sky outside, like everybody else.

52. The neighbors' chat after a break-in: "Someone was IN THEIR HOUSE. With a pepper." (the game's own short word for the pepper spray; the same for the leaf blower and the rubber chicken) → the thing by its name.

53. In the gallery the painter's name was never readable on an upright phone ("THE CARP IN THE BATHTUB, THURSDAY · …") → the title is whole, and the painter is named in the words.
54. The kugel cellar: "That's 1 plates.", the egg stand: "1 eggs", the car dealer: "1 little kisses on the paint" → one plate, one egg, one little kiss.

55. **With a controller, ☰ / OPTIONS in the pause menu pressed the highlighted row instead of going on:** with a thumb on the stick the highlight wanders, and ☰ on "Title screen" ended the drive → ☰ opens the menu and ☰ closes it, whatever is highlighted.

56. **A pushed stick swallowed buttons in every menu** (the held stick steps on and on, and the ✕ / ○ / Esc of the same picture was lost; on a slow phone nearly every one) → buttons first.
57. **Walking up to somebody with the stick pushed, the highlighted answer ran down by itself** (the pause menu did the same) → a stick pushed since before counts from her next push.

58. Her laptop's screen stayed dark while the desk was see-through. Another hunter had fixed it at the same time; theirs is the one that stays.
59. Test `robbery5b` was red since December 25 (it files an insurance claim without a room, and a repair had come to need one) → green. Players weren't affected.

60. ☰ from Settings, Controls and "Stuck?" under the pause menu switched the highlighted setting → it goes on with the game (as no. 55).
61. Baking in her own shop went on by the real clock while the game was paused (☰, or a phone call: she came back to a one-star bake), and taps behind the menu counted → the oven waits with her. Check in `playershops`.
62. The job at the cinema: a phone call while she threads the film threw her out of the booth, and a quarter of the shift's pay was gone → only the time she plays counts. Check in `cinemajob`.
63. The pose job in Times Square: a touch on ☰ (or on "Keep playing") during "three, two, one" struck the pose, a spoiled picture → only touches on the picture count. Check in `timessqhustle`.
64. From the helicopter over Manhattan the tunnels' roads lay on the river, dark, out to the haze (seen by hunter 5) → the river is whole from the air. Check in `choppercloud` reads the picture.
65. Whoever flew into Manhattan and then joined a friend at home in Midwood was put down 468 km from her (since December 25: Manhattan stands at no exit, and its street's metre was counted as 33 laps) → she lands beside her. Check: `doorexits-friends`, red in the night run, green again.
66. After a flight or a train ride straight from one town into another (Manhattan, Coney) the map had "you are here" anywhere on the loop, and the pins' distances were off: her street's own metre was taken for the highway's → she is where she left the road, Midwood's exit. The root of 65. Check in `choppercloud`.

## Seen, not fixed

- How the last two passes work: `cut` = every test file of the area plays its feature, and at three to five points in the middle she is taken home: can she walk, is anything left on the screen, did anything throw. `fidget` = the same files while the game is paused, the phone comes out and goes away and the screen is turned at random moments: their own checks must hold.
- Speech bubbles of two passers-by can lie on each other for a second on a busy sidewalk (plaza, boardwalk).
- Midwood walked at 180 random spots of its streets on a phone held upright: the camera never sat behind a wall (the back yards behind the houses can't be walked into).
- A table at a family's supper sometimes shows a slab of floor over it in the test machine's software graphics (a corner of the floor exactly level with the lens). Real graphics chips cut that off cleanly; nobody can know from here without a phone.
- How 24, 25, 28 and 30 were found, in up to 97 rooms (about 20 need a story running and were not entered): a ray down from everybody's hips and feet, on low pictures; is somebody inside a thing, on low and on high; the feet of the people met at up to 60 spots each on the streets of Midwood, Lakewood, Coney and Manhattan (nothing). In the oldest rooms (the bar, the school, the hospital, the bank, the courthouse, the market) the ray found no floor at all, so nothing is known about them from it. Conversations through the lens: 138 on an upright phone (all rooms but the last few), 152 on one held sideways; the only weak one was Mr. Klinger (no. 42). Her own seats: 58 chairs, stools, benches, sofas and beds with a ✋ (91 rooms gone through), does she reach it and stay (a first round had missed everything after the greenhouse, where the computer stops the clock).
- Reloading the page in the middle of a feature: 56 moments in 28 stories. No coin lost or paid twice, she walks again each time. (Three times +25 after PLAY: the first day's bonus she hadn't had yet.)
- Prices on answers against what leaves or enters her wallet: 91 stories so far, but only 116 answers with a number in them were ever pressed. What didn't match was looked at by hand: menus paid together at the end, half down, too poor to buy. No wrong price among them.
- Every ✋ in 96 rooms pressed once (640 presses): each one answers. The way it was measured misses about one silent ✋ in seven. Not in it: the rooms that need a story running, and the prison camp.
- Not a bug: "home" out of the private jet leads to Israel when she really is in Israel.
- City Hall, the DMV and the courthouse work on Shabbos and Yom Tov. No document says they shouldn't, so it is left as it is: the owner's word.
- Read for the whole game, nothing wrong: every event somebody waits for has a sender and brings what the listener needs; every badge counts something that is really counted; every button drawn is wired; every place a map button names exists.
- Every ✋ on the streets of Midwood, Lakewood and Manhattan (Midwood's and Lakewood's 185 shop doors one by one, on a Tuesday): each one answers. Coney (8 at once), Tel Aviv (1) and Jerusalem (11) too.
- Which doors open on Shabbos and on Yom Tov (Midwood, Lakewood, Manhattan): only the police, the courthouse, the hospital, the shul, the yeshiva, City Hall and the DMV.
- **New Year's Eve, live:** the whole game with a New York clock from 11:58 pm on December 31 over midnight in Times Square: the count, the ball, 2027 on every screen, no error. Reopened on January 1, 2 and 3: the streak goes on 1, 2, 3, 4, each day paid once.
- A linter and a type checker over all of `3d/js`: no name that isn't defined, no function missing from another module, no text asked for that no list has. The one real slip they showed is no. 37.
- Read for the whole game, nothing wrong: 69 questions that cost something, closed without an answer (nothing is bought); 11 lists whose rows change (each row does what it says); things counted per frame instead of per second; moments saved by the clock that restarts with every reload.
- The H on the yacht's roof works (`ctx.yacht.pad`, test `chopperyacht`). An earlier version of this list said it didn't: a line that called for something nobody had was left over, and it's gone.
- 93 clock-sensitive test files of the city, the money and Israel, run on a phone set to Jerusalem (they always ran on London time): 92 green, the one red was no. 44.
- By the real clock on purpose, left as it is: "Go to bed" or "Take a nap" at her own bed, the guests at her door in the evening, the farmers' market (Sundays 8 to 3).
- The directions people give ("the Dent, on Avenue L"), compared with the street the place stands on: all true in Midwood.
- Code that a phone other than the newest can't run (Safari's gaps, dates written its way): none found by reading. Not tried on a real older iPhone.
- **Saves from older versions:** the game as it was on December 8 was played by its own tests, and what it had saved (houses, a shop, impounded cars, loans, City Hall bills, apps) was opened in today's game: the phone's pages and every ✋ in 90 rooms, no error. What each feature starts a new save with was also compared over 14 versions since November 6: everything added later is filled in for an old save.
- **A rich save** (450,000 coins, five cars, three houses, a shop, a dog, a yacht, a helicopter, shares, two jobs, a warrant): every ✋ in 90 rooms and all her phone pages, no error, no number cut off.
- **A phone held sideways (844 × 390):** every ✋ and the first answers of every conversation in 90 rooms: nothing cut off or outside the screen.
- **The smallest phone (320 × 568):** the same pass. Only names over a speech box and a few ✋ labels end in "…" there; every answer can be read and pressed.
- The city's other 206 test files on a phone set to Los Angeles: all green (two needed a second run on a quiet machine).
- Going in and out of the same room: police 26 times, 44 other rooms five times each; the graphics memory stays level.
- Can she get to every ✋, and is it the one that's offered there? The floor of 85 rooms walked in steps of 22 cm and the game's own choice asked at each: none out of reach, none always hidden behind another one. (The airport, the hotel, the beach and the yeshiva are bigger than what one walk measures, so only partly.)
- **Another app in the middle of a story** (a call, a message; away for 1½, 10 or 90 minutes, then on): the test files of the stories, played with that in between. It found 61 and 62. Every other red was looked at: the test's own timing or its own clock.
- **Shabbos coming in in the middle of a story:** the same way. Nothing wrong.
- **Only a controller** (a pretend one; walking, ✋, answers, ☰, phone) through about 60 rooms with the rich save: she never got stuck.
- `drluluhands` is red now and then on main since December 26: a joiner's town is left and entered again when the host sits at an exit that town doesn't have. The host in the test uses such a number; hunter 6 knows.
- A phone that blocks storage altogether: the game starts, she walks, no error (nothing is kept, of course).
- Tests that were red in the night run and aren't bugs: `ruckusfly` (starting a food fight is a crime, an officer came and took her in: the test now keeps the officers off), `artblock` (the notice boards on the pavement are solid now and come a moment later), `ilshops` (the page never reloaded: GitHub's browser lost its place), `gfx` (green alone), `computermake` (the pretend writer was done before the slow machine had her up from the computer: it waits for her now), `houseswalk` (zeidy sits in his armchair, and a seat with somebody in it doesn't offer itself any more: the test allows that, and only that), `qtrainleaks` (it doesn't hang, it was too long: a smaller picture, half the time, the same things counted).
- **Joining a friend from one place to another**, two pages, the ways there the game has: Midwood, Manhattan, Coney, Lakewood, and Lakewood a lap further on, nine pairs: always beside her, at most two laps apart by the numbers and shown at the same spot.
- The city's test files once more after everybody's landings of December 26: 65 of 66 main files and all 110 others green; the one red was the test `artblock` (above).

## Every feature

| feature | played how | found |
|---|---|---|
| manhattan | tunnel toll in every order; the two streets by the automatic player at 3 sizes | 1, 2 |
| timessq | the plaza by the automatic player, 3 sizes, 5 rounds; New Year's Eve live over midnight; ☰ in the pose job | 63 |
| broadway | office, usher, seat, called up, her part, cut short; 3 sizes | 5, 6, 7, 8, 10, 24 |
| cinema | tickets, seat, get up at once, the job, cut short; 3 sizes; a phone call in the booth | 3, 4, 8, 10, 24, 62 |
| comedy | seat, two drinks, heckling, her five minutes, cut short | 10 |
| subway | halls, platforms, cars by the automatic player: six rounds from three stations | nothing |
| qtrain | a ride cut short at five moments, both ways | nothing |
| coney | the whole beach by the automatic player; the gulls and the ship by the clock; the stand by the sky's hour | 35, 41 |
| coneypark | coaster, wheel, herring race, bagels, prizes: really ridden, broken off at the walk, in the queue, on the ride | 14, 26 |
| artblock | walked on medium quality, upright-sideways phone size, both sidewalks, day and night | nothing |
| wallst | every room by the automatic player, with interruptions | 25 |
| stocks | read: orders, dividends, accounts | nothing |
| finance | the desks' talks; cut short; the lines that take a client's name | 8, 39 |
| ipo | read; the phone page against a relay on this machine | 27 |
| corporate | its room by the automatic player, broken off in the middle, begun again | nothing |
| campus | its rooms by the automatic player, broken off, begun again; the lab, the leak and the keynote read; cut at three points | 19 |
| secretary | read the desk and the clerk; fidget; reloaded in the middle | nothing |
| bossnap | played by the automatic player; cut at three points; fidget | nothing |
| scandal | every way with real taps, four fast taps, no coins, sorry, make it right, the days after, Shabbos | 39 |
| highlife | dinner, table, places: cut at two points; the whole evening read; read the evening line by line | 29 |
| bigshot | shop, suit, pay: cut at three points | nothing |
| bigidea | street, permit, ways: cut | nothing |
| works | the plans, the ride, the towns' lots by finger; read | nothing |
| adspend | cut; read all but the studio | nothing |
| cityhall | its room broken off, begun again; comment night; every picture on a phone | 24, 25 |
| outwork | read; the boat's green faces repeated a line; the parade | one word, 20 |
| careers | Learning Lab; indoor shifts cut short; every picture on a phone, upright; the Kollege's door and the farmers' market on Yom Tov | 8, 21, 23, 34, 38 |
| gallery | its room by the automatic player, broken off in the middle, begun again | nothing |
| gala | the whole evening by the automatic player, upright | nothing |
| yacht | its room by the automatic player, broken off in the middle, begun again; its bed and sofa | 30 |
| jewels | the shop by the automatic player, broken off, begun again; trays and doors read | nothing |
| richcrime | its room by the automatic player, broken off in the middle, begun again | nothing |
| hungry | seven stages of the evening by the automatic player | nothing |
| dinner | the whole dinner by the automatic player | nothing |
| evil | every scheme that would start, by the automatic player | nothing |
| abroad | only the general passes above |  |
| accounts | only the general passes above |  |
| airport | the planes in a party | 36 |
| alive | only the general passes above |  |
| animals | only the general passes above |  |
| apps | only the general passes above |  |
| appschool | only the general passes above |  |
| arcade | squirt game cut short; automatic player; the party's hour | 12, 41 |
| arrivals | only the general passes above |  |
| atmos | only the general passes above |  |
| bank | only the general passes above |  |
| banter | only the general passes above |  |
| bigjobs | reloaded in the middle | nothing |
| bugreport | only the general passes above |  |
| bunker | only the general passes above |  |
| buzz | only the general passes above |  |
| calm | only the general passes above |  |
| cameos | only the general passes above |  |
| cameras | only the general passes above |  |
| carcare | only the general passes above |  |
| cardoors | only the general passes above |  |
| cars | only the general passes above |  |
| casino | talks through the lens, reload in the middle | 31 |
| chopper | the flight into Manhattan | 64 |
| clothes | only the general passes above |  |
| coach | only the general passes above |  |
| community | only the general passes above |  |
| computer | only the general passes above |  |
| connect | only the general passes above |  |
| crime | only the general passes above |  |
| deadsea | only the general passes above |  |
| dealers | read: the cards on the street; reloaded in the middle | 17 |
| decor | only the general passes above |  |
| dina | only the general passes above |  |
| dmv | only the general passes above |  |
| drlulu | only the general passes above |  |
| dualsense | only the general passes above |  |
| earn | only the general passes above |  |
| estate | reloaded in the middle | nothing |
| exits | only the general passes above |  |
| family | only the general passes above |  |
| farm | its trees on a phone | 22 |
| fedprison | its seats | 30 |
| feds | only the general passes above |  |
| feel | only the general passes above |  |
| foot | a chase and a door | 13 |
| fresh | only the general passes above |  |
| friends | only the general passes above |  |
| fuel | only the general passes above |  |
| garage | only the general passes above |  |
| gone | only the general passes above |  |
| goodfor | only the general passes above |  |
| guys | only the general passes above |  |
| hands | only the general passes above |  |
| heist | reloaded in the middle | nothing |
| highwaylook | only the general passes above |  |
| homes | Midwood on foot at 180 spots, upright; a supper as a guest |  |
| horizon | only the general passes above |  |
| hotel | bed, chair, booths, stools, loungers | 28, 30 |
| houseitems | only the general passes above |  |
| hustle | only the general passes above |  |
| ilbeach | only the general passes above |  |
| ilhotel | only the general passes above |  |
| ilstreet | only the general passes above |  |
| iltrouble | only the general passes above |  |
| impound | only the general passes above |  |
| install | only the general passes above |  |
| insure | only the general passes above |  |
| interiors | left in the middle of 40 rooms | 8, 24 |
| jerusalem | the clock, on phones set to three places | 40 |
| journey | only the general passes above |  |
| km101 | only the general passes above |  |
| kugel | only the general passes above |  |
| landlady | only the general passes above |  |
| landmarks | only the general passes above |  |
| lanes | its seats | 30 |
| latelulu | the will's sheet broken off; the knocks | 16, 37 |
| law | only the general passes above |  |
| life | only the general passes above |  |
| looktest | only the general passes above |  |
| lottery | only the general passes above |  |
| lulu | only the general passes above |  |
| market | the window | 41 |
| memory | only the general passes above |  |
| meta | only the general passes above |  |
| misrad | everybody in the room | 28 |
| missing | only the general passes above |  |
| moves | only the general passes above |  |
| multiplayer | the coaster beside a stranger | 26 |
| native | only the general passes above |  |
| netping | only the general passes above |  |
| nozoom | only the general passes above |  |
| onegame | only the general passes above |  |
| oneinch | only the general passes above |  |
| onpaper | only the general passes above |  |
| openworld | only the general passes above |  |
| parking | only the general passes above |  |
| partners | only the general passes above |  |
| party | only the general passes above |  |
| perks | only the general passes above |  |
| pets | a dog into her house, taken out in the middle; reloaded in the middle | 15 |
| phone | only the general passes above |  |
| phonestore | only the general passes above |  |
| pins | only the general passes above |  |
| places | the roadside rooms: everybody in them | 28 |
| play | photo mode on a desktop | 11 |
| playershops | read: the depot; reloaded in the middle; paused while baking | 19, 61 |
| power | read: the plaque's card | 17 |
| props | only the general passes above |  |
| purpose | the simcha | 28 |
| react | only the general passes above |  |
| realestate | the office | 25 |
| regulars | only the general passes above |  |
| rental | only the general passes above |  |
| repairs | only the general passes above |  |
| rides | only the general passes above |  |
| roadevents | only the general passes above |  |
| roadster | only the general passes above |  |
| robbery | only the general passes above |  |
| roll | only the general passes above |  |
| route | only the general passes above |  |
| ruckus | only the general passes above |  |
| seasons | which doors open on Shabbos and Yom Tov | 32, 33 |
| secrets | only the general passes above |  |
| sem | everybody in the rooms | 28 |
| shabbos | only the general passes above |  |
| sherut | only the general passes above |  |
| shops | reloaded in the middle | nothing |
| shul | only the general passes above |  |
| soldiers | only the general passes above |  |
| storefronts | 185 doors one by one, on a Tuesday and on Yom Tov; doorbells | 32, 33 |
| streets | only the general passes above |  |
| tamper | only the general passes above |  |
| telaviv | only the general passes above |  |
| together | only the general passes above |  |
| town | only the general passes above |  |
| trade | reloaded in the middle | nothing |
| underworld | only the general passes above |  |
| unstuck | only the general passes above |  |
| usables | every seat in every room | 30 |
| useit | only the general passes above |  |
| vanish | only the general passes above |  |
| weave | only the general passes above |  |
| whatsnew | only the general passes above |  |
| world | only the general passes above |  |
| wrecks | only the general passes above |  |
| yeshiva | only the general passes above |  |
