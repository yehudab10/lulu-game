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

## Hand-over
(kept current at the end of the file's work)
