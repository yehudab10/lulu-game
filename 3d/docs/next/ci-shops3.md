# ci/shops3 — better shops in every way

## Plan (≤ 15 lines)
1. ONE shared piece, `features/shops/kit.js`: the day's stock (a daily SPECIAL at a real discount, seeded from the date →
   friends see the same; a weekly RARE thing; a few a day then SOLD OUT · back tomorrow), a PUNCH CARD per shop (5 paid
   buys → the 6th free: pays in goods, never coins), HOURS on the world clock + Shabbos, the door BELL + the TILL, and the
   KEEPER's reactions (enter / buy / poor / walking out with nothing — a line + a gesture, the head follows her).
2. The ONE buy card (card.js) learns it: what it DOES in plain words, what she HAS, the price (struck through on a special),
   chips (TODAY −25% · ★ RARE · SOLD OUT · 🎟️ FREE), the punch card row, a 🎧 TRY button for things she can try first.
3. Goods you can see: the makolet + Shmerel's van show EVERY good on a little rack with its price tag (owned / sold out /
   can't afford on the tag), the focused one lifts and turns; the pizza shop + the bakery put their menu ON the counter —
   each good its own ✋ → the card on it. New goods with a real use through `ctx.perks`: ☕ coffee (makolet, pizza),
   🧥 the no-questions hoodie (van: low profile), 🥖 babka / garlic knots (Fed).
4. Per shop after that: the worst thing left (see "Worst things" below).
Tests: `shops3` (new) + `shops` kept green.

## Worst things (played on 390×844 + a pad, before)
- Makolet: ONE crate by the door with one item at a time — nothing to look at; the keeper waves once and then never
  reacts to a buy beyond a line; nothing new tomorrow (same 3 goods forever, no reason to come back).
- Shmerel's van: same single crate; the card says nothing about what she HAS of each; no reason to come back.
- Pizza / bakery: one ✋ "A slice · 6" — one thing to buy, once a run, then the room is dead; the server never looks
  at her; walking out = no reaction; no door bell / till; the oven is the only thing that moves.
- The card: price but no "you have 2 already" on most tiles, "what it does" mixed into a joke line; no way to compare a
  deal (no specials at all); TRY only exists in the Bling Bay / the clothes shop, each its own way.
- Hours: the walk-in storefronts close on Shabbos and at night; the makolet / pizza / bakery / van never do.

## Done
- Batch 1: kit.js + goods.js + the card (DOES / HAS / chips / punch row / TRY button) → makolet, van, pizza, bakery;
  the one-joke storefront walk-ins get the bell + owner hello / goodbye / "just looking?". Batch 2: the clothes shops
  (bell, till, the clerk watches + a word at the door), Where to shop lists the new goods.
- Hours: round the clock, closed only on Shabbos / Yom Tov (party-aware). Weekday / night closings shut shops mid-test
  (the fast test clock; a party guest's unpinned page on a real Saturday) — left out.

## Left
- The Bling Bay + Uncle Refael's lot don't use the kit (big one-time buys: no punch card / special makes sense there;
  Bling already previews a horn / a decoration on focus — its TRY).
- The pizza / bakery card doesn't move the camera to the counter (the room's camera follows her; she stands at it).
- A night closing for the makolet / pizza once the test clock can pin the hour.
