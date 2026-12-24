# 🛖 The bunker, and living forever — plan + hand-over (roadmap 101, `ci/bunker`)

The owner (2026-12-23, about the list of what the obnoxiously rich do): "Choose from your list what to do if all. And then send out
as many agents as u want to do them with all the rules of immersion."

`3d/js/features/bunker/` · service **`ctx.bunker`** · switch `data.js › SWITCH` (`?bunker=0` off) · nothing in Dina's mode · on Shabbos /
Yom Tov nobody sells, nobody drills (her own hatch still opens) · only sinks (golden rule 5) · she can always climb out.

**The joke:** nobody ever says what is coming. It is called IT. Mendy Unterman believes in IT with his whole heart and has never once
been able to say what IT is ("If I knew, would I sell hatches? I'd sell IT."). No war, no attack, no illness, no country: rich people's fear.

## Steps (each lands finished and ON)
1. **LOWER LAKEWOOD** ("a gated community; the gate is on top"): a glade in the pines on Route 9, first thing on the right driving in.
   Mendy, his trailer, plots with neighbors' periscopes that follow her, the show bunker with everything in it. She buys plot 4 new, or
   from Zalmen at the tree line, cheap: it comes with a Mr. Pfeffer in it. She climbs down for real; round door; the room grows as she
   buys: the wall of canned kugel, the periscope (it sees Mr. Fleisher's garbage), the cellar (grape juice), the cinema (one film), the lane.
2. **THE GUEST LIST:** eleven beds, one is hers. The clipboard; name plates on the beds; who she left off finds out (door, shop, Ima's
   table); bribes; Getzel sells his place; Ima brings a cousin.
3. **THE DRILL AND THE FALSE ALARM:** a played evening: eleven people, one bathroom, rules on the wall. It's Mr. Fleisher's leaf blower (the
   periscope would have told her). Three won't leave.
4. **LIVING FOREVER:** the clinic with a waterfall in the lobby, the rival, the ER doctor who is not impressed, 23 again.

## Decided
- **The lot takes no house:** a glade in the woods beside Route 9 (`lakewood.js › glades`; the trees' dice are thrown as before and the ones
  in the glade left out, so nothing else in town moves and nobody's front door changes).
- **Her bunker is her own copy** (like her house): friends see her walk up and climb in, not the inside.
- **One bathroom.** It is never for sale. Mendy: "It's a design choice."

- **The clinic means well** (the miracle cure and the retreat are `evil`'s): nothing in it does anything, everybody in it believes a bit, nobody is sick,
  nobody is laughed at for being old or for a face. It's soup.
- **Two days = two days she plays**, by realestate's `today()`. The face is her model's own (new Lulu); on a device with the old body only the speech is stiff.

## Status / hand-over
- 2026-12-23: steps 1 + 2 on main. Steps 3 + 4 built, ON, played by tests, looked at upright + sideways.
- Look at any corner of the bunker: `BUNKER_IN=show|new|used BUNKER_LOOK="x,z,heading;…" BUNKER_JS="…" SMOKE3D_ONLY=bunkerlook node scripts/smoke3d.js --shots` (its header).
  The clinic: `SMOKE3D_ONLY=bunkerforever node scripts/smoke3d.js --shots`, `BUNKER_UP=1` for upright.
- Test knobs: `ctx.bunker.debug` (`SV`, `LS`, `FS` = the three saves · `F.holy`, `Still.FF.holy` = is it Shabbos · `reset()`).
- Where the words are: `data.js` (Mendy, Zalmen, the parts), `people.js` (the list), `drilldata.js` (the evening), `fdata.js` (the clinic), `connect/tales.js` (what people tell later).

## Ideas left
A second film · an evening with another false alarm (a row in `drilldata.js › INCIDENTS` is a small thing in it, not a new evening) · her tenants asking to rent a bed ·
Dr. Shtern's own office · on the old body a face that holds still.

## Not tested
A real phone or a real controller (only emulated) · two live players at the lot.
