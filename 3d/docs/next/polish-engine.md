# ✨ The big polish: how the game runs (`ci/polish-engine`, roadmap 92)

Every number is from a machine WITHOUT a graphics chip: bytes, draws, triangles are exact; milliseconds only compare with another run on the same machine.

## Done
| what | before → after |
|---|---|
| **The pack** (`scripts/pack.js`, `3d/play/`): what a new player waits for | script on the wire 8.2 → 5.1 MB, 1,430 → 105 requests; everything before the title 11.5 → 8.4 MB |
| …a returning player (the worker keeps the chunks) | asked the network about ~1,430 files → downloads only the chunks that changed |

## Every place, LOW (`node scripts/perfplaces.js`, 2026-12-23)
The heaviest look of each place. `left` = what is still on the card after the second visit against the first (0 = nothing piles up).

### The highway
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|
| hw:tushla | 599 | 323k | 43 + 23 | 59 (21) | – |
| hw:charge:tushla | 502 | 311k | 42 + 23 | 32 | – |
| hw:fuel:lakewood | 484 | 260k | 52 + 19 | 54 | – |
| hw:mazelati | 472 | 290k | 17 + 19 | 30 | – |
| hw:fuel:rest1 | 388 | 183k | 35 + 14 | 16 | – |
| hw:jfk | 376 | 167k | 23 + 11 | 70 | – |
| hw:rest:1 | 365 | 166k | 34 + 12 | 24 | – |
| hw:trooper | 363 | 205k | 27 + 15 | 24 | – |
| hw:fuel:rest0 | 361 | 207k | 40 + 16 | 29 | – |
| hw:fuel:gng1 | 358 | 189k | 34 + 13 | 38 | – |
| hw:fuel:midwood | 350 | 166k | 42 + 14 | 53 | – |
| hw:gas:1 | 350 | 201k | 31 + 14 | 25 | – |
| hw:rest:0 | 348 | 201k | 13 + 11 | 31 | – |
| hw:weigh | 345 | 142k | 29 + 9 | 42 | – |
| hw:farm | 339 | 181k | 15 + 10 | 30 | – |
| open road | 321 | 175k | 47 + 15 | 38 | – |
| hw:exit:lakewood | 311 | 184k | 44 + 15 | 64 | – |
| hw:lookout:0 | 298 | 251k | 13 + 17 | 29 | – |
| hw:hatzalah | 288 | 178k | 36 + 16 | 25 | – |
| hw:lookout:1 | 278 | 134k | 26 + 10 | 27 | – |
| hw:fuel:gng0 | 268 | 295k | 32 + 22 | 34 | – |
| hw:campus | 262 | 257k | 21 + 19 | 47 | – |
| hw:exit:midwood | 254 | 151k | 18 + 11 | 156 | – |
| hw:gas:0 | 246 | 285k | 10 + 19 | 25 | – |

### Towns
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|
| coney (Stillwell Ave) | 386 | 253k | 59 + 26 | 295 (85) → 141 | -0.1 |
| coney, on foot (Stillwell Ave) | 269 | 163k | – + – | – | – |
| lakewood (Clifton Ave) | 248 | 215k | 26 + 32 | 457 (199) → 187 | +0.4 |
| midwood (E 15th St) | 242 | 281k | 37 + 47 | 837 (191) → 765 | -0.2 |
| jerusalem, on foot (Strauss St) | 229 | 510k | – + – | – | – |
| jerusalem (Strauss St) | 222 | 554k | 56 + 52 | 203 → 159 | -0.6 |
| lakewood, on foot (Clifton Ave) | 209 | 166k | – + – | – | – |
| telaviv (Rothschild Blvd) | 197 | 574k | 57 + 69 | 231 → 133 | -0.1 |
| midwood, on foot (E 15th St) | 189 | 223k | – + – | – | – |
| manhattan (Dead Battery Tunnel) | 177 | 205k | 33 + 32 | 131 (95) → 86 | +0.6 |
| manhattan, on foot (Dead Battery Tunnel) | 161 | 168k | – + – | – | – |
| telaviv, on foot (Rothschild Blvd) | 149 | 425k | – + – | – | – |

