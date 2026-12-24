# ci/il-office — 🪟 Window 4 + 🫱 I know a guy (roadmap 107)

The shared plan is `ISRAEL2.md`. This is the plan and the hand-over of this branch.

## Decided
- **The office's puzzle is memory, not a wait.** "Who's last?" gets her ONE face ("me") and one person who is out moving the car. People sit
  wherever there was a chair. From then on she has to know whom she's behind, who may walk in and say "I was here", and who may not.
- **Five ways to the stamps:** patience (the two windows send her to each other until she makes them stamp together, on three) · charm (Geula's
  tea, the way she takes it: people in the room know) · a name (Dudi is Zvika's nephew) · somebody else's place · a potato.
- **What it's good for on the day it lands:** a permit for ONE CHAIR, in the sun outside City Hall, with her name on it. She sits, the street comes
  to her, and people hire her to do the office for them (played, paid by how well: about a good hour at home, `rules.js › simErrands`).
- **Favors:** seven people, all the city's own. A favor opens one door once; then he calls, and coming is a small job with her hands.

## Steps
1. ✅ The calls: `ctx.misrad`, `ctx.guys`. 2. ✅ The room and five ways to a permit. 3. ✅ The favors played (stairs, pots, posts) and paid back.
4. ✅ The chair, the errands, tales, a lead, the benchmark, docs, notes.

## Known, and next
- Errands timed by `misradtime` (a bot at her own speed: 123–155 s with the tea, ~192 s the long way round): `ERRAND.quick` 180. A person hasn't been timed.
- Two players in the office: `misradfriends`. A second potato found out in one day ends at the station (`ctx.abroad.trouble`).
- Looked at in software WebGL only, LOW (eight people), MEDIUM and HIGH, by day; the street by night too. 51–65 draws, 61–86k triangles; in and out six times leaks nothing (`misradleak`).
- `alive` was red because the test opens every room bare: `bjWedding`, `bjStairs` now say they need their job and Karatnik's its pieces (`needs`).
- Ideas not built: a friend who holds her place by herself; Geula's son the dentist; Window 3 comes back from lunch.

## Joining a friend in Israel (last job, 2026-12-24)
- It was a real bug: a join put her in her own car for the cut and got her out again with ONE try; in Israel that car then stood on Yaffo, or she stayed in it. Now `openworld/index.js › besideAbroad`: on foot all the way, `ctx.abroad.standsIn(place)`.
- A code / link across the ocean left her in a group of nobody for good (the group's room is per side, `party/net.js`): `party/index.js › soloTick` lets her out after 15 s and says so. Tests `abroadjoin`, `abroadjoinhome`; the friends list: `abroadmp`.
