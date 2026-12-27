# ci/glowup6 — smoother, better looking, better moving (started 2026-12-25)

Rule: faster without losing a picture; a better picture that costs no frame. Numbers: software drawing, LOW, 480 × 222; draws, triangles and MB are exact, ms only compare.

## Where it stands (`scripts/perfplaces.js`, LOW, before anything here)
Rooms are light already: 25–105 draws, 14–127k triangles (Ima's house 168 draws is the most). Towns 111–254 draws, 61–223k triangles (Midwood is the most in draws, Jerusalem in triangles). So the plan is hitches first, then what is seen.

| # | what | why | gain expected |
|---|---|---|---|
| 1 | **People: a head of its own, a face that lives, a walk with the whole body** (`core/people.js`, `lulu/npc.js`, `homes/skinrig.js`) | everybody she talks to turned like a statue from the hips, with a frozen face | every room, every street; no draw, no triangle |
| 2 | First entries that freeze: km 101 (588 ms), Lakewood (441), Midwood (409), Coney (280), the courthouse (191) | the worst frames measured | under ~200 ms |
| 3 | What stays behind: Jerusalem +2.3 MB, shul +1.8, Midwood +1.8 a visit; things worn and carried that nobody frees | long sessions | flat |
| 4 | The start of a race voted in Free Roam | never measured | known, then fixed if it is bad |
| 5 | Work done for nobody each frame, garbage | battery, stutter | measured first |
| 6 | Pictures of the places seen most, ranked, the worst fixed | flat light, missing contact shadows | by eye |

## Slice 1 — people, feet, arriving in a town

| what a player sees | where | before → now |
|---|---|---|
| People look at her with their head | `core/people.js › headOwn, vis`, `lulu/npc.js › livelyFace` | the whole figure twisted at the hips, at most 40° → the head goes first (to 53° in all), the shoulders follow a little; a look in passing while they walk |
| Faces live | the same; `homes/skinrig.js › SLOT 4, 5` (the bake marks eyes + mouth) | frozen → they blink (every 2–5 s), the mouth moves while a line is up (`person.speak()`, called by every bubble), a sleeper's eyes are shut. No draw, no triangle, one more matrix a person |
| A walk with the whole body | `core/people.js › WALK` | legs and arms on a post → shoulders against the legs, the weight over the standing foot, leaning in when setting off, back when stopping |
| Feet stand still | `people.js › stepRate, stride`, the street's crowd too | a planted foot slid by 58–61 % mid-step → 10–13 % (a child's step was timed like a grown-up's) |
| Nobody floats on LOW | `core/feet.js` | nothing under anyone → a soft shade a person, one draw of 2 triangles each, streets and rooms (the crowd had its own) |
| Driving into a town | `core/groups.js`, `core/thin.js`, `skinrig.js › thinSkin`, `lod.js`, `bunker/lot.js` | the lighter far copies of people (274 ms) and cars (149 ms) all in the frame she arrives → the same shapes to the last number, made twice as fast, 3–4 ms a frame; the bunker's yard 75–134 ms in one frame → 4 ms a frame |
| Long sessions | `lulu/npc.js › undress` | what a street person wore or carried stayed on the graphics card in 20+ features → goes with them, at one point for all |

Switches (the old way): `?faces=0` `?bodywalk=0` `?steps=0` `?feet=0`.
Something worn on a person's BODY node (a cap, a mustache, a made face): the head stays with the body as before, or it would turn out from under it.

**Measured, nothing to fix:** the race voted in Free Roam (`racestart.js --tier low --roam`): longest frame 93 / 122 ms, silent on the wire 1.1 / 0.8 s, GO 58 ms late, the host stays.
**Looked at:** `3d/docs/qa/glowup6-heads.jpg` (before / after, look + talk), `-feet.jpg` (left before); low lenses and sitting: skirts as before.
**New tools:** `scripts/smooth/people.js` (strips), `rooms.js` + `looks.js` (pictures without the words on top), `hitch.js` (what the longest frames of an entry are made of).
**A trap:** an instanced mesh carried from a room that closes into the next draws the freed list. One a scene.

## Slice 2 — doors that open smoother, frames with less in them

| what | where | before → now |
|---|---|---|
| The camera never checks a big shape triangle by triangle | `core/raytree.js`, `interiors/engine.js › "rays"` | shapes sorted by `town/detail.js` carry a draw range, and the tree refused those: in the King Dovid's rooms every ray swept 15,000 triangles, for as long as she was in there. A shape the room touched up after the first ray was swept for ever too (now sorted again, twice at most). The sorting itself (109 ms in one frame) is done piece by piece under the room's card |
| Israel's rooms are built faster | `jerusalem/geo.js › placed` | boxes and posts straight from a ready list of corners: 6,000 of them 195 → 71 ms, the same to 2 micrometres |
| Longest frame going in (`hitch.js`, first visit) | | her room at the King Dovid 401 → 112 ms · km 101 276 → 141 |
| The page's address isn't parsed for every person every frame; the save isn't parsed four times a frame | `skinrig.js › MID`, `core/save.js › shared.peek()` | the browser's own share of a frame in Midwood 2.7 → 1.5 ms here (runs under different load: about) |
| Driving into a town, down the ramp | `core/soon.js`, `town/index.js › finishBuild`; `openworld/spots`, `chopper`, `storefronts` | the ramp builds the town and its shaders ahead already (the 1.5 s of slice 1 was the measuring script PUTTING her there); what was left was everybody's own thing put up in the frame she crosses the line: that frame's setup 251 → 137 ms, the features' part 159 → 47, its drawing 215 → 32 (`hitch.js drive`, both at once on one machine). They come one a frame now; a warp still does it all at once |
| The street's crowd blinks | `homes/skinrig.js › BLINK` | one clock in the shader, no attribute, no draw |

**`shared.peek()`** is for looking only, in what runs every frame: never change what it gives, never keep it. `get()` is a fresh copy as before.

**Measured, nothing to fix:** what stays after a visit. In and out five times (`towntrips.js`, `visit.js`): Jerusalem 22.9 MB of pictures from the second trip on, Midwood 21.6, shapes + 0.1 MB a trip; the shul flat. The "left" of `perfplaces.js` (two visits) was caches filling.
Work every frame in Midwood on foot (`idlework.js`): spread thin, no feature over 1.6 ms, no function over 0.35 ms.

**Tried and dropped:** walls a little darker under the ceiling (in `ground.js`): hardly to be seen in six rooms, and it cost every wall's pixels.

**Left, and why:** Ima's house is 171 draws (the most of any room), nearly all furniture part by part (`roomdraws.js home`). One draw a piece would make it ~70, but the pieces are recoloured and faded one by one by many features, and it is still lighter than any street. Before that, try `?onedraw=ab` on a phone.
The crowd's skins are baked again at every town visit (~96 ms once, `homes/crowd.js › startCrowd`). Rooms `perfplaces.js` can't open by itself: salon, subway, jewels, gala, dinner, gallery, film set, wreck room: not measured.
**Tools added:** `idlework.js`, `towntrips.js`, `roomdraws.js`.

## Slice 3 — MEDIUM and HIGH measured, wheels, the tram

| what | where | before → now |
|---|---|---|
| The tram in Jerusalem has windows | `town/rail.js › skyGlass` | plain near-black glass: beside the lens a black hole over half the picture (LOW, MEDIUM, HIGH) → the hour's sky in it and heads behind it by day; lit from inside at night, whoever sits there dark against it. No draw, no triangle. Pictures: `3d/docs/qa/glowup6-tram.jpg` (before, now, before at night, now) |
| A passing car's wheel is one draw | `core/onedraw.js › oneWheels`, `lod.js`, `?onewheel=0` | tire, rim (and cap) apart, four times over → one a wheel, once a model for all its copies: 4 draws a car less (sedan 14 → 10, bus 21 → 17), the same picture near and far for 18 kinds (test `onewheel`: 0 dots differ). Small: two drives through traffic can't show it (344 and 342 at the dearest moment, the traffic is never the same) |
| A house in town: 171 → 112 draws | `interiors/pieces.js`, `?pieces=0` | a chair, a bookcase, a window came as a mesh a color. Once the room stands in its own colors each piece's plain paints are one mesh (52 pieces: 202 meshes → 62), kept for the next house; a third visit leaves nothing more. A piece in the camera's way fades by itself as before, and whole. Doors, screens and lamps are left alone, and so are the rooms she decorates herself (test `onepieces`). These are the houses of the whole town, not only Ima's |
| A truck that stops behind her on foot no longer swallows the picture | `core/bigthings.js › truckClip` | the walking camera knew walls and trains, not the traffic: it stood in the truck's box → it comes in to her side while something tall stands or crawls there. A car, or a truck driving past, moves nothing (test `lenstruck`) |

### The same places on MEDIUM and HIGH (`perfplaces.js`, 2026-12-25; draws · triangles with the sun's shadow pass, then pictures + shapes in MB)
| place | MEDIUM | HIGH | MEDIUM MB | HIGH MB |
|---|--:|--:|--:|--:|
| lakewood | 318 · 163k | 344 · 192k | 56 + 40 | 68 + 40 |
| lakewood, on foot | 246 · 124k | 263 · 150k | – | – |
| midwood | 305 · 218k | 314 · 251k | 66 + 66 | 76 + 66 |
| midwood, on foot | 220 · 149k | 235 · 199k | – | – |
| jerusalem | 247 · 375k | 274 · 401k | 77 + 66 | 84 + 66 |
| jerusalem, on foot | 223 · 222k | 238 · 260k | – | – |
| manhattan | 225 · 198k | 232 · 229k | 78 + 42 | 85 + 42 |
| manhattan, on foot | 172 · 172k | 152 · 152k | – | – |
| hospital | 138 · 81k | 148 · 81k | 74 + 15 | 83 + 15 |
| home | 215 · 58k | 225 · 58k | 71 + 16 | 80 + 16 |
| bank | 88 · 93k | 98 · 93k | 73 + 18 | 82 + 18 |
| luluHome | 123 · 61k | 133 · 61k | 77 + 19 | 85 + 19 |
| casino | 113 · 181k | 123 · 181k | 102 + 22 | 112 + 23 |
| hotelLobby | 94 · 146k | 104 · 146k | 102 + 21 | 112 + 22 |
| km101 | 42 · 61k | 52 · 61k | 74 + 21 | 84 + 22 |
| ilRoom | 24 · 27k | 34 · 27k | 73 + 21 | 82 + 21 |
| marketStore | 248 · 178k | 260 · 178k | 76 + 25 | 83 + 24 |
| yachtSaloon | 72 · 26k | 82 · 26k | 89 + 21 | 97 + 20 |
| bunker | 54 · 34k | 64 · 34k | 83 + 22 | 91 + 21 |

Nothing stands out: rooms 24–260 draws, towns up to 344, 375–401k triangles in Jerusalem. The road by Tushla, 968 draws in the table of 2026-12-23, is 344 at its dearest now.
**A trap in the tool:** `evilroom` opened by itself puts her out again at once, so its row (735 draws, 153 on LOW) is one frame of the changeover on the highway, not a place: played by hand the road there is 176–185. Not in the table.
`roaddraws.js` = who asks for the highway's draws (`PEAK=1` = the dearest moment of a drive).

## Slice 4 — the picture list (six towns and the highway, by the hour, ranked by eye; `looks.js`, `tees.js`)

| rank | what was wrong | now |
|---|---|---|
| 1 | Across from every street that ends in a T the sidewalk had a hole as wide as that street: a bright square of lawn in the middle of Avenue J's sidewalk. 15 places in Midwood, 16 in Manhattan, 11 in Tel Aviv, 6 in Coney Island, 14 in Jerusalem (there stone on stone, hardly seen); none in Lakewood | the sidewalk and its kerb go on (`town/build.js › goesOn`), never over a road that continues, asked of every street (test `towncorners`: 32 T's, 153 roads). `3d/docs/qa/glowup6-corner.jpg` (before, now) |
| 2 | Where two streets both end in one corner a notch of lawn stuck into the roadway (four corners in Midwood) | the asphalt goes round |
| 2 | The white stop line was painted right through half of every zebra crossing (a "#") | it lies just before the zebra; the stop signs stand where they stood |
| 3 | The big trees of Tel Aviv's boulevard, which she walks under, were nearly black from below at noon | light through the leaves, painted into the corners, no draw (`telaviv/streets.js › underLeaves`). At night they are still dark shapes. `glowup6-telaviv-trees.jpg` (before, now) |
| – | Manhattan's empty slab in the measuring pictures | not a place: `X.town` sets her down beyond the last street. Real ways in come out of the tunnels |

