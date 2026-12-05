# ci/artpass — the new-player art pass (coordinator brief 2026-12-05)

Played as a brand-new player (fresh save, MEDIUM, touch layout, phone 390×844 upright + 844×390 sideways, deviceScaleFactor
2): title → ▶ PLAY → home on foot → the car → the street + the first-drive tutorial → the highway → the Lakewood exit → town
→ out on foot → the makolet (buy) → a door knock (a line) → the phone → a rest area → home → inside → pause → ⚙️. Pictures:
`3d/docs/qa/artpass-before-<nn>-<what>-<up|side>-2026-12-05.png` (tour script `scripts/tests3d/artpasstour.js`,
`ARTPASS_TAG=before ARTPASS_VIEW=up|side|pad`; rooms `scripts/tests3d/artpassrooms.js`).

The good news first: the title, the pause menu, ⚙️ Settings, the shop card, the dialogue box and the phone read as a finished
game. What a harsh reviewer hits is the FIRST TWO MINUTES: words stacked over the picture.

## The 12 worst, ranked by how fast a reviewer notices

1. **The first-drive tutorial is a paragraph card in the middle of the road** (up to 4 lines: "Hold GAS to go, BRAKE to slow —
   hold the brake when stopped to reverse."), a GAMEPAD picture for STEER on a touch phone, mid-screen over the road for the
   whole first drive. `features/meta/tutorial.js` (STEPS a/b + render). FIX: a coach card — the control DRAWN and animated (a
   thumb dragging the stick / pressing GAS / tapping NITRO; on a pad the stick / trigger glyph wiggling), ONE word, the pips,
   a small ✕; the sentence kept only as hidden text. Smaller, above the controls, not over the road. Pictures 09–15.
2. **The very first screen: a text strip across Lulu** — "Drag the WALK pad to your car 🚗 · then tap ✋ to hop in" sits on her
   body (upright) and under Ima's bubble + the GO INSIDE pill (sideways); it stays up while she's AT the car and even while
   she climbs in. `features/world/depart.js` › `hint()` → `G.hint` → `hud.js` › `padHint`. FIX: on touch, show it (a drawn
   thumb sliding up on the WALK pad, no words; the ✋ button pulses once she's in reach) and drop it the moment she moves /
   reaches the car / gets in. Pictures 02–08 (both sides).
3. **The objective line is a sentence, often two objectives glued**: "Ima's list 0/3 💼 Earn some gelt with a side job ·
   🥖 HELP WANTED · 53 m", "Milk from the makolet in town (Zissy's / Yanky's)"; its 🥖 shows a pizza-slice icon.
   `features/day/index.js` › `chipTick` / `target()`. FIX: icon + count + ONE short noun + distance ("📝 0/3 · 💼 Side job ·
   53 m", "🥛 Milk · Lakewood"); the long text stays in the phone's list. Every picture.
4. **Stacked labels on foot: "ON FOOT" chip + "LULU ON FOOT / borrow a car to get back on the road" banner** — her own
   parked car is right beside her; the chip says what the picture shows, in every town shot. `features/foot/index.js` ›
   `hud()` (chip) + the intro banner (~line 1130). FIX: the chip only when it carries something (trip %, coins, bounds); the
   banner only after a wreck. Pictures 16–23, 33.
5. **Prompts are sentences + two pictures**: "✋ 🚗 GET IN — let's go!", "🥸 DUCK IN — change your look", "🔒 CLOSED — back
   soon"; on touch the pill floats over the scene beside a HAND button that already says DRIVE. `hud.js` › `prompt()`. FIX
   (shared, every prompt): the words after " — " go to hidden text; one icon. Pictures 03, 07.
6. **(a) Speech bubbles in rooms land on signs, menu boards and other heads** — `interiors/fx.js` › `Bubbles` places each
   sprite above its own speaker only (no bubble↔bubble or bubble↔other-person check). FIX: a screen-space pass in
   `Bubbles.update`: a later bubble that overlaps an earlier one or another person's head slides up / sideways. (rooms
   pictures `artpass-before-r*`)
7. **Lulu's own driving lines are a pink-bordered text box docked top-left** ("Volunteer cars. We must be getting close to
   Lakewood.") under the objective line — reads as a system message, not her talking. `features/banter/bubbles.js` (`.dock`).
   FIX: her drawn face (`phone/faces.js` › `face("Lulu")`) on the left of a docked line, a speech tail toward it. Pictures 12, 15.
8. **(c) Talk shots that don't show the talker** — the door knock framed through a tree (the tree fills ⅓ of the screen, Lulu
   behind it); the hotel desk upright misses Doris. `core/talkcam.js` scoring misses tree crowns / the desk. REPORT (talkcam
   is another agent's). Picture 22.
9. **Getting in the car: the camera crops into Lulu + the door** (her head cut, the car fills the screen), and the first
   in-car frame sits inside her hair with a hedge filling the view. `features/cardoors` / the pull-out camera. REPORT
   (cardoors / camera owners). Pictures 08–09.
10. **Inside Ima's house Lulu is a huge see-through ghost in the foreground** (the room lens right behind her). REPORT
    (decor rooms / room camera are other agents'). Picture 35.
11. **Two coin numbers disagree**: the HUD pill says 68 while the shop card's wallet chip says 43 (run coins vs the bank).
    `features/shops/card.js` wallet chip vs `hud.js` coins. FIX: the card shows the same number as the HUD. Picture 18.
12. **Toasts wrap badly** ("Chaverim pulling up behind / you…" right-aligned, a car icon floating left of 2 lines). `hud.js`
    toast CSS. FIX: one line, ellipsis-free short copy, icon centred on the block. Picture 11.

Also seen (smaller): the shop card's meta line is word soup ("○○○○○ 5 more → the 6th free · ★ Today: Pepper Spray −30% · open
all day"); the dialogue box has an empty half under a 2-line line; "⌂ Title screen" uses a text glyph; the first PLAY with a
fresh save was a stripped run without `&enable=all` (test-only, not a bug).

## Fix log

(landings below)

## Left (ranked)

(filled at the end)
