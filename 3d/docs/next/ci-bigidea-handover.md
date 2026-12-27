# 📐 ci/bigidea — hand-over (roadmap 88, part A)

The plan + the owner's words: `ci-bigidea.md`. How it works and how to add a row: ARCHITECTURE › The big idea.

## Where it stands
- **Step 1** (2026-12-22): the contract, the sentence screen, fights and answers, the towns' numbers, sizes 1–5, the shareable row.
- **Step 2** (2026-12-22): the town feels it · people act it out · ways in from the world · other people's ideas (npcs', and other players' laws over the relay).
- **Step 3** (2026-12-22): ① building against somebody's idea + ② npcs hold back in a busy town: DONE. ③ no permit, the law's side: DONE (the paper on the fence, the crew waiting and "seized" are ci/works': below) · ④ partners: DONE, waiting for the relay (`WORLD.ideaMates`: deploy with 0, look at `/ideas/config`, set 1, deploy again; then add its note, below).

## The no-permit contract (sent to ci/works; bigidea owns the law, works the site)
- `I.paperOf(run)` → null | { who, name, night }, pure, from `replay(row)` on every screen. Up and not `night`: the building stays at "frame" at most and no ribbon is cut;
  gone: it jumps to where its clock is. `night` 1: the paper's still up, lamps, it goes on.
- bigidea calls `ctx.works.paper(site, p | null)` for her own run; the ✋ on the paper calls `ctx.bigidea.paper(site)`; `ctx.works.lose(site, "seized")` = the town opens it.

## Partners: the note for whatsnew/notes.js once WORLD.ideaMates is 1
> { id: "in-it-together", kind: "small", emoji: "🤝", title: "In it together", text: "Like somebody's idea? Ask to go in on it. You share the bills, the arguments and the blame. If the judge calls, bring a friend." }

## Partners, as built
- The relay: a table `idea_mates (id, pid, st, t)` behind its own flag (`WORLD.ideaMates`, told in `/ideas/config` as `mates`): ask → the owner says yes → one partner an idea.
  Hers go beside the owner's: `p: [[beat, who, act, pick]]` in the row, counted on the NEXT beat (as votes are), so the owner's `a` never changes under her.
- The partner pays into it on her own phone (a sink), half of each upkeep each, her till is a rate on what SHE put in; found out = both in 2B. No coins between accounts.

## Decided
- A beat = 3 to 30 minutes of play while people fight over it (by size, `PACE`), 15 once it stands (a morning / an evening). On a lot: two real hours (ci/works).
- The odds are real plays of the idea: once with nobody answering, once with a reasonable player (one answer a beat, 600 coins).
- Children and Ima: talk or meet halfway only (menu, `act()`, `cleanRow`). A child may ask for a parade, nothing else.
- How hard a big idea is comes from the idea alone; who she is makes it LOUDER, not harder.
- "By order of the mayor" from somebody who isn't: allowed, and forged. Each answer is 10 points harder, each fight pushes 1.8 ×, it's found out more often
  (freezing the rents as a nobody, fought for: 88 % before, about 73 % now). Found out = the front page, a judge (a fine of 120–400, or only a warning), a warrant if she
  doesn't come within two calm beats.
- A law beats the market, in four fixed steps. Frozen means LAST MONTH's price (10 % less): a freeze nobody can see isn't one.
- Fares: what she PAYS (the coach). What she earns as a driver doesn't move: a fare law must not be a pay rise.
- The vote reads the town's numbers, at most two people's worth either way, on her own ballot and the shared one.
- Gelt Street: up 0.8 %, down 3.5 %. A round trip costs more than 0.8 %, so nobody buys before her own law.
- A lawsuit is won by the defence that answers what they SAID they're afraid of. The odds don't count on it (`acts › place`).
- What features/works builds has its own fence, crowd and picket line: no boards and no scenes of ours for a run with a `site`.
- An npc never empties the town's pockets (no free rents or groceries of theirs), never puts anybody's name on anything, and runs out after ten calm beats.
- Another player's law touches prices she pays, inside the bands; never what her own tenants pay, never coins.

- Against somebody's idea: an npc's loses people to it every beat, standing or not; a player's gets one "no" and nothing else, ever. A stand or a garden comes down when there's
  nothing left to be against.
- No permit is a gamble that's a little cheaper: without one a coaster stands 53 % of the time when fought for (59 % with), a spinner 43 % (87 %). Bought late, it's dearer than at the start.
- One partner an idea. She's worth a lot (400 random ideas: 202 stand alone, 276 with her) and never makes one worse. Either can walk away; a "no" is for good.

## Unsure of
- One npc idea every 45 minutes of play in the town she's in: right, or too many boards?
- `EVERY` = 3 minutes between looks at the shared list: cheap for the relay; a friend's new law takes that long to show unless she walks into town.
- The crowds stand on the pavement of a real street: a board can be near a door. Nobody is solid, so nothing is blocked.

## Left
- **Blocked players** (seen by ci/moon 2026-12-27, read in the code, not tried): `relay.js › blocked()` and `mates.js › blocked()` compare only the card name `b.n`. A block that comes from the server carries the username as `b.u` and may have no `b.n` at all: that player still shows up here. `space/moon/shared-net.js` does it with both.
- Somebody of the town with an idea against HERS (the earlier session built one on `ci/bigidea-partners`, commit 0365ca2f7, not merged: its partners and rivals are a second version of what's here).
- `ctx.works.seizes = true` from ci/works turns "the town took it" on; the paper itself is theirs (`works/papers.js`).
- An idea that stands and is hers pays its upkeep from the phone's page only: nobody in the street says "it's due".
- Asking to go in on a RIDE or a building from its own ✋ (features/works): `ctx.bigidea.open({ run: id })` has the button once `E.GUESTS` holds lots; today only laws, prices, shops and camps are asked about.
- An npc who goes in on hers, or on another npc's.
- Rows from ci/animals (a petting zoo, goats instead of lawnmowers) and ci/ruckus (the fear way): each needs a line in `scenes.js › FIGHT` / `DAY` too.

## Tests + tools
`bigidearules` (Node, ~100 s: every sentence, the row, the odds, prices, landlords, boards, defences) · `bigidea` (the screen) · `bigideaworld` (prices, court) ·
`bigideastreet` (crowds; `--shots` = every scene) · `bigideaways` (the pad, people who ask, npcs' ideas) · `bigideapals` (two players on the local relay) · `bigideaagainst` · `bigideapermit` · `bigideamates` (partners, two pages) ·
`node scripts/bigidea-read.mjs 50 [seed] [mayor's town]`: read it after every row you add. `ctx.bigidea.debug.E.FORCE = { world, roll }` in tests.
