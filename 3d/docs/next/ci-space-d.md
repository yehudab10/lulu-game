# ci/space-d: what a trip changes (`features/space/after/`)

Built: what a trip changes, what stays, friends, the soundscape, the small things (Ima finds what she bought at the shop: `space:souvenir`), and the whole trip as a test, `spacewhole`.

## Files
`index.js` the service, `landed()` · `after-data.js` every word and number · `rules.js` the choosing and the sums (pure) · `people.js` who says what · `paper.js` the Shmooze · `office.js` the Office of Up, Nebech Mutual, what sticks to her · `market.js` Tushla · `keep.js` the jar, the little Kneidel · `line.js` Getzel's clothesline · `tales.js` the facts for up there · `friends.js` a friend beside her or at the microphone · `sound.js` what it all sounds like.

## One event starts everything
`space:home { way, role, how, saw, grade, secs }`. Read too if the ride sends them: `walk`, `vayter`, `landed: { off }` (metres from the middle). `space:walk` before it counts as a walk by itself. `how: "abort"` = nothing changes, Ima says "I made too much supper anyway".
Kinds: `crew · captain (rank 5) · rich (guest) · owner · friend · stow` (role "stow" or way "crooked"). First trip, third and later, a walk, a bad landing (over 9 m off) and Mr. Vayter have lines of their own.

## For the ride (B) and Mr. Vayter
`ctx.space.after.tale("vayter")` → `{ id, fact, line }`, the next one to say, whole. `"lulu"` = what she says at the window. Ask when it's about to be said: it's remembered as said. `ctx.space.after.tales` = all of them, the most telling first. Read live from the other features:
a warrant · somebody not talking to her · the jar Ima washed · a sign with her name · Midwood lit by her windows (3+ homes, shops, rides there) · ship · helicopter · bunker · evil company · guards · the kugel · homes · shop · ride · pet · been here before · "did you bring kugel".
`ctx.space.after.news()` → what the town talks about now, or null.

## Friends
Everybody flies their OWN whole ride and leaves at the same second of the shared clock, so nobody can hold, hurt or lose anybody. Asked through friends' quiet invitation (`space.seat`, in the friends list or at the tower). One sits beside her, the others have a microphone in mission control (`W.say`: numbers of lines, no free text).
Wire: `d.x.rkt` (14 numbers and names, checked in `parse()`, else ignored) on the update, plus one `mp.event("rkt", { t })` a flight. A liftoff heard of counts only if `plausible()`; who joins later reads it off the update.
Her own count waits up to 20 s for the friend's straps (`r.pace`), nobody else's launch does. Who can't come hears why (`FRIEND.why`): chased, busy, in Dina's game, abroad, a day of rest. A lost line: the friend falls asleep on the other couch, she flies on; their own screen brings them home by itself. Costs and pays nothing.
A friend's own rocket: its paint, nose and name travel as one number (`site/livery.js` › `code`), in the event (`h`) and as the last field of `rkt`; the booked flight has it as `flight.hull`, `ctx.space.after.theirs()` gives it while they are still climbing in. The site repaints only when nothing is about to fly (over 40 s before), so a friend who gets in shortly before another launch still sees the ship that stands there.

## Sound
`ride(dt, from(r))` from inside, `outside(dt, o)` from the ground, one-shots by hum.js's old names, `cut()` … `hear()`. Levels in one place (`LEVEL`). `node scripts/space/sound.js [dir]` measures every one and writes .wav files; test `spacesound`. Between the cut and `hear()` the output is digital zero.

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

## Weight
The wash: 2 draws, 554 triangles after one trip, 3,014 from the sixth on; everything it makes is freed. It stands within 450 m only. The rest is words.

## Test and look
`SMOKE3D_ONLY=spaceafter,spacefriends,spacesound,spacewhole` · `scripts/testslot.sh node scripts/space/after.js <out> wash|room|phone|board [up|flat] [low|high] [n=3] [time=dusk]`
