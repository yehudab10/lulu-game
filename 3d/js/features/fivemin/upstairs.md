# The dining room upstairs: how to call it

Scripts: `upstairs.js` (the room, the table, who's there), `upstairsdo.js` (what they do). Bodies, things and moments only: what's said, the sounds and the cuts are the scene's.

```js
await needUpstairs("lulu");                         // the figures
const u = upstairs({ wide, low, lulu: true });      // wide: the picture lies down · low: the weak phone's version
set.add(u.obj); u.lights(set);                      // the elevator's doors are at +z, the table stands at 0, 0
u.on = (what, where) => { … };                      // a sound's moment, see below
u.update(dt);                                       // every frame
u.dispose();
```

They eat by themselves, each in their own time, from the first frame. If nothing is started, that's all that happens.

| | |
|---|---|
| `u.start(name)` | begins it. Twice: nothing (or once more, where it says *again*) |
| `u.stop(name)` / `u.stop()` | it, or everything that's going on, comes to its end by itself, in 0.9 s, from wherever it is |
| `u.skip(name)` | it has happened, at once (behind a cut) |
| `u.is(name)` | 0 not yet · 1 going on · 2 done |
| `u.who[name]` | `{ p, obj }`: `p` is the Folk (`feel`, `look`, `socket`) |
| `u.cam`, `u.cams` | `{ at, to, fov }`: `room` · `her` · `hands` · `gus` · `peg` · `doyle` · `calendar` (one can read it) · `window`, for this format |

**Who:** `lulu` · `peg` (stands, the ladle) · `winston` · `connie` (at the piano) · `gus` (on her left) · `mother` (on her right, the baby) · `doyle` (under the calendar) · `neighbor` (the yarmulke, the foil) · `tree1`, `tree2` (the argument) · `win1`, `win2` (at the window) · `pot` (in the door) · `stoveman` · sideways only: `curls`, `sofa`, `kid0`, `kid1`.

## What they do, in the order of the page

| Name | Seconds | What one sees | `u.on` |
|---|---|---|---|
| `over` | 6.4 | the mother hops aside with chair and baby, Gus the other way; he pats the table | `scoot` ×4, `pat` ×2 |
| `puts` | 4.6 | Lulu comes to the table, the kugel goes in the middle, she steps aside with empty hands | `kugel` 2.4 |
| `chair` | 12.6 | the folding chair, from the window, over the heads, to Gus; he gets up with it, puts it down, goes back to his noodles | `lifts` 0.9, `hands` ×3, `down` 8.65, `clack` 9.05 |
| `sits` | 2.6 | she sits down on it | `sat` 1.9 |
| `hat` | 14.6 | Winston comes round, lifts his hat to her, takes the napkin out of her collar, hangs it over the back of her chair, goes back | `hat` 5.3, `hangs` 8.7 |
| `passes` | 5.4 | a glass from one side, a spoon from the other, hand to hand | `passed`, `down` |
| `chord` | 3 | Connie: a chord, and she hears it too. *again* | `chord` 0.6 |
| `noodles` | 7 | Gus counts them, pushes the plate over to her, nods | `count` ×5, `slides` 4.25 |
| `ladle` | 5 | Peg: one more bowl, over the mother, to her place. *again*: four bowls, after that Peg only ladles | `ladle` 1.7, `passed`, `down` |
| `foil` | 2.4 | the foil comes off, into a ball, beside her plate | `foil` 0.65 |
| `cut` | 0.9 | the knife goes down, right where it is. *again*, as often as one likes | `cut` 0.3 (how many pieces there are now) |
| `round` | 10.8 | the pieces go round, each on a small plate; if there are too few (or she never cut at all), the biggest get halved; hers last. Whoever cut herself the biggest gets a nod from Gus | `piece` ×8, `nod` |
| `nothim` | 3.6 | the man under the calendar shakes his head, mouth full, and points his fork past her at Peg. *again* | `points` 1.7 |
| `window` | 9.4 | 2.7: the two at the window step apart, she comes between them, then Winston, Connie and Gus | `there` 5.7 |

`where` is a thing (Object3D) or a name out of `u.who`. Acts may overlap: `chord`, `ladle`, `nothim` and `passes` run beside other things. The order that has to be kept: `over`, `puts`, `chair`, `sits`, then the rest; `foil` before `cut` before `round`; `window` last.

## The cut

```js
u.start("foil");                          // then, when it's off:
u.cutting = true;                         // the knife's in her hand, over the kugel
u.knife(x, z, turn);                      // every frame if you like: metres from the middle of the pan (its radius is 0.142), turn in radians
u.start("cut");                           // down
u.cutting = false; u.mine = i;            // which of u.pieces is hers. Left out: the smallest
u.start("round");                         // u.biggest: she took the biggest · u.halved: how many were halved on the way
```

`u.pieces[i].userData.area`: how big. Nothing keeps count, and there's no wrong way to cut. A line that misses cuts nothing.

Test: `scripts/tests3d/fiveupstairs.js`.
