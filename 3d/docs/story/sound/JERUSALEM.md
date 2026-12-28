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
- **`knock-low`** knocks three times by itself.
- **`clap`** is her hands. **`claps-roofs`** is one clap from forty roofs, never quite together. **`song-roofs`** takes over when she stops: 11 seconds of nothing but clapping, and it goes away under what the girls say.
- **`ah`** is men breathing out, with hardly any voice. No woman's voice is in it.
- **`water-pour`** is Egypt's water, a little shorter.

## Father's song

The story's own tune (`EGYPT.md`), on the same single string, in the step of a work song, 9 seconds. No voice, no word, and not the tune of any prayer or psalm. **Three notes are wrong, each of them half a step too high:** the high one in the middle, the one it comes down on, and the one before the end. The tune is a sad one; the way he has it, it's a cheerful one. He's got no idea.

`hum-yose` is the same, a fourth slower, 8 dB softer and dull, as if a hand lay on the string. The same three notes. He doesn't know either.

## The town's cry

`jerusalem/cry-town.mp3` here, **not in the game's folder, until a person has listened to it.** Real recordings of people crying, slowed and laid over each other till there's nobody to pick out: from all the roofs at once, two seconds; then the hills, once, and once more, fainter; and then nothing, not even air. 11 seconds. Without the file the beat is silent, and the scene holds: the faces and the light say it.

## Voices: the casting

No voice is final and none is in the game: the lines are spoken when they're frozen. All free, all made from a description (`make/jerusalem-voices.py`), nobody's own voice.

*(the table of who sounds how comes with the next commit)*
