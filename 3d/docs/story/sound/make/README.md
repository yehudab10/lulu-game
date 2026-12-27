# How to make the films again

Needs: Python with numpy, scipy, soundfile, librosa, pyloudnorm; Node with Playwright; ffmpeg; a checkout with the look (`ci/story-look`) as `LOOK`; the recordings of `../CREDITS.md` as `<number>.wav` in the folder `CC0`.

```
python cues.py voices.json out                          # cuts the lines out of takes/, gives the talk its times and the mouths their shapes
node timeline.js $LOOK out/cues.json out/tl.json 50.35  # where feet and hands are in each picture (a few seconds, nothing is drawn)
python mix.py out/tl.json out/mix.wav out/put.json      # all sounds on their places
node film.js $LOOK out/cues.json out/film.mp4 50.35 2.4 # the pictures (about a quarter of an hour without a graphics card)
ffmpeg -i out/film.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 128k -movflags +faststart corner-voices.mp4
```

The version without words: `breath.json`, 51.85 seconds. `takes/` holds the takes used; `mose_a_3` and `oro_a_2` are the two voices themselves: a new line starts from them. `cast.py`: the descriptions. No file of the look is changed: `patch.js` opens three doors in the corner's script while it is served.
