# ci/glowup6 — smoother, better looking, better moving (started 2026-12-25)

Rule: faster without losing a picture; a better picture that costs no frame. Numbers: software drawing, LOW, 480 × 222; draws, triangles and MB are exact, ms only compare.

## Where it stands (`scripts/perfplaces.js`, LOW, before anything here)
Rooms are light already: 25–105 draws, 14–127k triangles (Ima's house 168 draws is the most). Towns 111–254 draws, 61–223k triangles (Midwood is the most in draws, Jerusalem in triangles). So the plan is hitches first, then what is seen.

| # | what | why | gain expected |
|---|---|---|---|
| 1 | **People: a head of its own, a face that lives, a walk with the whole body** (`core/people.js`, `lulu/npc.js`, `homes/skinrig.js`) | everybody she talks to turned like a statue from the hips, with a frozen face | every room, every street; no draw, no triangle |
| 2 | First entries that freeze: km 101 (588 ms), Lakewood (441), Midwood (409), Coney (280), the courthouse (191) | the worst frames measured | under ~200 ms |
| 3 | What stays behind: Jerusalem +2.3 MB, shul +1.8, Midwood +1.8 a visit; things worn and carried that nobody frees | long sessions | flat |
| 4 | The start of a race voted in Free Roam | never measured | known, then fixed if it is bad |
| 5 | Work done for nobody each frame, garbage | battery, stutter | measured first |
| 6 | Pictures of the places seen most, ranked, the worst fixed | flat light, missing contact shadows | by eye |

## Slice 1 — people, feet, arriving in a town

| what a player sees | where | before → now |
|---|---|---|
| People look at her with their head | `core/people.js › headOwn, vis`, `lulu/npc.js › livelyFace` | the whole figure twisted at the hips, at most 40° → the head goes first (to 53° in all), the shoulders follow a little; a look in passing while they walk |
| Faces live | the same; `homes/skinrig.js › SLOT 4, 5` (the bake marks eyes + mouth) | frozen → they blink (every 2–5 s), the mouth moves while a line is up (`person.speak()`, called by every bubble), a sleeper's eyes are shut. No draw, no triangle, one more matrix a person |
| A walk with the whole body | `core/people.js › WALK` | legs and arms on a post → shoulders against the legs, the weight over the standing foot, leaning in when setting off, back when stopping |
| Feet stand still | `people.js › stepRate, stride`, the street's crowd too | a planted foot slid by 58–61 % mid-step → 10–13 % (a child's step was timed like a grown-up's) |
| Nobody floats on LOW | `core/feet.js` | nothing under anyone → a soft shade a person, one draw of 2 triangles each, streets and rooms (the crowd had its own) |
| Driving into a town | `core/groups.js`, `core/thin.js`, `skinrig.js › thinSkin`, `lod.js`, `bunker/lot.js` | the lighter far copies of people (274 ms) and cars (149 ms) all in the frame she arrives → the same shapes to the last number, made twice as fast, 3–4 ms a frame; the bunker's yard 75–134 ms in one frame → 4 ms a frame |
| Long sessions | `lulu/npc.js › undress` | what a street person wore or carried stayed on the graphics card in 20+ features → goes with them, at one point for all |

Switches (the old way): `?faces=0` `?bodywalk=0` `?steps=0` `?feet=0`.
Something worn on a person's BODY node (a cap, a mustache, a made face): the head stays with the body as before, or it would turn out from under it.

**Measured, nothing to fix:** the race voted in Free Roam (`racestart.js --tier low --roam`): longest frame 93 / 122 ms, silent on the wire 1.1 / 0.8 s, GO 58 ms late, the host stays.
**Looked at:** `3d/docs/qa/glowup6-heads.jpg` (before / after, look + talk), `-feet.jpg` (left before); low lenses and sitting: skirts as before.
**New tools:** `scripts/smooth/people.js` (strips), `rooms.js` + `looks.js` (pictures without the words on top), `hitch.js` (what the longest frames of an entry are made of).
**A trap:** an instanced mesh carried from a room that closes into the next draws the freed list. One a scene.
