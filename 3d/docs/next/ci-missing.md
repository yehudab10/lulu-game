# ci/missing: WHERE IS EVERYBODY? (roadmap 119; the shared plan is DARK.md)

**The plan**
1. `features/missing/` → `ctx.missing`: what the TOWN knows: one saved number (`talk` 0–100), the facts behind it, whom it suspects. Fed by `gone:add / found / back`, and by anybody's `clue()`.
2. Six steps (0 nothing · 1 small things · 2 talk · 3 theories + the paper · 4 the watch · 5 the meeting). Up one step a played day at most, so every step is seen; down by itself when she's quiet, faster when the town gets something better to think about.
3. Step 1 is things: a chair with a coat on it, an order on a stool, a mail slot that won't close, Kalman arguing alone (she can argue back: he feels better, the town a little too).
4. Step 2–3 are people: passers-by, the group chat, KVETCH 1450, the Shmooze's board. Every theory is wrong, some very close. Step 4: the watch, two people and one flashlight, watching the wrong man. Step 5: the meeting, on folding chairs.
5. THE LOOKALIKE (slice 1, played): an innocent man from Cleveland with the face of the one who's gone can't buy a bagel. Walk him past the lookers without being looked at · hire him to BE the man (she whispers the answers) · tell them "yes, that's him" (free, mean, comes back) · leave him to it.
6. Slice 2: the feds look into it quietly (their two, a customer who eats nothing, a plumber with clean hands, the board she finds by herself), and she can solve it, also with clean hands: clues lead to the other stories' people.
7. Then: Tel Aviv vacation, the photograph, the postcard, the rugelach; the paper's name for "whoever is behind it", on somebody innocent; the ends, told afterwards wrong.
8. Money: nothing here pays except a small sum for solving it, once. Hiring and helping are sinks.
9. The lines: no posters, faces, ribbons, vigil, count of days; the town is nosy, never grieving. No crowd harms anybody. Midwood only, solo, quiet on Shabbos / Yom Tov, nothing in Dina's mode. `?missing=0` off.

## HOOKS (every one optional: `ctx.missing?.x?.()`)
- **`clue(what, { w: 1–3, about, name, on, by })`** → the fact, or null. A sloppy scene leaves something behind. `w` how loud; `about` = the vanished one's `ctx.gone` id; `name` = theirs when they aren't in the list;
  `on` = whom it points at (`"lulu"`, or a name). `what` is said by people after "They say …": `"somebody left through the window with one shoe"`.
- **`calm(how, w)`** the town has something better to think about (w 1–3). `how` completes "Never mind that now, …": `"there's a goat in the bank"`.
- **read**: `on` · `step` 0–5 · `talk` 0–100 · `facts()` · `suspects()` → `[{ who, n }]`, most suspected first · `sheIs()` 0–3, how much they look at Lulu · `paper()` → `{ head, by, body }` or null · `letters()` → `[{ id, from, subject, body }]` for the computer's mailbox.
- **`theory(text)`** adds one to what people say (wrong, please).
- **events**: `missing:bureau { how }` · `missing:solved { id, how }` · `missing:step { step, was }` · `missing:clue { what, w, on }` · `missing:look { phase, how }`.
- **debug**: `ctx.missing.debug.stage("small" | "talk" | "paper" | "watch" | "meeting" | "look")` stages each moment for a page or the trailer.

## Done
- Slice 1: the steps, the talk, the paper, the lookalike. Slice 2: the Bureau of Whereabouts + the board, solving it.

## Left
- Slice 3: a man from Avenue J on vacation in Tel Aviv recognizes somebody; the photograph; the postcard; the rugelach; the paper's name for "whoever is behind it" on somebody innocent; more ends.
- `reactrules` is red on main without this branch too (a feature uses the name Mrs. Birnbaum a second time).
