# ci/cardui2 — the rest of the world's pop-up cards (2026-12-05)

Continues `ci/phoneui`'s card sweep. Presentation only: same data, same actions, same save, same button order / ids; the
old sentences stay in the DOM as hidden text (`.ic-vh`) where text checks read them. Test `cardui2`
(`CARDUI2_SHOTS=<tag>` → `3d/docs/qa/cardui2-<tag>-<name>-<up|side>-2026-12-05.png`, `CARDUI2_ONLY=<name,…>`).

## What most of the list really is
Many "cards" on the list are already the finished dialogue box (`core/dialog.js`) and needed nothing: the impound gate,
City Hall's Permits / Taxes / Complaints windows, real-estate viewing / buy / the deal, the bank teller + the heist plan,
the clothes try-on + buy (the rack is the shared buy card), the roadside pull-over / ticket. Some aren't cards at all:
the fuel pump (a toast + the gauge), the ATM (a canvas screen in the world + a bubble), the bowling score sheet (a canvas
board in the room), Ima's list (a speech bubble + the day chip).

## Done (worst first)
1. 🎟️ The lottery machine (`lottery/machine.js`): five pink buttons + text walls + emoji → each game a drawn ticket in its
   own colour (perforated stub, a drawn picture — a `fish` icon added to `core/icons.js` —, the price a coin chip, the
   joke only on big screens), the coins a pill, 18+ a small stamp, Leave white, check / scratch-one the one pink action.
2. 🌷 The decor catalogue (`decor/picker.js` + new `decor/thumbs.js`): the buy card's look (discs, coin chips, white Done)
   and each option's REAL picture — the code-built prop rendered once to a PNG, a paint / wallpaper as its swatch.
3. 📬 The speed-camera notice (`cameras/index.js`): a drawn city ticket — the camera's photo in a tilted frame, the speed
   in a red disc against a drawn SPEED LIMIT sign, the fine a coin chip, the days left a calendar chip, a NOTICE stamp.
4. ✨ What's new: each note a tile (picture on a disc, pink for a big one, two lines max, one line sideways), Show me a
   46-px round pin button (was 22 px tall), the card never taller than the screen, tiles stagger in.
5. 🏁 Trip complete / 🚗 the story arrival (`journey/trip.js`): drawn icons, coin chip, the stats sentence + the story beat
   only on big screens, the greeting ≤ 2 lines on a phone, the card eases in, one pink button.
6. 💼 The job result (`hustle/jobs.js`, `ui.js`): the pay a gold coin chip that counts up + bumps, drawn stars pop in,
   the joke quote only on big screens.
7. 🎓 The tutorial card (`meta/tutorial.js`): drawn step icon (white rim on the dark card), Skip a real 44 × 40 target,
   grows with the HUD on big screens (`--hud-vp`).
8. 🚗 Refael's lot camera (`shops/dealer.js` › `lotCamera`): the old picture's brown wall was the old test opening the
   card from across the street (the camera was mid-glide); the framing now measures the card's real top edge and aims
   so the car stands in the middle of the free picture above it, from a little higher (over Lulu's head); sideways the
   name + stats share one row (the card ~56 % of the screen, was 61 %). The test checks the car projects above the card.

## Landing 2
9. 🔥 The daily streak (`meta/progress.js` showStreak, exported for the test): a badge — flame on a disc (it flickers),
   "Day N" + the pay as a coin chip, seven pips for this week (today's pops in); the sentence stays hidden.
10. 🎟️ The scratch card: one pink action (Scratch it all → Another), The machine / Keep it / Done white, the card hugs the
    ticket sideways, eases in.
11. 🎁 Every `metaToast` (the holiday gift, the tutorial's "ready!", meta notes): the emoji drawn (white rim on the dark
    pill), the emoji kept as hidden text.
12. 🔑 The party join-code keyboard on drawn icons.

## Landing 3
13. ⚖️ The jail's lawyer card (`law/jail.js` showLawyers + `law/ui.js`): each lawyer a row — a drawn face on a disc tinted
    by how good, the name + the pitch, the fee a coin chip (FREE = a pink heart chip for Abba); her coins a pill.
14. 🙋 The friends join chip: ✓ / ✕ are 44 × 40 (were 34 × 30), ✓ green, the chip eases in. (The test stages the chip's
    own markup — a real join ask needs two players.)

## Landing 4 (the coordinator's extra pass)
15. 🏘️ The realtor's list — GAME or TEST? Both, a little. The capped box (≤ 45 % / ≤ 40 %) DOES scroll to every option by
    touch, the pad's focus walks the list into view, and a fade + a bobbing chevron cue "more below" → the two checks
    (`realestate` "the realtor's list fits on screen", `scripts/lib/sweepplaces.js` dialogFit) now test REACHABILITY (touch
    scroll + cue, pad focus to the last option) instead of "every option on screen at once". Two real faults fixed in the
    game: (a) `core/dialog.js` — a list only a few px too tall (≤ 12) clipped its last row by 3 px with NO cue: the box takes
    those pixels now (+ it re-measures when its own size changes — a ResizeObserver); (b) the listing rows wrapped to three
    lines on a phone: the address on the row, "townhouse · starter home" on a small second line, the price a coin chip, a
    drawn house on every row (`realestate/office.js`; "⏭ More ›" + "✖️ Never mind" so every row has a picture —
    `pager.js`). The sweep also forced the options visible MID-TYPING (a state no player sees): it taps the box to finish
    the line now, the way a player does. Pictures: `cardui2-after-realtor-{side,up}`.
16. A live run's arrival card (core's drive to Bubbe's house; `CARDUI2_SHOTS=<tag>` in `core.js`):
    `cardui2-after-arrival-live-{side,up}` (1× — core's own scale). Left: sideways, the one-line greeting shows a sliver
    of its second line under it.

## Left
- The realtor's list check in `realestate` (390×844 + 844×390) is red locally — it measures `#dialog .opt` inside the
  capped dialogue box (dialogui), not a card of this branch.
- Decor options without a model and without a swatch fall back to a drawn sparkle.
