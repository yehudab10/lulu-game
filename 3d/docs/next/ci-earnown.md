# ci/earnown — what she owns can earn (roadmap 105)

The owner, 2026-12-23: "Make the parking challenge slightly less and increase more potential for more money else where- I'm open to
ideas as well". Parking = `ci/paywell`; one-off contracts + regulars = `ci/bigjobs`; THIS = what she owns.

A house is 7,000 coins for 67 a played day; a yacht and a helicopter only cost. Owning should open work with her own hands, and a
goal for the middle of the game.

## Landing A: WRECKS (`features/wrecks/`, `ctx.wrecks`, `data.js › SWITCH`, `?wrecks=0` off)

**Heard, never listed.** At most one house in the world is falling down at a time (Midwood or Lakewood, a real front door). Its family stands
on the lawn by a crooked sign ("HOUSE. MOSTLY."); the realtor sighs about it (a row in the office); a neighbor mentions it (connect's
leads); a pin once she knows. 1,500–2,900 coins, no loan.

**Her hands** (`room.js` + one file a job; three rooms: kitchen, living room, bedroom). A wreck has five of these seven, then paint + things:

| job | what she does | the short way (it comes back) |
|---|---|---|
| the junk | carries it to the dumpster piece by piece; may keep two (a door, a portrait that looks back) | leave it |
| the carpet | pulls it up by the corner, walking backward; under it is another one… and at the bottom, wood: the polisher drags HER | stop at any layer |
| the wall | knocks, listens, swings the hammer at one of two walls; the wrong one holds up Mr. Pinsky | a broomstick |
| the leak | valve, wrench, plaster, in that order | paint over the stain |
| the wires | three wires, three screws: the light, the doorbell, a radio from 1961 | leave it flickering |
| the bathtub in the kitchen | Shirley the carp to the neighbor's pond in a bucket, level; then push the tub through the bathroom door | a board on top: a table |
| the pigeon | he has a lease. Read it, build him a better box | shoo him: he comes back with cousins |

The walls: a roller, a finger or the stick, six colors. The furniture: five places, three or four things each.

**Whom for.** Three people of nine put their head in while she works and say what they are after, once each: a couple who only like
doors · a man who wants it haunted · a lady who bargains by crying · a man who wants quiet · newlyweds from a magazine · Miss Karpel,
who wants somebody to talk to who won't interrupt · a professor who wants it exactly as it was · (always) cousin Getzel, who buys anything
without looking, for less. **The open house**: all three walk through the rooms and talk about what is really there; each makes an
offer; she answers in their language (cry back). Or she keeps it: a house in her real-estate book at a better rent, in the colors she painted.

**A cover-up** (painted-over leak, a broomstick) shows less at the open house and may come back: the buyer in person with an umbrella: fix it now
with her own hands · pay · "what leak?" → court.

**Whose house was it:** the household of that door sells it; they are "at my mother-in-law's": the nearest neighbor's front walk, both of
them. After a sale the buyer lives there (the outside changes: doors on the lawn, a purple light); the last four stay, older doors go back to homes' household.

### Money (`rules.js`, pure)

    offer = 0.70 × what the wreck cost + 1,750 × quality² + 1,650 × taste, × (the market tired of her) × (how she bargained)

The world runs out: the next wreck takes ~2½ played hours to fall apart (a new day helps), each deal makes sellers want more and buyers pay less
for a while. No cap. Sim (`wrecksrules`): careful +1,200…2,500 a wreck, careless about even, greedy (cover-ups, back to back) loses.
Best mixed player: + ≤ 15 % with landing B counted.

### Fits the rest

- A wreck is NOT in the real-estate registry (nothing that counts her homes sees it: the bank's file, cars, taxes, the raid, Mrs. Luxenbaum);
  it is a registry SOURCE, so nobody lists or auctions that door. Kept = `ctx.realestate.adopt` → an ordinary home of hers with its own worth.
- THE BILLS: nothing for the first three played days, then 30 a day ("the City about the lawn"); three weeks behind = the City sells it, she gets a third back.
- Shabbos / Yom Tov: nobody sells, visits or works; she may walk in and look.
- Friends (Free Roam): the outside + "join her inside" from one short text on the group's own update; they look, they don't work. 0 messages.

## Landing B: OUT TO WORK (after A)

The yacht rented for a party with her as captain · her helicopter for a nervous passenger · her penthouse / a wreck as a film set · her cars in a
parade. Each: a few minutes of her hands, running costs off first, nothing unattended, the same people don't come twice in a week.

## Log

- 2026-12-23: plan.
