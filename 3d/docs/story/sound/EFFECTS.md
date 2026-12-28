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

In `3d/assets/story/jerusalem/sound/`, by the engine's names, several takes of each: `<name>-1.mp3`, `-2`, … (`make/common.py`). By material, not by event, so Egypt can have the same ones.

| | Kinds (how many takes) |
|---|---|
| steps, 5 each, dry, the hit at the start | step-stone, step-stone-bare, step-earth, step-earth-bare, step-plaster, step-plaster-bare, step-wet, step-field; besides these step-weak (the hungry: a foot that isn't lifted any more) and step-boot (the guard) |
| the house | cloth-move 6, cloth-sit 3, cloth-stand 3, cloth-cloak 3 · basket-up 3, basket-down 3 · clay-up 2, clay-down 3 · bowl-down 3 · bread-take 3, bread-down 3 · stone-take 3, stone-put 4 · wood-down 3 · sack 3 · jar-water 3 · leaves 4 · dough-slap 5, dough-knead 4 · loaf-peel 4 · embers 3 · sieve 4 · door-open 3, door-close 3 · shutter 2 |
| the town | voice-near 7, voice-far 4 · sparrow 4, swifts 2, starlings 2, dove 2, wings 1 · goat-far 2, hoof 1, cart 1, mason 1 |
| siege, fire | blow 5, settle 3 · gust 3, draught 2, shutter-loose 2 · fire-near 4, fire-far 3, fall-far 2 |

**For the names the script already calls** (`sounds` in `chapter.js`): loaf-on = dough-slap-1…5 · loaf-off = loaf-peel-1…4 · loaf-falls = embers-1…3 · wheat = sieve-1…4 · grind stays · door-slow = door-open-1…3 · shutter-creak = shutter-1…2 · thud-far = blow-1…5 · tk = stone-put-1…4 · cloth = cloth-move-1…6.

Weight decoded: a kind has 0.1 to 0.6 MB; the voices, the birds' and the wind's a bit more (blow 0.6, gust 1.1, voice-near 1.3 MB).

New beds: `bed-street`, `bed-feast`, `bed-bakery`. The street is now some fifty single people at three distances. One hears talk and hardly a word (a recognizer still makes out one sentence in 18 seconds); the sentences one can understand are in `voice-near` and never come in a loop.

## What the engine has to do

1. **Steps.** There since fcc690fed. Grounds: the bakery `earth` (Mother and Shappira barefoot in the siege: `earth-bare`), courtyard, lanes and the big street `stone`, the roof `plaster`, cellar and drain `wet`, bank and field `field`. In "thin", where she can hardly walk: step-weak. The guard above: step-boot.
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
