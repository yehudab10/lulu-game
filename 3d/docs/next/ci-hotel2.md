# ci/hotel2 — the TKA Hotel, round 2 (plan, ≤ 15 lines)
1. Tubes walked: two long oval red-carpet tunnels (tubes.js) built as zones inside the lobby room (like room/pool), a rising
   floor, light strips, a bright oval at the far end, a passer-by; camera clipped by the tube's own shell (raycast). Mouths on
   the mezzanine; the guest tube ends in the guest-wing corridor (her door → her room, the pool lift); the other → terminal.
2. Lobby 26→30 m wide, ceiling 7→8: side mezzanines (y 3.6) + stairs by the desk/bar + a footbridge along the great
   window; single-valued ground (solid under the balconies); a tiny museum on the left balcony.
3. Planes: inside a room the airport's real planes are never drawn (another scene) — the windows were paintings with a
   0.9 m cut-out sliding on the glass. view.js: one real airfield (ground, runway, sky) moved behind whichever window she's
   at + a full-size jet (the airport's own model, baked per parody livery) on staged take-offs / landings; ✋ the window =
   the watch shot; spotter's card (8 tails) → a framed print + a badge.
4. Reasons: desk card lists the perks; day room (cheap, a nap = shorter Rested, day not over); concierge once a real day
   (specials pinged, a cab to her pinged town place, a wake-up call = Rested + coffee at the hotel start); room service sells
   shop goods at a mark-up; the valet brings any car she owns; stash + hide-out in her room (ctx.perks.room / hideout);
   pool + plane lounge at night + the bridge's window table = guests only.
5. ctx.hotel.guest() + events for ci/connected; goodfor line; ARCHITECTURE.
