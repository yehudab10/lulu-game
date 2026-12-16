# ci/lookpass3 — hand-off (look pass 3: the INSIDES, 2026-12-16)

A harsh look at the places she walks into: a stranger's house (knocked in + sneaked in, Midwood + Lakewood), Ima's house,
Midwood's pizza place + bakery, a walk-in shop (Avenue M Market), Brooklyn Kollege, the pet store, Lakewood City Hall, the
bank, the shul (respectfully — camera only), the Lakewood pizza place, the TKA lobby + a hotel room. Upright 390×844 and
sideways 844×390 (+ 667×375 for the chip), scale 1. STEP 1 was a ranked list of 12 with sheets; the coordinator OK'd all
12 in three groups, each its own branch cut from main (c contains b — merged in so they land in order). (b) + (c) landed on main at 92594835; (a) the coordinator lands after its own local run (the CI full-suite run 49833836905 came back mostly cancelled jobs — unusable).

## The tour

`scripts/tests3d/lookpass3tour.js` (on `ci/lookpass3-shots`) — not a check: walks into every place above and shoots it
as she arrives, after a few steps, and looking back at the door, in both shapes.
`LOOKPASS3_TAG=before|after LOOKPASS3_PART=midwood,lakewood,hotel LOOKPASS3_ONLY=<regex> LOOKPASS3_SIDE=667x375`
→ `3d/docs/qa/lookpass3-raw/` (not committed: ~30 MB a run). Skipped without a tag. The page needs `ctx.airport.debug.enable(true)` (the hotel) and
`ctx.petstore.on_(true)` (the pet store): `&enable=all` turns neither on.

## What was done

| # | What | Where | Branch | Test | Sheet |
|---|---|---|---|---|---|
| 12 | A room bubble is always whole on screen (a hard rule after the aim search / easing; the long line at the Lakewood pizza gumball) | interiors/fx.js `EDGE_Y/EDGE_X`; sweepplaces measures along the camera's up | ci/lookpass3-bubbles | `lookpass3bubble` | lookpass3-12-* |
| 1 | A room PERSON's line shows only while they're in her picture (> 16 m or head off screen → not drawn; no replacement) | interiors/fx.js `SPEAKER` | ci/lookpass3-bubbles | `lookpass3bubble` part 3 | lookpass3-a1-* |
| 4 | The room chip docks top-right under the 📱 in every shape (also after a turn); room bubbles keep off toasts | interiors/engine.js, fx.js `hudCorners` | ci/lookpass3-bubbles | `lookpass3chip` | lookpass3-a4-* |
| 2 | A house's first frame looks into the room (Ima's cut-away front `cam.open z1`) | homes/house.js, realestate/house.js | ci/lookpass3-roomcam | `lookpass3roomcam` | lookpass3-b27-* |
| 3 | People covering > 9 % of the picture nearer than her go for the frame; furniture filling > 5 % nearer than her fades, anything within 1.2 m of the lens fades on one ray, rays look past a piece already faded; a piece with `userData.fadeNear` fades whenever a ray meets it nearer than her; the keep-at-her rule spares only things at her height; shop tables + stools + backs one cluster per table; a house's front-wall furniture fades while the lens is out past the cut-away front (`FRONT` in homes/house.js) | interiors/engine.js `PEOPLE_FADE.cover/tall`, `NEARFADE.big`; shops/rooms-set.js | ci/lookpass3-roomcam | `lookpass3roomcam` | lookpass3-b3-* |
| 6 | Stopped facing a wall within 1 m: a calm ease to the open side (picked once, held, never at a door, never while she looks round) | interiors/engine.js `WALLEASE` (`?wallease=0`) | ci/lookpass3-roomcam | `lookpass3roomcam` | lookpass3-b6-wall-strip-* |
| 7 | The shul's partitions (+ the boards on them) their own fadeable meshes; the memorial's lights go with their board | shul/room.js | ci/lookpass3-roomcam | `lookpass3roomcam` | lookpass3-b27-* |
| 5 | A house's windows show the street by the hour (one instanced pane, `streetView` in interiors/dress.js: houses, tree, parked car, kerb, pavement) | homes/house.js | ci/lookpass3-dressing | `lookpass3dressing` | lookpass3-c* |
| 8 | Pizza + bakery: cornice, a high shelf in 3 runs (`fadeNear`), a framed street window (streetView) | shops/rooms-set.js | ci/lookpass3-dressing | `lookpass3dressing` | lookpass3-c* |
| 9 | The bakery its own room: bread rack, bistro sets, a coffee urn (a coin a cup) for the soda fridge. Draw calls 148 → 95–138 | shops/rooms.js + rooms-set.js | ci/lookpass3-dressing | `lookpass3dressing` | lookpass3-c* |
| 10 | The walk-in shop: modelled wares by kind on its table, a framed window, a sign that fits. Draw calls 41 → 43 | storefronts/room.js + room-set.js | ci/lookpass3-dressing | `lookpass3dressing` | lookpass3-c* |
| 11 | City Hall's open front door looks out on the street | cityhall/rooms.js | ci/lookpass3-dressing | `lookpass3dressing` | lookpass3-c* |
| — | ONE What's New note `lookpass3-insides` | whatsnew/notes.js | ci/lookpass3-dressing | — | — |

## Left / known

- OPEN (spotted by lookpass4, not checked by lookpass3): a light-blue strip across the top of the clothes shop at
  667×375. Not known whether it's real — lookpass3's tour never shot the clothes shop at that size; start by shooting it.
- OPEN: upright, the first frame in the realtor, the Kollege, the pet store and the phone store shows the back of her
  head (the camera starts close behind her, not looking into the room the way a house's first frame now does — item 2).
- Dina's room door at Ima's is a flat pink slab — left alone on purpose (Dina's things get nothing new).
- The City Hall "chair through Lulu" in the first sheets was the near-lens fade mid-ease in a tour shot, not a collider
  bug; nothing changed for it.
- The pet store, the Kollege and the bank weren't redressed (only the camera items reach them).

- Sideways, standing right under the pizza high shelf, its tins stay in the picture above her head (level with her, not
  at the lens) — told the coordinator; left unless asked.
- `roomuse` "walk off, no snap" can fail under load on any branch: the per-frame camera path is identical on main
  (a 0.72 m step there too) — it's which frames the fast clock samples. A pre-existing flake, not lookpass3.
- `camfix` can time out at the airport landside on a busy machine; passes alone.
- `D.finish()` (interiors/dress.js) returns a COUNT, not the meshes — flag meshes after it by name (`Dress_<cluster>`).

## Scratch tests (never committed)

`zzhouse` (the house arrival camera: distance / rise / nearDebug), `zzshul` (the shul's memorial-board lookback), `zzwall`
(the wall ease + a diner at the lens, logged), `zzgumball` (the long line from every ✋ spot). Rebuild from these lines if needed.
