# ✈️ Israel from JFK (roadmap 49) — the shared brief

Read `RULES.md` (same folder) first. Every builder on this reads THIS file, then only its own section.

The owner (2026-12-06): "the thing that excites me the most is making the airport usable. If we can add an Israel
destination that would be really cool. Lulu would have to purchase tickets somehow and it'd need to be a similar price
to irl. Maybe even that she needs to make her flight and if she misses it it's just like irl. Waiting on line. Passport
control. I don't think she brings luggage unless she's doing a job… We'd need Ben Gurion airport and then… Jerusalem and
maybe Tel Aviv super cheaply (in the sense that we won't spend millions of tokens on it) but somehow still have
something really cool. Jerusalem would need to have the old city, yaffo street with Ben Yehuda and the shuk and the
light rail on it. While Tel Aviv would be like a party secular city and nice beaches." · "the game logic will have to
make sense as well if a player is overseas. For example a friend shouldn't be able to teleport into different countries."

## Cheap means REUSE (the rule that keeps this affordable)
A town = a data file on the town engine (`features/town/towns/<id>.js`); the light rail = `features/town/rail.js` at
street level; the shuk = the storefronts engine with stalls; airport ↔ city = the coach (`features/coach`, `ci/coach`);
lines / security / the hall = `features/airport/terminal*.js` pieces dressed again; walk-in rooms = the interiors
engine; people = instanced crowds + `core/idles.js`. New code only for what none of those can do. No new relay / server
work (`server/` is the owner's call): if something needs it, stop and report.

## Tone + limits (all stages)
- Real city / street names are fine (as with Avenue J, JFK); businesses, the airline and brands are PARODIES. The airline
  is TKA (Trans Kugel Airlines — the hotel's airline). No real logos or liveries.
- **The Kotel and the Old City are shown with respect and stay out of the jokes.** She can walk there and have a quiet
  moment (a calm camera, the sound drops, a line of her own); nothing there is a prop, a gag, a job, a pickup or a
  reward (the game's rule: nothing holy is interactive). No other faith's holy places as things to interact with.
- No real-world politics, no conflict or security-threat content, no soldiers as characters. Airport security is the
  same harmless queue comedy as JFK's. Jokes are about PEOPLE, affectionately: the taxi driver with opinions about
  the route, the shuk vendor's "for you, special price", the tour group in matching hats, the American seminary girls.
- Cartoon only; Dina's mode gets nothing; bars / bets stay behind `ctx.adult`; no repeatable free coins (golden rule 5).

## ONE source of truth for where she is: `ctx.region`
`"us"` (default) | `"il"`. Owned by stage 1 (`features/abroad/`). Saved; a reload abroad starts abroad. Everything below
asks it — never its own flag. Until stage 1 lands, a town with `region: "il"` in its data is reached only by the debug
query `?abroad=il&town=<id>`.

## Overseas logic — it has to make sense (stage 1 audits every row, with a test each)
- **Friends**: JOIN is a teleport today → never across regions. A friend abroad shows as "✈️ in Israel" (the city once
  known); JOIN becomes "she's overseas: fly there" (a ping on JFK). Friends in the SAME region join as now. Friends can
  book the same flight and sit together. The friend finder / pointers never point across the ocean. The EVERYONE room
  is per region (only if that is a client-chosen room name on the existing relay; otherwise report).
- **Her cars stay in America.** Nothing brings a car abroad or home from abroad (Tuvia, the valet, "bring my car");
  📱 Your cars shows them where they are. A car left somewhere silly is still towed while she is away — parking at JFK
  (the safe lot) is the sensible thing. Abroad she walks, rides (light rail, bus, sherut, scooter) or rents.
- **Phone**: US contacts answer in character but can't DO things from there (Tuvia, Chaverim, City Hall, the realtor);
  Ima texts with the time difference. US-only offers never fire abroad (side jobs, the Fixer, JFK taxi runs, Ima's
  list, robberies…): read the "one activity at a time" rule in `core/ctx.js` and use ONE region gate, not twenty.
- **The law**: a wanted Lulu, a bench warrant or unpaid camera notices → stopped at JFK passport control (pay / turned
  back), so the flight is not an escape. Trouble abroad is ONE rule: caught → sent home on the next flight, the return
  ticket forfeited — no second court system (**replaced by the owner 2026-12-24**: one station, one judge, `ISRAEL2.md`).
- **A day abroad**: the clock is Israel's (New York + 7 h), Shabbos by Israel's time, Yom Tov one day. A day starts
  where she sleeps: a free default (a cousin's couch) so she is never stuck; hotels are a later coin sink.
  `ctx.onegame.home()` abroad = that bed, never Midwood.
- **Never stranded**: tickets are round trips; a missed flight = a rebooking fee or standby like real life; with 0 coins
  she can always get home (standby on the red-eye). Timers at home (taxes on played days, stays, shop orders) keep
  their own rules — check each makes sense and say so in the notes.
- **Money**: coins are coins everywhere (price tags may SHOW ₪ as a joke, the number she pays is coins).

## Stages (each its own builder + notes file `ci-israel-<n>.md`)
1. **The trip** (`ci/israel1`, `features/abroad/`): passport (a City Hall errand; a few real days or an expedite fee),
   tickets (the TKA counter + 📱; economy ≈ 1,200 coins round trip, business ≈ 4,000, last-minute dearer; data),
   flights at real times on the shared clock, check-in line → security → passport control → gate → boarding; missing it;
   the cabin (short, sleepable, jet lag as a short penalty); landing at Ben Gurion (arrivals, passport control, the
   kerb: the sherut / coach to a city); the way back; `ctx.region` + the overseas audit above; courier jobs ("can you
   take something to my cousin?") as the only luggage. Kept behind `?abroad=1` until Jerusalem is in.
2. **Jerusalem** (`ci/jerusalem`): see its section.
3. **Tel Aviv** (`ci/telaviv`): see its section.
4. **Hotels abroad** (`ci/ilhotel`): see its section.

## `ci/jerusalem` — stage 2
A compact Jerusalem she walks and rides, in Jerusalem stone, built on the town engine where the engine fits and
code-built where it doesn't. West → east along ONE spine, as in the real city:
- **The shuk** (Machane Yehuda) at the west end: covered lanes of stalls (the storefronts engine / shops kit — goods on
  display, a few real buys: rugelach still warm, halva, spices, fresh juice → `ctx.perks`), vendors who call out, the
  Friday crush before Shabbos, shutters down after.
- **Yaffo Street** with the **light rail** down its middle (rail.js at street level: stops Shuk · Davidka · Zion
  Square · City Hall · Jaffa Gate; ✋ RIDE names the next stop — `features/useit/station.js` is the pattern; no cars on
  Yaffo, the tram bell, people crossing).
- **Ben Yehuda**, the walking street off Zion Square: cafés with tables outside, buskers, souvenir shops, benches,
  American tourists; a few walk-in one-joke rooms (the storefronts room).
- **Jaffa Gate + the Old City**: the walls and the gate at the east end; inside, a small walked district — stone
  alleys, steps, arches, the Jewish Quarter's square, and down to the **Kotel plaza** (see Tone: a quiet place, no
  interactions beyond being there). If the grid engine can't do alleys, build this part as its own walled piece
  (merged geometry, a few draw calls) entered on foot through the gate with no cut if the budget allows.
- A few landmarks for the skyline (code-built, merged): the walls + Tower of David's silhouette, the windmill, the
  bridge of strings at the far west as a far model.
- Getting there: a coach / sherut stop (the `coach` pattern) that stage 1's airport kerb will serve; until then the
  debug query. A `region: "il"` town data file + the town list entry; pins on the 📱 Map with "what you get" lines.
- People: the town's instanced crowd reskinned (a mix: tourists, locals, seminary girls, yeshiva guys, kids), the
  shared idles. Signs in Hebrew + English (drawn textures; get the Hebrew right — right-to-left, real words).
- Budget: a phone-sized page at the busiest spot (the shuk on a Friday, Zion Square with the tram) inside the same
  draw-call / triangle limits the Midwood tests use; LOW keeps the cheap half.
- Tests `jerusalem.js`: the spine is walkable end to end with no hole or wall in the way; the tram runs both ways and
  she gets off at the named stop; each buy works and nothing pays coins; the Kotel plaza has no ✋ at all; Shabbos
  closes the shuk by Israel's clock; the budget; a phone upright + sideways.

## `ci/telaviv` — stage 3
The owner (2026-12-06): "Tel Aviv would be like a party secular city and nice beaches" · "get to tlv soon". The OPPOSITE
feel to Jerusalem's stone and quiet: white, sea, sun, noise, night. Same recipe as `ci/jerusalem` + `ci/jerusalem2`
(read `ci-israel-2.md` first — its switches on the town engine, `features/jerusalem/apts.js`, the crowd weights, the
framed tram stop, the budget table — and REUSE them; a second copy of any of it is a bug).
East → west, city to sea, on ONE spine:
- **Rothschild Boulevard**: the tree-lined middle walk (ficus canopy, benches, kiosks with tables, the bike / scooter
  lane), white **Bauhaus** blocks either side (flat roofs, rounded balconies, ribbon windows, pilotis — a `telaviv`
  apartment builder in the `apts.js` style; solar tanks here too).
- **Dizengoff**: the round square with the fountain (code-built, it turns / sprays), cafés, shops (the storefronts
  engine, parody names), a few one-joke walk-in rooms.
- **The Tayelet + the beach** at the west end — the hero shot: the promenade (wave-pattern paving, palms, outdoor gym
  bars she can use, shower posts, the lifeguard hut on stilts), sand, umbrellas + sunbeds in rows, the **sea** (one
  animated water plane, shore foam, a breakwater; she can wade + swim — the hotel pool's swim state if it fits),
  **matkot** on the wet sand as a tiny rally game (tok-tok-tok; pays nothing, a best score), a volleyball net, the
  sunset over the water (the town's sky faces west: make the sunset happen where she looks).
- **The party city**: beach bars + a rooftop bar (drinks behind `ctx.adult`; juice / limonana without), night life by
  Israel's clock — music from doors, lights on, queues, people dancing on the sand after dark; **Thursday night is the
  big night** (Israel's weekend), Friday afternoon is the beach; on Shabbos the city stays OPEN here (that is the
  contrast with Jerusalem — cafés + the beach busy, shops with their own hours; no jokes about either way of life).
- **Getting around**: rentable **scooters** on the boulevard + the promenade (✋ a parked scooter → she rides: fast
  walking with a lean, a bell, a few coins as a sink, hop off anywhere — reuse an existing ride state such as Dina's
  bike / an e-bike, don't write a vehicle), no car for her here.
- **Skyline, far + cheap**: glass towers inland (a few merged boxes with lit windows at night), the old port's Jaffa
  clock tower as a silhouette to the south.
- **People**: the instanced crowd in beach + city looks (shorts, sundresses, joggers, dog walkers, surfers carrying
  boards, tourists) at Jerusalem2's densities; jokes about PEOPLE (the guy who has an app idea, the matkot players who
  never miss and never move for anyone, the dog with more followers than you).
- **Between the cities**: Tel Aviv registers with `ctx.abroad.addDestination` like Jerusalem; ADD the missing link — a
  sherut / bus Jerusalem ⇄ Tel Aviv from a stop in each (the `coach` pattern or abroad's own sherut card: a small fare,
  ~45 game-minutes as a short ride / a nap), so she never has to go back through Ben Gurion to change city.
- **The hotel lot**: leave ONE seafront lot on the Tayelet for the beach hotel (`hotel` in the town data — see the next
  section for the shape); `ci/ilhotel` builds it. Don't build a hotel yourself.
- Signs Hebrew + English, right-to-left correct, the strings listed in the notes. Pins on the 📱 Map with "what you get"
  lines. Budget: the same table, same limits; LOW keeps the cheap half (no dancing crowd, a flat sea).
- Tests `telaviv.js`: the spine walks end to end (no hole / wall), into the sea and back out, a scooter ride starts +
  ends, matkot plays + pays nothing, the bars respect `ctx.adult`, Thursday night vs. a weekday morning differ, the
  city ⇄ city ride both ways, the ER rule abroad holds, the budget, a phone upright + sideways.

## `ci/ilhotel` — stage 4: a place to stay in Israel
The owner (2026-12-06): "Lulu likely needs a hotel to stay in Israel as well". Today a run that starts abroad begins at
the city's start spot — she has nowhere to sleep. Build the STAY, reusing the TKA Hotel's (`features/hotel/stay.js`:
a booked room until noon the next day, the robe, room service, sleep till morning, the next run starts there) — ONE
stays engine for every hotel, not a copy: lift what is TKA-only out of it if needed, with the hotel's tests still green.
- **A town abroad declares its hotel as data**: `hotel: { id, name, door: { x, z, ry }, lot: { x0, x1, z0, z1 },
  rooms: [{ id, name, price, perks }], style }` — the stays module (`features/abroad/stay.js` or `features/ilhotel/`,
  your call) builds the exterior on the lot, the lobby + the room on the interiors engine, and the desk.
- **Jerusalem — "The King Dovid"** (a parody of the grand old stone hotel; no real marks): a dignified stone front near
  Jaffa Gate's end of the spine (find a lot in `towns/jerusalem.js`; ask nothing of the Old City), a lobby with too
  much marble and a pianist, a room whose **window looks at the Old City walls** (the TKA window-view trick: a framed
  camera, the walls lit at night). Dear.
- **Tel Aviv — a white seafront tower** on the lot `ci/telaviv` leaves on the Tayelet (if it hasn't landed when you
  get there, build to the data shape and test with a stub town entry): a breezy lobby, a room with a **balcony over the
  sea + the sunset**, the pool on the roof if the TKA pool reuses cheaply. Mid-priced.
- **A cheap bed in each city** so price is a choice, not a wall: a hostel bunk (a few coins; a snorer, a guitar guy —
  one room, one joke) — and the FREE fallback stays: with no coins she still sleeps (a cousin's couch: Dodah Ruchie's
  salon in Jerusalem — one small room, she is fed whether she wants it or not). Never stranded, never below 0.
- **Why stay** (the owner keeps asking for reasons, see `ci/perks` + `ctx.hotel.guest()`): where she sleeps abroad is
  where her next run starts (`ctx.abroad.startAbroad`); a night's sleep clears jet lag and gives "rested"; a hotel
  guest gets the breakfast buffet (the Israeli hotel breakfast IS the joke: forty salads at 7 am → "fed"), the
  concierge's tips that point at real things in that city, a safe for nothing (a gag), late checkout if she asks
  nicely. Prices in coins (a tag may SHOW ₪). The TKA comp idea carries over as DATA: a `features/connect` row or two
  (the King Dovid's doorman knows a TKA suite guest; business-class flyers get an upgrade when a room is free).
- Shabbos in a hotel in Jerusalem: the Shabbos lift that stops on every floor, the lobby full of families, no check-in
  desk payments from candle-lighting (she can pay before; a stay already booked just continues) — warm, jokes about
  people only.
- Overseas logic stays whole: a stay abroad never touches a US stay / home (`ctx.hotel.stay()` is the TKA's), a flight
  home ends the stay, being sent home (`deport`) ends it, the day abroad starts at her bed there.
- Tests `ilhotel.js`: book → room → sleep → the next run starts in that room, in that city; broke → the couch works;
  the window / balcony view shows what it promises (measure it like `hotel2` / the cabin window: mostly walls / sea,
  not a blank); a TKA stay in New York is untouched by all of it; Shabbos rule; a phone upright + sideways.
