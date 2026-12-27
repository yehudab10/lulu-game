# 🏀 Playable, outdoors (`ci/playable-out`, owner 2026-12-27)

"Start working on things already in the game to make them playable, for example a basketball court etc." This branch: everything
OUTDOORS. Indoors is `ci/playable-in`. Rules of the round: she walks up, ✋, plays, walks away; friends share the ball and the score;
no menus, no coins but earn firsts; nothing on Shabbos / Yom Tov; code loads only near the thing.

## 1. What stands outside and looks playable
"Today" was read off the code. Only the hoops were also looked at on screen; every other row still needs its walk with screenshots.

| where | the thing | today | should be | state |
|---|---|---|---|---|
| Midwood, Lulu's own garage | hoop | one random set shot from one spot | the real ball game | **slice 1** |
| Lakewood, past the depot | half-court, scoreboard | 30 s of automatic free throws; H-O-R-S-E for two online, shots by dice | real ball, 21, one-on-one, H-O-R-S-E by hand | **slice 1** |
| Lakewood, 31 townhouse garages | hoops (square rims, part of the house front) | nothing | real ball, 21 | **slice 1** |
| Manhattan, harbor park | 4 painted full courts, 8 boards, no rims | nothing | rims, nets, balls, 21, one-on-one | **slice 1** |
| Harbor park, the tip | climbing house with a slide in a round of sand | nothing | climb up, slide down, friends in a row | open |
| Harbor park | long empty lawns by the river | nothing | frisbee / catch | open |
| Lakewood + Midwood school yards | swings, see-saw | real, short (pump, a kid takes the other end) | jump off the swing at the top for distance; the rest is fine | open |
| Midwood sidewalks | chalk hopscotch | ten hops on a beat, a shared best | fine as it is | leave |
| Midwood + Lakewood sidewalks | pairs of kids throwing a ball (`homes/crowd.js` › kids) | they throw, she watches | "Can I play?": a catch for three, gentle | open |
| Lakewood front lawns | little slides, wagons, a ball, scooters (`town/housefronts.js` › TOYS) | nothing | too small for her; the ball could be kicked | later |
| Lakewood lake | stones | skipping, a best | fine as it is | leave |
| Tel Aviv beach | matkot: 3 pairs + a free paddle | ✋ on time, one tempo, alone only | a rally with a moving ball, with a friend across | open |
| Tel Aviv beach | volleyball: 4 people who never move | nothing | join a side | open |
| Tel Aviv beach | outdoor gym | a short pull-up animation | a count, a best | later |
| Tel Aviv, Rothschild | scooters | real (rent, ride) | fine | leave |
| Jerusalem | shesh-besh with Zvika | a real little game | fine | leave |
| Coney Island | rides, skee, rings | real games | fine | leave |
| Coney Island beach | wide empty sand | shells | matkot / a ball | open |
| Player-built lots at Coney | playground (swings, slide), chess café front | a "did a thing" line | the same slide as the harbor's | later |
| Highway rest areas | picnic tables, a dog run | sit, pets | a ball by the tables | later |
| Manhattan, harbor park (missing prop) | no handball wall, and every New York park has one | - | a wall: rally alone, with a friend, or Faigy | **slice 2** |
| Midwood (missing prop) | no handball wall | - | the same court, once a free spot is found | open |

## 2. Slice 1: every hoop plays (`features/ball`)
What it is: FEATURES.md › ball; how: ARCHITECTURE › Every hoop plays. Tests: `ballrules` (no browser), `ball`, `ballone`, `ballplaces`,
`ballharbor`, `balltouch` (`BALL_WIDE=1` = sideways), `ballpals` (two friends), `ballhorse` (H-O-R-S-E by hand).

Known and left:
- Strangers (not in her group) see the ball in her hands and up in the air as a puppet (`ballstrangers` checks the hands). H-O-R-S-E
  still works with them. They don't share the ball itself: that would need messages of its own.
- Two friends with different cars parked in one driveway may see a bounce off the car differently. The next touch puts it right.
- Not timed: no perf run and no real phone yet.

## 3. Slice 2: the handball wall (`features/handball`)
Tests: `handballrules` (no browser), `handball` (`BALL_UP=1` = phone upright), `handballpals` (two friends).
Left: strangers don't see the ball; no wall in Midwood yet; not timed.
