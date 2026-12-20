// Every feature module, imported for its side effects (each registers its own
// states, menu items, hooks, models and event listeners with core/ctx.js).
// One directory per feature; see 3d/ARCHITECTURE.md for the contract.
import "./journey/index.js";     // Story Trip: the five stops to Vegas, chapter tasks, story map, Ima's calls
import "./law/index.js";         // cops, pursuits, arrests, jail, the courtroom
import "./garage/index.js";      // shop (skins, items), Bling (horns, decorations), missiles / shields / pepper spray
import "./parking/index.js";     // the parking minigame + parking challenge
import "./roadevents/index.js";  // tolls, trains, parades, animals, construction, ice cream, drive-thru, hitchhikers…
import "./cameos/index.js";      // Avigail (car + porch), the salon, sasquatch, Heshy's pool, Uncle, the ER
import "./foot/index.js";        // Lulu on Foot: walking the road world, peds, animals, borrowing cars, the wedding
import "./interiors/index.js";   // foot interiors: the bar, school, hospital waiting room, police precinct, beach boardwalk
import "./dina/index.js";        // Dina's world: school bus, run home, bedroom, Morgan, sticker book, cookie catch, nap
import "./meta/index.js";        // scrapbook, badges, weekly quests, daily streak, holidays, tutorial
import "./multiplayer/index.js"; // Shared Road: ghost cars from 2D + 3D players, rooms, races
import "./dualsense/index.js";   // PS5 DualSense extras: light bar + adaptive triggers (WebHID)
import "./play/index.js";        // playground: 📸 photo mode, 🛹 stunt ramps, coin patterns (+ old dreidels → coins, once)
import "./banter/index.js";      // personality: Lulu alive at the wheel, her one-liners, the road talks back, funny billboards
import "./atmos/index.js";       // atmosphere: Cruise day/night cycle, weather (rain, fog, snow, rainbows), birds, banner planes, balloons, leaves
import "./party/index.js";       // 🎉 Party with friends: host / join by code or link, a 3D lobby, Road Trip together, races (seeded shared world)
import "./hustle/index.js";      // 💼 side hustles: GTA-style side jobs (Lulu Cab, The Getaway, Hot Delivery) + the 📻 car radio
import "./streets/index.js";     // 🚗 street mayhem: carjack anything, bail out, wanted stars + search, roadblocks, Paint & Pray, smashable props
import "./phone/index.js";       // 📱 Lulu's phone: one entry point for the extras (map, messages, radio, jobs, Paint & Pray, camera)
import "./memory/index.js";      // 🧠 a world that remembers Lulu: grudges in traffic, texts from fares, WANTED billboards, recognitions
import "./world/index.js";       // 🌍 a world, not a menu: Lulu's street behind the title, a run starts there on foot, places to pull into
import "./feel/index.js";        // 🔊 feel: positional 3D audio (sirens, passing traffic, horns, the train…) + visible damage on Lulu's car
import "./shabbos/index.js";     // 🕯️ Erev Shabbos Rush: beat the sunset to Bubbe's before candle-lighting (Friday title chip · a rare Cruise call)
import "./town/index.js";        // 🏙️ towns you can turn into: Lakewood (an exit off the Cruise highway → a drivable grid of streets)
import "./community/index.js";   // 🚨 community: Chaverim / Shomrim / Hatzalah in town, the Bais Yaakov blend-in, 📞 calls
import "./homes/index.js";       // 🏠 living towns (instanced crowds, porches, kids, dogs, e-bikes) + breaking into houses (knock / sneak in, shocked residents, household items, the call-in)
import "./rides/index.js";       // 🚓🚑🍦 rides: every vehicle Lulu drives has its own handling, horn and trick (siren, pull-overs, patients, ice cream, bus stops)
import "./day/index.js";         // 📝 a day in Lulu's life: Ima's list (an errand at a real place, a job, something silly) → home for dinner
import "./earn/index.js";        // 💰 more ways to earn (ci/earn): one-time firsts — a first visit to a place, a first time doing a thing — a gold toast, capped per real day
import "./moves/index.js";       // 🏁 moves & tricks: drift-boost tiers, rocket starts, slipstream, air tricks, bootlegger, PIT, dodge/slide/vault on foot, the style combo + 🏁 Moves page
import "./roll/index.js";        // 🤸 a roll worth pressing: the roll button names what it'll do (DODGE a car / a cop's grab · TUMBLE out of a hard landing · HIDE · DUCK) + the roll chain
import "./openworld/index.js";    // 🌍 open world: Free Roam with friends (highway + towns), party games from the 📱 (Cops & Robbers, Race to a Pin, Hot Kugel, Photo Hunt), 📍 Nearby
import "./exits/index.js";       // 🛣️ highway exits & 🅿️ rest areas: service plazas off the Cruise/Story highway (food, gas, restrooms, a gift shop, Mendel's garage, travellers on foot) + the next-exit chip
import "./native/index.js";      // 📱 the iOS app (Capacitor): AdMob + App Tracking Transparency (ATT before init, an interstitial every 2nd game over, the 📺 rewarded button) + Taptic haptics — a no-op on the web
import "./nozoom/index.js";      // 📱 no system gestures: no long-press menu / selection loupe / pinch or double-tap zoom (the CSS half is in style3d.css)
import "./heist/index.js";       // 🏦 banks + cartoon heists: a bank in each town (+ its interior), foil robberies (ram / PIT / box in the getaway car, tackle on foot), Lulu's own opt-in heist (case it → a plan → a rugelach stick-up → a big getaway), moped snatchers + car thieves (capped, recoverable), the cops' stun nets + spike strips
import "./underworld/index.js";   // 😈 underworld: crooked cops (the Kugel Fund), Velvel's no-questions garage, the Fixer's dirty jobs + heat, pickpockets, road-ragers, the gang car
import "./seasons/index.js";      // 🕎 seasons: the world follows the real Hebrew calendar — menorahs in every window (+1 candle a night), the Purim parade, sukkahs going up, Pesach clean-out, Lag BaOmer bonfires, Shavuos flowers, Friday stalls + Shabbos candles; quiet fast days; a capped stall treat
import "./decor/index.js";        // 🛋️ decor: Lulu's own house (✋ GO INSIDE from the home start — the kitchen with Ima, the living room, her room) + decorating it with coins: walk up to a spot (bed, wallpaper, rug, lamp, shelf, couch, the porch, the mailbox, the yard…), ✋ → pick, preview, buy — a coin sink, saved, seen from the street
import "./realestate/index.js";   // 🏘️ real estate: a realtor's office in each town, FOR SALE signs on real houses, viewings (the realtor oversells), buying (two presses, never below 0), her own front doors (🔑 no knocking) + a pink LULU mailbox, 📞 the realtor's contact (listings + your places); ≤ 10 homes; the ownership registry is one swappable interface
import "./playershops/index.js";  // 🏪 player-owned shops (roadmap 44, stage 1): lease / buy a plain storefront, a cap per town (Midwood 1 — Marxdani's edict; Lakewood 3), licences per kind, stock from the 📦 depot at rest areas (what her car carries), bake, shelve by hand; only real players will buy (stage 2, waiting for the owner's OK)
import "./onegame/index.js";      // 🎮 one game, not a menu of modes: ▶ PLAY is the open world; the 🧳 road trip (suitcase by the car / 📱), the 🅿️ parking booth at rest areas (/ 📱), Dina from the porch, Ima's Friday rush at the door, 🏠 back home after each
import "./together/index.js";     // 👯 friends together: the friend finder (📱 🗺️ map dots + a destination beam, ≤ 3 quiet edge pointers) and friends seeing each other inside the same building
import "./partners/index.js";     // 🔗 crimes for two with friends (double dare · flag & grab · ring & sneak · getaway peels) — partners share the law's crew (law/crew.js)
import "./accounts/index.js";     // 🪪 accounts: a unique username (asked once on the title, checked + filtered by the server), other players' names from server-signed tickets, 🚩 report a name, ⚙️ 🪪 Your name (change · hide names · delete)
import "./friends/index.js";      // 👯 a friends list that lasts: add (both say yes · from 📍 Nearby / a party / a friend code), presence + one-tap JOIN through private doorbell rooms on the existing relay, who-can-join-me, appear offline
import "./places/index.js";       // 🏛️ places: a police precinct (+ its impound lot), a courthouse and a hospital in each town — walk in freely; arrests, court and the ER happen IN them, and she walks out of the front door
import "./unstuck/index.js";      // 🆘 "I'm stuck": ❚❚ › 🆘 puts her at the nearest surely-normal spot (a lane, a sidewalk, a room's door) + a quiet automatic rescue (NaN, under the map, off the edge, inside a solid) + the pause menu reachable in every world state
import "./calm/index.js";         // 🧘 a calm screen: tells the pop-up budget (hud.js) when it's quiet (friends / strangers around) or she's busy; chatter defaults to Quiet with friends
import "./shul/index.js";         // 🕍 shul: a walk-in shul in each town (the Lakewood yeshiva's front door, Midwood's Young Israel) — the women's section, a lobby with a hundred black hats, the kiddush room; follows the weekday / Friday / Shabbos / fast / Chanukah
import "./shops/index.js";        // 🛍️ shops: the shop moved into the world — 🚗 Uncle Refael's Pre-Loved Cars in each town (look, test drive, buy), 🔑 pick your car in your garage at home, 🛍️ Where to shop (directions, not a store)
import "./dealers/index.js";      // 🏎️ dealers: Mazelati of Monsey (luxury, Sal's haggle + F&I, real perks) + ⚡ Tushla (EVs + Full Schlep Driving)
import "./fuel/index.js";         // ⛽ fuel: every car has a tank (the Mazelatis drink more); fill up at Gas 'n' Go, the rest areas, the towns' interchange stations
import "./clothes/index.js";      // 👗 clothing shops (Midwood: Avenue J'adore · Lakewood: Simcha's Classic Clothing) — racks, the fitting room (try on: a curtain + a spin), buy at the counter; outfits on Lulu herself
import "./lanes/index.js";        // 🎳 East Midwood Lanes on Kings Hwy — really bowl (swipe / hold-and-let-go), alone, vs. the house bowler, or with whoever's in the alley
import "./arcade/index.js";       // 🕹️ Dovid & Bubbe's on Avenue M, Midwood (roadmap 70): a walk-in arcade — the Fun Card (coins in), four skill games played ON their cabinets (Roll-a-Latke, Nothing But Nosh, Kvetch-a-Claw, Bop-a-Bobka), paper tickets, Bubbe's counting machine, Dovid's prize wall
import "./pins/index.js";         // 📍 places on the 📱 🗺️ Map + one PING (a beam, one edge pointer, the objective line's lowest slot); friends see it in their colour
import "./storefronts/index.js";  // 🏪 every shopfront has a state (a one-joke shop · closed by its hours · coming soon · for lease · saved for a feature) + a 🗺️ street directory on each shopping street
import "./netping/index.js";      // 📶 ⚙️ Show connection (ping): an optional, off-by-default readout of the relay round trip
import "./airport/index.js";      // ✈️ the airport exit — JFK (stage 1: its own interchange, the kerb loop, parking, taxis + shuttles, the terminal outside, the tower, the runway fence + its joke, planes overhead; OFF by default until ci/exits2: ?airport=1)
import "./airport/terminal.js";       // ✈️ the JFK terminal (airport stage 2): one walk-in hall — check-in (Kugel Air, El Oy, Shmear Jet), the departures board, the security-line gag, a food court, the gate window, arrivals; shared with friends
import "./airport/stage3.js";         // ✈️ JFK stage 3: 🚕 airport taxi runs (a hustle job, only from the airport), 🧳 the lost suitcase, 🎤 Dovid Dov on tour down the VIP carpet — each capped per real day
import "./casino/index.js";          // 🎰 Resorts Whirled by JFK (roadmap 48): a walk-in casino on the airport's lot — slot machines with real bets (a real house edge, no daily cap), the joke "responsible gaming" notice; behind the 18+ switch ctx.adult (off in the iPhone app: "closed for renovations"); no casino in Dina's mode
import "./lottery/index.js";         // 🎟️ the Tri-State Mazel Lottery: lotto machines by the makolets + Gas & Gossip — scratch-offs you really scratch, the nightly Kvetch 5 draw (📱 watch it), big wins at City Hall; a wager behind the 18+ switch ctx.adult (out of order in the iPhone app)
import "./hotel/index.js";            // 🛎️ the TKA Hotel by JFK (roadmap 48 b): the winged 1962 flight-centre hotel (a parody) west of Terminal 4½ — the sunken lounge, the split-flap board, the front desk, the bar, shidduch dates; built beside the airport, edits nothing of it
import "./life/index.js";           // 🍃 a world that feels alive: footsteps by surface, puddles after rain (splashes + spray), wind gusts with leaves / petals / flyers + raked leaf piles, the neighbourhood soundscape (birds, dogs, a screen door, crickets) — local + cosmetic, ⚙️ 🐦 Street sounds
import "./crime/index.js";        // 🦹 more cartoon crime in town (solo): 🛒 the shopping-cart joyride, 🚶‍♀️ the jaywalking spree, 🅿️ the double-parking empire — a cop who sees it: a look, then a chase; small capped rewards; each charge has its own court lines
import "./cityhall/index.js";     // 🏛️ city hall: a walk-in city hall in each town (take-a-number, Permits · Taxes · Complaints, the mayor's office) + a mayor in each town (posters, ribbon cuttings for absurd things)
import "./family/index.js";       // 👨‍👩‍👧 more of Lulu's family: Fayge (her older sister), Ash + Chani (2) in a Midwood basement — her day in town (the playgroup, errands, Ima's), her door, her banter
import "./houseitems/index.js";   // 🍳 the things she takes from houses DO something: one in hand, the item button — BONK a crook / a chasing cop, GIVE (its owner knows it), EAT (a heart, capped), DROP (a distraction), WEAR, SHOW
import "./usables/index.js";     // ✋ the things in a room that look usable ARE usable: sit, open, switch, the TV, the tap… (one shared kinds table, indoors + out; ci/safes)
import "./impound/index.js";      // 🚗 getting an impounded car back: pay the release (the lot's window · City Hall's Permits window · 📞 Contacts › City Hall) → the gate → drive out; or break in past Bruno the night guard and hotwire her own car (one try a real day)
import "./cars/index.js";         // 🚗 every car she owns is somewhere: left where she parked it (any lap, a reload, a new day), ✋ get in to swap, 📱 🗺️ Map › Your cars
import "./carcare/index.js";      // 🧽 the car-care row: the Minivan Wash (dirt), Bumper to Bumper (dents), Tire-d of It (tires), the Muffler shop, Gas & Gossip (one true thing a real hour) — each car's condition saved with ctx.cars
import "./cameras/index.js";      // 📸 speed cameras: Ocean Parkway (25, fires above 35) + every school block in school hours (15, fires above 25) — the flash + a photo, the ticket comes in the mail at her home, City Hall's ledger, then late fee → summons (Courtroom 2B) → a bench warrant
import "./yeshiva/index.js";      // 🎓 yeshiva: Beis Medrash Gadol HaMinivan — a parody campus in Lakewood: the reaction wave when Lulu walks in, the bochurim, the parody shiur, L.S.D. (staring) in the streets, the OTD guys
import "./props/index.js";         // 🎞️ PROPS THAT MOVE: a door swings shut behind her as she walks out (ctx.anim.door) — the animation batches
import "./alive/index.js";         // 🎞️ PLACES THAT MOVE: wall clocks + ceiling fans in rooms with nothing moving, people react to her honk / roll / jump / item (the idles are core/idles.js)
import "./lulu/index.js";          // 🎞️ the ANIMATED LULU: every Lulu on foot has a skeleton (walk / run / idle, the old poses + gestures on top), a budget by graphics level; ?look=0 = today's
import "./cardoors/index.js";      // 🚪 car doors: her car's door swings open, she steps in / out, it shuts behind her (doors carved from the body: no extra draws while shut)
import "./looktest/index.js";      // 🎨 the LOOK TEST (ci/looktest): an improved car / a skinned Lulu / better light — ONLY with ?look=2 (asleep otherwise)
import "./repairs/index.js";
import "./useit/index.js";        // ✋ the world's things are for using: benches to sit on (Main Street, Midwood's mall) — one ✋ for the nearest thing she faces, a short animation, a small harmless effect      // 🔧 a way back to normal: nothing silently resets — a smashed hydrant, a knocked-over mailbox, a shoved parked car, a burst leaf pile get the right crew (a van, a worker, the owner, the neighbour) who comes, fixes it and leaves, timed only by the damage record (the same on every screen)
import "./useit/lake.js";         // 🪨 skip a stone at a town's lake
import "./useit/street.js";       // 📮📰🗑️☎️ the highway's mailboxes, news boxes, trash cans + phone booths: post, read, toss, call
import "./useit/town.js";         // 🏧🚐🫡 the towns': the bank's ATM, Lakewood's gold minivan, the mayor's statue
import "./useit/places.js";       // 🔭🏀 the Lookout's binoculars + bench on foot, the garage hoop at home
import "./useit/yard.js";        // 🪑🚲😎👀 the lawn chair, plaza + dorm benches, sukkahs + log benches in season, Dina's bike, lamp posts, flags + the laundry line
import "./useit/fountain.js";     // 💧 a drinking fountain on each city hall plaza
import "./useit/meters.js";       // 🪙 parking meters on the shopping streets (a 1-coin sink Malka respects)
import "./useit/busstop.js";      // 🚏 Midwood's line-18 stops (online): shelters, seats, a live timetable, ride to the next stop
import "./useit/play.js";         // 🛝⚖️🟨🏀 the school yards' swing set + see-saw, Midwood's chalk hopscotch, the depot half-court
import "./useit/horse.js";        // 🐴 H-O-R-S-E for two at the depot court (online: the room's events)
import "./useit/geese.js";        // 🍞 feed Lakewood's geese: crumbs buy a truce
import "./useit/crosswalk.js";    // 🚦 push-to-walk buttons on the avenue crossings (the traffic doesn't care)
import "./useit/station.js";      // 🚇 Midwood's B/Q station houses: a departures board, a bench, ride the Q to the next station
import "./horizon/index.js";      // 🌄 far hills all round the horizon (one draw call; colours follow the fog / time of day)
import "./highwaylook/index.js";  // 🛣️ the highway as a designed world: mown verge + fields in the ground shader, asphalt wear + rumble strip, seeded roadside (clumps, hedgerows, farms, billboards, posts, guardrails) — one draw a chunk
import "./install/index.js";      // 📥 install on this PC / phone (optional): the service worker (/sw.js) + one quiet ⚙️ row when the browser offers it
import "./fresh/index.js";        // 🔄 a fresh tab on ▶ PLAY (website only): a newer version live → one quiet reload straight into the game
import "./connect/index.js";       // 🤝 a world that knows her: places notice what she did elsewhere (data rows: a person says why — a fee waived, a price, a boost, a lead, a refusal); 📱 💬 Messages › 🤝 Who knows you
import "./perks/index.js";         // ✨ perks: timed boosts with a real use (😴 rested · 🍽️ fed · ☕ coffee · 😎 charm · 🕶️ low profile) — her own home's bed / kitchen / 📦 stash / 🚓 hide-out, the bar's tip + round + darts, JFK's duty-free + lay low + long-term parking, ctx.perks.stay() for the hotel
import "./bank/index.js";           // 🏦 bank accounts (roadmap 56, behind ?bank=1): the teller opens an account in heist's lobby, the ATM out front, a debit card when her pocket is short, a credit score; 📱 💬 Messages › 💳 Wallet
import "./abroad/index.js";         // ✈️ Israel from JFK, stage 1 (roadmap 49): ctx.region (us / il — the ONE gate overseas) + the trip: a passport at City Hall, TKA round trips (the counter in Terminal 4½ + 📱), flights at real times, check-in → security → passport control → gate → the cabin → Ben Gurion → home; behind ?abroad=1 until a city is in
import "./goodfor/index.js";       // 📍 what each place is good for: a line per place on the 📱 🗺️ Map + new uses (🩺 a check-up, 📋 the Neighbourhood Watch, 🅿️ a parking permit, 🔐 a safe-deposit box, 🎳 a game → charm, ☕ the yeshiva's coffee room, 💤 a rest-area nap)
import "./jerusalem/index.js";     // ✈️ Jerusalem (roadmap 49 stage 2): the town abroad's code-built pieces (Ben Yehuda, the shuk, the Old City) + Israel's clock (ctx.il); ?abroad=il&town=jerusalem until stage 1
import "./telaviv/index.js";       // ✈️ Tel Aviv (roadmap 49 stage 3): the town abroad's code-built pieces (Rothschild's walk, Dizengoff Square, the Tayelet, the beach + the sea, swimming, matkot, scooters) + the Jerusalem ⇄ Tel Aviv sherut; ?abroad=il&town=telaviv
import "./ilhotel/index.js";       // 🛎️ a place to stay in Israel (roadmap 49 stage 4): a town abroad declares `hotel` / `beds` as data → the front, the lobby, her room (the window onto the walls / the balcony over the sea), the hostel, the cousin's couch; the ONE stays engine (hotel/stay.js); the next run abroad starts where she slept
import "./sem/index.js";           // 🍋 Midreshet Tequila (ci/sem): Lulu is in sem — a gated campus in Jerusalem, the office, her dorm room + bunk, curfew, class, her chessed; behind SWITCH (?sem=1)
import "./soldiers/index.js";      // 🪖 soldiers on the streets of Israel (roadmap 62, behind ?soldiers=1): pairs in olive on patrol + on post (more in Jerusalem), off-duty ones living their day, a light referee (a warning → a bench cool-down, never a fine), small scenes; two standing quietly at the Kotel's approach
import "./coach/index.js";         // 🚌 Mazel Trails: a parody intercity coach Midwood ⇄ Lakewood she really rides (a stop + a departures board in each town, the world clock, a window seat, a nap)
import "./power/index.js";         // 🎩 wealth becomes power (roadmap 58, behind ?power=1): one standing from what she owns + spends, the mayor's weekly favour, the captain's warning, her name on a plaque (the dinner, the username filter)
import "./buzz/index.js";          // 🍺 substances with a purpose (roadmap 60, behind the 18+ switch AND ?buzz=1): a drink (Charm) / too many (Nerve on foot, a hangover), "Shvitz", Bubbe's "special" brownies, the Fixer's "Zoom" — the wander + DUI stops at the wheel (⚡ AUTO is the way home)
import "./dmv/index.js";           // 🪪 the DMV + licence points (roadmap 53, behind ?dmv=1): camera tickets + driving convictions put points on her licence (fading after real days) → suspended → highway stops unless ⚡ AUTO / the coach / the Q / a friend drives; the Midwood DMV on Avenue K (take a number, window 1, the written test, the road test = the parking challenge); 🪪 in the 📱
import "./react/index.js";         // 🌍 the world reacts (roadmap 61, behind ?react=1): who she is (5 facts per group + person, from what the game counts + who saw what), situations that come to her as a person or a 📱 text (≤ 1, "not now" always), stances in a talk
import "./tamper/index.js";        // 🔌 tampering (roadmap 57, behind ?tamper=1): a junction box (the block goes dark), a hydrant (a flood), a signal cabinet (a jam), a camera lens (blind) — flags the systems already there read
import "./phonestore/index.js";    // 📱 Kumquat, the phone store (roadmap 59, behind ?phonestore=1): her phone is a model she owns (Mini → 7 → 7 Pro → Pro Max Ultra), each adds a real 📱 Map feature; cases at the Maven Bar
import "./market/index.js";         // 🛒 Glatt Mahal, the big kosher supermarket (roadmap 52, behind ?market=1): a parody Thursday-night mega-store in each town — aisles, carts + the cart joyride, samples, the sushi bar, the deli number, the line that never moves; Ima's shopping, player shops' stock runs, food on the perks engine
import "./pets/store/index.js";    // 🐾 Kvetch & Fetch, the pet store (ci/petstore, behind the pets switch ?pets=1): a papered front in each town becomes the store — bay windows with animals, the room, adopting (the animals + ctx.pets are features/pets', ci/pets)
import "./apps/index.js";          // 📲 apps on the Kumquat phones (roadmap 63; ON, `?apps=0` off): the Apps icon, the box apps run in (Pip: apps are data walked with a step budget, never eval), the SDK table, three apps (Pump Finder, Tickets & Points, Notes), the Workshop (her own apps: Try · Steps · Pip · the Book)
import "./purpose/index.js";        // 🧭 places + things worth going for (ci/purpose, behind ?purpose=1): her outfit has a LOOK (a change of clothes unseen fools the cops, people read it, fancy doors), her own kitchen cooks 🍲 Home cooked from Glatt Mahal groceries (hands or a trunk), a car's seats + trunk said on its card
import "./farm/index.js";           // 🐐 Kugel Acres (ci/farm; ON, `?farm=0` off): a farm off the highway at 4.65 km (just past Midwood) — the red barn she walks into, Yankel's stand, a pond, fenced yards, a herd on the world clock, a petting zoo, her own pen; 12 empty plots for the farmer career (ctx.farm.plots / .stand / .sold)
import "./campus/index.js";         // 🍊 Kumquat Park (ci/kumquat, roadmap 72 B; `?campus=0` off): the phone maker's corporate park at its own exit at 2.75 km (half a mile before Midwood) — the visitor lot, the plaza + Rafi's booth, the visitor centre, the keynote dome, the great lawn + the kumquat, the Rind, the atrium, the cafeteria, the lab wing; staff on the world clock; 3 plots for ci/corporate (ctx.campus)
import "./pets/index.js";          // 🐾 pets (roadmap 65, behind ?pets=1): the pet system — what she owns (one comes along), picked names, a light mood, tricks over real days, things to wear; ctx.pets + the animal kit (rig.js) the pet store + the farm build on
import "./careers/index.js";        // 💼 become anyone: careers + roles (roadmap 64, behind ?careers=1): apply at the precinct desk or the hospital reception, an exam, a uniform, shifts of real calls at doors in town, ranks, pay inside a 500-a-day cap
import "./corporate/index.js";      // 🏢 the corporate world (roadmap 72 A, ci/corporate): companies as data (ctx.corp: books a market can price), Gold Star ABA on a Midwood 2nd floor (lobby, floor, meeting room, corner office, people by the hour), the office ladder on the careers engine, the technician + BCBA work for it
import "./secrets/index.js";        // 🔦 what she finds in people's houses + the trails (roadmap 71 e–f, behind ?secrets=1): seeded finds by door + month, her choice (say nothing / tell them / the precinct / the Shmooze / the DA / the family / a cut), a raid, 📱 notes
import "./whatsnew/index.js";    // ✨ What's new: a quiet title chip for a returning player + the notes card (notes are data: whatsnew/notes.js)
import "./bugreport/index.js";   // 🐞 the tester's bug button (only after ?qa=1 on that device): one tap → a picture of the moment + the game details → GitHub's bug form, filled in
