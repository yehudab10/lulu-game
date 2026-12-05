# ci/icons — a real game's icon set + the core interface redrawn with it

## Left
1. HUD: hearts / coins / score / on-foot chip / 📱 button / wanted / fuel / objective line / ✋ prompt / hints → drawn icons
2. Phone: home-screen app tiles, header, list rows
3. Title, pause, settings rows, What's-new card, toasts / chips
4. Polish: counting numbers, press squash, heart break, safe areas; pictures in 3d/docs/qa/icons-*-2026-12-05.png

## Plan (≤ 15 lines)
- `3d/js/core/icons.js`: ~100 inline SVG icons (24-grid, ink outline, flat colours, one highlight), `icon()` / `iconEl()` /
  `iconUrl()` / `iconize()` (emoji → icon in HTML strings, emoji kept as hidden text so text checks still pass).
- Style page `3d/docs/ui-style.md` (landed first, for the casino / hotel / shops / lottery agents).
- Wire `iconize` into the central builders (hud.js prompt / toasts / banners / slots, the phone's ui) rather than
  editing 100 feature files; features' own cards adopt the set themselves.
- Hearts / coins / score pills redrawn in hud.js (count + bump + break), the 📱 button and pause button get drawn icons.

## Decisions (the owner can't be asked before Saturday night)
- Inline SVG strings (no `<use>` sprite): the most robust on iOS / PS5 browsers; cached per name, DOM only touched on change.
