# ✨ The big polish: how the game runs (`ci/polish-engine`, roadmap 92)

Every number is from a machine WITHOUT a graphics chip: bytes, draws and triangles are exact; milliseconds only compare with another run on the same machine. Nobody has tried any of this on a real phone.

## Done
| what a player notices | before → after |
|---|---|
| **The first start is shorter** (the pack: `scripts/pack.js`, `3d/play/`, ARCHITECTURE › What a player downloads) | script on the wire 8.2 → 5.1 MB, 1,430 → 105 requests; before the title in all 11.5 → 8.4 MB. A phone on slow 4G (CPU 4× slower), cold: title after 84 → 52 s |
| **The next start is short**: the worker keeps the chunks (`sw.js`) | ~1,430 files asked about each time → only the chunks that changed (0 when nothing did) |
| **The loading screen moves**: her car drives as the chunks arrive | stood still for the whole script download |
| **A door she has been through opens without the hitch**: compiled shaders outlive the room (`core/kept.js › holdShaders`) | 10–13 shaders made again at EVERY visit, 150–670 ms → 0 (test `roomperf`) |
| **Coming back into Midwood** (`towntraffic.js › tuneLoops`: the lights + car spacing were worked out from scratch in one frame) | 0.16–0.4 s → 0.02–0.05 s the first time, 0 after; the same answer to the last digit (test `towntraffic`). Worst frame of a second entry 1,117 → 318 ms |
| **An old tab can't wipe her progress** (`core/save.js › ownSave`) | a tab left open wrote its old 3D save over the new one when it was hidden or closed: career, houses, all of it. Now the newest tab owns the save, the older one stands still and says so (test `twotabs`) |
| **An hour of play weighs less**: a town she left is let go | ~40–50 MB of dead town stayed in memory (230 → 184 MB on the highway after five trips; test `leakstown`) |
| **The app is smaller**: it carries the pack, not the source as well (`copy-web.js › leftOut`; every source file is still checked) | the bundle 147 → 123 MB (the over-the-air limit is 150) |
| **▶ PLAY is there at once** (batch 3, table below): on the loading screen; a tap is kept until her street is ready | could be tapped after 38.5 → 2.3 s (slow 4G, CPU 4× slower, LOW; MEDIUM 42 → 2.3; the app 7.3 → 0.6) |
| **Her street is whole when she walks out**: ▶ PLAY waited for the town's houses only; the crowd, Ima, the bus stop and her car's other builds came when they came | on a slow line up to 130 models still on the way at the start → none of hers |
| **A dropped line is no dead end**: a lost file is asked for again; the title used to stop at "check your connection and refresh" | test `firststart` |
| **Sound works on an iPhone after a while too, and nothing shouts or whispers** (batch 3) | 23 features each opened a sound engine of their own → one. The salon's breaking glass −17 → −27 LUFS, a splash −22 → −28, a grudge's horn −22.5 → −25; the community's, the town's, the payphone's sounds +3…+10 dB: they were under the music (`scripts/soundmix.js`) |
| **A phone stays cool in a pause and in the 📱** (batch 3) | the world was drawn 60 times a second behind the menu → not at all, the picture stands (alone; with others about as before) |
| **A phone that leaves its Wi-Fi keeps its friends** (batch 4, `core/line.js`) | a silent line: 65 s in the shared world, for ever in a group → 4 s when the phone says so, ~9 s when it doesn't |
| **The camera on foot doesn't pop or rock beside a house** (batch 4, `core/camera.js`, test `glidewall`) | a wall coming between: 2–3.6 m nearer in ONE frame → at most ~1 m, begun a third of a second before; on her own lot it rocked every five frames and ended in her hair → it stands still in the clear; a glide with a wall on its way jumped halfway → goes round her, or is held in on her side (polish-road's; with it my cut at once was one too many: 19 cuts of 48 instead of 22, no jump either way) |
| **New cars don't pop into their shine** (batch 4, `core/gfx.js › shine`, test `newpaint`) | every car stood dull for up to 1.5 s, then popped, its shader compiled twice; her own pink car was red when a game began → right in its first picture |
| **A van stops for her round a corner too** (batch 4, `openworld/towntraffic.js › laneAhead`, test `towntraffic2`) | the claim looked straight ahead of the van's nose; at a corner each screen held it by itself (1.3 m apart, not hers to take). No claim was ever lost on the way: none was made |
| **The lens beside a wall, part 2** (batch 5, `core/camera.js`, test `glidewall`) | squeezed to 1.5 m it also rises over her, a whole metre in ONE frame at some angles; and a wall the lens had already swung past wasn't seen coming. A turn under way: up to 1.4 m a frame → 0.8; beginning near a corner 1.65 → 1.28; beginning one frame from it 2.1 before and after (nothing can warn it). Never nearer than ~1.1 m to her head |
| **A stopped town van is in ONE place** (batch 5, `towntraffic.js`, `party/index.js › claimStepTick`, test `towntraffic2`) | the stop was measured from where the van was drawn but timed from now: a half-second frame put it 3.6 m on, past her on the friend's screen, for good. A late claim snapped it back up to 1.6 m → rolls in half a second. Each screen kept its own wait: 8 m on one, 12 m on the other → the same. One the hold had stopped first could never be claimed; claimed, it drove on 2 m → stays |
| **She isn't in her own list** (batch 5, `multiplayer/net.js › placeTick`) | on the title her main room is the lobby, and the lobby bridge joined it a second time |
| **HIGH starts without its freezes** (session 3, `core/post.js`, `app.js › compileForPicture`, test `shaders`) | on HIGH every shader made ahead was made for the wrong target (100 of 172 never drawn with) and built again inside the first draw. Against main `1589982f`, two runs each: the title's worst frame 0.45–0.49 s → 0.08, ▶ PLAY's 1.1–1.6 s → 0.6, programs at her first door 208 → 137. (The door's own freeze, 4–7 s here before 2026-12-23 afternoon, went with polish-home's `ctx.repaint`, found at the same time; a dialogue's face, 18 shaders, with `ctx.drawCorner`.) MEDIUM: programs 143 → 139, frames over 100 ms on the route 12–15 → 10–13 |
| **A race's start doesn't stand still** (session 3, `core/warm.js`, `partyGrid`) | one page on a machine of its own: longest frame 0.27–0.34 s → 0.16–0.18, silent on the wire 1.1–1.35 s → 0.66–0.82. The picture waits ~0.4 s behind the countdown, the clock and the line go on |
| **A race keeps its host and every finish** (session 3, `party/net.js`, test `partyfreeze`) | a host frozen 4 s was replaced; a guest who took over never counted her OWN finish, and a replaced host's was lost → she has until 22 s after GO, both are told on |
| `camsteady`'s now-and-then red ("camera jump 0.93", Forest Ave) | not the camera: a bus in her lane shoved the car the test drives on rails; the test clears it by its bodywork now. Shown by planting a bus (the same red on main), not caught in the red run itself |

### The first start, before → after (2026-12-23, `node scripts/smooth/firststart.js`, seconds from opening the page, a new visitor)
| | ▶ PLAY can be tapped | title | in the game at home |
|---|---|---|---|
| slow 4G + CPU 4×, LOW | 38.5 → **2.3** | 38.5 → 36.5 | 45.6 → 44.8 |
| slow 4G + CPU 4×, MEDIUM | 42.2 → **2.3** | 42.2 → 39.6 | 51.9 → 47.8 |
| the app (files on the phone) + CPU 4×, LOW | 7.3 → **0.6** | 7.3 → 6.6 | 14.5 → 11.8 |
| the app + CPU 4×, MEDIUM | 9.2 → **0.6** | 9.2 → 8.6 | 17.0 → 14.2 |

"Before" presses ▶ PLAY the very moment the title is up: a person is slower. **The hand-over's "175 models, 14 s" was wrong**: the title waited for 19
(0.93 MB, 4.7 s); the other 156 were already coming in behind it. What a first visit really waits for is the script: 27 of those 38 s.

## Decided
* **The script is not cut in two** (title first, far places later). Counted: with every place outside Midwood + Lakewood held back (31 features) only
  ~1 MB of the 5 could wait, ~5 s of 38, and each of them would have to cope with coming in late (events missed, order changed). Not worth
  breaking the game for. If it's ever wanted: `features/farm`, `town/towns` and `purpose` pull most of it back in.
* Tests load the source, players the pack; `?src=1` = the source for one player, `node scripts/pack.js --off` + land = for all.
* Names are not shortened in the pack (it would save 7 % more): a tester's bug report must still read like the source.
* ▶ PLAY's freeze (~2 s here) is the software graphics driver: not chased.
* `core/onedraw.js` stays off: the owner compares on his phone first (`lulu.boats/3d/?onedraw=ab`). Its extra triangles come from cars half in the picture; the cure: sort a model's parts front to back, give the draw only the range from the first to the last part in view (`onBeforeRender` → `geometry.drawRange`).

## What the pack adds to the repo
Ten commits in a row on main (2026-12-22/23), each packed and stored as git stores it: the first pack 5.0 MB once; after that 1–12 of the 103 chunks change, **56 KB in the middle, 153 KB on average** (the largest, a merge of a whole branch: 808 KB). Main's first-parent line had 56 commits touching `3d/js` in the last 24 h; if every one were a landing with its own pack that is ~8.5 MB a day, ~250 MB a month. Really it's less: a pack is made once a landing, not once a commit. The repo is ~2.2 GB on GitHub already, so the pack isn't what fills it today.
* **How to look:** `git log --since='1 month' --format= --name-only -- 3d/play | sort -u | wc -l`, and the repo's size (`gh api repos/yehudab10/lulu-game --jq .size`, KB).
* **If it gets out of hand** (say > 100 MB a month): build the pack where the site is published, not in the repo. A GitHub workflow runs `scripts/pack.js` and publishes the result to Pages; `3d/play/` leaves git. That changes how lulu.boats is published (a repo setting) and how the app's updates find their files (they are pinned to a commit), so it's the owner's word and a job of its own. A smaller step before that: names shortened in the pack (7 % less), or bigger landings.
* **Chunks of older builds** stay for a day after a newer build took their place, at least 3 of them (`KEEP_H`, `KEEP`): a page opened before a landing can still ask for one. They cost room on the site, not in git's history.

## Not explained
`leakstown`, "the town she left is let go": red once on 2026-12-23 with every known holder fixed (the jam's lamp posts, the town's road chunk + tick, the shop van's posts, the new look's `jobT`, the last crash), then green in one full run and ten short ones. The test now names the holder when it fails (`scripts/lib/holders.js`, usable for any object that should be gone).

## Hand-over (2026-12-23, 05:30 UTC): what's next, best first
**State:** the first batch is live (main 8ba1d60a, landed by the coordinator; lulu.boats checked: 103 chunks, each the content its name says). On `ci/polish-engine`, not landed: the smaller app bundle, two tests made right (`roomperf`, `native`), this file. This session's permission check refused `scripts/land.sh`: a landing goes through the coordinator.
1. **The nightly run on main (starts 08:23 UTC)**: its red list. It's the first over everything of Dec 22 + 23, the pack included. Known flakes, already fixed: `friendsui` + `accountsfriends` (a random name the filter refuses), `cameos` › story + skip (30 % ER). Known, old: `towntraffic` Midwood, a police car 1.98 m from the city bus (limit 2.0), 1 time in 2.
2. ~~The title's models~~ and 3. ~~the script in two halves~~: done / decided against, above.
4. The rooms the measuring script can't open by itself (salon, subway hall / platform / track / car): they need their own way in. And the petstore keeps 2–3 MB after the second visit (`left` in the table).
5. Friends in the new places: every one has its two-page test from its builder (`subwayfriends`, `broadwayfriends`, `cinemafriends`, `comedyfriends`, `coneyfriends`, `coneyparkpals`, `timessqfriends`, `timessqball`): read them in the nightly. Not done: by eye, LOW next to MEDIUM. The sound mix, a dropped line, the draws in a pause: done, above. Loops (rain, engine, siren, the plane) aren't in `soundmix.js` yet.
6. The camera jump after an arrest: three causes found and cured in `core/camera.js` (the table). Replayed 2026-12-23 on `2cd898205`: 36 arrests (`qafriends`, `QAF_ARRESTS=9`, four times), no jump (it was about one in nine).

## Every place, what it costs (`node scripts/perfplaces.js`, 2026-12-23)
The heaviest look of each place (a town: every street both ways; a room: four directions), shadow pass included. `again` = the longest frame of the second visit, `left` = MB on the card after the second visit against the first (0 = nothing piles up). LOW + MEDIUM were measured before the shader and Midwood fixes above, HIGH after them: compare `again` within one level only.

### The highway
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | HIGH draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| hw:tushla | 599 | 323k | 43 + 23 | 59 (21) | – | 884 | 462k | 66 + 25 | 57 (45) | – | 979 | 715k | 83 + 24 | 43 | – |
| hw:charge:tushla | 502 | 311k | 42 + 23 | 32 | – | 968 | 455k | 66 + 24 | 28 | – | 946 | 713k | 77 + 24 | 72 (47) | – |
| hw:mazelati | 472 | 290k | 17 + 19 | 30 | – | 831 | 451k | 63 + 25 | 26 | – | 886 | 705k | 76 + 25 | 92 (56) | – |
| hw:campus | 262 | 257k | 21 + 19 | 47 | – | 549 | 476k | 67 + 23 | 107 | – | 598 | 387k | 81 + 24 | 29 | – |
| hw:jfk | 376 | 167k | 23 + 11 | 70 | – | 448 | 240k | 48 + 13 | 39 | – | 515 | 250k | 63 + 12 | 35 | – |
| hw:fuel:gng1 | 358 | 189k | 34 + 13 | 38 | – | 495 | 300k | 59 + 16 | 53 | – | 422 | 293k | 70 + 16 | 34 | – |
| hw:fuel:lakewood | 484 | 260k | 52 + 19 | 54 | – | 352 | 291k | 66 + 22 | 79 | – | 442 | 304k | 79 + 22 | 120 | – |
| hw:farm | 339 | 181k | 15 + 10 | 30 | – | 432 | 293k | 67 + 17 | 103 (87) | – | 482 | 292k | 75 + 16 | 36 | – |
| hw:weigh | 345 | 142k | 29 + 9 | 42 | – | 378 | 211k | 58 + 11 | 101 | – | 473 | 245k | 70 + 12 | 49 (31) | – |
| hw:fuel:midwood | 350 | 166k | 42 + 14 | 53 | – | 355 | 229k | 64 + 16 | 81 | – | 457 | 241k | 80 + 15 | 113 (91) | – |
| hw:rest:0 | 348 | 201k | 13 + 11 | 31 | – | 389 | 262k | 39 + 15 | 31 | – | 453 | 274k | 52 + 16 | 37 | – |
| hw:fuel:rest1 | 388 | 183k | 35 + 14 | 16 | – | 453 | 250k | 62 + 16 | 25 | – | 445 | 238k | 74 + 15 | 39 | – |
| hw:rest:1 | 365 | 166k | 34 + 12 | 24 | – | 423 | 238k | 55 + 15 | 38 | – | 450 | 243k | 68 + 14 | 52 (28) | – |
| open road | 321 | 175k | 47 + 15 | 38 | – | 443 | 279k | 63 + 18 | 68 (47) | – | 436 | 282k | 76 + 18 | 32 | – |
| hw:exit:lakewood | 311 | 184k | 44 + 15 | 64 | – | 393 | 255k | 69 + 18 | 92 | – | 441 | 262k | 79 + 17 | 79 (63) | – |
| hw:fuel:rest0 | 361 | 207k | 40 + 16 | 29 | – | 432 | 279k | 53 + 18 | 55 | – | 412 | 282k | 68 + 16 | 35 | – |
| hw:trooper | 363 | 205k | 27 + 15 | 24 | – | 416 | 273k | 48 + 16 | 28 | – | 427 | 282k | 63 + 16 | 31 | – |
| hw:lookout:1 | 278 | 134k | 26 + 10 | 27 | – | 420 | 240k | 52 + 13 | 26 | – | 412 | 249k | 65 + 14 | 46 | – |
| hw:gas:1 | 350 | 201k | 31 + 14 | 25 | – | 408 | 274k | 47 + 16 | 37 | – | 412 | 279k | 60 + 16 | 41 | – |
| hw:hatzalah | 288 | 178k | 36 + 16 | 25 | – | 363 | 261k | 56 + 17 | 40 | – | 399 | 287k | 69 + 17 | 35 | – |
| hw:lookout:0 | 298 | 251k | 13 + 17 | 29 | – | 364 | 329k | 30 + 18 | 34 | – | 365 | 323k | 46 + 18 | 49 | – |
| hw:exit:midwood | 254 | 151k | 18 + 11 | 156 | – | 312 | 208k | 35 + 12 | 159 | – | 338 | 212k | 48 + 12 | 414 (297) | – |
| hw:fuel:gng0 | 268 | 295k | 32 + 22 | 34 | – | 311 | 361k | 56 + 23 | 21 | – | 326 | 374k | 69 + 23 | 24 | – |
| hw:gas:0 | 246 | 285k | 10 + 19 | 25 | – | 289 | 352k | 28 + 20 | 35 | – | 304 | 347k | 41 + 20 | 44 | – |

### Towns
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | HIGH draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| coney (Stillwell Ave) | 386 | 253k | 59 + 26 | 295 (85) → 141 | -0.1 | 235 | 450k | 84 + 30 | 446 (184) → 184 | 0 | 251 | 488k | 92 + 29 | 533 (350) → 124 | -0.1 |
| lakewood (Clifton Ave) | 248 | 215k | 26 + 32 | 457 (199) → 187 | +0.4 | 346 | 352k | 81 + 41 | 489 (113) → 160 | +0.1 | 370 | 349k | 92 + 43 | 644 (277) → 220 | +1.2 |
| midwood, on foot (E 15th St) | 189 | 223k | – + – | – | – | 289 | 313k | – + – | – | – | 326 | 361k | – + – | – | – |
| midwood (E 15th St) | 242 | 281k | 37 + 47 | 837 (191) → 765 | -0.2 | 286 | 376k | 86 + 63 | 1099 (130) → 760 | +1.3 | 324 | 378k | 100 + 66 | 995 (501) → 286 | +2.2 |
| lakewood, on foot (Clifton Ave) | 209 | 166k | – + – | – | – | 276 | 270k | – + – | – | – | 291 | 308k | – + – | – | – |
| coney, on foot (Stillwell Ave) | 269 | 163k | – + – | – | – | 217 | 298k | – + – | – | – | 221 | 340k | – + – | – | – |
| jerusalem (Strauss St) | 222 | 554k | 56 + 52 | 203 → 159 | -0.6 | 222 | 744k | 82 + 68 | 215 → 124 | -0.9 | 231 | 741k | 95 + 68 | 345 (156) → 203 | -0.7 |
| jerusalem, on foot (Strauss St) | 229 | 510k | – + – | – | – | 157 | 473k | – + – | – | – | 220 | 721k | – + – | – | – |
| telaviv (Rothschild Blvd) | 197 | 574k | 57 + 69 | 231 → 133 | -0.1 | 206 | 954k | 81 + 81 | 574 (20) → 178 | +0.1 | 220 | 955k | 95 + 81 | 304 → 158 | +0.1 |
| telaviv, on foot (Rothschild Blvd) | 149 | 425k | – + – | – | – | 193 | 798k | – + – | – | – | 206 | 836k | – + – | – | – |
| manhattan (Dead Battery Tunnel) | 177 | 205k | 33 + 32 | 131 (95) → 86 | +0.6 | 196 | 302k | 84 + 41 | 442 (317) → 124 | 0 | 200 | 290k | 99 + 40 | 336 (247) → 34 | +0.1 |
| manhattan, on foot (Dead Battery Tunnel) | 161 | 168k | – + – | – | – | 167 | 211k | – + – | – | – | 196 | 324k | – + – | – | – |

### Rooms
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | HIGH draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| marketStore | 342 | 80k | 44 + 15 | 175 (111) → 207 | +0.3 | 251 | 182k | 84 + 27 | 256 (174) → 179 | +0.1 | 262 | 182k | 96 + 29 | 73 (20) → 39 | +0.3 |
| home | 169 | 36k | 42 + 12 | 351 (246) → 153 | 0 | 216 | 62k | 80 + 20 | 664 (564) → 266 | 0 | 226 | 62k | 94 + 22 | 787 (685) → 42 | 0 |
| casino | 201 | 89k | 64 + 16 | 315 (173) → 210 | +0.1 | 100 | 173k | 106 + 26 | 384 (217) → 265 | 0 | 110 | 173k | 121 + 27 | 105 → 62 | +0.2 |
| beach | 92 | 66k | 49 + 18 | 391 (271) → 104 | +0.1 | 200 | 131k | 74 + 21 | 429 (288) → 223 | +0.1 | 195 | 128k | 79 + 20 | 810 (613) → 166 | 0 |
| cityhall | 172 | 56k | 49 + 15 | 96 (47) → 181 | -0.2 | 81 | 104k | 88 + 24 | 192 (126) → 513 | 0 | 91 | 104k | 102 + 26 | 39 → 43 | 0 |
| petstore | 103 | 57k | 55 + 21 | 589 (492) → 351 | +0.6 | 148 | 162k | 87 + 27 | 592 (488) → 397 | +2.1 | 158 | 217k | 99 + 30 | 1194 (1061) → 76 | +3.4 |
| hospital | 79 | 43k | 40 + 13 | 396 (307) → 230 | 0 | 136 | 85k | 82 + 19 | 750 (645) → 716 | 0 | 146 | 85k | 97 + 21 | 1551 (1428) → 44 | 0 |
| corpOffice | 121 | 18k | 51 + 15 | 253 (166) → 271 | 0 | 132 | 25k | 91 + 29 | 228 (167) → 239 | 0 | 142 | 25k | 103 + 32 | 42 → 53 | +0.4 |
| police | 72 | 34k | 53 + 12 | 461 (371) → 253 | 0 | 122 | 64k | 84 + 23 | 769 (589) → 879 | 0 | 132 | 64k | 98 + 22 | 1446 (1203) → 68 | +0.1 |
| fedprison | 74 | 57k | 40 + 18 | 393 (334) → 239 | 0 | 118 | 112k | 83 + 24 | 518 (446) → 341 | 0 | 128 | 112k | 95 + 28 | 779 (677) → 44 | 0 |
| luluHome | 90 | 43k | 52 + 13 | 337 (193) → 148 | 0 | 118 | 75k | 78 + 22 | 774 (622) → 313 | +0.2 | 128 | 75k | 83 + 22 | 1054 (848) → 156 | 0 |
| kollege | 87 | 64k | 57 + 23 | 191 (138) → 232 | 0 | 107 | 121k | 80 + 27 | 403 (327) → 234 | 0 | 117 | 121k | 86 + 25 | 589 (509) → 43 | 0 |
| terminal | 101 | 125k | 52 + 15 | 220 (149) → 225 | +0.8 | 105 | 136k | 84 + 25 | 606 (480) → 562 | 0 | 115 | 166k | 88 + 23 | 969 (838) → 57 | -0.7 |
| school | 59 | 39k | 47 + 11 | 469 (358) → 432 | 0 | 102 | 75k | 78 + 18 | 823 (683) → 778 | +0.2 | 112 | 75k | 82 + 18 | 1240 (1005) → 89 | 0 |
| realestateHouse | 85 | 28k | 41 + 12 | 260 (219) → 70 | 0 | 95 | 41k | 77 + 25 | 491 (421) → 519 | 0 | 105 | 41k | 91 + 24 | 464 (398) → 31 | 0 |
| playershop | 83 | 14k | 38 + 15 | 272 (225) → 118 | 0 | 92 | 21k | 74 + 21 | 586 (496) → 272 | 0 | 102 | 21k | 78 + 21 | 567 (487) → 26 | 0 |
| shopsPizza | 80 | 48k | 49 + 12 | 145 (96) → 124 | 0 | 92 | 82k | 76 + 24 | 409 (335) → 408 | -0.2 | 102 | 82k | 81 + 22 | 261 (198) → 43 | 0 |
| realty | 77 | 30k | 49 + 18 | 239 (193) → 176 | 0 | 91 | 43k | 81 + 21 | 780 (684) → 192 | +0.2 | 101 | 43k | 96 + 22 | 725 (623) → 23 | 0 |
| hotelLobby | 86 | 127k | 74 + 15 | 348 (217) → 341 | +0.1 | 90 | 149k | 105 + 27 | 1179 (828) → 567 | 0 | 100 | 149k | 120 + 26 | 871 (683) → 113 | 0 |
| clothesShop | 81 | 33k | 44 + 12 | 198 (125) → 116 | 0 | 88 | 58k | 79 + 26 | 259 (216) → 397 | 0 | 98 | 58k | 93 + 24 | 193 (130) → 29 | 0 |
| bar | 52 | 69k | 47 + 16 | 381 (274) → 174 | 0 | 83 | 131k | 77 + 22 | 736 (624) → 518 | 0 | 93 | 131k | 91 + 22 | 1498 (1315) → 65 | 0 |
| shopsBakery | 69 | 51k | 51 + 20 | 172 (125) → 114 | 0 | 83 | 93k | 82 + 21 | 299 (210) → 299 | +0.1 | 93 | 93k | 97 + 23 | 56 → 38 | 0 |
| courthouse | 51 | 40k | 49 + 13 | 362 (275) → 150 | +0.1 | 74 | 76k | 82 + 22 | 557 (427) → 187 | +0.1 | 84 | 76k | 96 + 24 | 496 (387) → 48 | -3.0 |
| bank | 45 | 51k | 39 + 14 | 344 (281) → 174 | +0.7 | 73 | 95k | 79 + 25 | 502 (416) → 541 | +0.4 | 83 | 95k | 93 + 24 | 87 (40) → 48 | +0.2 |
| purposeSimcha | 58 | 53k | 42 + 16 | 167 (118) → 67 | +0.2 | 72 | 85k | 78 + 26 | 208 (174) → 133 | +0.8 | 82 | 85k | 93 + 25 | 21 → 19 | 0 |
| campusStore | 61 | 28k | 41 + 16 | 156 (115) → 239 | 0 | 70 | 51k | 77 + 26 | 263 (217) → 227 | 0 | 80 | 51k | 82 + 23 | 51 (21) → 30 | -0.2 |
| phonestore | 61 | 33k | 49 + 16 | 76 (34) → 70 | 0 | 68 | 55k | 76 + 25 | 285 (227) → 169 | 0 | 78 | 55k | 81 + 23 | 478 (412) → 34 | 0 |
| petShow | didn't open |  |  |  |  | didn't open |  |  |  |  | 76 | 214k | 94 + 28 | 361 (263) → 26 | -1.8 |
| arcade | 57 | 111k | 58 + 15 | 293 (200) → 204 | 0 | 65 | 154k | 91 + 24 | 736 (592) → 470 | 0 | 75 | 154k | 106 + 25 | 343 (264) → 45 | 0 |
| dmv | 53 | 41k | 43 + 16 | 160 (108) → 185 | 0 | 63 | 69k | 82 + 26 | 152 (110) → 164 | +0.1 | 73 | 69k | 98 + 24 | 52 → 26 | 0 |
| wallstExchange | 50 | 140k | 45 + 16 | 450 (391) → 191 | 0 | 59 | 166k | 91 + 28 | 934 (769) → 611 | 0 | 69 | 166k | 106 + 32 | 1684 (1490) → 56 | 0 |
| lanes | 54 | 40k | 42 + 16 | 167 (113) → 149 | 0 | 58 | 62k | 77 + 23 | 379 (296) → 351 | 0 | 68 | 62k | 83 + 22 | 64 (23) → 30 | 0 |
| benGurion | 54 | 62k | 47 + 16 | 207 (156) → 152 | 0 | 54 | 87k | 83 + 26 | 481 (399) → 341 | -0.2 | 64 | 87k | 98 + 25 | 443 (380) → 28 | +0.7 |
| ilCouch | 63 | 31k | 42 + 15 | 91 (32) → 74 | -0.4 | 22 | 38k | 73 + 25 | 146 (80) → 105 | 0 | 32 | 38k | 79 + 23 | 41 → 49 | +0.1 |
| campusKeynote | 41 | 36k | 42 + 16 | 225 (197) → 229 | 0 | 51 | 55k | 74 + 26 | 226 (184) → 175 | 0 | 61 | 55k | 80 + 24 | 42 → 19 | 0 |
| roadsideClinic | 58 | 23k | 43 + 13 | 155 (115) → 85 | -0.9 | 41 | 47k | 81 + 20 | 396 (320) → 203 | 0 | 51 | 47k | 95 + 21 | 26 → 33 | 0 |
| wallstBoiler | 40 | 39k | 55 + 16 | 152 (106) → 206 | 0 | 47 | 68k | 89 + 28 | 349 (293) → 226 | 0 | 57 | 68k | 104 + 32 | 35 → 23 | 0 |
| roadsideWeigh | 33 | 23k | 49 + 18 | 190 (154) → 160 | 0 | 46 | 41k | 74 + 22 | 276 (237) → 511 | 0 | 56 | 41k | 78 + 21 | 26 → 26 | 0 |
| hotelPlane | 41 | 39k | 50 + 19 | 120 (82) → 156 | 0 | 46 | 67k | 74 + 25 | 425 (341) → 237 | 0 | 56 | 67k | 78 + 23 | 59 (29) → 23 | 0 |
| wallstGrill | 36 | 34k | 51 + 16 | 122 (99) → 119 | 0 | 46 | 62k | 82 + 25 | 364 (326) → 348 | -0.4 | 56 | 62k | 95 + 26 | 20 → 17 | +0.1 |
| ilLobby | 40 | 81k | 44 + 17 | 204 (147) → 159 | 0 | 45 | 109k | 80 + 27 | 530 (402) → 352 | 0 | 55 | 109k | 85 + 24 | 243 (192) → 36 | 0 |
| wallstResCrown | 36 | 14k | 48 + 16 | 199 (138) → 201 | 0 | 44 | 22k | 94 + 28 | 277 (206) → 385 | +0.7 | 54 | 22k | 109 + 32 | 30 → 24 | +0.1 |
| shul | 43 | 58k | 38 + 16 | 304 (253) → 147 | +0.2 | 40 | 58k | 73 + 27 | 574 (503) → 137 | 0 | 53 | 58k | 88 + 25 | 580 (491) → 26 | 0 |
| schmaltz | 43 | 40k | 44 + 18 | 383 (321) → 204 | 0 | 43 | 40k | 88 + 28 | 660 (567) → 207 | 0 | 53 | 40k | 103 + 32 | 1012 (883) → 61 | 0 |
| campusAtrium | 35 | 30k | 49 + 16 | 67 (40) → 127 | 0 | 43 | 53k | 84 + 29 | 99 (67) → 99 | 0 | 53 | 53k | 96 + 33 | 19 → 20 | 0 |
| roadsideTrooper | 32 | 23k | 49 + 19 | 292 (229) → 144 | 0 | 43 | 40k | 78 + 25 | 555 (491) → 438 | 0 | 53 | 40k | 92 + 24 | 535 (449) → 31 | 0 |
| campusCafe | 36 | 34k | 50 + 21 | 156 (125) → 173 | 0 | 43 | 63k | 78 + 26 | 234 (210) → 179 | +1.7 | 53 | 63k | 93 + 25 | 27 → 26 | 0 |
| semMain | 36 | 86k | 45 + 17 | 134 (76) → 243 | 0 | 42 | 149k | 89 + 25 | 261 (168) → 205 | 0 | 52 | 149k | 102 + 27 | 61 (26) → 61 | 0 |
| ruckusgym | 33 | 31k | 42 + 17 | 106 (80) → 71 | +0.1 | 42 | 54k | 83 + 25 | 276 (234) → 114 | 0 | 52 | 54k | 96 + 27 | 53 → 29 | 0 |
| ilHostel | 39 | 45k | 51 + 19 | 225 (167) → 136 | 0 | 42 | 61k | 79 + 25 | 233 (178) → 187 | 0 | 52 | 61k | 94 + 25 | 47 → 42 | 0 |
| roadsideCourt | 32 | 24k | 43 + 12 | 170 (123) → 192 | 0 | 42 | 42k | 74 + 22 | 345 (280) → 347 | 0 | 52 | 42k | 79 + 21 | 42 → 43 | 0 |
| wallstPenthouse | 33 | 13k | 44 + 16 | 154 (122) → 129 | 0 | 41 | 22k | 91 + 28 | 381 (335) → 270 | +0.1 | 51 | 22k | 106 + 32 | 20 → 34 | 0 |
| yeshiva | 49 | 106k | 38 + 15 | 153 (95) → 218 | -0.2 | 36 | 106k | 74 + 26 | 672 (536) → 217 | 0 | 43 | 106k | 89 + 25 | 594 (480) → 63 | +0.1 |
| worksRoom | 28 | 42k | 54 + 16 | 391 (325) → 161 | 0 | 39 | 80k | 80 + 24 | 555 (478) → 364 | +0.7 | 49 | 80k | 87 + 25 | 408 (341) → 63 | 0 |
| roadsideHatzalah | 30 | 34k | 38 + 15 | 182 (139) → 149 | 0 | 38 | 52k | 80 + 19 | 282 (214) → 418 | 0 | 48 | 52k | 95 + 21 | 107 (68) → 18 | 0 |
| manhattanQ | 28 | 34k | 56 + 14 | 240 (135) → 182 | 0 | 38 | 89k | 82 + 27 | 260 (222) → 186 | 0 | 48 | 89k | 88 + 25 | 110 (77) → 43 | 0 |
| coneyQ | 28 | 34k | 56 + 14 | 203 (138) → 149 | 0 | 38 | 89k | 90 + 26 | 188 (143) → 144 | 0 | 48 | 89k | 105 + 31 | 207 (135) → 76 | 0 |
| dent | 35 | 46k | 57 + 17 | 216 (175) → 140 | 0 | 38 | 63k | 87 + 22 | 295 (205) → 253 | 0 | 48 | 63k | 93 + 23 | 301 (244) → 46 | 0 |
| wallstBroker | 32 | 34k | 40 + 16 | 133 (109) → 116 | 0 | 37 | 51k | 82 + 24 | 377 (327) → 390 | 0 | 47 | 51k | 95 + 25 | 44 → 52 | 0 |
| wallstRegulator | 31 | 23k | 42 + 15 | 91 (69) → 99 | 0 | 38 | 41k | 82 + 24 | 281 (233) → 286 | 0 | 47 | 41k | 94 + 25 | 40 → 19 | 0 |
| wallstGoat | 29 | 44k | 42 + 16 | 143 (119) → 145 | +0.2 | 37 | 72k | 81 + 23 | 318 (248) → 582 | 0 | 47 | 72k | 87 + 24 | 64 (27) → 29 | 0 |
| potatoCellar | 26 | 110k | 56 + 15 | 128 (92) → 130 | +0.2 | 35 | 138k | 84 + 25 | 547 (454) → 334 | 0 | 45 | 138k | 97 + 25 | 166 (115) → 32 | 0 |
| tkaCabin | 29 | 49k | 51 + 19 | 171 (124) → 102 | 0 | 35 | 75k | 82 + 23 | 184 (114) → 72 | 0 | 45 | 75k | 97 + 25 | 94 (60) → 19 | +0.1 |
| tkaBridge | 33 | 38k | 46 + 16 | 121 (75) → 87 | +0.1 | 34 | 45k | 73 + 26 | 361 (294) → 125 | 0 | 44 | 45k | 77 + 23 | 223 (185) → 24 | +0.8 |
| wallstBank | 29 | 22k | 39 + 16 | 107 (89) → 111 | 0 | 33 | 39k | 80 + 22 | 132 (107) → 181 | 0 | 43 | 39k | 86 + 23 | 21 → 17 | 0 |
| roadsideFirstAid | 27 | 18k | 47 + 11 | 146 (107) → 195 | 0 | 33 | 30k | 78 + 25 | 404 (338) → 311 | 0 | 43 | 30k | 92 + 24 | 25 → 25 | -0.2 |
| wallstResShaft | 26 | 12k | 55 + 15 | 74 (50) → 117 | 0 | 33 | 19k | 82 + 24 | 261 (202) → 176 | 0 | 43 | 19k | 95 + 26 | 37 → 17 | 0 |
| wallstResLoft | 26 | 12k | 51 + 16 | 59 (42) → 61 | 0 | 33 | 20k | 82 + 23 | 138 (102) → 176 | 0 | 43 | 20k | 88 + 24 | 26 → 54 | +0.7 |
| wallstFundFloor | 27 | 24k | 50 + 16 | 106 (85) → 109 | 0 | 32 | 42k | 88 + 28 | 349 (315) → 236 | 0 | 42 | 42k | 102 + 32 | 72 → 46 | 0 |
| campusLab | 27 | 23k | 38 + 16 | 135 (93) → 97 | +0.2 | 31 | 41k | 83 + 29 | 129 (83) → 164 | 0 | 41 | 41k | 95 + 32 | 23 → 19 | 0 |
| semDorm | 26 | 37k | 50 + 16 | 118 (75) → 121 | 0 | 31 | 67k | 80 + 26 | 180 (137) → 156 | 0 | 41 | 67k | 96 + 25 | 38 → 48 | 0 |
| wallstFund | 25 | 24k | 53 + 15 | 123 (101) → 183 | 0 | 30 | 41k | 79 + 22 | 224 (188) → 183 | 0 | 40 | 41k | 85 + 22 | 23 → 25 | 0 |
| subwayOld | 28 | 20k | 45 + 14 | 184 (148) → 145 | 0 | 30 | 31k | 84 + 21 | 377 (334) → 159 | 0 | 40 | 31k | 90 + 22 | 67 (35) → 23 | 0 |
| ilRoom | 24 | 28k | 46 + 16 | 80 → 84 | +0.4 | 25 | 35k | 80 + 24 | 83 → 118 | 0 | 35 | 35k | 94 + 26 | 58 → 57 | 0 |
| powerJet | 18 | 19k | 50 + 19 | 99 (60) → 166 | 0 | 20 | 31k | 74 + 25 | 297 (217) → 203 | 0 | 30 | 31k | 79 + 23 | 29 → 32 | 0 |
| storefront | 12 | 12k | 48 + 18 | 11 → 26 | -0.2 | 13 | 18k | 77 + 25 | 29 → 22 | 0 | 23 | 18k | 92 + 24 | 16 → 15 | 0 |
| salon | didn't open |  |  |  |  | didn't open |  |  |  |  | didn't open |  |  |  |  |
| subwayHall | – | – | – | – | – | didn't open |  |  |  |  | didn't open |  |  |  |  |
| subwayPlatform | – | – | – | – | – | didn't open |  |  |  |  | didn't open |  |  |  |  |
| subwayTrack | – | – | – | – | – | didn't open |  |  |  |  | didn't open |  |  |  |  |
| subwayCar | – | – | – | – | – | didn't open |  |  |  |  | didn't open |  |  |  |  |

- **Open: `sharedhwy` C2 red once in about six** (2026-12-23, 68f57e5a8; green on 0e409bf2c and on plain main): shared cars queued 9 m behind her in BOTH lanes for two minutes, so none reached the train's gates. By the code that means she stood between the lanes (≤ 2.3 m from both), where blocking both is right; what put her there isn't known. The check prints where she and the others stand now (`her`, `players`).
- **Batch 4's tests** (2026-12-23): on `00f4f91c9` 24 of 24 (core platform pack firststart foot camfix glidewall talkcam sharedhwy towntraffic2 party multiplayer qafriends friendsride camsteady avenue townlaps landmarks favors realpress whatsnew newpaint silentline wheelsroad); `unstuck` `trafficyield` `roadfeel` on the same game code (`9a18525ff`: a test file more). Only on `68f57e5a8`, before two merges of main: dealers dealerslot sweepcamera camgarage cardoors gfx world looktest.
- **`unstuck`'s rest area was never one**: she had taken Lakewood's ramp, so the test's jump landed somewhere in the town or in the sand beyond it (green or red by luck, on main too). A town that isn't built yet takes her in however she leaves its ramp, a teleport too (`town/index.js`, `S.commit`); the route's own towns stand already and let go.

## Session 3 (2026-12-23): what was asked, what it was
1. **The race's freeze.** The 13–23 s were three pages on ONE graphics process: each waits for the others' work, no phone does. Alone it was a third of a second, plus over a second of silence although no frame was that long: frames starve while the chip builds shaders. Measure with `node scripts/smooth/racestart.js` (a browser a page).
2. **The programs nobody draws with** (`node scripts/smooth/programs.js`). Not the sun's shadow: the headlight, the speed camera's flash and the farm's lamp joined the world after the first models (event `"lights"` now); the bloom's target (HIGH); shadow-only materials; two "does it build?" probes in a scene of their own. What is still idle at the title (~20) belongs to hidden things that show later: on purpose.
3. **`checkShaderErrors` alone saves next to nothing** (1,282 → 1,193 ms of waiting): the next question three asks waits just as long. It's off for players; a shader that doesn't build still says so in the console.
4. **Tried and dropped:** finishing all 60 shaders under the loading screen: title 2 s later on a slow phone. It only waits until they're built.
5. **Tests that were red for reasons of their own:** `roomperf` (Midwood was still being built during its rounds, on main too), `atmos` (counted the road's chunks), `partyplus` (a van read in the middle of its half-second roll), `luluskeleton` (the shadow batch's tables had no name), the test clock (a short timer waited for the long one before it), `arcade` (51 draws: the wall clock's hands are one draw now, in every room).
6. **A lesson:** a missing import made `skinWorks` answer "no", everybody was drawn in the old figure (+120 draws a street), and 27 green test files said nothing; only the route's draw count did. `shaders` checks it now.

Never tried on a real phone. The seconds are software drawing on this machine; programs and draws are exact.

## The nightly of 2026-12-24 (run 51617979890 on 1d426bcd0: 949 files ran, 33 red, 82 never ran)
**What a player had** (fixed in the game)
| red | what it was |
|---|---|
| `friendsjobs` 15 for 5 | a friend riding along on a side job was paid NOTHING: the police helicopter (05fae7f2, that same day) wrote its state under the same party key (`hc`) and wiped the share every frame. Three more keys had two owners (`rb` `pc` `ga`). Each has its own now; new test `wirekeys` stops the next one |
| `leakstown` | the block's washing + newspapers were never freed (`chopper/block.js`); and `core/instcull.js`' list held every mesh nobody had disposed, with its whole town behind it. The list holds nobody any more (weak) |
| `skintops` | two tops the colour of skin (the kiosk at the Dead Sea, Eli) |
| `reactrules` | Mrs. Birnbaum was two people; the bunker's KNOCK label threw without a plot |
| `lookpass6phone` | the row without a picture was Getzel's plane, not Ima |
| `alive` | nothing moved on Shuki's lot: the rope of flags swings |
| `idlelife` | people standing about: the hands drift a touch more (4.9° of 5°) |
| `showit` | words it didn't know |

**The test was wrong or raced the game** (the check stays as strict): `lookpass3bubble` `shoppers` `useitbus` `pets` `atmos` `roomground` `timessqlook` (people DO cross: the light keeps the wall's clock, the wait counted frames) `artblockpeople` `coneyparkmp2` `gallery2` (the machine said one command twice) `life2` (the test stood her in a building) `exits` (`exitAhead`, a test's tool, put an exit over a rest area) `robbery2` (a kid passed) `robpublic` `computermake`.

**Two machines stopped at 150 minutes** (159546859219: `accountsfriends` hung; 159546859334: `sweeproad3` took over 70 minutes), and 82 files behind them never ran. `scripts/smoke3d.js` gives a file 20 minutes there, or 2.5× what it took before; then it is red ("no answer in N minutes"), the browser starts again and the rest run. Longest files first.

**`poseperf` on GitHub's machines (217–219 bytes for 94 here)**: not a leak. The engine had left `Person.update` half optimised there, and half-optimised code boxes its numbers; `SMOKE3D_JSFLAGS=--no-turbofan` shows the same picture here. The test has the pose functions compiled for good before it measures; the limits (110 / 60) stand, and a planted leak of one small object a frame is red.

**The 82 files that never ran**: played on 24 December, all green but two. `smooth` counted the shader it spoils itself; `sweeproad3` blamed an ambulance for a hit in the 2.2 s when nothing can cost a heart. **Not explained**: `sweeproad3`, lap 1 of 2: "the camera moved 6.7 m in one frame" near s 10600 (JFK), the car not; lap 2 and three short drives there were calm. `qawatch` now writes down the car, the clip, the state and who stood near.

## After each landing: LOW, before → after (`node scripts/smooth/visit.js <rooms> 4`, in both trees)
| landing | a frame | what visits 2 → 4 leave |
|---|---|---|
| 118 her laptops (5b7908c3) | `phonestore` 63 → 66 draws, 28.6 → 35.3k triangles; `luluHome` 85 → 86 draws | nothing: textures, buffers, listeners flat. Read, not measured: the Nudnik's screen, the billboard's picture |
| 113–115 the dark stories (c16f26db), all new rooms | Dr. Lulu's chair (`evilroom`, faces) 42 draws, 50.1k triangles; second floor in the back (`vanishRoom`) 19, 19.2k; the dinner (`hungry`) 69, 62.3k | nothing (vanish: visits 2 → 3): textures, listeners flat. |
| the same + ea1d1632, the streets (`who.js low`, the same spots of Midwood) | 155 → 161, 113 → 114, 117 → 118, 196 → 196, 164 → 164, 86 → 81, 196 → 198, 117 → 115 draws: the same | – |
| 113 a cart with its keeper (`gone`) | 3 draws, 6k triangles | not measured |
| 115 `corpOffice` with the boss | first visit 143 → 159 draws (not the boss: see "the first room" below), later ones 127 → 128 | nothing (visits 2 → 3) |
| 119 the meeting on chairs + the two federal agents + a cart, all at once on Avenue J (`scripts/smooth/street.js`) | +18 draws, +31k triangles (75 → 93, no street over budget) | ten times there and away: textures flat; **the cart left ~0.1 MB a visit** (what its keeper wears was never freed): fixed, `gone/carts.js › undress` |
| 117 Mr. Presser and his cart (`weave`) | +6 draws, +6.3k triangles | flat over ten |
| 116 Tunkel's Hot Kugel · the basement | 37 draws, 30.1k · **124 → 45** on the first visit, 64.3k | flat over nine (textures, listeners) |
| **the first room of a session, any room** | people put away on the streets filled the budget of one-draw people (38 of 40, 23 of them hidden): the guests fell back to 16 draws each for the whole visit. The cap counts who is drawn now (`lulu/npc.js`, test `npcbudget`): the basement 124 → 45, the boss's office 159 → 128 | – |
| 120 six Lulus round one couch (`handssix`) | five more = +61 draws, +34k (74 → 135; the couch itself 3) | not measured |
| `perfplaces.js` picks the heaviest street of each run: "Midwood on foot 202 → 285" was E 15th St against Avenue J, not a slowdown | | |

## Next
* ~~`sharedhwy` A1 + D depend on the hour~~: done. D: `patron1` slides off the stool now and then (0.35 m, 1.3 s, on the shared clock) and the two screens are read one after the other; it compares the seats now, and that everybody is at theirs. No difference between friends. A1 looks ten minutes ahead instead of 150 s.
* A race started by a vote in Free Roam: its start was never measured (only the lobby's). `racestart.js` has no way in for it yet.
* **The full run on main 51377391666** (f87c68345, 2026-12-23 16:07 UTC). It doesn't contain session 3's part: what is red there is older. When this was
  written it had just finished: 48 files red. Looked at so far (the whole rest is the second table below; nothing there was re-run alone):

| file | what it is | state |
|---|---|---|
| jlmtram | offline the trams run on the device's clock, the test rushed ahead of it | test on `fast: "real"`, green. Once, "the swept box is clear" found one nameless thing at z −93, x 3.8, y 1.9; not seen again, the check says what it is now |
| doorexits-friendsil | she is set down in front of the King Dovid's steps since 9ce76a81, 6.6 m from the wall | measured from there, same 3.5 m; green |
| lookpass3dressing | houses have a front wall with windows since 260733a1 | back panes = back windows, front ≥ 1, one draw; green |
| nightlight | it read the screen after whatever was drawn next: a room being made ready draws one hidden pixel | waits for the picture itself; green |
| arcade, arcade2 | the 51st draw: the wall clock's hands | one draw (in 90206aac5); green |
| corporate | green alone on f87c68345 | once, under load? not explained |
| phonestore | "back out" timed out | green alone on this branch; not tried on f87c68345 |
| **qa15** | City Hall: closed windows, "ENTER at the door", stuck inside; 13 checks | NOT LOOKED AT: start here, it may be real |
| **coneyparkmp2** | two friends' race on two lanes: one lane missing, her points not on the other screen | not looked at |
| **qafriends2** | the guest can't get back in; `room` is null | not looked at |
| animalslocals ("the train he's on"), animalsherdmp (3.58 m, limit 3), showit (89.6 %, limit 90), qatown (camera 1.77 m, limit 4.5) | | not looked at |
| hudaway | known (coordinator) | |

**The rest of that run's red list** (each alone on main `f21244d22`, then with the repair, `ci/polish-engine4`) (checks red, the first of them):

| file | n | first red check | what it was → what was done (session 4) |
|---|--:|---|---|
| airport | 2 | pushing the runway fence = the joke (Officer Segal rolls up on his Segway) | GAME: a corner of the terminal grazed on the way out took the driving lens 1.78 m nearer in one frame → `core/camera.js › carClip0`: a way in shorter than 2.5 m glides at 30 m/s; a real wall still cuts |
| animalsherdmp | 1 | the same herd on both screens while they run (5 of 6 within 3 m, every look)  (worst 3.58 m over 14 looks, moved 12.1 m) | green alone on main → timing, or repaired since (unstuck: batch 4) |
| animalslocals | 1 | the train he's on  (timed out in state footRun @ frame 10420) | TEST: the trains go by the device's clock, one in 210 s; a quick machine played the 260 s it waited in half as many → it brings the train; green |
| artblockpeople | 2 | a new device: today's people first, and no block in this town  ({"on":false,"five":0,"free":38,"had":0,"asked":null,"five0":[["sti | green alone |
| artpass | 3 | the objective line ends in a distance chip ({"dist":null,"vis":"","h":0}) | TEST: a new player's line is empty since Ima's list is gone → main's own repair (polish-connect) |
| bankjob | 1 | …and on the host's screen the job's off (a quiet line, no pop-up) | GAME: "The bank job's off" stood for two frames, and three other endings said nothing → `heist/crew.js › sayOff`: four seconds, every ending. TEST: it asked the old host for the invitation after the friend's page had taken the group over. Green |
| cardoors | 1 | OUT: walking as fast as before (≤ 0.75 s)  (0.9) | TEST: the moment she walks was read some frames later → noted in the step itself; green |
| coneyleaks | 1 | materials stay flat  (8 → 33) | TEST: the same, the rooms' shaders → waits for them; green |
| coneyparkmp2 | 3 | the same race, two lanes (2 + 0)  ([{"lane":2,"n":8},{"lane":0,"n":7}]) | green alone on main: timing |
| dealers | 1 | Tushla + Full Schlep Driving: no jump glitch  (f652 footRun: Lulu moved 14.5 m in one frame [22.5,0.1,15873.6]→[8.1,0.1,15875.5] ( | green alone on main → timing, or repaired since (unstuck: batch 4) |
| doorexits-midwood | 1 | midwood: the ladle: thrown out by the pizza man — the room put her out by itself | TEST: how long the kid's family stays (18–40 s) was drawn before the test shortened it, and it waited 30 → shortened before she goes in; green |
| friendsgames | 1 | 3-2-1: both cars stand still until GO | TEST: on a slow machine 3-2-1 was over before it had asked once → each page notes its own speed every frame; green |
| halva | 1 | test threw  (page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect') | TEST: the room wrote its own ✋ over the test's → main's own repair (polish-connect) |
| hudaway | 2 | 📝 Ima's list is on the objective line  ({"main":[],"badges":[],"away":[],"phone":true,"full":0}) | ci/polish-connect's |
| lookpass6walk | 1 | up: …and by the porch roof the lens stays under its height (the slab above the picture, not in it)  (1 of 51 looks: 25) | GAME: coming in past the porch the lens rose ahead of time (batch 5) and went up through the porch roof. TEST: "inside a wall" was the open end of the driveway, she stands as deep herself → `core/camera.js`: it never climbs toward a roof it has to stay under, nor past its cap; the test compares the lens with her |
| lookpassprompt | 1 | the ✋ prompt on foot: never on her, a button, the stick, a bubble or the objective line (8 spots, upright + sideways) | GAME: on an upright phone a long ✋ on foot ran off the left edge (since the long-✋ repair for rooms) → `foot/index.js`: it wraps in its strip; green |
| lottery | 1 | the 🎟️ view in the 📱  (timed out in state footRun @ frame 569) | GAME: once the draw was over her ticket for it, and "Watch the draw", were gone from the phone that very night; and the phone opened blank when a page wasn't there → `lottery/phone.js` (1 ticket to check), `phone/ui.js › openPhone`; green |
| manhattandrive | 1 | her wheels on asphalt the whole way out (sampled every second)  ([[11058,55.4]]) | TEST: its driver had left and right mixed up at every start and took a 120 m slip at 80 mph → the sign right, 45 mph on the way out; green |
| nolag | 1 | a mesh added a frame before it shows: no shader compiled in the frame that draws it  (1 programs linked) | green alone on main |
| perf | 2 | the friend joins from the link | TIMING: a second page on HIGH had two minutes to load beside a first one at 0.8 s a frame → six minutes |
| poseperf | 1 | the pose step leaves next to nothing behind (178.6 bytes a person a frame; 126.4 without the idle layer's clips)  (update people.j | green alone on main |
| propsbag | 3 | rugelach when she's hurt: the first press only holds it out  ({"verb":"ARM:GIVE","target":"neighbour"}) | TEST: somebody strolled past the spot, and with a neighbor in reach the press offers it to them, as it should; her line was asked for after its two seconds → alone on the street; asked at once; green |
| qa15 | 13 | lakewood mayor in · permits closed: the closed window — the next clerk covers it "for the coffee fund" (−5; 2062 → 2037) | done by the coordinator |
| qafriends | 1 | no page errors  ([law flow] TypeError: Cannot read properties of null (reading 'obj') | GAME (only a line in the console): the arrest's script went on for a moment after the scene had been left → `law/arrest.js` asks once more; green |
| qafriends2 | 2 | guest: guest back in  (timed out in footRun @ frame 2029) | TEST: it pressed ✋ in the very frame she stepped out, when there was nothing to press; green alone → waits for the ✋ |
| qatown | 1 | walking along the houses, the camera stays back behind her (≥ 4.5 m)  (1.77) | TEST: put beside the houses with the lens still squeezed by the check before → waits until it's out (0.7 s), then it stays at 6.5 m |
| realdoors | 1 | walking in at REALTOR's doorway opens its door  ([{"ev":"open","t":72.03,"i":272,"why":"shopper","amt":1}]) | green alone on main → timing, or repaired since (unstuck: batch 4) |
| roll2 | 3 | …the touch 🤸 button's label says DODGE + it's lit | TEST: the car is 0.7 s away, and between three questions and the press it had hit her → read and pressed in one go |
| roomsign | 2 | walk 1: "Find a car to borrow" is on the objective line, with a drawn car (null)  (null) | ci/polish-connect's |
| roomuse | 1 | 🎥 she walks off mid-use: the shot lets go (off) and the camera glides, no snap (≤ 0.86 m a frame) | GAME: walking off from the jukebox the lens whipped back a metre a frame → `interiors/engine.js`: at most `SHOT.spin` 3 rad/s. TEST: two frames counted as one; measured in the page, she walks off for real. Green (0.56 m, limit 0.6) |
| safefind | 1 | walked 30 houses: 10 with a safe · the peek reachable 30 · shown 29 · stickers + the van + every block  (midwood Kessler: at the p | GAME: the plumber stands on the safe's hiding place all day and his ✋ covered it → `pull` on that hot-spot (`interiors/engine.js › findNear`); green |
| showit | 1 | ≥ 90 % of the directions are known by verb / sound / manner / label (89.6 %)  (["the 100 cup lights up","mashing buttons","a slice | GAME: 89.6 % of the stage directions were acted → eight more words (`core/showit.js`); green |
| storefronts | 2 | lakewood: the FOR LEASE fronts listed  (timed out in state footRun @ frame 1185) | green alone |
| subwayleaks | 2 | in the car  (timed out in state interior @ frame 858) | TEST: on a slow machine the train had left, the ✋ was the station's GO IN, and she stood in the hall for good → out again, the next train; green |
| sweepplaces | 1 | midwood-dent: …facing out (-1)  ({"dist":1.4,"n":1.4,"face":-1,"town":true,"car":[2,-5949.2]}) | GAME: out of the cinema she stood with her nose to its wall, the lens behind her: a room that gives no road door never turned her round → `foot/index.js › resume`: back where she pressed the ✋, facing the street, for every room; green |
| sweeproad3 | 1 | drive: traffic never drives into her hard enough to cost a heart (their fault) on an ordinary lap  ([{"s":13903,"d":-0.6,"kind":"v | GAME: whose fault a crash was, was asked AFTER the bump had thrown her back (a parked bus she rammed was at fault), and nearly stopped in a van's own lane it was the van's → `traffic.js`: asked before; one that wandered into HER lane is at fault at any speed. `sweeproad` checks all five ways; the lap itself is green on main, not run with the repair (47 min) |
| trade | 3 | slice 2: a case of Frosted Shmakes packed in her Shlepper at home ({"n":2,"where":""}) | green alone |
| unstuck | 1 | rest area: she's at one, on the highway  ({"RS":14370,"s":499946.46357889473,"d":1.75,"town":true}) | green alone on main → timing, or repaired since (unstuck: batch 4) |
| worksleaks | 1 | five rides built and torn down again leave nothing: geometry 0 → 32, textures 1 → 4, materials 27 → 41 | TEST: the rooms' shaders being made ready in the background were counted (`leaktrips.js › kitDone`). GAME, tiny: their skeletons kept a 4×4 texture each → `roomkit.js`; green |

**Landed: `09dce1681`**, on main as `358a4fe1a`; 40 of 41 files green on it before.

**`sweepcamera`'s two old spots were the test's** (red now and then on main too): the coat rack by the leaf blower was caught half way through turning see-through (~12 frames), the yeshiva boy at Midwood's pizza door was walking past, which the street's crowd may. Both get a second look now (24 / 45 frames on) and it prints what became of them; still solid or still there = red as before. 7 runs green, 5 second looks, 5 cleared.

Still open from this list: the full suite on main with all of this in it; `sweeproad3`'s lap with the new fault rule; `perf` with its longer wait; `qatown`, `lookpass6walk`, `glidewall` guard the walking lens: run them after any change to `core/camera.js › orbit`.

Not in that run's list, on the coordinator's:

| file | what it was → what was done |
|---|---|
| arcadetouch | TEST: the hoops' picture was measured while the lens still glided over → 45 frames more |
| lookpasshotwire, propsanim, tamper, sweepphone2, careersnight, careersfamnet, coneyparkmp | green alone on main |
| partners, careersbcba, careersmayor, corporate, roomperf | green alone |
| arrestfix | a slow van in her lane held the driver on rails back; green alone → an empty road: the check is about the road |
| lookpass5jump | green alone on main → timing, or repaired since (unstuck: batch 4) |
| qa14 | green alone on main → timing, or repaired since (unstuck: batch 4) |


* The first full run WITH session 3's part: it changes `app.js`, `core/warm.js`, `models.js`, `party/net.js`. What would be mine: townspeople in the old figure (`shaders`),
  a picture that stays standing at a race's start (`ctx.picture.stats()`), a light added after `"lights"`, a face or a photo without its glow.

## (done) From the coordinator (2026-12-23, 11:47 UTC): measure first, in this order
**Taken by session 3, branch `ci/polish-engine3`**, with the nightly's red list. This session (batches 1–5) ends with batch 5.
Batch 5's tests, on `b6c768e40` (main `192e9ff54` is in it): 22 of 22 (towntraffic2 glidewall multiplayer camfix foot talkcam sweepcamera doors core platform pack party partyplus partyheist sharedhwy mpworld towntraffic friendsworld friendsride qafriends webfresh whatsnew), `towntraffic2` 4 of 4 more, four at a time. Never tried on a real phone.
1. **A friends' race freezes at the start and changes its host.** (`ci/newlook-lulu`: `ci-artblock.md`, `polish.md`.) Every page stands still while shaders are built (13–23 s in software drawing, in `getProgramInfoLog` / `getShaderInfoLog`); `party/net.js › hostAlive` gives a silent host 4 s, another screen takes over, the results disagree (the three `party` reds, 1 of 16). Holding the host still for 6 s on purpose gives the same three.
   - Lead, not tried: nothing in `3d/js` sets `renderer.debug.checkShaderErrors = false`. With it on, three reads the driver's log after every program and waits for it. Off for players, on in `?test` or behind a switch, may take most of the freeze away.
   - Build the race's shaders before the grid (`party/index.js › warmShaders`), and more patience in a race's first seconds (`hostAlive`'s `grace`; a page that hides gets 20 s already).
2. **19 of 52 programs in a plain drive belong to nothing in the world.** Part of them are built twice by `models.js › warmShaders`: before the sun's shadow is on, and again after (the key differs in the number of shadow lights).

## 2026-12-27 · what's only needed later isn't in front of the title any more (`3d/index.html`)
The page asked for EVERY chunk before the title, the `import()`ed ones too (moon, piano, chess, pets' rooms…): each new lazy feature made everybody's
first load longer. With the moon trip it went over the limit of `scripts/tests3d/pack.js` (166 of 160; `smoke` on main was red from b3b356eb1 on, and
the app's updates wait for a green one); 2585bd2b1 made the chunks bigger (138), and since then the page itself waits too: `pack.js` writes the list in
order, `app.js` last of what the title needs. Up to there all at once, the rest (28 chunks, 1.3 MB, 0.5 MB gzipped) one at a time from 2.5 s after the title.
So: `import()` a part only few players meet, and it costs nobody anything at the start.
