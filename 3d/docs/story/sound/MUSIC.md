# The music of Jerusalem

*The owner, 28 December: "Also why no music in the background except for in lulus house?" So: music through the whole chapter, made here, played by a small band.*

**The band** is made of real recorded notes, one by one, all given away under CC0 (`CREDITS.md`): a concert harp and a gut-sounding Spanish guitar (standing in for the lyre and the ten-stringed one), a wooden recorder and a flute, violas and cellos, a bassoon, trumpets and a horn, a frame drum, tambourine, kettledrums, cymbals. The sources name harps, lyres, flutes, cymbals and trumpets for the place itself; the low strings and the bassoon are ours. Instruments only, nobody sings, and no tune is a prayer's. `make/band.py` plays them, `make/music.py` is the score.

**One family of tunes.** Everything grows out of four rising notes, C F G A.
- **The family** has them dancing.
- **The mountain** has the same four, slow and large.
- **When it burns,** the A sinks by half a step, and the E too. Nothing else changes. That is the old, sad tune the player knows from Egypt.

So Father wasn't wrong at all: he's still singing it the way it was on the mountain. Nobody says so.

| Theme | Where | State |
|---|---|---|
| The family (warm, a little funny) | the bakery, the street, half a mistake | **sample**: `compare/jerusalem-family.mp3`, 40 s. At 0:26 everybody waits, and Father comes in late and too low |
| The mountain | going up by day, the look from the roof | **sample**: `compare/jerusalem-mountain.mp3`, 43 s. Still dark; the flute has the rising notes; at 0:18 the breath is held; at 0:20 the light |
| The night of the lamps | **sample**: `compare/jerusalem-lamps-sample.mp3`, 61 s | the owner's recording A, with ours around it: first far off, as from the roof at home, with crickets; from 0:09 one is there: torches, people, and clapping and feet on the drum's own strokes |
| The siege, then the field | **sample**: `compare/jerusalem-siege-field-sample.mp3`, 61 s | the owner's recording B: dry wind, a loose shutter, three blows against the wall, tired steps, no bird; from 0:28 the field: grass, one lark, then the others |
| The fire | made: `music-fire` | the mountain's four notes, sunk (above) |

**Measured, not heard:** every note of the tunes lies on top of what accompanies it, and the instruments are in tune with each other to within a few hundredths of a half step. Whether it moves anybody, only a person can say.

## For the engine

All at -20 LUFS (the siege -21, the far lamps -22), 32 kHz stereo, 56 to 64k, 3.9 MB together, in `3d/assets/story/jerusalem/sound/`. `seam: 1.5` everywhere. Checked by doing what `music.js` does: the last 1.5 seconds of each round are the same music as the first.

| File | Length | `loop` | Key | Where |
|---|---|---|---|---|
| `music-family` | 73.95 | none | F major | bakery, street, half a mistake, the courtyard till it gets dark |
| `music-mountain` | 82.5 | `[48.19, 82.33]` | F major | going up; the look from the roof. The opening plays once: **at 20.35 the light**, so the picture opens there. Held breath from 18 |
| `music-lamps` | 93.9 | `[40.60, 92.51]` | D minor | at the lamps themselves, clapping in it. The dance begins at 18.9 |
| `music-lamps-far` | 20.1 | none | D minor | the same from the roof at home, after the visit |
| `music-siege` | 60.65 | none | G minor | hunger, the thin street, the search. Strings only, with holes of 1.4 to 2.6 seconds: they belong to the wind |
| `music-after` | 49.2 | none | G minor | the cellar; after the fire |
| `music-field` | – | – | – | not used: the script has the family's tune there, and so `music-dawn` (it can be made again: `make/suno.py`) |
| `music-fire` | 65.5 | none | F minor | scene 12, from the moment Ima tears her dress: the mountain's theme, two notes sunk, two seconds a beat, mostly its one long low note. Not in 13: that's silence 2, with `bed-fire-far` and the wind |
| `music-family-slow` | 49.8 | none | F major | scene 14: the family's tune on one string, so slow that one hardly knows it |
| `music-dawn` | 40.1 | none | F major | scene 15: the same tune on one low flute. The script asks for this one; `music-field` (recording B) is the other possibility |

F major and D minor share all their notes; D minor to G minor is one step on. The jump between the good year and the siege is a cut to silence anyway: let that be one of the two or three.

New beds: `bed-mount` (thousands, far and near, bare feet, wind), `bed-torches`, `bed-night-town` (crickets, a few people far away), `bed-dry-wind` (siege, outdoors), `bed-fire-far`, `bed-grass`. And `lark-1` to `-3`.
