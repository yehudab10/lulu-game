# ci/polish48: polish of everything new since 2026-12-23 (base acec3eabe)

Fixes only: no new features, pop-ups, modes or coins. How I look: `SMOKE3D_VIEW=390x844 SMOKE3D_ONLY=<file> node scripts/smoke3d.js --shots`
(every picture at a phone's size; `scripts/lib/layoutaudit.js` prints what is cut off or on top of each other), then 844x390.

## The list (worst first; ✅ done)
1. The dark round, looked at upright, then sideways: latelulu, insure, estate, hungry, drlulu, bossnap, gone, vanish, missing, kugel, oneinch, weave, computer, hands
2. The camera's 6.7 m jump near lap metre 10600 (`sweeproad3`)
3. "First time here +25" on her speech bubble in the shul
4. `route`: any hotwired minivan is "Ima's minivan"
5. The bank job, the state line, chases, the roadster (a friend sees the two officers, the dogs, the light)
6. Israel: the two hotel lobbies, the makolet's old till, the bribes envelope
7. The rich life: the gala's brawl talks over itself
8. The four pairs of stories that never hear of each other (ci-weave.md)

Shared with `ci/glowup6` (2026-12-25): it owns core/ (renderer, quality, camera), models.js, lights, materials, people, instancing, the Blender models. A fault there is written down here, not fixed here.

## Done so far
- Every dark story looked at at 390x844. Fixed: a visitor's words lay on the picture she copies (Dr. Lulu), the target and the photo both cut off (the hitwoman), Tunkel's bill under the coins, Zzz on her words and Mrs. Shpitz's head in a tree (one inch), the clock on "LULU'S PLACE", "TALK TO a MAN".
- The shul waits for "First time here"; Ima's minivan is only Ima's (and keeps its handling after a stop); one voice at a time in a brawl (gala, bar); dents clear of the Roadster's doors.
- The tower hotel's lobby is the other way round, with the sea; the makolet's till is played by hand (`robbery/streettill.js › byHand`, the same sums).
- A friend in her group sees the dogs, missiles, officers (roadblock, state line) and the helicopter's light: `x.fo`, <= 6 things on the update she already sends, 0 messages (`law › partyOut`).
- Four pairs of stories hear of each other, a line each, once (`weave/dark.js › aside`).
- Upright phones: the sergeant and the judge in Israel, the one-fry dinner, the film set's words (under the set), the two-player bank job's line, both feds whole (`feds/agents.js › twoShot`).
- Sideways (844x390, 24 files looked at): a room's name plate stops beside the hearts / the phone button (`hud.js › dockSign`).
- Slice 1 (46473fa1) is on main.

## Seen, not fixed
- `ruckus` ("she winds up again") is flaky on clean main too: 2 of 3 runs red there, 2 of 4 on this branch.
- The bribe envelope still works only at the car window (agreed with the coordinator: each bribe is a place of its own).
- One inch: the "?" over the sleeping man can lie on her words for a moment, sideways. It is what tells her he heard, so it stays.
- `roomsign` ("Find a car to borrow" on the objective line) was red before this branch (99b3d87d).
- The camera's 6.7 m jump near lap metre 10600: three drives from 9800 to 11400 on 2026-12-25 were calm. Not reproduced.
- Slice 1 moved the wall clock in a home of her own onto the wall where pictures hang (`gallery` red); slice 2 puts it back and hangs her name card lower.
