# How to make the films again

Needs: Python with numpy, scipy, soundfile, librosa, pyloudnorm; Node with Playwright; ffmpeg; `LOOK` = a checkout of `ci/story-look`; `CC0` = a folder with the recordings of `../CREDITS.md` as `<number>.wav`; `TAKES` = a folder with the takes of `ci/story-voicetakes` and of `takes/` here, as 48 kHz mono wav.

```
node timeline.js $LOOK tl.json 42                 # where feet and hands are in each picture (seconds; nothing is drawn)
python takes.py $TAKES out tl.json takes          # or: voices. Stems, mix, times of the lines, out.curves.json for the mouths
node film.js $LOOK out.curves.json out.mp4 41.5   # the pictures (about a quarter of an hour without a graphics card)
ffmpeg -i out.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart corner-takes.mp4
python kitchen.py $TAKES kitchen                  # the kitchen's files and its table
```

`foley.py` puts the noises, `mix.py` the rooms and stems, `voice.py` and `kit.py` are the small tools, `cast.py` the descriptions of the free voices. No file of the look is changed: `patch.js` opens two doors in the corner's script while it is served.

`play.py` makes the sounds of Jerusalem's games (`../PLAY.md`): `CC0=folder python play.py outdir [name …]`. `beds-forward.py` took the crowd that ran backwards out of `bed-street`, `bed-yard`, `bed-feast` and laid one under them that runs forwards; whoever makes these three anew with `jerusalem.py` runs it after that.
