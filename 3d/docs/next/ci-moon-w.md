# The moon: why she goes, what she does there, and the refresh (builder W, branch `ci/moon-w`)
The plan is `ci-moon.md`. This says what is where, the numbers, and what's left.

## What is where (`3d/js/features/space/moon/`)
| file | when | what |
|---|---|---|
| `ways.js` | from the start | who offers the moon, the seat, the money, 🔖 the refresh. `home()` is the ONE place that settles a trip. `fly(t)` is the one door up. |
| `after.js` | from the start | what people say afterwards, Ima's text, Mr. Vayter's, Getzel's count, a checkered spot on the moon in the sky, the potato on her shelf |
| `there-data.js` | from the start | numbers and words of the ways, pure: node imports it. `CLOTH`, `EDGE` = the flag's lists (only add at the end: their places are what is saved and sent) |
| `there-crate.js` | on the site | the crate marked CHEESE, played: hold still while Zanvil pokes it with a pencil |
| `there.js` | with the flight | what there is to do: picnic, flag, chicken, Ima, a potato; and `back()`, the way back up after a refresh |
| `there-things.js` | with the flight | the things: basket, tablecloths (a sheet that opens like a slow plate; one that swings and doesn't stop), mop, food, the chicken in its jar |
| `there-lines.js` | with the flight | what is said up there |

`there.js` for the others: `flagOf()` her flag · `table { x, z, r, seats, taken() }` everybody's table · `rules.free(x, z)` · `mayStand(x, z)` · `r.moon.cloth` hers lies there · events `space:moon { step: down | jump | picnic | flag | chicken | ima | stone | up }` · what she's doing: `r.moon.hold.act`.
Everything is made on the way there in slices (`kitSteps`, a `trip.js › later` entry after the flight's own) and drawn once behind the straps.

## The save (`S.moon`)
- `now = { way, role, trick, at, did, t, u, b }`: she's off the ground this moment. `did`: down, laid, ate, up, flag, met, ima, stone, left (up the ladder again), grass (landed). `u` last written, `b` last brought back up from a group.
- `w = { tk, fr, been, ways, said, stone, last, dinner, flag }`: `tk` = the seat that is hers, from the moment it's paid or she left the ground until she's home on the grass. `fr` = 1: the place beside a friend that is still hers. It lies beside `tk`, so a friend's trip never uses up a seat she paid for.

## 🔖 A refresh
`ctx.pickup.about("moon", …)` is told in `init`, not at boot, because the first who is told is asked first and `ways/index.js` tells at boot. Then:
| the page ended | ▶ PLAY |
|---|---|
| on the way there, on the way back | on the ground, at the foot of the ladder |
| on the ground | where she stood, prints, flag, table, basket as they were; what was half done is hers to do again |
| down on the grass, before anybody was told | she's home and the trip is settled then, once (`landed()`) |
| twice within two minutes · a mark older than 3 h · 🏠 Start at home · closed by then · the switch off · no pickup | down here, and the seat is still hers |

Her eyes are shut (`#moonLids`) from `run:start`, before the first frame, and open when a frame of the ground has been drawn; 8 to 10 s on the test machine. Foot's own "Where was I?" is held back. After 75 s without a ground: the tower, the seat hers.

**In a group** the page starts by itself beside her friends, without ▶ PLAY, and `pickup` leaves it alone. So `ways.js › regroup()` does it: eyes shut, whatever carries her to a friend ends first, she's put by the tower (`toTower`), then the same `wake()`. Same rules (3 h, not twice within two minutes). It holds for the friend and for the one who asked.

## 👯 A friend on the other couch
Asked, answered and started as on any flight (`after/friends.js`). Where it goes is `d.x.moonto`, set at every boarding. Each page flies its own whole ride, so:
| what happens | the friend |
|---|---|
| the trip | pays nothing; a seat of her own stays hers; counted as `ways.friend` |
| on the way there | at the window beside the other one (`codeOf`: the engines push on the way there, too, and that isn't the way down) |
| one goes home first | the other stays, nothing changes for her |
| her page goes away up there | up there again by herself, where she stood, for nothing. A second time within two minutes: down here, and the tower has "the seat" for her (`fr`) |
| the other one's page goes away in flight | flies on to the moon and home |
| she says no, or gets out before liftoff | stands where she stood; the other one's trip is as usual |
| her game knows no moon (`?moon=0`) | an ordinary flight, up at the same second, home; the other one goes on to the moon alone |

## The numbers
- **Captain:** the ordinary shift + half a shift for the distance (92 to 117 by Mrs. Tzenner's list: flag, lunch, chicken), both on the overtime curve. Per hour in the benchmark: lazy 530, decent 1081, excellent 1620 (an ordinary captain: 520 / 1066 / 1755).
- **Her own rocket:** 24,000 a trip (fuel 9,000 + the second one strapped on 15,000). Nothing comes back.
- **As cheese** (17 min, an honest 253): careful about 296 a job, careless about 239, greedy −35. What is in her suit is worth 1.2 × once it's been there. A refresh pays nothing, the things stay in the suit until she's home.
- **On the ground** nothing pays.
- `node scripts/money-benchmark.mjs` has the rows; `moonways` has the bounds.

## What it costs (LOW, shadows included; the budget is 35 draws and 45k triangles)
On the ground 31 draws, 37k; with the table laid 33, 37k; nose to nose with the chicken 32, 35k (MEDIUM: 39). The chicken is one shape whose head, beak and wings are put in place point by point (`there-things.js › hen`), beside its glass and its label. No shader is made as she steps down, and trip after trip the page holds no more. What is made on the way up isn't drawn before it's in her hand or in its place (`away`); only the chicken is there from the start. Two things of ours are skipped on LOW when they're a pixel from here: the potato (15 m) and the jar's rings (20 m). `moonthere` holds the budget: whoever adds a draw up there will meet it.

## Ima's call
After "Bye!" and 2.6 s: one of three lines about the screens of Times Square, another every trip, but only when she's connected in the moon's room (`shared-net.js › inRoom`), else "I told the whole building." The choice is tested by hand (`T.onAir`), not with a second player.

## What is left
- The cloth on the moon in the night sky comes out pale violet, not red: the disc is brighter than white. It's about 7 px wide on a phone.
- A friend with a really old copy of the game: only `?moon=0` was tried.
- Her own table and flag from an earlier trip appear when she steps onto the ground, not already on the way down.
- `hold.act = "phone"` isn't sent while she walks and talks, so others don't see her on the phone.
- The crate being caught, and the court after it, has not been looked at as a picture.

## Rows in other people's files
`scripts/money-benchmark.mjs` (the moon's rows) · `space/after/friends.js › guest()` (`to:` a friend's couch goes where the ship goes) and `codeOf()` (the moon's phases) · `moon/index.js`, `moon/all.js` (imports).

## Tests and pictures
`moonways` numbers, offers, the seat, the settling · `moonthere` everything played, cost, nothing left · `moonback` on the ground · `moonback2` the push, the way back, the grass, the crate · `moonback3` a captain's day, and every time she can't go back up · `moonback4` coast, turn, descent, a second time · `moonfriend` two real pages, there and back · `moonfriend2` either page goes away up there · `moonfriend3` no, out before liftoff, the owner's page gone in flight · `moonfriend4` a game without a moon (helper: `scripts/space/moonfriendlib.js`). Helper: `scripts/space/moonwlib.js`.
Pictures: `scripts/space/moon-there.js out.jpg [tier] [WxH] '<plan>'` (on the ground), `scripts/space/moonways-look.js` (the crate).
