# ci/hungry — THE RICH PEOPLE'S GAME (roadmap 114) · `features/hungry/`, `ctx.hungry`

## HOOKS (for `ci/weave` and anybody else)
- **API** `ctx.hungry`: `on` · `enter(at?)` · `cur` (a copy) · `last` { how, day, gone: [{ id, how, at }], trust, soup, vote, seed } · `chapter` (0, 1 = the first evening sat through) · `debug.stage(step, { gone, trust, sp })`.
- **Events**: `hungry:begin` · `hungry:step` { step: arrive | thirteen | soup | parlor | spoon | after } · `hungry:soup` { out, why: low | full, took, gave: [ids] } · `hungry:spoon` { how: slip | tray | own | seen, who?, by? } · `hungry:vote` { out, hers, n, spoon } · `hungry:gone` { id, how, name } · `hungry:done` { how, n, a, b, gave, own, planted }. Stat `hungryEvenings`.
- **Ends of the story**: `won` · `dessert` (evening two). **Ends of evening one**: `interval` (the envelope, once a save) · `excused` (the napkin chute) · `left` (paid for a coat).
- **Saved** (`store("hungry")`): `cur` { step, seed, gone, trust, soup, sp, vote }, `ch`, `paid`, `n`, `last`, `wait` (the day after), `back`.
- **People**: `ctx.gone` rows `hungry:<id>` (edna, tannen, shmelke, lazer, tamar, malka, rivka, krantz, perel, nochum, zelnik; Mr. Abish never) at the place `seconds`; Zelnik at `tlv-corn` from the next played day.
- **Power**: rung 3 and up, Mr. Swain has a white card for her (the guest's side, slice 3); from rung 2 Perel knows her. **Who she owes**: `ctx.bank.debt`.
- **For friends later** (up to four at one table): `rules.js` is pure and everything random comes from `cur.seed`; a round is inputs → result (what each poured / gave; whom each points at), so the host collects the inputs, computes and sends the result, and anybody can take over from `cur`. To widen then: `LULU` is one id today (`order`, `votes.hers`, `trust` need one per player), and `seatOf` one foot of the table. Mr. Swain's spot comes from the town's plan, the same for everybody; the house is a private room.

## The plan
1. **The house is called SECONDS; its sign says NOBODY LEAVES HUNGRY** (later the last bulbs go out: NOBODY LEAVES). Mr. Swain, a silver dome in his hand, stands by the pizza place: "You look hungry." Broke → a chair at the table; rich (`ctx.power.rung` ≥ 3) → a white card, as a GUEST; in between she may lie to him.
2. **Twelve grown-ups with a bib each** (`data.js › CAST`): name, face, what they owe, how they play; they remember (`trust`), look at her, follow her finger or don't. Loser's words: "Thank you for coming. You are excused."
3. **Behind the glass** people in evening clothes eat and never stop. Whoever vanishes turns up there, at the back, in a tailcoat. Nobody says so.
4. **Rounds** (hands, people): 0 thirteen at the table · 1 THE SOUP (she pours; the emptiest bowl goes; two empty bowls = the fullest goes) · 2 THE SPOON (it's in HER pocket: slip it, tray it, own up, lie; everybody points at once) · 3 CARRY (the soufflé hall) · 4 ONE DESSERT, TWO FORKS · 5 THE TOAST (say something true).
5. **Vanishings**, never one twice: silver dome · sugar tongs · rolled in the carpet · trapdoor · lights out, his hat on a coat stand · dumbwaiter · mailed · the lake of cholent · a door that wasn't there · the grandfather clock · the chair drives off · the painting turns · (hers) the laundry chute.
6. **The truth**: the hosts' dinners were so dull nobody came twice, so whoever loses STAYS FOR DINNER: course 412, Mr. Overby's 4,000 vacation slides. It ends when dessert is served, and dessert has never been served. Old Mr. Abish at the table IS Mr. Overby: it's the only dinner where anybody talks to him.
7. **Sides**: contestant · winner · the one who serves dessert (breaks it) · guest · the best chair. Each: power, connect, react, the Shmooze, feds. Losers → `ctx.gone?.add`.
8. **Money**: one purse a save (envelope 600 after evening one, the rest later); a guest only pays; the chair is a gamble (sim). Leaving early costs the coat check. Never a bet.
9. **Files**: data (words) · rules (pure) · room · people · scenes · soup · spoon · vanish · story (steps, save) · street · index. Tests `hungryrules`, `hungry`.
10. **Slice 1**: Swain, arrival, thirteen, soup, spoon, three vanishings, the envelope, leaving, losing, resume. **Slice 2**: rounds 3–5, the truth, dessert, the win. **Slice 3**: guest, chair, aftermath. LOW: 12 people thinned, crowd instanced.

## Slice 1, built (2026-12-24)
Mr. Swain, the arrival, thirteen at the table, the soup, the parlor, the spoon, everybody points, the envelope; five ways to vanish (sitting and standing), leaving (150), her own napkin chute, resume at every step; tales, a lead, a Map pin, the paper, Ima; the excused are in `ctx.gone` at the place `seconds` (a room of ours, for slice 2: `ctx.gone.move` lets them out), Mr. Zelnik sells corn in Tel Aviv from the next played day. One "small" note (`nobody-leaves-hungry`; three "big" ones already stand on 12-24: the coordinator picks the day).
Measured on LOW, upright: 45 draws / 69k triangles in the parlor, 55 / 86k in the ring with everybody in it.
Trailer moments: `ctx.hungry.debug.stage("thirteen" | "soup" | "spoon" | "after", { gone: [{ id, how }] })`.

**The line that binds every scene here** (DARK.md, the lines): whoever is excused leaves NOTHING at the table, no chair, plate or candle; and the words are about a dinner that ran long (they're too polite to get up before dessert), never about people being kept, searched for or coming home. `hungryways` + `hungryrules` check it. On the second evening the table itself is shorter ("Move up, please.": `room.js › moveUp`, `T.length`), so there is no gap either. At the head stands no chair but the dessert trolley, in its own light: nobody dares look at it (coordinator).

## Slice 2, built (2026-12-24)
Evening two (carry · forks · toast · the last two), the truth, dessert, the win; twelve ways to vanish; the paper, Ima and the house after each end; everybody out and somewhere (`OUT`). Leaving in the middle keeps the evening at its step (`S.keep`). `rules.js` knows several players. Real hands tested (`hungryhands`). New events: `hungry:carry / forks / toast / dessert / out`; `hungry:done.how` also `won` / `dessert`, `ctx.hungry.end`.

## Slice 3, built (2026-12-24)
`guest.js`: the white card, a place behind the glass, the gift, somebody new at the back; tell · eat · take the lever; her evening, the take, the knock. Saved: `S.host` { heat, day, n } | null, `S.shut` (a played day), `S.cur.side` "guest" | "host". Ends: `guest` · `told` · `hosted` · `raided`. The sim is in `money-benchmark.mjs`.

## Left
- **Friends at one table** (up to four, all said yes; one host): `rules.js` is ready (`round`, `votes`), nothing is wired. Seats for them at the foot, their own bowls / picks, whoever is left can finish; `ctx.hands` for the door or the trolley.
- For friends at one table: `ci/manyhands` offers `ctx.hands.open(…)` (contract `3d/docs/next/ci-manyhands.md` on its branch, not on main yet): everybody's hands on the house's door, kind "count", id `hungry:door:<table>`; null without it, so the solo way out stays.
