# ci/jlm3 — Jerusalem, the owner's word (2026-12-06): the tram, the people, the Kotel plaza, things to do

## Plan (≤ 15 lines)
1. LANDING 1 — bugs. Play first, measure (a probe test `jlmtram.js`): the camera beside a passing tram (reversals, max
   jump, upright + sideways), boarding as a player, the tram's swept box against colliders + crowd lanes, Midwood's vs
   Jerusalem's street people side by side. Fix at the cause: the tram never moves her camera (stop shot only on a
   still, deliberate stand; no blocker), a long dwell (≥ 12 s, doors open) with ✋ RIDE from anywhere on the platform and
   from the bench, the board's next tram, off at the stop she picks; a clear right-of-way (kerb line + bollards, walkers
   wait at the crossings, bell + slow + a comic nudge for her); the same people as everywhere (faces + hair, Jerusalem
   clothes, some greetable with Jerusalem lines). Test `jlmtram.js` + `jerusalem.js`.
2. LANDING 2 — the look: research notes below, then stone variety, arches, alleys + courtyards + steps, rooftops, the
   hills + walls on the skyline, dusk gold, night lamps; the Kotel plaza bigger + calmer (the steps down, the view, the
   graded wall, plants, the divider, book tables, people davening) — still NO ✋, quiet camera, hushed music.
3. LANDING 3 — things to do (outside holy places), 6–8 of: Ruchie's shuk list + haggle, a tastes passport, gifts for
   home, the ramparts walk, Ben Yehuda (busker tap-along, caricature, shesh besh), the cats, a postcard; pins with
   "what you get", the concierge's tips, ONE 📱 row "Jerusalem: n of N done"; nothing pays coins. One What's New note.

## What makes it read as Jerusalem (landing 2 — research for layout + character only; nothing copied in)
Sources looked at once each (search results): the Western Wall Plaza + Jaffa Road + Jerusalem Light Rail encyclopedia
entries, the Kotel heritage site's facts page. What they and the owner's notes say reads as the city:
- ONE stone: every wall in pale cream / honey limestone, flat roofs behind parapets with the white solar tanks, arched
  windows, iron balconies + balconettes — and from above a SEA of pale blocks running out over the hills.
- Jaffa Road is a car-free street with the tram down its middle in the paving: catenary poles + wires, young street trees
  (3,500 planted along the line), stone planters, kerb lines of dark basalt; Ben Yehuda's strings of bulbs + café tables.
- The shuk: a roofed lane, produce heaped high, the stall shutters PAINTED in bright colours (shown when it's shut).
- Skyline: the Old City walls with Jaffa Gate + the Tower of David's minaret, the Montefiore windmill over Mishkenot's long
  red-roofed row, the bridge of strings at the west end, the terraced Judean hills all round (olives on the terraces).
- The Kotel plaza (~10,000 m², a low stone wall dividing the prayer area at the Wall from the plaza; the mechitza splits that
  area, the men's section the larger, on the left facing the Wall; the stairs down from the Jewish Quarter on the west; the
  arches + halls along the north side, the great arch by the Wall): huge Herodian courses at the bottom with drafted margins,
  smaller courses above, caper + hyssop in the joints, notes in the cracks; book cabinets, tables, shtenders + white plastic
  chairs; lamps; floodlit gold at night. NOT built (tone, ISRAEL.md): flags (no politics), anything above / behind the Wall,
  anything there to touch.

## Left
- Landing 1 ON MAIN. Dropped: the tram does not brake for her (the timetable is shared with friends — it rings + nudges
  instead); no soldier among the people (ISRAEL.md); the Kotel's figures stay quiet code-built ones until landing 2.
- Landing 2 ON MAIN: `features/jerusalem/look.js` (Yaffo's paving pattern, catenary, trees in grates, planters; Ben Yehuda's
  string lights; the city beyond — 1,900 stone blocks + the Old City's houses/domes + 18 terraced hills, 4 culled quarters,
  no shadows), café sets (streets.js › cafeSet: people sit ON the chairs), iron balconettes + more arches (apts.js), painted
  shuk shutters + their drums, Mishkenot's red-roofed row, the Kotel plaza 76 × 48 m (oldcity.js: the stairs down, the
  arcade + great arch, the low wall, the mechitza, cabinets / tables / shtenders / chairs, lamps, the Wall gold at night),
  its people the crowd's own (quiet, `pray`). Test `jlmlook`. Dropped: flags (ISRAEL.md — no politics); street lamps that
  really light the street at night (only their lanterns glow); the café chairs as seats (landing 3).
- Landing 3 ON MAIN (run 47699048045; Zvika's table then moved off Ben Yehuda's walking line, z −7.6): things to do (`features/jerusalem/do.js` + `dolines.js` (all words + numbers) + `sheshbesh.js` +
  `list.js`): Moti's tour (5 stops), Ruchie's shuk list (haggle, purse 60, crush prices ×1.25, eggs crack on 2 jumps),
  shesh-besh vs Zvika (18 points, 3 checkers; 300 AI games all end, ≤ 56 turns), the busker's clap-along (3 songs), café
  seats with 6 regulars + a limonana (5), the tastes passport (5), a postcard home (3) → texts at Midwood; gifts for Ima /
  Bubbe / Heshy. Led by Ruchie's text on arrival, 8 `jlm:` pins, a 📱 row "x of 7", her desk menu (`ctx.ruchieBiz`) and the
  concierge. The street blade names where she is on foot (`def.squares` + the nearest street). Skyline: the near ring of
  blocks gets window bands + parapets; the "green blocky stuff" was this city's own low trees (not a leak) — fewer, rounder,
  darker now. Budget worst (the sabich stand, sideways): 137 calls / 553k tris. Test `jlmdo`. Dropped: the cats, the
  ramparts walk, a Friday wind-down, a photo for the house (no photo engine to lean on yet).
