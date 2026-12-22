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