### Rooms
| place | LOW draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB |
|---|--:|--:|--:|--:|--:|
| marketStore | 342 | 80k | 44 + 15 | 175 (111) → 207 | +0.3 |
| casino | 201 | 89k | 64 + 16 | 315 (173) → 210 | +0.1 |
| cityhall | 172 | 56k | 49 + 15 | 96 (47) → 181 | -0.2 |
| home | 169 | 36k | 42 + 12 | 351 (246) → 153 | 0 |
| corpOffice | 121 | 18k | 51 + 15 | 253 (166) → 271 | 0 |
| petstore | 103 | 57k | 55 + 21 | 589 (492) → 351 | +0.6 |
| terminal | 101 | 125k | 52 + 15 | 220 (149) → 225 | +0.8 |
| beach | 92 | 66k | 49 + 18 | 391 (271) → 104 | +0.1 |
| luluHome | 90 | 43k | 52 + 13 | 337 (193) → 148 | 0 |
| kollege | 87 | 64k | 57 + 23 | 191 (138) → 232 | 0 |
| hotelLobby | 86 | 127k | 74 + 15 | 348 (217) → 341 | +0.1 |
| realestateHouse | 85 | 28k | 41 + 12 | 260 (219) → 70 | 0 |
| playershop | 83 | 14k | 38 + 15 | 272 (225) → 118 | 0 |
| clothesShop | 81 | 33k | 44 + 12 | 198 (125) → 116 | 0 |
| shopsPizza | 80 | 48k | 49 + 12 | 145 (96) → 124 | 0 |
| hospital | 79 | 43k | 40 + 13 | 396 (307) → 230 | 0 |
| realty | 77 | 30k | 49 + 18 | 239 (193) → 176 | 0 |
| fedprison | 74 | 57k | 40 + 18 | 393 (334) → 239 | 0 |
| police | 72 | 34k | 53 + 12 | 461 (371) → 253 | 0 |
| shopsBakery | 69 | 51k | 51 + 20 | 172 (125) → 114 | 0 |
| ilCouch | 63 | 31k | 42 + 15 | 91 (32) → 74 | -0.4 |
| campusStore | 61 | 28k | 41 + 16 | 156 (115) → 239 | 0 |
| phonestore | 61 | 33k | 49 + 16 | 76 (34) → 70 | 0 |
| school | 59 | 39k | 47 + 11 | 469 (358) → 432 | 0 |
| roadsideClinic | 58 | 23k | 43 + 13 | 155 (115) → 85 | -0.9 |
| purposeSimcha | 58 | 53k | 42 + 16 | 167 (118) → 67 | +0.2 |
| arcade | 57 | 111k | 58 + 15 | 293 (200) → 204 | 0 |
| lanes | 54 | 40k | 42 + 16 | 167 (113) → 149 | 0 |
| benGurion | 54 | 62k | 47 + 16 | 207 (156) → 152 | 0 |
| dmv | 53 | 41k | 43 + 16 | 160 (108) → 185 | 0 |
| bar | 52 | 69k | 47 + 16 | 381 (274) → 174 | 0 |
| courthouse | 51 | 40k | 49 + 13 | 362 (275) → 150 | +0.1 |
| wallstExchange | 50 | 140k | 45 + 16 | 450 (391) → 191 | 0 |
| yeshiva | 49 | 106k | 38 + 15 | 153 (95) → 218 | -0.2 |
| bank | 45 | 51k | 39 + 14 | 344 (281) → 174 | +0.7 |
| shul | 43 | 58k | 38 + 16 | 304 (253) → 147 | +0.2 |
| schmaltz | 43 | 40k | 44 + 18 | 383 (321) → 204 | 0 |
| hotelPlane | 41 | 39k | 50 + 19 | 120 (82) → 156 | 0 |
| campusKeynote | 41 | 36k | 42 + 16 | 225 (197) → 229 | 0 |
| ilLobby | 40 | 81k | 44 + 17 | 204 (147) → 159 | 0 |
| wallstBoiler | 40 | 39k | 55 + 16 | 152 (106) → 206 | 0 |
| ilHostel | 39 | 45k | 51 + 19 | 225 (167) → 136 | 0 |
| semMain | 36 | 86k | 45 + 17 | 134 (76) → 243 | 0 |
| campusCafe | 36 | 34k | 50 + 21 | 156 (125) → 173 | 0 |
| wallstGrill | 36 | 34k | 51 + 16 | 122 (99) → 119 | 0 |
| wallstResCrown | 36 | 14k | 48 + 16 | 199 (138) → 201 | 0 |
| campusAtrium | 35 | 30k | 49 + 16 | 67 (40) → 127 | 0 |
| dent | 35 | 46k | 57 + 17 | 216 (175) → 140 | 0 |
| wallstPenthouse | 33 | 13k | 44 + 16 | 154 (122) → 129 | 0 |
| ruckusgym | 33 | 31k | 42 + 17 | 106 (80) → 71 | +0.1 |
| tkaBridge | 33 | 38k | 46 + 16 | 121 (75) → 87 | +0.1 |
| roadsideWeigh | 33 | 23k | 49 + 18 | 190 (154) → 160 | 0 |
| wallstBroker | 32 | 34k | 40 + 16 | 133 (109) → 116 | 0 |
| roadsideTrooper | 32 | 23k | 49 + 19 | 292 (229) → 144 | 0 |
| roadsideCourt | 32 | 24k | 43 + 12 | 170 (123) → 192 | 0 |
| wallstRegulator | 31 | 23k | 42 + 15 | 91 (69) → 99 | 0 |
| roadsideHatzalah | 30 | 34k | 38 + 15 | 182 (139) → 149 | 0 |
| wallstBank | 29 | 22k | 39 + 16 | 107 (89) → 111 | 0 |
| tkaCabin | 29 | 49k | 51 + 19 | 171 (124) → 102 | 0 |
| wallstGoat | 29 | 44k | 42 + 16 | 143 (119) → 145 | +0.2 |
| manhattanQ | 28 | 34k | 56 + 14 | 240 (135) → 182 | 0 |
| coneyQ | 28 | 34k | 56 + 14 | 203 (138) → 149 | 0 |
| worksRoom | 28 | 42k | 54 + 16 | 391 (325) → 161 | 0 |
| subwayOld | 28 | 20k | 45 + 14 | 184 (148) → 145 | 0 |
| campusLab | 27 | 23k | 38 + 16 | 135 (93) → 97 | +0.2 |
| roadsideFirstAid | 27 | 18k | 47 + 11 | 146 (107) → 195 | 0 |
| wallstFundFloor | 27 | 24k | 50 + 16 | 106 (85) → 109 | 0 |
| semDorm | 26 | 37k | 50 + 16 | 118 (75) → 121 | 0 |
| potatoCellar | 26 | 110k | 56 + 15 | 128 (92) → 130 | +0.2 |
| wallstResShaft | 26 | 12k | 55 + 15 | 74 (50) → 117 | 0 |
| wallstResLoft | 26 | 12k | 51 + 16 | 59 (42) → 61 | 0 |
| wallstFund | 25 | 24k | 53 + 15 | 123 (101) → 183 | 0 |
| ilRoom | 24 | 28k | 46 + 16 | 80 → 84 | +0.4 |
| powerJet | 18 | 19k | 50 + 19 | 99 (60) → 166 | 0 |
| storefront | 12 | 12k | 48 + 18 | 11 → 26 | -0.2 |
| salon | didn't open |  |  |  |  |
| petShow | didn't open |  |  |  |  |
