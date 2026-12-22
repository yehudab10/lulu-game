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
- Also packed: the interchanges', the rest areas', the airport's and the highway billboards' sheets (1024 × 1024: 5.3 → 1.3 MB each).

## 2. Every texture over 4 MB (MEDIUM, every feature on, after step 1)
| place | all textures | over 4 MB |
|---|---|---|
| highway | 23.9 MB | A, B |
| Midwood | 38.6 | A, B, the town's sheet (packed, 5.3) |
| Times Square-ish | 25.6 | A, B |
| Coney Island | 36.2 | A, B, the town's sheet (packed, 5.3) |
| a room (the bar) | 28.1 | A, B, and the room lamp's own shadow map (4.0) |

A = the sky's reflection on car paint, 2 × 6.0 MB (`core/gfx.js › rebuildEnv`; the second is three's scratch copy, kept between refreshes). B = the sun's shadow map, 4.0 MB. Both are drawn by the graphics card, so they can't be packed; smaller = visibly worse. LOW has neither. Before step 1 the billboards' sheet (5.3, `highwaylook/props.js`) stood in every one of these places.
