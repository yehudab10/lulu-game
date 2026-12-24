# ci/vanish: GONE, AND VERY HAPPY (roadmap 113; the shared plan is DARK.md)

**The plan**
1. `features/gone/` → `ctx.gone`: who has vanished and where they really are. Small, first, for the four other stories. A cart or a table at real places in Tel Aviv, Jerusalem, Midwood; whoever is in the list stands there working.
2. `features/vanish/`: the business. A rumor (she moved somebody's couch once) → somebody with his collar up says "psst" at a corner of Midwood → half now, half when there's a picture.
3. The target, at a real place: she tries to be frightening (played, always fails) → they turn out relieved → what they've always wanted instead.
4. The scene, in one room, by hand: tip the chair, open the window, open an umbrella indoors. What gives it away has to go: the suitcase, the travel brochure, a foot under the curtain. Then she looks through the camera and takes the picture herself; the picture is the REAL one, and the client looks at that very picture.
5. The suitcase, the silly new name, the taxi to the airport, TKA. She says which city.
6. She meets them there, living it (through `ctx.gone`).
7. Then the client books a vacation in Tel Aviv; somebody writes home; somebody wants a refund. Honest: tell the client, or make two people up. Greedy: too many in one city, the marshals, the front page.
8. Money: careful pays an honest hour's worth, careless about even, greedy loses; a sim in the benchmark.
9. Everyone is a grown-up and goes because they want to. No weapon, no threat, no blood, no body.

## HOOKS
- **Events:** `gone:add / found / back` (below) · `vanish:job { c }` she said yes · `vanish:glad { c }` the target is delighted · `vanish:gone { c, name, newName, place }` they've left · `vanish:done { c, g: great|good|so|bad, n, client, name, place }` the client paid (or didn't) · `vanish:after { c, how, client, name }`, how = `peace talked half refund moved found`.
- **API:** `ctx.gone` (below) · `ctx.vanish` { on, job { c, step }, offer { c }, done [cases] }. `c` = `hum minutes ladder carrot endings`. A client from elsewhere (her computer): `ctx.vanish.debug.send(c)` is what the letter does today; say if you need it as API.
- **Ends of the story:** each case once; the picture great/good (paid), so (half or argued), bad (nothing); then nothing, or one of the six `how`s. `home` in a file = another feature ended their hiding.
- **Saved** (`f.vanish`): played days, the offer, the job (what's done to the room, the picture), the files, the open trouble. `f.gone.list`.
- **While `ctx.late.gone`:** nobody writes, nobody waits, no complaint gets worse; a job she's in the middle of keeps. `late:back` → they start waiting then. In `estate/map.js`: the offer dies as a job, an open complaint as trouble (it comes back with her), the rest is hers.
- **Calls it makes, all optional:** `ctx.missing.clue(text, { w, about, on: "lulu" })` for a sloppy picture and for a client who found out by himself. The front page, the marshals and "who's behind it" are `ci/missing`'s: nothing here opens a scandal. A person is `keep` while a file about them is open.

## `ctx.gone`: the contract (for ci/latelulu, ci/hungry, ci/drlulu, ci/oneinch, ci/nightred)

```js
// somebody vanishes out of your story (no `ctx.gone`, or it's switched off → undefined / null: carry on without it)
ctx.gone?.add?.({ id: "hungry:shprintza", name: "Shprintza Glick", key: "npcWoman", colors: { Top: "#00897B", Hair: "#3E2723" },
                  by: "hungry", why: "Voted for herself.", place: "tlv-corn",
                  newName: "Coco Tzippy",                                   // else a silly one is found
                  first: ["Shh! Coco Tzippy. I LOST and it's the best thing that ever happened to me."],   // else general lines
                  again: ["Corn? For you: the crooked one."] });
```
- **`add(who)`** → the row (a copy) or `null`. Needed: `name`. `key` = a figure in `models.js` (a child, Lulu, her family: refused; default `npcMan`), `colors` as for
  `spawnPerson`, `by` = your feature's id. `id` stays the same for the same somebody (default `by:name`): adding again changes the row, never makes two, and what she
  knows of them stays. `wear`: up to three of `mustache shades straw apron` (else what the place wears). `job` = the sentence about what they do there. `keep: true` = your story still needs them:
  never the one who makes room (let go with another `add` without it, or `back`). `region: "us"` without a `place` = somewhere at home.
- **Places** (`features/gone/data.js`): `tlv-corn` (the Tayelet) · `tlv-juice` (Rothschild) · `tlv-hats` (Gordon) · `jlm-flowers` (Ben Yehuda) · `jlm-tea` (Yaffo) · `jlm-socks` (Agrippas) ·
  `mw-table` (Avenue J) · `mw-kugel` (Kings Highway). Two at a place; a full one sends the third to the nearest thing to it. The row says where they ended up. **You build nothing**: the cart stands
  there, they work behind it, she recognizes them, they ask her not to tell, and next time they sell her something (coins only go out).
- **A room of your own** (the kugel basement, a kitchen): `ctx.gone?.addPlace?.("kugel-basement", { name: "the basement", region: "us", room: true })` once at boot, then when your room opens
  `for (const r of ctx.gone?.at?.("kugel-basement") || []) { await ctx.gone.ready(r.id); const p = ctx.gone.spawn(r.id); … }` = their figure, dressed, yours to place and update; `ctx.gone.talk(r.id, { person: p, say, choose })`
  is the ordinary talk with your room's own `say` / `choose`. Register it when your file loads, not later: a saved row whose place nobody knows once the game has started goes to a cart in Israel.
- **`at(place)`** → rows, the ones she hasn't met first. **`get(id)`**, **`all(by?)`**. **`found(id)`** = she has met them (the talk does it by itself). **`move(id, place)`**. **`back(id, how)`** = not vanished any more: out of the list.
- **`handle(by, async (row, { say, choose, person, first }) => …)`**: your people, your words. Return `true` when you did the talking, anything else = the ordinary talk.
- **Events**: `gone:add { id, by, name, place }` · `gone:found { id, by, name, newName, place }` · `gone:back { id, by, name, how }`.
- **Room for 24.** The one she met longest ago moves on (`gone:back`, `how: "moved on"`), then whoever has been away longest. Saved, healed on load, the same after a reload.
- **See it**: a page with `&enable=…gone`, then `ctx.gone.debug.sample()` puts somebody at every place; `ctx.gone.debug.V.force = { holy: false, hour: 12 }`. Tests: `gonerules` (Node), `gone`, `gonehome`;
  a test page in a town: `scripts/lib/vanish.js`.
- **Holds**: a grown-up who went because they wanted to. Nobody died, nobody was taken. Shabbos: the cart stands, nobody's at it. The cart is the world's, with a keeper who minds it; the vanished person in it is hers (a friend beside her sees the keeper). Nothing in Dina's mode.

## Slice 2: the business (`features/vanish/`)
- **Played:** the letter → the corner → she's frightening (three tries) → upstairs: nine things to do or put back, by hand → the camera → the client looks at the real picture → paid. Then she can meet them in Israel.
- **Money:** 90 now + 150 on a good picture (75 or an argument on a so-so one, nothing on a bad one) − 90 for the ticket. Each of the five clients comes ONCE in a save, so the most it can ever pay is 5 × 240 = 1,200 (750 with tickets): nothing repeats.
  What comes after is in it too (`rules.js › simulate`, benchmark group `vanish`): careful +139 a client, careless +19, greedy −30. The hourly figure in the benchmark uses 9 minutes a client, an estimate nobody has measured.
- **See it:** `&enable=…gone,vanish`, `ctx.vanish.debug.send("hum")` (a client writes), `.at("hum", "scene")` + `.enter()` (straight upstairs), `.F.holy = false`. For the trailer: `Room.X.vf` (yaw, pitch, `snap()`).
- **For the store notes:** "Somebody pays Lulu to make a person disappear; she stages a funny photo in a messy room and sends them, happily, on vacation with a new name. Nobody is hurt."
- **What's new, when the coordinator picks the day:** "They say Lulu makes people disappear. (It was one couch.) Watch your messages, and bring a camera."

## Slice 3: what comes after (`after.js`)
- For five played days a file may come back, one at a time: he books a vacation in the very town (`trip`), he buys an umbrella from a mustache he knows (`seen`, Avenue J), a third one in the same town and somebody writes home (`card`).
- At the corner: the truth (they phone, two people speak again, 40 "for the shock"), a lie (even odds; caught = half back), the money back. Over there: warn them and they move. Nothing for two played days: he finds out, all of it back (+ 30 for the umbrellas).
- The talk of the town: `connect/tales.js` › `vanished`, `vanishedPeace`.
- **For two** (`pair.js`): GO UP with friends in the open world asks "Just you?"; whoever says yes within 30 s walks to the same door on foot in Midwood and gets the camera. The host's screen develops the picture from the friend's aim. 150 is split 75 / 75 (once a job, never made twice); a refund later is only what the host got. The friend leaves or the page closes: the host goes on alone and keeps all. The friend's own five cases aren't touched.
- **Left:** more than one friend · Ima writing by herself.
