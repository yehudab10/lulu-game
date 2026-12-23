# 🛥️ The yacht that's too big (`ci/yacht`, roadmap 95) — plan + hand-over

`features/yacht/`, `ctx.yacht`, switch `data.js › SWITCH` (`?yacht=0` off). Coordinator lands from the branch; this file is kept current.

## The idea in one line
A ship so big it stands in front of the ocean. You buy it from a man with a folding table, everybody hates it, it eats your money,
the man with the longer one waves, and one day you find out who's happy: the man in the tiny sailboat.

## Where
Coney Island's water, east of the pier (local x −48 … 68, z 170 … 192; the pier's rail at x −54). The stern is by the pier, the bow points
down the beach, so from the boardwalk it covers the horizon. The neighbor lies behind it, further out (z ≈ 228). Knotkin's table is on the pier.
There is ALWAYS a ship at the berth: nobody's (FOR SALE, everybody may look round, or take it out for the price of the fuel), hers, or a friend's.
All three sizes share the same stern half (decks, stairs, pool, helm): the length is added at the front. So two people on deck stand in the
same place on both screens, whoever's ship each of them sees.

## Steps
1. **It lies there.** The ship (`hull.js`, three lengths, code-built, near / far), the decks she walks (`decks.js`, pure), Mr. Knotkin (`broker.js`),
   the name, its arrival, Captain Fishbein + the crew, the pool, the room below (`room.js`: saloon + bedroom), THE BILLS, selling back,
   what the boardwalk says.
2. **She steers it** (`sail.js`): the trip, the horn, the pier, the buoy, the calm man, the harbor launch, the repair bill.
3. **The neighbor** (`neighbor.js`), the longer ones, how it ends; the family's dinner aboard, the after-party.
4. **Trouble**: the crew leaves with the towels, the tow, the stowaway, the anchor thief, the petition + the Shmooze, friends come along, tales.

## Decided
- The decks are world, not a room: the beach, the wheel and the people are really there. Only below deck is a room.
- Steering is a foot script (as Coney's rides): her walking place stays at the berth, so nothing else in the world has to know.
- It costs, it never pays. Selling gives back less than she paid, always.

## Contract
- `ctx.yacht.artSpots()` → `[{ id, room, x, y, z, ry, w, h, name }]`: the walls below that can hold a picture (ci/gallery, roadmap 96).
- Events: `yacht:bought` · `yacht:sold` · `yacht:aboard` · `yacht:trip` · `yacht:horn` · `yacht:hit` · `yacht:towed` · `yacht:dinner` · `yacht:blocked`.

## Done (2026-12-23, all four steps built, ON)
1 + 2: the ship, Knotkin, the decks, the room, THE BILLS; the wheel, the round, the horn. 3: Mr. Langer, trading up, the family's dinner, the
after-party. 4: the petition + the Shmooze, Heshy, the anchor thieves, Sergeant Wasser, a friend's ship and coming along, eight tales.

## Changed outside `features/yacht/` (all small, additive)
`useit` a seat's `floor` · `foot` / `party` / `multiplayer` her feet's height up to 12 m (was 4) · `party/remote.js`: a friend on raised ground stood
twice as high (the red steps too) · `coney/shore.js` no wave while she's aboard · `highlife` `addKeep` + `settle` · `connect/tales.js` 8 tales · `heist/bank.js` the room's id.

## Left / ideas
- The gallery (96): tried against `ci/gallery` in a local merge (test `yachtart`: its parcel, the wall by the arch, the sale → storage; our three pictures come down while she has art to hang). Nothing left to do when both are on main.
- Strangers don't see her ship, only the one for sale (a field on the public update would do it).
- The helicopter (102): the H is ready on all three ships. `yacht/pad.js` = `ctx.yacht.pad` { open(), at(), off(), arrive() }, handed to `ctx.chopper.addPad` at boot if it exists (contract at the top of the file, test `yachtpad`). The trip there, the seam to Coney's far origin and the ✋ on the roof are 102's.
- Not measured on a real phone. The ship adds ≤ 22 draws / ~30k triangles to the boardwalk's view (the longest one, everything in it).
- `coneyleaks` is green since main's 896e79dda (the test waits until the rooms' shaders are made).

## Good to know
`node scripts/smoke3d.js` with SMOKE3D_ONLY=yachtlook --shots, YL_OWN=1–3, YL_UPRIGHT=1 = every picture in 20 s.
In the console: `ctx.yacht.debug.put(u, v, y, h)`, `.cast()`, `.SL.auto = true` (the captain steers), `.tr()`, `.arrive()`.
