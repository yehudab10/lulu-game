# 🪶 Lighter for every phone, looking the same (`ci/smooth`)

The owner, 2026-12-22: optimise "without sacrificing quality or graphics or animations". Numbers below come from a machine WITHOUT a graphics chip: bytes, draws and triangles are exact; milliseconds only compare. Nobody has tried it on a real phone.

## 1. The sign sheets are packed (`3d/js/core/packtex.js`)
Every town's signs are one 2048 × 2048 canvas: 21.3 MB on the graphics card. A worker packs it to 5.3 MB.
- **Formats:** ASTC 4 × 4 (iPhones, most Android) or BPTC (computers). NOT `artblock/squeeze.js`'s ETC2 / DXT: ETC2 as written there keeps one colour a half block, which smears red letters on yellow; DXT rounds colours. A device with only those (Android phones from before ~2015) keeps the plain sheet.
- **Midwood, MEDIUM, textures in all: 55.6 → 39.6 MB** (the same spot, `scripts/smooth/textures.js midwood`, `&packtex=0` = before). The canvas's own 16 MB of ordinary memory goes too.
- **Sharpness** (read back from the graphics card): level 0 rms 1.8 of 255, 0.03 % of the values off by more than 40; close-ups by eye the same. Pictures: `3d/docs/qa/smooth-signs.jpg` (plain | packed | the difference × 4).
- **Flip:** the worker turns the picture over (a packed texture can't be flipped on upload), so no uv changed. **Mips:** averaged in light, as the graphics card does.
- **Who writes to it later: nobody.** Every `atlas.sign` / `atlas.quad` is at build time; players' shop fronts, plaques, season decor, storefront cards have their own textures. `features/timessq`'s sheet IS repainted (tonight's title): never pack that one like this.
- **Time:** the worker takes ~3 s here for Midwood (three browsers at once; ~0.35 s for a simple sheet alone), the plain sheet shows until then. On the game's thread (`cost.js`): handing over 8 strips, 1–9 ms each (once 37), then an upload of ~20 ms, where today's single upload is ~90 ms.
- Also packed: the interchanges', the rest areas', the airport's, Tel Aviv's, the farm's and the highway billboards' sheets (1024 × 1024: 5.3 → 1.3 MB each), Coney Island's boards, and every **dressed room's** 2048 sheet (`interiors/dress.js`: Ima's house, shops, offices, the police… 21.3 MB → 4.3 in Ima's house; it is also cut to the height that's painted, so a device without the formats saves too).
- Left alone: `features/timessq`, `subway`, `broadway`, `cinema`, `artblock` (other owners). `useit/station.js` is the subway's.

## 2. Every texture over 4 MB (MEDIUM, every feature on, after step 1)
| place | all textures | over 4 MB |
|---|---|---|
| highway | 23.9 MB | A, B |
| Midwood | 38.6 | A, B, the town's sheet (packed, 5.3) |
| Times Square-ish | 25.6 | A, B |
| Coney Island | 36.2 | A, B, the town's sheet (packed, 5.3) |
| a room (the bar) | 28.1 | A, B, and the room lamp's own shadow map (4.0) |

A = the sky's reflection on car paint, 2 × 6.0 MB (`core/gfx.js › rebuildEnv`; the second is three's scratch copy, kept between refreshes). B = the sun's shadow map, 4.0 MB. Both are drawn by the graphics card, so they can't be packed; smaller = visibly worse. LOW has neither. Before step 1 the billboards' sheet (5.3, `highwaylook/props.js`) stood in every one of these places.

## 3. A model of many plain-painted parts is ONE draw (`3d/js/core/onedraw.js`) — OFF for players
**The switch:** `SWITCH.on = false`. `?onedraw=1` on · `0` off · **`lulu.boats/3d/?onedraw=ab`**: every 5 seconds the other way, both average fps in a corner (BEFORE = part by part, AFTER = one draw; AUTO's resolution changes hold still). Stand or drive on one stretch for half a minute. Both at the screen's own limit (60) = no difference to see on that phone. When it says AFTER is faster: `SWITCH.on = true`, a note is not needed.
**Why off:** it saves draws, not measurable time here; and its first version sent a small texture per model in the middle of the picture, which can cost a phone's chip more than the draws save. Now ONE table for everybody goes over once, before the first draw (test `smooth` counts it). A look is drawn only once its shader has linked; if one fails, everything goes back to the real parts. A lost graphics context comes back by itself (`scripts/smooth/lost.js`).
**Before it goes on:** with the switch forced on, `town`'s triangle check fails: 140.9k where its limit is ~130k (off: 119k and 126k in two runs, the traffic differs each time). A model that's half in the picture is drawn whole instead of part by part. Fix that (leave out the parts outside the picture, or drop far models from it), don't raise the limit. core, foot, garage, cars, interiors, streets, luluskeleton, skip pass with it on.
**ON:** `onePaint`, the street props (nothing sent per frame; `?onepaint=0` off).

The biggest group everywhere was her own car: 43 parts, 43 draws. Their triangles now stand once in one mesh; a small table holds where each part is and its paint, read from the REAL parts every frame, so every feature keeps moving, painting and hiding the real parts. Used by her car, traffic near her, her parked car, Lulu on foot (skinned), every single person from `spawnPerson`, the playground. `onePaint` does the same once for things that never change: the street props (one draw a kind; also in the shadow pass).

Draws on LOW, noon, every feature on (`scripts/smooth/pairs.js`, one frozen frame, 8–12 alternated pairs, `oneDrawOn(false | true)`):
| where | draws | frame time, median of the pair ratios (spread) | the game thread's share |
|---|---|---|---|
| Midwood, driving | 182 → 124 | × 1.00 (0.88–1.06) | × 0.92 (0.62–1.12) |
| Midwood, on foot | 135 → 101 (155 before the street props; those 20 are the part that's ON) | × 1.01 (0.97–1.09) | × 1.00 (0.83–1.63) |
| Manhattan, below Times Square-ish | 100 → 58 | × 1.01 (0.90–1.05) | × 0.92 (0.81–1.00) |
| highway, MEDIUM | 197 → 156 | × 1.02 (0.94–1.10) | × 0.94 (0.86–1.13) |

**Say it straight:** the draws are a third fewer; the TIME here is a wash. Painting pixels in software is nearly all of a frame on this machine, so it cannot show what fewer draws are worth on a phone's driver. Whether it is felt needs a real phone: `?onedraw=ab`. (Measured with the first version, a table a model.) (The third row stands in the avenue just south of the bow-tie; the square itself is `ci/timessq2`'s.)
**The picture:** the same frozen frame both ways: 0–4 pixels of 230,400 differ (where two parts meet), day + night, LOW / MEDIUM / HIGH (`scripts/smooth/onedraw.js`).
**Costs:** the merged triangles once a model (~0.3 MB for her car; cars of one build share), one table, ~30 KB for 256 parts. On foot ~3 % more triangles are sent (parts behind her that were left out one by one).

Left, by size, Midwood LOW: the town's own blocks (~25, merged already, culled by block) · the protest at City Hall (~14, instanced by limb) · the crowd's templates (5 a kind in sight) · the Q (11) · SafeStickers 4 · the station boards 4 (subway's file).

## 4. Nothing left behind
Midwood → Manhattan → a room → home, five times (`scripts/smooth/leak.js 5`, LOW, every feature on):
| time home | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| shapes on the card | 408 | 398 | 399 | 401 | 408 |
| textures | 45 | 45 | 46 | 47 | 48 |
| textures + vertices, MB | 18.2 + 20.6 | 18.6 + 20.4 | 18.7 + 19.6 | 18.7 + 19.7 | 18.8 + 20.9 |
| shader programs | 95 | 95 | 95 | 95 | 95 |
| objects in the world | 1754 | 1733 | 1733 | 1734 | 1737 |
| listeners on window / document | 88 | 88 | 88 | 88 | 88 |

Level: nothing of the game's needed fixing (what moves is which trains, coins and people are in view). The one leak it found was this branch's own (a table per person left in a room), fixed. (Measured with `oneDraw` on.)

## Tests
`smooth` (sheets, letters, the one draw against the parts, no plain texture ≥ 1024² in the scene) · `smoothleak` (the walk five times) · `homedress` (the room's sheet).

Close set + core, platform, gfx, perf, nolag, foot…: 74 files, 72 passed at once; `perf` (a friend joining the party: "free roam: GO") and `airport-terminal` ("the family clear of the duty-free cart") also fail on plain main. `perf` on HIGH with `oneDraw` on, WebGL draws before | after: cruise 263 | 198, highway 343 | 274, town 211 | 140, on foot 411 | 371, a room 83 | 72.

The final version (one shared table, `oneDraw` off): 61 files, all passed.

## Not checked
A real phone, a real graphics chip, Safari. The ASTC path was read back from the graphics code this browser has, not from an iPhone's chip.
