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

## Decided
* Tests load the source, players the pack; `?src=1` = the source for one player, `node scripts/pack.js --off` + land = for all.
* Names are not shortened in the pack (it would save 7 % more): a tester's bug report must still read like the source.
* ▶ PLAY's freeze (~2 s here) is the software graphics driver: not chased.
* `core/onedraw.js` stays off: the owner compares on his phone first (`lulu.boats/3d/?onedraw=ab`). Its extra triangles come from cars half in the picture; the cure: sort a model's parts front to back, give the draw only the range from the first to the last part in view (`onBeforeRender` → `geometry.drawRange`).

## What the pack adds to the repo
Ten commits in a row on main (2026-12-22/23), each packed and stored as git stores it: the first pack 5.0 MB once; after that 1–12 of the 103 chunks change, **56 KB in the middle, 153 KB on average** (the largest, a merge of a whole branch: 808 KB). Main's first-parent line had 56 commits touching `3d/js` in the last 24 h; if every one were a landing with its own pack that is ~8.5 MB a day, ~250 MB a month. Really it's less: a pack is made once a landing, not once a commit. The repo is ~2.2 GB on GitHub already, so the pack isn't what fills it today.
* **How to look:** `git log --since='1 month' --format= --name-only -- 3d/play | sort -u | wc -l`, and the repo's size (`gh api repos/yehudab10/lulu-game --jq .size`, KB).
* **If it gets out of hand** (say > 100 MB a month): build the pack where the site is published, not in the repo. A GitHub workflow runs `scripts/pack.js` and publishes the result to Pages; `3d/play/` leaves git. That changes how lulu.boats is published (a repo setting) and how the app's updates find their files (they are pinned to a commit), so it's the owner's word and a job of its own. A smaller step before that: names shortened in the pack (7 % less), or bigger landings.
* **Chunks of older builds** stay for a day after a newer build took their place, at least 3 of them (`KEEP_H`, `KEEP`): a page opened before a landing can still ask for one. They cost room on the site, not in git's history.

## Left, best first
1. The nightly run's red list.
2. HIGH in the table (`PP_TIER=high PP_PART=1/3 …`).
3. The 5.1 MB of script: about half are places she isn't in yet. The title could open on the first ~40 chunks with the rest arriving behind it (features register themselves at load: the order must stay).
4. 3.3 MB of models before the title (183 files): which does the title really show?
5. Friends: does everybody see the same thing in the new places (subway, theater, cinema, Coney Island)? Sound: levels side by side.
6. The rare camera jump after an arrest (test `qafriends` with `QAF_ARRESTS=9`).

## Every place, what it costs (`node scripts/perfplaces.js`, 2026-12-23)
The heaviest look of each place (a town: every street both ways; a room: four directions), shadow pass included. `again` = the longest frame of the second visit, `left` = MB on the card after the second visit against the first (0 = nothing piles up). Measured before the shader and Midwood fixes above, so `again` is lower now.

