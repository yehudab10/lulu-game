# Chapter 2: what one hears

Files: `3d/assets/story/jerusalem/sound/<name>.mp3` (mono, 32 kHz, 52 files, 1.6 MB; decoded a second is 128 KB, so each scene loads its own). Made by `make/jerusalem.py`; where the recordings come from: `CREDITS.md`. **Nobody with ears has listened to any of it yet.** Measured: levels, where in the pitch it sits, the notes of the songs, and that a recognizer finds no words in the crowds.

**What is not in here, on purpose:** no flutes, no cymbals, no trumpets (the words on the screen can stay); no humming and no singing voice, neither a man's nor a woman's; nothing prayed. In "burning" there's wind, far off, and no fire at all.

## Which scene needs what

| Scene | `sounds` | bed |
|---|---|---|
| flour | flour-puff, stone-falls | `bed-bakery` |
| bread | loaf-on, loaf-off, loaf-falls, bread-break, song-father, pebble-up, stone-falls | `bed-bakery` |
| roof | (none) | `bed-roof` |
| shutter, errand, street, wrong | shutter-creak, stone-falls | `bed-street` |
| goat | bread-cut | `bed-street` |
| yard | wheat, wheat-stone, stone-falls, ah | `bed-yard` |
| lamps | song-father, clap, claps-roofs, song-roofs, clasp | `bed-feast` |
| cockcrow | cock | `bed-yard` |
| door | wheat, wheat-stone, stone-falls, hand-wood, hand-clay, salt | `bed-still` |
| thin | thud-far | `bed-nobody` |
| elazar | door-slow, breath-in, stone-lifted, stick-knocks, swallow, stone-falls | `bed-still` |
| knocking | knock-low | `bed-still` |
| three | blow-out | `bed-still` |
| again | wheat, wheat-stone, stone-falls, cloth-torn, water-pour, grind, grind-back | `bed-still` |
| loaf | fire-takes, hum-yose, loaf-on, loaf-off, loaf-falls, door-slow, breath-in, bread-break, stone-falls, hiss | **`bed-oven`** (the fire alone; nobody is on the roof now) |
| ground | (none) | `bed-still` |
| burning | cloth-torn | `bed-farwind` |
| after, nine | (none) | `bed-farwind` |
| lid | lid, clasp | `bed-still` |
| below | lid, grating | `bed-still`, in the drain itself `bed-drain` |
| hollow | steps-above, steps-stop, steps-away | `bed-nobody` |
| field | running, hum-yose | `bed-nobody` |
| morning | stone-falls | `bed-nobody` |

