# 🏗️ ci/works — hand-over (roadmap 88 B: what gets built)

The plan and the owner's words: `ci-bigidea.md`. How it works: `3d/ARCHITECTURE.md` › What gets built.

## Where it stands
1. **A ride of her own on Coney's empty plot: LANDED 2026-12-22.** 12 moves × 15 themes, plans → hole → scaffold → ribbon → riding → the box → tear down.
2. Buildings from an idea's tags + a seed, a registry of lots in Midwood + Lakewood, then Manhattan: next.
3. Coney's powers (the Boardwalk Association, Fink, the booths' protection, the inspector), holding a plot, building without a permit: with ci/bigidea.
4. Friends see what she built (room notes); the shared boardwalk's needs written down.

## Decided
- The ride itself stands on the plot while she chooses: no separate picture, no sliders. Fink's menu is six words she can change.
- Building takes 4 / 7 / 12 real minutes by size (cheap ¾, careful 1¼), goes on while she's away; overtime = 12 % of the price for what's left.
- Money is bigidea's rate (240 beats to pay back), counted in PLAYED time, so nothing piles up overnight. The box holds 12 beats: then Tzvi shuts the gate until she empties it (a full box, not a cap on her).
- Her own ride is free to her. Scrap 10 % of the price once open; half back if she calls it off while it's a hole.
- `layout.js`'s height for the plot is 30 m now (was 14): nothing stands behind it but the back of the shops.
- The ribbon needs her: a finished ride waits for her to open it.

## Look, test
`node scripts/works-sheet.js rides --n 24 --seed 5` (also `cars`, `--night`, `--each move`, `--only move=drop,theme=pickle`). `SMOKE3D_ONLY=works|worksride|worksrules|worksleaks node scripts/smoke3d.js --shots`; `WORKS_RIDE=coaster,pigeon,1,1,0,4 WORKS_UP=1 WORKS_TIME=night`.
