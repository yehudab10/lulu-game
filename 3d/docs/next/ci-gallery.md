# 🖼️ The overpriced art gallery in Manhattan — plan + hand-over (roadmap 96, `ci/gallery`)

The owner (2026-12-23): "An overprice art store actually sounds great to be in manhattan where she can actually buy them and
put it in whatever places she owns she wants to put it in."

`3d/js/features/gallery/` · service **`ctx.art`** · switch `data.js › SWITCH` (`?gallery=0` off) · nothing in Dina's mode ·
shut on Shabbos / Yom Tov (her own walls at home are never shut).

## THE CONTRACT — "my feature has walls she owns" (for `ci/yacht` and anybody else)

**If your place is a room on the interiors engine (`defineInterior`), this one call is all there is to do.** Walls and floor
spots are FOUND in the room by themselves (rays against what you built): declare no walls, no hooks, no positions.

```js
// once, at boot (guard it: ctx.art may be off)
ctx.art && ctx.art.addPlace({
  id: "yacht",                                     // yours, unique
  room: "yachtSaloon",                             // the interior's id (or an array of ids)
  key:  rt => (iAmTheOwner() ? "yacht:saloon" : null),   // WHICH place she is in right now, a stable string that survives a
                                                   //   save; null = not hers at this moment: nothing hangs, nothing is offered
  list: () => (ownsIt() ? [{ key: "yacht:saloon", name: "the yacht" }] : []),   // every place of yours that is hers TODAY.
                                                   //   Art hanging under a key that is not listed any more goes to STORAGE by
                                                   //   itself and stays hers (sold, repossessed, towed: nothing is ever lost).
                                                   //   A key starts with your id and a colon ("yacht:…"): that is how the gallery knows whose it is
  // all optional:
  crate: rt => ({ x, z, ry }),                     // where the movers put it down (else: a free spot by the door)
  avoid: rt => [{ x0, x1, z0, z1 }],               // where nothing may stand / hang (a wheel, a hatch)
  guest: rt => ({ key, pieces }) || null,          // a FRIEND's place: the pieces her client told us about (see "Friends")
});
```
- `ctx.art.on` · `ctx.art.owned()` → `[{ uid, id, title, artist, kind: "wall" | "floor", w, h, paid, place: key | null }]` ·
  `ctx.art.at(key)` → the ones hanging there · `ctx.art.worth(key?)` → coins · `ctx.art.places()` → every place that is hers.
- **Not an interior** (a deck in the open world): `ctx.art.mount(group, key)` draws what hangs under `key` into your group, in
  your group's own metres, and returns `{ refresh(), dispose() }`. Hanging there by hand needs a room; tell this session if you want it.
- Events: `gallery:bought { id, price }` · `gallery:hung { uid, id, key }` · `gallery:down` · `gallery:sold` · `gallery:stolen` · `gallery:storage { key, n }`.
- A theft story of yours: `ctx.art.steal(key, { by })` → `{ uid, id }` of the piece that is gone, or null (it opens the gallery's own story: a clean square, the calls, a way back).

## What stands where
Broadway, west side, between Pine and Canal St (block `0,2` east face, a `clearings` gap with `use: "gallery"`): a white box
squeezed between towers, one enormous window with one potato in it. The jeweler (97) is on Gelt Street; the works lot is across Broadway.

**NU.** — that is the whole name. Mr. Anatole Nu ("it's pronounced *new*. No, it isn't") behind a desk too high to see over; Anshel
Nussbaum from Avenue L when he's surprised.

## Decided
- **Walls are found, not declared.** She carries the piece; it shows on the wall she faces, fitted, before she says yes. ✋ = "here":
  the lens squares up to the wall and the piece follows her thumb / the stick / the mouse. ✓ hangs it.
- **One texture + one mesh for the pictures of a room, one for frames + sculptures, one for their light** (an atlas made for the room she
  is in, at the size her device deserves). Nothing of it exists until she's in such a room.
- **Ima's house: no** (it's temporary; decor's rule). A tenant's house: no (it's their home). Both said by a person / Lulu.
- **Prices**: what a piece is worth to her = what she paid × the news about its artist since. The news is a fair coin (expected change ≤ 0),
  every sale costs a cut, so no way of timing it is a faucet: `rules.js`, proven by the test `galleryrules`.
- News comes with the days she PLAYS, not while she's away.
- What she sees never costs a pop-up: the critic is in the Shmooze, a letter is a letter, people say it.

## Steps (each landed finished and ON)
1. ✅ The gallery, the pieces, buying, the two movers, hanging in every kind of place she has today (houses in both towns, the
   four residences, her shops, her office). The bench. The contract.
2. ✅ Fashion: the critic, openings, selling (his cut, the rival collector), the banana kugel gets eaten, visitors at home have
   opinions, friends who visit see it.
3. ✅ The crooked side: the forger, the fake in the van, the theft, the insurance man who really looks.

## Status / hand-over
- 2026-12-23: steps 1 + 2 + 3 built, ON, tested (`gallery`, `gallery2`, `gallery3`, `galleryrules`; pictures `gallerylook`: `GA_SHOTS=1 GA_AT=room,view,slip,opening,tully,crook,home,carry,pent,shop,office,loft,street`,
  `GA_UPRIGHT=1`), looked at upright + sideways.
- 2026-12-23, after the landing (94b75c32): the opening's guests stand in the middle of the room, not at the door · **the crooked side pays when it's played well** (the owner: money jobs that lose on average "are too
  strict"): three players in `rules.js › PLAYERS`, held by `galleryrules` (careful clearly ahead, careless about even, greedy loses) · the nail an insured piece leaves, so a claim from another address can be played at all.
  Buying + selling honestly stays a rich person's folly (0.864 at best); the critic's envelope stays a gamble at 0.99 less its 1,200 (it scales with the picture, so it may not average over 1).
- Known, on purpose: no hotel suite and no mayor's office as places (both are corners of a bigger room: a `key(rt)` by where she stands would do it) · a friend sees her walls only while she is home · Ima's house no.
- Ideas left: an artist who paints HER; a second hanging (new pieces: a row in `data.js › PIECES` + `PAINT` / `SOLID` + a place in `room.js`); the yacht's saloon the day `ci/yacht` calls `addPlace`; the
  jeweler's thieves could use `ctx.art.steal`.
- Not tested: a real phone or a real controller (only emulated), two live players on the relay (the friend's walls are tested with a made-up peer).
