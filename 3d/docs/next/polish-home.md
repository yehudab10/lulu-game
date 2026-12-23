# 🏠 ci/polish-home — Midwood + Lakewood on foot, and life at home (roadmap 92, started 2026-12-23)

Played first (2026-12-23, a new save + `&enable=all`, phone sideways + upright, offline and on a local relay). What holds this part
back, best first:

| # | what a player notices | measured / seen | job |
|---|---|---|---|
| 1 | **The shopping streets are empty.** Online (how nearly everybody plays) walkers only go round whole blocks, so Kings Highway and Avenue J's north side — over half of Midwood's shops — never have a single one; and it's the same few people at 8 am, 5:30 pm and midnight | people within 25 / 45 m, 5:30 pm, seven shops: online 0/0 · 0/1 · 2/4 · 5/7 · 0/0 · 0/3 · 0/0; offline 0–6 | **BIG 1: the avenue keeps the hours** |
| 2 | **Nobody knows who she is.** A passer-by's gossip knows one thing (a burglary); 💬 SAY HI is one small pool whether she's mayor, wanted, on Broadway or broke; at home Ima says the same | `crowd.js` › react / crowdTalkSpot, `PED.gossip` | **BIG 2: the block talks about her** |
| 3 | **The first minute.** Walking up to her own front door the lens ends over her head looking down at the siding; the hedge fills the bottom of the opening picture; "Pop into a shop" is ticked by going into her own house; "Is everyone DRUNK today?" on an empty lawn; NEW MOVE card on top of ROLL! | pictures in the first landing | small fixes, one landing |
| 4 | Rooms, doors and buttons used the same way everywhere; hitches on the way in | to look at after 1–3 | |

## Decided
- The new street people are a second kind of the SAME crowd (same instanced figures, same ✋ SAY HI, same scatter / fight / look): no new draw
  calls. Where each is comes from the clock alone (golden rule 11 (a): the same people on every screen, 0 messages).
- `ci/newlook` owns bodies and street furniture: only WHERE people are and WHAT they do changes here.

## Sync log
- 2026-12-23 — survey, plan.
