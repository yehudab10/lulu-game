# ci/earnown — what she owns can earn (roadmap 105)

The owner, 2026-12-23: "Make the parking challenge slightly less and increase more potential for more money else where- I'm open to
ideas as well". Parking = `ci/paywell`; one-off contracts + regulars = `ci/bigjobs`; THIS = what she owns.

A house is 7,000 coins for 67 a played day; a yacht and a helicopter only cost. Owning should open work with her own hands, and a
goal for the middle of the game.

## Landing A: WRECKS (`features/wrecks/`, `ctx.wrecks`, `data.js › SWITCH`, `?wrecks=0` off)

**Heard, never listed.** At most one house in the world is falling down at a time (Midwood or Lakewood, a real front door). Its family stands
on the lawn by a crooked sign ("HOUSE. MOSTLY."); the realtor sighs about it (a row in the office); a neighbor mentions it (connect's
leads); a pin once she knows. 1,500–2,900 coins, no loan.

**Her hands** (`work.js`, `play.js`; three rooms: kitchen, living room, bedroom). A wreck has six of these seven, then paint + things:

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

**Whom for.** Three people of seven put their head in while she works and say what they are after, once each: a couple who only like
doors · a man who wants it haunted · a lady who bargains by crying · a man who wants quiet · newlyweds from a magazine · Miss Karpel,
who wants somebody to talk to who won't interrupt · a professor who wants it exactly as it was · (always) cousin Getzel, who buys anything
without looking, for less. **The open house**: all three walk through the rooms and talk about what is really there; each makes an
offer; she answers in their language (cry back). Or she keeps it: a house in her real-estate book at a better rent, in the colors she painted.

**A cover-up** (painted-over leak, a broomstick) shows less at the open house and may come back: the buyer in person with an umbrella: fix it now
with her own hands · pay · "what leak?" → court.

**Whose house was it:** the household of that door sells it; they are "at my mother-in-law's": the nearest neighbor's front walk, both of
them. After a sale the buyer lives there (the outside changes: doors on the lawn, a purple light); the last four stay, older doors go back to homes' household.

### Money (`rules.js`, pure)

    offer = 0.76 × what the wreck cost + 1,600 × quality² + 1,450 × taste, × (the market tired of her) × (how she bargained)

The world runs out: the next wreck takes ~3½ played hours to fall apart (a new played day takes one off), each deal makes sellers want more and buyers pay less
for a while. No cap. Sim (`wrecksrules`): careful +1,200…2,500 a wreck, careless about even, greedy (cover-ups, back to back) loses.
Best mixed player: + ≤ 15 % with landing B counted.

### Fits the rest

