# The proofs: built, looked at, measured (2026-12-27)

Why these and where the ideas come from: [RESEARCH.md](RESEARCH.md). Everything lives in `3d/docs/gfx/lab/` and `3d/blender/gfx/`; **no file of the game or of the look was changed**.
Pictures: 844 × 390 at 2×, same camera, before | after.

**About the numbers.** This machine has no graphics chip. "Time" = the same picture drawn both ways in turns, the middle of the ratios (lowest to highest). Repeat runs of the *same* thing differ by up to ±4 % (Story) and ±7 % (open world). It says nothing about frames a second on a phone. For that: `lab/phone.html` (below).

## What I'd take

| | Proof | Seen at phone size? | Time here | Else it costs | Verdict |
|---|---|---|---|---|---|
| **A** | **Faces with bones** (Story) · [picture](proofs/a-faces.jpg), [by one small lamp](proofs/a-one-small-lamp.jpg) | **Yes, at once** | LOW × 1.03 to 1.06 · MEDIUM × 1.1 (1.02–1.11) · small upright screen + 7 to 11 % | 8 bytes a corner: 32 to 41 KB a person on a phone (61 to 77 KB close). 0 draws, 0 pictures, 0 shaders | **Take it.** Measure on a phone first, it's at the limit |
| **C** | **Folds** in sleeves and bodices (Story) · [picture](proofs/c-folds.jpg) | **Yes** | none measurable, and none expected: the same pictures with other colors | the two people tried: 30 KB *less* to download | **Take it** |
| **D** | **Light shafts in one layer** (Story) · [picture](proofs/d-light-shafts.jpg): the moon through the cracks of a plank door, low sun through a window | **Yes, at once** | about + 1 % in the wide view | 1 draw for up to six openings, 1 shader, no picture | **Take it** (made for Egypt) |
| **E** | **The street's shadow drawn once** (open world) · [picture](proofs/e-shadow-once.jpg) | **LOW: yes, at once.** MEDIUM: nearly the same picture | **MEDIUM × 0.76 (0.73–0.78)** · LOW × 1.06 (1.04–1.08), small upright screen + 10 % | 2 pictures of 1 MB + a 4 MB helper for each | **Take it, MEDIUM first.** On LOW it's just over the 5 % line |
| B | Eyes (Story) · [picture](proofs/b-eyes.jpg) | Only in a real close-up | none measurable | nothing | Take it along with A |

## What I'd leave

| | Proof | Because |
|---|---|---|
| F | A milder color curve (open world) · [day, dusk, night, a room, Jerusalem](proofs/dropped-tone-everywhere.jpg) | × 1.00 to 1.02, but not better: whites and the bank's walls get duller, night a little milky, yellow turns orange. The game should stay bright. The old curve stays |
| F | Shade in the crowns' colors (open world) | Free, but next to nobody would notice: the crowns' flat facets shade themselves already |
| G | Air that's warm toward the sun, thick near the ground (open world) · [picture](proofs/g-air.jpg) | × 1.01 to 1.02, but only seen when you look for it. Three times as strong it began to be worth it; that's a decision about how the highway should look |
| – | A painter's filter over the picture (Story) · [picture](proofs/dropped-painters-filter.jpg) | **× 1.56**, and the eyes are the first thing it wipes away |
| – | Shadows on LOW with four reads by hand | × 1.15. The version in E does it with one |

All together: [Story](proofs/story-together.jpg) · [open world](proofs/world-together.jpg) (LOW × 1.08 to 1.12).

## Recipes

### A · Faces with bones — `lab/people-shade.js`, `3d/blender/gfx/horizon.py`
The surprise: a baked self-shadow **alone changed almost nothing** in the shop. The lamp hangs behind the lens there, and light from behind the lens throws no shadow you can see. Three things together do it:
1. **Self.** `python 3d/blender/gfx/horizon.py <people> <out> oro oro_m …` (needs `numpy trimesh embreex`; a third of a second a person). For each corner: how high the body stands round it in 8 directions. The vertex shader looks up the lamp's direction. Arms shade only themselves, since they don't stay where they hang in the pattern.
2. **Film.** What a cameraman does: the main light on a person is swung round them to at least 66° off the lens and 26° up. One 3 × 3 matrix a person a frame, only for people; the room keeps its true lamp. It glides, and jumps only at a cut.
3. **Deep.** Less of the lamp spread evenly over everybody (.30 → .06). Without this the shadow is filled up again.

