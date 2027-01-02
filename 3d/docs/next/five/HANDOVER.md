# HANDOVER: Story Mode (seasons 1 and 2)

*Written 2026-12-30 by the session that coordinated it. The owner paused everything because this account's usage was running out; another account goes on. SPOILERS: this folder stays off main.*

**Start here:** this page → `BRIEF.md` (season 1) → `../home/BRIEF.md` and `../home/the-four.md` (season 2) → "Where every piece stands" below. The agents of the old session can't be woken from another account; everything they made is on the branches named here.

## 2027-01-02, 04:25 UTC: where things stand (newest)

Main 26204356f. Live since the entry below: the lamps of chapters 4 to 6 (461fc7def, 7675d3147), Lulu's hair in 1:night, 7.6 and 6.5 shorter (f1cf63f4a), **the clearer drives and season 2's tempo a to d** (368a982a7), **the tree across the night road no longer holds her for good** (722c19f82; probably the owner's "my car wouldn't drive"), 6.5's triangles (aecb03c1d), **5.7 no longer stays black after a look at season two** (da8e079fd; two states were both called "smHold"; test fivenames2), taps on one spot, tempo e (26204356f).
Waiting to land, in this order:
1. **ci/land-lamps7 0dd2a8cfd** (run 53244775661): season 2's pools of lamps, 5:east, one lamp to spare everywhere; four shapes played. Lands by itself when green.
2. **ci/land-first 5844bf998** (ci/story-first-all e8e9f762e + 1.; log gh-first2.log): the faster start, core/curtain.js. Lands only when that run is green AND all 156 scenes are green on MEDIUM, 1180x820 (ci/story-first-ipad, a7d51c). On the tests' fast clock the curtain is OFF: storydark1 to 4 and storyhard1, 2 are what tests it.
3. **ci/story-hints-7** (ab7f3a): the lighthouse in 1.5 (`ride`, `alone`), the lit window in 2.1, the woman at the roadside in 1.5 `road`, the tap on the hand in 2.6 that did nothing for 7 s. From a table of all season 1 drives played with no help.
4. **ci/story-unstuck** (ad09e6): one clock for all drives (free.js). 5. **ci/story-lastpuddle** (afc81a): the puddle at the green door, chapter 3. 6. **ci/home-small** (a22eae): homeway's 158 to 170 draws, 7.9 C's bright lines on HIGH, 7.9 B from above.
Lessons: a mend of the picture has to be measured in all four shapes (phone, iPad, each both ways) · a new test has to be seen RED without the mend (fivenames2's first version wasn't) · `livefiles.sh` needs the main from BEFORE the landing, or it compares too little.
**homelast belongs to every landing that touches light or a set of season 2:** ci/land-lamps7 went live without it, and 7.9 "told" builds 23 shaders at the still picture since then (a7d51c mends it: ci/story-laststill, lands before the faster start, which is ci/story-first-ipad 05a1205b8; its big run 53245994811 was green but for that).
**Live: a241523be**, the one clock that always frees the car (`fivemin/free.js`, ci/story-unstuck, tests fivestand*); every new drive gets it through stage.js, and a scene that has to hold the car says so (`W.hold`). Next in line: ci/story-laststill, ci/land-first2, ci/story-hints-7 (the lighthouse), ci/story-lastpuddle-2, ci/home-small.
**Live: 80dba4411**, the puddle with the green door (chapter 3, `lastpuddle.js`, film `past` in drive.js).
**Every landing that touches light runs these:** cameras, coneyfirst, fivepeople, fiveflip1-4, gfxstep, homelast, homelastleak, homeseam, homesixseven, moonflight, moonlive, moonshared, moonthere, moonwhole, nolag, playfirst, roadster, roomkit, roomperf, roomslices, shaders, spaceride, spacesite, steadywarm, storymemory, worldkit; after the faster start also storyfirst, storydark1-4, storydarkp1-4, storyhard1-2; fivelamps* when a lamp is added or steady()'s number changes. moonthere sits on its limit (35/36 draws): a7d51c looks for the cause.
**Live: 7f37a127d** (7.9 "told" builds nothing at the still picture any more) and **86f91a174, the faster start** (core/curtain.js, fivemin/ahead.js). fivelastspot's two parts that stand still on purpose have `stands: true` now: there the clock must free the car.
**Live: c5c29b5bf** (small mends of chapter 7), **5cbb37562** (the moon), and **the lighthouse with two lanterns** (ci/land-bay, test fivebay).
**Live: 6b11a21d1** (cheaper lamps for the whole game, brown hair at night), **19ef164de** (how many recordings a sound has is counted from the files, `fivemin/takes.js`; **after new recordings run `node scripts/takes.js`**, guard checks it), **014bead16** (six small mends: the dance sideways, stars, rain on the window, button signs in 5.6 to 5.8, Mirel's head in 5.4, 7.4's end house on LOW).
**Live: aed401bf9** (between the parked rows the brake backs her out again after her gas led nowhere: `theirs()` in free.js; fivestray and fivejam follow the new clock).
**Live: 6f45758db** ("You can drive now" after 8 s, the lit window 2.1, the woman at the roadside 1.5, "You passed it again" after the second miss in 2.6; test fivelit, run 53273418255).
**Live: 2028a9bda** (what blows into the street after the flip stays out of the puddles until its shader is there; people under a lamp with a shadow are drawn only for the sides they stand in, `core/lampshade.js`; **roomperf is three files now: roomperf, roomperf2, roomperf3 belong in the list of light tests**; run 53277560361).
**Live: 26eae8c85** (3.9: `skylight.js`, a light over the roofs for whoever is lost; gas held gets there the second time round; test fiveway10, run 53280377100).
**Live: 2960302af** (off the street in any drive, the car backs out the way it came: `free.js › backs`; her brake beyond the kerb always backs up; in 2.3 only the horn is drawn while the scene drives, where stick, brake and gas were drawn ~47 s and did nothing. A player could never get into a yard in 2.3: only the test put the car there. Tests fiveyards1-4, fivekerb; run 53291971709).
**On main: 9e4b0a914** (six story tests: fiveodd17 and 19 in two shares, second halves fiveodd94 and 95; fivepace* takes pictures only with --shots; fivefeel7, fivenobody2, fivemore follow the game).
**Under way:** the full run of 2 January (53318248713 on 2960302af, 19 files red). ci/land-leak (worktree yachtpet): the new Lulu was never let go after home was rebuilt, a walk or a room (doll.js held every one), and home's old bones stayed on the card; tests leakslulu, leakstown; lands when its run is green. ab7f3a: ci/story-hints-10 (3.2: a wrong turn takes 106 s since the way words, 63 before; 1.8: stuck three times at (92, 16752)). ad09e6: qa9 + realestate (rent), bunker, useitplay, qa15, webfresh, roadevents, broadwayfriends, qa8, exits, earncalm, calm (ci/night-reds-5). smoothleak swings by itself and isn't reached at night. Accounts: waiting for the owner's yes.
Accounts: still no answer from the owner.

## 2027-01-02, 00:45 UTC: where things stand

Main d9e397af4. Live since season 2's end: 7.4's light, 6.10's room, 7.1's eye, 7.3 without a stop (4729e9063) · steady.js, the lamps of 1:night and 2:ima (ed533c29b; up to a third less time per frame) · the regular game's reds of the night (autopilot and vans, camera glide, a pet far off on its errand, price tiles).
Waiting to land, in this order:
1. **ci/next-drives 5ab03d7d5** (3.2, 3.6, season 2's tempo a to d, the one-tap rule; run 53220711598 green but for homeline2, a false alarm: it counts the town that's being prepared): needs ci/story-hints-6 on top (ab7f3a; the drive home from fiveodd58 is being made quicker).
2. **ci/home-weak**, slice 2 (a22eae): 7.6 and 6.5 shorter, sheets accepted; then 6.5's triangles under 125,000, homeline2 counting its own things.
3. **ci/story-lamps**, slice 2 (afc81a): thirtynine, bunim, bigwater, them; then the rest of `KNOWN` in five/lamps.js, both seasons.
4. **ci/story-first** (a7d51c): the first button, being fitted to chapters 6 and 7.
5. **ci/home-tempo-e** (af4431): chapter 7's seconds, hmhook, hmacross. 6. **ci/story-unstuck** (ad09e6): fiveodd17, the car that's stuck; one rule above all drives.
Accounts (roadmap 122): a plan exists (ci-signin.md, only in the worktree /home/user/w/acctplan, NOT pushed: the push was refused, the owner has been asked). Nothing may be built before the owner has said yes to keeping saves on the server.
If a GitHub job hangs and has no log: cancel, rerun the failed jobs (`scratch/rerunland.sh` does that and lands).

## 2027-01-01, 21:55 UTC: SEASON 2 IS LIVE TO ITS END

Main bd93a3b0d, `OPEN` = 13, with the kerb picture of 2.3. 371 files compared on the site; 6.2, 7.5 and the last picture opened there from the pack, no errors.
- **Lesson:** a tool had rewritten `athome/voices.js` on a branch without chapter 5's 25 recordings; only fivevoice saw it. fivevoice, fivedoors, fivemin and fivequiet belong to EVERY join's run.
- Landing order now: 1. ci/next-drives 78fd82712 (3.2, 3.6, season 2's tempo a to c): WAITS for the mend of fiveodd19 (whoever brakes all the time in 3.2 never gets a spot), which comes as ci/story-hints-6 with 1.5, fiveodd6 and the shorter net. 2. ci/story-first (a7d51c; first button 2.7 s → 0.12 s), being fitted to chapters 6 and 7. 3. ci/home-weak (a22eae). 4. ci/home-tempo-d, slice 4 (af4431). 5. ci/night-reds (ad09e6).

## 2027-01-01, 20:50 UTC: where things stand

**Live and in the app:** everything below plus 07378431a the season buttons · 85f5051a1 the gold ride shorter, 101 unused lines out · e0a923dc2 the world flip with its reason (2.3, 2.6).
**Landing by themselves when green** (worktrees music and final, logs gh-kerb.log / gh-67.log in /home/user/w/scratch):
1. ci/next-k 11c714c71 (run 53196050824): the kerb picture in 2.3.
2. **ci/next-s2 39702ed6f (run 53196898368): SEASON 2, CHAPTERS 6 + 7, `OPEN` = 13.** One commit from ci/home-ends 3a663232e. The coordinator played chapter 6, and chapter 7 with endings A and B, on fe70092a5 (the head before three small mends): no errors, pictures accepted. Left out on purpose, because main is public: docs/next/five, docs/story/sound/make, scripts/athome, scripts/homerun, scripts/sketch, guests.md, platz.md, upstairs.md.

**After that**
- ci/home-tempo-a b7ff9ec64, -b f087da57c, -c 0d7040655 (af4431): chapters 1 to 5 of season 2 quicker; accepted, land together. NEVER ci/home-pace*. Then -d: 2.2, 3.6, 5.3, 1.10 (playing must be quicker than doing nothing), then the one-tap rule in walkin.js.
- ci/home-weak (a22eae): the five weakest moments of 6 and 7: 7.4 light, 6.10 room, 7.1 the eye; then 7.6 and 6.5 shorter. Takes in ci/home-left dfd690a62 and ci/home-last 8859df2fd.
- ab7f3a (ci/story-hints): 3.6 + 3.2 in one commit, then 1.5 and the first-button player in 2.1 (fiveodd6 "townout", 237 s against 226, red on main).
- a7d51c (ci/story-first): the story's first button. afc81a: measures the other big changes of scene, proposes the three worst.
- ad09e6 (ci/night-reds, worktree dark2): the full suite's reds on main (run 53168614516).
- Then roadmap 122: real accounts.

## 2027-01-01, 17:45 UTC: where things stand

**Live:** e0bfdaac0 PLAY at once · 7c6b46c99 chapter 6's last third · 22f9b6ed7 chapter 5's second half · b88995782 chapter 6's first half, lamps, Coney in pieces, the cap on what's drawn ahead (`core/ahead.js`: 4 a frame while a scene is up) · 1bf85f54a slice 1 of the hints (`fivemin/wayword.js`, 2.1).
**Landing by itself when green:** ci/story-doors c1c8b4bb1 (run 53169315633, worktree dark2): the first page's big button is the season that's next (owner 2027-01-01; test `fivedoors`).

**Season 1, at work**
- ci/faster-gold (a2b5a6): cart + gold ride. MUST put `EA.way` back into east.js (chapter 6's last scene walks along it; without it the season doesn't end), then fivewhole61, 62, 63.
- a3ffcb: takes out the lines nobody says any more, AFTER the gold is on main (0c796d91d isn't to be landed as it is).
- ci/story-flip (afc81a): pictures all accepted; seven lines being recorded on ci/flip-voices; takes in 2.6 from ab7f3a (at most 6 s before the wheel is hers); fiveflip3 three times on HIGH.
- ab7f3a: then 3.6, 3.2, 1.5 of the hints. a7d51c: the story's first button (2.9 to 3.5 s in one frame).
**Season 2, at work**
- ci/home-ends (a22eae) joins chapters 6 + 7; ci/home-lastkept (a9a46d) 7.9 B; ci/home-left (aa0cfd) the seams 7.2 to 7.6; ci/home-pace (af4431) the slow spots of chapters 1 to 5, in slices.
- Then the coordinator plays endings A and B and chapters 6 + 7, `OPEN` = 13, one note, FEATURES.md. Never 6 without 7.

## 2027-01-01, 06:45 UTC: (older)

Landing by themselves when green (scripts in /home/user/w/scratch: landgen.sh, landafter.sh), in this order:
1. ci/next-k (811ba7869, run 53098116823): PLAY without the long wait (edc93a586 + note). Independent of the others.
2. ci/next-m (c81d09b89, run 53100186771): chapter 6, last third (4710d7ae7 + note). Played to the end by the coordinator: clean.
3. ci/next-n (6061edc6c, run 53100972361): chapter 5, second half (653f73eb5) merged onto next-m.
Then: chapter 6 first half e375ae147, joined by a3ffcb on ci/story-faster-2 (based on ci/next-n); cart + gold ride (a2b5a6, ci/faster-gold); Coney in pieces (a7d51c, ci/ipad-smooth).
The flip's reason (afc81a, ci/story-flip): the FISH picture is accepted; still three pictures and a green fivepuddle. Lands with or after 2.6 of ci/story-hints (ab7f3a).

Season 2, chapter 7: ci/home-ends 4e259cb98 joins 7.1 to 7.9 (run 53098493705). To be joined next: ending A ceacc5a39 (accepted), 7.9 B (ci/home-lastkept, accepted in gray), the seams between the scenes (ci/home-left, second commit). Chapter 6: ci/home-turn. Both land together, never 6 without 7.
Disk: about 7 GB free; builders clean their own folders in /home/user/w/scratch.

## STATE 2026-12-31, 22:15 UTC (read this first; what's further down is older)

**OWNER, newest (their sister has played season 1 to the end, the owner watched):** (a) in the drives one doesn't know where to go, and the best way turns out to be to touch nothing; natural hints instead, Mirel giving directions that are TRUE; (b) the last two chapters too slow and repetitive (rain, coins, driving back and forth), "figure out something else maybe, or make it more fast-paced"; (c) too much talking there; (d) the world flip looks great but has no reason. "Fix season 1, and keep this in mind for season 2." Chapters 1 to 4, the water, the wedding: good.

**LIVE:** 615b993cb = season 2's chapter 5 (`OPEN` 11; in the app since 21:51 UTC; played through live without an error). 3ee133e3c = AUTO picture quality for iPads (`core/quality.js`), "Go on" on the first page from its first moment (`fivemin/index.js › newer`, test `fivemore`), `nolag` counts only its own mesh.

**WHO BUILDS WHAT**
- ab7f3a43c1ecf00b1, `ci/story-hints` (worktree hints): one module that says the way truly, all drives of season 1 but 2.3; list and interface first.
- **Season 1's chapters 5 and 6 shorter: `faster.md`, accepted 22:35 UTC** (measured 1,009 and 1,212 s → 443 and 519 s). Slices 1 and 5: a3ffcb6af4303632c, `ci/story-faster` · 2: af941cf1b2e11fdbe, `ci/faster-dark` · 3: afc9b30db3dded5ec, `ci/faster-water` · 4 and 6: a2b5a6c507d49aae3, `ci/faster-gold`. The save landing (slice 1) goes on main first. (6.7, 6.9 of season 2 are finished: ci/home-line f644581f6.)
- afc81a1069b63bfe7, `ci/story-flip`: 2.3's hang (29 shaders in one frame → 0 at 5206f51a6; the way back and HIGH still open), lands alone; THEN 2.3 gets its reason: up here Mirel's directions are worthless, down there they're right, and that's how the house is found.
- a7d51cfe99c2c4b87, `ci/ipad-smooth`: the wait after PLAY, then Coney's pieces during the train ride (`coney/index.js`).
- `ci/nightly-red` finished (6f98ba97a); its last four commits, tests only, are in `ci/next-g`.
- aa0cfde9503343e27, `ci/home-finger`: season 1's ✋, then plays chapter 7 from 7.1.
- Season 2, chapter 6: a0511fc612d02016e joins it (`ci/home-turn` + ci/home-line) and sends ONE commit; the coordinator plays it from the end of chapter 5.
- Season 2, chapter 7: a22eae59b797f3a30 holds it together (`ci/home-ends`; 7.6 to 7.8 C played on 8ebe8e4de: accepted with five notes); 7.8 A ada20a006a8c4bdcd, 7.8 B a9a46d216cf57e032, 7.9 frame and A a7e69e75a726a2c48 (`ci/home-last`), 7.1 af4431def5480d6f5; the gifts are finished: `ci/home-gifts` 140883126.

**2027-01-01, 05:15 UTC:** LIVE since 03:30: e98641d4d (finger on the ✋ everywhere, home-finger 28563d564) and 581eaa376 (2.3's hang, core/rehearse.js; played live by me from puddle to parking, no errors).
ACCEPTED, each lands alone as ONE commit once its run is green and main is merged in (keep both sides in five/stubborn.js, fivevoice.js, fivemem6.js): slice 2 `ci/faster-dark` (af941cf1b2e11fdbe) · slice 3 `ci/faster-water` (afc9b30db3dded5ec) · slices 1 + 5 `ci/story-faster` (a3ffcb6af4303632c) · slices 4 + 6 `ci/faster-gold` (a2b5a6c507d49aae3). Chapter 5 is then about 7 min (was 17), chapter 6 about 8 (was 20).
2.3's REASON accepted (afc81a1069b63bfe7, `ci/story-flip`): she comes from Ocean Ave, PHONES on the right, FISH in the puddle under it, turned over the corner is on the left, "It IS a left."; back today the car stands at Fraidy's under ONE WAY. Green door's puddle goes to chapter 3, City Hall's three lines to 2.6 (agree with ab7f3a43c1ecf00b1).
SEASON 2, chapter 7 accepted: 7.2 (`ci/home-seven`), 7.6, 7.8 C, 7.9 C (`ci/home-ends`, which joins it all), 7.8 A (`ci/home-told`, up to 88 s allowed), 7.8 B (`ci/home-chair`), 7.9 A (`ci/home-last`, the lamp as a sign from the window is being added). Open: cuts 7.3 to 7.5 (`ci/home-left`), 7.9 B. Then I play it whole, each ending once.
NEW: `ci/home-pace` (af4431def5480d6f5) measures season 2's live chapters 1 to 5 against the owner's four points, list first. `ci/home-five-small` (ada20a006a8c4bdcd): spoon in 5.9, Lulu's head in 5.10.

**2027-01-01, 03:30 UTC:** main is 840696a5a, live and in the app: the save landing for scenes that go (`gone` in ch6.js, test `fivefaster`) and the repaired nightly tests. `ci/next-h` is dropped: hometaps' red in 5.10 was the TEST's own doing (the frozen scene let the thumb stick's area lie over the sign; a0511fc612d02016e, test mended on `ci/home-turn`). home-finger has to include 09059060e (or two scenes count a tap twice); one test case was still red. Chapter 7, accepted: 7.9 C's picture (the sun with the lamp's fringe, the table edge with ring and cloth) and six cuts; 7.3 to 7.5 go from 317 s to about 200 (aa0cfde9503343e27), 7.6, 7.8 C, 7.9 C a22eae59b797f3a30, 7.2 af4431def5480d6f5. Test `homepace` measures taps against nothing. All helpers stopped at the usage limit at 23:35 and were started again at 03:35.

**NEXT LANDINGS:** home-finger alone; 2.3's hang alone; PLAY / Coney; season 1's hints and cuts slice by slice; chapters 6 and 7 of season 2 together, never 6 without 7.

## STATE 2026-12-31, 21:00 UTC (older)

**OWNER, this evening:** bugs from the iPad app (pet missing on the yacht's deck, music overlapping in the car and in stores, Coney Island's water should look like Story Mode's, "performance is also important", "send out another few agents to work on fixing bugs or improving looks"); a car in 2.6 that wouldn't move after a wrong turn; and "When the world spins over into the past … the screen kinda lags for 2-3 secs … get rid of that lag somehow without ruining the quality" (iPad Pro 11 2018 and a newer iPhone). "Feel free to continue with what u were doing."

**LIVE since then:** bb7066ec9 (car turns round by itself: `homeward.js turnBack`, `headway.js Jam`, test `fivestray`; the pet on the yacht; 3.3's signs; a finger right on the hand, test `homefinger`), in the app too. af87d3b5b (one song at a time in `3d/js/audio.js`; a town she has left is let go of, test `townleak`).

**LANDING, in this order:**
1. `ci/next-b` = Coney's sea (`3d/js/core/sea.js`, test `coneysea`) + the nightly repairs up to 1055e3900. GitHub 53034205834.
2. `ci/next-c` 8a7eaf403 = the same + **CHAPTER 5** (`OPEN` 11, from `ci/home-full` d8b64192a). GitHub 53035908282. Afterwards play it live from the end of chapter 4 (`/home/user/w/scratch/goon5.cjs`, `after=[10,"hmnomops"]`).
3. `ci/nightly-red` 7a420d9f5: herring race on a shared clock, "Come to my place" waits 20 s; read, tests green (53034070297), not landed.

**BEING BUILT (agents; SendMessage to the id):**
- The hang at the flip in 2.3: afc81a1069b63bfe7, `ci/story-flip` from main. First 2.3, then a table of the other big changes of scene.
- iPad: a7d51cfe99c2c4b87, `ci/ipad-smooth` (automatic picture quality; check 120 Hz and red `nolag`; then the shaders at PLAY, Coney by train, the art block, uploading a town in portions).
- Nightly run: af941cf1b2e11fdbe, `ci/nightly-red`: only accountsfriends is left (it hangs).
- **Chapter 6** trunk `ci/home-turn` 0e02aa7c0 (a0511fc612d02016e): 6.2 to 6.8 in it, 6.1 being built; 6.10 accepted on `ci/home-seven` 7f1bdcb42 (af4431def5480d6f5, then 7.1); 6.7 to its full length, then 6.9 on `ci/home-line` (a3ffcb6af4303632c).
- **Chapter 7:** row on `ci/home-ends` f89ca418e (a22eae59b797f3a30: 7.6 to the end); 7.5 accepted `ci/home-left` 89f5c5bf6 (aa0cfde9503343e27: first the finger on the hand in the other scenes, `ci/home-finger`, then joins chapter 7); 7.7 `cleartable` on `ci/home-roll` (a7e69e75a726a2c48); 7.8 A `ci/home-told` 0ace8cce3, plan and gray pictures ACCEPTED (ada20a006a8c4bdcd); 7.8 B "The chair", plan coming (a9a46d216cf57e032), later 7.9.
- Never 6 without 7.

**LEARNED:** 5.3 went on forever if the table came last and there was no room left by the window: only a player who does things in an odd ORDER found it. Every scene with several tasks needs a test that does them in the worst order.
**Small, for later:** 2.3 `puddledry` with the stick held to the left all the time takes 178 s instead of 105; the same before the car fix, so it isn't from that.

### What was written at 18:15 UTC

**STORY MODE IS IN THE IPHONE APP, too, since 18:01 UTC** (owner: "Btw has approved the Lulu game and is on the App Store. So if you can put story mode in iOS as well that'd be great"). Main e505e1434, `ota` stable 20261231.1725-e505e14, over the air, no new App Store version. How it works: the page, its pack (`3d/play/story/`, 7.5 MB) and the pictures are in the bundle; every `.glb` and `.mp3` of `assets/fivemin` and `assets/athome` comes from lulu.boats while one plays, by `far(url)` in `3d/js/core/far.js`. RULES: a new place that fetches such a file goes through `far()`; a model that's live is never renamed or removed (an app may be some hours older than the site); links in the app name `index.html`; `scripts/copy-web.js` leaves out what's `FAR`; news notes no longer have `web: true`. Tests: `storyinapp` (plays the real bundle), `storyapp` (the OLD story stays out). A phone that's up to date loads about 10 MB, a fresh install 25 to 40 (over 30 waits for Wi-Fi). NOBODY has tried it on a real iPhone; the owner's been asked to. One sentence for Apple's review notes is in `store/RESUBMIT_18PLUS.md`.

**Since 15:57:** 6.8 accepted (the bow comes undone when she takes the last leaf, nobody mentions it; it's gone from then on). 7.5 plays whole on `ci/home-left` 92940fccd (that branch now holds 7.3 to 7.5): Lulu's missing in the road, Peg's tow truck is a box. 3.3 accepted, landing by itself from `ci/story-next` with one line in lunch.js. THE SPOON has to be seen in Lulu's hair from 5.9 to 7.6 (`hairspoon.js` on `ci/home-left`, `hangs(lulu, own)`), her sunglasses on her head in all of chapter 6. The coordinator played 6.2 to 6.6 on 12b1ceac7 by taps: through, no errors; the bakery's three lines have to come for whoever taps. New kind of test for every chapter: `hometaps` (taps only, no two in a row without something moving; a9a46d216cf57e032).

### What was written at 15:57 UTC

**Story Mode is open to everybody on lulu.boats since 07:15 UTC** (`SWITCH = true`, `OPEN` 10: season 1 whole, season 2 chapters 1 to 4). Main is f47c3553f; chapter 4 was played on the live site from the end of chapter 3 to its own end, no errors. Landed since the opening: front yards, bad connections, season 2 chapter 2, slow hands at the table, "I'm stuck" hidden while the story holds the picture, silence behind the pause menu and out of sight (4018f3430), chapter 3 (37c1d76dc), names shared between chapters (ec1fa9eb7). Not in the iPhone app. Two devices don't update by themselves until real accounts (roadmap 122).

**LEARNED TODAY:** chapters loaded on the same page share ACT, COND, PLACES and SETS (`stage.js › extend`). ch8 and ch9 both had `hmout`; whoever came from chapter 2 never saw the drive of chapter 3, and no test noticed, because all of them open a chapter by itself. `fivenames` loads every open chapter on one page. After each landing play FROM THE CHAPTER BEFORE on the live site (`/home/user/w/scratch/goon4.cjs`), not only the new one by itself.

**Landing next, in this order:**
2. **Chapter 5** as soon as it's joined, then 6 and 7 together (or at most a day apart; never 6 without 7).

**Being built:**
- **5.1, 5.2** `ci/home-cake` e6b9cfbaa (ada20a006a8c4bdcd): finished and accepted. He's doing the round with the stubborn hands for all of chapter 5 on `ci/home-full`; when that and GitHub are green, chapter 5 lands.
- **5.3 to 5.7** `ci/home-five` (a9a46d216cf57e032): built; being repaired: 5.5 was silent (nobody called talk.tick), the lamp in 5.4 for whoever only taps, 5.6's kugel. Afterwards `ci/home-signs` from main: signs in 3.3 (live), 3.2 is fine as it is; lands by itself.
- **Chapter 5 joined** on `ci/home-full` (a7e69e75a726a2c48), `ch11.js`: plays from 5.3 to its end untouched, 541 s, test `homedown`; what's missing leaves itself out. The coordinator played it from 5.3 to the end on 5f3283725: no errors; asked for a ✋ in 5.3 (nobody can tell there's something to do) and for 5.11 to stop offering the pot after four or five tries. Ima's pot is the gray steel one everywhere (chapters 1, 3, 5.11, 7.4, 7.6), with the yellow towel.
- **6.6, 6.8, 6.10** `ci/home-seven` (af4431def5480d6f5): 6.6 finished (3740e3300); 6.8's gray picture and plan accepted, being built.
- **Chapter 6**: trunk `ci/home-turn` (a0511fc612d02016e, joins it as `ch12.js`): 6.2, 6.3 accepted, 6.4 plays (needs a ✋ at once, and a hill one sees). The coordinator played 6.2 to 6.6 on 1d9055d21: no hole; to mend: sea, bow and hill must stay in the window from scene to scene; tapping the ✋ at the bakery has to lead to "There's a line."; Hand.free (mended on ci/home-line). `ci/home-line` (a3ffcb6af4303632c): 6.5 built, then 6.7, 6.9, 6.1. ORDER of the shared room files (fullroom, board, answers, boardplan, outfolk, turnlines): `ci/home-full` -> `ci/home-turn` -> `ci/home-line`, `ci/home-seven`, `ci/home-edge`.
- **Chapter 7**: row `ch13.js` and 7.8 C on `ci/home-ends` (a22eae59b797f3a30; also "There's still soup.", the way to the other endings, plan accepted). 7.4 finished `ci/home-slide`, 7.3 finished `ci/home-edge`, 7.5's toy accepted in gray `ci/home-left` (aa0cfde9503343e27). 7.6 finished `ci/home-soup` f9718492b. 7.2 plays in gray `ci/home-roll`, 7.7 planned (a7e69e75a726a2c48). HANDED OUT: 7.1 af4431def5480d6f5 after 6.10. PLANNED: 7.8 A ada20a006a8c4bdcd, 7.8 B and 7.9 a9a46d216cf57e032.
- **Voices** (a22eae59b797f3a30): ALL of season 2 recorded. Chapter 5 `ci/home-voices5`, `5b`; chapter 6 `ci/home-voices6` 176556661; chapter 7 `ci/home-voices7` 5dc75fb7f (`athome/coldlines.js`, all three endings). Sounds of chapter 7 done (`ci/home-voices7` e5f97cde5).
- **The gray trials** (athome two/three/four/around/runner/blocks/town.js) stay off main; the slide's files are slide.js and slideshape.js.

**For everybody who builds something that's pressed:** `nobody-stuck.md` first.
**Disk here:** about 9 GB free for everybody; remove finished worktrees (clean, pushed, nothing running) and old pictures. Never `voices`.
**Known red without us:** accountsfriends freezes on plain main (20 min); fiveodd52 with the stick held on the controller (the street sweeper, 180 s, limit 165: slow, not stuck).

## What the owner said (their words)

- "I got a different idea. Let's pivot this story mode into its own game. For now u can park it at some slash of Lulu.boats. The new story mode would need to be more integrated with the current open world. Less serious but still beautiful and plot twisty, and dark, I guess it would be single player(?) but things can carry over to the main world such as exclusive items only from story mode."
- "it explains why the highway loops around in a circle. And it could also explain coins appearing randomly in the streets. I really like how it fixes plot holes. This would have to be done really well … you'd have to make the player forget about the girl."
- "I want this to be a story mode. It shouldn't be in the open world thing. Like, stuff from story mode should be able to be carried over into regular mode. Maybe even vice versa. But story mode is supposed to be, single player."
- "I don't want to add in more clues later. … fill in existing plot holes about why things exist in this universe. But I also want the wording to be smooth and not sound like AI. … big, beautiful things, maybe dark things."
- Voices: "u can just pick the voices, I trust that you'll choose the best ones".
- Season 2: "in story mode the game will have the player get their own house which would carry over to the main world as well, and they're also decorate it somewhat … Maybe even a cult … the rich people thing games, except this would be even darker … Lulu needs to get rlly close to someone powerful … work her way up … have so much power". Then: "Nah, don't give them a home, give them an apartment instead"; an apartment building with an elevator, so rooms never run out. Agreed: the apartment is hers from chapter 1 of season 2, the same one in both worlds.
- 2026-12-30: "It's ok keep pushing to the site until we're done with season 2". And: "season 2 should really get progressively epic and evil and fun and powerful".
- How to work: "What's slowing us down the most? If it's tests u can use GitHub machines. If it's too much work for a single agent, send out another one to help. I don't want to sacrifice quality anywhere, and rather improve quality instead".
- Standing: "Decide things yourself, and have the agents do the same. Only ask me what only I can answer. Be careful with usage: no agent without a clear job." "You're the only one who puts work on main. Fetch main first, since others land there too. Run the tests that AGENTS.md asks for." "Talk to me in short, plain words." Agents' "reports are claims: read the diffs, run the tests, look at the pictures yourself. Send weak work back." Land small finished slices with `scripts/land.sh`, never edit `3d/play` by hand, check the live site after each landing.
- The older, historical story (Egypt, Jerusalem, the sea; lulu.boats/history) is parked: hidden from players, not in the iPhone app, nobody builds on it until the owner says so. Leave the dedication page alone.

## What's live

**OWNER, 2026-12-31: "as soon as season 1 is done with those polishes, push story mode to the main site."** So the switch goes on after: 4.3 end, 4.4 end, 4.8 (branch `ci/five-last`), the unsure voice lines again (`ci/voices-one`), title button checked and a what's-new note, one run through the whole season. The coordinator sets `SWITCH = true` in `features/fivemin/switch.js`. The regular-game gifts of bigwater.md 7 and 8 may follow later. Not in the iPhone app. Voices: the owner doesn't need files to listen to ("I trust you", 2026-12-31): decide by measuring, don't wait for an answer. Who does what for the opening: `ci/five-last` (4.3, 4.4), `ci/five-kitchen` (4.8), `ci/voices-one` (lines), `ci/five-open` (way in, saves, note), `ci/five-stubborn` (players who hammer one button, walk the wrong way, hold a finger down), `ci/five-gifts` (bigwater.md 7 and 8, doesn't hold up the opening).

**Season 2, chapter 1** is live since 2026-12-31 (8b35f3eac, `OPEN` 7, hidden like the rest).

**All of season 1**, "Back in Five Minutes", chapters 1 to 6 (chapter 6 since 2026-12-30, d8f678e08; its beginning and its end played live upright, no errors): https://lulu.boats/3d/storymode.html?storymode=1 (hidden; no button on the title yet). Two scenes by themselves: `&try=write`, `&try=run`. The owner was given the links and asked how they feel; no answer yet. Nobody has LISTENED to the voices of chapter 6, only measured them; the lines that are unsure stand in `takes/chapter6` notes on ci/five-voices (weakest: `yesworth`, `whohasbunim`).

## How it hangs together

- Feature `3d/js/features/fivemin/`. `switch.js` SWITCH = true since 2026-12-31 (`?storymode=0` hides it). `OPEN` in `index.js` = number of chapters live (now 6). `ch<n>.js` are loaded lazily. For trying: `ctx.five.open = 6; ctx.five.begin(6); ctx.five.play("<beat>")`.
- Its own save (`lulu3dSave:storymode`), one purse with the regular game (`door.js`). Only `door.js` and `switch.js` may be imported by the regular game. In the iPhone app since 2026-12-31 (test `storyinapp`; see STATE).
- Its own pack, `3d/play/story/`; `?src=1` loads the source.
- Voices: `3d/assets/fivemin/voice/<key>.mp3`, played only while the line's text is unchanged. Raw takes and tools: `ci/five-voices`. **Never delete `ci/five-voices` or `ci/story-sound`.**

## Landing a chapter

1. In a clean worktree: `git checkout -B ci/<name>-land origin/main`, `git merge --squash <builder's commit>`.
2. Story pages and generated files stay out: `git restore --staged --worktree --source=origin/main -- 3d/docs 3d/play 3d/index.html 3d/storymode.html sw.json AGENTS.md`, `git clean -fdq 3d/docs`; take out `.github/workflows/five-voices.yml` if it came along. Raise `OPEN`.
3. Commit, test on GitHub (`tools/ghtest.sh <worktree> a,b,c`), then `scripts/land.sh` (or `tools/landwhen.sh`, which waits for the run and for the site; its paths point at the old container).
4. Look at the live site; `https://lulu.boats/3d/docs/next/five/BRIEF.md` must be a 404.

`tools/play.js` plays a scene upright by itself and takes pictures: `[BEAT=bagel] NODE_PATH=/opt/node-tools/node_modules node play.js <worktree> <tag> "<query>" drive|hand|none <seconds>` (without a graphics card about five times too slow).

## Rules that are easy to break

- **The words BACK IN FIVE MINUTES must not be visible before the bench at the end of chapter 3.** No task list, no arrows, no reminders; nobody ever says "you forgot her". The game never reminds, but it always answers.
- The old woman is **Mirel**. Never use the first working name she had: it's in the owner's family's dedication. The bench lady is `bubby` in code and BENCH LADY on screen.
- No striped nightclothes on anybody, no white or cream cloth with stripes that could look like a tallis, no fringes by accident, no caricatures, men's laughs never like fangs. Nothing holy as a prop, a gag or a prize. The flood is invented; no real tragedy is echoed.
- No women singing at the wedding; crowd sounds CC0 only; no voice modeled on a real person.
- Nobody nearer to the lens than 0.6 m; everything to tap inside the picture at 320×640, 360×740, 390×844 and at least 44 px (`scripts/tests3d/five/reach.js`).
- Season 2: the fifteen checks in `../home/the-four.md`. Above all: never a table of four who secretly run things; some twenty neighbors, an open door, everybody touches only their own peg. The two drawings of that kitchen go to two readers who know nothing before anything is built on them.
- Season 2 going live: chapters 1 to 3 each alone; 4 when 5 is nearly done; 6 and 7 together.

## Tests on main that were red without us (last known)

friendsswitch, accountsfriends, skytrain, bankcrew3, voiceblock, voice2, lookpass4cards, moonwhole, robpublic, crimefriends, notch, kugel. Not yet looked at: the big scheduled run on main of the afternoon of 2026-12-30.

## Where every piece stands (all pushed 2026-12-30, about 14:45 UTC, everybody stopped)

What the builders report about their own work is marked "reported"; the rest I checked or saw myself.

### Chapter 5: LIVE (dbac4c0fe)

Builder's branch: `ci/five-trail` 07c821bbb. All 139 `five*` files + core, platform, storyapp, skip, ux green (runs 52780551412, 52783673591).

Found on the way, worth knowing:
- **Her picture could be taken away in every chapter.** On a device the game doesn't know yet, `features/lulu/index.js › look()` times fourteen Lulus behind the first page and then lets the picture go (`dropPicture`); the story's Lulu was sometimes made without one. The timing doesn't run on the story's page any more (`window.__luluSave`), and `five/mem5.js` checks it.
- The beach people of chapter 2 stayed in memory (`coast.js`, `gone()`).
- `fivering4`, "runs off": whoever gets into her own car there comes back with Mirel, and then the chapter may end at the bench instead of with the last song. Both are right.
- Still open: 5.8, when the picture slides, its right edge smears for a moment.

### Chapter 6
| Piece | Where | State |
|---|---|---|
| 6.1 | `ci/five-six` d79be0a12 | not started (bigwater.md, 6.1) |
| 6.2, 6.5, 6.6 | same | accepted. Mirel's lamp is in 6.6 as WIP: one can't see it being hung (road A cut off left, road B behind the hood); the lamp isn't on the car in 6.7 yet. No tests since that merge |
| 6.3 bagel, movie, ramp | `ci/five-water` 0a452bc37 (scenes finished at 5274952ee) | built, tests green (reported); **I haven't looked at these three yet** (I was just about to). No tests since ci/five-people was merged in |
| 6.4 soup | same | only a plan in comments, `soup.js` |
| 6.7 | `ci/five-six` | I played it: accepted, except Mirel's purse handle goes into her chin and the wine-red shoe can't be seen in front of the wine-red purse (`whohas.js`; `m.giveBag()` puts the purse beside her); both faces a little lighter. Not started |
| 6.8 to 6.10 | `ci/five-door` fccef4c27, `&try=door` | rough version plays through (reported); not judged by me yet. 6.9 is 2:37 instead of 1:45. Their proposal: cut two lines ("Four o'clock, up the block…", "It's on the stove. It's hot."). To do: merge ci/five-people e2fd91048 and use the real kerb, handkerchief and shoe; Avenue K is still painted boxes |
| Figures | `ci/five-people` e2fd91048, `ci/people-two` 3b3693b38 | accepted: everybody for chapter 6, Lulu's coat, the kerb, bagel man. people-two is the newer one and contains the other up to 666640355 |
| Voices | `ci/five-voices-six` e99ca2011 | 6.2, 6.5, 6.6: ready, run 52767572423 all green. To be merged into ci/five-six. Next: 6.7 (14 lines), the bagel (3 lines; the man needs a new voice: elderly, polite, not a bit surprised, like someone on a train platform), then 6.8 to 6.10. How to record: `3d/docs/story/sound/make/README.md` on ci/five-voices 14a32d7ef |
| Sounds | `ci/five-six-sound` 2c7cb4cc3 | 6.3: rendered, not in the scenes, credits rows missing. 6.7: only the wish list. Everything in `sound/WHERE.md` there. Before the DING and the clock it should be really quiet for a second |

**Chapter 6 has landed** (squashed, without the plans and the raw takes). `ci/five-join` (worktree `/home/user/w/join`, the coordinator's) contains main AND the plans: helpers merge that one, never main alone.
**A check that found four things** (12-30, landed 0da8a97b6, live): `five/reach.js` now also asks whether what a hand is for STAYS in the picture, and goes round `fivehome3` (nobody plays), too. The telephone, the car door after the straps, Ima asleep (upright), the coin on the floor (sideways): all fixed. All tests that use it are green with it. Runs in which nobody plays mostly don't go through it yet.

### Season 2
- **Chapter 1.** All twelve scenes accepted (1.5 to 1.12: `ci/home-rooms` ddf450c8c), voices being recorded. **Being joined on `ci/home-one`** (from ci/five-join + home-lamp + home-lobby + home-rooms; only that helper touches the chapter list). **No new server code needed**, nothing for the owner to decide: the relay already takes apartment ids, the gift is booked once per save, giving the key back returns the one coin she paid. Not proven: nobody has made a real claim with an apartment id on the live relay. Take `scripts/athome/` out before landing. Landing it changes apartments in the live game, too (`oldflat`).
- **2026-12-31, the owner:** story progress has to travel with the account. Now: it goes into the save code (`ci/five-carry`, aa0cfde9503343e27), before the opening. Later: real sign-in, roadmap 122, after season 2. Season 1 opens as soon as it's ready, then season 2 at full speed. The owner was told: season 1 today, season 2 in roughly two to three more days (guesses).
- **On main since bfa16beed:** 4.3, 4.4, 4.8, the way in (`ci/five-open` up to e095ba704, still closed), gifts part 1. Next batch: gifts part 2 (3530d3560, accepted), `ci/home-mattress`, `ci/voices-one`, `ci/five-stubborn`, `ci/five-carry`, then b1c0658b9 + f600c28ae (note and switch) together.
- **Chapter 4:** a9a46d216cf57e032 builds 4.6 to 4.8 on `ci/home-platz2`; 4.1 and 4.2 aa0cfde9503343e27 on `ci/home-platz`; 4.5 a0511fc612d02016e after 3.4. The sign for nothing is cut.
- **Chapter 2.** All voices in. Joined with main as ONE commit, trials and plans left out: `ci/home-land2c` 2552bb48b (OPEN = 8, page `open=9`; made with /home/user/w/kit/land-two.sh), in tests. Lands when green. After it: chapter 2 needs its stubborn-player check, too (lap.js).
- **Chapter 3.** Joined with gaps (`ci/home-up` d94a4038b, `ch9.js`, `&open=9`): 3.1, 3.2, 3.3, 3.5, 3.7, 3.8 accepted. Missing: 3.4 (accepted in gray, being made pretty on `ci/home-way`, goes after `hmcorner`) and 3.6 (`ci/home-dinner`, rests while its builder polishes season 1, goes after `hmmail`; gestures must be told apart from above, then gold room). No voices yet. The baby recording of the Egypt story isn't used in jokes. **Rule: the crowd never stretches one straight arm up or forward (reads as a salute).**
- **Platz**: figure, car, forty-second sandwich accepted; two readers who knew nothing: "odd in a likeable way", "super neat and fussy … not really mean".
- **Voices for season 2** on `ci/home-voices`: first the ten new voices with reserves, then chapter 1's accepted scenes.
- **The gray trials** (`ci/home-run`, `scripts/homerun/`): cars as one, the pen (three or four strokes, a second row waits), the sliding street (8 boxes, the look back turns, calm = a cut) accepted from strips. **Open: nobody has played them on a phone.**
- **The kitchen drawings** (`ci/table`): accepted by two readers; what to watch stands at the end of `../home/board.md`.
- Then on by `../home/build-order.md`.

### Small things, for later
- Chapters 3 and 5: the word STEER stands under the stick while Lulu's on foot (text in `features/foot/index.js`).
- Chapter 4: ends of 4.3 and 4.4, rest of 4.8; "I found a shopping list".
- After the switch: what carries over from season 1 (bigwater.md, 7 and 8); a run on a real iPhone (only the owner can).
- Nobody has listened to the voices and sounds of chapters 3 to 6 by ear, and nothing has run on a real phone.

Pictures: `pictures/` here (the figures of chapter 6 and season 2, my run through 6.7, the rough ending). Tools: `tools/`; paths in them point at the old container.
