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
Added (one line each, minimal):
- `3d/js/features/town/index.js:1123` — `get built()` on `ctx.town` (the built town's lamps / pools / halos / clusters; read-only).
- `3d/js/features/cameras/index.js:163-164` — hook `camBlind` (cam) folded into `live()`; `:509` `ctx.cameras.sees(i)` (tests + tamper).
- `3d/js/features/homes/house.js:188` — `runHooks("homesVisit", V)` after a visit starts (tamper: `V.hush`, `V.noPhone`).
- `3d/js/features/town/life.js:602` — `patrolSees` asks hook `patrolBlind` (p) (landing 2: the noise call, a car alarm).
- `3d/js/features/storefronts/index.js:274` — `packGlow` asks hook `shopDark` (facade); `:450` `ctx.storefronts.relight()`.
- Read, not changed: `homes/crowd.js` › `C` (the porch-light Points, the homes' doors, the crowd's `lookAt`).
Used as they stood: law `copSight` (`law/cops.js:350`), `copLook` (`law/cops.js:344`, `copMul`), `ctx.law.addCharge` /
`copSees` / `ctx.foot.startChase`, `ctx.repairs.add`, `ctx.cityhall.tax.addLine`, `ctx.mp.note` + `mp:note`,
`ctx.town.addDriver`, `ctx.foot.addSpot` / `script`, `ctx.houseitems.bag` (the spray bottle), `ctx.seasons.day()`.

## What's New note (ready — goes into `features/whatsnew/notes.js` the day the switch flips)
```js
{ id: "tamper", date: "<the day>", kind: "small", emoji: "🔌", title: "Mess with the block",
    text: "Flip a junction box and the whole block goes dark. Open a hydrant, jam the lights, set off a car alarm. Don't get seen!" },
```

## Landing 2 (decoys)
- Built: 🚗 the car-alarm kick, 📞 the noise complaint.
- Dropped: 🍕 the pizza decoy (no ordering in the game to hook — a new system); 🗑️ a dumpster / hedge hide (features/roll's
  🌳 HIDE is already that mechanic — reuse, not a second one).
