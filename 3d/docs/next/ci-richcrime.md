# 🐐 Rich people's crimes (roadmap 94) — `features/richcrime/`, `ctx.richcrime`, branch `ci/richcrime`

The owner, 2026-12-23: "I like the rich people crimes- do the whole list with all our rules [and] connecting it to the game."

## The idea in one line
Three things money buys that it shouldn't, each with ONE person she'll remember, more than one ending, and a town that talks about it after.

| step | what | people | lands as |
|---|---|---|---|
| 1 | 🦺 COMMUNITY SERVICE + 👯 LOLA, who looks almost like her | Mrs. Wasserman (Sanitation), Lola | `site.js` `lola.js` `court.js` `vest.js` |
| 2 | 🐐 THE ISLAND: one mailbox, one goat | Mr. Feifer (Arrangements), Kalman (the goat), Agent Ziffer (Revenue & Regret) | `office.js` `island.js` `hidden.js` `ziffer.js` |
| 3 | 🎓 COUSIN DUDI GOES TO KOLLEGE | Dudi, 23; the dean; Mr. Feifer again | `cousin.js` `studio.js` `dean.js` |

## Decided
- **One fixer for all of it.** Mr. Feifer's office is one small room and a wall of brass mailboxes; each mailbox is a company. He asks what she needs (rule 13).
- **Court OFFERS the vest** after a fine (`law/court.js › FINE_HOOKS`): she picks. A conviction is a conviction either way. Hours = pieces of litter picked up, 8 to 20. No clock: she can stop, come back, or pay the fine after all, any day. Forgetting it for days = a letter, then a warrant.
- **Lola** has a mind of her own. What Lulu tells her to be ("be nice" / "say nothing" / "be me") decides what can go wrong. While she works Lulu has to be somewhere else: seen beside her = two Lulus.
- **Hidden money is not magic.** Everything else already takes from the wallet and the bank, so money that is in neither is out of reach. It costs a fee in and a fee out and never grows. Every played day it is there something may bring it out.
- **Honest way back always there:** walk up to Agent Ziffer and pay up: tax and a small fine, no charge.
- **Dudi is a grown-up** (23). The dean, the paper and the court know about the boat picture sooner or later. He may be terrible or wonderful, honest road or crooked.
- **One job pays: carrying other people's envelopes to the island** (`run.js`; the owner, 2026-12-23: such jobs were "too strict"). Careful comes out clearly ahead, careless about even, back to back loses; caught costs less than one job pays. Everything else is a sink, or saves less than it risks; hidden money never grows (sims: `scripts/tests3d/richcrimerules.js`).
- Shut on Shabbos / Yom Tov; nothing in Dina's mode; US towns only.

## Events for others
`richcrime:service` { phase: "given" | "piece" | "done" | "skipped" | "paid" } · `richcrime:lola` { phase: "hired" | "seen" | "done", how } · `richcrime:hidden` { phase: "in" | "out" | "found" | "settled", n, how } · `richcrime:run` { phase: "out" | "paid" | "caught" | "closet" | "eaten", size / n } · `richcrime:papers` { what } (something a raid on her computer could find) · `richcrime:cousin` { phase, how }

## State (2026-12-23): all three built, ON
Files: see the header of `features/richcrime/index.js`. Tests: `richcrime`, `richcrimevest`, `richcrimelola`, `richcrimeisle`, `richcrimetax`, `richcrimerun`,
`richcrimecousin`, `richcrimeriver` (each about a minute, `--shots` with `SMOKE3D_FAST_SCALE=1` for full-size pictures), `richcrimerules` (Node).
What other files got: `law/court.js` (FINE_HOOKS, WITNESSES), `core/talkcam.js` (the dialog option `framed: true`), `heist/bank.js` (our three rooms on
TOWN_INTERIORS: a NEW room of ours reached from another room must be added there or the town is packed away behind her), `connect/tales.js` + `leads.js`.

## Good to know
- A joke inside *stars* is ACTED, never shown (core/showit.js). The words outside must carry the line.
- A room straight into a room goes through `island.js › step`.
- Litter lies on the building side of the walk; in a test stand her there too, or a car gets her.

## Left (none of it blocks)
- Lakewood has the vest and Lola, but Mr. Feifer only has a front in Midwood.
- `evidence.js` gives ci/computer's raid its notes; a yacht / a painting as a way to move umbrellas (ctx.yacht, ctx.art) once those are on main.
- Lola in more places: today she stands by the courthouse only.
