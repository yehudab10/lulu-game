# The kit: how to make a person, a house, a light

Why it looks like this: [DIRECTION.md](DIRECTION.md). What it costs and what is still poor: [STATE.md](STATE.md). See it: `stand.html` (one person, `?who=oro&at=face|bust|full|hand&mood=hiding&m=dusk`), `cast.html` (all), `corner.html` (walk, go in, sit down; `?tier=low|medium|high`). They run from any static server at the repository's root.

**Once:** `python3 -m venv v && v/bin/pip install bpy numpy scipy scikit-image pillow`. Everything is made by the scripts in `3d/blender/story/`; no outside picture. **One outside thing: the heads start from MakeHuman's base mesh and shape targets, CC0** (`3d/blender/story/base/CREDITS.md`; get them once with `git clone --depth 1 https://github.com/makehumancommunity/makehuman`, set `MH_DATA=…/makehuman/makehuman/data`). `STORY_CACHE` keeps draped cloth between runs.

## A person (a minute)
A person is a row in `make.py › PEOPLE`:
```python
oro=dict(body=dict(tall=163.),                                  # body.py › WOMAN: tall, shoulder, chest, waist, hips, belly, limb … cm or factors
         face=dict(jawW=3.85, fat=1.04, brow=.18, lipU=1.2),    # head.py › BASE: forty numbers in cm. age, beard, moust, hair, hairline, hollow
         look=dict(tone="olive", hair="#3b281c", iris="#6a4526", tired=.6, ears=0),     # face_paint.py: tone olive fair dark weather · blush contour grey brows
         tints=dict(main=…, second=…, linen=…, leather=…, hair=…),                      # cloth colors; can be changed while it runs
         clothes=dict(skirt={}, bodice={}, collar={}, sleeve={}, belt={}, veil={}))     # wear.py: also leg apron cap cloak hair. {} = as cut; hem=46 = a man's coat; slot="linen"
```
`v/bin/python make.py head:oro film /tmp/x` = the head alone in 10 s, to look at the face first. `v/bin/python make.py oro` = the person: `oro.person` (close, 13,000 to 17,000 triangles), `oro_m` (a phone, 6,600 to 8,700), `oro_s` (far, 3,000 to 4,000) and one pair of pictures for all three. `./cast.sh v/bin/python <out>` = everybody. Then `crowd.py <people> <people>` = the crowd's figures, from the far bodies (8 s). What goes over the clothes (shawl, cloak) is `over.py`: it falls over hanging arms.
**A face on the measured base** (all nine have it; `face=` with `head.py` is the old way and only a fallback): one line, `on("vellida", 21.6, dict(…look…), sex=0, age=70, weight=.5, mix=(.7, .15, .15), parts={"head/head-age-incr": .7})`. Age in years, H = chin to crown in cm, `parts` = any of MakeHuman's targets; `look` also takes `years` (folds, spots), `scalp` + `hairline`, `lipU` / `lipL`, `browDY`.
**Hands** come from the same base (`mhand.py`), 760 triangles close, 420 on a phone; `fine=` for a shot from a foot away (`orohand`). **They hold something or somebody.** Empty hands in the air undo any face.
**Look at a new face from the front, three quarters and the side before anything else.** Change bone (jaw, cheek, brow) before you change the nose; stay within ±8 % of `BASE`. Nobody's nose, brow or skin is a sign of anything.

