# ci/phonestore — roadmap 59: 📱 the phone store, security + hacking, the feds (features/phonestore, id `phonestore`, behind SWITCH.on = false / ?phonestore=1)

## Plan (≤ 15 lines)
1. (a) THE STORE: KUMQUAT (a parody fruit — its own name + look, never a real mark) opens at Midwood's Kings Hwy front that already says "KINGS HWY SAVINGS BANK — NOW A PHONE STORE, coming soon" (storefronts NAMED row → `reserved: "phonestore"`; till the switch is on it stays "coming soon"; no other front changes).
2. Out front: a lit window display (phones on white tables) + the kumquat logo over the door — ONE merged mesh, one canvas texture, built only while she's in Midwood.
3. Inside (interiors engine, code-built like storefronts/room.js): a white glass box, two long pale-wood tables of phones on stands, the logo wall, the MAVEN BAR at the back with a Maven (a person, the shops kit's bell / look-up / bye).
4. ONE table `PHONES` (data.js): Kumquat Mini (her phone today — free, always works, keeps EVERY app) → Kumquat 7 (📷 speed cameras on the 📱 Map) → 7 Pro (🚓 cops near her on the 📱 Map) → 7 Pro Max Ultra (🚗 Find My Car on the 📱 Map: her parked car + where her other cars are). Each tier keeps the ones below.
5. A table → the shops buy card (tiles = PHONES; price shows the trade-in: the phone in her hand is worth 30 % of its price OFF, never coins); the Maven Bar → CASES (colours, a few coins each, owned once, switch free).
6. Her phone shows it: the handset's frame takes the model's finish + front (bezel / notch / island) + the case colour; her 3D phone in the car takes the case colour.
7. The Map layers are a small additive list in pins/map.js (`TOWN_LAYERS`) — drawn only when the 🗺️ is opened (no per-frame cost); cops come from one new read-only `ctx.law.near(r)`.
8. Coin sink only (golden rule 5); nothing she has is taken away; Dina's mode: nothing; abroad: the store is Midwood-only, her phone works everywhere (Map layers follow the town she's in).
9. Party / multiplayer: the store is the world (everyone sees it); her model + case are her own (not sent — nobody can see inside her pocket).
10. Test `scripts/tests3d/phonestore.js`: the front, ✋ → the room, buy with trade-in (coins exact, never < 0), the Map layers, the case on the handset, switch off = coming soon. Screenshots: front, room, the card, the Map.
11. Landing 2 (b) 📡 the Kumquat Remote: a 📱 app on a 7+ — tamper's camera / light box / junction box from across the street, a LOCK each (`HACK`) her tier must meet, a drawn timing ring + City Hall's trace bar (a better phone traces slower = security); in = tamper's flag (`via: "phone"`), traced = its bill. Landing 3 (c) the feds — a made-up bureau.

## Hooks touched (small, additive)
- `features/storefronts/data.js` — the "KINGS HWY SAVINGS BANK" NAMED row gains `reserved: "phonestore"` + `open` (KUMQUAT); `assign.js` uses `open` only while `ctx[reserved].on`.
- `features/heist/bank.js` › `TOWN_INTERIORS` + "phonestore" (else the town is left when she walks in — she came back out on the highway).
- `features/pins/map.js` › `TOWN_LAYERS` (drawn over the town map, under her arrow).
- `features/law/service.js` › `law.near(x, z, r)` (read-only: cop cars + parked traps near a point).
- `features/journey/phone.js` › `caseTint` (the GLB's `PhoneCase` material takes her case's colour).
- `features/together/rooms.js` › SHARED `phonestore: () => "midwood"`.
- `features/tamper/index.js` (landing 2) › `finish(site, { via: "phone" })` skips who-saw + going wrong; `ctx.tamper.check(id, {via})`, `ctx.tamper.traced(id)` (bill + cooldown, no flag); `raise` with `via: "phone"` needs nothing carried.

## What's New note (ready — goes into `features/whatsnew/notes.js` the day the switch flips)
```js
{ id: "phonestore", date: "<the day>", kind: "big", emoji: "📱", title: "Kumquat is open",
    text: "The phone store on Kings Hwy is finally open. Trade up your phone and it does more: speed cameras, cops nearby, find your car." },
```

## Left
- landing 1: CI on the branch → main → look → switch on + the note
- landing 2 (b) 📡 the Remote: built + local test green (screenshot `remote`) → CI → main
- landing 3 (c) the feds