### The highway
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| hw:charge:tushla | 502 | 311k | 42 + 23 | 32 | – | 968 | 455k | 66 + 24 | 28 | – |
| hw:tushla | 599 | 323k | 43 + 23 | 59 (21) | – | 884 | 462k | 66 + 25 | 57 (45) | – |
| hw:mazelati | 472 | 290k | 17 + 19 | 30 | – | 831 | 451k | 63 + 25 | 26 | – |
| hw:campus | 262 | 257k | 21 + 19 | 47 | – | 549 | 476k | 67 + 23 | 107 | – |
| hw:fuel:gng1 | 358 | 189k | 34 + 13 | 38 | – | 495 | 300k | 59 + 16 | 53 | – |
| hw:fuel:lakewood | 484 | 260k | 52 + 19 | 54 | – | 352 | 291k | 66 + 22 | 79 | – |
| hw:fuel:rest1 | 388 | 183k | 35 + 14 | 16 | – | 453 | 250k | 62 + 16 | 25 | – |
| hw:jfk | 376 | 167k | 23 + 11 | 70 | – | 448 | 240k | 48 + 13 | 39 | – |
| open road | 321 | 175k | 47 + 15 | 38 | – | 443 | 279k | 63 + 18 | 68 (47) | – |
| hw:fuel:rest0 | 361 | 207k | 40 + 16 | 29 | – | 432 | 279k | 53 + 18 | 55 | – |
| hw:farm | 339 | 181k | 15 + 10 | 30 | – | 432 | 293k | 67 + 17 | 103 (87) | – |
| hw:rest:1 | 365 | 166k | 34 + 12 | 24 | – | 423 | 238k | 55 + 15 | 38 | – |
| hw:lookout:1 | 278 | 134k | 26 + 10 | 27 | – | 420 | 240k | 52 + 13 | 26 | – |
| hw:trooper | 363 | 205k | 27 + 15 | 24 | – | 416 | 273k | 48 + 16 | 28 | – |
| hw:gas:1 | 350 | 201k | 31 + 14 | 25 | – | 408 | 274k | 47 + 16 | 37 | – |
| hw:exit:lakewood | 311 | 184k | 44 + 15 | 64 | – | 393 | 255k | 69 + 18 | 92 | – |
| hw:rest:0 | 348 | 201k | 13 + 11 | 31 | – | 389 | 262k | 39 + 15 | 31 | – |
| hw:weigh | 345 | 142k | 29 + 9 | 42 | – | 378 | 211k | 58 + 11 | 101 | – |
| hw:lookout:0 | 298 | 251k | 13 + 17 | 29 | – | 364 | 329k | 30 + 18 | 34 | – |
| hw:hatzalah | 288 | 178k | 36 + 16 | 25 | – | 363 | 261k | 56 + 17 | 40 | – |
| hw:fuel:midwood | 350 | 166k | 42 + 14 | 53 | – | 355 | 229k | 64 + 16 | 81 | – |
| hw:exit:midwood | 254 | 151k | 18 + 11 | 156 | – | 312 | 208k | 35 + 12 | 159 | – |
| hw:fuel:gng0 | 268 | 295k | 32 + 22 | 34 | – | 311 | 361k | 56 + 23 | 21 | – |
| hw:gas:0 | 246 | 285k | 10 + 19 | 25 | – | 289 | 352k | 28 + 20 | 35 | – |

### Towns
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| coney (Stillwell Ave) | 386 | 253k | 59 + 26 | 295 (85) → 141 | -0.1 | 235 | 450k | 84 + 30 | 446 (184) → 184 | 0 |
| lakewood (Clifton Ave) | 248 | 215k | 26 + 32 | 457 (199) → 187 | +0.4 | 346 | 352k | 81 + 41 | 489 (113) → 160 | +0.1 |
| midwood, on foot (E 15th St) | 189 | 223k | – + – | – | – | 289 | 313k | – + – | – | – |
| midwood (E 15th St) | 242 | 281k | 37 + 47 | 837 (191) → 765 | -0.2 | 286 | 376k | 86 + 63 | 1099 (130) → 760 | +1.3 |
| lakewood, on foot (Clifton Ave) | 209 | 166k | – + – | – | – | 276 | 270k | – + – | – | – |
| coney, on foot (Stillwell Ave) | 269 | 163k | – + – | – | – | 217 | 298k | – + – | – | – |
| jerusalem, on foot (Strauss St) | 229 | 510k | – + – | – | – | 157 | 473k | – + – | – | – |
| jerusalem (Strauss St) | 222 | 554k | 56 + 52 | 203 → 159 | -0.6 | 222 | 744k | 82 + 68 | 215 → 124 | -0.9 |
| telaviv (Rothschild Blvd) | 197 | 574k | 57 + 69 | 231 → 133 | -0.1 | 206 | 954k | 81 + 81 | 574 (20) → 178 | +0.1 |
| manhattan (Dead Battery Tunnel) | 177 | 205k | 33 + 32 | 131 (95) → 86 | +0.6 | 196 | 302k | 84 + 41 | 442 (317) → 124 | 0 |
| telaviv, on foot (Rothschild Blvd) | 149 | 425k | – + – | – | – | 193 | 798k | – + – | – | – |
| manhattan, on foot (Dead Battery Tunnel) | 161 | 168k | – + – | – | – | 167 | 211k | – + – | – | – |

