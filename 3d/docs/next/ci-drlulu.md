# ci/drlulu — DR. LULU, NO LICENSE + THE BOSS WON'T WAKE UP (roadmap 115; the shared plan is DARK.md)

## HOOKS (for ci/weave and the others)
**Events** `drlulu:face { q 0–1, v wow|good|ok|bad|awful, kind ""|hide|half|famous, name, fix }` · `bossnap:done { co, how love|fine|caught, picks, dinner, name, sir, company }` · evil's own for the shop: `evil:open|dial|end { id: "faces", … }`. **Stats** `drFaces`, `drGood`, `bossNaps`.
**API** `ctx.drlulu { on, wear(person, face, { rows, colors, template }) → { set, drop }, make({ chin: [a, b], … }), pack, unpack, faces() → everybody out there: { id, name, key, colors, f, q, v, mood, days, kind } }` · `ctx.bossnap { on, sponsor → the company's name or null }`.
**Ends** Dr. Lulu: evil's five (raid, mob, sold, closed, sorry); her people keep their faces after all of them. Fleck: hidden / told on (`S.st.hide.told`), then `ctx.gone` id `drlulu:fleck`. Dr. Fine: matched (the Board backs off) / not. Goldie Glick: walks about as Lulu. The boss: loved it / puzzled / found out; a day later he has read it.
**Saved** `lulu3dSave.f.drlulu { faces: [[id, seed, kind, 20 letters, rows, dial, day, q 0–100, met, sent]], n, good, best, st, coat }` · `f.bossnap { co: { <company>: { day, n, how, good } }, dinner, letter }` · the open shop is evil's `runs.faces`.
**Charge** `FACES WITHOUT A LICENSE (CLAY)` (the town's, not federal). **Clothes** `dr_coat`.

**Slice 1, Dr. Lulu.** Stands on `features/evil`'s front engine: one more row in SCHEMES (`faces`): Gesheft's key, the sign, the dial, the till, the notebook (the Board of Faces), complaints, five ends, court, phone. Evil gets ONE new hook, `X.beat` (a scheme whose money comes from her hands, not from time), plus fallbacks for what a scheme draws/says itself. No second front engine.
1. `features/drlulu/clay.js` (pure): a face = 10 zones × 2 numbers (chin, ears, eyebrows, forehead, cheeks, hair, smile) = 20 letters in the save. The same function bends the real head's vertices in the chair, in the street and in the customer's picture. Nothing in the middle of the face can be touched: there is no zone there.
2. `chair.js`: the customer sits, the picture hangs from the lamp (the same head, bent to what they want, photographed). Finger / mouse / stick: grab, pull. Clay pulls its neighbours along, warms up under her hand and sags, the customer sneezes. She judges by eye; no meter. A mirror, a verdict, the till.
3. `rules.js` (pure): how close → what they pay, who tells whom; clay costs money; greed = extra eyebrows nobody asked for + cheap clay that droops over days. `PLAYERS` sim: careful a good living, careless about even, greedy loses → money-benchmark.
4. `walkers.js`: everybody she made is kept (name, look, 20 letters, day; the oldest go) and 2–4 of them at a time walk the avenue for weeks, one draw each; they greet her, others talk about them, bad ones come back.
5. Stories, each a customer: the famous one who wants to look like Lulu · the one nobody may recognize (his people come asking; `ctx.gone?.add`) · Dr. Fine, who has a license: one face, half each.
6. `ctx.drlulu { on, wear(person, face), blank, faces(), debug }` for the others (a new chin for the late Lulu).
**Slice 2, the boss.** `features/bossnap/`: in the Kugelman Building / Gold Star. He says "four days", he's out, he snores, he's fine. Her hands in his sleeves (stick / finger = an arm each), the nod on a string of his tie, the voice, the pen, the coffee, the elevator; a table of people who want to believe. What he "decides" goes through `ctx.corp.effect` into the books, and the market hears it like everybody. He wakes up: loves it / finds out / she does it again.
**Lines.** No word or picture of the one thing DARK.md forbids; no cutting, needles, blood, bodies; grown-ups only; shut on Shabbos; not in Dina's mode; solo.
## Hand-over (2026-12-24)
Both slices are built, ON. Evil got small optional hooks for a scheme that brings its own things (ARCHITECTURE › Dr. Lulu); `lulu/npc.js` got `ownBake` (one person's own figure).
## Left
- **Friends (DARK.md › one world):** both slices are solo; a friend beside her sees nothing broken. Next slice: 8 = a friend on the bench or in the chair (it washes off), her front seen by others; 10 = one is the arms, the other the voice.
- The other branches' ends of the calls: a chin for the late Lulu (`ctx.drlulu.wear` works on lib_people grown-ups, not on Lulu's own model), `ctx.bossnap.sponsor` for the dinner, Nebech insuring the hands.
- The boss with somebody else in the room (friends): solo, a friend sees him sitting there.
- A wide sheitel in clay reads as a bonnet; the times a face / a meeting takes in the benchmark are estimates.
