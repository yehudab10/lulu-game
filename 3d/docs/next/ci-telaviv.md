# ci/telaviv — Israel stage 3: Tel Aviv (roadmap 49)

## Plan (≤ 15 lines)
- DATA (`town/towns/telaviv.js` + `-lines.js`, `region: "il"`, not on the ROUTE): ONE spine east → west (local +z = west = the
  sea, where the game's sun sets): Rothschild Blvd (x 0, a wide street whose middle is the tree walk) → Dizengoff Square
  (the node with Dizengoff St) → Gordon St → the Tayelet (an ew street along the beach) → sand → sea. Frishman + Bograshov
  either side, Allenby · Sheinkin · Dizengoff · HaYarkon across. No cars (`traffic: {}`), `noStops`, `paveToFronts`, `solar`.
- BUILDINGS: `features/telaviv/apts.js` — Bauhaus town templates in the `jerusalem/apts.js` style (white, flat roofs + solar
  tanks, ribbon windows, rounded corner balconies, pilotis, the stair's thermometer window); tall white seafront blocks;
  two floors of flats over Dizengoff's shops (`upper`). One seafront lot on the Tayelet left EMPTY = `hotel.lot` (ci/ilhotel).
- CROWD: `crowd.walkers` + `weights` (Tayelet, Rothschild, Dizengoff busiest) + ONE new engine switch `crowd.walkAt`
  (homes/crowd.js: walkers also stroll a street's middle — Rothschild's tree walk, the Tayelet) + `crowd.tops/bottoms` (summer
  colours). Static merged figures (jerusalem/geo.js `person`, + lying sunbathers) for cafés, the beach, the square.
- CODE-BUILT (`features/telaviv/`, merged via jerusalem/geo.js — reused, not copied): Rothschild's walk (ficus, benches,
  kiosks, bike lane), Dizengoff Square + its turning fountain, the Tayelet (wave paving, palms, gym bars, showers,
  lifeguard hut), the beach (umbrellas, sunbeds, volleyball), ONE animated sea plane + shore foam + a breakwater, far towers
  + Jaffa's clock tower; swim (wade → swim, a foot tick: she sinks, slows, bobs), matkot (a tiny ✋ rally), scooters (✋ rent →
  a FAST walk standing on a deck, lean, bell; hop off anywhere).
- ABROAD: `ctx.abroad.addDestination(telaviv)`; the city ⇄ city sherut (`abroad/index.js › intercity`, data `INTERCITY`):
  a ✋ stop in each city → the travel card → the other city. Debug `?abroad=il&town=telaviv`.
- NIGHT (landing 3): beach bar + rooftop bar (drinks behind `ctx.adult`; limonana without), lights + music + dancers by
  Israel's clock, Thursday = the big night, open on Shabbos; pins with "what you get"; one What's New note.
- TEST `telaviv.js`: spine walk, sea in + out, scooter, matkot (pays nothing), bars + adult, Thursday vs morning, sherut both
  ways, ER abroad, budget upright + sideways.

## Left
- All three landings are in: the spine, the beach, scooters, the sherut; the night (`night.js`: the beach bar, the late
  kiosk, dancers, Thursday, a fuller Friday / Shabbos beach, the lit fountain; one What's New note `tel-aviv`).
- Night is the game's sky (`ctx.atmos.night`); WHICH night is Israel's clock (`ctx.il`): the two can disagree (a dark
  sky on any hour of Israel's Thursday, or Friday before 6 am, counts as Thursday night) — by design: the sky is the look,
  Israel's calendar is the day.
- No rooftop bar: the seafront blocks are town templates placed by the engine (no known roof to stand on). The night is a
  beach bar on the sand + Rothschild's kiosk turning into a late kiosk instead.
- No hospital in Tel Aviv: stage 1's medics rule covers it (she wakes in Tel Aviv).
- Scooters don't go on the sand or in the sea (she hops off); no scooter for friends (a solo cosmetic, foot code unchanged).
