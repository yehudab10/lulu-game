# Classic 2D game — the source fragments (LEGACY)

Moved out of `CLAUDE.md` on 2026-12-06. `game.js` is generated from these by `node build.js` (never edit it by hand);
touch `src/` only to fix something that is broken — new features go in the 3D game (`3d/`).

## Fragment map

| file | contents |
|------|----------|
| `01-engine-core.js`      | constants, skins, save system, audio, canvas/input, math/draw utils, particles, decorations, road |
| `01b-spawn-tuning.js`    | **SPAWN_CONFIG** — easily-editable rarity/timing for random roadside events (parking, Avigail, salon, sasquatch, Heshy pool, hearts, Ima's call …) + `tickSpawn` |
| `02-art-vehicles.js`     | Lulu's car art + enemy cars, obstacles, pedestrians, animals, missiles, signs, sasquatch, cop car |
| `03-art-parking-hud.js`  | parking-scene art, security camera, damage decals, buttons, HUD, parking level config |
| `04-parking-logic.js`    | resetGame, spawners, parking minigame setup/update/result, challenge flow |
| `05-driving-loop.js`     | updatePlaying + paused/crash/gameover/menu/shop updates, drawPlaying, drawCrash |
| `05a-journey.js`         | **THE JOURNEY / STORY** — named trip stops (`TRIP_STOPS`), arrival scene + rewards (scaled per tour, tour jackpot), story map, chapter tasks, story calls/interludes |
| `05b-ima-call.js`        | **Ima is calling** — mid-drive phone call: honk to decline, or pick up (flipped steering) for gas money |
| `06-screens.js`          | parking/paused/gameover/menu/shop draws, shop cards, Lulu/Dina portraits |
| `06b-quests.js`          | Weekly quests (unlock at 200k lifetime score); `questAdd`/`questBest` hooks also feed scrapbook lifetime stats |
| `06c-scrapbook.js`       | **Lulu's Scrapbook** (📒 under the menu mute): lifetime `save.stats`, badges (`BADGES`), rap sheet, ER punch card, Avigail meter, records, save-code backup/restore |
| `06d-bling.js`           | **Bling ✨** shop tab: custom horns (`HORNS`, `playPlayerHorn`) + car decorations (`DECOR`, `drawCarDecor`) |
| `06e-holidays.js`        | Jewish holidays from the device's Hebrew calendar (Intl): menu greeting + daily gift, Chanukah menorah, Purim hat + grogger |
| `07-dina-world.js`       | character select, Dina/mom top-down sprites, school bus intro |
| `08-dina-run.js`         | Dina's run-home scene + hazards + dinaCaught ending |
| `08b-foot-world.js`      | **Lulu on Foot** — GTA-lite walking world when her car is wrecked. Foot mode (`state === "footRun"`) **reuses the real driving sim** — `updatePlaying`/`drawPlaying` branch on `onFoot = (state === "footRun")`, so NOTHING is missing (all traffic/cops/animals/toll/train/parade/signs/coins). She walks (run/slow on the LEFT) the full width incl. sidewalks, is **NOT invincible** (clipped by a car → `footKnockout`, lose a life, 0 → game over). Hand button (RIGHT / `E`) does context interactions: talk to peds, pet animals, ENTER buildings (→ interiors), BORROW a parked car (→ driving; in front of a cop → `beginCopChase`). Smooth no-tap intro. This fragment is the foot LAYER only (`updateFootExtras`/`drawFootWorld`/`drawFootHUD`/`drawFootIntro`/`footKnockout`) + the `footInterior` dispatch contract |
| `08c-foot-bar.js`        | Foot interior: **the bar** ("The Thirsty Scholar") — bartender, drunk flirts, jukebox dance, passed-out guy, bouncer |
| `08d-foot-school-hospital.js` | Foot interiors: **school** (cheder hallway — morah, kids, bake sale) + **hospital** (waiting room — receptionist, hypochondriac, doctor, vending machine, Heshy) |
| `08e-foot-police-beach.js` | Foot interiors: **police precinct** (desk cop / impound, holding cell, most-wanted board, coffee) + **beach** (boardwalk — lifeguard, ice-cream stand, seagull, sandcastle, Heshy) |
| `08f-foot-wedding.js`    | **Avigail's wedding** cutscene (`state === "footWedding"`) — rare (10%) when Lulu meets Avigail on foot: interactive chuppah scene (petal-throw procession → 7 circles + glass stomp + MAZEL TOV → hora + bouquet catch), exits to `footRun` |
| `09-dina-home-morgan.js` | Dina's bedroom, home-object routing, Morgan plushie scene |
| `09b-sticker-book.js`    | Sticker Book minigame (spend ⭐ stars to decorate a scrapbook) |
| `10-dina-nap-salon.js`   | Dina nap, Avigail scene (randomized), salon scene |
| `10b-cookie-catch.js`    | Cookie Catch minigame (Dina's bedroom snack activity) |
| `10c-ads.js`             | AdMob wrapper — no-op on the web, real ads only in the native iOS app (only if a player opens Classic 2D there; 2.0 has its own port in `3d/js/features/native/ads.js` — keep the IDs identical) |
| `10d-jail-court.js`      | Arrest → jail cell → courtroom (visual-novel dialogue) → escape / fugitive |
| `10e-hospital.js`        | The ER — a softer landing than game over (diagnosis, medical bill) |
| `10f-multiplayer.js`     | **Shared Road** multiplayer presence (ghost cars, rooms, races, leaderboards) — guarded no-op offline |
| `10g-tutorial.js`        | First-drive tutorial (six learn-by-doing steps) |
| `10h-haptics.js`         | Haptic feedback (Capacitor Taptic engine, `navigator.vibrate` on the web) |
| `10i-gamepad.js`         | **Game controller** (Gamepad API: PS5 DualSense/Xbox/Switch): pad → the same `keys`/queues as the keyboard, a stick-driven pointer that clicks canvas menus with ✕/A, haptics → rumble; plus mouse/console-cursor drag steering |
| `11-game-loop.js`        | main gameLoop + init + IIFE close |
