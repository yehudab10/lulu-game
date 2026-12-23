# 🕴️ Do you know who I am? (`ci/bigshot`, roadmap 99): plan + hand-over

`features/bigshot/`, `ctx.bigshot`, switch `data.js › SWITCH` (`?bigshot=0` off; tests `&enable=…bigshot`). Each step is finished and ON
when it lands. The coordinator lands from the branch (one exact sha per landing); nothing here pushes `main`.

## The idea in one line
She has money, so people follow her. They are in the way, they are jealous of each other, they need Tuesday off, and one of them may be a
building inspector nobody told to go home. The joke is on her, never on them.

## Steps
1. **The entourage.** Mr. Koppel on the sidewalk by the bank ("KOPPEL'S PEOPLE. People for people.") sends her one at a time:
   Big Berish (bodyguard, afraid of pigeons), Lemel (carries her drink), Feitel (laughs at her jokes), and the man whose job nobody
   remembers, nor his name. They walk where she walked, step aside when she turns around and apologize, wait outside where a room is small,
   come in where it's big, drive behind her in a second car. Their wage is a line on THE BILLS. One of them has something to say now and then
   (a played scene, more than one ending). Unpaid: they leave with the silverware, and one of them is found selling it.
2. **A whole restaurant for one french fry.** An existing pizza shop / restaurant room empties for her; the line at the window; the cook;
   the man at table four who won't get up.
3. **Buying the place that annoyed her.** The storefronts' own one-joke shops and their owners. A rude line, a long line, a wrong price is
   remembered; the owner sees her coming. Hers = a sign, one rule, the rude man with a contract.
4. **Suing everybody.** Courtroom 2B's cases are data (`ctx.civic.courts.addCase`): the tree, the bird, the bad review.

## Decided
- No collisions for her people: they follow the crumbs of her own path (she fitted through there), and make way by themselves. A bodyguard
  who blocks a player's thumb is not funny twice.
- Wages through one additive door on highlife's bills (`ctx.highlife.addBill`), so Mr. Zeitlin says it, not a new screen. Highlife off → out of her
  pocket a played day.
- No limit of ours on how many: Koppel only HAS four people. When one leaves, somebody has to want the job again.
- They never help with a crime, and never touch anybody: the bodyguard is seen, that is his whole job.
- Shabbos / Yom Tov: they are home. Abroad: they have no passports (the man whose job nobody remembers does).

## Contract (sister sessions)
- `ctx.bigshot.people()` → `[{ id, name, job, color, look: { key, colors, scale } }]`: who is with her today (empty = nobody). Nothing is spawned for you:
  a deck, a gala hall, a bunker stands them where it likes with `spawnPerson(look.key, { colors, scale })`.
- `ctx.bigshot.hide(key, on)`: "I have them now" (they are not drawn on the street meanwhile).
- `ctx.bigshot.say(id)` → a line that person would say here (a bubble's length).
- Events: `bigshot:hire { id }` · `bigshot:gone { id, how: "fired" | "unpaid" | "left" }` · `bigshot:beat { id, end }` · `bigshot:foil`.

- Also: `bigshot:rent` · `bigshot:fry { how, man, verdict, end, place }` · `bigshot:annoyed { by, place, name }` · `bigshot:rude` / `right` / `bought` / `shop` / `sold` · `bigshot:filed { id }` · `bigshot:suit { id, title, tale, good, paid }`.
- `ctx.highlife.addBill({ id, lines(), billed(), rows() })`: a line of your own on THE BILLS (a yacht's crew, a chopper's fuel).

## Done (2026-12-23, all four, ON)
1. The entourage: `koppel.js` (hiring), `crew.js` (walking, rooms), `car.js`, `talk.js` + `beats.js` (14 stories), `spoons.js`, `friends.js`. Tests `bigshotrules`, `bigshot`, `bigshotpay`.
2. One french fry: `fry.js`, `fry-data.js`. Test `bigshotfry`.
3. The place that annoyed her: `shop.js`, `shop-data.js`. Test `bigshotshop`.
4. Suing everybody: `suits.js`, `suit-data.js`. Test `bigshotsuit`.

## Hand-over
- All of it is a coin sink: a store sells back at 0.6 of what she paid, a case always costs, wages only leave. `moneybench` stays as it was.
- Small doors opened in other features: `places/courts.js` (a speaker's own face in the box; `H.faces`; her first word is no longer cut off when an answer has no emoji; the court's
  prosecutor comes back after a case that hid him), `highlife` › `addBill`, a guard in `underworld/pickpocket.js`, `dmv/office.js`.
- Good next steps, none promised: a fifth case (a parking meter), a second restaurant for the fry, her people on the yacht / at the gala through `people()`.
- Not tried on a real phone or with a real party of friends: only the browser at phone sizes and the party wire in the test.
