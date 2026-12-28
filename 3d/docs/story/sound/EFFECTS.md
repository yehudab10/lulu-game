# Everything that moves or is touched

*The owner, 28 December: "Sound effects can def be improved in lots of areas." This is what I found when I went through chapter 2 action by action (state: `ci/story-engine` of 28 December). It holds for Egypt too.*

## What was wrong

1. **Nobody makes a step.** Lulu's people walk about sixty times in the chapter, on stone, plaster, stairs, earth and in a drain, and one hears nothing. There is no step in the engine at all.
2. **Everything one picks up, puts down or hands over is the same scrap of cloth**, a basket like a jar like a loaf.
3. **Sitting, kneeling, getting up** make no sound.
4. **The street was a wall of hiss.** Even in loudness from start to end, so nobody stood out and everything near drowned in it. My mistake: it was made of a recording that is itself a murmur.
5. **Each single sound had one version.** The fourth loaf was the first loaf again.
6. **Nothing happened by itself.** No bird, no neighbor's shutter, no blow against the wall unless the script called it.

## What there is now

`3d/assets/story/common/`: four sheets for all chapters, 940 KB together. A sheet is one mp3 and a json `{ "step-stone": [[from, to], …] }`, the format of the voices. 199 sounds of 54 kinds. **By material, not by event.** `make/common.py`.

| Sheet | Decoded | Kinds (how many of each) |
|---|---|---|
| `steps` | 2.3 MB | step-stone 8, step-stone-bare 6, step-room 6, step-dust 8, step-gravel 7, step-roof 6, step-stair 6, step-weak 6, step-boot 6, step-drain 6 |
| `house` | 5.7 MB | cloth-move, -sit, -stand, -cloak · basket-up, -down · clay-up, -down · bowl-down · bread-take, -down · stone-take, -put · wood-down · sack · jar-water · leaves · dough-slap, -knead · loaf-peel · embers · sieve · door-open, -close · shutter |
| `town` | 4.7 MB | voice-near 7, voice-far 4 · sparrow, swifts, starlings, dove, wings · goat-far, hoof, cart, mason |
| `siege` | 5.5 MB | blow 5, settle 3 · gust, draught, shutter-loose · fire-near, fire-far, fall-far |

Only what a scene needs at the same time: `steps` always, then `house` + `town` in the good year, `house` + `siege` later: 12.7 to 13.5 MB with a scene's voices and bed on top. If that's too much for the budget of 20, decode at 24 kHz or ask me to split them.

New beds in `jerusalem/sound/`: `bed-street`, `bed-feast`, `bed-bakery`. The street is now some fifty single people at three distances. One hears talk and hardly a word (a recognizer still makes out one sentence in 18 seconds); the sentences one can understand are in `voice-near` and never come in a loop.

## What the engine has to do

1. **Steps.** On every footfall of `her` and of the one or two people nearest: `step(kind, volume, pan)`. The kind comes from the ground and the shoe:

| Where | Good year | Siege |
|---|---|---|
| the bakery | step-room | **step-stone-bare**, Mother: step-weak |
| courtyard, lane, big street | step-stone | step-stone; Shappira alone in "thin": step-weak |
| stairs to the roof, down the lane | step-stair | step-stair |
| the roof | step-roof | step-roof |
| cellar, drain | – | step-drain |
| the bank, the field | – | step-dust, at the wall step-gravel; the guard: step-boot |

   Volume 0.5 for her, others by distance (1 / (1 + d / 3)). Never the same one twice running; pitch between 0.96 and 1.04. When there's no footfall in a figure, take the way walked: 0.62 m a step for a child, 0.72 for a grown person, 0.45 for `step-weak`.
2. **Things have a material.** `things.basket.made = "basket"` and so on: basket, clay, bowl, bread, stone, wood, cloth, sack, jar, leaves. `take`, `give` → `<made>-up` or `-take`; `drop`, `put` → `<made>-down` or `-put`; if the kind isn't there: `cloth-move`.
3. **People move.** `pose` sit, floor, kneel, crouch → `cloth-sit`; stand → `cloth-stand`; any other pose of somebody close to the camera → `cloth-move` at 0.4.
4. **The verbs.** `bake`: on = dough-slap, off = loaf-peel, fallen = embers. `sort`: `sieve` in place of `wheat`, about every 1.1 seconds while the grains run. `rock` with dough: dough-knead. `creep`: step-weak.
5. **Things that happen by themselves.** `life: [[kind, from s, to s, volume], …]` in a scene: at a random moment in that span one of the kind, at a random side. No two at once.

| Scenes | `life` |
|---|---|
| flour, bread | sparrow 3–6 (0.5) · voice-far 6–12 (0.4) |
| shutter, errand, street, wrong, goat | voice-near 1.5–3.5 · voice-far 2–4 · sparrow 3–7 (0.7) · swifts 7–12 · leaves 4–8 · goat-far, hoof, cart 12–25 · mason 15–30 |
| roof | sparrow 2–5 · swifts 6–10 · dove 8–15 · wings 20–40 |
| yard, lamps | voice-far 4–9 (0.6) · leaves 6–12 (0.5) |
| door, elazar, three, lid | blow 14–30 · settle right after a blow (0.6 s) · draught 10–20 · shutter-loose 20–45 |
| thin | gust 6–12 · blow 9–18, louder · shutter-loose 12–25. **No bird.** |
| again, loaf, ground | fire-far 5–10 · fall-far 20–40 · gust 12–25 |
| burning | the script being written decides; fire-far, fall-far, fire-near are there |
| below, hollow | draught 8–16 |
| field, morning | gust 8–15 · in "morning" one sparrow after 12 s, and not before |

6. **Under a line** `life` waits, and the bed goes down by 4 dB, back in 0.6 s. The music goes down by 8.

## To hear it before it's built

`compare/jerusalem-one-minute.mp3`: the bakery before sunrise (with the family's theme under it), the street from 0:20, nine years later from 0:43. Mixed by `make/demo.py` out of exactly these files and by exactly these rules. Measured, not heard: I looked at the picture of its sound, and that's how I found the wall of hiss.