**A town that stayed in memory** (`banter/bubbles.js`): a finished speech bubble kept pointing at whoever had said the line, and a person of the town keeps the whole town (~40 MB) until that one of the five bubbles is used again. It hung on who spoke last, so `leakstown` was red only now and then; very likely the case `polish-engine.md` calls not explained. A bubble that is over lets go, and one whose speaker is no longer in the world is over (her own goodbye stays up). `leakstown` now gives five people of the town the last word before she leaves: red on the code before, every time it was tried (once).

What didn't need anything: the highway at all hours, Coney Island, Jerusalem's streets (after the tram, slice 3), Lakewood, Midwood at night.

## Slice 5: the graphics taken away and given back (found by ci/bugs-israel)
A phone may take the graphics from a game in the background. three then makes a NEW `renderer.shadowMap`, and all that was wrapped round the old one's `render` was gone: no cast shadow till a reload; the sky in the
paint was a dead picture (red instead of pink car). Now: **wrap the shadow pass only through `core/shadowpass.js` › `roundShadows`** (it goes round the new one again, in the same order); `core/gfx.js` › `envAgain` makes the
sky's picture anew; `core/warm.js` forgets the programs that went. Test `contextback` (red on the old code: 1182 of 25600 points differ, now 9). Not looked at: a real phone.

