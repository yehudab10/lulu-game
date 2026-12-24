# 💎 The diamond jeweler on Gelt Street (roadmap 97, `ci/jewels`, `features/jewels/`, `ctx.jewels`)

The owner, 2026-12-23: "A diamond jeweler for certain jewelry she could wear could be on gelt street as well."

## Landings
1. **The shop + the pieces ON her** — Karatnik (two doors, trays, the mirror, the sigh), 31 pieces, worn on the new Lulu, today's Lulu, at the wheel, in menus, by friends; her jewelry box in the closet.
2. **People notice + the money** — greetings, Mrs. next door counts, Ima asks who paid, the doorman; insurance with small print, a loan on a piece, repair, engraving, selling back.
3. **Thieves + the crooked side** — the pickpocket wants the necklace (warned, stopped, got back), the glass stone, the man with a coat full of watches, the shop robbed through `ctx.rob`.

## How a piece gets on her (read before touching)
- `fit.js` MEASURES what she has on: rays against the triangles of her own shapes at the level she's drawn in. No piece knows any outfit; a new top, coat or hairdo works by itself.
- `forge.js` builds plain corners; `pieces.js` one function a piece; `worn.js › make` is asked by `lulu/doll.js › MAKERS` ("jw:<code>") while her one mesh is put together → **0 extra draws**, kept with that outfit's geometry.
- Stones / pearls are two more KINDs in the doll's material (5 gem, 6 pearl). No texture.
- The code ("n3e2r2") rides as a 7th field of the outfit string (`d.x.ot` / `d.ot`): older clients read six. **No server change.**
- Today's skinned Lulu: one small skinned mesh (`worn.js › hang`). The five-limb Lulu (`?look=0`, the theater's `plain`) wears none.
- Look at them: `node scripts/jewels/bench.js out.png '[{"jw":"n4e4h4","o":{"top":"jfk_silk"},"walk":3,"look":["head","neck","handR"]}]' 400` · `node scripts/jewels/stands.js out.png [pictures]`.

## Decided
- One of each piece (a second Rock is a second conversation). Rings on the right hand, middle finger: the one that isn't inside her skirt when her arm hangs.
- A hat hides what's in her hair; a scarf hides a short necklace.
- The mirror is a lens in front of her, never below her chin; the hand pieces are held up beside her face.
- He buzzes her in by himself after a moment: nobody has to find a button.

## Hand-over (2026-12-23)
**Built, ON, tested: landings 1, 2 and 3.** Files: `features/jewels/` — data · store · fit · forge · pieces · worn · show · mirror · street · shop-set · shop · box · business · rules · lines · notice · thieves · crooked · bag.
Hooks in others' files (all marked 💎 or "features/jewels"): `lulu/doll.js` (MAKERS, `geometryOf`, two material kinds), `lulu/wardrobe.js` (the jw part), `lulu/newlulu.js`, `lulu/person.js` (heavy), `clothes/wear.js`
(EXTRA, `current()`, `encode/decode`), `clothes/closet.js` (the box's button), `clothes/index.js` (`tellFriends`), `underworld/pickpocket.js` (JW).
Tests: `jewels`, `jewelsworn`, `jewelsstreet`, `jewelsrules`, `jewelsmoney`, `jewelscrook`, `jewelsthief` (each under a minute; pictures with `JEWELS_SHOTS=1 [JEWELS_UPRIGHT=1] JEWELS_OUT=dir`).

**Add a piece:** one row in `data.js › PIECES` (id = place letter + the next number) and one function in `pieces.js › MAKE`; look with `stands.js` and `bench.js`; `jewelsworn` checks it over every outfit.

**Left, if somebody wants more**
- Nobody has looked at it on a real phone. The mirror is the heaviest picture (≤ 12 k triangles of stones up close).
- The moped snatcher (heist's) still only takes coins; `ctx.jewels.thief` would fit there the same way.
- The five-limb Lulu in the theater's costumes wears none (her costume covers it).
- Art gallery / rich crimes / yacht can read `ctx.jewels.worth()` and `shine()`; an insurance fraud story belongs to `features/robbery/links.js` (Nebech Mutual), not here.
- A friend can't see her try a piece on in the mirror (only what she's bought).

**After the landing-1 review (fixed in landing 2):** a ring no longer counts as a new outfit for the cops or the van (`purpose/look.js › clothesKey`, checks in
`purpose1` 4b/4c); 20,000+ coins of jewelry gives her away; what she says at the mirror is in the card (`.jw-bar .her`), never over her face.

**Found on the way:** `together` failed about every second run: `openworld/ride.js` let a passenger out 0.6 s in when the driver's last packet still said "on foot"
(reproduced on main without this branch). Fixed there (`RIDE.sat`), and `together` now forces the race. Her computer's raid is checked for real in `jewelscrook`.

**After the landing, the same corner (friends):** a warp to a friend lines her up at `openworld/index.js › townSpot` (behind them; ahead if there's no room; never folded
back into town: that was 50 – 100 m where Lakewood's way in meets Route 9; and it faces the town's WORLD heading). `ride.js › FAR` (90 m, was 40): a driver who stopped while
her screen heard nothing for two seconds is glided back to, not snapped to. Tests: `warpspot` (every street of two towns), `qafriends` 3b + 5 + 5b (both forced; `QAF_HITS=n` loops the hit).

**Work played WELL pays (golden rule 5, the owner 2026-12-23):** the two crooked roads, coins a job (9 minutes = 134 honest; the minutes are an estimate, not a stopwatch):

| road | careful, once | careful, 15 in a row | careless | reckless | before |
|---|---|---|---|---|---|
| the coat's glass sold as real | 648 | 625 | -180 | -816 | he missed it 12 in 100, halving each time, for ever |
| a piece out of his case | 677 | 672 | 134 | -310 | 22 % of its price, worse each time, for ever |

His memory, the light, the drops and the cooling are numbers in `rules.js › N`; what differs between the players is `PLAY`. The biggest single win went DOWN (a passed watch: 4,125 -> 1,350): no papers, one drawer.