- A wreck is NOT in the real-estate registry (nothing that counts her homes sees it: the bank's file, cars, taxes, the raid, Mrs. Luxenbaum);
  it is a registry SOURCE, so nobody lists or auctions that door. Kept = `ctx.realestate.adopt` → an ordinary home of hers with its own worth.
- THE BILLS: nothing for the first three played days, then 30 a day ("the City about the lawn"); three weeks behind = the City sells it, she gets a third back.
- Shabbos / Yom Tov: nobody sells, visits or works; she may walk in and look.
- Friends (Free Roam): the outside + "join her inside" from one short text on the group's own update; they look, they don't work. 0 messages.

## Landing B: OUT TO WORK (`features/outwork/`, `ctx.outwork`, `data.js › SWITCH`, `?outwork=0` off)

The dear toys go out to work when SHE works them. Four jobs, one purse: `pay = what it costs to run + fair work × how well`, and the same people
don't come twice in a week: the next job of a kind pays 1 / (1 + 0.45 × how many they remember), and they forget half in two hours of play (`rules.js`; a share, not a number: the first draft forgot by numbers, and twice a day paid LESS in all than once). Never refused: she can always go again
for less. Nothing happens without her hands.

| job | who asks, where | what she does |
|---|---|---|
| 🛥️ the ship for a party | Mr. Knotkin's table, once a ship is hers | takes the wheel as always, with twelve guests' worth of trouble: somebody turns green in every sharp turn, "the HORN, for the picture", "slower, the SOUP", and at the green lady a man goes down on one knee: hold it still |
| 🚁 a nervous passenger | Captain Hoch, once the helicopter is hers | flies him; he's on the folding stool; her stick makes him worse, her answers better; the letter on the pad |
| 🎬 a film in her place | a woman with a clipboard puts her head in at her wreck, her house, her penthouse | QUIET ON SET: three takes; the pipe, the phone, the neighbor, her own stomach: run and stop each before the line is over. Then the director would like to move a wall |
| 🎺 a parade | the Grand Marshal by City Hall, once she has three cars | drives the first of them behind a band that stops without a reason; candy on the drum; her other cars follow with her cousins in them |

## On the clock (`scripts/tests3d/ownclock.js`, `ctx.time`: from the first word to the coins, played through, nothing jumped over)

A player who knows what to do: reads 16 letters a second and a breath, looks about for two seconds before each new thing, walks, does every job by hand. Getting there isn't in
it, and a first time is slower. `CLOCK_ONLY=wreck KIND=0-3`, `boat` (`TIER=2` the longest ship), `sky` (`OW_FAR=1` to Lakewood), `film`, `parade`.

| what | min | where it goes (s) |
|---|---|---|
| a wreck, by its kind | 10.1 (0) · 10.9 (2) · 11.1 (3) | the family 35, the junk 95, a leak 75, wires 15-30, a carpet 100, the pigeon 20-45, the tub 35, three walls 145-160, five things 105-125, the open house + the deal 65-95 |
| a party on the ship (the longest: 3.4) | 3.1 | the table 27, the trip 151, tied up 10 |
| the passenger to Lakewood (once around: 2.1) | 3.6 | the desk 28, up 23, the way 143, down and out 18 |
| a film | 2.2 | the door + his speech 15, three takes 109, the wall 11 |
| a parade | 2.4 | the talk 9, the avenue 131, the end 3 |

The first guesses were 18 for a wreck and 6-8 for an outing: every outing paid three times too much for its minutes. The parade now has the whole avenue and the film longer
takes (they were a minute and a half), and the pay follows the clock.

## What it pays (the sim, twelve in a row; an honest minute = 15)

| player | a wreck |
|---|---|
| careful: listens, does it for one person, paints to the corners | **+1,762** (first houses 1,265 / 1,775 / 2,180 at the 5th / 50th / 95th of 100) |
| careless: three jobs in four, whatever paint is nearest | −160 |
| greedy: painted over, broomsticks, back to back | −1,660, worse every time |

The best mixed player of `ci/paywell`'s table (crook's week in): 3,551 → 3,907 an hour at 1 h a day with everything of this branch in it (below). An ordinary house: 67 a day for 7,000; a wreck kept: ~71 for ~3,000 and her work.

## What B pays (`scripts/money-benchmark.mjs`, group "out to work")

A perfect go over the running costs: ship 190 (+10 % a size), helicopter 240, film 120 + 30 for the wall (Gelt Street +15 %), parade 145 + 14 a car past three. Once a day
each, played well, that is ~3,000 coins an hour of its own minutes (~11 minutes a day for all four). One kind only, over and over, stays under the honest bar (951).
The best mixed player, wrecks and outings together: +10.0 % at 1 h a day, +12.7 % at 2, +14.8 % at 4: the ceiling was 15.
The first draft forgot by numbers, and twice a day paid less in ALL than once: now they forget a share, and the pay thins by 1 / (1 + 0.45 n).

## Decided

- One wreck on the market at a time; the realtor asks around for a dearer one whenever she likes (no wall).
- The wreck's door comes from real estate's list, never one whose family remembers her (`homes.family`), never while she can see it.
- A cover-up is a warrant only if she says "what leak?" or lets them wait four played days; paying or fixing it closes it.
- The polisher, the carpet and the roller have no fail state: she can stop, and what she did counts.
- Shirley and the pigeon are never touched, hurt or eaten.

## Log

- 2026-12-24: after the landing: the clock, the pay by it, a proper kneel, Mr. Bibber's own face, the film played on Gelt Street (`outworktower`), a party on the longest ship.
- 2026-12-23: plan.
- 2026-12-24: landing B built, ON (`features/outwork/`): all four jobs, played by tests start to finish, sideways and upright. The wrecks' cousin is Fishel now (the cinema has a Getzel).
- 2026-12-24: landing A built, ON. Two players tried (`wrecksfriends`). Pictures: `scripts/looktest/wrecks.js`.
