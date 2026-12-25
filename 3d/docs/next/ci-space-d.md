# ci/space-d: what a trip changes (`features/space/after/`)

Built: **step 1** (from up there to the ground) and **step 2** (from the ground to up there; what stays). Next: friends · the soundscape · the launch's small consequences · `spacewhole`.

## Files
`index.js` the service, `landed()` · `after-data.js` every word and number · `rules.js` the choosing and the sums (pure) · `people.js` who says what · `paper.js` the Shmooze · `office.js` the Office of Up, Nebech Mutual, what sticks to her · `market.js` Tushla · `keep.js` the jar, the little Kneidel · `line.js` Getzel's clothesline · `tales.js` the facts for up there.

## One event starts everything
`space:home { way, role, how, saw, grade, secs }`. Read too if the ride sends them: `walk`, `vayter`, `landed: { off }` (metres from the middle). `space:walk` before it counts as a walk by itself. `how: "abort"` = nothing changes, Ima says "I made too much supper anyway".
Kinds: `crew · captain (rank 5) · rich (guest) · owner · friend · stow` (role "stow" or way "crooked"). First trip, third and later, a walk, a bad landing (over 9 m off) and Mr. Vayter have lines of their own.

## For the ride (B) and Mr. Vayter
`ctx.space.after.tale("vayter")` → `{ id, fact, line }`, the next one to say, whole. `"lulu"` = what she says at the window. Ask when it's about to be said: it's remembered as said. `ctx.space.after.tales` = all of them, the most telling first. Read live from the other features:
a warrant · somebody not talking to her · the jar Ima washed · a sign with her name · Midwood lit by her windows (3+ homes, shops, rides there) · ship · helicopter · bunker · evil company · guards · the kugel · homes · shop · ride · pet · been here before · "did you bring kugel".
`ctx.space.after.news()` → what the town talks about now, or null.

## Decisions
- Everything asks one thing first: `live()` and not `clock.rest()`. So nothing on a day of rest, abroad or in Dina's mode. That's why the talk goes through doors with a `when` and not through `connect/tales.js` (tales are told on Shabbos and in Jerusalem's lobby).
- react's deeds do travel (Dodah Ruchie texts the biggest one from Jerusalem): their words say "came home with grass on her shoes", never where from.
- Every line is said once; then people go back to their own small talk. News for 3 real days, over a counter 4, at dinner 2.
- The policy pays nothing and says so. Only a premium (36, +8 a trip, 84 at most) and a letter.
- The Office of Up closes the file when she goes up as crew (there's a paper for that), or after 21 quiet days. A second time without a ticket goes through power's own door for a story in the paper (it fades over 10 played days, as every one does).
- Tushla: the price holds the town's opinion of the last launch: +0.3 % flew · -0.8 % fell over · -0.2 % didn't go. A new day's first launch moves it from the old opinion to the new one, so launches never add up. Her own trip +0.3 %, once a day, gone in 3 days. Best buy to best sale 1.7 %, a round trip costs 1.8 % or more. Sim on the real exchange, by hand `node scripts/space/tushla.js`, in the test with fewer seeds: 220 days, five players (watcher, own trip, three trips, both, one who knows every launch ahead and picks), sizes 60 to 50,000: all lose, also in a market that stands still. (The first version, +0.6 / -2, let the one who knows ahead win.)

## What stays
Three tablecloths a trip on a clothesline at the back of Getzel's field (six trips' worth hang; the sign counts on), a jar on her shelf at Ima's, later a little Kneidel. In a home of her own both are picks for the shelf.

## Wished for (one line in somebody else's file, the master's call)
- `connect/tales.js`: a `quiet()` on a tale; then the trip could be told by everybody the way other news is.

- **B**, `orbit/index.js`: `space:home` leaves out `walk`, `vayter`, `landed`. With `walk: r.walk, vayter: r.vayter, landed: r.landed` in it, the onions, Mr. Vayter's man-up-there line and Nebech's refusals about them are heard.

## Weight
The wash: 2 draws, 554 triangles after one trip, 3,014 from the sixth on; everything it makes is freed. It stands within 450 m only. The rest is words.

## Test and look
`SMOKE3D_ONLY=spaceafter` · `scripts/testslot.sh node scripts/space/after.js <out> wash|room|phone|board [up|flat] [low|high] [n=3] [time=dusk]`
