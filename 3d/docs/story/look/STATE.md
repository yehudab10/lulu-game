# How far it goes (2026-12-27)

All nine heads stand on MakeHuman's CC0 base (`3d/blender/story/base/CREDITS.md`).

Look at it: `corner.html` (walk with a thumb or WASD, go in, stand by the empty stool), `corner.mp4` (the same as a film), `cast.html`, `stand.html`. Pictures here are 2×.

## What it costs
The corner in the talk (street, shop, two people, their things), 844 × 390, counted by `measure.js`. **No real phone has been measured. Milliseconds from here (software graphics) say nothing about one, so they aren't in the table.**

| | LOW | MEDIUM (a phone's start) | HIGH |
|---|---|---|---|
| draws, shadow passes and post included | 10 | 23 | 23 |
| triangles, all passes | 35,000 | 66,000 | 82,000 |
| pictures on the card | 21 MB (plain, half size) | 21 MB (packed) | 69 MB (plain) |
| shadow + screen targets (worked out, not read) | 16 MB | 46 MB | 118 MB |
| shaders · linked after the first picture | 8 · 0 | 14 · 0 | 14 · 0 |
| script a frame here | 1.4 ms | 1.5 ms | 1.8 ms |
| to download | 3.3 MB | 3.4 MB | 3.8 MB |

**The wait** (`wait.js`: the shop with six people, from "go" to the first picture, this machine, software graphics; earlier it was 7 s on LOW and 15 to 16 s on MEDIUM, in the engine's stage): LOW 0.5 s; MEDIUM 0.6 s the first time, 0.4 s afterward. These are from my own page, not the engine's stage.
- LOW packs nothing. Six people + surfaces = 43 MB of plain pictures.
- MEDIUM starts with the same small plain pictures; a worker packs the full ones (ETC2 / DXT5, **no decoder to download**) and they change places as they come, all of them after about 15 s here. The browser keeps them for the next visit. `engine.js › prepare(renderer, people)` does it ahead, from the room before.
- Not tried: an iPhone's own storage limits, leaving in the middle of a change-over, a private window without storage (the code goes on without it).
- A person: 13,000 to 17,000 triangles (HIGH), 6,600 to 8,700 (phone), 3,100 to 4,000 (far). On MEDIUM and HIGH the far body throws the shadow. Far people wear half-size pictures.
- **A crowd** (`crowd.html`, `L.crowd()`): 560 to 640 triangles each, everybody in one draw, one more for the dark under their feet. 40 people: 2 draws, 24,000 triangles, 0.1 ms of script a frame here, 101 KB to download, no pictures. On HIGH they also throw real shadows (one more draw of the same 24,000).
- The engine's own stage, six people, before the lighter shadow: LOW 2.0 to 2.5 s from go to half faded in, 51 MB of pictures; MEDIUM 1.6 to 2.8 s, 119,000 triangles; nothing left behind after six visits.
- In and out four times (`leave.html`): 0 shapes, 0 pictures, 0 shaders left, on all three levels.
- The open world isn't touched: no file outside the story's folders was changed.

## The same soul on LOW
No shadow picture is drawn every frame. The place's own shadow is drawn once a moment; people darken the ground and the wall by a formula (each is one soft upright shape). No soft background in talks, half-size pictures, the same faces, moods, light layers and grade. Outdoors I like it better than HIGH.

## What works
Faces at arm's length · mixed feelings · eyes · hands that close · cloth (it was really let fall) · lamplight on skin and lime plaster · dusk to night in one glide · a skirt that lies down when she kneels · feet stay where they're put (measured: under 0.2 cm/s sliding).

## What still looks cheap
1. **Lulu's loose hair** is one sheet: good from behind, lank in front, stiff at the ends. Ximena's wave over the ears (the fashion of about 1490, `facts/3-spain.md`) has a hard edge at the brow. Parted hair, braids and beards are thickness and paint (a painted strand each, an edge that thins out); good to about half a metre, not closer.
2. **Headcloths** end in points beside the jaw. A cloth folded under the chin, as a widow wore it, isn't made.
3. **Shoulders** crease when an arm goes up. Sleeves don't swing, only skirts, veils and cloaks do.
4. **Mouths** follow a voice's loudness and the text's letters (`voice.js`). Not tried with a real recording. The shapes are English letters', not sounds'.
5. **The crowd figure** is for six metres and more. Nearer, faces are smudges and hems tear. They walk, stand and turn; they don't talk, carry or sit.
6. **Moves** are formulas: walking, sitting, kneeling, holding are good; nobody runs, falls or embraces yet, and there is no donkey. A hand on a shoulder, a face in both hands, hand in hand, pulling somebody up, spinning are there (`acts.js`, acts.jpg). Shoes that are too big change the walk, the shoe itself doesn't slip.
7. **The way in** (`wayin.html`): Lulu's hand has Oro's shape from the start; the skin and the sleeve change with the table. Later stones (black side, groove, paint) are on the model; turning it over in her fingers isn't made.
8. **Smiles** show a thin light line along the lips from some sides.
9. **Smoke** (`smoke.js`) cuts straight where it meets a wall; keep it a hand's breadth away. It doesn't gather under a ceiling.
10. **The street's far ends** are walls in haze. A real street needs the places session's plan.
11. The shop is mine after `places/3-spain/2-inside.md`; Oro's woven belt and tied sleeves are made, and Vellida's shawl, and Oro's cloak with the patch (`orocloak`, oro-cloak.jpg): open, or held shut by her right hand. Only her fist comes out. Her left hand can't hold it yet, and any other big gesture of the arms goes through the wool.

## What a phone won't do
Two close talkers + a crowd of these + soft focus at full size on an old iPhone: no. For a street: a few `_s` people, the rest from `crowd.js`. Flat pictures for beyond 25 m aren't built.

## Chapter 1, Egypt (27 December)
Benches: `egypt.html` (`?shot=all|grandpa|hadas|atara|lamb|pair|room|street|wall`), `drill.html` (`?shot=close|both|top|his|her|through&s=&deep=&play=1`), `wayin.html?to=egypt`, `lamb.html?do=…`. Pictures: `egypt-people.jpg`, `egypt-first.jpg`, `egypt-close.jpg`, `faces-before-after.jpg` (above before, below after).
- **The room** has the shared measures (`places/1-egypt/look-room.md`): front door, window, back door, THE WALL with its patch, the stair, the bench. **Baked for scene 1 only** (lamp on the bin; a second lamp by the patch is in the bake for 6 and 7). Doors are shut; no open leaf, no marks on the frame, no meal, no set for noon yet. `drill.html` lights noon with a loose lamp, not a bake.
- **Faces with bones, eyes, folds** (recipes A, B, C of `docs/gfx/PROOFS.md`): `blender/story/shade.py`, run by `make.py` by itself; `person.js › film()`. Softer than the recipe (`uDeep` .6), and the lamp never swings away from a face that is turned from it (`FILM.face`). Cost here, in software: LOW × 1.03 to 1.04, MEDIUM × 1.02. `p.plain()` = the old even light, for shots lit by hand.
- **The stone's states** (`wayin.py › STATE`, `stone.js`): `things/pebble` (no hole), `things/new` (hole in the middle), `wayin/stone` (from that night on: a piece gone at one side, burned, scratched, painted). Flat below, a low dome. Jerusalem's and Spain's own states aren't made: the last one has everything on it.
- **The measuring cubes no longer throw spots** on baked walls (`world.py › bake`). The shop in Spain was baked before that and still has them.
- **Looks cheap still:** pointed ends at some sleeve hems; Hadas's hair is a smooth cap from the side; the fleece doesn't move. **Sitting and kneeling is real cloth now** (KIT, last part; egypt-sitting.jpg); in between, while they go down, the old skirt still bends, so cut there. The road pair and Spain have no such robes yet. Grandpa's and the neighbor's robes reach the shins: the old men sit on the ground, and a short one isn't made for that.
- **Everybody of the chapter is there** (egypt-people.jpg, `cast.html?in=egypt&who=grandpa,hadas,atara,baby,chanan,meryt,senbi`): four skin tones, `nile` to `nile4`, the same range in both houses. The baby: `cradle(atara, baby)` in `acts.js`, `feel("asleep")`. Wound up to the jaw, a small cap on.
- **Four more** (`cast.html?in=egypt&who=roadman,neighbor,neighborman,roadwoman`): the neighbor from the stubble and her husband (meal, night), a woman and a man from another row (the road). A kerchief needs a woman of 165 cm or less: the cloth's box ends there and it sinks into a taller head.
- **Heads are covered** (the owner, 27 December: every Jewish man and boy, plainly): Grandpa a small old linen cap over one ear, Chanan a strip of linen wound round, the baby a little cap (`over.py › lcap, wrap`). **That's our choice**: `facts/1-egypt-town.md` knows no rule for heads in Egypt. Nothing on them is holy or royal, and nobody in the story mentions them. Meryt and Senbi are Egyptian and bare-headed.
- **No head comes near a caricature: a rule, not a taste.** Each new one is looked at in pure profile (`stand.html?at=head&yaw=90`) and as a shadow on the wall before it goes in. Done for these seven.
- **Not yet:** the shawls (Grandpa's, Meryt's), sandals on feet, Hadas's flying hair, the street in front of the row (only its plain fronts, for whoever comes round the corner), the full moon outside, the yellow dog.
- **The straw field is there** (`field.html?shot=straw|doors|bank|meryt|path|corner|low`, egypt-field.jpg): stubble, the bank, Meryt's strip, seven back doors, sun 13 degrees up. A woman for "You too?" (`neighbor`), Meryt, Senbi, the straw in her arms, on the path and at the door. LOW with four people: about 110,000 triangles. The far trees are thin combs from near; bent low, some dark bits of cloth show at her nape from near by. In daylight indoors, linen in the shade is still closer to gray than to cream.
- **Not checked:** a real phone.
