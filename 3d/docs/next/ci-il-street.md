# ci/il-street — the falafel war, real shops, one flake (roadmap 109)

The shared plan: `ISRAEL2.md` (8, 16, 17). What it is now: FEATURES.md › ilstreet; how it's built: ARCHITECTURE.md › Israel's streets.

## Decisions
- **The two stands face each other** by the City Hall tram stop (z 50). SHMALAFEL hangs four times on Yaffo ("the painter had a sale"); the war is at this one. THE OTHER stands on the empty face
  across the tracks: Rafi put it there so he'd see his brother every day.
- **"More salt" was their mother.** Each brother heard it behind his back and took it for the other. She told them that night; neither believed her; then she noticed that two sons who don't talk
  to each other come and talk to her. Nobody is the villain. Being found out by both is also a way to the peace: it's the first time they speak.
- **The third stand** is the family's old one behind its shutter on Agrippas (the emptiest street, right under their mother's window), not a third counter in the middle of Yaffo.
- **Money** (`rules.js`, `money-benchmark.mjs`): careful ≈ 81 a shift, 1,110 the first hour (home: 894 a decent hour, 1,111 to 2,485 an excellent one), careless ≈ 34; after ten shifts a day the street
  has eaten and earn's slope takes over. Secrets: careful +37 a job, careless −28, greedy −36. Her own stand: careful +97, careless +28, greedy −52. No caps.
- **Why nothing ever walked up to her in Israel:** `abroad/region.js` makes being abroad an activity, and every scheduler asks `ctx.engaged()`. That is right for the American ones, so the rule stays and
  Israel has its own small life (`life.js`, asks `ctx.engaged("abroad")`): one person, minutes apart, never while she's in anything, never in the Old City.
- **How rare is snow:** 1 winter day in 8 (about 12 a winter), every 35 minutes of that day, so half an hour there always has it. Ruchie texts her at home that day if she's been to Israel. The first ones:
  25, 27, 28 and 30 December 2026.
- **LOW:** the falling snow is the atmosphere's one draw; the white is a few sums in the town's own materials, patched only on a snow day; one scene of people instead of two.
- **The old stand** stands at z −158.4 on Agrippas: at −154.8 the street lamp at (−118.3, −154) stood between the lens and her counter.
- **The trams stop at the story's moment** (`haltAt()`), not when each screen got round to it. A hidden tram (between two runs) keeps its last z: compare only the visible ones.

## Not done
- The falafel stands aren't shared: a friend sees her working, but each player has her own war. A shared one needs claims (MULTIPLAYER.md › 4).
