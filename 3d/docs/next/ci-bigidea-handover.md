# 📐 ci/bigidea — hand-over (roadmap 88, part A)

The plan + the owner's words: `ci-bigidea.md`. How it works and how to add a row: ARCHITECTURE › The big idea.

## Where it stands
- **Step 1, landed 2026-12-22:** the contract (`ideas.js`), the data, the sentence screen, fights and answers, the towns' numbers with
  second effects, the street / the paper / the group chat. Sentences that need a building are left out until `ctx.works.raise` exists
  (`I.needsWorks`, `E.works()`).
- **Step 2, next — the ties.** `ctx.bigidea.town(id)` gives the numbers; nothing outside reads them yet. To do: shop prices, rents (hers as a
  landlord and as a tenant), election mood (`careers/govern.js › record`), protests at City Hall (`TOPIC_HOOK`), court for a lawsuit and a
  forged order (`RISKS[].tie`: forgery · owes · asked · nephew · fickle · mood · bill · stuck · line), `ctx.scandal`, the family's debt, stocks.
  A ✋ way in: the mayor's desk (`open({ how: "order" })`), a FOR LEASE sign, an empty lot (`open({ where })`).
- **Step 3 — building** with ci/works (they add lots with `addWhere`, we call `ctx.works.raise(idea, lot)` / `remove(id)`), no permit end to end.
- **Step 4 — other people's ideas** she fights with the same blocks. Then write down what the relay would need; don't build it.

## Decided
- A beat = 3 minutes of play while people fight over it, 15 once it stands (a morning / an evening).
- The odds are 60 real plays of the idea with nobody answering the fights, not a made-up number.
- "By order of the mayor" from somebody who isn't the mayor is allowed: it's forged, starts weaker, and may be found out.
- "Close" and "tear down" only take things we made up (the cart with the rude sign), never another feature's shop, never a player's.
- A shop of hers pays 1/240 of what she put in each calm beat (close to a house's yield); other people's money never pays her.

## Unsure of
- About half of all sentences come out "It'll probably work" for somebody who walks away. Tune `ideas.js › TUNE` (`push`, `luck`) after real play.
- A funded or opened shop can't be seen in the street yet (step 2: a FOR LEASE front could carry its sign).
