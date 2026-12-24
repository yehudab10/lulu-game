# ci/laptops — HER LAPTOPS (roadmap 118; the round's lines are DARK.md)

**The plan**
1. **A laptop is a thing.** Each one is somewhere: in her room, in her bag, lying where she left it, at the precinct's lost property, or on a blanket on Coney Island Avenue with somebody else's price on it. It shows on the 🎒 hand chip and in My stuff; in her hand the button says what it will do here (sit and open it, stand it on the hood of her car, put it away).
2. The Latke 14 stays in her room and does everything. The Latke 16 may stand on the desk or go along. Old saves: To Go is in the bag, the rest at home, nothing is lost.
3. **Losing it, getting it back, never by a clock:** she runs off while it's open (it stays there, somebody honest hands it in, or not) · a pickpocket wants it · drives off with it on the hood. Back: walk back · lost property (say what's stuck on the lid) · the blanket (buy it, prove it, grab it) · a Kumquat shows itself on a Kumquat phone's Map. Her apps are never in it.
4. **Kumquat's three:** the Slice (2,400), the Slice Zest (3,900), The Whole Kumquat (5,200, leans on a stack of books until she buys the stand, 400). One hole, what goes in it sold separately. Its own screen: a white page, the thing she was doing, a bowl of round fruit, ONE button. Same apps, same drafts. The Maven Bar when it's cracked; Getzel has tape. Each shop on the other.
5. **The Nudnik** (slice 2): no shop has it. Baila has, who was let go by both of them. Tape, three keyboards, opinions. It opens the TOWN from a few steps away: a puzzle of light through pipes she turns by hand, a gray vacuum cleaner humming after it, more to take the deeper she goes, and "out" always one press away.
6. First three: a parking meter, a vending machine, the billboard with her face. Then a thermostat, a camera, a payroll, the gallery's alarm (all there). No gate and no garage door (decided 2026-12-24: seven are enough). Places remember and buy better locks. `nudnikrules.js` + robots: careful pays, careless about even, greedy loses.

**Who changes what in `features/computer/`** (agreed with ci/weave)
- laptops: `rules` `state` `store` `model` `lap` `data` `places` `index` `screen` `style`, new `carry*` `kumquat*` `nudnik*`. weave: `programs` `books` `gigs` `gigrules` `raid*` `evidence`, new `kukker*`. A line in the other's file: ask, or say so the same hour.

**HOOKS**
- ctx.computer: `where(id)` → "home" | "bag" | "out" | "handed" | "sold" · `inBag()` ids · `leave(id, how)` · `found(id, how)` · `sys()` of the open machine · `nudnik` { owned, inBag, take(why) }
- events: `computer:left` { id, how } · `computer:found` { id, how } · `computer:stolen` { id } · `computer:hurt` { id } · `nudnik:in` { target, deep } · `nudnik:out` { target, how, pay } · `nudnik:taken` { by }
- programs: draw into the box as today. `.lcomp.sys-dreidel|sys-kumquat` is on the card; use `var(--sy-a)` (accent) and `var(--sy-ink)`, no fixed wallpaper colors.
- saved: store `computer` gains `at`, `hurt`, `extra`; new store `nudnik`.
