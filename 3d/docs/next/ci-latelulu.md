# ci/latelulu: Nebech Mutual, the estate, the late Lulu (roadmap 112; the shared plan is DARK.md)

## HOOKS (for ci/weave: what this branch says and answers)
| | |
|---|---|
| **Insurance** `ctx.insure` | `on` · `card()` → "hers" / "ima" / "dealer" / "fake" / "none" · `covers(kind)` · `policy(kind)` · `claim(kind, what, cost)` after she paid ("home" · "ship" · "er") · `dent(price)` / `dentPaid(n)` · `drawCard(…)` · `stop(api)` |
| its events | `insure:policy { kind, on, price }` · `insure:claim { kind, cost, n }` · `insure:paid { kind, n, how }` · `insure:ticket { n }` · `insure:card { what, how }` · `insure:other { n }` (the other driver) · `insure:leak { id, n }` (a pipe) · `insure:spot { id, how }` (she fixed the drip, or the super did) |
| **The estate** `ctx.estate` | `list()` → `[{ id, key, name, worth }]` dearest first · `says(key)` → a line · `answer(key, m)` · `take({ keep })` → `{ snap, left }` · `undo(snap)` · `back(snap)` · `unanswered()`; event `estate:changed`. Called by `ctx.late` only · `away(id)` (out of her hands right now?) · `letGo(ids)` |
| **The late Lulu** `ctx.late` | `on` · `gone` (the town thinks so) · `step` · `look(p)` (somebody looks her over) · `door(what)` → false or a line · `lou` { name, from } |
| its events | `late:step { step }` · `late:gone { witness, … }` · `late:paid { n, hers }` · `late:auction { sold, won, n }` · `late:back { how, n, days, paid }` · `late:alive {}` |
| the ends | paid and somebody else · back in town · caught (insurance fraud) · gave it back · still gone |
| saved | `insure` { pol, file, claims, … } · `late` (the story) · the estate's snapshot is `late.snap` |
| good to weave | a loser of the mansion, a man on `ctx.gone`'s list or Zweifel at the same evening; Dr. Lulu's face for the new name; `ctx.missing`'s talk about HER while `ctx.late.gone`; the auction's buyers |

## Plan (as the owner redesigned it, 2026-12-24: a system, not a story)
1. ✅ Insurance, `6405d3c6`. 2. ✅ **The registry**: `features/estate/map.js`, one line per saved thing (the table: `3d/docs/estate-map.md`); nothing changes for players.
3. ✅ **The first whole round:** the worth of her (over played days) → the policy → preparing by hand (sell / a keeper / a company / hidden) → the lawyer's list → ONE way to go (the swan, built) → the evening → collecting through a beneficiary → the auction in a mustache.
4. ✅ **More:** the car off the ramp (× up to 2), her ship that comes home alone (× 3); again, in one file; coming back; the town and the other stories without her. Left as ideas: the helicopter, the elevator, a new town, a new alias each time.
5. ✅ The sim (`latesums`): five sizes of player × first, second, third time × careful / careless / greedy; and every way round it: a friend buys it back for her, a second device, insure + steal back, borrow first and go.

**Decided while mapping**
- DEBTS ARE PAID FIRST. Loans die with her, so borrowing 100,000 into her pocket and going would be free money. The estate pays what she owes out of the auction, then out of the policy; only what's left over dies. Loans younger than some played weeks are the investigator's first page.
- TROUBLE COMES BACK WHOLE with her (else a swan ride is a car wash for warrants). A name comes back in part. A job doesn't.
- ISRAEL HASN'T HEARD: nothing of hers there dies, neither the good nor the case against her.
- Her room, clothes, bunker, laptop, phone, animals: hers. The bunker is where things can be hidden by hand.
- THE RELAY: the property registry would hand her a home back at its next hello, so it asks `ctx.estate.away(id)` first, and a home or a shop is released there only once it is sold (or she comes back without it). Before that, the switch off can still give it back. A listed company isn't in the estate at all: real players hold it.
- THE SAME WAY NEVER WORKS TWICE, but nobody says no: window 2 sells it, shows her the photos in the file, and he is as good as sure (94 %).
- THE CAR IS REALLY GONE: "I'm alive!" gives everything back except that car. The ship is on the list even if a cousin "has" it.

