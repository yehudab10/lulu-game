# ci/jerusalem — Israel stage 2: Jerusalem (roadmap 49)

## Plan (≤ 15 lines)
- DATA (`town/towns/jerusalem.js` + `-lines.js`, `region: "il"`, not on the highway ROUTE): a small grid — Yaffo St (x 0) is the
  spine west → east (local +z), Agrippas / HaNevi'im beside it, Kiach · Machane Yehuda (the shuk's lane) · Strauss · Ben Yehuda ·
  Shivtei Israel across, David St inside the walls. No cars at all (`traffic: {}`, no parking lanes, no stop signs).
- SKIN (engine reads data, no fork): `paving: "stone"` (stone pavers + pale slabs instead of asphalt), `lines: false` streets,
  `noStops`, `faceKinds` (stone apartment blocks + stores along faces), `tintsFor` (Jerusalem stone, flat roofs), `fkey`
  "stone:" → facade.js limestone courses, `blade` Hebrew + English street plaques, skyline in stone with solar heaters,
  `crowd` mix for homes' crowd, `spots` for people. Hebrew lines draw right-to-left (kit.js drawLines).
- LIGHT RAIL: rail.js `level: "street"` — no berm / bridges / houses: rails in the paving, an island platform + shelter per stop,
  a code-built two-car tram; west end runs off behind the skyline, east end is a terminus (the two trams' timetables paired).
  `useit/station.js` reads `def.rail.ride` (labels, lines) + each stop's own board / bench, and ✋ RIDE names the next stop.
- CODE-BUILT (`features/jerusalem/`): the shuk's covered lane + stalls (merged, 1 atlas), 4 buys through the shops kit
  (GOODS/STOCK rows added at import) → ctx.perks; vendors (spawnPerson) with lines; Friday crush / Shabbos shutters by
  ISRAEL'S clock (`ilClock.js`: NY + 7 h — exported for stage 1); Jaffa Gate + the walls + Tower of David, the Old City walk
  (David St, arches, steps), the Kotel plaza (quiet: no ✋, sound down, one line of her own); windmill + bridge of strings far.
- Region: `region.js` › `regionNow()` = `ctx.region` when stage 1 has set it, else `?abroad=il` → "il". `?abroad=il&town=jerusalem`
  puts her on foot in Jerusalem after ▶ PLAY. Pins (📱 Map) with "what you get" for the shuk / tram / Ben Yehuda, none for the Kotel.

## Left
- (filled in as batches land)
