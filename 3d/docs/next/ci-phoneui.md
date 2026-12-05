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
