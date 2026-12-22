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
- **The clips are animators' work, not (known) motion capture.** They look right; don't call them "recorded".

## Not done, said plainly
- **Sky, fog, grade, exposure are the town's own.** Changing them for one block would show as a jump at its edges; it belongs to a roll-out of the whole town.
- **Lulu, her car, the traffic, dogs, strollers, e-bikes, the arcade machine on the pavement** are today's. Someone who holds a feature's own thing keeps today's body too (the thing hangs on it).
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
Clips: walkM walkW walkY walkText walkPush jog · idleA idleB idleFold talk phone wave insult confused cheer yes reject · turnL turnR sitDown sit sitTalk standUp · shove hit fall getUp. `p.pose.laugh = 1` shakes the shoulders.
