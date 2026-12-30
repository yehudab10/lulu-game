# Platz: how to call her

Figure and poses: `platz.js`. Her car: `platzcar.js`. Lunch for two in the parked car: `platzlunch.js`. Alone at the wheel, in the evening: `platzpark.js`. Everything else she does with her hands: `platzacts.js`.

## Her hands (chapter 4)

```js
const p = platz(), D = platzDoes(p);            // on her feet, or p.in(car, "passenger")
D.on = (what, i) => sound(what);                // "drawer", "screw" (0 … 3), "rip", "cap" …
await D.does("card", { drawer: handle });       // the promise: it's finished, or something else began
D.update(dt, { walk });                         // once a picture, INSTEAD of p.update
D.stop();                                       // finished at once: everything's where it belongs
D.free();                                       // nothing in her hands, she just stands (or sits) there
```

Points are points of the WORLD (a Vector3 or an Object3D); a plain `[x, y, z]` is in her own metres. Everything still goes on when she or the car is somewhere else. `D.has` is the thing in her hand, `D.gives(parent)` makes it the scene's, right where it is.

| Scene | Name | What it takes | Stays like that |
|---|---|---|---|
| 4.1 | `card`, `cardback` | `drawer` (its handle), `look` (who she looks at meanwhile). `D.pull` 0 … 1: move your drawer by it, 0.24 m towards her | yes, no |
| 4.1 | `turns` | `lulu` 0.5 – 0.6 m in front of her, `to` (her rotation.y; left out: at Platz) | no |
| 4.1 | `door` | `at`: where on the door | yes |
| 4.2 | `kettle` | `kettle` (from `settle(car)`), `by` 0.03 | no |
| 4.2 | `shuts`, then `cap`, then `rests` | first `p.pose("carwrite")` with `p.holds({ book: "open", pen: "open" })`; `rests` takes `eyes: false` | yes |
| 4.2 | `grips` | the dashboard, and the plant behind her | yes |
| 4.2 | `screws` | `at`: a point for each screw, 0.46 m in front of her; `keep`: the screwdriver stays in her hand | no |
| 4.2 | `takesoff`, then `lays` | `sign`, `wide`; then `on` (a point), `into` (whose it is from then on) | yes, no |
| 4.2 | `cone`, `iscar` | the flat cone; "Look like a car." | yes |
| 4.2 | `ticket`, `wiper`, `folds` | first pose `write`; `at` on the glass, `on` (the car), `out` (where the glass looks); `ticket` (the one `D.gives` gave back is in the car's children: PlatzTicket) | yes, no, yes |
| 4.2, 4.3 | `glove` | `car`; `put: true`: what she has goes in, else `take` ("napkin") comes out | yes when she takes |
| 4.3, 4.5 | `offers` | `what`: "pen", "driver", "half", "napkin", or left out: what she has; `to`, `look`. Then `D.gives(…)` | yes |
| 4.4 | `key` | `car`, `key` (left out: beside the wheel) | no |
| 4.4, 4.5 | `watch` | `secs` 3.6, `look` | no |
| 4.5 | `pokes` | `at` a shoulder, an elbow; `n`, `by`. `D.push` is how far it gives, in metres | no |
| 4.5 | `raises` | `hold` 1.6; `D.on("falls")` is when the street moves off | yes |
| 4.5 | `counts` | `each` 0.55, with `D.update(dt, { walk: 1 })` | yes, till something else |
| 4.6 | `tilts`, `ladder`, `shake` | `look`; `at: [left, right]`; `lulu`, 0.66 m away, face to face | yes, yes, no |

Plain poses, without `platzDoes`: button, think, halt (one hand up, the old man), stand and behind (her back to a lamppost), point ("That one."), lookup, wall, rule.

## Alone at the wheel (2.7, 4.7)

`evening(p, car, { … })`, its first lines say everything. `two: true` is 4.7: a second cloth on the seat beside her, and the half on it (names `second`, `gives`, instead of `away`). `E.skip("lamp")` when the parking isn't needed. `E.cams(wide).seat` shows her and that seat.
