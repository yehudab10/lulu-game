# 🎡 Coney Island, the place (`ci/coney`, roadmap 50) — hand-over

What it is: FEATURES.md › coney · how: ARCHITECTURE › Coney Island, the place · the rides: `ci-coneypark.md` (merged into this
branch). Switch OFF. Look: `3d/?coney=1`, ▶ PLAY, Kings Hwy station — or `__lulu3d.ctx.coney.go("boardwalk")` in the console
(`station`, `hotdogs`, `pier`, `sand`, `coaster` … `layout.js › SPOTS`). Test knobs: `ctx.coney.debug.C.force =
{ shut, open, month, night, hour, sunset }`.

## Done
The Q there and back · the terminal, Stillwell, the boardwalk, beach, sea, pier, clock (winter + summer) · Bun Intended · gulls ·
five people, shells + castle, Zaidy's hat, the painter, the sunset · friends on one train + at the clock · pins.
Pictures: `3d/docs/qa/coney-*.jpg`.

## Speed (4 alternated pairs each, this machine, software WebGL, the rides at 64a656485 in, on foot: the boardwalk against
Manhattan's Broadway; the two of a pair run side by side)
| | whole frame | scripts | draws | triangles |
|---|---|---|---|---|
| LOW | 249.3 ms against 248.3 | 9.4 against 10.3 | 138 against 137 | 157k against 278k |
| MEDIUM | 386.8 ms against 415.1 | 10.1 against 10.7 | 189 against 166 | 204k against 285k |

LOW is level (0.4 %, pairs differ by 3 either way), MEDIUM faster. Not measured on a real phone. `index.js › farOff()` keeps
small far things off the screen on LOW.

## Decided
- **Shabbos / Yom Tov:** the Q runs, as Midwood's B/Q and Jerusalem's tram do in the game today (`useit/station.js` has no Shabbos rule);
  the Mazel Trails coach, a private company, doesn't. So she can always get home. The stand and the rides are shut.
- **"JUMP · hold = higher"** is the whole game's moves coach (`foot/index.js › coachHint`: until she has jumped 3 times, the
  first 45 s of a walk). Not ours; a test's fresh save shows it every time.
- **Its shops are scenery** (`noFronts`): a player could have leased one.

## Left
1. A real phone (a whole trip by finger passes in the browser, upright + sideways: `coneytouch`, `coneytouchwide`).
2. Friends don't see the food in her hand (needs a pose code: useit / foot, which wait for ci/landing).
3. A whatsnew note, on the day the switch goes on (golden rule 13: one note, big): "Stay on the Q past Kings Highway."
4. A summer look pass in May (light clothes + umbrellas are in; `force.month = 6` shows it).
5. By car: not built. Nobody finds parking there.

## Found on the way (not ours to fix)
Every `foot.start` leaves ~11 textures of her own figure on the graphics card (the bones of the skinned Lulu: no skeleton
`dispose()` in `lulu/person.js`, which is in ci/landing). `coneyleaks` measures it as its control.
