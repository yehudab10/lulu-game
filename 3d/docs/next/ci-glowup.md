# ci/glowup — hand-over (a look + motion round, 2026-12-21)

The owner: "improve any places where graphics and animations may be lacking without sacrificing performance, and bonus points
if performance improves".

## The ranked list (from ~70 rooms, the towns by day and night, motion strips)

| # | what | state |
|---|---|---|
| 1 | Every room bleached: white floor / walls / furniture at the top of the scale, nothing touching the floor | DONE — `interiors/ground.js` |
| 2 | The bar, cheder, urgent care, precinct, bank, courthouse: a missing wall = a blank slab over ~⅓ of the entry picture | DONE — `interiors/frontwall.js` |
| 3 | Lulu on foot: bolt upright, a stiff skirt | DONE — `lulu/person.js` › `carry()`. Clear from the side; from straight behind the change is small |
| 4 | Gelt Street / campus / phone store walls: cream on cream, no trim; the Crown pale | DONE — `dress.js` › `wallTrim`, the Crown's palette |
| 5 | Rooms that cost more than they show | PARTLY — office 249 → 127 draws, the six shells −11…−28. Left: `home` (~170: its usables are many small pieces → `bakeGroup`), `petstore` (~100) |
| 6 | Manhattan: lawns between the towers | DONE — `world.js` › `uPave`. Left: the towers' window grid repeats, the pavements are empty between the lots |
| 7 | Two thieves pictures with overlapping bubbles · dark cars flat at noon · route's helper never seen | NOT STARTED |

**Batch 2 (after the coordinator's look):** nothing hangs within 4.2 m of the door on the new walls, the bar's wall is a lit plum
(`WALLS.bar.warm / glow`), urgent care's whites are taken down further (`white0` on the room's def), pictures re-saved in full colour.

**Not surveyed:** Jerusalem, Tel Aviv, the farm, the tunnel, the campus outdoors, sitting down / getting up, handing over,
arrests, pets, traffic. Jerusalem and Tel Aviv tint the grass the same way Manhattan did (`ground: "#E3D6BC"` / `"#DDD5C3"`):
photograph them and try `pave` there first.

## What it costs (main → here, MEDIUM, the same view; ms = the whole frame in software GL, only good for comparing)

| room | draws | ms |
|---|---|---|
| bank | 55 → 43 | ~122 → ~125 (not re-timed after the last fix) |
| hospital | 81 → 67 | 139 → 98 |
| police | 85 → 74 | 133 → 99 |
| courthouse | 59 → 47 | 120 → 98 |
| bar | 81 → 54 | 150 → 139 (one run) |
| office | 249 → 128 | 68 → 64 (one run) |
| Gelt Street / campus | same | level, within noise (± 5 %) |

The shading alone cost ~15 % of a frame at first; the matte highlight and drawing the shell last (`ground.js`) pay for it.

## How to look and measure

- Rooms: `GLOW_TAG=before GLOW_ROOMS=bank,police [GLOW_POSE=1] [GLOW_VIEW=up] [GLOW_Q=low] SMOKE3D_ONLY=glowuptour node scripts/smoke3d.js`
  (each room through its door shot; `POSE` adds the middle of the room + a turned lens; prints draws / triangles). `GLOW_ROOMS=all` = every room.
- Outdoors: `GLOW_AT="name:js;;name:js"` or `GLOW_AT=@file`, `GLOW_TIME=night`.
- Try the shading's numbers without editing: `?groundtune=dark,rise,white,colour`; `?roomground=0`, `?onedraw=0`.
- Before = the same command in a `git worktree` of main. Times in this container are software rendering: only before vs after counts.
