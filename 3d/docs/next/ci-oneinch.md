# ci/oneinch — roadmap 116: WHAT'S IN THE KUGEL? and ONE INCH A NIGHT (plan: DARK.md, numbers 5 and 6)

1. **Slice A, `features/kugel/` → `ctx.kugel`:** TUNKEL'S, a real front in Midwood. People walk in, nobody walks out; their bikes and umbrellas stay outside, more every day she comes by.
2. Mrs. Zilberquit on a folding chair keeps a notebook (IN 14, OUT 0) and has a theory about the meat. It stays hers.
3. By day she can sit and eat. The kugel is wonderful, Mr. Tunkel hums, the bill is terrible. She sees a man who can't pay walk through the kitchen door with him.
4. At night, by the side door: a dark kitchen, a freezer, a grinder, a rack of hats with dates. He hums: she may move. He stops: she'd better not. The key hangs on his apron.
5. The basement: a sink, bunk beds, a union, a newsletter. The door is a PULL. Nobody is locked in; they're embarrassed. `ctx.gone?.at?.("kugel")` can be at the sink.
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

## Left
- **For two (DARK.md › Friends can JOIN): not built.** 5 = a friend at the next bowl, plates side by side on one bill (the cellar is a personal room today, `sharedLife: false`). 6 = a friend keeps watch at the window and whistles when he turns over (homes' shared visit already puts two in one house; her nudged furniture isn't sent yet, so a friend sees his things where they were).
- The front of Tunkel's is picked per player only when one of her own evil businesses already sits in that dead shop.
