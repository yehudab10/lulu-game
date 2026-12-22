# 📐 ci/bigidea — hand-over (roadmap 88, part A)

The plan + the owner's words: `ci-bigidea.md`. How it works and how to add a row: ARCHITECTURE › The big idea.

## Where it stands
- **Step 1, finished + green 2026-12-22 (check `git log origin/main` for whether it has landed; the landing was waiting for a permission):** the contract (`ideas.js`), the data, the sentence screen, fights and answers, the towns' numbers with
  second effects, size 1–5 and who notices (street, paper, radio, chat, a picket line), the shareable row + `replay`. Sentences that need a building are left out until `ctx.works.raise` exists
  (`I.needsWorks`, `E.works()`).
- **Step 2, next — the ties.** `ctx.bigidea.town(id)` gives the numbers; nothing outside reads them yet. To do: shop prices, rents (hers as a
  landlord and as a tenant), election mood (`careers/govern.js › record`), protests at City Hall (`TOPIC_HOOK`), court for a lawsuit and a
  forged order (`RISKS[].tie`: forgery · owes · asked · nephew · fickle · mood · bill · stuck · line), `ctx.scandal`, the family's debt, stocks.
  A ✋ way in: the mayor's desk (`open({ how: "order" })`), a FOR LEASE sign, an empty lot (`open({ where })`).
- **Step 3 — building** with ci/works (they add lots with `addWhere`, we call `ctx.works.raise(idea, lot)` / `remove(id)`), no permit end to end.
- **Step 4 — other people's ideas** she fights with the same blocks. Then write down what the relay would need; don't build it.

## Decided
- A beat = 3 to 30 minutes of play while people fight over it (by size, `PACE`), 15 once it stands (a morning / an evening).
- The odds are real plays of the idea: once with nobody answering, once with a reasonable player (one answer a beat, 600 coins). Shown as "leave it to them" / "fight for it".
- Children and Ima: talk or meet halfway only (menu, `act()`, `cleanRow`).
- How hard a big idea is comes from the idea alone; who she is makes it LOUDER, not harder.
- "By order of the mayor" from somebody who isn't the mayor is allowed: it's forged, starts weaker, and may be found out.
- "Close" and "tear down" only take things we made up (the cart with the rude sign), never another feature's shop, never a player's.
- A shop of hers pays 1/240 of what she put in each calm beat (close to a house's yield); other people's money never pays her.

## Unsure of
- Nothing can fall before beat 4, and a beat of a fight lasts longer the bigger the idea is (`ideas.js › PACE`: 3 minutes of play for a small one, 25–30 for size 4–5 = about 2 hours at least). Ima texts her when the first fight comes and when she is losing. A coaster on her own money: left alone 11 %, fought for 73 %.
- `person().act` (stop, point, photo…) is decided but nobody plays it: it needs a hook into the crowds (homes / foot / life).
- Row votes (`c`) have no screen yet: other players' answers (back, fight) wait for the relay registry of ci/works.
- A funded or opened shop can't be seen in the street yet (step 2: a FOR LEASE front could carry its sign).
- Fighting for an idea may be too easy for a nobody (freezing the rents by a forged order: 83 %).
- The first cards for DO are sorted by what people care about most; the coordinator would like them grouped by where + who she is.
