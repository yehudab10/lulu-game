# ci/il-sea — the Dead Sea, and an apartment on paper (roadmap 111): plan + hand-over

The owner, 2026-12-24, of the list of ideas: "Tbh I like 6-17. And yes money is allowed to be made there." Shared plan: `ISRAEL2.md`.

## 12 · THE DEAD SEA — done (landing 1)
What and where: ARCHITECTURE › The Dead Sea, FEATURES › deadsea. Decisions:
- A stand-alone town, not a room: real sky, evening, friends, foot, the map. Sea at −z so the evening sun lights the hills across the water.
- One function draws the sky, the hills and the mirror. No second render, 2 draws, the same on LOW.
- JUMP and ROLL keep their buttons (stand, roll): nothing new to learn, and the thumb already knows where they are.
- Nobody writes down that the lady with the hat is always right. She's pink, she says "mamele", she's every third voice.
- The mud on her face is a grey-green clay mask with clean eyes and mouth. It must never read as a skin colour: keep it so.
- No coins for floating, mud or statues. The way to make money of it is the crate of mud in the suitcase trade (its own appetite at Mr. Pinter's; traderules holds the ceiling).
Not done: friends see her sit in the water, not lie; they don't see the mud. The regulars are each player's own.

## 11 · AN APARTMENT ON PAPER — done (landing 2)
What and where: ARCHITECTURE › An apartment on paper, FEATURES › onpaper. Decisions:
- One lot, one deal at a time: the street shows ONE hole and it is hers. Sold → tomorrow Kobi has "a new one" on the same lot. Living there → no more deals (she can't sell her own bed).
- "Over real days" is the concrete, said by Kobi, not a timer: a day she doesn't come costs nothing and moves nothing.
- Every bad deal can be seen before it goes bad (test: 100 % of them). Her first one never disappears: it teaches knocking.
- Selling is one worry a day of Dr. Ra'anan's, answered well, so-so or badly; the offer then stands for the day.
- The seventh floor is decided on the spot (up, or it comes down that afternoon): she sees it, nobody writes to her later.
- No coins from the committee: Mazal owes her one (features/guys).
Not done: friends each see their own lot. Nothing sells the flat once she lives in it (on purpose; ask the owner if he wants it).

**Found late (both parts):** an empty lot inside a town block must say so (`ctx.useit.lots(fn)`), or `features/unstuck` takes her for trapped after two seconds and puts her on the sidewalk. A `foot.script` with `ctx.cam.cinematic` needs `ctx.cam.snap()` (a cut) or `blend()` (a glide) first: otherwise it eases in from the last scene's shot. Test `onpaperpaths` plays the favor, the permit, the seventh floor coming down and the note.
