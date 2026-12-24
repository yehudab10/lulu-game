# ci/oneinch — roadmap 116: WHAT'S IN THE KUGEL? and ONE INCH A NIGHT (plan: DARK.md, numbers 5 and 6)

## HOOKS (for ci/weave and everybody else)
**The kugel, `ctx.kugel`** = `{ on, end ("" · "quiet" · "told" · "own"), knows (she has been downstairs), below (names still at the sink), debug }`. Events: `kugel:went { n }` (somebody walked in) ·
`ate { n }` · `saw` (Mr. Hersh led away) · `paid { n }` · `clue { id: umbrellas | recipe | names | tie, n }` · `key` · `caught` (at night, and fed) · `down { n }` · `plate { id, left, by? }` · `freed { id, name, washed }` ·
`hush` / `secret` (she kept quiet: to him / to the neighbor) · `told { broke? }` · `bought { n }` · `read` · `lift { n, hands, mine }` (the dish lift came free). Stat `kugelAte`. Saved `store("kugel")`: met, days, ate, saw, clues, down, end, out (freed ids), left (bills), washed.
People: Mr. Tunkel, Mrs. Zilberquit, Bluma Tepper, Mr. Vogel, Mrs. Krepl, Pinkas, the Zlatkin brothers, Mr. Hersh. `ctx.gone` place **`kugel-basement`** (a room, up to 3 shown). Pin `midwood:tunkels`.
**The inch, `ctx.oneinch`** = `{ on, end ("" · "sells" · "bought" · "likes" · "wise"), moves, door (real estate's id), debug }`. Events: `oneinch:heard` · `move { key, name, x, ok, nicer, n, tonight }` · `sugar` · `seen` ·
`morning { n }` · `expert { how 0 ocean · 1 comfortable · 2 somebody comes in }` · `end { how }` · `bought { id, n, worth, address, street }` · `truce` · `gift`. Stats `oneinchHeard`, `oneinchBought`. Saved `store("oneinch")`: id, night, moves,
at (inches by "room:Piece"), worn / fond / wise, end, truce. People: Mr. Grubman, Mrs. Shpitz. Pin `midwood:grubman`. After `bought` the house is an ordinary home of hers: one for somebody who has to vanish.
**For two:** group offers `kugel.dishes`, `oneinch.watch` (snapshot keys `kg`, `kw`, `kj`, `oi`, `ow`).

1. **Slice A, `features/kugel/` → `ctx.kugel`:** TUNKEL'S, a real front in Midwood. People walk in, nobody walks out; their bikes and umbrellas stay outside, more every day she comes by.
2. Mrs. Zilberquit on a folding chair keeps a notebook (IN 14, OUT 0) and has a theory about the meat. It stays hers.
3. By day she can sit and eat. The kugel is wonderful, Mr. Tunkel hums, the bill is terrible. She sees a man who can't pay walk through the kitchen door with him.
4. At night, by the side door: a dark kitchen, a freezer, a grinder, a recipe. He hums: she may move. He stops: she'd better not. The key hangs on his apron.
5. The basement: a sink, hammocks, a union, a newsletter. The door is a PULL. Nobody is locked in; they're embarrassed. `ctx.gone?.at?.("kugel")` can be at the sink.
6. What she can do: pay one's bill · wash (plates by hand, against a bill, never coins) · keep quiet for a table for life · tell the street · take the place over and hear why he did it. The street looks and talks differently after each.
7. Money: only sinks. Nothing pays coins.
8. **Slice B, `features/oneinch/` → `ctx.oneinch`:** one stable door in Midwood, Mr. Grubman, a landlord who has it coming. In at night on homes' own engine, one thing one inch, out.
9. Every thing keeps the place she left it in (saved, seen from the room and in his day). By day: the tape measure, sugar on the floor, the expert (her, if she likes).
10. Three ends: he sells and is glad · he catches on and moves HER things · he starts to like it. Never a word about his mind: the joke is the house.
11. The deed goes through real estate (`adopt`), once in a save; the profit is honest work's size an hour, in the money table's sim.
12. Tests: `kugelrules`, `kugel`, `oneinchrules`, `oneinch`; pictures upright first. `ctx.kugel.debug` / `ctx.oneinch.debug` stage each big moment for the trailer.

## State (2026-12-24)
**A, the kugel: built, ON. B, the inch: built, ON.** Both are the solo stories; a friend standing there sees the front, the door and her walking in.
- Same for everybody: Tunkel's front, its hours, what the board says before her story changes it; which house is Mr. Grubman's (a real player owns it → the next one on the list, her progress comes along).
- `ctx.gone`: whoever is at `"kugel-basement"` stands at the end of the sink (their own talk); the bicycles move over when gone's kugel cart stands by the door.
- Trailer: `ctx.kugel.debug.stage("day" | "night" | "cellar")`, `.Room.debug.gone(rt)` (Mr. Hersh and the doors), `.Cellar.debug.reveal(rt)`; `ctx.oneinch.debug.nights(n, nice)`, `.Inside.push(rt, q)`.
- One sentence for the App Store notes. Kugel: "A restaurant people walk into and don't come out of turns out to have everybody who couldn't pay washing dishes in the basement; nobody is locked in, nobody is hurt, and the food is potatoes." Inch: "She sneaks into a stingy landlord's cartoon house at night and moves his furniture one inch at a time until he sells it, falls in love with it, or does it back to her."

- **Everybody's:** the front, the hours and WHO WALKS IN (`street.js › due`: one a 24 s slot of the world's clock, face / side / words from the slot). Hers: what's outside, the truth, the end.
- **For two, built:** dishes side by side (`kugel/friends.js`: asked from her sink; the friend's plates come off HER bill, a count in the snapshot, ≤ 1 per 1.1 s) and the lookout (`oneinch/friends.js`: he's in the window, asleep or not quite; a whistle in time is a bird, one for nothing wakes him a little). The friend's own story is never touched, nobody is paid, she may leave first. Test `darkfriends` (two pages).
- If a real player already owns Mr. Grubman's house: he lives in the next one on the same list, her progress comes along.

## Tested by hand-like input
- `kugel` parts `finger` (a finger rubs the plate clean) and `onfoot` (she walks the night kitchen herself, no teleports); `darkfriends`: a friend inside Mr. Grubman's sees the couch where SHE left it, and sees it move again.

## Many hands: the dish lift (`kugel/lift.js`, on `ctx.hands`)
- It stops half-way by itself about 15 s into every other visit (never the first), and always when a friend is at the next bowl; once a visit. A rope comes out into the room, four corners, ~30 s for one pair. It was a teaspoon. No coins, no bill, nothing waits for it; not on Shabbos / Yom Tov; without `ctx.hands` it never jams.
- One id a jam: `oneinch:lift:<whose basement>:<how often it came free>`; the friend's screen hears which one from `d.x.kj` and saves nothing. Tests: `kugel` part `lift` (alone, by thumb), `darkfriends` (two on one rope).

## Left
- The front of Tunkel's differs for a player only when one of her own evil businesses already sits in that dead shop.
