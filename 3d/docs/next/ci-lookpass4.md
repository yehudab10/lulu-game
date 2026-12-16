# ci/lookpass4 — hand-off (look pass 4: the SCREENS + three rooms, 2026-12-16)

A harsh look at what nobody had judged yet: the title + a new player's first minute, ⚙️ More / settings, pause, the
garage / car picker, clothes, the scrapbook / quests, the shop + buy screens (shops, dealers, Kumquat, the pet store),
the Kollege, the bank and the pet store. Upright 390×844, sideways 844×390 and the small 667×375, scale 1. STEP 1 was a
ranked list of 12 with BEFORE sheets (`3d/docs/qa/lookpass4-NN-*-BEFORE-2026-12-16.jpg`, branch `ci/lookpass4-shots`);
the coordinator OK'd them as groups, each its own branch cut from main (B and E contain A: B uses A's picture drawer, E
was shot on top of A's card). Two review rounds; every group was accepted. Land order: F (landed), C, D, A, B, E.

## The tour

`scripts/tests3d/lookpass4tour.js` (on `ci/lookpass4-shots`) — not a check: shoots the title, every title item, the
first minute of a brand-new player, pause, and in the world the garage at home, the lot, the makolet, Bling Bay, the
clothes shops, the realtor, Kumquat, the pet store, the Kollege, the bank and the two dealers.
`LOOKPASS4_TAG=before|after LOOKPASS4_PART=title,menus,play,world LOOKPASS4_ONLY=<regex> LOOKPASS4_NEW=1 (no save)
LOOKPASS4_DIR=<out>` → `3d/docs/qa/lookpass4-raw/` (not committed). Skipped without a tag. The car-care row isn't
reached (its fronts want the car parked at the kerb).

## What was done

| # | What | Where | Branch | Test | Sheet |
|---|---|---|---|---|---|
| 11 | The first-time tap coach never hides a button's word: on a button with a word under its picture (✋ DRIVE) the thumb reaches down from above onto the picture | core/coach.js | ci/lookpass4-drive | artpass (the word ≤ 5 % covered) | lookpass4-11-drive-label-* |
| 1 | THE BUY CARD SHOWS THE THING: the focused item big beside its line (the hero), tiles' pictures bigger, names ≥ 11 px; Refael's cars (+ the garage at home) drawn from her car model in each paint ONCE and cached (`core/thumbs.js` — one draw a frame while a card opens, never per frame; the game's camera-tied shader patches are swapped for plain copies in the shot); every clothing piece drawn in its colour (`clothes/art.js`, by slot + shape) | shops/card.js, core/thumbs.js, shops/carpic.js, clothes/art.js | ci/lookpass4-cards | lookpass4cards | lookpass4-01-*-BEFORE-AFTER-* |
| 2 | Mazelati + Tushla show the car: on a stand (Mazelati keeps its black-and-gold: a pool of warm light on a glossy dark floor), sideways the car + price left / the numbers right, the buttons pinned to the card's foot (one row sideways) and the text scrolling above them with a soft fade; Tushla's stand wears the paint / wheels / interior being picked (a new picture per look, drawn once) | dealers/lux.js, dealers/config.js | ci/lookpass4-dealers | lookpass4dealers | lookpass4-02-* |
| 3 5 7 8 9 10 | The menus as one game UI (round 2: the scrapbook shows ≥ 2 full badge rows sideways, the quest board all 3 sideways, Where to shop's PLAY + Done side by side, a drawn ‹ chevron): 🛍️ Where to shop a calm list (drawn picture tiles, one line, details on the focused row, a "Marked" pill); the scrapbook's ‹ Back a footer bar on the card + a scrolling tab strip (no cut names); the quest board a cream card with the three quests as cards even while locked (same numbers + rewards); one "‹ Back"; sentence-case titles; settings two columns on a small phone sideways, values never cut; pause: a dimmed world, a real title, ≥ 44 px buttons with drawn icon tiles | shops/guide.js, meta/style.js, meta/screens.js, hustle/log.js, core/menulook.js | ci/lookpass4-menus | lookpass4menus | lookpass4-03/05/07/09/10-*-BEFORE-AFTER-* |
| 6 | Controls: tabs Touch · Controller · Keyboard (opens on the device in hand); Touch = a drawing of both touch layouts; the others = rows grouped Driving · On foot · Anywhere, a drawn button + a short name (a feature's long note stays as hidden text — `setControlRow` callers unchanged); the drawing is plotted from the real touch layout per shape (`TOUCH_AT`). Also: driving sideways on touch, the prompt docks in the gap between the stick and the NITRO/HONK/CAM/BRAKE column (it overlapped the Parking Challenge banner at 667×375 — a red hudfit case on main) | core/screens.js, core/hud.js | ci/lookpass4-controls | lookpass4controls, hudfit (small-land), ux | lookpass4-06-*, lookpass4-hudfit-parking-667x375-* |
| 4 | The clothes racks' card frames HER at the rack (the room's own `focusAt` + a closer framing by the phone's shape — `BROWSE_CAM` — on THIS room instance while the card is up, put back on Done), not a doll's-house view: upright she went 4 % → 14 % of the screen, whole and mid-picture in every shape; the clerk's patter waits while a card is up. It also ends item I: at 667×375 the old pulled-out camera showed the sky-blue backdrop over the room (real, not a resize leftover) | clothes/shop.js | ci/lookpass4-rackcam | lookpass4rackcam (+ no sky band in the top third) | lookpass4-04-rack-camera-*, lookpass4-04-sky-strip-667x375-* |
| — | ONE What's New note `lookpass4-see-it` | whatsnew/notes.js | ci/lookpass4-handoff | — | — |

## Left / known

- 12 (the Kollege + the bank "bare walls"): on a closer look both are already dressed (ci/roomdress, ci/polish4); what read
  as bare was the room camera's arrival frame — passed to the coordinator with the other room-camera note.
- Upright, the first frame inside the realtor / Kollege / pet store / Kumquat is mostly the back of her head (item H) —
  moved to lookpass5 (its door-entry fix, interiors/engine.js).
- G (the rooms group) was dropped with the coordinator.
- The clerk's hello bubble on walking into the clothes shop (~3 s) can still show if a rack card opens at once — it's
  interiors/fx.js; left alone.
- The car-care row's cards weren't shot (they need the car at the kerb).
- At 667×375 the rack card takes ~¾ of the screen: at the rack she shows head + shoulders above it (the window outfit: all of her).
- The pets' small tile drawings stay small (their own svg); the big picture is the pet's portrait.
- `sweephealth` fails on main too (not ours). F (DRIVE) needed the coach only; `core` once failed "the crash rumbles the controller" and passed alone, on the branch and on main — a flake.
- `core/thumbs.js` is reusable: `thumbUrl(key, build, opts, onReady)` for any buy card that has a model.
