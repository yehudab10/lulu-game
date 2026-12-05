# ci/phoneui — what's left (2026-12-05)

Landed: step 1 (the phone, c9d528a) and steps 2 + 3 (title drawers, scrapbook, Settings switches, a8936db). Tests `phoneui`
and `menuui` (`PHONEUI_SHOTS=<tag>` / `MENUUI_SHOTS=<tag>` write the pictures to 3d/docs/qa/phoneui-<tag>-*).

Left, worst first:
1. 🗺️ The highway lap ring (`features/world/lapmap.js` › drawLap) still draws its own small emoji (P, gas, town marks) —
   draw them with `pins/map.js`'s drawn-icon disc (`drawn()` + `icon()`) like the place pins.
2. 📒 Scrapbook › 🏁 Moves and 🕶️ Underworld tabs (other features' EXTRA_TABS) — not restyled; Stats rows could be chips.
3. 💬 Messages › a thread / Ima's list are still chat bubbles with ✅ / ⬜ / 👉 text marks — a checklist with drawn ticks.
4. 📻 Radio and 📸 Camera apps were not touched beyond the shared card style.
5. Unknown emoji that stay emoji in menus (🧮 😤 😏 🧊…) — add icons to core/icons.js only if truly missing.
