# ci/icons — a real game's icon set + the core interface redrawn with it

## Left
1. Landing 2 (HUD + phone + title / pause / settings / What's new + dialogue portraits) is on ci/icons: CI is the
   coordinator's 5 groups of the tests that read HUD / phone / menu text; locally green: core, platform, ux, hudfit,
   calm, phone, whatsnew, seasons, moves, icons (+ dealers, partners, impound, family, qol, qatouch, friends, foot).
2. Emoji with no drawing yet (features' own text): 🧦 🦆 🪟 💇 🏊 🚜 🪧 💅 … (`MISSES` in core/icons.js lists what's
   on screen; add a drawing + an EMOJI line).
3. Not mine, seen: the title's Chanukah chip (seasons) is pale-yellow text on a light chip — low contrast.

## Plan (≤ 15 lines)
- `3d/js/core/icons.js`: ~100 inline SVG icons (24-grid, ink outline, flat colours, one highlight), `icon()` / `iconEl()` /
  `iconUrl()` / `iconize()` (emoji → icon in HTML strings, emoji kept as hidden text so text checks still pass).
- Style page `3d/docs/ui-style.md` (landed first, for the casino / hotel / shops / lottery agents).
- Wire `iconize` into the central builders (hud.js prompt / toasts / banners / slots, the phone's ui) rather than
  editing 100 feature files; features' own cards adopt the set themselves.
- Hearts / coins / score pills redrawn in hud.js (count + bump + break), the 📱 button and pause button get drawn icons.

## Decisions (the owner can't be asked before Saturday night)
- Inline SVG strings (no `<use>` sprite): the most robust on iOS / PS5 browsers; cached per name, DOM only touched on change.
- One watcher per root (`watchIcons`): #hud, #touch, and #screenCard only while it's one of ours (lphone, title-card,
  pause-card, settings-card, controls-card, wn-card). Features' own cards (casino, hotel, shops, dealers, law scenes…) are
  left alone: they adopt the set themselves. Never inside a character's line (`.jtext`, `.lp-bub`, bubbles, data-voice).
- Characters' text cards (`.jtext`) and the phone's chat bubbles keep their emoji (golden rule 10's voice).
- Every `<span class="coin">` in the game becomes the drawn coin through one CSS rule (hud.js).
- Coins count (0.42 s) + bump only when the HUD is up and the change is ≤ 5,000; otherwise the number just shows.