To take it over: append the 8 bytes to `.person` in `person.py › save`, put `VS` + `SEE` into `person.js`'s vertex shader, make the three replacements in `patchShade` by hand, call `film(p, cam)` before drawing. `?film=66,26,.06,.13,.35` tries other numbers. A new body or new clothes = bake again.
**Not checked:** the far bodies (`_s`), `orohand` in the way in, a cloak held shut, big crowds, a scene without any lamp (the far light isn't swung).

### B · Eyes — `patchEyes` in the same file
The white a quarter darker, a dark rim round the iris, the iris lit on the side *away* from the lamp, one catch-light. Needs A.

### C · Folds — `3d/blender/gfx/folds.py`
`python folds.py <people> <out> oro mose`. Lays rings (elbow, wrist, shoulder), pulls (armpit) and gathers (waist) over the smooth tubes and works them into all three pictures: direction, how closed, **and color**. The color is what counts when the light is flat. To take it over: the last step of `cast.sh`. It isn't safe to run twice on the same picture. The folds don't move with the arm.

### D · Light shafts — `lab/shaft.js`
A box a shaft: the opening pushed along the light. For every pixel the shader works out where the look goes in and comes out, so there's exactly one see-through layer and it ends at floor and walls by itself.
```js
const S = makeShafts([{ at: [x, y, z], w: [.045, 0, 0], h: [0, 1.95, 0], reach: 3.2 }, …up to 6], { room: [[low corner], [high corner]], k: 4 }); scene.add(S);   // k: about 1 for a low sun, 4 for a moon through cracks
S.userData.sync(camera);          // before each picture
```
It takes its color and direction from the moment's far light (`uKey`, `uKeyDir`): choose a moon that looks in at the door (`cracks()` in `index-lab.js` shows it; there the stripes on the floor come from the place's own shadow picture). It fades as the lens comes near and isn't drawn from inside. Somebody standing in the shaft gets all of it over them. See it: `lab/corner.html?tier=low&m=night&scene=crack&shot=wide&gfx=shade,eyes,folds,shaft`.
**Not tried:** dust or straw drifting in it, an opening that moves (a door being opened).

### E · The street's shadow drawn once — `stamping`, `shadowFrame` and `TAPS` in `lab/world.js`
Whatever stands still is pushed flat onto the ground along the sun's light and drawn from above into one small picture, 1024 × 1024 over 96 × 96 m. Roads, grass and pavements read it **once** a pixel. three's own soft shadow reads its picture about 16 times, and the game draws that picture anew every frame.
- It takes the place of the sun's own shadow picture, so no material has to know.
- Drawn again when she has gone 14 m or the sun has moved: `shadowFrame(8)` once a frame, in eight small steps into a second picture, which then changes places with the first.
- **Does it jolt while she drives?** `world-drive.js`, 27 m/s, 220 frames each way, drawn 4 times in every 110 frames (480 × 222, ms):

| | middle | 99 % under |
|---|---|---|
| MEDIUM as it is | 51.0 | 66.7 |
| MEDIUM, drawn in one frame | 40.5 | 57.5 |
| MEDIUM, in eight steps | 41.6 | 57.7 |
| LOW as it is (no shadow at all) | 38.2 | 45.5 |
| LOW, drawn in one frame | 40.5 | 59.4 |
| LOW, in eight steps | 42.0 | 54.4 |

  On MEDIUM its slow frames are shorter than today's. On LOW they get longer, less so in eight steps. The very worst single frame jumps about from run to run (45 and 70 ms for the same thing), so it isn't in the table. My first version of this table was worthless: the picture was empty. The script checks that now.
- **TRAP:** `core/instcull.js` works out the sun's shadow matrix again *every frame*. A picture drawn once has to keep its own, or the shadows vanish without any error.
- **TRAP:** the game keeps a mark in the red of a corner's color (over 4 = leaf, over 16 = porch frame). Touch the colors only below that.

