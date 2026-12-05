# ci/artpass2 — the mid-game art pass (coordinator brief 2026-12-05)

Played at phone size (390×844 upright + 844×390 sideways, deviceScaleFactor 2, MEDIUM, touch) through the real flows the
tests drive: 🎰 the casino (door, floor, slots, blackjack, craps, roulette, Hold'em, Lenny), 🛎️ the TKA Hotel (outside,
valet / self-park, lobby, lounge, room, robe, room service, bed, morning, pool, plane lounge), arrest → booking → cell →
lockpick / lawyers → Courtroom 2B → out, the precinct / courthouse / ER as places, the impound, 💼 jobs (cab, delivery,
getaway, the jobs log), a HELP WANTED shift, Ima's list → home for dinner, 👯 the party lobby.
Pictures: `3d/docs/qa/artpass2-before-<flow>-<nn>-<what>-<up|side>-2026-12-05.png` (tour: `scripts/tests3d/artpass2tour.js`,
`AP2_FLOW=<test file> AP2_VIEW=up|side AP2_TAG=before|after` — it replays that test file's flow at phone size and saves its
pictures).

## The 12 worst, ranked by how fast a harsh reviewer notices

1. **The jail / court / ER captions are big outlined words straight on the scene, stacked on a red banner + a sub-line + a
   bar — and they collide.** Upright the UNDER ARREST banner wraps to 4 lines under the SKIP chip and the caption reads
   "\*CLICK\* — gotcha." (a raw stage direction); SERVING YOUR SENTENCE + its line + the bar sit under Lulu's bubble ("Bubbe is
   gonna PLOTZ" on top of the words); "Fine paid. Drive safer!" covers the courthouse's own sign; the ER is "THE ER / …beep…
   beep…". `features/law/ui.js` › `caption` / `header` / `progress` / bubbles. FIX (shared, every law + ER scene): the caption
   becomes ONE framed plaque (dark glass, gold rim, an icon, one line + a small sub), eased in and gone after ~3 s;
   directions played by `core/showit` not printed; the header one line, clear of SKIP; law bubbles keep clear of the plaque.
   (law-09…22, places-20)
2. **The dialogue portrait shows the wrong person** — the JUDGE's lines and Lenny the casino host show a brown-haired
   stranger's head (the portrait guesses "the nearest person in view"). `core/portrait.js` + `law/scene.js` (`line`/`ask`
   pass no person) + the interiors engine (people carry no name). FIX: law passes the speaker's own Person; room people are
   tagged with their name and a named speaker is matched first. (law-19/20 up, casinobj-04)
