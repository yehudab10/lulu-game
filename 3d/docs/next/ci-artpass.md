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

**Landing 1** (shared pieces first):
- `core/coach.js` (new): `coachPic(kind)` — a drawn, animated control (a thumb on the stick / a pedal / a button; a pad /
  keys see the key chip instead) for cards; `coachOn(id, kind)` / `coachOff()` — a ghost thumb drawn OVER the real
  on-screen stick / button doing the move (no box: the touch layout is full). Used by:
  - the first home start on touch (`world/depart.js`): the "Drag the WALK pad…" strip is gone — a thumb pushes the WALK pad
    until she's walked a moment, then taps ✋ at her car, gone once she's in; foot's own tips wait meanwhile (`G.coaching`);
    pulling out at 0 mph: a thumb on GAS (was "Hold GAS to pull out 🚗");
  - the first-drive tutorial (`meta/tutorial.js`): the card = the drawn move + ONE word + pips + a round ✕ (≤ 96 px tall);
    the old sentences are hidden text;
  - the phone's first-time hint (`phone/index.js`): on touch a thumb taps the 📱 button (was a mid-screen card);
  - on foot, "⤴ tap JUMP · hold it = higher" → a thumb on JUMP.
- `hud.js` › `promptWords()`: every ✋ prompt's plain-words tail after " — " is hidden text ("GET IN — let's go!" → GET IN);
  a tail with a price / a lock / a name stays.
- `day/index.js`: the objective line = 📝 count + icon + a short noun + distance ("0/3 💼 Side job · 53 m"); items carry
  `short`, the rest is shortened by rule; the full words stay as hidden text.
- `foot/index.js`: no bare "ON FOOT" chip (only with trip % / coins / sore feet); the "LULU ON FOOT · borrow a car" banner
  only when she has no car to get back into.
- `interiors/fx.js` › `Bubbles.layout`: room bubbles slide (up, then sideways ≤ ~a bubble) off signs / menu boards / posters
  / screens (every `canvasPlane` is tagged `userData.keepClear`), other people's heads and older bubbles.
- `banter/bubbles.js`: her docked line on a phone carries her drawn face.
- `shops/card.js`: the card's coin chip follows the wallet live (it showed 43 while the HUD said 68).
- toasts: a wider column upright, two-line toasts left-aligned beside the picture.
Test `artpass` (ARTPASS_SHOTS=1 → `artpass-after-t*`).

**Landing 2** (04551d7):
- `core/icons.js` swapText: an emoji the set can't draw, sitting among words, is hidden (kept as hidden text); `core/showit.js`
  › `fill()` runs it on every speech bubble (`force`), so bubbles + toasts show drawn icons or nothing ("🛍 ♥ Round pink rug").
  Room (canvas) bubbles drop emoji unless the line is only emoji.
- `hud.js` › `distChips()`: the objective line's trailing distance (whoever wrote it) becomes a small chip; one line.
- `interiors/fx.js` › `Bubbles.layout` reworked to the coordinator's rules: a bubble stays BY its speaker (≤ 0.5 m sideways,
  ≤ 1 bubble up, a little down), never on the HUD (pills, ❚❚, 📱, the objective line, the prompt, touch buttons — weight 30),
  keeps off older bubbles + other faces; a sign loses. One bubble per speaker (the old one fades ≤ 0.15 s).
  Test: pizza shop + precinct, upright + sideways: bubble ∩ HUD = 0, tail ≤ 0.6 m from the speaker's head, 1 per speaker.

## Left (ranked)

Also landed after the resume: f3ffbf5 (hidden text inside its box), 16e2ac1 (shop description chips), f4cd544 (dialogue box:
no empty band), f60c2ff (phone cards don't repeat the sender), 30b4bf7 (a drawn face for any named speaker; driving on
touch the dialogue box sits above the stick + pedals, covered buttons fade), b2a08d2 (a room's name plaque docks off its
own signs — `hud.js` › `roomSignClear` / `dockSign`), 4ca0cca (indoors the objective is a left-column pill off the signs;
plaque then toast; a banner's joke line drops when it won't fit; her docked line narrower with a tail), 21d1821 (room bubbles
keep off their own speaker, the tail repainted toward him, wider long lines upright; no Get-out pill on touch).
Note: the precinct's room camera now shows nobody from the door — `artpass` skips that room's bubble check.

Landed after landing 2: c739aff (thumb sideways, door-ahead hint, highway road-sign chip, objective ≥ 11 px, pad hint ends
at the car), 2408ba1 (docked line off title banners, toasts left-aligned), 65d85b8 (phone: office senders' own pictures),
f3ffbf5 (hidden text kept inside its box — cardui / sweepphone3), 16e2ac1 (shop card description as chips), f4cd544
(dialogue box: no empty band).

1. **First in-car frame upright** sits right behind her head, the dashboard menorah filling the lower half — camfix.
2. **Door-knock talk framed through a tree crown** — camfix (its item 3).
3. **Shop counters: the keeper is hidden behind the card and the shop's wall sign is cropped at the top** — the counter
   camera (camfix / shops).
4. Lulu's docked line on a phone is still a wide two-line box; a shorter max-width + a real tail toward the car would read
   more like speech (`banter/bubbles.js` .dock).
7. The blue translucent disk on the highway — worldlook3.
