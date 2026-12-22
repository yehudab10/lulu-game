# 🥔 The leftovers around Times Square-ish and the Schmaltz (`ci/midtown`, roadmap 85): hand-over

What it is: FEATURES.md › comedy, broadway, timessq · how: ARCHITECTURE › The Potato Cellar, The Schmaltz Theater, Times Square-ish.

## Done
1. **Two players at the theater.** The old way told the others once ("bwr") and only hid the actor: no costume, no steps, nothing for whoever came later, and the actor stayed away if she walked off. Now her room bits say it (`broadway/friends.js`). The real show was played from curtain to curtain with a friend in the seats (`broadwayfriends`). A won ticket for two could put both on one chair: they now sit side by side.
2. **The corner**: the kerb by the theater's doors is kept clear (`towns/manhattan.js › noPark`, a new field any town may use).
3. **Being known** (`broadway/known.js`): the Grill, the police, Officer Tuchman.
4. **The Potato Cellar** (`features/comedy/`).
5. **Zelig, Malky, Moishy** (`timessq/stands.js`).

## Decided
- **The Potato Cellar, not the Comedy Cellar**: that is a real club's name.
- Friends watch "the bus's short version" as nothing at all: it's her private evening, she's in the wings.
- A cop who is a fan lets go only the SECOND small thing, never a reckless one, each time that day less likely. A critic only makes the warning heavier: fame must never be the reason for a chase by itself.
- The best table has no bill; it is a meal and a heart, never coins.
- The open mic uses the theater's game: the ending is the pick, the pause is the note. The first night she kills is unpaid.
- Zelig works from her own model (dressed as she is), drawn on the phone, kept in her own save, never sent.
- The globe is sold once; the price falls when she walks away, and Malky stops at 20.

## Pictures
`CM_SHOTS=1 BW_OUT=<dir> [BW_UPRIGHT=1] SMOKE3D_ONLY=comedy` · `ST_SHOTS=1 … SMOKE3D_ONLY=timessqstands` · `BWK_SHOTS=1 … SMOKE3D_ONLY=broadwayknown` · `BWF_SHOTS=1 … SMOKE3D_ONLY=broadwayfriends` (five minutes: a whole show).

## Left
Fake theater tickets by the subway, the stub in the scrapbook, Twelve Angry Mechutanim (waits for a song): see `ci-broadway.md`.

## Not checked
A real phone; how the room SOUNDS (laughter against the babble, tests are silent); whether the pause feels right in a real hand (the same ± 0.36 s as the stage).

## Speed on LOW (one page, everything of this branch on the square switched on and off in turns, 8 pairs)
It adds about 2,300 triangles of 300,000 and 2 draws (first version 7,800: on LOW these four people never take the close-up figure, and past 7 m the 70-triangle one: `crowd.js › thrift`).

## Two of the square's tests that waver
- `timessqspeed` compares triangles at whatever moment the traffic is in: the code from BEFORE this branch gave 326,810 (red) and 303,592 (green) minutes apart, the limit is about 315,000. A red there alone proves nothing: measure in one page, on and off.
- `timessqloop` failed once in a run beside two other lanes, then passed alone three times and more; the old code passed too. Cause not found.
