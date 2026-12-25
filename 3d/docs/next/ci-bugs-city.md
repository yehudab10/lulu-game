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

## Seen, not fixed

- Speech bubbles of two passers-by can lie on each other for a second on a busy sidewalk (plaza, boardwalk).
- Not a bug: "home" out of the private jet leads to Israel when she really is in Israel.

## Every feature

| feature | played how | found |
|---|---|---|
| manhattan | tunnel toll in every order; the two streets by the automatic player at 3 sizes | 1, 2 |
| timessq | the plaza by the automatic player, 3 sizes, 5 rounds | nothing |
| broadway | office, usher, seat, called up, her part, cut short; 3 sizes | 5, 6, 7, 8, 10 |
| cinema | tickets, seat, get up at once, the job, cut short; 3 sizes | 3, 4, 8, 10 |
| comedy | seat, two drinks, heckling, her five minutes, cut short | 10 |
| subway |  |  |
| qtrain |  |  |
| coney | the whole beach by the automatic player | nothing |
| coneypark |  |  |
| artblock |  |  |
| wallst | every room by the automatic player, with interruptions | nothing |
| stocks |  |  |
| finance | the desks' talks; cut short | 8 |
| ipo |  |  |
| corporate | its room by the automatic player, broken off in the middle, begun again | nothing |
| campus | its room by the automatic player, broken off in the middle, begun again | nothing |
| secretary |  |  |
| bossnap |  |  |
| scandal |  |  |
| highlife |  |  |
| bigshot |  |  |
| bigidea |  |  |
| works | its room by the automatic player, broken off in the middle, begun again | nothing |
| adspend |  |  |
| cityhall | its room by the automatic player, broken off in the middle, begun again | nothing |
| outwork | read; the boat's green faces repeated a line | one word |
| careers | Learning Lab; indoor shifts cut short | 8 |
| gallery | its room by the automatic player, broken off in the middle, begun again | nothing |
| gala | the whole evening by the automatic player, upright | nothing |
| yacht | its room by the automatic player, broken off in the middle, begun again | nothing |
| jewels | its room by the automatic player, broken off in the middle, begun again | nothing |
| richcrime | its room by the automatic player, broken off in the middle, begun again | nothing |
| hungry |  |  |
| dinner |  |  |
| evil |  |  |
| abroad |  |  |
| accounts |  |  |
| airport |  |  |
| alive |  |  |
| animals |  |  |
| apps |  |  |
| appschool |  |  |
| arcade | squirt game cut short; automatic player | 12 |
| arrivals |  |  |
| atmos |  |  |
| bank |  |  |
| banter |  |  |
| bigjobs |  |  |
| bugreport |  |  |
| bunker |  |  |
| buzz |  |  |
| calm |  |  |
| cameos |  |  |
| cameras |  |  |
| carcare |  |  |
| cardoors |  |  |
| cars |  |  |
| casino |  |  |
| chopper |  |  |
| clothes |  |  |
| coach |  |  |
| community |  |  |
| computer |  |  |
| connect |  |  |
| crime |  |  |
| deadsea |  |  |
| dealers |  |  |
| decor |  |  |
| dina |  |  |
| dmv |  |  |
| drlulu |  |  |
| dualsense |  |  |
| earn |  |  |
| estate |  |  |
| exits |  |  |
| family |  |  |
| farm |  |  |
| fedprison |  |  |
| feds |  |  |
| feel |  |  |
| foot |  |  |
| fresh |  |  |
| friends |  |  |
| fuel |  |  |
| garage |  |  |
| gone |  |  |
| goodfor |  |  |
| guys |  |  |
| hands |  |  |
| heist |  |  |
| highwaylook |  |  |
| homes |  |  |
| horizon |  |  |
| hotel |  |  |
| houseitems |  |  |
| hustle |  |  |
| ilbeach |  |  |
| ilhotel |  |  |
| ilstreet |  |  |
| iltrouble |  |  |
| impound |  |  |
| install |  |  |
| insure |  |  |
| interiors | left in the middle of 40 rooms | 8 |
| jerusalem |  |  |
| journey |  |  |
| km101 |  |  |
| kugel |  |  |
| landlady |  |  |
| landmarks |  |  |
| lanes |  |  |
| latelulu |  |  |
| law |  |  |
| life |  |  |
| looktest |  |  |
| lottery |  |  |
| lulu |  |  |
| market |  |  |
| memory |  |  |
| meta |  |  |
| misrad |  |  |
| missing |  |  |
| moves |  |  |
| multiplayer |  |  |
| native |  |  |
| netping |  |  |
| nozoom |  |  |
| onegame |  |  |
| oneinch |  |  |
| onpaper |  |  |
| openworld |  |  |
| parking |  |  |
| partners |  |  |
| party |  |  |
| perks |  |  |
| pets |  |  |
| phone |  |  |
| phonestore |  |  |
| pins |  |  |
| places |  |  |
| play | photo mode on a desktop | 11 |
| playershops |  |  |
| power |  |  |
| props |  |  |
| purpose |  |  |
| react |  |  |
| realestate |  |  |
| regulars |  |  |
| rental |  |  |
| repairs |  |  |
| rides |  |  |
| roadevents |  |  |
| roadster |  |  |
| robbery |  |  |
| roll |  |  |
| route |  |  |
| ruckus |  |  |
| seasons |  |  |
| secrets |  |  |
| sem |  |  |
| shabbos |  |  |
| sherut |  |  |
| shops |  |  |
| shul |  |  |
| soldiers |  |  |
| storefronts |  |  |
| streets |  |  |
| tamper |  |  |
| telaviv |  |  |
| together |  |  |
| town |  |  |
| trade |  |  |
| underworld |  |  |
| unstuck |  |  |
| usables |  |  |
| useit |  |  |
| vanish |  |  |
| weave |  |  |
| whatsnew |  |  |
| world |  |  |
| wrecks |  |  |
| yeshiva |  |  |
