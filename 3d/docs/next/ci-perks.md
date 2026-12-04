# ci/perks — places and property with a real use

## Plan (≤ 15 lines)
1. `features/perks/` → `ctx.perks`: timed BOOSTS as data (`data.js`), saved by real time, one quiet emoji strip inside the coins pill
   (`hud-secondary`: Clean hides it), the 📱 › 💬 Messages pinned row "✨ Boosts" lists each with time left + what it does.
   😴 Rested (one hit forgiven — driving's `damage` veto) · 🍽️ Fed (a lost heart comes back every 60 s, ≤ 2) · ☕ Coffee (+15 % on
   foot — a FAST list beside foot's SLOW) · 😎 Charm (10 % off any shop buy, ≤ 150 saved — one line in garage/buy.js `pay`) ·
   🕶️ Low profile (cops take longer to notice — law's `copLook` hook).
2. Her own home (realestate's room, added from outside on `interior:enter` + `current()`): 😴 the bed, 🍽️ the fridge = a meal once a
   real day, 📦 THE STASH (12 slots, shared by every home + a hotel room, in the save), 🚓 the HIDE-OUT (walked in with the cops after
   her and nobody right behind → `ctx.law.clearHeat`), her cars by her own home never towed (cars' towTick: one line). Ima's house
   = the weak versions (a nap, Ima's dinner → Fed short). The realtor's buy prompt says in a few words what a home gives.
   "🏠 Take me home" = realestate's existing free Go there, surfaced on the ✨ Boosts row.
3. The bar: Sol's menu (a tip for 8: a real safe lead that lands in 📱 Notes in the next town, or the first-job bonus / Velvel),
   🥂 buy the room a round (25 → Charm), 🎯 darts (3 throws; 100+ = a free round once a real day). The airport (terminal builder
   hook): 🛍️ duty-free (☕ espresso, 🕶️ aviators), 🎫 lay low (a ticket, "she was away", heat cleared, once a real day, 90),
   🅿️ long-term parking: a car left in JFK's landside is never towed.
4. `ctx.perks.stay({ place, tier, nights })` for ci/hotel + `ctx.perks.room(rt, at)` (bed / stash hotspots in its room).
5. Test `scripts/tests3d/perks.js`.

## Left
- The hotel's own calls (ci/hotel — hand-off below).
- "Her day starts at the hotel": the home start only knows town doors today (world/depart.js).
- Charm's tip bonus was dropped (no clean pay hook that isn't a coin source); Charm = 10 % off in shops instead.

## Hand-off to ci/hotel (features/hotel — don't need to read features/perks)
A room in the hotel = a night in her own home. Three calls, all safe when `ctx.perks` is missing (`ctx.perks && …`):
```js
// she pays for the room (your price, your two-press confirm) → then:
ctx.perks.stay({ place: "hotel", tier: 1 | 2 | 3, nights: 1, startAt: null });
//   → 😴 Rested (tier 1: 2 h · 2: 3 h · 3: 4 h) + 🍽️ breakfast (Fed), and inStay("hotel") until checkout (nights × 24 h).
//   startAt (optional): a ctx.home.startAt record ({ town, key, door: {x, z}, face, label }) — today the home start only
//   knows TOWN doors, so leave it null unless the hotel lives in a town's frame.
// in your room's build(rt) (the interiors engine), where her bed / closet / minibar stand:
if (ctx.perks && ctx.perks.inStay("hotel")) ctx.perks.room(rt, { bed: { x, z }, stash: { x, z }, meal: { x, z } });
//   → ✋ "😴 Sleep" (Rested, once a real day — shared with her homes' beds), ✋ "📦 Your stash" (the SAME 12-slot stash her
//     homes open), ✋ "🍽️ Eat" (Fed, once a real day). Any key may be left out.
// she walks into her room with the cops after her (your door code knows if one was right behind her):
if (ctx.perks && !copRightBehind) ctx.perks.hideout();   // → law's clearHeat: the chase / fugitive stretch end
```
Make it visible where she pays: one line on the room card, e.g. "😴 rested · 🍽️ breakfast · 📦 your stash · 🚓 nobody follows you up".
