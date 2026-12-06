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
  ticket forfeited — no second court system.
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
3. **Tel Aviv** (`ci/telaviv`): the beach promenade, white Bauhaus blocks, cafés + bars + night life, scooters, matkot.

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
