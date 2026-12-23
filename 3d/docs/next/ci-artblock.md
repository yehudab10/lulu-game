# 🎨 One block, done properly — the art + motion trial (roadmap 91: `ci/artblock`)

The owner, 2026-12-22: "could [we] improve quality of stuff in game if u have a dedicated agent create real 3D graphics… improve the look while also making it smoother to run?" and, to a trial on one block of Avenue J that he compares before anything rolls out: "Yes."

## Where we are (measured 2026-12-22, all 438 .glb files)
- 0 carry a texture, 0 carry painted vertices: flat materials, no wear, no baked shadow. (Some surfaces get code-drawn pictures at runtime.)
- 3 have a skeleton with clips. Everybody else is stiff parts turned by code (`core/anim`, the people rig, knees since today).
- Median model 2,928 triangles, the biggest 28,592: many spend triangles where a texture would do, and many materials = many draws.
So there is room for BOTH: richer surfaces, fewer draws.

## The trial: one block of Avenue J, everything on it
Pick the block she sees most (storefronts, sidewalk, a kerb with parked cars, trees, a bench, a hydrant, the train above if it's there). Everything a player sees standing in the middle of it belongs to the trial, and nothing outside it changes.
1. **Surfaces.** A small shared set of trim sheets / atlases (brick, limestone, painted wood, metal, awning cloth, paving, asphalt, bark) in ONE stylised hand: soft painted detail, worn edges, no photo noise. Few materials, shared, compressed for phones (KTX2 or what measures best).
2. **Light that costs nothing.** Occlusion and soft light baked into vertices or the atlas; contact where things meet the ground. It must agree with the live sun, dusk and night (street lamps, shop windows), so bake occlusion, not a sun direction.
3. **Shapes.** Real silhouettes: cornices, window reveals, fire escapes, door frames, rounded edges where light catches; triangles saved where nobody looks. Proper far versions.
4. **People.** One good base body (man, woman; child and bubbe proportions as morphs or variants), skinned, a face that can blink, talk and smile, hands that hold; clothes and hair as today's parts so every existing person, uniform and outfit still maps on. Twenty of them walking the block in few draws.
5. **Motion.** Recorded motion, retargeted to the skeleton: walk × 3 characters, idle × 3, turn, sit / stand, talk with the hands, point, laugh, push a stroller, a shove and a fall (`ci/ruckus` will want those). Blended by the code we have; feet don't slide.
6. **The picture.** Sky, fog, grade and exposure tuned for this block, morning, noon, dusk, night, rain.

**The look:** still OUR cartoon (golden rule 12, the tone rules): warm, chunky, funny, Brooklyn. Not realistic, not generic "low-poly pack". Somebody who knows the game should say "it's the same game, wow", and Lulu must still look like Lulu.

## Pass or fail
- **Looks:** the same camera, same hour, before | after: street level, close on a person, across the street, from the car, night, rain; plus motion as strips. If a stranger wouldn't pick the after every time, it isn't there yet.
- **Speed:** the block on LOW, MEDIUM and HIGH, ≥ 8 alternated pairs each: draws, triangles, texture memory, load time, download size. **No worse on any; fewer draws.** If it's prettier and slower it failed: say so.
- **Rolls out:** write what each further block / room / person costs in work and megabytes, and what can be done by script. A look only one block can afford is a failure too.
- **Phone honesty:** all our numbers come from a machine without a graphics chip. Make it easy for the owner to judge on his own phone: a link (`?artblock=1`) that starts him on the block with a TODAY | NEW button (as `features/looktest` did, with its fps reading).

## Rules
- OFF for players (`SWITCH.on = false`; `?artblock=1`). It goes on only after the owner has seen it and said yes; the coordinator asks him.
- Sources: made here (Blender scripts in `3d/blender/`, committed with their output) or CC0 / MIT only, each with its source, author and licence in `3d/CREDITS`-style notes; read the licence itself, not a list's word for it. Nothing "free to use" with strings, nothing ripped, no brand looks. No paid service, no generated images from outside.
- Colliders, door spots, sizes and stable ids stay exactly where they are. Nothing holy as decoration. A mezuzah stays a mezuzah.
- The game must still load fast: textures for a block arrive with the block, are freed after it, and an old phone never holds two towns.

---

# ROLLING OUT (2026-12-23, `ci/newlook`)
**The owner's word.** On the pictures, 2026-12-22: "Seems like a good improvement! Go ahead". Asked which Lulu and whether to roll it out to all players, 2026-12-23: "I can't check the fps rn- I guess do what u think is best." (read in his own message, in the coordinator's session). Decided by the coordinator: roll out step by step; nobody has timed it on a phone, so the phone does.

| step | state |
|---|---|
| 1. each device times itself | landed `e983194a`, OFF |
| 2. street things solid | landed `d0363e7c` |
| 3. the block live on MEDIUM + HIGH (LOW keeps today's) | LIVE since 2026-12-23 04:06 UTC (landed by the coordinator; `4fee6214` on top) |
| 4. the new people in the four US towns, MEDIUM + HIGH | redone close up on `ci/newlook`, switch ON there; the coordinator looks, then lands it |
| 5. the new Lulu (when she can wear everything) | begun: on her own skeleton, OFF (`?newlulu=1`); see the hand-over below |

**Step 1, decided:** the numbers and why are at the top of `check.js`. Not a GPU timer (iPhones have none) and no hidden extra renders (a missed frame each): her own frames, as she plays. A device that never gets the same view on both within three rounds keeps NEW, and looks again next time. It has only been tested with made-up frame times + a made-up clock in the real page; no real phone has run it yet.


**Step 3, the numbers** (2026-12-23, after `ci/smooth`'s packed sheets + one-draw street props; noon, 844 × 390, software drawing; draws + triangles = the median difference of the pairs):
| level | camera | draws NEW − TODAY | triangles | time, median of the pair ratios |
|---|---|---|---|---|
| MEDIUM | street (8 pairs) | 167 → 162 (one pair) | 229k → 206k (one pair) | × 0.87 (0.72–1.04) |
| MEDIUM | wide (9 pairs, beside a second run) | − 2 | − 14k | × 0.92 (0.81–1.04) |
| HIGH | wide (9 pairs, beside a second run) | − 3 | − 21k | × 0.86 (0.76–0.95) |
| MEDIUM, nobody of the crowd out | street / across (1 pair) | 158 → 158 / 169 → 156 | 167k → 166k / 181k → 177k | 1 pair says nothing |

**Memory is still NOT "no worse"** (`memory.js`, on the card, NEW − TODAY): LOW + 2.4 MB textures, + 3.9 vertices · MEDIUM + 8.4, + 4.9 · HIGH + 9.5, + 4.9. What pays for it: the town's own sheet, packed the day before on every chip that reads ASTC / BC7 (− 16 MB, for everybody, new look or not; this machine's chip doesn't, so the totals here show it unpacked). So a phone holds less than it did two days ago, but more than it would with today's street.
**Where it comes from** (MEDIUM, textures): the atlas 5.3 MB, the shop signs 1.5, the people's picture 1.3, clouds 0.2. Vertices + index: the bodies' shared buffer ~3 MB, the rest the block itself. Step 4's target (coordinator): level with today or better. NOT met: the buffer is no bigger than step 3's in practice, nothing was won back.
**LOW keeps today's street**, for that reason: an old phone is where memory runs out. (Its empty street also had 18 % more triangles in `ci/artblock`'s table; not measured again.)

**Decided in step 3:** no note on the title beyond one small what's-new · the look first shows once the block has been out of the picture, so somebody who stands still sees today's until she turns away · `?artblock=1` keeps the panel, for the owner · her friends may see the other look on their own phone: only drawing differs, nothing is sent (a trunk is solid only for whoever sees it).
**Found on the way, fixed:** a dog's lead (and anything a walker carries) ran off to the far end of town: the hand was given in the block's own coordinates. A kid on a scooter walked on it. Passers-by and kerb cars right at the lens filled the screen (today's step aside). A policeman or a raccoon standing on the block would have become a plain man. The self-check only timed her in the car (on foot the game's state is `footRun`).
**Pictures:** `3d/docs/qa/artblock-live.jpg` (somebody else's sign, Shabbos, Chanukah, snow, rain, Friday before candles). **Tests:** 30 files on this machine (`runlocal`), all green but `smoothleak` once: it swings by ± 50 shapes on main without any of this too, and runs on LOW, where the block isn't loaded; green when run again.


## Step 4: the people (2026-12-23)
(Pictures: `3d/docs/qa/artblock-towns.jpg`, TODAY | NEW.) One view of a busy pavement, noon, MEDIUM, 844 × 390, one frame each way, shadow pass in (`towns.js`; who's in view differs a little between the two):
| town | draws TODAY → NEW | triangles |
|---|---|---|
| Midwood, Avenue M | 203 → 195 | 282k → 259k |
| Lakewood, Main St | 202 → 198 | 230k → 211k |
| Coney, Surf Ave | 154 → 152 | 356k → 318k |
| Manhattan, Broadway | 121 → 118 | 264k → 236k |

The card's memory with block AND people, MEDIUM, on the block (`memory.js`): textures 55.1 → 63.6 MB, vertices 19.3 → 24.7 (step 3 alone: 24.3). In a town without the block: not measured. Not measured either: time (pairs), HIGH, LOW, night, rain. (The bodies' own share, worked out: room for 38 bodies = 3.0 MB of vertices + index, whoever is about: 14 big places, 27 small; the block's 26 equal ones took 2.7.)
**Decided:** plain townspeople only (`crowd.js › PLAIN`, `HAS`); new parts: dark glasses, a badge · LOW keeps today's people (it has the room for them in the numbers above, nobody has looked at it) · an e-bike rider keeps today's body (the seat, the pedals) · a hand that goes up lets go of its shopping bag · the self-check for the people waits while the block's own is running.
**Tests** (38 files on this machine, `runlocal`, + a re-run of what was red): green but for four. `roomperf`, `showit` and `alive`'s "near her turn to look" are red the same way on main before any of this (`2794fb9a`). `alive` is also red in `features/subway` (`station.js:35`, `platform.js:23`, `ride.js:136` throw while a room is built): not a file of ours, but main's run was stopped before it got there, so NOT compared. `homes` was red once ("peds scatter", a one-frame check), green on the final code. The last commit (the buffer's two sizes) was checked with `artblock`, `artblockpeople`, `artblocksolid`, `homes` only.
**Seen, not done:** a bubbe's portrait in the dialogue box is framed a little low (`core/portrait.js` frames today's head) · today's and new figures stand side by side wherever a named character or a uniform is about · people still turn by swinging round.

## STEP 5 AS BUILT (`ci/newlook-lulu`, 2026-12-23): one mesh, whatever she wears
**The way to 2 draws, tried and measured: it is 1 draw + 1 in the shadow map, dressed.** No bpy model, no named materials, no socket meshes: her head, hair and every garment are SHAPES (`3d/blender/lulu/pieces.py`, one function each, on her own skeleton, weighted to bend with her), put together on the device into one skinned mesh (`3d/js/features/lulu/doll.js`), leaving out what a layer hides. One picture (`lulupaint.py`: each cloth drawn as a height and lit once), one shader: colours are a palette in the material, gloss (silk, leather), fuzz (velour, wool) and gold are per corner, the eyes and the mouth are laid over the skin (no cut-outs, no second draw). Which piece is which shape, and what a coat hides: `wardrobe.js`.
- Files: `3d/trial/lulu/`: `base.glb` (skeleton + her clips; today's rig is no longer needed beside it), `lulu.webp`, `<shape>.bin` (middle + far), `<shape>.near.bin` (close up only: closet, mirror, talking).
- Build: `python3 3d/blender/lulu/lulupaint.py`, `python3 3d/blender/lulu/pieces.py [--only cable,robe]` (`pip install bpy`: only its ray caster). 10 s for everything.
- Look: `scripts/lulu/poses.js`, `game.js`, `scripts/lulu/stage.js '<json>' out.png` (any outfit, pose, side, level, today's or new), `sheet.js` (the owner's sheet), `numbers.js`; outfits in `outfits.js`.
**The sheet:** `3d/docs/qa/lulu-sheet.jpg` (eight outfits, today | new, front, side, back, at 2 x), sent to the coordinator 2026-12-23. Waiting for the owner's answer.
**The numbers** (bare stage, 844 × 390, software drawing: only the ratio means anything, pairs scatter by ± 10 %; she at the middle level, 4.4 m from the camera, friends at middle / far; 9 pairs):
| outfit | draws, her + her shadow | triangles, her + her shadow | frame, one Lulu (ms) | with six friends: draws | triangles | frame (ms) | download KB |
|---|---|---|---|---|---|---|---|
| own | 12 → 2 | 13448 → 6580 | 19.6 → 17.6 (× 0.9; empty 11.4) | 84 → 14 | 94136 → 41956 | 51.9 → 38.3 (× 0.73) | 251 → 195 |
| club | 13 → 2 | 13640 → 8112 | 19.4 → 17.8 (× 0.92; empty 11.7) | 91 → 14 | 95480 → 48528 | 51.4 → 39.8 (× 0.78) | 251 → 205 |
| vort | 13 → 2 | 15060 → 9520 | 20.6 → 19.2 (× 0.94; empty 11.8) | 91 → 14 | 105420 → 58392 | 53.6 → 42.5 (× 0.8) | 251 → 220 |
| puffer | 14 → 2 | 14932 → 9580 | 19.1 → 18.3 (× 0.97; empty 11.8) | 98 → 14 | 104524 → 58548 | 52.4 → 43.2 (× 0.83) | 251 → 213 |
| camel | 13 → 2 | 14608 → 8408 | 18.3 → 18.3 (× 1; empty 11.7) | 91 → 14 | 102256 → 53944 | 47.8 → 42 (× 0.88) | 251 → 229 |
| robe | 13 → 2 | 13892 → 7268 | 18.1 → 18.4 (× 1.03; empty 11.7) | 91 → 14 | 97244 → 46444 | 46.5 → 40.6 (× 0.88) | 251 → 198 |
| gelt | 13 → 2 | 13484 → 9508 | 20.2 → 19.7 (× 0.97; empty 11.5) | 91 → 14 | 94388 → 60644 | 51.3 → 43.2 (× 0.84) | 251 → 215 |
| trench | 13 → 2 | 14608 → 10028 | 18 → 19.1 (× 1.06; empty 11.6) | 91 → 14 | 102256 → 64356 | 47.9 → 44.5 (× 0.93) | 251 → 245 |

After the coordinator's notes (2026-12-23): the shapes' files are deflated (`unpack.js`: the browser's own unpacker, or forty lines for an old Safari; both give the same bytes for all 100 files), so an outfit is now a SMALLER download than today's Lulu; the close-up shapes come on top, only when she is seen close. Her picture is packed on the device (~1.3 MB instead of 5.3, worked out; this machine's chip lacks the format). Close up, the puffer outfit draws 1.2 x today's triangles (1.3 x with her shadow; was 1.4). One Lulu alone is level in time here, not faster. Pearls are a string, the velour has no patches, both salon styles looked at with camel, trench and robe.

**In the game behind `?newlulu=1`** (OFF for players; `lulu/index.js › NEW`): `newlulu.js` makes a `LookPerson` as today's (same bones, sockets, poses, gestures) whose drawing is a `Doll`. Seen working in the running game: on foot, the closet, the shops, the fitting room, the window's dummy (no face), the dialogue portrait. Blinks, talks, smiles, laughs, shuts her eyes (`tickDoll`, from the pose she's in). The level follows how big she is in the picture. Her picture is packed on the device (`squeeze.js`), half size on LOW, where her material is also the cheaper one.
- **All 49 shop pieces and all the prize pieces have a shape** (45 shapes); both salon styles (a third of today's corners); the 17 job uniforms too (2026-12-23, `3d/blender/lulu/uniforms.py`; sheet `3d/docs/qa/lulu-uniforms.jpg`, made with `sheet.js <out> uniforms`): each `career_<id>` is a shape `<id>` (its clothes + what it carries), `<id>C` over a coat (the things alone, the coat stays), and for four of them a hat (`capcop`, `strawhat`, `visor`, `headset`, + `B` over the big & bouncy). `wardrobe.js › JOB` says what each hides. A jacket takes the colour of her TOP and brings its own shirt, so the set is right as the job gives it and never clashes with what she had on. `newlulu.js › uniform` is only for a uniform nobody has modelled.
- What hangs from her left hand (pocketbook, briefcase, clipboards…) now follows her palm (`cloth.js › carry`); before, it stood still beside her hip. Uniform traps: a bit named `slim` / `thick` / `puff` is the same belt or bib in another size (one is always left out); `tuck` isn't a bit: it makes a skirt lie closer under a jacket (`doll.js`); a printed cloth must never be quite clear in the sheet's alpha, or the packed picture loses its colour (name tags were black in the game).
- `clothes/wear.js › dress()` hands over to `obj.userData.dress` when she's the new one; `seen(obj)` tells what either Lulu has on (tests use it). Colours by name (salon, a disguise): `doll.paint("Hair").color.set(c)`.
- Looked at from the stage: sit, wave, cheer, point, dance, cuffs, clap, facepalm, talk, jump, walk, run, from below too. The skirt is closed; a coat hides the skirt above y 0.40 (bits `skirthip`, `skirttop`), so nothing comes through on a seat.

**Traps:** what lies ON a coat must bend where the coat bends (`ys_of`), or the coat comes through it when she sits · poles of a flipped sheet · positions are 16 bit over ± 2.5 m (the Avigail bun is 2.05 m up) · a shape's file is fetched the first time it's worn: until then she keeps what she has on, and a brand-new Lulu starts in her own clothes.

**Second session (2026-12-23, later): every pose, her car, the salon, friends, the numbers in the game.**
- **Every pose looked at AND counted:** `scripts/lulu/poses.js <dir> all own,camel,puffer [xray]`: 40 poses (the game's own: falling, flung, face down, swimming, dancing, cuffs, seats of three heights, the coaster, stairs both ways, punches, hugs, bows) from 4 or 12 sides, from below too. `xray` paints a thigh or knee that shows magenta and the inside of anything green, and counts them. Result: nobody can look up her skirt from anywhere; what is left of "leg" is her knee just under the hem in a run seen from below, in tights. Found and fixed: a coat's lining and the skirt's cut edge came through the coat (`pieces.py › inside`: a lining bends with the rows of its own cloth; `doll.js › madeUp`: a skirt under a coat begins inside it, above the lining) · a hole at her waist when she bends (a waistband goes with the hips, the blouse reaches a hand down into the skirt) · the skirt flipped up behind in a run (`cloth.js › modest`: no heel higher than the cloth can go). "inside" counts > 150 in a coat are the lining's hidden side and the silk bow's two-sided tails: nothing the game draws.
- **She drives** (`lulu/driver.js`): the Lulu who walks sits in the car's own `Driver` node in what she has on; her back, head and hands are read off `banter/rig.js`' springs every frame, so bops, waves, looks, honks and the photo poses (`play/poses.js › carHands`) all work. The little baked one is only not drawn.
- **The start waits for her** (`models.js › bootWait`): a scene that began at once (the salon) was played by today's Lulu to its end.
- **Seen in the running game** (`scripts/lulu/game.js <case> <dir> [tier] [today]`, `WEAR=<outfit>`): driving (coat, shades, photo poses), the salon + its mirror, the closet, Ima's table, the clothes shop, the lanes, the ruckus gym, six friends on Avenue J (three hairdos, hair colours, an old copy that sends only a colour, the jumpsuit).
- **Numbers in the running game**, Avenue J, noon, 640 × 420, software drawing, 5 alternated pairs in one page, ONE run each, with other work on the machine (NONE = nobody):
| level | who | draws today → new (none) | triangles today → new (none) | time new / today |
|---|---|---|---|---|
| MEDIUM | her alone | 119.7 → 112.3 (108) | 170.9k → 167.1k (149.7k) | × 1.02 |
| MEDIUM | with six friends | 198 → 123.4 | 271.9k → 208.7k | × 1.00 |
| LOW | her alone | 85 → 73.8 (72.8) | 78.9k → 75.2k (71k) | × 1.02 |
| LOW | with six friends | 153 → 79.6 | 130.2k → 89.8k | × 0.94 |
Memory on the card, seven Lulus: shapes 1,441 KB → 660 (MEDIUM), 501 (LOW); her picture, packed, + 1.33 MB (MEDIUM), + 0.33 (LOW). So MEDIUM + 0.55 MB, LOW − 0.6 MB. Not faster HERE: this machine pays for pixels, a phone pays for draws; not measured on a phone.

**Third session (2026-12-23, evening): everywhere else, the scenes, the switch.**
- **Every copy of her car** (`lulu/little.js`): friends' cars (the party's and the ones the shared road bakes into one mesh), the garage's show car, the party lobby, grid and podium, the jail's kerb. The real one is sat at the wheel once, on the device, and written down as plain meshes with the old names (`Skin`, `Shirt`, `Hair`…), eyes and mouth as a fine net of colored corners; `car.js › models.lulu` hands out a copy of the template with her in it (`SEATED`), so nobody else had to change. She wears her own clothes there, whatever a friend has on, as today's does.
- **Any hairdo at once:** the factory waited for today's rig of a hairdo and showed the old STIFF Lulu meanwhile, new or not (the salon's preview, the hospital after it). The new one needs no rig. `spawnPerson(key, { exact: true })` = this hairdo even if she wears another (the salon).
- **The salon's foils** lie on her hair, round the back.
- **Small faults:** the first-aid bag has a heart; a skirt lies closer under a jacket (`doll.js`, `tuck`), so no thigh pushes it out in a run. The five uniforms over the triangle target were left: it isn't free.
- **Lying down** (the hotel's bed looked straight into her robe's open hem): the cloth falls flat onto her legs (`cloth.js`, `flat`); X-ray count 0 in four outfits. In the room itself that wasn't it: she lay there in the SEATED pose, knees in the air (today's legs went through her robe): `hotel/room.js` straightens her legs, for either Lulu; test `hotel`. Look at the running game, not only at the stage.
- **Seen, new Lulu, nothing wrong:** the hotel's bed, robe, pool · her dog on its leash, a dance · all 24 things from people's houses in her hand · the beach's lounger · the salon's foils and reveal · arrest, booking, cell, picking the lock, jailbreak, serving time, court · the prison camp's cell, mess, yard, talk · hospital bed, wheelchair, busted in the gown · the wedding to the bouquet · both disguises, the jumpsuit · night, rain, both · Dina's picker · the lobby · ostriches, a crash, knocked down.
- **Decided:** in the films she stars in she stays the five-limb figure (`cinema/star.js`, `plain`): so is the whole cast, their costumes are sewn onto those limbs. The poster is the new one. · A stroller is never in Lulu's hands in the game (Fayge pushes it), nor a tray.

**The `party` test with her ON (red 2 of 16), explained: not her.** With her OFF it was red 1 of 16. When a race starts every page stands still while shaders are built (13–23 s here, in software drawing, three pages on one graphics process); a host silent for > 4 s while driving is replaced by another screen (`party/net.js › hostAlive`), and then the three checks at the results fail. Shown with her OFF: the host held still on purpose for 6 s = the same three failures. (The first time-out, "on the grid", waits 30 s: the same freeze; not caught in the act.) Total time frozen, 3 pairs of runs, all pages: 241 s with her, 243 without; after the change below 262 / 255: level. Nothing in the test was changed.
Found on the way: a shader was built for her file's stand-in material and for today's rig; now her own is built ahead instead (`registerModels({ dress, cold })`): 51 programs in a scene with one friend's car, today's 52.
**Left:** the owner's answer. Then "SWITCHING HER ON" below.
**Found by the way, not hers:** the closet's card stood in front of her on a phone: mended for today's Lulu too (`clothes/stage.js › besideCard`). In the ordinary game nobody sits at Ima's kitchen table: its chairs are tucked in.
**Uniforms, not good enough yet:** in a full run the raised thigh pushes the skirt in front of a jacket's hem (near, the nurse: a thin dark line; mended) · the headset's cups sink into the big & bouncy · black cloth shows little of its folds · nurse, judge, mayor, reporter and the cop with the cap are over 1,600 triangles at the middle level.
**Tests** (this machine, 2026-12-23, before main was merged in): switch OFF, 14 files green: `core platform banter play clothes clothesjfk lulu luluskeleton newlulu lulucarry luluperf cameos artblockcloth multiplayer` (`luluperf` was red once with three jobs on the machine, + 18.6 %, and green alone, − 2.6 %). Switch ON: `banter clothes clothesjfk law lulu luluskeleton lulucarry luluperf multiplayer newlulu cameos` green; `play` looked for the little driver's posable arms, taught to know either. After the merge: OFF `core platform play lulu luluskeleton newlulu firststart` green, ON `core play newlulu lulu clothes cameos skip firststart` green. NOT run: the rest of what `affected.js` names (all 793: `models.js` is everybody's).
**To see her:** `lulu.boats/3d/?newlulu=1` once this is on main; from the branch: `npm run serve`.

## HAND-OVER 2026-12-23, afternoon (the new Lulu, fourth session)
**State:** OFF (`PLAYERS = false`), waits for the owner's yes through the coordinator; then "SWITCHING HER ON", in its order.
**Done this session:**
1. **In every copy of her car she sits in what she wears** (`little.js › carWear`, `ctx.lulu.inCar`): friends' cars (the party's, and the shared road's: still ONE mesh), the lineup and the podium, the garage, the jail's kerb. The real one is sat at the wheel in that outfit once (5 to 20 ms here), kept for the last 12 outfits; six friends at once are made one after the other. Nothing new is sent (`d.x.ot` / `d.ot` were there). Until an outfit's shapes are here she wears her own. A friend's waving sleeve has her sleeve's color. Baked cars: the last 24 are kept (before: all of an evening's), for today's Lulu too.
2. **The salon's cape** (`cape.js`): laid over whatever she wears, her hands on it; the check in `newlulu` measures that nothing comes through. **The headset** lies on the big & bouncy AND on the 'Avigail' (`headsetA`), found by touching the hair (`uniforms.py › over_hair`).
3. **The device check was rebuilt** (`device.js`), see "Which devices" below. What was wrong with the first one: it asked its note before the graphics level was known (always "high") · no answer, a failed one, or two pairs counted as "new" · it sat in the loading screen, where a phone is busiest, and the start waited for her files up to 12 s · a file of hers that didn't come could stop the whole start · a second window looked like a page that had died · Safari's clock makes steps of 1 ms, too coarse for one short picture.
4. **Uniforms at the middle level:** nurse 1,819 → 1,551, judge 1,706 → 1,598, mayor 1,842 → 1,554, reporter 1,610 → 1,570, cop 1,536 → 1,488 + cap 574 → 510 (so 1,998 together: the only one still over 1,600, more would show). Near and far as they were.
**Pictures:** `3d/docs/qa/lulu-cars-salon.jpg` (friends' cars, the cape, the headset). **Never done:** a real phone.
**How to look:** `scripts/lulu/game.js <case,…> <dir>`: `held` (all 24 things), `looks` (disguises, night, rain), `cars`, `garage`, `beach`, `salonall`, `dog`. The bare stage isn't enough: it missed the hotel's bed. Pictures by a test: `--shots`; an ON and an OFF run write the SAME file names, so give each its own worktree.

## SWITCHING HER ON (DONE 2026-12-23, the owner's yes: "U can do the new lulu i think"; her files are in `3d/assets/lulu`)
**The switch:** `3d/js/features/lulu/index.js › PLAYERS = true`. `?newlulu=auto` = exactly what players would get, and it says in the console what it measured and decided · `?newlulu=1` = her, without asking the device · `?newlulu=0` = today's Lulu, for anybody, after the switch too.
**Which devices: all of them, LOW too** (she's a few draws and a smaller download everywhere, and on LOW she holds less memory: the tables above), each with its own say:
- **In doubt: today's Lulu, and the start never waits for a timing.** So the first visit after the switch is today's. Once the game has all it needs, the new one's files are fetched; then, in a quiet moment (the title or a menu, open for a second, the page in front), seven of today's and seven of the new one are drawn into a hidden picture, 11 pairs, a pair every few frames (~2 s in all). **The answer counts from the NEXT start**: no face ever changes in the middle of a visit. A start that knows "new" gives her files at most 1.2 s more than the rest needs; not here by then = today's for that visit.
- **Clearly slower = at least 1.3 × today's time AND at least 1.5 ms a frame longer, for all seven together** (the median of the pairs) = today's, until `LOOK` in `device.js` goes up. **No answer** (= today's, asked again another time, five times at the most): fewer than 7 pairs · today's own times scatter by more than 60 % (a busy phone) · a quarter of the pairs say slower · a clock that is too coarse · the card gave up · no files. A menu closed too soon isn't a try. No storage or "save data" = never asked, today's.
- **A page that died while she stood** = today's at the next start; twice (without five calm minutes between) = for good. **A card that gave up** in front of her eyes = for good. Kept in the device's own storage (`luluHer`), an answer per graphics level (it holds for the levels below, not above), never in the save: a save travels to other devices.
- **To see it on a phone:** open `lulu.boats/3d/?newlulu=auto&qa=1`, stay on the title for about 15 seconds (or open a menu in the game), then the 🐞 tab: the line `lulu:` in its details has the times and the answer. Load the page again: now she is the one it decided on. On a computer the console says the same (`[lulu] …`).
- Not measured on a real phone by anybody. Tested here (`newluluauto`) with made-up times, broken storage, files that don't come, and the real timing on this machine's software drawing.
**A player with an old save** sees the same Lulu they dressed: outfit, hairdo, hair color, saved looks, job uniforms, prison clothes and friends' outfits are the same ids, only drawn anew. Nothing in the save changes, so today's Lulu comes back whole if the switch goes off. A friend with an older copy of the game, or a slow phone, sees everybody as today's Lulu: only drawing differs, nothing is sent.
**The steps, in this order (one landing):**
1. `git mv 3d/trial/lulu 3d/assets/lulu`; `doll.js › DIR = "assets/lulu/"`; `index.js › NEWFILES = { luluBase: "lulu/base" }`; the builders' output path in `3d/blender/lulu/pieces.py`, `lulupaint.py`; the paths in `scripts/lulu/stage.js`. (`copy-web.js` then takes her into the app: + 2.8 MB of files, of which an outfit fetches ~200 KB.)
2. `PLAYERS = true`.
3. The note below into `whatsnew/notes.js`, with that day's date (`her: true`: a device hears of it when it draws her, not before).
4. FEATURES.md (`lulu`, `clothes`), ARCHITECTURE; `scripts/land.sh`.
5. The tests with `SMOKE3D_QUERY="&newlulu=1"` (she's there from the first page; with `auto` a fresh test page draws today's) and without, `newluluauto`, `whatsnew`, `native`.
**Today's rig stays in the repo** while devices may choose it. It is fetched beside her every time (257 KB, mostly from the cache): because her own may not come, for the timing, and because somebody makes a Lulu before her files are here, who would otherwise be the old stiff one (tried, taken out again). Remove `luluskin.py`, `lulu_new*.glb`, `artblock/lulu.js` in a landing of their own.
**The way back:** `PLAYERS = false` + land; for one player `?newlulu=0`.
**The note, ready (NOT in notes.js):**
```js
{ id: "lulu-new-look", date: "<that day>", kind: "big", her: true, emoji: "💁‍♀️", title: "Lulu got dressed",
    text: "Same Lulu, better mirror. Her sweater is knitted, her satin shines, and every coat in your closet hangs like a coat. Go look." },
```

## The brief for the new Lulu and her clothes (hand-over, 2026-12-23, night; for a fresh session)
**The owner, 2026-12-23, on her first sheet:** "Shouldn't her clothes be upgraded as well graphically? (Performance as well?)" The coordinator made that the brief for step 5:
- **A. The clothes look like what they're called.** Each piece its own cloth, and its own shape where the name asks for it (cable knit, turtleneck, button-down, pleats, satin, straight skirt, velour, wool, quilted puffer; flats / sneakers / sensible shoes / heels with their soles; tights by denier; bags, pearls, scarf, headband, shades modelled). JFK's luxury pieces the finest things in the game. Job uniforms + `limited.js` too. Every outer layer with the blouse's collar handled and with all three hairstyles. Ids, prices, names, slots, saves, friends' looks stay. Modest in every pose, closed underneath. Racks, closet, mirrors, cards show the piece she'll wear.
- **B. She costs less to draw than today, dressed:** 2 or 3 draws instead of ~11; a far version for friends, a light one for LOW; a piece's shape loads with the shop / closet / whoever wears it. Numbers today | new per outfit: draws, triangles, KB, ms with one Lulu and with six friends in view.
- **Order:** ONE sheet of six or eight outfits (today | new) for the owner first, through the coordinator; only then all of them. OFF until the owner has seen her.

**How she is dressed today** (`features/clothes/`): `data.js` = 49 pieces in 6 slots (8 tops, 6 skirts, 4 tights, 6 shoes, 7 outer, 18 extras), a piece = `{ id, slot, shape?, color, … }`. `wear.js › dress(obj, outfit)`: tops / skirts / tights / shoes only RECOLOUR the material of that name (`Top` `Bottom` `Tights` `Shoes`: clones the material, keeps the first in `userData.clBase`); a coat recolours the sleeves too and adds a merged, vertex-coloured mesh on the socket `Body`, an extra one on `Body` / `Arm_L` / `Arm_R` (shapes in today's body's metres). Other features bring shapes through `ACC_SHAPES.set(name, fn)` (careers' uniforms, corporate, finance, the mayor). `dressCar()` recolours the little driver. `core/people.js › setDresser` runs it for every Lulu, friends included (their outfit = ids over the wire). Tests: `clothes`, `clothesjfk`, `lulu`, `lulucarry`, `luluperf`, `luluskeleton`.
**What the new body can already do:** `people.py` has every garment as a PART of one mesh, coloured by slot and textured by CELL from one picture (`paint_people.py`: shirt, jacket, cable knit, cardigan + blouse; two skirts; sleeve; two shoes; four scarf patterns; free room in the picture: y 960–1024, and x 640–1024 at y 768–832). The townspeople are drawn that way: any outfit = one draw.
**A way to 2 draws (thought out, NOT tried):** one skinned mesh (cloth + skin + hair, tint per slot from a small palette uniform, the cell shift per slot, as `people.js › folkMaterial` does) + one for the face's cut-out patches. `wear.js` looks for materials by NAME, so either teach `dress()` the new body (it knows: `p.isNew`) or leave named stand-ins it can colour. Garment shapes: extra parts weighted to her bones like the rest (never hung on a socket: a coat must bend at the hip and go with her legs: `cloth_w`), swapped by index range, a coat leaving out the torso it hides. Uniforms from `ACC_SHAPES` stay on the socket until each has a part.
**Where to look first:** `luluskin.py` (the cut to her skeleton), `lulu/index.js › NEW`, `lulu/cloth.js`, `scripts/artblock/newlulu.js` (today | new on her clips), `sheet.js` (five sides of anything on the bare stage; `covered`, `rich`).
**Not hers, but open:** a middle version of the townspeople (the far figure, 1.6–1.9k triangles, serves 11–34 m: the place to save on MEDIUM; `ci/polish-home` has the tier past 40 m and LOW's choice of tier) · Coney's memory not read · towns at night in rain not looked at · frame-time pairs not measured since the skirts · seated people on a bench / the coaster in the running game not looked at.

## HAND-OVER 2026-12-23, evening (step 4 gone over close up; step 5 begun)
**Step 4 (the people):** every garment, hat, hair and clip looked at from five sides (`scripts/artblock/sheet.js`, seconds; `3d/docs/qa/artblock-sheet-*.jpg`) and redone where it was wrong. `SWITCH.people` (off since the afternoon of 2026-12-23) is ON again in the commit with this line; the coordinator looks at the sheets and lands it.
- **Cloth:** six driven bones after the 24 clip bones (`moves.js › cloth`): a skirt's / coat's front + back in two halves, what hangs from each hand. `sheet.js covered` skins every clip and counts leg points no cloth covers: 15 % → 1.3 %; test `artblockcloth`. A skirt is CLOSED underneath, a hand above the hem, in its own cloth (`people.py › skirt`); in a fall her knees stay together and her legs go out along the body (`moves.js › modest`), and no heel is thrown higher than the cloth can go. Sheet: `artblock-sheet-skirt.jpg` (tights painted red to find holes). The same rule holds for Lulu.
- **A new hat** must stand clear of the hair under it (hairShort 1.055 × the skull, bob / long 1.10) with as many sides as that hair. **A new outfit** must fit its place in the buffer: `sheet.js rich`. Tights have a colour of their own (`colors.tights`, slot 8).
- **Memory, MEDIUM, NEW − TODAY:** on the block textures + 5.6 MB (was + 8.5), vertices + 4.2 (was + 5.4); people alone: Lakewood + 1.4 / + 2.8, Manhattan + 1.4 / + 2.7; Coney: not read. NOT level with today. How: the sheet's mask is its own half-size picture (`squeeze.js › paint: "mask"`), the signs have none, 16-bit places. Next to try: the people's picture (1.3).
- **Weather:** snow lies on the block (`material.js › abSnow`), pictures `artblock-weather.jpg`. Towns at night in rain (`towns.js <town> <dir> <street> <along> medium night/rain`): run, not looked at. Time (pairs) not measured again since these changes.
**Step 5: the way in is found and stands, OFF (`?newlulu=1`):** `3d/blender/artblock/luluskin.py` cuts the new body to HER OWN skeleton (today's bones, rest pose, material names, clips) → `3d/trial/lulu/lulu_new{,_bouncy,_avigail}.glb`. `features/lulu/index.js › NEW` swaps the model in the one factory, `lulu/cloth.js` drives her skirt. Today | new: `scripts/artblock/newlulu.js`, `3d/docs/qa/artblock-newlulu.jpg` (her knee comes through today's skirt when she runs; not through the new one). Seen working: the bar, standing + a sit, both from behind only, no errors. All three of her hairstyles have a model.
**The coordinator's word on her first sheet (2026-12-23):** "lovely, she is HER"; shown to the owner as an early look, no answer yet, don't wait for one. Their notes are done: red lips, a lighter fringe (`people.py › ROLL`), the dashed line at the waist (`luluskin.py › tuck`). Still theirs: every hairstyle, coat, dress, bag, the car seat, mirrors, friends' screens; nobody can ever look up her skirt.
**Left for step 5, in this order:** (1) every pose in pictures: wave, cheer, sit (front!), swim, dance, fall, cuffs, holding things; (2) the wardrobe: colours should follow by material name (not tried); each coat / puffer / cardigan / robe / bag / scarf / headband / shades / pearls + the job uniforms (`ACC_SHAPES`) on her, one sheet, fit the shape or the body; the shirt's collar shows under all of them; (3) the closet, shop mirrors, salon, portrait, friends' screens; (4) in the car: `lulu_car*.glb` is a model of its own, not begun; (5) her face: the coordinator wants today's small red lips kept (done: today's own `Mouth`, set on the new head), so talking = scaling those lips, not the picture's mouths; blinking = moving `Eye`'s map; neither begun; (6) a far version (3.2k triangles today, 11 materials = as many draws as today's); (7) the pictures' sheet loads unpacked with her (4 MB + mips): use the town's packed one; (8) tests with `?newlulu=1`: `luluskeleton`, `lulucloth…`, `clothes…`, `luluperf`. `artblock/lulu.js` (Folk Lulu, the block only) goes when this is in.
**Also fixed here:** the pet show's chicken, the subway rooms without a trip, the first station's lantern (`alive`).

## Step 5: the new Lulu: what it takes (the list, written before the above)
Today's Lulu stays until ALL of it works; one Lulu per device, everywhere.
1. **Where she is drawn:** on foot in the world (`lulu.js` does this, on the block only: `town.js` hands it `onBlock`) · every room and set (a scene of its own: `ctx.view`; needs a Folk there) · the closet + shop mirrors (`clothes/stage.js`, `shop.js`) · cutscenes · in the car (`car.driver`, its own small model) · the other players and friends (up to 7) · the portrait. `features/lulu/index.js`'s factory is the one place all but the car go through.
2. **Hair:** every style in the salon (`luluHairStyle`) is a model of its own today, three of them skinned. The new body has one (`hairLulu`). Each needs a part in `people.py`, coloured by `hair`.
3. **Clothes** (`clothes/data.js`): top, skirt, tights, shoes are colours: tights has no colour of its own in the new body yet (the legs are a fixed tint: they need a slot). Shapes, drawn in the OLD body's metres and hung on `Body` / `Arm_*`: coat, puffer, cardigan, robe; bag, big bag, coffee, shades, headband, scarf, pearls; + what other features register (`ACC_SHAPES`: uniforms). On an arm: works today through her own sockets. On the body: each has to be fitted (a scale + offset per shape, from pictures) or remade as a part.
4. **What hangs on her:** `lulu.js` leaves her own sockets where they are, moved by her own skeleton: pet leads, held items, a stroller work as they do now (seen in `ci/artblock`; not tested one by one).
5. **The skirt.** Its points come from hem corners that follow one thigh wholly. Tried on 2026-12-23: softer weights (`people.py › skirt_w`): the hem is calm, but the knees come through the front, in a walk too, so it was thrown away. Weights alone can't do both. Next to try: two bones of the skirt's own, front and back, that `moves.js` turns each frame to the foremost and the rearmost knee; the cloth weighted front / back instead of left / right. It is every new woman's skirt.
**Then the table's steps 2–6** (Midwood's avenues, the rest of Midwood, Coney, Lakewood, Manhattan): estimates below, unchanged; the people's column is done.

---

# HAND-OVER (2026-12-22, `ci/artblock`): built, landed, OFF. It waited for the owner
**Waiting for two answers:** which Lulu (`3d/docs/qa/artblock-lulu.jpg`; today's is the default), and whether NEW runs as well as TODAY on his own phone (`lulu.boats/3d/?artblock=1`, the panel's fps). Nobody switches it on (`SWITCH.on`) without his word.
**When he says yes:** the roll-out table below, step 1 first; colliders before steps 2–5; `features/town`'s own sheet packed (16 MB back for everybody) before step 2. Going live also means moving `3d/trial/artblock/` where the app's bundle takes it.
**When he says no to something:** looks = `3d/blender/artblock/paint*.py`, `store.py`, `street.py`, `people.py`; colours + shop rooms = `data.js`; clouds, the line, Lulu = `clouds.js`, `crowd.js › WAITS`, `lulu.js`.
**Building the files again:** a new garment: `--only bodies` (2026-12-23: no clips needed). Else `python3 3d/blender/assets_artblock.py --only people` (or `pics,atlas,kit,people,moves`; needs `pip install bpy`). A new entry in `people.py › PARTS` needs `people,moves` BOTH (the list of parts travels in `moves.bin`; forget it and the part never shows). `moves` needs the CC0 clips again: `CREDITS.md`, `ARTBLOCK_CLIPS`, `ARTBLOCK_SKEL`.
**Looking + measuring** (`NODE_PATH=/opt/node-tools/node_modules`): `scripts/artblock/` `before.js` (fixed cameras), `line.js`, `lulu.js` (`ONLY=hers|new`), `stage.js` (moves), `speed.js`, `memory.js`, `leak.js`, `play.js`. One at a time for `speed.js`: anything else running spoils it.
**Traps:** weights must sum to 255 · a feature's "talking" is lips only unless it is to HER · 26 bodies, 7 kept (`KEEP`) · a hook that throws in `crowd.js` takes Lulu and the clouds down with it · pictures with 16 extra walkers are a packed street, not a normal one.

---

# What was built (2026-12-22) — OFF for players, `lulu.boats/3d/?artblock=1`

The block: Avenue J from Coney Island Ave to E 15th St, both sides, 11 storefronts + the pizza shop.

| | what | where |
|---|---|---|
| Surfaces | ONE painted atlas (brick, stone, cloth, wood panels, tin, shutters, paving, asphalt, bark, leaves; windows, doors, 8 shop interiors), one material | `3d/blender/artblock/paint*.py`, `pics.py`; `material.js` |
| Light | occlusion in the vertices; the shops' own lamps baked as "how much falls here", switched on by the night; wet ground in rain | `kit.py › occlusion / lampglow` |
| Shapes | 3 storefronts + pizza shop, 4 kerb cars, plane trees, crook lamps, hydrant, mailbox, bench, basket, fruit; each with a light far version | `store.py`, `street.py` |
| People | one skeleton, every garment in one mesh, man / woman / child / bubbe / zeide / teen / big / thin as proportions; a face that blinks, talks, smiles, laughs | `people.py`, `people.js` |
| Motion | 27 clips (CC0); a walk played by the ground, so feet stay put; blends, an arms-only layer, hands that reach a point, a head that looks | `moves.py`, `moves.js` |

## Decided (small questions, by the builder)
- **No file of another feature was edited** except one import line in `features/index.js`: the town's pieces are lifted off from outside (ARCHITECTURE › One block of Avenue J).
- **The files live in `3d/trial/artblock/`**, not `3d/assets/`: the app bundles all of `3d/assets`, and it must not carry 1.8 MB nobody can see. Switching on = move them, and add the folder's name in `main.js`.
- **Own compression, on the device** (`squeeze.js`), not KTX2: the usual transcoder is Apache-2.0 (the rule here says CC0 / MIT) and half a megabyte more to load.
- **No `.blend`**: the scripts write the models themselves; they are the source.
- **The trees, bench, mailbox, crates… have no colliders** — the rule was "colliders stay exactly where they are". They stand against the walls or on the kerb line; a tree trunk on the north kerb can be walked through. A roll-out would add them.
- **The line** (the coordinator's note: crossed arms look cross): each person who stands about does the next thing on a list: texting, reading the menu board, hands in pockets, a shopping bag, a phone call, chatting. Someone a feature calls "talking" while just standing moves the lips and keeps the stance; the hands talk when it is to HER.
- **A rush hour**: 26 bodies (18 on a weak phone), 7 kept for the ones who stand about + Lulu; when the crowd has the rest, the nearest people get them and somebody farther off shows today's body.
- **Clouds**: cards painted in code (no file), both sets (the world's 16, the weather's 22), tinted by the same material, so night and storms still colour them; they change over as she comes near the block. At a few angles a card is seen a little from the side.
- **Lulu, two ways** (the panel's "Lulu: hers / new", or `&artlulu=new`; **hers is what you get**): NEW is moved by her OWN skeleton every frame, so every walk, wave and jump she has stays hers and what hangs on her stays put; kept from today's: the round fringe roll, full long brown hair with its two front locks, shades on her head, pink cheeks, puffed shoulders, blue top + long skirt, pink shoes (her colours are read from her model, so the wardrobe's colours carry over; a hat or garment SHAPE from the wardrobe does not). Only while she is on foot on the block. The owner picks.
- **The clips are animators' work, not (known) motion capture.** They look right; don't call them "recorded".

## Looks: the pictures (`3d/docs/qa/`, TODAY above, NEW below, same camera + hour, phone size)
`artblock-street-{noon,golden,night,rain}` · `-street-noon-low` (weak phone) · `-across-{noon,golden,night}` · `-close-noon`, `-1-close-night` (a storefront) · `-line-noon` (people close) · `-drive-noon` (from the car) · `-1-walk` (a walk in the running game) · `-lulu` (hers | new) · `-motion-{walks,sit,talk,ruckus,more}` (strips on a bare stage). Who walks by differs between the halves: the town rolls dice.

## Speed: TODAY | NEW on one running page, 8 alternated pairs a camera, noon (`scripts/artblock/speed.js`)
Software drawing, 844 × 390: only the ratio means anything, and pairs scatter by ± 20–30 %. Draws and triangles are exact (shadow pass included).

| level | camera | draws | triangles | time, median of the pair ratios (spread) |
|---|---|---|---|---|
| LOW | street | 101 → 85 | 182k → 141k | × 0.77 (0.54–0.89) |
| LOW | across | 122 → 100 | 186k → 147k | × 0.77 (0.64–1.15) |
| LOW | wide | 102 → 87 | 173k → 139k | × 0.92 (0.72–1.09) |
| MEDIUM | street | 194 → 174 | 251k → 217k | × 0.98 (0.69–1.10): a wash |
| MEDIUM | across | 183 → 163 | 240k → 217k | × 0.89 (0.79–1.46) |
| MEDIUM | wide | 179 → 177 | 240k → 222k | × 0.83 (0.77–1.08) |
| HIGH | street | 201 → 196 | 240k → 219k | × 0.95 (0.79–1.17) |
| HIGH | across | 186 → 163 | 234k → 211k | **a wash**: × 1.01 (0.83–1.23) |
| HIGH | wide | 179 → 173 | 240k → 214k | × 0.95 (0.83–1.05) |

(At the spot where the test counts, with few people about, the draws are level with today: 0 and + 1 in two runs of 9 pairs.)
(The third round, with the painted clouds, the calmer line and Lulu's parts in: the clouds alone save ~17k triangles where they're all in view. The night camera and the empty street below are from the round before, without them.) Lulu's new body was not timed on its own: she is one more person in the people's one draw, and today's Lulu still draws her shadow.

| level | camera | draws | triangles | time |
|---|---|---|---|---|
| MEDIUM, night | street | 188 → 180 | 225k → 213k | × 0.87 (0.75–1.05) |

**An empty street** (nobody of the crowd out, so the new people win nothing back; `EMPTY=1`): the time still doesn't rise, but the TRIANGLES do, because a real storefront has more of them than a box:
LOW street 66 → 64 draws, 90k → 106k triangles, × 0.81 · LOW across 91 → 88, 107k → 123k, × 0.85 · MEDIUM street 164 → 162, 162k → 173k, × 0.89 · MEDIUM across 164 → 162, 177k → 188k, × 0.94.

**What it costs more of** (`memory.js`, everything on the graphics card at that spot; this is where "no worse on any" is NOT met):

| | LOW | MEDIUM |
|---|---|---|
| textures | 32.5 → 35.0 MB (+ 2.5; was + 4.0) | 55.1 → 63.6 MB (+ 8.5; was + 10.0 with the clouds) |
| vertex buffers | 11.5 → 15.8 MB | 19.3 → 24.4 MB |
| download, once, only with the switch | ~1.5 MB | ~1.7 MB |

Cut since: the shop signs at 3/4 size (full on HIGH), the clouds' picture packed, the people's picture at half size on LOW. What's left on MEDIUM: the atlas 5.3, the signs 1.5, the people 1.3, clouds 0.2. The atlas is the block's look (bricks, shop rooms); at half size the shop rooms blur, so it stays.

### What the whole of Midwood would hold at once (MEDIUM, worked out from the above, not measured)
| | today | all of Midwood this way |
|---|---|---|
| the town's own picture sheet (`town/kit.js › Atlas`, 2048 × 2048, a canvas, NOT packed) | 21.3 MB | packed the same way: 5.3 |
| this atlas, people, clouds (shared by every street, they don't add up) | – | 6.8 |
| a second sheet of shop rooms + houses' surfaces | – | 5.3 |
| shop signs: only the two or three blocks near her | – | 1.5 each: 3–4.5 |
| everything else that's there today | ~34 | ~34 |
| **textures** | **55 MB** | **~55–56 MB: level with today** |
| **vertices** | 19 MB | ~25–30 MB: ~2 MB a block for the near ones, the far version alone for the rest |

**It is level only if the town's sheet is packed too.** Without that it is ~71 MB. `squeeze.js` takes a canvas as it is, and that change alone would save 16 MB for EVERY player today, new look or not, in every town. It is `features/town`'s file, so it is its owner's to do (not tried: its sheet's flip + who writes to it later must be checked).

**Load:** the block arrives by itself in the background (files + packing 4–6 s here with two runs on one machine, then a ~2 s build at ≤ 3 ms a frame); she sees TODAY until it is ready. HIGH's memory, a night's or a rainy frame's time, and battery were not measured.

## What rolling it out would cost (estimates, from what this block took)
| | by script? | download | on the card | work |
|---|---|---|---|---|
| another block of the same store rows (Avenue M, Kings Hwy, Lakewood's Main St) | yes: `frontsOf()` reads the town's own list; colours + rooms are rows in `data.js` | ~0 | ~2 MB of vertices + 2.7 MB of signs (0.7 on LOW), freed behind her | an hour or two once, to make "the block" follow her; then minutes each |
| a new KIND of building (house, rowhouse, apartments, precinct…) | half: the kit, the occlusion and the far version are scripts; the design is not | 30–60 KB | shared | 10–20 min each; Midwood has ~15 kinds |
| a new shop interior behind glass | the render is a script; the little diorama is a dozen lines | ~15 KB | the sheet is full at 8: a second sheet, 5.3 MB | ~5 min each |
| the new people everywhere (towns, rooms, uniforms) | yes for looks (read off today's models' materials) | 0 | ~2.5 MB, whatever the number of people | half a day: held props, Lulu, every feature that hangs a thing on a limb |
| rooms (walk-in interiors) | no | unknown | unknown | not tried here: nothing in this trial proves a room |

## Rolling it out to the towns: in this order (estimates; "work" = one agent's sessions, not calendar time)
Reading order: the biggest change she sees for the least new art and download comes first. Every step can go live on its own behind the same switch.

| step | what | reused as it is | new art | adds to the download | work |
|---|---|---|---|---|---|
| **1. The people, everywhere** | the new bodies for the crowd, the locals and (if the owner picks her) Lulu, in every town | bodies, clothes, moves, `takeCrowd` / `takeFolk` / `takeLulu` | held things (stroller handle, trays), a few uniforms | ~0.5 MB once (`people.*`, `moves.bin`), then 0 a town | 1–2 |
| **2. Midwood's avenues** | the rest of J, M, Kings Hwy: 17 rows / blocks of the same store model; road, kerbs, trees, lamps, cars; painted clouds for the whole town; the grade | atlas, storefronts, signs, street things, `cut.js` | a second sheet of shop rooms | ~1.4 MB once (atlas + kit), + ~0.15 | 2 ("the block" must follow her; that is the one real piece of code) |
| **3. The rest of Midwood** | houses, rowhouses, apartments, the station + el, library, hall, bakery | brick, stone, windows, occlusion, far versions | ~15 buildings | + 0.6–0.9 MB; today's Midwood models + atlas drop out, which is what gives the memory back | 3–4 |
| **4. Coney Island** | Surf Ave's fronts are the SAME store model; then the boardwalk, terminal, stands | steps 1–2 whole | boards, sand, stand fronts, ~6 pieces; the rides are built by code and stay as they are at first | + 0.3–0.5 MB | 2 |
| **5. Lakewood** | Main St's 13 shop rows, then duplexes, townhouses, the campus | steps 1–2; house parts from step 3 | siding, shingles, lawns: a suburb, not brick; ~8 buildings | + 0.4–0.6 MB | 2–3 |
| **6. Manhattan** | Gelt St, Broadway, Times Square-ish | people, road, cars, street things | a TOWER kit (stone foot, repeating floors, a crown) in place of code-built boxes; the 42 screens stay | + 0.4–0.6 MB | 3–4 |

**All four towns: about 4–5 MB more, in pieces that arrive with the town they belong to**, never in the first download; no town is held twice. `3d/assets` is 77 MB today, all towns and rooms together.
**The app** gets the same files, so its bundle grows by the same 4–5 MB (less today's models as they retire).
**The gate before step 1:** the owner's own phone. All timing here is software drawing. If his phone's fps reading is lower on NEW, stop there and find out why first.
**Not in the table:** rooms you walk into (nothing here proves one), Israel's towns, the highway.

**Colliders, before any step 2–5 goes live:** today a tree stands on the block with NO collider (the rule was "colliders stay exactly as they are"): she walks through a trunk. Each new street thing gets what today's equal has: tree trunk, lamp, hydrant, mailbox, bench, basket, crates = a post / box in `T.colliders` of the same `kind` and size as the town's own; never narrower pavement than today (a stroller must pass: `works`, crowd paths and doors are checked against it); the town's own hydrants and lamps keep theirs and only change looks. One test: everything taller than 0.4 m on a pavement has a collider, and no door spot is blocked.
**A child is a child:** the new child's body is given by the model's NAME, the same rule `features/ruckus` uses for who can never be hit (it was by height). Tested both ways on the street's crowd and on ten person models. A new child model must have `kid`, `child` or `baby` in its name.

**What is ready to reuse:** the atlas + painter (`paint*.py`), occlusion / lamp glow (`kit.py`), storefront pieces (`store.py`), street things (`street.py`), body + clothes (`people.py`, `people.js`), moves (`moves.py`, `moves.js`), taking a town's pieces off from outside (`cut.js`), packing on the device (`squeeze.js`), clouds (`clouds.js`: works anywhere, knows nothing of the block), Lulu (`lulu.js`: the same).

## Not done, said plainly
- **Sky, fog, grade, exposure are the town's own.** Changing them for one block would show as a jump at its edges; it belongs to a roll-out of the whole town.
- **Her car, the traffic, dogs, strollers, e-bikes, the arcade machine on the pavement** are today's. Someone who holds a feature's own thing keeps today's body too (the thing hangs on it).
- **People still turn by swinging round** in place; the turn clips are in the file but nothing plays them yet.
- **Never seen on a real phone or a graphics chip.** Every time below is software drawing: only the ratios count, and only roughly.

## For `ci/ruckus`: the body and its motion
```js
import { Folk, outfit } from "../artblock/people.js"; import { parseMoves } from "../artblock/moves.js";
const folk = new Folk({ near, far, moves, map }, 12); scene.add(folk.mesh);     // near / far: people.glb's two meshes · map: people.webp (flipY false) · moves: parseMoves(moves.bin)
const p = folk.spawn(outfit("man", 0.37, { top: "#5f8f6f" })); p.pos.set(x, y, z); p.h = heading;
p.pose.play("shove", 0.08);                                     // 0.46 s: really a big lunging HOOK, not a two-handed push; it lands at ~0.2 s (for a push: idle + `hands` L + R shot forward)
q.pose.play("hit", 0.06);                                       // a stagger, stays up (0.38 s)
q.pose.play("fall", 0.06, { done: s => s.play("getUp", 0.2, { done: s => s.play("idleA", 0.3) }) });    // over backwards (0.8 s, in place: YOU slide p.pos back ~2 m), then up again
p.pose.over("insult"); p.pose.over(null);                       // arms + chest only, over whatever the legs do
p.pose.hands = { R: [-0.1, 1.2, 0.6] }; p.pose.hands = null;    // a hand to a point in the body's own frame (hold a pie, point)
p.tick(dt, metresMoved, { far, talk, mood: "laugh" | "smile" | "flat" | "oops" }); folk.end();          // every frame; move in WORLD units ≤ ~300 from the mesh's origin
```
**Already joined up:** somebody `features/ruckus` hits on the block (`p.stunt`) tumbles in the new body: `p.root` = a whole matrix instead of place + heading, `p.pose.angles` = its limb angles over the clip.
Clips: walkM walkW walkY walkText walkPush jog · idleA idleB idleFold talk phone wave insult confused cheer yes reject · turnL turnR sitDown sit sitTalk standUp · shove hit fall getUp. `p.pose.laugh = 1` shakes the shoulders.
