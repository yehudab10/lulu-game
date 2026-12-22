# 🎡 Coney Island, the place (`ci/coney`, roadmap 50) — hand-over

What it is: FEATURES.md › coney · how: ARCHITECTURE › Coney Island, the place · the rides: `ci-coneypark.md` (merged into this
branch). Switch ON since 2026-12-22 (live). Look: `3d/`, ▶ PLAY, Kings Hwy station — or `__lulu3d.ctx.coney.go("boardwalk")` in the console
(`station`, `hotdogs`, `pier`, `sand`, `coaster` … `layout.js › SPOTS`). Test knobs: `ctx.coney.debug.C.force =
{ shut, open, month, night, hour, sunset }`.

## Done
The Q there and back · the terminal, Stillwell, the boardwalk, beach, sea, pier, clock (winter + summer) · Bun Intended · gulls ·
five people, shells + castle, Zaidy's hat, the painter, the sunset · friends on one train + at the clock · pins.
Pictures: `3d/docs/qa/coney-*.jpg`.

## Speed (4 alternated pairs each, this machine, software WebGL, at 600cad700, everything in, on foot: the boardwalk against
Manhattan's Broadway; the two of a pair run side by side)
| | whole frame | scripts | draws | triangles |
|---|---|---|---|---|
| LOW | 245.7 ms against 244.2 | 10.1 against 9.5 | 140 against 137 | 161k against 275k |
| MEDIUM | 408.1 ms against 442.1 | 11.4 against 12.4 | 185 against 166 | 199k against 294k |

LOW is level (0.6 %; single pairs fall either way), MEDIUM about 8 % faster. Not measured on a real phone. `index.js › farOff()` keeps
small far things off the screen on LOW.

## Decided
- **Shabbos / Yom Tov:** the Q runs, as Midwood's B/Q and Jerusalem's tram do in the game today (`useit/station.js` has no Shabbos rule);
  the Mazel Trails coach, a private company, doesn't. So she can always get home. The stand and the rides are shut.
- **"JUMP · hold = higher"** is the whole game's moves coach (`foot/index.js › coachHint`: until she has jumped 3 times, the
  first 45 s of a walk). Not ours; a test's fresh save shows it every time.
- **Its shops are scenery** (`noFronts`): a player could have leased one.

## Left
1. A real phone (a whole trip by finger passes in the browser, upright + sideways: `coneytouch`, `coneytouchwide`).
2. The what's-new note, for the TOP of its day in `whatsnew/notes.js` when the switch goes on, not before (kind "small"; "big" only
   if that day has fewer than 3 big ones):
   `{ id: "coney-island", date: "<the day>", kind: "small", emoji: "🎡", title: "Last stop: Coney Island", text: "Stay on the Q past Kings Highway. There's a coaster, a wheel, a beach and a very good hot dog. Watch the gulls.", where: "midwood:coneyQ" },`
3. A summer look pass in May (light clothes + umbrellas are in; `force.month = 6` shows it).
4. By car: not built. Nobody finds parking there.

## Taken in from ci/landing2
Friends + strangers see the food in her hand: `ctx.houseitems.addHeld(id, make)` + `lend(id | null)`, sent in houseitems' own `hi`
field (an older copy ignores an id it doesn't know). `coneyleaks` is strict now: a trip leaves no texture behind.
