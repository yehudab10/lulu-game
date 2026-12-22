# 🏗️ ci/works — hand-over (roadmap 88 B: what gets built)

The plan and the owner's words: `ci-bigidea.md`. How it works: `3d/ARCHITECTURE.md` › What gets built.

## Where it stands
1. **A ride of her own on Coney's empty plot: LANDED 2026-12-22.** 12 moves × 15 themes, plans → hole → scaffold → ribbon → riding → the box → tear down.
2. **The same ride for everybody.** The relay half is WRITTEN + TESTED, not deployed: `server/ideas.mjs` (its header = the endpoints), `node server/test-ideas.mjs`, wired into `mp-worker.js` + `local-relay.js` (`IDEAS=1` switches it on there), `WORLD.ideas: 0`; `civic.mjs` got a read-only `mayorOf(town)`. It imports `features/bigidea/{ideas,blocks,people}.js` (ci/bigidea's: copied here as of 128b8832e; theirs wins in a merge) and `features/works/lots.js`.
   **Left: the client.** (a) `plot.js` keeps its state in one `S`: make it a factory, one per lot of `lots.js`; add plots `extra2`, `extra3` to `coney/layout.js` (free ground: x -166 and -204, z 54; W 15th St is at x -132) shown by `openLots()`. (b) `net.js`: config once, `list?town=coney` on arrival and every ~60 s while there, `hello` once a visit; a lot shows the relay's row, else her own save's. `raise` = `start` first, THEN the coins; a lot lost in the same second costs nothing. (c) her offline ride moves to the relay when it wakes: `start` on its lot, else the first free one, else it waits "in my cousin's garage". (d) stage from `t` (+ `s`: rush, open), so friends see one scaffold; the ride's clock is already shared. (e) seats: 4084-4095 are 6 + 6 hands up for ONE lot; three lots need 2 + 2 each, or free ids elsewhere (the map is in `useit/index.js`'s header). (f) a stranger's ride: ride it (fare from `tune.js`, a sink), back it / fight it (`answer`), report it. (g) `scripts/tests3d/workspals.js`: two players, one ride, `IDEAS=1`.
3. Buildings from an idea's tags + a seed, lots in Midwood + Lakewood, then Manhattan.
4. Coney's powers (the Boardwalk Association, Fink, the booths' protection, the inspector), building without a permit end to end: with ci/bigidea. The red stop-work paper: `ctx.works.paper(id, on)` is promised to them, not built.

## Decided
- The ride itself stands on the plot while she chooses: no separate picture, no sliders. Fink's menu is six words she can change.
- Building takes 4 / 7 / 12 real minutes by size (cheap ¾, careful 1¼), goes on while she's away; overtime = 12 % of the price for what's left.
- Money is bigidea's rate (240 beats to pay back), counted in PLAYED time, so nothing piles up overnight. The box holds 12 beats: then Tzvi shuts the gate until she empties it (a full box, not a cap on her).
- Her own ride is free to her. Scrap 10 % of the price once open; half back if she calls it off while it's a hole.
- `layout.js`'s height for the plot is 30 m now (was 14): nothing stands behind it but the back of the shops.
- The ribbon needs her: a finished ride waits for her to open it.

- **A lot everybody wants:** one lot a player in a town; hers for 14 days, kept again in the last 4 by paying ground rent; when her time is up it stands until somebody else wants it, and only then goes. Not seen for 6 days = gone. Fink finds the next lot when the ones before are taken (3 today). A law lasts 7 days at most. Five different reporters = its time is up tomorrow (never at once: friends can't knock a ride down).
- One answer a player, counted on the NEXT beat, so what already happened never changes. The voters and the owner's id are never sent out.

## Open
- A coaster on Coney is fought down in 196 of 199 replays with no answer from her, at beat 2 (~5 minutes): told ci/bigidea.
- For rides raised by works the box is the money: bigidea must not pay `till` as well.

## Look, test
`node scripts/works-sheet.js rides --n 24 --seed 5` (also `cars`, `--night`, `--each move`, `--only move=drop,theme=pickle`). `SMOKE3D_ONLY=works|worksride|worksrules|worksleaks node scripts/smoke3d.js --shots`; `WORKS_RIDE=coaster,pigeon,1,1,0,4 WORKS_UP=1 WORKS_TIME=night`.