**What it doesn't do yet, and has to before it goes in:**
- Things that move (her, cars, people) throw no real shadow; they keep the soft blob. On MEDIUM they'd lose the shape they have today. The likely answer: a second, small shadow only for them.
- **Superseded the same day:** taking the cost apart showed that nearly all of it is READING the shadow, not drawing it. `ci/gfx-shadow` keeps today's shadow whole and lets the chip read it (`core/shadowread.js`), so none of the limits in this list exist there.
- Walls and trunks get no shadow from each other. Ground that isn't level (bridges, ramps) isn't handled.
- Around 40 m of trees and signs were tried. A dense shopping street, Manhattan and the highway while driving were not.

### F, G · Curve and air — `TONE`, `FOG` in `lab/world.js`
Text pieces put in the place of three's own (`tonemapping_pars_fragment`, `fog_fragment`). The air needs nothing new sent to the shader: the sun's direction and the way to the lens are there already.

### H · Egypt, the morning: dust, straw, a low sun — `lab/dawn.html`, `lab/tread.js`, `lab/glsl-lab.js`
`proofs/h-morning.jpg` (nothing raised | the air) · `proofs/h-morning-more.jpg` (MEDIUM near the ground, LOW, HIGH near the ground, HIGH from a roof). The row is the places session's own table in gray boxes, 70 people from the look's crowd.
- **Low dust** (`dusty()` in `glsl-lab.js`): thick at the ground, thin above the heads, bright toward the sun, dark behind whoever walks in it. Worked out per pixel from the two ends of the look: one formula at the end of `haze()`, no layers, nothing to sort. MEDIUM looks at the shadow picture 3 times on the way (HIGH 6): that makes the gaps of light between the walkers. LOW doesn't.
- **Puffs off the heels, straw on the ground, straw in the air, bundles on shoulders**: one draw each (`makeTread(crowd, …)`), moved in the vertex shader. A walker gets a bundle with `f.load = { side, y, r, dye }`.
- **LOW has no shadow picture:** `strip: true` lays a soft dark strip behind every walker, as long as the sun is low. One draw. It's the best thing in LOW's picture.
- **A rim of sun** on people seen against the light: one line in the crowd's shader (`dawn.js`, "finds every edge"). It would do Spain's dusk good too.
- To take it over: the two uniforms (`uDust`, `uDustC`) into `light.js`, `dusty()` into `glsl.js`, `tread.js` as it is, the far light's picture over 11 m in place of 7.5 (`REACH.span`).
- **Left for the look session:** the people are Spain's crowd in linen tints with a stand-in head cloth. They need Egypt's tunics and bare feet, and are a little too light against the sun.
- **On purpose:** nobody is driven or afraid, households walk together, a child beside each. No animals: the player will be asking where the lamb is, and that's the script's to answer. First light, not night (`facts/1-egypt.md`, 3).
- Cost against the same street with bare air (software drawing, `node 3d/docs/gfx/lab/dawn-run.js low|medium|high`): **LOW +13 %, MEDIUM +22 %, HIGH +30 %**. Straw and bundles are 5 to 7 of that, puffs and flying straw next to nothing, the rest is the low dust. It's dearer than the light shafts: good for a scene of its own, not for every street. First to cut on LOW: one of the two noises in `dusty()`.

## Measuring on a real phone
`lab/phone.html`: buttons, a table, "Smaller is faster". Story Mode's two buttons are harmless anywhere. Midwood's start the real game and would touch the save, so they refuse on lulu.boats and run only from a copy served at home (`npm run serve`), and put the save back afterward.
**What has to be answered there:** is A under 5 % on an old iPhone (LOW)? Is E really a quarter faster on MEDIUM, or did software drawing make 16 reads look dearer than they are? Does E's redraw jolt while driving?

Here: `node 3d/docs/gfx/lab/measure.js` (Story; `TIERS SHOTS ROUNDS`) · `PARTS="shade;air,tone" ROUNDS=8 AT="Ocean Parkway:200" node 3d/docs/gfx/lab/world-shots.js <out> low noon midwood`.
Look: `lab/corner.html?tier=low&gfx=shade,eyes,folds` (walk about), `lab/stand.html?who=oro&at=face&lamp=-0.7,1.7,0.5&lk=6&gfx=shade,eyes`.

## Seen on the way (other people's files, not touched)
- Story Mode on LOW and MEDIUM: Oro's forehead shows through the front of her headcloth (`oro_m`, both before and after). To see in any talk.
- `measure.js` and the pictures were taken at the shop; no other room of the story was tried.
