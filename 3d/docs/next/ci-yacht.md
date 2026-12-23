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

## Done
- 2026-12-23: steps 1 + 2 (the ship, the broker, the decks, the room, THE BILLS; the wheel, the round, the horn). ON.
