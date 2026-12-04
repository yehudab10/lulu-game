# ci/roll2 — a roll worth pressing

## Plan (≤ 15 lines)
1. `features/roll/` (new, owns nothing else): `data.js` = ONE table `USES` (id, label, priority, when, what it does) +
   `TUNE`; `index.js` = the reader that, every frame on foot, asks the table which use is TRUE right now and lights the
   roll button with its one word (touch: the 🤸 button's label + a glow; pad / keys: a small chip beside the ✋ prompt
   "□ DODGE"). Nothing in reach → a plain ROLL, no chip.
2. Batch 1 — 🚗 DODGE a car (a car about to clip her: a roll in the last moment = a near miss, no heart, "🚗 NEAR MISS!" in
   the style callout; the roll's i-frames + a short shield until that car is past) · 🙅‍♀️ DODGE a cop's grab (lunge's
   tell already exists — just the label) · 🛬 TUMBLE (a hard landing coming: the roll pressed in the air / on touchdown
   cancels the stagger and keeps her speed) · ⚡ the CHAIN (a roll → her run is 15 % faster for 1 s, through foot's FAST
   list so it can never pass the 1.25× cap with ☕; the test proves roll-spam is slower than running over 100 m).
3. Batch 2 — 🌳 HIDE (rolled into cover — a tree, a hedge, a parked car, a wall — with the chasing cop ≥ 7 m back and the
   cover between them: he loses her, searches her last-seen spot, gives up in ~2.5 s unless she breaks cover) · 🕳️ DUCK /
   SLIP shortcuts (town data `ducks: [...]`, a low gap in a fence / under a barrier arm, both ways; only a roll gets through).
4. Test `scripts/tests3d/roll2.js` (each use changes the outcome; the label only when true; no speed exploit).

## Left
- (filled as I go)