## In the game
```js
const L = await makeLook(renderer, { tier, base });  await L.place("shop/shop");  const oro = await L.person("oro", { gait: "plain" });      // plain man old child heavy tired
oro.go(x, z, { speed: 1.1, face: 0 });  oro.sitOn(.455);  oro.kneel = 1;  oro.lookAt = mose;  oro.feel({ hiding: .7, tired: .4 });  oro.say("I heard.");
oro.arm("L", "reach", { to: () => luna.palm("R") });  oro.hold("R", things.make("candil"), { level: true });        // things: cloth shoe hammer awl candil jug basket bundle spindle wax
oro.touch("L", luna, "head");                                 // shoulderL shoulderR head cheek back: it stays there while both move
L.blur = 1; L.post.u.focus.value.set(metres, depth, 1);   L.frame(dt);   L.dispose();
```
```js
const cloaked = await L.person("orocloak");  cloaked.shut(true);                     // the cloak has no pin: open, or held at the breast by her right hand; shut(false) lets go
const c = await L.crowd({ max: 40 });  c.add("wife", { x, z, tints: { main: "#5d6b7c" } }).walk([[x, z], [x, z]], { speed: 1.1, loop: true });   // wife cloak old man villager clerk girl maid
c.add("cloak", { x, z, patch: true });  figure.stand({ face });  figure.gone();      // colors come by themselves (what was cheap to dye); six metres away or more
```
**What they do with each other** (`acts.js`, see `acts.html?do=away|face|hand|pull|spin|hips|loose`, acts.jpg):
```js
await away(oro, 1.4);  oro.say("No.");            // looks aside before the answer
const f = faceInHands(oro, luna);  f.out();       // close, face to face; the taller one kneels
const h = hand(oro, "R", luna);  h.out();         // walking or standing, side by side
await pullUp(oro, vellida);                       // she sits; it doesn't work the first time
const s = spin(oro, things.make("spindle", oro));  s.out();        // gaits: "hips" (Vellida), "loose" (shoes too big)
```
Moods mix (`face.js › MOODS`): calm listening tired tender afraid hiding almostLaughing laughing happy lying grief angry stubborn shut asking. The head tilts and nods with them. .5 to .9 across a room, .3 to .6 close up. The mouth does the least: look at lids, cheeks and the inner ends of the brows first. In a chapter use `engine.js › lookFor` (ENGINE.md's `person`, `thing`, `draw`, `end`).

**A real voice** (`voice.js`): `oro.say("I heard.", { curve: loudness(audioBuffer), time: () => secondsIntoTheSound })`; in a chapter `talk("I heard.", { curve, time })`. Loudness opens the jaw, the text shapes the lips, a pause shuts the mouth and the text waits. No words: `say(null, { level: () => 0…1 })`; `hush()` ends it. Take the curve from the dry voice.
**A big cast:** `K.people(list, { small: ["sol"] })` for those nobody sees close up: half-size pictures, a quarter of the memory.

## The way in, close up
`wayin.js` (see `wayin.html`: click = turn, hold H = the hand flat; wayin.jpg). Made by `wayin.py <out>`.
```js
const w = await makeWayIn(renderer, { tier, base });  await w.warm();  w.on = (what, how) => …;     // "tk" (how loud 0…1) "falls" "lies" "runs" "there"
w.spin();  w.nudge();  w.frame(dt);  w.down();  w.lift();  w.at(turns, deep);  w.dispose();       // w.turns, w.deep 0 (flowers) … 1 (wood, lamplight), w.state
```
Turns run 2.8, 4.3, 6.1, 8.3 s whatever she does; the fifth goes on until `down()`. The sleeve, the skin's light and the table change with `deep`, by themselves. No sound in here: hang yours on `on`. `w.hers` and `w.pose` are where the two hands lie (try others: set them, then `w.rehand = w.repose = true`). `w.look(width / height)` after the page turns. The boot has its own file: `things.py <out> boot.things boot`.

## A house (two minutes)
`shop.py` is the example. `S = world.Set(seed)`; `S.box(center, size, tile, color, turn=, rough=)`, `cyl`, `lathe` (anything turned), `tiles` (a roof), `mesh`; `S.cut(wall, S.arch(…))` = a door or window. Metres, y up. Tiles: plaster stone wood cobble clay brick iron straw. `rough` = how crooked (.012 furniture, .03 to .05 walls). Then `gather`, `probe_grid(lo, hi, n)` (how the light lies in the air: **cover everywhere a person may stand**), `bake`, `save_set`. One house with its street: 16,000 triangles, one draw.
**The light is baked in four layers** (sky, evening glow, lamp 1, lamp 2), so one picture serves every hour and the lamps may flicker, move a hand's breadth, and go out. Another lamp may be carried anywhere, but it lights no more than what it reaches directly.

## A light
A moment is a row in `light.js › MOMENTS` (dusk late night noon): sky above and near the horizon, ground, glow and where it stands, one far light, haze, and the grade. `L.moment("dusk", "night", t)` glides. Smoke: `L.smoke([x, y, z], { kind: "hearth" | "chimney" | "wick", k: 1, wind: [.2, 0, .1] })`, one draw for all; `.on = 0` lets it thin out, a wick stops by itself. Warm light, cool shadow, nothing black. If a face can't be read at phone size, raise `fill`, not `expo`.

## Acting: what a face does with a line
The script says the words. `look/acting.js` says how they're said, and `look/acting_<chapter>.js` is a table of it: `[ "how the line begins", "asking:.6 tender:.3", to whom, { the others: "listening >elazar" } ]`. Small amounts; two feelings at once are better than one strong one (`almostLaughing:.35 grief:.45` for "You were not!" at a farewell).
- To whom: somebody's id, a thing's id, `"down"`, `"away"`, `"out"` (far off, over the other's head), a point, or a function of `G` that finds one. Nothing = whoever spoke before.
- The look goes into the other's EYES, wherever they are. A fixed 1.50 m over the ground makes everybody look over the heads of children and of whoever sits: that was the fault one saw most in the whole of chapter 2.
- The body follows only when a neck wouldn't reach, no more than it must, and never so far that somebody turns their back on the camera.
- A line without a row still gets the right look and the scene's `base` mood. An unknown id is no error.
- For the engine: `const A = acting(G, table)` once; `A.scene(id)` when everybody stands; `A.line(id, who, text)` right after `G.turnTo` (say, tell with its first part, chat, and the lines spoken while something is done); of what's heard through a wall when it has been understood, so that one sees what it does to those who listen. It sets only `actor.feel`, `actor.lookAt` and the way somebody faces.
- Before and after: `jerusalem-acting.jpg`, `egypt-acting.jpg` (each pair: left before). `acting-engine.patch` = the engine's few lines, until they are in.
- Hands: who talks leads with one hand, now this one, now that, and about a third of the sentences need none. Both held out is a beggar.

## Before you say it's good
A face at arm's length · hands · feet on the ground · somebody turning · all three levels · by lamplight and by day · at 844 × 390. `node 3d/docs/story/look/measure.js` for the counts.

## Egypt's own (27 December)
```js
const look = await makeLook(renderer, { tier, base, surf: "surf/egypt", things: "things/egypt" });      // its own eight surfaces and things, in place of Spain's
const tom = await look.lamb();                    // tom.go(x, z) · follow(who) · nibble(() => point) · push(() => point) · tug(0…1) · skip() · rest() · up()
```
**The lamb in the stage's words** (`features/story/egypt/lamb.js`): `obj, update, pose("stand"|"pull"|"lie"), look, talk, hop, bite(thing), pull(k, slip), dispose`; `obj.userData.speed` = the stage moves him, he only walks. Not tried on the stage yet.

**The drill** (`drilling.js`) shows the state of `features/story/drill.js` as it is:
```js
const [him, her] = await Promise.all([look.person("grandpahand", { gait: "man", close: true }), look.person("atarahand", { close: true })]);
const d = await makeDrilling(look, { him, her, at: [-1.42, 2.1], facing: Math.PI / 2 });      d.show(D, dt);  d.through();  d.dispose();
```
**The second way in:** `makeWayIn(renderer, { tier, base, to: "egypt" })`, the same calls as the first. After `there` it goes on by itself: `falls lies nose sniff pushes takes gone`. MEDIUM: 30 MB of pictures.

**The field behind the row** (scene 2, sunrise): `field.py` bakes the seven houses from behind, the path, the bank, the ground with Meryt's black strip (one minute); `field.js` grows the stalks round the camera, and the land beyond.
```js
const p = await look.place("field/field", { at: FIELD_AT }), f = makeField(look, p);      MOMENTS.sunrise_eg = SUNRISE;  look.moment("sunrise_eg");      // FIELD_AT, SUNRISE, makeField: field.js. Same metres as the row's plan (row.json)
f.sync(camera);      // every frame before the picture        f.dispose();
woman.gather(1);     // bent over, both hands among the stalks; gather(0) = up again
const arm = things.make("armful", atara);  arm.userData.grow(.33 … 1);      // also: "bunch" (slipped out on the path), "heap" (by Meryt's door), "whistle"
```
A place with `sun: 1` in its file has the sun in the third layer, baked: its shadows are sharp at any distance and people add only their own. **Lamp 0 must be a dead one there** (`k: 0`), lamp 1 is the light in Atara's open door. File coordinates end at ±32.7 m from the file's middle: past that a corner lands on the other side of the world.

**Sitting, kneeling, lying** (`lap.py`, bench `laps.html?who=grandpa&pose=bench|heels|wide|lie`): `a.kneel = 1` (both knees down) · `a.onHeels()` (on her own heels: at a low board, at the bowl) · `a.onHeels(true, true)` (knees wide, the work between them) · `a.sitOn(.055)` (on the ground: cross-legged in a long robe; whoever has a short one sits on the heels by itself) · `a.sitOn(.40)` (a bench). `gather()` still has one foot in front. · Whoever's `obj` is tipped onto the back (`rotation.x` −90°) lies by himself: straight legs, feet fallen apart, the cloth sunk over them (Atara, Grandpa, Hadas, Chanan, the neighbors; the others keep the standing skirt).
For each pose the skirt was let down over the very legs of the game, in Blender, and lies as it fell: `people/laps/<who>.laps`, 32 KB a pose on a phone, 125 close. `look.person()` fetches them by itself; the robe goes on when the pose is reached, best on a cut. A new pose or a changed leg in `moves.js`: `python lap.py <who> <people dir>` again (it reads the legs out of `moves.js` with `poses.mjs`; two minutes). Who has which pose: `lap.py > WHO`. **After `make.py` the robes are made again by themselves.**
A pose nobody has a robe for bends the standing skirt, as before.

**Sleeves** (`tops.py`, bench `laps.html?who=grandpa&pose=stand&arms=clasp|hang|stick|head|front|one|side|up`): the blouse was let fall once more, over the arms of the game hanging, on a walking stick, held forward, high, far out, straight up and at a load on the head; what differs is kept in the person's own files (`meta.tops`, about 45 KB on a phone) and mixed by where each arm really is. Nothing to call. `a.arm(s, "own" | "reach", …)` without `elbow` lets the elbow hang below the hand, as an elbow does; say `elbow: [x, y, z]` only for work that lifts it. A new way of holding: a line in `poses.mjs › HOLD`, its name in `tops.py › HOLD`, `python tops.py <who> <people dir>` (two minutes each).

**On the board and on the road** (`things.py`, bench `board.html`, `?at=leave`, `?one=matzah`), all `things.make(id)` from `egypt.things`: `board` (stands on the floor, its top at 25 cm, 92 × 68) · `matzah`, `matzah2` (24 and 22 cm, 1 cm thick, the origin under the middle) · `matzahbit` (a piece for a hand) · `bitter` (a bunch of leaves, the stalks at the origin, the leaves toward +z) · `dish` (with its lid on: nobody has to see what's in it) · `saucer` · `silvercup` · `staff` 1.34 m, `staff2` 1.25 m (they stand on the origin; the hand at about .9) · `hyssop` (the hand at the origin, the leaves above) · `doughcloth` (the dough tied in a cloth; the origin is where it lies on a shoulder).

**Those who leave** (`crowd.py <people> <people> egypt`, bench `crowd.html?file=crowd_egypt&at=row`): `L.crowd({ max: 60, file: "crowd_egypt" })`, kinds `woman man oldwoman oldman youth boy girl` and `man_cloth oldman_cloth youth_cloth` (with the white cloth), undyed linen by themselves. 600 to 680 triangles each, 148 KB, one draw. For backs and outlines, 6 m and farther: near, take the real people. (`boy` is made from `make.py boy`, whose own files aren't shipped.)

**Heads in Spain:** Mosé wears his felt cap (`mose`, indoors too). In the crowd every man has his head covered: `man` (Mosé's body), `villager` a felt cap, `clerk` a linen one. Their two bodies are `make.py streetman` and `streetclerk`, not shipped; to make `crowd.crowd` again, build them into the folder `crowd.py` reads from. Antón and Gil themselves stay bare-headed.

**Hair** (`locks.py`): `make.py › PEOPLE[w]['locks'] = dict(kind='short|curly|tousled|thin|combed|wisps')`: tufts that grow out of the painted scalp, 140 on a phone, 6 triangles each, in the scalp's own paint. The white cloth: `clothes.update(CLOTH(seed))`; in the game `actor.p.head("cloth")` or `head(null)`. It costs no draw and no file. Look at every new head from behind too, in half light: `stand.html?at=head&yaw=165&m=dusk` (`&cloth`).

## Jerusalem's own (28 December)
**Shappira** at 8 (`shappira`) and at 17 (`shappira17`), one face: the same brows, mouth, ears and the small mark on her cheek (`make.py › SHAPl, SHAPp`; the mark is ours). Barefoot in the file, sandals by `shoes.js`. Both sit and kneel (`kneel`, `heels`, `bench`), the older one lies down too. `shappirahand`, `shappira17hand`: her hands from close by. In the street the older one wears a cloth: `actor.p.head("cloth")`, at home `head(null)`. For the next ones: `bands=dict(color, x)` weaves the two stripes from the shoulders to the hem, `braidL`/`braidR` (`braid.py › over`) hang forward over the shoulder, `onoff=('veil', 'tie')` makes a woman's cloth one that comes off. **Not yet:** the sash that goes round twice; flour.
**Father, Mother, Miriam at 9** (`father`, `mother`, `miriam`; jerusalem-family.jpg). Father: his wound cloth is `head("cloth")`, off by itself; the apron lies on his knees when he sits. Mother: her cloth is always on, under it a cap of linen, no hair. Miriam: a rounder face, freckles, two braids. `softveil=1` is the cloth that falls on the shoulders; `under=` the cap below it. Whatever of a head would look through a cloth that comes off steps back while it's on (`tuck` in the file). Everybody's face now does something small by itself when nothing happens (`face.js`, `think`); `face.still` stops it.
**The old man by the wall** (`oldman`, `heels`; his wound cloth is `head("cloth")`) and **the maid** (`maid`, `heels`; cloth always on, apron); jerusalem-oldman-maid.jpg. Both `light=1`. Sitting on the ground he sits on his heels: cross-legged, a dress to the calf leaves the shins bare. A man and a woman from the street (`someman`, `somewoman`) are only recipes, no files.
**Looking up at something very great** (jerusalem-awe.jpg; everybody can, made for Shappira at 8): `a.feel("awe"); a.lookAt = new THREE.Vector3(x, 25, z); a.lean = -.10`. The head goes further back than with any other mood, the mouth comes open a little, the eyes wander slowly upward, she blinks less and nothing else crosses her face. It takes 2 s to come: let the camera be on her BEFORE she lifts her head. Camera at her own height or lower, from 15–35° beside the front; best at night with one lamp high in front of her (`lamp([-.5, 2.4, 1.5], …)`: it stands in both eyes).

**Up the ladder with the oil** (`elazaroil`; jerusalem-ladder.jpg; bench `climb.html?at=4.3&yaw=140&m=noon`, without `at` he climbs): Elazar at 16 with his dress hitched up to the knee, sash tight, both arms bare. `const c = climb(a, { base: [x, 0, z], yaw, lean: .24, rung: .30, wide: .44, jug: things.make("oiljug", a), to: 60 })` from `acts.js`; `c.onStep = rung => sound`, `await c.done`, `c.speed = 0` stops him, `< 0` brings him down, `c.at = 40` puts him up there at once, `c.out()` gives him his legs back. The ladder stands with its foot at `base` and leans away from him by `lean`; the first rung is at `rung` along it. Two rungs a step, one hand slides up the rail, the jug lies on the left shoulder (`carry: "R"` for the other). **He pours** (jerusalem-pour.jpg; bench `&at=20&pour=1&t=5.5`): `await c.pour({ side: .505, y: 1.75, beyond: .15, secs: 4.5, down: .30, onFlow: on => sound })`: the jug swings out round the rail, its neck comes to lie on the rim, he tips it slowly, a thin thread of oil falls (`down` = how deep), the jug goes back on his shoulder. On the mount's own ladders (top at 27.25, rim at 27.55) his feet belong at about 25.8: `at` = the rung 1.4 to 1.5 m below `top`. Any Actor can climb, but a long dress needs a hem at the knee (`climbs=1` in make.py). Seen from in front, between the rungs, the hem over the raised knee is ragged: take him from behind or from the side.

**What they carry on the mount** (`things.py`, `things/mount.things`, 0.2 MB; `makeLook(R, { things: "things/mount" })`): `oiljug` (middle = origin) · `logs`, split wood for two arms · `torch` (hand = origin, the fire begins at y = .40) · `kinnor` ten strings, `nevel` twelve, bigger and rounder (middle of the strings, they look ahead) · `chalil` two pipes of reed (mouth = origin, they go down) · `cymbal`, one of a pair (hand = origin, strikes toward +y) · `trumpet`, silver, straight (mouth = origin, ahead). Shapes: facts/people-on-the-mount.md.

**The people of the mount** (jerusalem-kohen.jpg, jerusalem-torches.jpg, jerusalem-levi.jpg; bench `mount.html?who=kohen&do=carry&m=noon&walk=1`), light files, for seconds and not for a talk:
- **A Kohen at work** (`kohen`, `white.py`; facts/people-on-the-mount.md, 1): white linen woven in cells (one sees them from three metres), close to the body, to just above the heel, sleeves as wide as the hand and sewn on; the sash with flowers wound high, both ends over the LEFT shoulder; the wound hat; barefoot. **No portrait:** from the side or from behind, his hands full, ten metres away. `carry(a, things.make("logs", a))` from `acts.js`; he walks with it. Another man: other `tints: { hair }` and a turn away from us, never a second one beside him with the same face.
- **The old man with the torches** (`torchman`): `const j = juggle(a, things, { n: 8, fire, first: 0, lamp, onCatch: (hand, i) => sound })`. Each hand has four, throws them up inside and catches them outside; six are in the air (seven for the blink, some 9 hundredths of a second, in which a hand lets go of one and takes the next). `n: 4` for the one at the edge. `lamp`: a light of yours that goes along and lights his face. Everybody else: `torchHand(a, things, { fire, first, s: "R", every: 3.2 })`: one torch, held up, thrown now and then. Not everybody at once: give each another `every`.
- **Fire** (`fire.js`): `const fire = makeFire(24); scene.add(fire.obj)`, `fire.sync(dt)` once a frame, two draws for all of them; the tongues trail behind what flies. Fire i belongs to whoever has `first = i`.
- **A Levi** (`levi`) and how one plays (`music.js`): `const m = play(a, things, "kinnor" | "nevel" | "chalil" | "cymbal" | "trumpet", { tempo: 92 })`, `m.tempo`, `m.on = false` he listens, `m.hit()` one stroke now (for whoever counts the music), `m.out()`. Works with every grown Actor.
- **At the rail, right beside us** (jerusalem-rail.jpg): the real women and girls (`mother mama miriam miriam18 maid neighbor shappira shappira17`, other tints for strangers, `small: true` for memory). `atRail(a, { y: 1.05, z: .36 })` both hands on it (y its top above their feet, z how far ahead); `const c = clap(a, { tempo: 92, onClap })`, `c.on = false` she holds her hands together and listens, `c.hit()` one clap now. Not all of them in step. A child has the rail at her chin: she reaches up to it and looks over. `cheer(a)`: both arms up, for the men below.
- **Two crowd files, one crowd:** the crowd on the mount is `crowd_mount` of the graphics session (looking up, pointing, talking, a father with a child on his shoulders …). Whoever holds something can take my shape there under its own name: `import crowd_posed; crowd_posed.into(made, J, src)` in crowd_mount.py, before the lighter ones are made.
- **Small shapes for the many** (`crowd_posed.py`, `people/crowd_posed.crowd`, 0.3 MB, 600 to 820 triangles; jerusalem-posedcrowd.jpg; bench `posedcrowd.html?m=night`): `L.crowd({ max: 120, file: "crowd_posed" })`, kinds `kohen kohen_wood levi_kinnor levi_nevel levi_chalil levi_cymbal levi_trumpet dancer_torch dancer_torch2 dancer_torch3 dancer_up man_clap man_up woman_rail woman_clap oldwoman_rail girl_rail girl_clap child_rail boy_ladder1 boy_ladder2`. Each stands exactly as the real one stands on its bench, from eight metres on. `f.hands` (radians) lifts the right arm of a player a little, the whole arm with the torch; `c.tip(f)` = where that torch burns, for `fire.js`. Sitting women at the rail: the same, 35 cm lower. The boys stand on a ladder as `climb` says (`y` of the figure = y of the rung under the lower foot); 1 and 2 are one rung apart in their step. New ones: a line in `crowd_posed.json`, `node crowd_poses.js`, `python crowd_posed.py`.

**The tear at the neck** (jerusalem-tear.jpg; facts/2-jerusalem-clothes.md, 1): in front, in the middle, 8.5 cm from the edge of the neck opening down, by hand, standing; under it whole white linen, never skin. `acts.js › rend(mama, { onRip }).done`: both hands take hold, wait, the cloth gives (`onRip` = the sound), the hands go down, the tear stays. `a.p.tear(1)` puts it there at once, for the scenes after; `tear(0)` = whole. No file, no weight. For whoever wears a wide dress (`gown`); not for Yose.
**What goes over everything** (`wrap.py`; `await a.p.over("mantle")`, `over(null)` = off; bench `laps.html?who=father&pose=heels&arms=hang&cloth&over=mantle`). A file of its own for each wearer, fetched when asked for: `people/laps/<who>_<name>.laps`. It has a shape only for the poses it was made for; in others it isn't seen. facts/2-jerusalem-clothes.md has the sources.
- **Father's mantle** (`father`, pose `heels`; jerusalem-mantle.jpg): undyed wool over the left shoulder, under the right arm, over the left shoulder again. At each of the four corners a small tassel, white with some blue. How much blue is disputed: **no close-up**, nothing anybody could count. Arms on `hang`.
- **Mother's cloak** (`miriam18`, `shappira17`, standing, walking, on the belly; jerusalem-cloak.jpg): dyed wool over both shoulders, a bronze ring with a pin at the breast (ours), no tassel, no fringe. Under it the arms hardly swing by themselves. A hand held out in front comes through the opening; a raised arm goes through the wool.
- A new one: `state.js` in the bench → `<who>_<pose>.json`; a function in `wrap.py` that lays the cloth round; `python wrap.py <what> <who> <people> <states> <pose …>`.
**Robes off the leg** (`lap.py › clear`): where a calf looked through a kneeling skirt, the robe steps out. In everybody's files.
**Yose at one** (`yose1`; jerusalem-yose1.jpg): awake, a living face, bareheaded, a shirt to his shins. He can't stand. `a.little("sits")`: on whatever is at his y = 0, legs in front, 47 cm high; `a.little("held")`: on somebody's arm. `acts.js › onArm(father, yose1)` puts him there and moves Father's arm (`.out()` ends it). His hands are free: `a.arm("R", "own", …)` or `"reach"` for the bread. `small.py` gives him his short legs; `light=1` in a recipe = pictures half as wide, three ways of holding the arms.
**Flour:** `a.p.flour(1)`: as it gets on somebody: the hair unevenly, one cheek, the tip of the nose, a smear across the forehead, hands and shirt; the rest stays himself. `flour(0)` takes it off, `.3` or so for a baker.
**What sticks to working hands**, up to the elbow: `a.p.hands("#e9dfca", .8)` flour or dough · `("#8c4a32", .88)` clay (the potter has it from the start) · `("#1c1816", .92)` soot · `("#000", 0, .9)` oil, they shine · `hands(null)` washed.
**Yose at 10** (`yose`): Father's brows and ears, his sister's mouth; stands, `kneel`, `heels`, `bench`. No robe for lying on his back: under a cloth only.
**Elazar at 16** (`elazar`; jerusalem-elazar.jpg): bareheaded, stands, `bench`, `heels`. **At 25** (`elazar25`; jerusalem-men.jpg): the same eyes, a dark beard, `heels`, `bench`, `kneel`; his wound cloth is `head("cloth")`.
**The Shimons** (jerusalem-men.jpg): of the drains at 46 (`shimon`, going gray) and old (`shimonold`), of the pots (`shimonpots`, round, his dress the color of clay). All `heels` and `bench`. The potter's arms aren't red with clay yet.
**Sleeves off the arm** (`person.js › clear`): between the seven ways of holding an arm the cloth used to cut into it; now whatever lies nearer than the skin is pushed out, as thick as that person's own arm (`armR` in the file, `tops.py › thick`). Everybody has it, Egypt too. About 0.3 ms for one person close by, only while the arms move (measured in a software browser). Both arms thrown up high still make spiky sleeves.
**A hem close behind the calves** gives way a little (`hemOut`, `rig.js › cloth`).
**Nine years later** (`mama`, `miriam18`; jerusalem-nine-years.jpg): Mother at 40, thinner, no bands, her cloth always on; Miriam at 18, one braid, her cloth is `head("cloth")`, off by itself. Both: `kneel`, `heels`, `bench`, `lie`.
**On the belly** (bench `laps.html?who=yose,miriam&pose=prone,over&gap=.42`): the stage tips the body forward, `obj.rotation.x = +90°`, `obj.position.y = .10 × a.k`; the rest comes by itself: propped on both forearms, chest and head up, feet flat, sleeves falling to the ground. `a.over = "R"` (or `"L"`) lays that arm over whoever lies there, 42 cm away; `null` takes it back. Both arms must be on `hang` for it.

## The round of fun (28 December)
The bench: `docs/story/look/fun.html?do=…` (live; the moves are listed in `fun.js › DO`, each one is also the example of how to call it). Strips of upright pictures: `shoot.js`.
**Her own hand, close up** (`look/palm.js`, files `people/<who>.palm` + `_palm_c` + `_palm_h`, who = `shappira` or `shappira17`, 100 KB each; the shape is MakeHuman's CC0 hand, the lines, the nails and the colors are ours: `blender/story/closehand.py`). It isn't part of a person: hide her own body while it is there.
```js
const h = await makePalm(L, "shappira", { side: "R" }), P = makePebbles(), g = groundShade(renderer, () => [h.mesh, h.sleeve, ...P.all]);   // P.stones[0…3] + the red one [4], P.ima = Ima's
scene.add(h.obj, g.obj, ...P.all);  g.obj.position = the middle of the game, on the ground
h.to(at, { fingers: [0, .05, -1], palm: [0, 1, .16] });          // every frame: the middle of her palm, where the fingers point, where the palm looks (0,1,0 up · 0,-1,0 down)
h.pose("open" | "dish" | "shut" | "sweep" | "flat" | "rest", { speed: 1 });   h.take(stone);   h.give(stone | null);   h.elbow.set(x, y, z);
h.update(dt);  g.draw();                                          // g.draw() before the picture
```
`take` from wherever the stone is: it drops into the hollow, the others make room, the fingers close only as far as the stones let them. `give` leaves it where it is, the rest is the game's. Camera that makes it large enough on a phone: half a metre over the ground (`from [0, .52, .20]`, `at [0, .05, -.03]`, fov 38). One whole turn, throw to catch: `fun.js › play`.
**Faces** (`look/grimace.js`; bench `do=grimace&g=tongue|cheeks|cross|lids|pig|holding`, `&mood=gloating|outraged|innocent|triumphant`, `&sneeze=1|small`, `do=face&mood=…`): `const g = grimace(miriam, "pig", { at: camera })` … `g.out("almostLaughing")`; `miriam.feel("gloating")`; `await sneeze(miriam, { small: true, onset: () => say("…Achoo.") })`. The new moves (`puffL puffR pig bagL bagR`, `tongue`, `cross`) are worked out from the moves the face already has when `funny(a)` runs the first time (about as long as loading a small picture; every function here calls it by itself, a chapter calls it while it is still dark): no new files. It also gives them teeth (Miriam has lost one), gums and a tongue: one draw and 1,650 triangles, only while the mouth is open. `funny` moreover shortens the lashes of closed eyes. A fingertip on a point of the face: `tip(a, "R", "index", point, { f, p })`.
**Laughter** (`look/laugh.js`; bench `do=laugh&who=miriam,yose1,shappira&how=sit|stand`): `const l = laugh(elazar, { secs: 6, with: shappira, onHa: loud => … }); await l.done` or `l.out()`; `laughTogether([miriam, shappira, yose])` (the first one starts, the others hold out for a moment); `giggle(a)`. Everybody's own way is in `LAUGHS`: Abba hardly makes a sound, Elazar slaps his knee, Yose claps, Shappira puts a hand before her mouth, Miriam points. `onHa` comes with every "ha", for the sound. `a.jolt` (moves.js) is what shakes them.
**A stone in his cheek:** `const c = fullCheeks(yose, stone)` … `c.out(stone => throw it)`. Load Yose with `{ close: true }` wherever his face counts: the light one has fewer moves of the mouth and hardly any teeth. (`funny` also stops drawing the inside of the lip that used to come through as black slits when he laughed.)
