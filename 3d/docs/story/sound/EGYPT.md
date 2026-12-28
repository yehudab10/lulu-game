# Chapter 1: what one hears

*(Until 2026-12-28 Noa was called Hadas, Uri Chanan and Paser Senbi. In the files their ids are still `hadas`, `chanan` and `senbi`. Uri is said OO-ree, Paser PAH-ser.)*

Files: `3d/assets/story/egypt/sound/*.mp3` (mono, 32 kHz, 1.1 MB together). A chapter lists what a piece needs in `files: ["sound/drill-1.mp3", …]` and calls it by the same name: `{ sound: "sound/drill-1.mp3" }`, `beds: { night: { file: "sound/bed-night.mp3", vol: 0.8 } }`. Decoded, a second is 128 KB: **load each scene's own, not all of them** (all together would be 21 MB, over the budget of 20).

The rule for the whole chapter: it gets quieter from scene to scene. In the morning there are birds, a dog, straw, a lamb's feet. At night there's a wooden bowl, rocked with a foot. (After the script of 2026-12-27, de45d5836: the drill is in the afternoon now, and nobody works that night.)

## Beds (18 seconds, joined to themselves without a seam)

| File | Where | What's in it |
|---|---|---|
| `bed-room` | 1, 3, 5 while the lamb is there | a hushed room of mud brick; now and then he chews, takes two steps; sparrows, far, through the shutter |
| `bed-stubble` | 2 | wind in dry stalks, a lark a long way up |
| `bed-alley` | 4 | sparrows in the wall, a fly, somebody's steps |
| `bed-night` | 6, 7 | nearly nothing: the air, a child asleep |
| `bed-morning` | 8, till noon | hoarse voices from house to house, hurrying (no word is to be heard; "Go" is on the screen), steps, and far behind them still what began in the night |
| `bed-feet` | 8, on the road | very many feet on earth, no voices |

**After Hanan has carried the lamb out (scene 5), don't play `bed-room` any more.** Take the engine's own plain room. That the chewing is missing is the sound of that scene, and nobody will point it out.

## Single sounds

| Files | Where | |
|---|---|---|
| `lamb-1` `-2` `-3` | 1 | three small bleats, half swallowed, content. Never when he's carried out |
| `lamb-feet` `lamb-chew` `lamb-tug` | 1, 3 | his feet on the floor; chewing; the pull at the stone |
| `stone-falls` | 1, 5 | *tk*, wet, out of his mouth |
| `straw-1` `-2` `-3` `straw-drop` | 2 | an armful grows; a handful slides out |
| `dog-bark` | 2, 4 | the yellow dog, one bark at a time. **Never at night: that he's silent is in the Torah** |
| `bowl-set` `bowl-rock` `bowl-rock-back` | 1, 3, 6, 7 | the wide wooden bowl; hold = `bowl-rock`, let go = `bowl-rock-back` |
| `dough-1` `-2` | 5, 8 | pushed and turned; in 8 a little faster than she can |
| `water-pour` `mat` `cloth-knot` `steps-in` | 1, 5 | over Hanan's hands; somebody lies down; the thirty-year-old knot; steps on trodden earth |
| `bar-down` `bar-up` | 5, 7 | the bar that's never been used |
| `drill-1` `-2` `-3` `drill-through` | 4 | the afternoon: hold = 1 or 3, let go = 2, about a second each; then it's through, a small dry click. **When the stone turns for the first time it makes no sound at all** |
| `cry` `cry-next` `cry-far` `stone-breaks` | 7b | see below |
| `breath` `scratch` | 7a | held for a long time, behind a board; one finger on the door, she doesn't knock any more |
| `cough-far` `pot-far` | 7b, under "an onion, whole / don't stir / not too much fire" | far off somebody coughs once; a clay pot is set down. Play them at 0.3, then nothing more until the cry: the most ordinary night there is |
| `dough-cloth-1` `-2` | 8, on the road | through the scarf: her hand goes down, her hand comes off. The player sets the rhythm |
| `door-one` `doors-many` | 8 | seven bars and doors, nearly at once |
| `sandal-loose` | 6, 8 | *clip, clop*, the strap trailing |
| `whistle-air` `whistle` | 4, 8 | only air; and then it whistles |
| `stone-limps` | 8 | *tk, t-tk*, slower, and it falls over: the first time one hears it turn |
| `tune-in` `tune-out` | the way in, the way out | below |