### Rooms
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB | MEDIUM draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| marketStore | 342 | 80k | 44 + 15 | 175 (111) → 207 | +0.3 | 251 | 182k | 84 + 27 | 256 (174) → 179 | +0.1 |
| home | 169 | 36k | 42 + 12 | 351 (246) → 153 | 0 | 216 | 62k | 80 + 20 | 664 (564) → 266 | 0 |
| casino | 201 | 89k | 64 + 16 | 315 (173) → 210 | +0.1 | 100 | 173k | 106 + 26 | 384 (217) → 265 | 0 |
| beach | 92 | 66k | 49 + 18 | 391 (271) → 104 | +0.1 | 200 | 131k | 74 + 21 | 429 (288) → 223 | +0.1 |
| cityhall | 172 | 56k | 49 + 15 | 96 (47) → 181 | -0.2 | 81 | 104k | 88 + 24 | 192 (126) → 513 | 0 |
| petstore | 103 | 57k | 55 + 21 | 589 (492) → 351 | +0.6 | 148 | 162k | 87 + 27 | 592 (488) → 397 | +2.1 |
| hospital | 79 | 43k | 40 + 13 | 396 (307) → 230 | 0 | 136 | 85k | 82 + 19 | 750 (645) → 716 | 0 |
| corpOffice | 121 | 18k | 51 + 15 | 253 (166) → 271 | 0 | 132 | 25k | 91 + 29 | 228 (167) → 239 | 0 |
| police | 72 | 34k | 53 + 12 | 461 (371) → 253 | 0 | 122 | 64k | 84 + 23 | 769 (589) → 879 | 0 |
| fedprison | 74 | 57k | 40 + 18 | 393 (334) → 239 | 0 | 118 | 112k | 83 + 24 | 518 (446) → 341 | 0 |
| luluHome | 90 | 43k | 52 + 13 | 337 (193) → 148 | 0 | 118 | 75k | 78 + 22 | 774 (622) → 313 | +0.2 |
| kollege | 87 | 64k | 57 + 23 | 191 (138) → 232 | 0 | 107 | 121k | 80 + 27 | 403 (327) → 234 | 0 |
| terminal | 101 | 125k | 52 + 15 | 220 (149) → 225 | +0.8 | 105 | 136k | 84 + 25 | 606 (480) → 562 | 0 |
| school | 59 | 39k | 47 + 11 | 469 (358) → 432 | 0 | 102 | 75k | 78 + 18 | 823 (683) → 778 | +0.2 |
| realestateHouse | 85 | 28k | 41 + 12 | 260 (219) → 70 | 0 | 95 | 41k | 77 + 25 | 491 (421) → 519 | 0 |
| playershop | 83 | 14k | 38 + 15 | 272 (225) → 118 | 0 | 92 | 21k | 74 + 21 | 586 (496) → 272 | 0 |
| shopsPizza | 80 | 48k | 49 + 12 | 145 (96) → 124 | 0 | 92 | 82k | 76 + 24 | 409 (335) → 408 | -0.2 |
| realty | 77 | 30k | 49 + 18 | 239 (193) → 176 | 0 | 91 | 43k | 81 + 21 | 780 (684) → 192 | +0.2 |
| hotelLobby | 86 | 127k | 74 + 15 | 348 (217) → 341 | +0.1 | 90 | 149k | 105 + 27 | 1179 (828) → 567 | 0 |
| clothesShop | 81 | 33k | 44 + 12 | 198 (125) → 116 | 0 | 88 | 58k | 79 + 26 | 259 (216) → 397 | 0 |
| bar | 52 | 69k | 47 + 16 | 381 (274) → 174 | 0 | 83 | 131k | 77 + 22 | 736 (624) → 518 | 0 |
| shopsBakery | 69 | 51k | 51 + 20 | 172 (125) → 114 | 0 | 83 | 93k | 82 + 21 | 299 (210) → 299 | +0.1 |
| courthouse | 51 | 40k | 49 + 13 | 362 (275) → 150 | +0.1 | 74 | 76k | 82 + 22 | 557 (427) → 187 | +0.1 |
| bank | 45 | 51k | 39 + 14 | 344 (281) → 174 | +0.7 | 73 | 95k | 79 + 25 | 502 (416) → 541 | +0.4 |
| purposeSimcha | 58 | 53k | 42 + 16 | 167 (118) → 67 | +0.2 | 72 | 85k | 78 + 26 | 208 (174) → 133 | +0.8 |
| campusStore | 61 | 28k | 41 + 16 | 156 (115) → 239 | 0 | 70 | 51k | 77 + 26 | 263 (217) → 227 | 0 |
| phonestore | 61 | 33k | 49 + 16 | 76 (34) → 70 | 0 | 68 | 55k | 76 + 25 | 285 (227) → 169 | 0 |
| arcade | 57 | 111k | 58 + 15 | 293 (200) → 204 | 0 | 65 | 154k | 91 + 24 | 736 (592) → 470 | 0 |
| dmv | 53 | 41k | 43 + 16 | 160 (108) → 185 | 0 | 63 | 69k | 82 + 26 | 152 (110) → 164 | +0.1 |
| ilCouch | 63 | 31k | 42 + 15 | 91 (32) → 74 | -0.4 | 22 | 38k | 73 + 25 | 146 (80) → 105 | 0 |
| wallstExchange | 50 | 140k | 45 + 16 | 450 (391) → 191 | 0 | 59 | 166k | 91 + 28 | 934 (769) → 611 | 0 |
| lanes | 54 | 40k | 42 + 16 | 167 (113) → 149 | 0 | 58 | 62k | 77 + 23 | 379 (296) → 351 | 0 |
| roadsideClinic | 58 | 23k | 43 + 13 | 155 (115) → 85 | -0.9 | 41 | 47k | 81 + 20 | 396 (320) → 203 | 0 |
| benGurion | 54 | 62k | 47 + 16 | 207 (156) → 152 | 0 | 54 | 87k | 83 + 26 | 481 (399) → 341 | -0.2 |
| campusKeynote | 41 | 36k | 42 + 16 | 225 (197) → 229 | 0 | 51 | 55k | 74 + 26 | 226 (184) → 175 | 0 |
| yeshiva | 49 | 106k | 38 + 15 | 153 (95) → 218 | -0.2 | 36 | 106k | 74 + 26 | 672 (536) → 217 | 0 |
| wallstBoiler | 40 | 39k | 55 + 16 | 152 (106) → 206 | 0 | 47 | 68k | 89 + 28 | 349 (293) → 226 | 0 |
| roadsideWeigh | 33 | 23k | 49 + 18 | 190 (154) → 160 | 0 | 46 | 41k | 74 + 22 | 276 (237) → 511 | 0 |
| hotelPlane | 41 | 39k | 50 + 19 | 120 (82) → 156 | 0 | 46 | 67k | 74 + 25 | 425 (341) → 237 | 0 |
| wallstGrill | 36 | 34k | 51 + 16 | 122 (99) → 119 | 0 | 46 | 62k | 82 + 25 | 364 (326) → 348 | -0.4 |
| ilLobby | 40 | 81k | 44 + 17 | 204 (147) → 159 | 0 | 45 | 109k | 80 + 27 | 530 (402) → 352 | 0 |
| wallstResCrown | 36 | 14k | 48 + 16 | 199 (138) → 201 | 0 | 44 | 22k | 94 + 28 | 277 (206) → 385 | +0.7 |
| shul | 43 | 58k | 38 + 16 | 304 (253) → 147 | +0.2 | 40 | 58k | 73 + 27 | 574 (503) → 137 | 0 |
| schmaltz | 43 | 40k | 44 + 18 | 383 (321) → 204 | 0 | 43 | 40k | 88 + 28 | 660 (567) → 207 | 0 |
| campusAtrium | 35 | 30k | 49 + 16 | 67 (40) → 127 | 0 | 43 | 53k | 84 + 29 | 99 (67) → 99 | 0 |
| roadsideTrooper | 32 | 23k | 49 + 19 | 292 (229) → 144 | 0 | 43 | 40k | 78 + 25 | 555 (491) → 438 | 0 |
| campusCafe | 36 | 34k | 50 + 21 | 156 (125) → 173 | 0 | 43 | 63k | 78 + 26 | 234 (210) → 179 | +1.7 |
| semMain | 36 | 86k | 45 + 17 | 134 (76) → 243 | 0 | 42 | 149k | 89 + 25 | 261 (168) → 205 | 0 |
| ruckusgym | 33 | 31k | 42 + 17 | 106 (80) → 71 | +0.1 | 42 | 54k | 83 + 25 | 276 (234) → 114 | 0 |
| ilHostel | 39 | 45k | 51 + 19 | 225 (167) → 136 | 0 | 42 | 61k | 79 + 25 | 233 (178) → 187 | 0 |
| roadsideCourt | 32 | 24k | 43 + 12 | 170 (123) → 192 | 0 | 42 | 42k | 74 + 22 | 345 (280) → 347 | 0 |
| wallstPenthouse | 33 | 13k | 44 + 16 | 154 (122) → 129 | 0 | 41 | 22k | 91 + 28 | 381 (335) → 270 | +0.1 |
| worksRoom | 28 | 42k | 54 + 16 | 391 (325) → 161 | 0 | 39 | 80k | 80 + 24 | 555 (478) → 364 | +0.7 |
| roadsideHatzalah | 30 | 34k | 38 + 15 | 182 (139) → 149 | 0 | 38 | 52k | 80 + 19 | 282 (214) → 418 | 0 |
| manhattanQ | 28 | 34k | 56 + 14 | 240 (135) → 182 | 0 | 38 | 89k | 82 + 27 | 260 (222) → 186 | 0 |
| coneyQ | 28 | 34k | 56 + 14 | 203 (138) → 149 | 0 | 38 | 89k | 90 + 26 | 188 (143) → 144 | 0 |
| dent | 35 | 46k | 57 + 17 | 216 (175) → 140 | 0 | 38 | 63k | 87 + 22 | 295 (205) → 253 | 0 |
| wallstRegulator | 31 | 23k | 42 + 15 | 91 (69) → 99 | 0 | 38 | 41k | 82 + 24 | 281 (233) → 286 | 0 |
| wallstBroker | 32 | 34k | 40 + 16 | 133 (109) → 116 | 0 | 37 | 51k | 82 + 24 | 377 (327) → 390 | 0 |
| wallstGoat | 29 | 44k | 42 + 16 | 143 (119) → 145 | +0.2 | 37 | 72k | 81 + 23 | 318 (248) → 582 | 0 |
| potatoCellar | 26 | 110k | 56 + 15 | 128 (92) → 130 | +0.2 | 35 | 138k | 84 + 25 | 547 (454) → 334 | 0 |
| tkaCabin | 29 | 49k | 51 + 19 | 171 (124) → 102 | 0 | 35 | 75k | 82 + 23 | 184 (114) → 72 | 0 |
| tkaBridge | 33 | 38k | 46 + 16 | 121 (75) → 87 | +0.1 | 34 | 45k | 73 + 26 | 361 (294) → 125 | 0 |
| wallstBank | 29 | 22k | 39 + 16 | 107 (89) → 111 | 0 | 33 | 39k | 80 + 22 | 132 (107) → 181 | 0 |
| roadsideFirstAid | 27 | 18k | 47 + 11 | 146 (107) → 195 | 0 | 33 | 30k | 78 + 25 | 404 (338) → 311 | 0 |
| wallstResShaft | 26 | 12k | 55 + 15 | 74 (50) → 117 | 0 | 33 | 19k | 82 + 24 | 261 (202) → 176 | 0 |
| wallstResLoft | 26 | 12k | 51 + 16 | 59 (42) → 61 | 0 | 33 | 20k | 82 + 23 | 138 (102) → 176 | 0 |
| wallstFundFloor | 27 | 24k | 50 + 16 | 106 (85) → 109 | 0 | 32 | 42k | 88 + 28 | 349 (315) → 236 | 0 |
| campusLab | 27 | 23k | 38 + 16 | 135 (93) → 97 | +0.2 | 31 | 41k | 83 + 29 | 129 (83) → 164 | 0 |
| semDorm | 26 | 37k | 50 + 16 | 118 (75) → 121 | 0 | 31 | 67k | 80 + 26 | 180 (137) → 156 | 0 |
| wallstFund | 25 | 24k | 53 + 15 | 123 (101) → 183 | 0 | 30 | 41k | 79 + 22 | 224 (188) → 183 | 0 |
| subwayOld | 28 | 20k | 45 + 14 | 184 (148) → 145 | 0 | 30 | 31k | 84 + 21 | 377 (334) → 159 | 0 |
| ilRoom | 24 | 28k | 46 + 16 | 80 → 84 | +0.4 | 25 | 35k | 80 + 24 | 83 → 118 | 0 |
| powerJet | 18 | 19k | 50 + 19 | 99 (60) → 166 | 0 | 20 | 31k | 74 + 25 | 297 (217) → 203 | 0 |
| storefront | 12 | 12k | 48 + 18 | 11 → 26 | -0.2 | 13 | 18k | 77 + 25 | 29 → 22 | 0 |
| salon | didn't open |  |  |  |  | didn't open |  |  |  |  |
| petShow | didn't open |  |  |  |  | didn't open |  |  |  |  |
| subwayHall | – | – | – | – | – | didn't open |  |  |  |  |
| subwayPlatform | – | – | – | – | – | didn't open |  |  |  |  |
| subwayTrack | – | – | – | – | – | didn't open |  |  |  |  |
| subwayCar | – | – | – | – | – | didn't open |  |  |  |  |
