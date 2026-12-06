# ci/tamper — roadmap 57: 🔌 TAMPERING (features/tamper, id `tamper`, behind SWITCH.on = false / ?tamper=1)

## Plan (≤ 15 lines)
1. Sites = data from the town plan (stable ids `town:kind:lx:lz`, same on every screen): a grey JUNCTION BOX at mid-block kerbs, a red HYDRANT near corners, a SIGNAL CABINET + flashing beacon at avenue crossings (priority × side street), the cameras' own poles. 3 InstancedMeshes (+ 1 for the beacon lamps) per town.
2. ✋ (`ctx.foot.addSpot`, only close + stopped) → a HOLD (input.interactHeld, a ring fills; `ctx.foot.script`, pose 12 reach) → a FLAG { kind, site, town, lx, lz, r, a, b } on the world clock. rules.js = pure: cooldown per site, 3 a real day → "the crew guards the boxes", never past `b`, nothing pays.
3. DARK (box): town lamps' pools + halos in r hidden, the lit-window clusters in r get a dark material (one-line `ctx.town.built` getter: town/index.js), cameras in r blind, a house visit in r: hush × 0.6 + the cordless is dead (one-line hook "homesVisit" in homes/house.js ~187), law `copSight` (cops.js:350) false past 22 m at night for her in r + `copLook` (cops.js:344) × 0.7; neighbours with flashlight cones on porches for 60 s (they SEE her → identified).
4. FLOOD (hydrant): spray + a water sheet + kids (summer) / an ice sheet (winter, seasons by month): every traffic car + cop + her car crawl in r (speed clamp after the traffic tick, no traffic hook needed); copLook × 0.75 there.
5. JAM (cabinet): the beacon goes all-red; cars approaching the node are held (one let through every 6 s) → a queue; cops in it crawl too; her car crawls in r; on foot she walks between them.
6. BLIND (lens): one-line hook "camBlind" in cameras/index.js `live()` (~163) + a smear on the lens; doing it in front of the lens = her photo → identified.
7. Crew = a `ctx.repairs` recipe per kind (van + worker, fixed exactly at `b`; earn's "lend the crew a hand" works on it as on any repair). Identified → `ctx.cityhall.tax.addLine("fee", …)` repair bill. A cop who SEES it (law.copSees / the town patrol) → a foot chase with its own charge (`ctx.law.addCharge`: TAMPERING WITH CITY PROPERTY, UNLICENSED SPRINKLER OPERATION).
8. Wrong: box ZAP (frizzy hair 40 s, sparks, she staggers), hydrant knocks her back, cabinet door won't shut + beeps (cops look faster there), lens spray back in her face.
9. Multiplayer: a flag rides the relay's room notes (`ctx.mp.note` key `tp:<site>`, ≤ 3 a real day per player, the streets hydrant pattern) → friends see the dark block / flood / jam / smeared lens; offline = local.
10. Off: Dina, abroad (ctx.region), Shabbos / Yom Tov / quiet days (seasons.day()), the tutorial. Gossip: ONE quiet 📱 inbox row from a neighbour the first town visit.

## Hooks touched
(filled in as built)

## Left
- Landing 2 (decoys and people)
