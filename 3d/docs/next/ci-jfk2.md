# ci/jfk2 — JFK: fewer people, a gate you can find, the jet bridge (owner, 2026-12-06)

Plan (decided after walking it in screenshots):
1. People −10 % (60 → 54): the board reader in front of the departures board, one Kugel Air + one El Oy line-stander in
   front of the counters, one landside walker, one gate sitter on the front row, one food-court eater; the family's lap
   moves off the security → passport → gate walkway (z −3.9 → −1.0). The TKA / passport lines (gameplay) keep theirs.
2. The gate: hanging wayfinding signs (↑ PASSPORT CONTROL · GATE 18 lit) at the airside entrance + by the food court,
   a TKA departures board there with HER row lit (status from TK.status — the 📱 row's data), the hall's gate board shows
   HER flight + the group now boarding, a 4-sided lit "18" lantern over the podium, a lit podium front, a short rope lane,
   the jet-bridge DOOR in the end wall (open, the tube painted behind it, the frame pulses when her group is called);
   the "go here" marker = openworld's beacon look (marks.js) at the next step of the status line; one calm camera look
   (rt.focusAt) toward the gate when her group is called; the agent's call stays one bubble.
3. The jet bridge = its own small code-built room `tkaBridge` (abroad/bridge.js, interiors engine, like the cabin):
   a sloped ribbed tube, windows onto the apron + the plane's nose, the accordion end, 3 passengers with bags shuffling
   ahead (≤ 20 s), the plane door + the attendant's one line → the cabin. `ctx.abroad.boardVia(rt, opts)` is the ONE entry
   (JFK, Ben Gurion; business / the private jet later). Arrival reversed (out of the door, up the tube) if cheap.
   Its own lens on the tube's axis (no wall clipping, no pumping). Friends: SHARED.tkaBridge = the flight (free).

Left: (kept current below)