## Slice 6: the pictures drawn once, after the same loss
`core/comeback.js` › `whenBack(fn)` runs right after three.js stands again. Went through every render target and everything that trusts the card: the WANTED mugshot (black) and the garage's studio light (dark) are drawn
again; the coaster's photo can't be, so the board shows none (it sold an empty one for 3 coins); `core/instcull.js` drew the FIRST k copies instead of the k in view until the view changed. Test `contextback2` (all four red
before). Fine as they are: the minimap and signs (2D canvases), portraits, thumbnails and prints (read back at once), mirrors, bloom, the cinema and Times Square's screen (drawn again as they run), the packed sheets (their
blocks are kept). Not touched: `features/space` (another account's; `ways/powerplay.js` has a target of its own).

## Slice 7: the people's shadow batch holds nobody who isn't there (found by ci/bugs-israel)
`lod.js` kept a person as long as they had a parent, and the people of a room thrown away have one: the room stayed for good. Now a person is held only while in the scene being drawn (and 600 passes after); else a WeakRef,
so a pooled room's people join again when it is back, and on LOW nobody is held. Five Midwood houses twice each: 5 of 10 rooms stayed, now 1 (the last one; three's draw lists and `interiors/pieces.js` keep it until the next).
Test `shadowpeople`.

## Slice 8: taillights at the back (found by ci/bugs-israel)
The van, the town minivan and Chaverim's van (improved builds) had their taillights in the middle: their `tail` height lay above the body, where `end_y` finds nothing and says 0. Lower and a little further in
(`assets_carlook.py`), and `lib_car.py` stops the build if a lamp isn't at the back. Check in `carlook`. The other cars of the module were rebuilt too, same shapes; their files are left as they were.