**To film it** (all on `ctx.late.debug`; first `Object.assign(S, { step: "policy", sus: 0, hid: [], pol: { face: 98000, price: 3430, who: "glick", n: 0 } })`)
- the car off the ramp: on Coney's sand on foot, `ways.start("car", { car: ways.cars()[0] })`; `ways.WY.force.auto = true` plays it by itself (sneak → wait → roll → fly → saw → coat).
- the ship that comes home alone: she owns one and it lies at the pier, `ways.start("ship")`, `force.auto` too (tie → float → home → saw → coat).
- the evening: `leave("swan")`, `S.step = "evening"`, `street.enter("lateEvening", street.hall())`, ✋ the seat; `rooms.js › RT.force = { speech: "auto" }`.
- the auction: the same room with `S.step = "rich"` and lots left; `auction.js › AU.force.bid = "all" | "none"`.

**Switched on 2026-12-25** (`latelulu/data.js › SWITCH`). Off again = everything as before she went, for whoever is in the middle, and what Nebech paid goes back.

**Insured, staged, taken back (2026-12-25, `sums.js › rounds`, twenty rounds):** Nebech's car and ship policies pay for repairs, never for a thing that's gone, so they only cost her. Nothing in the game lets her take a sold lot back; if somebody builds it, the buyer has to know her at least one time in eight (`mustKnow`), or it beats just staging. What WAS open: a car off Tushla's floor counted for 240,000 on the lawyer's list, and a glass necklace for the real one's price. Now what she took or had copied is worth 0 everywhere (`garage/data.js › PAID`), and a stolen car in the sea is six more in Mr. Zweifel's file (`latestolen`).

**Tests:** `insurespot` (the drip, by hand) · `lateways` · `latelots` · `latequiet` · `latelinks` · `latesums` · `latesave` · `latelulu` · `latecaught` · `laterules` · `latefriends` · `estateall` (every feature on, she goes, nothing trips) · `estatemap` (the source: who saves what, who has an answer; it LISTS the unanswered, it isn't red for them) · `estaterules` (600 random players, both ways, through JSON) · `estate` (the real page). A new answer: one line in map.js, then `node scripts/estate-map.mjs`.

---
## The first version's notes
**Plan**
1. `features/insure/` → `ctx.insure`: car, home, jewels, pictures, ship. One save, a week = 7 days she PLAYED; never charged while she's away, never below 0, never on Shabbos.
2. WINDOW 2 in Nebech's own room (corporate's Kugelman Building, floor 2): Mrs. Feinprint, a paper on the counter, a magnifying glass on a chain. She signs by hand; a claim is argued by finding the line in the small print.
3. The price follows her: a small base + 1.15 × what they lately paid her. So on average it is always a little dearer than it pays, a clean driver pays the base, and no payout is ever more than what she lost (no faucet by construction; the sim shows the year).
4. Car insurance is THE LAW, not a wall: an officer at her window sometimes asks for the card (`law/bust.js`, one optional call): hers · Ima's · none = a ticket, now and then the tow · a laminated one from Berel in the waiting chair, which can go wrong.
5. Fair: everybody starts on Ima's policy (14 played days, a text before it ends, longer while she's poor). The minivan always is. Whoever sells her a car says it.
6. What it pays: dents at Bumper to Bumper, the tow, the other driver, a pipe at home, the ship's repairs. Jewels' and the gallery's own Nebech rows are sold at window 2 as well (their engines, their sums).
7. Then `features/latelulu/` → `ctx.late`: the life policy (once in a save), the rail of her ship, the mustache and the room over a store, the evening at the Avenue M ballroom, the investigator, the ends.
8. HER THINGS STAY IN THE SAVE: being gone is one record read by `ctx.late.gone`; other features ask it, nothing is moved. A check compares the whole save before / after for every end, with a reload at each step and the switch off in the middle.

**Hand-over (2026-12-24)**
- Slice 1: Nebech Mutual, `6405d3c6`. Slice 2: the late Lulu, solo, whole; friends see Lou on foot.
- Changed in the building: there is nothing under Coney's pier (it lies on the water), so the bag waits behind a striped beach hut; no real days to wait, a night in the rented bed is the clock; the phone stays (it holds "I'm alive!", settings and friends), what's closed is her own front doors and the bank's teller; her own car drives, but somebody waves at it.
- The costume is a mustard raincoat, a denim bucket hat and a mustache. Not a dark coat with a wide hat (with her long hair it looked like a joke about Hasidim), not a red cap (a plumber somebody else owns).
- The friend at the evening is built (`friends.js`, `latefriends`: two pages). Left: `ctx.gone` / Dr. Lulu's chin / the vanish scene for Mr. Zweifel once those are on main.
- To film it: ARCHITECTURE › The late Lulu › To stage it.
