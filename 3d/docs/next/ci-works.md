# 🏗️ ci/works — hand-over (roadmap 88 B: what gets built)

The plan and the owner's words: `ci-bigidea.md`. How it works: `3d/ARCHITECTURE.md` › What gets built.

## Where it stands
1. **A ride of her own on Coney's plot: LANDED 2026-12-22.** 12 moves × 15 themes, plans → hole → scaffold → ribbon → riding → the box → tear down.
2. **The same ride for everybody: the game's side + the relay's half: ON since 2026-12-22 (`WORLD.ideas: 1`; the note is in).** `server/ideas.mjs` (its header = the endpoints; `node server/test-ideas.mjs`), `net.js`, `rows.js`, `mood.js`, a plot a lot. Works with the switch off, on, and the relay down (`workspals`). **To switch on:** the coordinator deploys with 0, looks at `/ideas/config` (`{ off: 1 }`), sets 1, deploys again. Then add the note below to `whatsnew/notes.js`.
   > 🎡 **One boardwalk for everybody** (big): "What you build in Coney Island now stands there for everyone. Ride your friend's herring wheel. Tell Tzvi if you like it."
3. **The balance: settled** with ci/bigidea. A beat on a lot = 25 minutes of play or more, and never two within 2 real hours (engine + relay); nothing falls before beat 4; Ima texts at the first fight and when she's losing; a letter from Mr. Fink with coins when it's down. A coaster: about 15 % stand alone, 70–79 % fought for; an enormous one about 4 % / 52 %.
4. **Buildings on town lots:** two in Midwood, two in Lakewood, 21 things (`building.js`, `townplot.js`). Shared through the relay like the rides (same rows: `workstownpals`). Left: rooms behind the doors, a slide she really slides down, walkers going in and out, Manhattan's lots, `fund` / `open` a shop that needs no lot showing on a FOR LEASE front.
   **Rooms behind eleven of the doors: LANDED 2026-12-22** (`room.js`).
5. **Four more lots on the sand** (they open after Fink's three; the relay needs a deploy to know them: until then nobody is offered one), **houses that made way** bought back (`realestate/gone.js`), **Coney's powers** (`power.js`) and **building without a permit end to end** (`papers.js`): 2026-12-22.
   **Manhattan's two lots** (Broadway, Pine St): 2026-12-22, offered once the relay knows them.
6. Left: a slide she really slides down, the tower's view, a shop that needs no lot on a FOR LEASE front.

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

- **Power in Coney Island = the Big Idea's own numbers, given faces.** Standing (seven votes), money (Fink's book) and fear (the cousins) each add ONE, only there, only for what she starts from then on; love can't be bought (the golden chair is counted from everybody's yes and no). Nothing pays coins.
- A vote is good for ten days. Slipping somebody 120 coins works half the time; the other half costs the vote of another.
- The red paper: the building finishes, the RIBBON waits, until the paper goes or the crew works after dark. The law's side (acts, odds, court 2B) is bigidea's `permit.js` + `ideas.js › acts`; `papers.js` is the same talk with the inspector standing there, plus the ride with him.
- A thing nobody permitted never stands under the town's name after it falls (the plan's "seized and opened by the mayor"): it comes down and the lot is free for the next player.

## Open
- What people say about a ride reaches only those standing by it. The paper and the radio know her own ideas only (`bigidea/ties.js`).

- The four sand lots + `worksspeed`: all seven full of enormous rides cost up to +46 draws and +126k triangles on LOW from one end of the boardwalk.
- `power.js`: the votes, the book (3,000), the cousins' tenth and light fingers are first guesses; nobody has played them for a week yet.
- The lots marked `late` (sand, Manhattan) are offered only by a relay that lists them in `/ideas/config`. The mark can go once no older relay is about.

## Look, test
`SMOKE3D_ONLY=workspower` (`WORKS_PART=people|paper`), `worksrooms` (`WORKS_WHAT=bakery,chess`), `workssand`, `workstown` (`WORKS_TOWN=manhattan WORKS_LOT=lot2 WORKS_TIME=night`); all take `WORKS_UP=1` and `--shots`.
`node scripts/works-sheet.js rides --n 24 --seed 5` (also `cars`, `--night`, `--each move`, `--only move=drop,theme=pickle`). `SMOKE3D_ONLY=works|worksride|… node scripts/smoke3d.js --shots`; `WORKS_RIDE=coaster,pigeon,1,1,0,4 WORKS_UP=1 WORKS_TIME=night`.
