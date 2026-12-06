# ci/hotel2 — the TKA Hotel, round 2 (LANDED 2026-12-06)
What a player can do now (all in `3d/js/features/hotel/`; ARCHITECTURE › The TKA Hotel › Round 2):
- 🚇 walk both flight tubes end to end (`tubes.js`, zones of the lobby room): a rising red carpet, light strips, steps,
  a stewardess the other way, a bright oval ahead; "rooms" → the guest-wing corridor (her door, the pool lift), "terminal"
  → Terminal 4½. The camera stays inside (tested: the lens inside the oval at a sideways look mid-walk).
- 🏛️ a bigger lobby (`mezz.js`): curved stairs to two balconies, a footbridge along the window, a tiny museum (✋ each),
  the bridge's window table (guests). Desk + bar stay downstairs.
- ✈️ real planes past the windows (`view.js`). THE BUG: an interior is its own scene, so the airport's traffic is never
  drawn there; the windows were paintings + a 0.9 m / 5 m cut-out. Now one airfield + a full-size jet (the airport's own
  model + parody liveries via `models.airport_plane` / `bakeTemplate`) behind the room / pool / lobby windows; ✋ = the watch
  shot + a pass within ~3 s; 📒 the spotter's card (8 tails) → a framed print + badge `hotelSpotter`, no coins.
- 🛎️ reasons to take a room: the desk card's `<small>` lines say what each option does; a day room (60, 3 h, a nap =
  shorter Rested, once a day); the room = stash + hide-out + next day starts there; the concierge (1 favour/day: specials
  pinged, a cab to her ping 40, a wake-up call); room service sells shop goods at +50 % (4 a stay); the valet brings any
  car she owns (2 a day); the plane lounge after dark + the window table = guests only. `ctx.perks.stay()` unchanged.

Exports for ci/connected:
- `ctx.hotel.guest()` → { in, tier, kind: "room" | "suite" | "day", until, room, suite, from } (in:false when not a guest)
- `ctx.hotel.comp(opts)` — unchanged (the casino's comps)
- events `hotel:checkin` { room, suite, from ("paid" | the comp's, e.g. "casino"), nights, kind, until } · `hotel:checkout` { room, kind, early }
- also: `hotel:tube` · `hotel:watch` · `hotel:spot` · `hotel:nap` · `hotel:concierge` · `hotel:cab` · `hotel:valetBring`

Dropped / simplified: the mezzanine's window view is the bridge table (guests) + two lobby-floor window spots; the wake-up
call gives Rested + coffee at the TKA start (no clock setting); friends in the tubes share the lobby room (not separately
tested). Nothing in `features/airport/` or `features/casino/` edited.
Tests: `hotel`, `hotelwake`, `hotel2` (budget on a phone, the tube walk, the mezzanine, the window plane + card, the day
room, the valet, room service, the concierge, the cab, caps, no coins out, cards upright + sideways).
Follow-up: the runway moved right outside (46 m) + passes slow as they cross; the watch shot is at the glass beside her (measured:
the jet ≥ 25 % of the width sideways / ≥ 35 % upright for seconds; Lulu off the middle); tube seams + lit doorway; no ceiling blob.
