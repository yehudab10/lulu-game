# ci/petstore — 🐾 Kvetch & Fetch, the pet store (started 2026-12-11)

The PLACE and the adopting / shopping flow (`3d/js/features/pets/store/`). The animals themselves and the pet system are
`ci/pets`' (`features/pets/rig.js`, `ctx.pets`); the farm is `ci/farm`. How it works: `3d/ARCHITECTURE.md › The pet store`.

## The name (three ideas, one picked)
1. **KVETCH & FETCH** — "pets · supplies · opinions" ← picked (the game's own word, no real brand, nothing holy)
2. THE BARKING LOT — "the only lot in Midwood with room" (a common real-world pet-business pun: dropped)
3. FUR GOODNESS' SAKE — (also used by real groomers: dropped)

## Where
- Midwood: Avenue J, the papered COMING SOON front at local (23, 237).
- Lakewood: Main St, the papered COMING SOON front at local (177, 144).
Neither is a FOR LEASE front (those are kept for player shops). No new building. While the pets switch is off — and
ALWAYS inside the iPhone app until the owner says otherwise — both keep their COMING SOON paper exactly as today: no
door, no Map pin, no room, nothing sold.

## Done (behind the pets switch, OFF)
- **The front, both towns**: a sign board, a glass door, two bay windows — three puppies tumbling in one, a lit fish tank
  and a kitten watching it in the other — a water bowl, a 📍 place, hours on the clock, shut on Shabbos / Yom Tov. The
  window animals are where the world clock says: every player sees the same puppy in the same corner.
- **The room** (shared per town): puppy + kitten pens, six lit tanks, the hamster's wheel (it spins), the rabbit hutch,
  the turtle under a lamp, the parrot on the counter (it says lines), a shelf wall, Tzippy (she asks what you came for;
  an opinion on every animal; a line about Kugel Acres' chicks), Shaindy's wash, Dr. Katz's check-up, a girl at the pen.
- **Adopting**: ✋ a pen → the camera comes in close → one small card (a rendered picture per look, chips, the fee; one
  button = the next name on the list) → the look she's on trots to the front and looks up at her → two presses →
  it walks out through the gate to her heel and follows her out (a parrot flies to her shoulder; a fish / hamster / turtle
  rides in a carrier). Exactly the fee; never below 0; a full house (4) greys the tile.
- **Supplies**: food / to wear / toys and beds — one short row each; the thing is worn by HER pet on the podium before she
  buys. Two beds added to the pet system's catalogue (`pets/data.js`, marked).
- **The wash** (12 coins: suds, a shake, and the animal really is fluffier after) and **the check-up** (10 coins: two
  kind lines, a treat). No pet with her → a line, no charge.
- **Other players** in the room see the animal she is meeting come forward, the pet at her heel, the wash, the check-up
  (8 bits on the pose she already sends: no extra messages).
- Tie-ins: `petstore:home` when she walks out with a new pet (for Ima's line — the pets agent's), one `ctx.earn.first`,
  one `ctx.connect` row (Tzippy's family price: 15 % off one buy after she adopted).
- Test `petstore` (front in both towns, hours, the room, adopt with exact coins, too poor, supplies, wash, check-up,
  another player's bits, the switch, the iPhone-app brake). Pictures: `3d/docs/qa/petstore-*.png`.

## The coordinator's fix list (2026-12-11) — done
1. Pens full + by the rail (5 puppies, 4 kittens, a sleeping pile each; two come over and beg when she stands there).
2. The close-up camera goes to THAT animal (big, its eye level, above a small card) — all cards retaken, upright + sideways.
3. The button reads "Adopt <name> · <fee> (coin)" → "Yes, adopt …"; the name is a separate small control.
4. Goldfish you can see (sizes, bubbles), the turtle on its rock.
5. Upper walls dressed (bunting, frieze, clock, leads).
6. Window animals at the pet system's real size on a raised deck; a warm glow at night while open.
7. New pictures: `petstore-two-players`, `petstore-street-out`, `petstore-room-rail`. (Parked cars still stand at the
   kerb in the street pictures — they are the town's; the shots look over / between them.)
+ Sizes: every shop animal uses `ctx.pets.sizeOf` (the company fish in the tanks are deliberately bigger).

## Left
- Switch ON (web only) together with the pets agent, with the ONE What's New note (theirs or ours — one in all).
- When the pet system's own "pet follows her into rooms" lands (its step 3): the store's own heel-follower steps aside
  if `ctx.pets.inRooms()` exists and says yes — re-check there is exactly one animal at her heel in the store.
- The fluff from the wash lasts for the visit (the pet system keeps no "fluffed" yet: event `petstore:groom` is the hook).
- A turtle / hamster / fish "comes to the front" only a little (it lives in a tank): fine, but a hand reaching in would be nicer.
- LOW graphics: fewer company animals, no window glass; measured numbers below.

## Budgets (measured, MEDIUM, software WebGL test page)
- the room from the door: 82 draws / 74k triangles with all 22 animals (each animal = 1 skinned mesh + 1 soft shadow)
- the front: woodwork ≈ 600 triangles in 1 draw + 4 small draws + 8 window animals (only within 70 m)

## Questions for the owner (plain English)
1. The wash costs 12 coins and the check-up 10. They are small on purpose (a nice thing to do, not a tax). OK?
2. After a wash the pet looks fluffier until you leave the store. Should it stay fluffy for the rest of the day outside too?
   (That needs a small addition on the pet system's side.)
3. The store is closed on Shabbos and Yom Tov and at night (9 am – 8 pm; Friday till 2). Say if you want other hours.
