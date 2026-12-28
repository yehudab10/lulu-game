# Har HaBayis: stone, light and people

What the places session builds as gray shapes ([mount.md](../../places/2-jerusalem/mount.md)) gets its stone, its light and its people here. Why it looks like this: [round two](../../2-jerusalem-round-two.md), [going-up.md](../../facts/going-up.md), [night-of-the-lamps.md](../../facts/night-of-the-lamps.md), [people-on-the-mount.md](../../facts/people-on-the-mount.md). The front is version B, chosen by the owner: white marble, four half pillars, gold only in the opening.

## Making it

| Run | Makes | When |
|---|---|---|
| `python 3d/blender/story/mikdash/dress.py [day\|night\|both]` (numpy, numba) | `assets/story/mountwalk/mount_day.bin`, `mount_night.bin` | the shapes, `mount.json` or anything in `mikdash/*.py` changed. 1 to 4 minutes |
| `python 3d/blender/story/crowd_mount.py <people> <people>` | `assets/story/people/crowd_mount.crowd` | poses or clothes of the crowd changed |
| `python 3d/blender/story/mikdash/marble.py <mountwalk>` | the two pictures of marble | hardly ever |

`dress.py` reads shapes.glb, puts the front, the altar with its willows, the vine and Nikanor's doors of `study.py` in their places, cuts everything fine enough to hold light, throws away what nobody sees who walks in `mount.json`'s zones, and works the light out: by day the sky and one bounce of the sun, by night each lampstand by itself, so that each can flicker. **A new place to stand is a new zone:** run it again, or stones are missing there.

## In the game

```js
import { dressed, drawMount } from "../mountwalk/dressed.js";
pieces: { mount: dressed(false), night: dressed(true) },  draw: drawMount,
```

A piece brings its ground, walls and spots from `mount.json`, its stones, and its people. `drawMount` finds the piece that is up; when there's none it draws as always. `&gray` in the address shows the bare shapes.

- `look/mount.js`: loading, the sun's shadow that walks along, what can be seen from where, the eye that gets used to the light (out of the dark passage the day is too bright for two seconds). LOW has no second pass and a smaller shadow.
- `look/mikdash.js`: the material and the glow. `look/mikdash_air.js`: smoke, fires, birds.
- `look/throng.js`: who stands where (`mount.json › throng`), whole near by, lighter farther off. `look/mountlife.js`: Kohanim, Levi'im, dancers, the boys on the ladders.
- People drawn by `look/` (person, crowd) fit into this light by themselves: `m.moment()` sets it.

## From afar

`python 3d/blender/story/mikdash/dress.py far` makes `mount_far.bin` (226 KB, 9,100 triangles): the back and the southern side as the baker's roof and the steps in the lane see them, with four lights apart (sky, rising sun, lamps, fire). `look/farhouse.js` draws it before the sky of `look/hill.js` (`{ bare: true }`). Page: `far.html?kind=sunrise|night|siege|burning|steps&k=0…1`. **The fire** is five walls of flame, metres high and slow; the stone stays nearly dark. Nobody is in it and nothing falls.

The town by night on the other hill is `mikdash/city.py`: houses, lanes and courtyards of ours on the ground of the places session.

## Rules it keeps

Nobody sees into the Heichal. The strip before the altar holds men and boys only. No Kohen Gadol, and no Kohen's face near by. By night women stand only on the galleries. The dancers' floor and her way stay free, and nobody stands in a camera's way.

## Ours, not from a source

The size of the gold plates on the wall inside; the shape of the capitals and of the doors' flowers; the sun a little farther to the side than it stands at that height; by night the House five times as bright as the lamps alone would make it; the pattern of the paving; the number of people in a group.

## The study page

`mount.html?cam=<a camera of mount.json>&low=1&empty=1&from=x,y,z&at=x,y,z&fov=…` shows one picture without the game. `study.html` is the first study with its three versions.
