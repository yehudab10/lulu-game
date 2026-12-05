# ci/phoneui — what's left (2026-12-05)

Landed: step 1 (the phone, c9d528a) and steps 2 + 3 (title drawers, scrapbook, Settings switches, a8936db). Tests `phoneui`
and `menuui` (`PHONEUI_SHOTS=<tag>` / `MENUUI_SHOTS=<tag>` write the pictures to 3d/docs/qa/phoneui-<tag>-*).

Also landed: the map ring (40b19fe), Messages' checklist + chat faces, the Garage car picture + coin chip, Radio as a player.

Left, worst first:
1. (done: Moves keeps the controls line + stars on a phone, Underworld chips + a heat gauge, Stats numbers as chips) — the Underworld header line is still a sentence.
2. 📸 Camera is a hand-off straight into photo mode (no phone screen) — a viewfinder frame would belong to features/play/photo.js.
3. The Garage car card uses the drawn car tinted with her paint — a rendered thumbnail (meta/portraits.js-style, framed on the
   whole car) would be the next step.
4. Unknown emoji that stay emoji in menus (🧮 😤 😏 🧊…) — add icons to core/icons.js only if truly missing.

## The world's pop-up cards (the coordinator's card sweep, started 2026-12-05)
Landed: the shared buy card (`features/shops/card.js` — Refael's lot, makolet, Shmerel's van, Bling Bay, car care, clothes,
the garage pick): drawn coin chips, item pictures on discs, cars drawn in their paint (`dotIcon`), one primary button, the
shop's joke only on big screens; the street blade fades fully out; the HUD grows on screens ≥ 1500 px (`--hud-vp`, not in TV
mode for the objective line / sign, never the top-right corner). Test `cardui` (CARDUI_SHOTS=<tag>).
Left (not screenshotted yet): the clothing fitting room, real-estate listing / viewing / buy, the decor catalogue (decor/picker.js —
the same dp-* look, give it the "icons" class + the disc/coin-chip CSS), fuel pump / charger, impound window, City Hall's
windows, the lottery ticket, the bowling score sheet, the bank ATM / teller, the What's-new card, the end-of-run / reward card,
the wanted / arrest card; the tutorial card in the HUD's centre slot doesn't grow on big screens yet.