## Slice 9: the new Lulu down on the floor keeps her skirt closed (seen by ci/bugs-money)
On a rug (0.38 m lower than a chair) her shins slope away and the skirt hung straight down behind them: from near the ground 60 points of leg showed (the gauge allows 8). `lulu/cloth.js` lays the cloth along both shins,
down to her ankles. `modestsit` / `modestsitnew` look at the floor too now, on the way down as well. Today's Lulu needs `ci/bugs-money` 4bb445fba for it (`person.js` shinA): land the two together.

## Slice 10: no dress is an upside-down bucket (seen by ci/bugs-road)
The bride, the detective (Inspector Pinchas too), the judge and the man in the long coat were built before the generator's A-line fix, and `aLineSkirts` only turns round a skirt of its own colour. Built again; a one-piece
dress gets its ring at the knee in `lib_people.py` now, her legs theirs at load (`models.js › kneeOf`): without it the wider hem showed 14 points of leg when she sat (8 are allowed), now 0. Check over every model in `modestsit`.

## Slice 11: a held picture is never emptied (found by ci/bugs-road)
While `ctx.picture.hold()` keeps the last picture (a party race's countdown, up to 6 s), a resolution or level change AUTO had queued emptied the canvas and nothing drew it again: plain blue. `applyGfxPending` waits for the hold's
end now; the tests' full-size pictures leave a held one alone; a lost graphics context ends the hold. Check in `gfx`. (A level she picks herself in the menu during a countdown still empties it.)