`tk` = `stone-falls`, as in Egypt. Beds are 18 seconds, joined to themselves; play them at 0.8 (`bed-street` at 0.7; under talk it's still 20 dB below the voices).

## What to know about some of them

- **`bed-bakery` and `bed-oven`** are the same fire. In the good year there are nineteen people above it. Nine years later there's only the fire, and nobody says so.
- **`wheat`** is the same file by sight and by touch, in the gold light and in the dark.
- **`steps-above`** comes nearer (5.7 seconds: the guard's way in "hollow" at 1.5 m a second); **`steps-away`** is for the way back, where the script still says `steps-above`.
- `cry-town` stays silent in the game; an unknown name makes no sound.
- **`knock-low`** knocks three times by itself.
- **`clap`** is her hands. **`claps-roofs`** is one clap from forty roofs, never quite together. **`song-roofs`** takes over when she stops: 11 seconds of nothing but clapping, and it goes away under what the girls say.
- **`ah`** is men breathing out, with hardly any voice. No woman's voice is in it.
- **`water-pour`** is Egypt's water, a little shorter.

## Father's song

The story's own tune (`EGYPT.md`), on the same single string, in the step of a work song, 9 seconds. No voice, no word, and not the tune of any prayer or psalm. **Three notes are wrong, each of them half a step too high:** the high one in the middle, the one it comes down on, and the one before the end. The tune is a sad one; the way he has it, it's a cheerful one. He's got no idea.

`hum-yose` is the same, a fourth slower, 8 dB softer and dull, as if a hand lay on the string. The same three notes. He doesn't know either.

## The town's cry

`jerusalem/cry-town.mp3` here, **not in the game's folder, until a person has listened to it.** Real recordings of people crying, slowed and laid over each other till there's nobody to pick out: from all the roofs at once, two seconds; then the hills, once, and once more, fainter; and then nothing, not even air. 11 seconds. Without the file the beat is silent, and the scene holds: the faces and the light say it.

## Voices

`3d/assets/story/jerusalem/voice/`: 18 scenes, all 143 lines as frozen on 28 December, 2.5 MB. All free, all made from a written description (`make/jerusalem-voices.py`), nobody's own voice. **Nobody with ears has listened to them.** What a player says herself, held word by word, has no voice.

| | Pitch | |
|---|---|---|
| Shappira, 8 | 267 Hz | husky, dry, quick |
| Shappira, 17 | 225 Hz | the same voice, grown: the child was made out of a low first take, younger in pitch and throat (`make/age.py`) |
| Miriam, 9 / 18 | 333 / 228 Hz | brighter, further forward, with a smile |
| Yose, 10 | 262 Hz | clear, thin, serious |
| Father | 135 Hz | round, always about to laugh |
| Mother / nine years later | 169 / 167 Hz | cool and spare; then hardly any breath |
| Shimon across the street / old | 132 / 96 Hz | dusty, hesitant |
| Shimon the potter | 195 Hz | high, fat, chatty |
| Elazar, 16 / 25 | 183 / 111 Hz | tripping over his words; then flat and empty |
| the others | | one line to three each |

**Is it the same person?** Measured with a speaker model, everybody's common part taken off (1 = the same recording, 0 = strangers): Miriam 0.24, Shappira 0.26, Mother 0.14, Shimon 0.29, Elazar 0.15. Lines of one voice among themselves are 0.32 to 0.81. The two Shimons: 0.05, strangers. The two girls with each other as children: 0.17, and nearly four half steps apart in pitch (before the second round 0.22 and the same pitch).

Nobody's voice changes within a scene. `her` is the child up to "lamps" and grown from "door" on. "It doesn't come off." exists twice, as `her-…` and `miri-…` with the same hash.

**Words:** a recognizer understands every line in the finished files. It misses only what sounds the same ("does forty, too" / "42", "who's is she") and once hears "you" for "he" ("They say he could've asked …"). Shappira is said sha-PEE-ra. Level: -18 LUFS, at night 2 to 4 dB lower; indoors a little of the room, in the cellar more.

**The second round** (`make/short.py`): short lines spoken with up to seven seeds, alone and inside a longer sentence, and cut out at the pauses. A new one was only taken where it measured clearly better, or was understood where the old one wasn't: "Is it Sukkos?" (now heard word for word), "It was a goat.", "Sort.", "Six.", "Salt.", "Yours.", "That's a reason for going.", "You only say that because I'm winning." "I'm not hungry." stayed the old one.

**Still the weakest, by a measure of speech quality:** "I'm not hungry." and "Sort." (Mother in the siege), then "Yours." and "That limping thing?". Shappira grown and Mother in the siege have come up from 2.7 to 2.8 of 5; the best voices here have 3.3.

A changed line: `make/jerusalem-lines.py` speaks it in the same voice and checks it (models in `make/takes/jerusalem`), `make/pack.py jerusalem …` packs the scenes.

## The second telling (28 December)

`3d/assets/story/jerusalem/voice/v2-<scene>`, 30 scenes, all 388 pieces of the writer's list, 6.6 MB (`make/v2-voices.py`, `v2-lines.py`, `v2-pack.py`). **This replaces the section "Voices" above for `jerusalem2`;** the effects are in `EFFECTS.md`, the music in `MUSIC.md`.

- Every main person has three moods out of their own voice (lively, plain, quiet), chosen by the writer's mood for each line. Shappira at eight: 304, 254 and 205 Hz.
- Where the writer says "whispering", most of the voice is taken out and breath put in its place.
- What `her` says in scene 15 is there twice, as Shappira (`her-`) and as Miriam (`miri-`).
- One person can be spoken again without touching the rest: `v2-lines.py lines.md outdir 1-15 <voice> again=1`, then `v2-pack.py`.
