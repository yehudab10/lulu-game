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
6. Rich play: does owning things stay interesting? (after 1–5)

**Where it stands (2026-12-23):** 1, 2, 4 built; 3 has nine rows; plus Ima's list knows her life (`connect/list.js`), lines in a room
wait till she is near (`whenNear`) and aren't talked over, a passer-by's bubble sits over their own head, the Wallet shows
the coins on her, What's new says "9+". Tests `talk`, `talkrules` green;
the close set is running on 38d67d3e9 in a second copy (`git worktree`), then `scripts/land.sh`.
Since then (after 38d67d3e9, connect only): `standing.js`, the people who depend on her; `talk` + `talkrules` green on it.
**The close set on 38d67d3e9: 69 of 72 green.** `multiplayer` = mine, fixed (above). `careersmafia` (back out of the shop) and
`careers2` (a fifth answer on the clerk's random form; the check wants four) pass alone on this branch AND on main.
**Part 1 is READY, not on main** (`scripts/land.sh` refused by the session's permission check; the coordinator has 33983cc21).
**Seen by eye, upright, line readable over the right head:** pizza, bakery, home, clothes shop, bar, precinct, City Hall, the street.
**Known flaw, not fixed:** on a FIRST visit "First time here +25" (earn) lies over the line for a second or two, worst in City Hall.
Fix: let `talk.js › speak` wait until that floater is gone. **Not judged:** the bank + the Lanes (the test teleport stood her in the wrong spot),
every other room in `talk.js › VOICES`; all of them sideways except pizza + home; `shares`, `star`, `theBoss`, `storeOwner` in play.
**Next:** 6 (more rich play), and playing the far places upright for the same "said from across the room" flaw.

## HAND-OVER (2026-12-23, for the next session)
Part 1 = 33983cc21: the coordinator lands it (don't rebase or rewrite it). Start from the newest `main` once it is there.

**How it works, in one minute** (all in `features/connect/`): `tales.js` what she did (event / counter → lines per kind of person) ·
`leads.js` places she's never been · `standing.js` people who depend on her · `list.js` Ima's list · `talk.js` the engine, all the
timing numbers in `TUNE`, who speaks in which room in `VOICES` · `data.js` rows with a consequence (`c.tale(id)`). Nothing pays coins.
Tests: `talkrules` (node, seconds), `talk` (~2 min), then `connected,react,day,homes,multiplayer`.

**Left, best first**
1. "First time here +25" lies over the line on a first visit (City Hall worst): let `speak` wait for the floater to go.
2. Every other room by eye, upright AND sideways: the bank + the Lanes first, then all of `VOICES`. Walk her in, don't teleport her
   (a teleport 2 m in front of the teller / Sheldon lands in the queue / inside a thing). Check the person ids in `VOICES` really
   exist: `corpOffice` (`frontdesk`, `reception`) is a guess; its staff ids come from `corporate/staff.js`.
3. `storeOwner`, `theBoss`, `shares`, `star` in standing.js: read from the code, never seen said. Set each up the way the `talk` test does
   for tenant / machine / loan / pet. The KVETCH 1450 caller: never heard.
4. **Rich play** (the question still open): lines are not enough. Ideas, none started: a tenant's dripping faucet she can really
   go and fix; her shop, her machines and her office using each other; a big buy that opens a door somewhere else.
5. **More to join up** (`scripts/connect-map.mjs --dead`): airport, hotel, campus, trade, farm, soldiers, the subway's characters have few or no
   tales with a consequence. A headline: scandal / the Shmooze's front page doesn't know the tales yet.
6. Friends: like connect, the talk is off in a party (`live()`); a friend's news brought up by a passer-by would be worth it.

**Traps met:** hiding the pause menu's "Classic 2D friends" breaks joining a friend's room mid-run · never chain commit / push after a
merge with `;` (d6c7be83b has conflict markers in notes.js, fixed in 7130d566c) · a bubble anchor already at head height needs
`userData.atHead` · `careers2` is red when the clerk's random form has a fifth answer (test wants four; also on main).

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
