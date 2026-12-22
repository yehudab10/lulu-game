# 🏗️ ci/works — hand-over (roadmap 88 B: what gets built)

The plan and the owner's words: `ci-bigidea.md`. How it works: `3d/ARCHITECTURE.md` › What gets built.

## Where it stands
1. **A ride of her own on Coney's plot: LANDED 2026-12-22.** 12 moves × 15 themes, plans → hole → scaffold → ribbon → riding → the box → tear down.
2. **The same ride for everybody: the game's side + the relay's half: ON since 2026-12-22 (`WORLD.ideas: 1`; the note is in).** `server/ideas.mjs` (its header = the endpoints; `node server/test-ideas.mjs`), `net.js`, `rows.js`, `mood.js`, a plot a lot. Works with the switch off, on, and the relay down (`workspals`). **To switch on:** the coordinator deploys with 0, looks at `/ideas/config` (`{ off: 1 }`), sets 1, deploys again. Then add the note below to `whatsnew/notes.js`.
   > 🎡 **One boardwalk for everybody** (big): "What you build in Coney Island now stands there for everyone. Ride your friend's herring wheel. Tell Tzvi if you like it."
3. **The balance: settled** with ci/bigidea. A beat on a lot = 25 minutes of play or more, and never two within 2 real hours (engine + relay); nothing falls before beat 4; Ima texts at the first fight and when she's losing; a letter from Mr. Fink with coins when it's down. A coaster: about 15 % stand alone, 70–79 % fought for; an enormous one about 4 % / 52 %.
4. **Buildings on town lots:** two in Midwood, two in Lakewood, 21 things (`building.js`, `townplot.js`). Shared through the relay like the rides (same rows: `workstownpals`). Left: rooms behind the doors, a slide she really slides down, walkers going in and out, Manhattan's lots, `fund` / `open` a shop that needs no lot showing on a FOR LEASE front.
5. Coney's powers (the Boardwalk Association, Fink, the booths' protection, the inspector), building without a permit end to end. The red stop-work paper: `ctx.works.paper(id, on)` is called by bigidea's engine, not built.

## Decided
- The ride itself stands on the plot while she chooses. Building takes 4 / 7 / 12 real minutes by size (cheap ¾, careful 1¼); overtime = 12 % of the price for what's left. A ride can open while it's still being argued about.
- Money is bigidea's rate (240 beats to pay back), in PLAYED time. The box holds 12 beats. Her own ride is free to her. Scrap 10 % once open, half back while it's a hole; fought down 25 %; taken down by reports 50 %. Always under what it cost.
- **One lot a player in a town**, on or off the relay; hers for 14 days, kept again in the last 4 for ground rent (2 %). When her time is up it stands until somebody wants it and no other lot is free. Not seen for 6 days = the lot goes.
- **Losing a lot never loses the ride:** it goes up again on the next free one as it stood; till then it's at a fair in New Jersey and the box still comes to her. Only a lost fight or five reports take the ride itself, and she's written to.
- Five different reporters = down the next day, and three days before she may build again. Only she sees that it's coming.
- `raise` first, coins after. No line when she buys = her own town's ride, entered at the relay the next time she comes.
- No username yet, or the relay down: her ride stands on her own screen.
- One answer a player, counted on the NEXT beat. A stranger's fare goes to nobody. The voters and the owner's id are never sent out.
- A run on a lot takes the row's id before its first beat; if the row comes later, the run stays her own.

## Open
- Three lots on Coney fill up quickly. Measured (`worksspeed`, LOW): three big rides cost +20 draws and +80k triangles from the boardwalk. More would fit on the sand between the steps (x -92, 37, 110, 190; z 123, facing the city).
- What people say about a ride reaches only those standing by it. The paper and the radio know her own ideas only (`bigidea/ties.js`).

## Look, test
`node scripts/works-sheet.js rides --n 24 --seed 5` (also `cars`, `--night`, `--each move`, `--only move=drop,theme=pickle`). `SMOKE3D_ONLY=works|worksride|… node scripts/smoke3d.js --shots`; `WORKS_RIDE=coaster,pigeon,1,1,0,4 WORKS_UP=1 WORKS_TIME=night`.