## The cry

A person listens to all three inside the scene; nothing is decided. All of it is made of real recordings of people crying (CC0), no machine's voice, and quieter than the stone that falls.

| | What happens |
|---|---|
| `egypt/night-one.mp3` | the bowl, back and forth; one voice next door, 2.4 seconds, one breath, falling; the stone falls on the hearth and a piece of its edge skitters away; then a long quiet |
| `egypt/night-wide.mp3` | the same, and after three seconds the next house, then one farther off, then farther, till it's everywhere: 18 seconds, in which one can't pick out a voice any more, hardly more than air, fading into the gray morning |
| `egypt/night-silence.mp3` | no voice. The stone falls, and everything stops, even the air in the room |

In the game: `cry` at 1; `stone-breaks` half a second later at 0.7; for the wide one `cry-next` at 0.35 after 3.3 seconds and `cry-far` at 1 after 4.6. The bowl stands still, and so does every bed. The dog is seen, and not heard. In the last eight seconds nothing new may come: no thought, no line, no light. `cry` is right where the player's sentence breaks off, never over a word.

## The tune in its oldest form

The story's tune with everything taken away that later people added: one gut string, one note after the other, a fifth lower, no chords, no ornament. `tune-in` is its first line, `tune-out` its second. It's computed here, note by note, from the melody of `the-thread.mp3`; no other recording is in it. Each chapter can get one thing more: a second string in Jerusalem, a drum's edge in Spain, a neighbor's fiddle in Kishinev, and in Brooklyn the whole of it. Never under a talk, and never in the night of scenes 6 and 7.

## Voices

**The good ones** (when the owner has read the script): `egypt-takes.md`.

**The free ones, for the first try:** `3d/assets/story/egypt/voice/`, the whole chapter as it stands (20 scenes, 216 lines, 3.4 MB). A recognizer understands nearly every one; "Yosef", "a weight" and "Four's a lot" only by their sense. Behind the wall and behind the door Meryt is dull and quieter; at night everybody speaks 2 to 4 dB lower. What a player says herself, held word by word, has no voice.

**The lentils** are ten sounds, `sound/lentils-1` to `-10`, hers, low, about a second and a half each: one for every piece of the sentence, when its words appear. The tenth, "at the end", only if the player says it. Piece nine must have ended before the cry begins.

| | The free voice | Pitch |
|---|---|---|
| Atara | warm, low, a little husky, practical | about 200 Hz |
| Grandpa | thin, dry, slow; sentences that fall | about 100 Hz |
| Uri | deep, soft, a little sleepy | about 105 Hz |
| Meryt | dry, slightly hoarse, quick | about 220 Hz |
| Paser, 10 | quiet, a little shy | higher than Meryt |
| Noa, 6 | the good take: clear, serious | about 285 Hz |
| the woman in the field | low, plain | about 215 Hz |

**Noa has the good take** (`takes/egypt-home.mp3` on `ci/story-goodtakes`, cut with `make/egypt-hadas.py`): all 37 lines. Three are swallowed, as a small child does, with the words on the screen: *"I'd have named him anyway."* (a recognizer hears "the name…"), *"When does it get big?"* (the end), *"That was Tomorrow."* ("…was Tomorrow"). When another take is made anyway, these three go into it. The free girl can't fill in: she measures like another person (0.91 where the same voice gives 0.97).

**Everybody else is free.** Meryt too: her good take gets too many lines wrong ("They were three legs", "He never washed a big bowl", "The forehand"), and nobody changes their voice in the middle of a chapter. Indoors everyone has a little of the mud room on them, out of doors nobody.

