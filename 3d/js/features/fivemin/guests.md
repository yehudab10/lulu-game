# The guests: what they can do

Script: `guests.js`. The scene says where somebody is and when; these say how the body does it. Every call replaces the one before, at any moment, and nothing jumps.

**Who:** bubbe · zaidy · adler · six · marisol · robe · kaminer · ima · lulu (also `dina()`, below)

| Call | What it does |
|---|---|
| `g.sits(chair)` | sits on it, at once |
| `g.sits(chair, secs)` | down onto it where they stand; the plate goes to their place |
| `g.rises(secs)` | up, plate in hand. Push the chair back 0.30 m |
| `g.walks(v)` | legs for `v` metres a second; 0 stands. The scene moves `g.obj` |
| `g.carries(true / false / thing)` | a plate / nothing / that thing in both hands |
| `g.brings(thing)`, `g.puts()` | what they arrive with, and it's out of their hands |
| `g.lifted(0 … 1)` | held up by the hand, chair and all: feet dangle, they look round. The height is the scene's |
| `g.takesPlace(table, i)` | whose plate that is |
| `g.side = 1 / -1` | the one they like is at their left / right |
| `g.look(guest / point / null)` | the eyes, then the head |

**`g.does(name, secs, amount)`**

| Name | Sitting | On their feet |
|---|---|---|
| `sit` | hands on the table | stands, with whatever they carry |
| `eat` | fork, plate, mouth, chewing | the same (`eatUp`), walking too |
| `tell` | a story with both hands | a story with one hand (`chat`) |
| `toward` | turned to the one they like | as `tell` |
| `away` | arms crossed, a shoulder | stands |
| `roar` | laughs, each in their own way; amount 0.15 a giggle … 1 | the same |
| `quiet` | stops in the middle; only the eyes move | the same |
| `notme` | both hands up, open | only `quiet` |
| `window` | (not sitting) | leaning to the glass, a hand on the sill |

Any pose of their own works too: `robe` `play` (the trumpet), `marisol` `bites`, `adler` `minds`.

**Two beside each other: `g.does("pair", { with: other, side })`,** once for each of the two. Each has their own part; they're in step however late the second one is called. Across a corner works too. Whoever does something else breaks off, and what was lent goes back.

| Two | What they do |
|---|---|
| bubbe + adler | both tell it, at once, a hand on the other's arm |
| ima + marisol | the sandwich out of her hand, a full plate beside her, a second one into her hands (7 s) |
| kaminer + zaidy | they nod off, start, and sleep, head against head (from 3 s) |
| six + marisol | she draws on the cloth with a fork how the couch gets up the stairs (4.5 s); he cries with joy (from 6 s). The drawing stays |
| robe + zaidy, robe + kaminer | he plays, eyes shut; the other taps along (Kaminer: one finger). One beat is 0.92 s |
| adler + robe, *no* | every 5.4 s he lifts the trumpet, and she knocks twice at a ceiling that isn't there |
| bubbe + ima, *no* | each salts the other one's soup, in turn, every 6 s |
| kaminer + six, *no* | he looks at the leg |

Any other two just turn to each other.

**What they arrive with:** bubbe a bowl · zaidy his slippers · adler her chair (`chair(OWN)` takes over from it) · six his leg · marisol a sandwich · robe his trumpet · the others nothing. Six and robe have no hand left for a fork; they eat off the plate.

**All together**

| Call | What it does |
|---|---|
| `laughs(list, { teller, spoon })` | the laugh runs from the first to the last and comes back bigger; Lulu's spoon falls |
| `hushes(list, { tb, first, adler })` | the glass at place `first` rings, then the next ones, rings in the soup; they stop one by one (Bubbe last), look at Mrs. Adler, and she lifts her hands. `.quiet`, `.eyes`: how far it is |
| `atWindow(names, perRow)` | who stands where at the glass: small ones in front |
| `spoon(lulu)` `.falls()` | the wooden spoon in her hair |

Both need `.update(dt)` every frame, before the guests'.

**Dina, `dina()`:** `pops(x, z, ry)` crawls there under the table and looks over the edge (places: `SPOTS(wide)`) · `ducks()` · `walks(v)` · `balances()` on the curb.

**Things:** `table()` with `lay`, `served`, `gone`, `shake`, `rings`, `bowl` · `chair(0 … 8)`, no two alike · `seats(wide)`, `PLACES(wide)`.
