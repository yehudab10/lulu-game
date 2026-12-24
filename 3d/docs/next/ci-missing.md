# ci/missing: WHERE IS EVERYBODY? (roadmap 119; the shared plan is DARK.md)

**The plan**
1. `features/missing/` → `ctx.missing`. **The week is everybody's** (DARK.md, "Everybody lives in one world"): the world's date + a seed say who the town talks about, how far it has got, who the lookalike is; 0 messages.
2. Six steps (0 nothing · 1 small things · 2 talk · 3 theories + the paper · 4 the watch · 5 the meeting), one a day through the week. **What the town makes of HER** (`talk` 0–100, facts, suspicion) is her own: fed by `gone:add / found / back` and `clue()`, quieter by itself.
3. Step 1 is things: a free parking spot nobody trusts, an order nobody picked up, a mail slot that won't close, Kalman arguing alone (she can argue back: he feels better, the town a little too).
4. Step 2–3 are people: passers-by, the group chat, KVETCH 1450, the Shmooze's board. Every theory is wrong, some very close. Step 4: the watch, two people and one flashlight, watching the wrong man. Step 5: the meeting, on folding chairs.
5. THE LOOKALIKE (slice 1, played): an innocent man from Cleveland with the face of the one who's gone can't buy a bagel. Walk him past the lookers without being looked at · hire him to BE the man (she whispers the answers) · tell them "yes, that's him" (free, mean, comes back) · leave him to it.
6. Slice 2: the feds look into it quietly (their two, a customer who eats nothing, a plumber with clean hands, the board she finds by herself), and she can solve it, also with clean hands: clues lead to the other stories' people.
7. Then: Tel Aviv vacation, the photograph, the postcard, the rugelach; the paper's name for "whoever is behind it", on somebody innocent; the ends, told afterwards wrong.
8. Money: nothing here pays except a small sum for solving it, once. Hiring and helping are sinks.
9. The lines: no posters, faces, ribbons, vigil, count of days, no word with a terrible echo beside people who are gone (lampshades, trains, lists, hair, ovens…), **no empty or saved chair, seat or place for somebody who is gone** (every chair on the street has somebody on it); the town is nosy, never grieving. No crowd harms anybody. Midwood only, quiet on Shabbos / Yom Tov, nothing in Dina's mode. `?missing=0` off.

## HOOKS (every one optional: `ctx.missing?.x?.()`)
- **`clue(what, { w: 1–3, about, name, on, by })`** → the fact, or null. A sloppy scene leaves something behind. `w` how loud; `about` = the vanished one's `ctx.gone` id; `name` = theirs when they aren't in the list;
  `on` = whom it points at (`"lulu"`, or a name). `what` is said by people after "They say …": `"somebody left through the window with one shoe"`.
- **`calm(how, w)`** the town has something better to think about (w 1–3). `how` completes "Never mind that now, …": `"there's a goat in the bank"`.
- **read**: `on` · `step` 0–5 (the town's, the same for everybody) · `who()` this week's somebody · `hers` 0–5 · `talk` 0–100 · `facts()` · `suspects()` → `[{ who, n }]`, most suspected first · `sheIs()` 0–3, how much they look at Lulu · `paper()` → `{ head, by, body }` or null · `letters()` → `[{ id, from, subject, body }]` for the computer's mailbox.
- **`theories()`** → this week's three, `[{ by, text }]`, the same for everybody, from step 3 on.
- **`theory(text)`** adds one to what people say (wrong, please).
- **events**: `missing:bureau { how }` · `missing:solved { id, how }` · `missing:step { step, was }` · `missing:clue { what, w, on }` · `missing:look { phase, how }`.
- **debug**: `ctx.missing.debug.stage("small" | "talk" | "paper" | "watch" | "meeting" | "look" | "omen")` stages each moment for a page or the trailer.

## Done
- Everybody's week, and for two (`two.js`): one asks Kalman, one watches his hands.
- Slice 3: one particular rugelach + its postcard; the name in the paper (the curtain lady), the photograph on Avenue J (Tel Aviv and Jerusalem vacations are ci/vanish's).
- Slice 1: the steps, the talk, the paper, the lookalike. Slice 2: the Bureau of Whereabouts + the board, solving it.

## Left
- Listened to already, and asleep until they are on main: `kugel:freed` (Tunkel's), `ctx.late.gone` (the late Lulu). Seconds feeds it through `hungry:gone / done` (two people an evening at most).
- With `ctx.hands` (ci/manyhands, not on main yet): the town's one big board, everybody there pins a string together (id "missing:board:" + the week).