A new or changed line: `make/egypt-lines.py` speaks it in the same voice and checks it, `make/pack.py egypt …` packs the scenes. About 15 seconds a line and try.

## The music (28 December, for the text of `script/1-egypt-v2.md`)

The same band as in Jerusalem (`MUSIC.md`), and one tune: the old one, in C minor. It begins on one string, and on the last road it's played by everybody. `make/music-egypt.py`; 32 kHz stereo, 56 to 64k, 2.2 MB together, -20 to -25 LUFS, `seam: 1.5`, in `3d/assets/story/egypt/sound/`.

| File | Length | Scenes |
|---|---|---|
| `music-morning` | 48.4 | `tomorrow`: one string, quick and small |
| `music-straw` | 45.8 | `straw`, till "Those three days in the dark"; `asked` after they laugh; `strokes`, `cloth`, `shoes` from the mirror to the bar on the door |
| `music-street` | 43.7 | `street`: with a hand drum |
| `music-low` | 33.5 | `wall`: one low note, gone before "Is it true, about tonight?" |
| `music-night` | 33.9 | `awake`: one string, very slow, under Grandpa's story |
| none | | `asking`, `rope`, `meal`, **`knock`, `lentils`** |
| `music-heart` | 22.1 | `bread`, `noon`: a drum like a heart, no tune |
| `music-out` | 61, loop `[21.84, 60.78]` | `step`: on one string, all of it for the first time; `road`: wide, everybody. In `meryt` it stops |
| `music-last` | 24.3 | after the whistle: only the string is left |

`tune-in` and `tune-out` (computed) aren't needed any more.

## Several takes, steps, and what was missing (`make/egypt-takes.py`)

`<name>-1.mp3`, `-2`, … in `3d/assets/story/egypt/sound/`; how many is in brackets.

- **Steps** (5 each): `step-earth`, `step-earth-bare` (the room, the street), `step-straw`, `step-straw-bare` (the field), `step-sand` (the road), `step-boot`.
- **New for the second telling:** `baby-wakes` (3), `cheese-knock` (2; as hard as a brick, in the clear, it's a joke) · `straw-bit` (5) · `metal-tap` (4), `neighbor` (6), `neighbor-far` (4) · `chest-lid` (2), `chest-shut` (2) · `spoon-pot` (3; Meryt through the wall: play it at 0.3 and dull) · `rope-run` (3); for his feet going away play `step-earth-bare` softer each time, six steps · `twigs` (4) · `sandal-shift` (4; six people eating on their feet) · `bundle` (3), `strap` (3), `sheep` (3), `cart` (2).
- **The same things as in Jerusalem:** cloth-move, -sit, -stand, -cloak, clay-up, -down, bowl-down, bread-take, -down, stone-take, -put, wood-down, sack, jar-water, basket-up, -down, door-open, -close, dough-knead, sparrow.
- At night, in `knock` and `lentils`, none of this plays by itself. The rule stands: nothing new there.

## The voices of the second telling (28 December)

`3d/assets/story/egypt/voice/v2-<scene>`, 20 scenes, 227 lines, 3.4 MB, all made here (`make/egypt-v2.py`, `make/v2-lines.py`), the lines in the order of the script. **This replaces the section "Voices" above for `egypt2`.** The first telling keeps its files.

- Six people have three moods out of their own voice: lively, plain, quiet. Meryt at the door is plain, not sad: practical, as the script asks.
- **Noa is our own voice** (`noaa_14`, the light one of `compare/noa.mp3`), about 310 Hz, between 270 and 350 by mood. Every one of her lines is understood. The old take can't say the new lines; if the owner wants another Noa, she's spoken again by herself.
- Paser is higher than before (about 255 Hz), so that one can't take him for his mother.
- Lulu as in Jerusalem, a stand-in until the owner has chosen.
- **The lentils:** `lentils2-4` "let them soak", `lentils2-9` "and the salt", `lentils2-10` "only at the end."; the others stay `lentils-1` to `-8`. Same voice, pitch and level.
- By recognizer every line is understood, but for a name ("Meryt…" heard as "Merit").
