# ci/il-trouble — the station and the judge, then the beach chair boss (roadmap 108)

Shared plan: `ISRAEL2.md`. The owner, 2026-12-24: "Tbh I like 6-17. And yes money is allowed to be made there."

## For the other builders: trouble ends at the station
`ctx.iltrouble.caught({ what, kind?, who?, cost?, where?, back? })` → true when it took over (from the street, a room, anywhere on foot).
- `what` as somebody would say it: "selling falafel without a paper". `kind`: `beach stand building paper road bump spy` (else read from the words): it decides
  Mizrahi's question and two of the judge's three points. `who` called it in. `cost` = a full fine, 20…400 (default 60).
- `where` = a destination id (default: where she is); `back` = `{ dest, x, z, h }` local metres, where the lift puts her down again.
- The one check that is right on every branch: `ctx.abroad.trouble({ what, … })` (the station, or the old flight home while it's off). The check in ISRAEL2.md,
  `(ctx.iltrouble?.caught || ctx.abroad.deport)`, works too: `caught` also takes a plain string.
- Afterwards: event `iltrouble:free { how, kind, cost }`: `free fined scrubbed vouched slipped plane flew`.

## The station (landing 1)
- One room on Yaffo between City Hall and the King Dovid (`features/iltrouble`). Mizrahi asks about what she did (his question follows `kind`), quotes what she
  said LAST time, asks who / her mother / seeds. A good word from him counts in court.
- **The judge:** the same table with the sign turned round. Her mood today × the hole in her own point × something overheard on the bench × getting a word in while
  she breathes (one button). Never the last hearing's points, a style used twice is worth less.
- **The crates:** in the shuk, by hand (finger / stick / mouse), the brush dries out, ✋ dips it. Volunteering skips the judge.
- **Somebody signs:** Ruchie always; Zvika after a game, Moti after his tour, the savta from the second visit. Three calls, on her feet. Forgetting them costs.
- **The cake:** the pink box on the refrigerator. Walk while they sing, stand when they count. Then "CAKE GIRL!" on the street: come along, send out for a cake, or run.
- **Shabbos:** nobody writes; she goes, it waits. **Reload:** she's on the same chair. **Flying home with it open:** gone, and they're a little hurt.
- **The plane** only when they are worn out by her AND she loses in court (`rules.js › weary`: brought in +1.2, slipped / ran / let a friend down +2, scrubbed −2,
  a point a real 8 hours). Paying up or scrubbing never gets there (`iltroublerules`).
- Every old way to the plane is routed through it: `law:arrest` abroad (`abroad/index.js › trouble`). Soldiers still arrest nobody: the third time in a day they make a phone call.
- Tests: `iltroublerules` (Node), `iltrouble`, `iltroublework`, `iltroublecake`, `iltroublelast`, `iltroublenames` (a name to the judge, everybody who signs, one let down, one voice at a time). The beach: `ilbeachrules`, `ilbeach`, `ilbeachparty`, `ilbeachrun`, `ilbeachnames`, `ilbeachpals`.

## The beach (landing 2)
- `features/ilbeach` (FEATURES + ARCHITECTURE have the shape). A real paper = `ctx.misrad.has("beach")` + `check("beach")` + `papers.kind("beach")`; it covers ONE row; Zalman sends her (`ctx.misrad.want`).
- **Numbers** (`rules.js › simulate`, 400 hours each, coins an hour, everything it costs in it): careful (a dozen chairs) ~1,035 · one row with a paper ~850 · careless ~−140 · greedy (forty) −2,240. The bench's
  honest hour is 894–951. In the benchmark as `ilbeach`, held to the three-player bands, no violations.
- **The twenty seconds are measured, not guessed** (`ilbeachrun`: the stick held, a second and a half to react, no teleport): 8 seats 12.4 s running / 14.2 walking, 16 seats 18.3 s, 40 seats 17 hats. With her
  arms full of hats she can hurry, not sprint (`insp.arms` 3.5 m/s). `rules.js › RUN` holds those times; the sim reads them. How long a sale takes (`sim.talk`) is still an estimate.
- Not in the sim: umbrellas (+30 % on a row for 70 coins) and the cart; both make a good player a little better and a big beach no easier to hide.
- Ideas left: the old man bringing his friends, a photographer from the Shmooze, Row A for somebody famous (invented).
