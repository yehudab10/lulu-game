# ci/facades — what landed, what's left

The coordinator's brief, 2026-12-05: the towns' houses + shops were flat single-colour slabs; make them read as real
buildings at (almost) zero extra triangles / draw calls.

## Landed (all on main)
- **Landing 1 (7760a28):** `features/town/facade.js` + kit.js hooks. The town's merged looks get surface detail in
  the shaders, from one generated 256 px RGBA texture:
  - walls: clapboard + corner boards, brick + mortar, stucco, limestone, a foundation band, eave / ground shadow;
  - roofs: shingles + a dark fascia;
  - windows: frame, mullion cross, curtains / a blind, the sky in the glass (dark houses' windows too, packed class 10);
  - shop windows: goods on two shelves + a sticker;
  - town door leaves: raised panels.

  life/windows.js's dusk panes cut the frame out. LOW: no attributes baked, uniform off. `?facade=0` = the old look.
- **Landing 2 (02876dc):**
  - Lulu's own house: `facadeModel` from `world/home.js`, plus the swinging front door's leaf via `facadeDoorLeaf` from
    `town/doors.js`; decor's cloned door paint is re-patched in `decor/index.js`.
  - Brick is calmer within ~7 m of the camera.
  - The Lakewood stucco shops (class 12) get a cornice band.
  - Rest areas + the town interchanges (`exits/build.js`, `town/exitbuild.js` — `Merger.facade` + `fkey`) and
    Gas 'n' Go (`world/places.js` → `facadeModel`).
- **Landing 3:** the highway's roadside houses through `merge.js`.
  - `ChunkMerger.add(…, { fkey })` bakes the attributes.
  - The shared solid / window looks are patched once.
  - A look that mixes faced and plain pieces gets default attributes, so `mergeGeometries` never drops it.
  - highwaylook's snow caps + wind sway chain after it: pictures at noon / night / snow.
  - Lulu's open garage: a painted inside on the plane behind the roll-up door (`garageInsideMaterial`), 0 triangles.

## Pictures
`3d/docs/qa/facades-{before,after}-*-2026-12-05.png`, generated with `FACADE_SHOTS=before|after` on the `facades` test:
- `FACADE_TIER=low` for the LOW ones;
- `FACADE_ONLY=hwy` for the highway / Gas 'n' Go ones only.

## Nightlife's night budget (main full suite #4 red: Midwood 123k / 124k > 120k)
Measured 2026-12-05 14:40 locally on main + this branch, the nightlife test with and without `?facade=0`:
- LOW: 107.6k on vs 108.1k off;
- MEDIUM: 108.6k on vs 113.1k off (noise from moving people).

The facades add no triangles (attributes + shaders only; LOW bakes none), so the 123k on CI comes from something
else in that run (the campus, people, cars in view) — not reproducible here; the cap was not touched.

## Left (ideas, not promised)
- House numbers: they would need sign-atlas quads, and the towns' atlas scale is test-checked.
- The dealers' showrooms are glass boxes: left as they are.
- Not ours: the grass verge's blotches are `world.js`'s ground / highwaylook's `ground.js`.