3. **"HOME FOR DINNER!" (Ima's list done) is a see-through card**: the objective chip and a coin toast read THROUGH it, the
   SKIP chip sits on its corner, the text is a run-on with an emoji in the middle ("…dinner's ready! 🍕 · +60"). The day's
   arrival card. FIX: opaque card in the buy-card language — a drawn plate, ONE line, coin chips for +60 / +100.
   (day-03 up + side)
4. **Casino slot machines: her neighbours are flat lime rectangles and every cabinet on the floor is a black box with a
   blank glowing pane.** At her machine half the screen is two blank green slabs. `casino/room.js` (`K.box … m.glow`).
   FIX: one attract-screen atlas (mini reels + the machine's logo + bulbs) on all 12 screens as ONE merged mesh, a button deck
   + coin tray + chrome trim, side panels in the machine's colour. (casino-07/08, casino-04)
5. **Casino tables upright: the table is a thin band in the middle of a tall screen** (roulette: ~15 % of the height, the
   rest carpet + black); the wheel / layout can't be read; the result is a "Winner!" bubble. `casino/table3d.js` › `tableCam`
   (upright framing) + roulette's result. FIX: upright = higher + steeper so the felt fills the middle third; the winning
   number lit on the wheel + a marker on the layout. (casinorl-01/02 up, casinocr up)
6. **Craps: two bubbles stacked on each other ("7! Front line…" under "The point is 6.") over the stickman's face**; dice
   are ~2 % of the screen. `casino/craps.js`. FIX: one dealer bubble at a time (the newer replaces), the dice land nearer
   the camera and are bigger. (casinocr-01)
7. **Casino strip upright wraps badly**: blackjack's DOUBLE alone on a second row, roulette's back arrow alone on a third,
   the "L-stick walk · A use · B leave" hint showing under it. `casino/strip.js`. FIX: upright = the pills above, ALL buttons
   on one row sized to fit; the controls hint hidden while seated. (casinobj-01 up, casinorl-01 up)
8. **The casino's walls are a black void** — flat `#2A1840` boxes; the upright floor shot is half black, the tables float in
   darkness. `casino/room.js`. FIX: a wallpaper canvas texture (gold damask on plum) on the walls + lit sconce strips + a
   mirrored ceiling band; 1–2 draws. (casino-04/06, casinorl up)
9. **Hustle jobs: the dispatcher's line is a quoted sentence in a box ("DVORAH (dispatch): '…'") and the radio ticker box
   sits ON it** (sideways). `features/hustle` HUD. FIX: the dispatcher as a call chip with her drawn face (`phone/faces.js`),
   one short line, the radio ticker never over it. (hustle-07/08)
10. **Hotel room + pool deck: big flat untextured planes** — a cream floor, a plain brown wall, a slab bed, the pool deck
    and a slab lounger. `features/hotel/room.js` / `pool.js`. FIX: a carpet pattern + wall panels / a padded headboard,
    deck tiles + slatted loungers (canvas textures, no new draws). (hotel-08…14)
11. **The Jobs log (pause › Jobs) is a wall of words**: "0/0 done · best review: –" seven times + a rules paragraph.
    `features/hustle` log screen. FIX: tiles with the drawn icon + one number chip; the rules line gone. (hustle-01)
12. **Pick the lock is a dark rectangle with a bar and "STRIKES ✕✕✕" text** over the cell. `law/ui.js` › `lockpick`. FIX: a
    drawn padlock whose pin rises in the green, strikes as drawn broken picks. (law-16)

Reported, not mine: the room camera's see-through Lulu filling the upright frame (hotel pool deck, the plane lounge, the casino
floor from the door) — camfix; the courthouse lobby's metal detector is a flat grey slab filling a third of the view
(roomdress / places sets); the BOOKED card covers half the cell sideways (cardui2's); the "JFK DISPATCH" toast paragraph on
arrival at JFK (`features/airport/` — report only); the controls hint "A to interact · RB run" while a fake pad is plugged in
(test only).

## Fix log
**Landing 1** (items 1, 2, 3, 4, 5, 7, 8, 12):
- `law/ui.js`: the caption is ONE framed plaque (dark glass, gold rim, drawn icon, one line + a small sub), eased in, settles out
  after 3.4 s unless its bar is still counting; a \*direction\* is never printed (`core/showit` parse, quiet); the UNDER ARREST
  header is one line with drawn sirens — upright it sits top-left clear of SKIP; law bubbles slide under the plaque / bar /
  header; PICK THE LOCK = a drawn padlock (opens on a win), brass pins that pop up, drawn ✕ strikes.
- `law/scene.js` + `court.js`: every court line passes its speaker's Person — the judge's lines show the JUDGE's face.
- `day/index.js`: HOME FOR DINNER = a drawn house, Ima's line, coin chips (+60, ★ +100); `style3d.css`: the centre banner is a
  solid cream card (nothing reads through it).
- `casino/room.js`: every cabinet = side panels + chrome edge + gold bezel + a lit button deck + coin tray + lit topper + a red
  stool seat, and ONE attract-screen atlas (each machine's name + reels + payline + bulbs) on one merged mesh of 12 screens;
  the walls papered (gold trellis on plum, world-scaled UVs) + wall sconces.
- `casino/table3d.js` › `tableCam`: upright = the table's width decides the distance, seen high + steep, never through the
  ceiling or past the walls (Hold'em upright was a black screen: the camera stood outside the front wall).
- `casino/strip.js`: upright = badges above, every button on ONE row; the room's controls hint never under a seated game.
Pictures: `3d/docs/qa/artpass2-{before,after}-{law-11-arrest-cuffs-up, law-22-serving-side, law-20-court-plead-up,
day-03-home-for-dinner-{up,side}, casino-08-slots-phone-side, casino-04-floor-side, casinorl-02-roulette-result-up,
casinobj-01-bj-play-up}-2026-12-05.jpg`, `artpass2-before-casinohe-01-holdem-decide-up` / `artpass2-after-casinohe-01-holdem-up`.
Dropped from the list: #6 (craps) — the two bubbles are the 0.15 s cross-fade of one anchor, not a real stack.

**Landing 2** (items 9, 10, 11 + found on the way):
- `hustle/jobs.js`: a job's opening card = its drawn badge in the job's colour + the name + who sent it as a small name label +
  their line (was `DVORAH (dispatch): "…"` typed out); `hustle/ui.js`: the radio card steps aside (fades) while a card is up top.
- `hustle/log.js`: the Jobs log = tiles (a drawn badge per job, ✓ + a number, the record as a small chip; never-tried jobs
  faded), the last jobs as rows with a drawn ✓ / ✕ and a coin chip; the rules paragraph is gone; 3 columns on a phone too.
- `hotel/room.js`: her room's surfaces from ONE atlas on one merged mesh — oak planks, a red rug with a gold border + stars,
  walnut slats, a tufted headboard, a striped cream wallpaper; `hotel/pool.js`: the deck in stone tiles (one draw), loungers
  with rails, legs and a striped cushion.
- `casino/roulette.js`: the result SHOWN on the layout — every spot the number covers lights gold (its own cell brightest),
  her winning chips get a gold ring, the losers go dim.
- `cameos/er.js`: the ER's "...beep... beep..." caption is two soft monitor beeps instead.
- `party/index.js`: the party lobby's game tiles + the start button use the drawn icons (not 🏁 🪙 🚓 emoji).
- fix-ups from the coordinator: the UNDER ARREST header upright stops left of SKIP and its charges wrap (never "…"); the
  roulette result lights stronger (the number's own cell solid gold).
Pictures: `3d/docs/qa/artpass2-{before,after}-{hotel-08-room-in-up, hotel-13-pool-deck-up, hustle-01-log-up,
hustle-08-cab-ride-side, party-01-lobby-side, casinorl-02-roulette-result-up}-2026-12-05.jpg`.

**Landing 3**: the arrest's camera (`law/arrest.js`, law's own scene camera) aims between Lulu and the officer and steps
back on a narrow screen until both fit (he was an arm at the edge upright); the BOOKED card (`law/ui.js` CSS) docks narrow on
the right sideways (≤ 40 % of the width, compact sheet + buttons) and ≤ 50 % of the height upright — the cell stays in view.
Pictures: `artpass2-after-law-11-arrest-cuffs-up`, `artpass2-{before,after}-law-14-cell-{up,side}-2026-12-05.jpg`.

**Landing 4** (coordinator send-backs): her hotel room's ceiling (warm cream, a cove line, the pendant's pool of light) + red
curtains on a gold rail either side of the window, plumper pillows + a folded throw (same atlas / mesh / colours — no new
draws); the Jobs log 2 columns upright (3 wider), full-colour badges, dark text (nothing is locked, so nothing is faded); in
the cell she sits on the LOWER bunk's edge (on the top one her head met the ceiling); a slot reel's blank stop = three gold
studs, not a grey bar; the ER title = one framed plaque with a drawn icon (cameos captions iconized).
Pictures: `artpass2-after-{hotel-08-room-in-up, hotel-11-room-bed-up, hustle-01-log-up, law-14-cell-side}-2026-12-05.jpg`.

## What's left (ranked)
1. Roulette: a glow on the wheel's winning pocket + her chip stack sliding to her on a win (the layout lights already).
3. 👯 Friends (E) not pictured with two players (the party lobby was): stage two pages (`friendsworld.js`) and judge the
   other player next to her.
5. Hotel lobby upright: the room's name plaque (the interiors engine's `H.roomSign`, shared by every room) sits over the
   split-flap board for its first seconds — needs a per-room "keep clear" hint in the engine, not done (shared code).
6. The hotel room rug's stars read large on an upright phone (atlas cell, `hotel/room.js` › roomSkin).
Reported elsewhere: see-through Lulu upright in rooms (camfix), the courthouse metal-detector slab (a room agent), the JFK
DISPATCH toast (airport, report only).
