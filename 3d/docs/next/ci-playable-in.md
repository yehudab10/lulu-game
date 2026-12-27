# ci/playable-in: the things indoors that say "play me" are played (owner 2026-12-27)

"Send out an agent or two to start working on things already in the game to make them playable, for example a basketball court etc."
This branch has everything INDOORS; `ci/playable-out` has everything outdoors (courts, playgrounds).

**How the list was made:** every room on the interiors engine was walked into and photographed from inside and from above (97 of 116
opened on their own; the rest only exist during a story, a trip or a job), every ✋ in them was read, and the code was searched for every
instrument, table and game. "Today" is what a press does now.

## The list

| # | thing | where it stands | today | what it should be |
|---|---|---|---|---|
| 1 | **Piano / keyboard** | the music teacher's and the wedding band's houses; all four Gelt Street homes (two grands, an upright, a keyboard); the King Dovid's lobby in Jerusalem (a grand, with a pianist on it) | 5 fixed beeps and a line; at the King Dovid you can only listen | **really played**: keys, tunes, a room that listens · SLICE 1 |
| 2 | **Table tennis** | nowhere, and four rooms ask for it: Kumquat's atrium (a tech campus lounge with nothing in it), the federal camp's rec room, the sem's dorm, the Loft | - | **a real rally** against somebody with a level and a mouth · SLICE 2 |
| 3 | **Chess set** | the coffee / kitchen table of every family whose hobby is chess (1 house in 12) | nothing: it isn't even a ✋ | a real board game against whoever lives there |
| 4 | **Guitar** | drawn for houses but never placed in one; the hostel's guitar guy, who had no guitar | he talks | the piano's engine with chords to strum |
| 5 | **Model railway** | families whose hobby is trains | a line; the train doesn't move | the train runs, she has the points and the speed |
| 6 | **Heavy bags** | Pincus's Gym | the ring is a real game, the bags hang there | a round on the bag |
| 7 | Darts | the Thirsty Scholar | 3 throws at a moving dot: a game, a thin one | keep; aim by hand later |
| 8 | Dance floor / jukebox | the Thirsty Scholar | a real rhythm game | keep |
| 9 | Jukebox | East Midwood Lanes | picks a song for the whole alley | keep |
| 10 | Bowling, ten arcade machines, pinball | lanes, arcade | real games, with friends | keep |
| 11 | Computer games, the mini cabinet | her computer, her shelf | real | keep |
| 12 | Violin | a child practices it in some houses | background | maybe the piano's engine later |
| 13 | The gong, the scale, the confession box, the fish | Forever-ish, the weigh station, the precinct, tanks | one joke each | keep: a joke is all they promise |
| 14 | The green table in the Stubborn Goat's back room | cards | features/highlife's | leave: it's a betting table |
| 15 | The running track | the federal camp's yard | "Look at the track" | outdoors: `ci/playable-out` if they want it |
| 16 | Dina's toys, the cheder's shelf | Ima's house, the cheder | - | leave: Dina's mode gets nothing new |

Left out on purpose: anything in a shul, the beis medrash or a kiddush table (nothing holy is a prop or a game); anything with a stake.

## Order

1. **The piano** (`features/piano`) · 2. **table tennis** (`features/pingpong`) · 3. the guitar on the piano's engine · 4. chess ·
5. the railway. One engine per kind of thing, so every one in the world works at once.

## Rules both games keep

- She walks up, ✋, plays; ○ / Esc / the button on the glass ends it. No menu first, no pop-up, no mode on the title.
- The code is fetched when she comes near one. A room without one pays nothing.
- Nothing pays. Records, what people say, and earn's one first go.
- Shabbos / Yom Tov: no instrument is played (the rooms' own rule, `ctx.seasons`).

## Decided

- **The piano, slice 1, built 2026-12-27.** No menu to pick a way of playing: free playing is what you get, ◀ ▶ turns the sheet, a tune begins on her first
  right note. "Learn" and "perform" aren't a setting: the first time through a tune waits, after that it doesn't.
- Musical families (`who.musical`, 1 house in 5) now have a piano, whatever they live from; before only the music teacher and the wedding band did (1 in 14).
- On a pad ○ always gets up, so it is no note: seven notes on d-pad + □ ✕ △, and in a tune any octave and the white key below a black one count.
- Good playing charms the people in a house she sneaked into: not a cheat (it's loud, it brings somebody who may not have known) and the best joke in it.
- **Table tennis, slice 2, built 2026-12-27.** In three of the four rooms: the Loft has no floor left for one. The yeshiva's dining room stays without: she
  would be playing the bochurim. She doesn't steer her feet, only the bat: on a phone two thumbs and a timing are enough, and corners still catch her.
- Avrumi, Lefkowitz and Perel are measured in the test: somebody new beats Avrumi 1 game in 3 and the Wall never; a decent player beats him 1 in 5.
- **The guitar, slice 3, built 2026-12-27.** `homes/dress.js` had a guitar no house ever used, and the hostel's guitar guy had none: every teenager's room has
  one now (where there's floor to stand at it), he has his. No what's-new note of its own: it's the piano's.
- **Chess, slice 4, built 2026-12-27.** She has White at a family's board; a pawn that arrives is always a queen (no question on the glass). Playing with the family is
  open to a guest; a burglar gets one move a visit: a whole game with somebody looking for her isn't believable, one move is the joke.
- **The railway, slice 5, built 2026-12-27.** The house's own train table, not a new prop. No crash that ends anything: a day has an evening, off the rails costs time.
- The gym's heavy bag was already a real one (hold, let go: it swings by how hard); nothing to do there.
- **Her own homes, slice 6, built 2026-12-27.** One corner, four things to choose from, bought once (260 to 950). Not at Ima's: nobody decorates there. No what's-new note.
