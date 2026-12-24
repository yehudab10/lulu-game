# 🎬 The film rig

Real footage of the real game, one exact frame at a time. Nothing in the game depends on this folder.

```
export NODE_PATH=…/node_modules            # playwright (the browser), as for the smoke test; ffmpeg; python3 + numpy, scipy, pillow
node scripts/trailer/peek.js  net wide --t 0.5,2 '3,1.5,6>0,1,0,44; -3,1,5>0,1,0,50'   # one setup, many angles, stills
node scripts/trailer/film.js  net wide --block      # sparse + small: a contact sheet (about a minute)
scripts/trailer/run.sh 3 "wide" chopper home …      # full takes, three at a time (~2 s a picture each in software WebGL)
node scripts/trailer/titles.js wide                 # the words on screen
scripts/trailer/run.sh 1 "wide" msg && cp $TRAILER_WORK/wide-msg.wav $TRAILER_WORK/msg.wav   # the message sound (once; the build needs it)
python3 scripts/trailer/build.py wide [--draft]     # the cut + the sound → <work>/film-wide.mp4, and trailer/lulu-trailer-wide.mp4
```

| file | what |
|---|---|
| `rig.js` | boots the game on the exact-frame clock (`3d/js/core/testclock.js`), HIGH graphics, the same dice every time; our camera (`T.cam`), CSS animations on game time; the game's own sound into an OfflineAudioContext on the same clock → a WAV per take |
| `shots.js` | the shots as data: how to get there, the camera's path (wide and upright, each framed for itself), the events. `H` = helpers (a town, the highway with cruisers, her day at home, Coney Island, a dialogue answered…) |
| `edit.js` | the cut as data: takes, lengths in bars of the song, words, voice lines, levels |
| `titles.js` | the words, in Fredoka, and the loading screen's logo |
| `build.py` | joins, grades, lays the words, mixes, masters to −14 LUFS |
| `listen.py` | tempo + energy of a song, to choose one and find its hits |

- `TRAILER_WORK` = where takes go (default `.trailer-work/`, ignored by git). Frames are deleted once a take is encoded.
- **The game changed?** Film that shot again (`film.js <shot> wide`), then `build.py`. A new trailer = new rows in `shots.js` + a new list in `edit.js`.
- Three cuts: `wide` (58 s), `story` (the same cut from the upright takes; also writes a small copy for WhatsApp) and `tall` (30 s, upright). Titles for the
  last two: `titles.js tall`.
- Every speech bubble is a line the game says itself. All other lines are hushed (`window.__talk` lets one through).
- `?enable=all` is not enough for some features: the rig names every one.
