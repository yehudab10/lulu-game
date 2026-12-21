# ci/thieves — fighting back against pickpockets and thieves (roadmap 80)

The owner (2026-12-21, plays on a phone): a pickpocket "could come out of nowhere and just take their coins, and then
they have to chase them down" — make it a moment she can win several ways, or avoid; chasing optional.

## The thieves that take something from HER (the list, made first)
| thief | where | today |
|---|---|---|
| 🫳 the pickpocket | `features/underworld/pickpocket.js` (on foot, highway verge / town) | walks up, bumps, lifts ~12 % (≤ 30), runs; ✋ TACKLE / a roll into him / 📞 Call app › Shomrim; escaped → his mother sends it back later (+2) |
| 🛵 the moped snatcher | `features/heist/snatch.js` (stopped in the car, or walking) | a WARNING beat (honk / drive off / ✋ clutch the purse), else grabs ≤ 12 % (≤ 45) and zooms; catch → back + bonus; lost → gone |
| 🚗 the car thief | `features/heist/snatch.js` (her parked car, highway) | tries the door; she runs back → he bolts; else drives off; never for good (ditched / beacon) |
| 📦 the porch pirate | `features/crime/porch.js` | steals NEIGHBOURS' packages (not hers): report / foil / ignore / join — already has ✋ TACKLE, BONK, Shomrim |
| (the beach gull) | `features/interiors/beach.js` | takes her ice-cream cone — a gag, left alone |

The bank already keeps account money out of reach (`features/bank` — pickpockets take only her pocket; test `bank`).

## Slices (each lands on main on its own)
1. **The tell + the reaction row + roll away + a call that brings the coins back** (`underworld/pickpocket.js`, new
   `underworld/react.js`): he TAILS her (👀 over him, a neighbour's "watch your bag!", his footsteps; Lulu notices) → at
   arm's length a WINDOW (`TUNE.pickpocket.window`) with a big row under the thumbs: 🤸 ROLL AWAY (a real roll, aimed
   away; he grabs air and stumbles) · 👜 HOLD THE BAG (she hugs it; he bounces off) · the prop in her hand (houseitems'
   BONK on him: its own animation) · 📞 SHOMRIM. Walking off also works. Missed → the theft, and the row stays: 📞
   SHOMRIM (they say it takes a moment, come, catch him and Moishe walks the coins back to her — ALL of them), 📣 STOP
   THIEF (a grown-up nearby sticks a foot out), the prop, or the chase (still fastest). Keys / pad: the roll button, ✋, the
   item button; 1–4 on keys.
2. **Props** — every carried thing its own answer + animation (most already exist as houseitems BONK kinds; the
   lampshade's "lamp", the chicken's squeak); a thief who SEES a swingable thing in her hand may pick someone else.
3. **Keeping them off her** — the rate (SPAWN, before/after), thieves who learn (pass the word after she's stopped a few,
   come back if she goes soft / flashes money), a zipped bag / money belt at the clothes shop, her dog barks first, a teller
   / Ima says the bank keeps it safe.
4. **The others, lighter** — the snatcher (a 📞 that returns it; the row), the car thief (a tell + a call).

Money: stopping a thief gives back what he took; the only extra is the existing `TUNE.reward.tackle` (4) for her own
tackle; no new coins. No caps / hidden cooldowns. No settings toggle added (the old Settings › 😈 Bad guys stays as it is).

## Status (2026-12-21)
- **Slices 1–4 built** (test `thieves`: a finger on the buttons on its side + upright, keys, pad; pictures
  `3d/docs/qa/thieves-*`). The window: **2400 ms** of game time (`TUNE.pickpocket.window`; the snatcher on foot the same,
  `TUNE.snatch.warnFoot`). Buttons ≥ 72 px tall, measured clear of the stick / ✋ / roll / jump / the top band.
- **Rates (Normal):** before — on foot a pickpocket every ~232 s of eligible walking (the shared gap 150–260 s + retries,
  roll 0.6) ≈ **one every 3.9 min**. After — `SPAWN.footGap` 300–480 s + retries ≈ **one every 7 min** with a clean name;
  after ~3 stops ×0.13 → **about one an hour** until her name fades (halves every 2 real hours); a pocket over 400 coins
  tempts them back (×(1 + (c − 400)/400)).
- **Left / not done:** the car thief already has a tell (the banner + he bolts when she runs back) and never keeps her car
  (ditched, beaconed) — no row added; the porch pirate steals neighbours' packages, not hers (it already has ✋ TACKLE,
  BONK, Shomrim); an Ima line about the bank (the tellers already say it); the dog's bark isn't in the test (pets needs an
  adopted dog walking with her — worth a `pets` test step); the old Settings › 😈 Bad guys (Off/Rare/Normal/Often) is
  untouched (rule 14 would have it go; the owner's call).
