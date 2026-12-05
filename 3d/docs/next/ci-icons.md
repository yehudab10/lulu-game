# ci/icons — a real game's icon set + the core interface redrawn with it

## Left
1. Landing 4 (the title in its best light: golden hour drawn over the real clock, eased to it on PLAY; the composed shot —
   porch, car in the driveway, Lulu + Dina — on every shape; the home street no longer hidden on a fresh title; the HUD
   steps back under pause) — pictures `3d/docs/qa/icons-after3-*-2026-12-05.png`.
2. Next: the tablet / TV overlap pass beyond the HUD corners (cards, prompts), the remaining emoji (🏊 💅 😤 🤫 🌀 …).

## Plan (≤ 15 lines)
- `3d/js/core/icons.js`: ~100 inline SVG icons (24-grid, ink outline, flat colours, one highlight), `icon()` / `iconEl()` /
  `iconUrl()` / `iconize()` (emoji → icon in HTML strings, emoji kept as hidden text so text checks still pass).
- Style page `3d/docs/ui-style.md` (landed first, for the casino / hotel / shops / lottery agents).
- Wire `iconize` into the central builders (hud.js prompt / toasts / banners / slots, the phone's ui) rather than
  editing 100 feature files; features' own cards adopt the set themselves.
- Hearts / coins / score pills redrawn in hud.js (count + bump + break), the 📱 button and pause button get drawn icons.

## Decisions (the owner can't be asked before Saturday night)
- The title's light is a DRAWN override (`ctx.atmos.titleLook`, world/index.js → 0.42, golden hour; `?titlelook=0` = the
  real hour): atmos draws it and puts the real clock back at the end of every tick, so saves / Shabbos / seasons / the
  run never see it; leaving the title it eases the short way to the real time over 1.5 s. A pinned clock (tests) wins.
- The title camera measures the porch, the car and Lulu on screen and fits them into the space the title's pieces leave
  (world/home.js `fitOf` / `freeRect`, eased; `?titlefit=0` = the plain shot). In a town the shot is from across the
  street at three-quarters from the car's side.
- Inline SVG strings (no `<use>` sprite): the most robust on iOS / PS5 browsers; cached per name, DOM only touched on change.
- One watcher per root (`watchIcons`): #hud, #touch, and #screenCard only while it's one of ours (lphone, title-card,
  pause-card, settings-card, controls-card, wn-card). Features' own cards (casino, hotel, shops, dealers, law scenes…) are
  left alone: they adopt the set themselves. Never inside a character's line (`.jtext`, `.lp-bub`, bubbles, data-voice).
- Characters' text cards (`.jtext`) and the phone's chat bubbles keep their emoji (golden rule 10's voice).
- Every `<span class="coin">` in the game becomes the drawn coin through one CSS rule (hud.js).
- Coins count (0.42 s) + bump only when the HUD is up and the change is ≤ 5,000; otherwise the number just shows.
