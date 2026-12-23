# Lulu's Road Trip 3D — architecture & feature contract

The 3D game (`3d/`, live at lulu.boats/3d) is plain ES modules + a vendored
three.js r170 — no bundler, no build step. The core is small; **everything
else is a feature module** that plugs in through `js/core/ctx.js`.

```
3d/
  index.html  style3d.css                   page + HUD markup + base styles
  js/main.js                                tiny bootstrap: WebGL check → import app.js (else index.html's fallback card)
  js/app.js                                 renderer, boot, main loop, settings
  js/core/ctx.js                            ctx object, events, hooks, states, menus, actors
  js/core/save.js                           3D save, per-feature store(), SHARED 2D save + wallet
  js/core/driving.js                        run lifecycle, driving sim, damage/wreck, coins, states intro/playing/wrecked/gameover
  js/core/camera.js                         chase / far / Lulu's-eyes cams + cinematic()/follow() helpers
  js/core/screens.js                        title, pause overlay, controls, settings
  js/core/dialog.js                         visual-novel dialogue box: say() / choose() / script()
  js/core/labels.js                         one way to write a price (a drawn coin + the number) and a person ("Talk to …"), on choices and the ✋ line
  js/core/people.js                         animate Blender-built people (walk, wave, talk, cheer, sit, dance)
  js/core/sets.js                           self-contained 3D scenes for interiors/minigames (makeSet, makeRoom, textPlane)
  js/core/platform.js                       PS5 / console / TV detection, TV mode
  js/core/icons.js                          🎨 THE ICON SET (ci/icons): ~125 drawn inline-SVG icons — icon() / iconEl() / iconUrl();
                                            iconize() + watchIcons(root) swap a known emoji for its drawing (the emoji kept as
                                            hidden text, so textContent is unchanged); hud.js watches #hud, #touch and its own
                                            menu cards (title / pause / settings / What's new / the phone). The look: docs/ui-style.md
  js/features/dualsense/                    DualSense light bar + adaptive triggers + heart LEDs (WebHID)
  js/features/native/                       the iOS app (Capacitor): AdMob + ATT, Taptic haptics — a no-op on the web
  js/features/nozoom/                       📱 no system gestures on a long press / pinch / double tap (the CSS half: style3d.css)
  js/features/whatsnew/                     ✨ What's new: a quiet title chip for a returning player + the notes card (notes = data, notes.js)
  js/features/install/                      📥 install on this PC / phone (optional): registers /sw.js after the title, one quiet ⚙️ row
  js/features/fresh/                        🔄 a fresh tab on ▶ PLAY (website only): a newer version live → one quiet reload straight into the game
  js/features/lulu/                         🎞️ the ANIMATED LULU (default): skinned Lulu on foot (person.js), a budget by graphics level, ?look=0 = today's; her improved car (car.js › ctx.carBuild.pick)
  js/features/cardoors/                     🚪 car doors: her car's door swings open, she steps in / out, it shuts behind her (ctx.carDoors; doors carved from the merged body — 0 extra draws while shut)
  js/features/artblock/                     🎨 ONE BLOCK OF AVENUE J, done properly — asleep unless ?artblock=1: the art + motion trial (painted atlas, one body for everybody, motion by the ground)
  js/features/looktest/                     🎨 the LOOK TEST — asleep unless ?look=2: an improved car (+ a lite phone build), a skinned Lulu (walk / run / idle), better light by tier, a 🎨 panel to flip TODAY ↔ NEW + fps (3d/docs/looktest/README.md)
  js/features/heist/                        🏦 banks in the towns, cartoon robberies to foil, Lulu's own heist, road snatchers, the cops' stun nets + spike strips
  js/features/underworld/                   😈 crooked cops, Velvel's garage, the Fixer's jobs + heat, road-ragers / gang cars / pickpockets
  js/features/seasons/                      🕎 the world follows the real Hebrew calendar: menorahs in the windows, the Purim parade, sukkahs, …
  js/features/onegame/                      🎮 one game, not a menu of modes: the 🧳 road trip / 🅿️ booth / Dina / Friday rush entered from the world, 🏠 home()
  js/features/airport/                      ✈️ the JFK exit (stage 1: its own interchange, the kerb loop, parking, the terminal outside, the tower, the runway fence + joke, planes overhead; polish: chase routes, kerb collisions, kerb security, a lighter LOW; ON since ci/exits2; ?airport=0 turns it off)
  js/features/arcade/                       🕹️ Dovid & Bubbe's (roadmap 70): a walk-in arcade on Avenue M, Midwood — the Fun Card (a sink), skill games ON their cabinets, paper tickets, the Ticket Muncher, the prize wall
  js/features/casino/                       🎰 Resorts Whirled by JFK (roadmap 48): a walk-in casino on the airport's lot — slots with real bets (a real house edge, no daily cap), behind the 18+ switch ctx.adult (core/ctx.js; off in the iPhone app)
  js/features/lottery/                      🎟️ the Tri-State Mazel Lottery: lotto machines by the makolets + Gas & Gossip — scratch-offs you really scratch, the nightly Kvetch 5 (📱 watch it), big wins at City Hall; behind ctx.adult
  js/features/cityhall/                     🏛️ city hall in each town (take-a-number, Permits · Taxes · Complaints, the mayor's office), the mayors + their ribbon cuttings
  js/spatial.js                             positional 3D audio (A.spatial): pooled panner voices, listener on the camera
  js/features/feel/                         sound kinds + passing whooshes + muffled music on foot; damage on Lulu's car
  js/features/life/                         🍃 ambient life: footsteps by surface, puddles after rain, wind (leaves, flyers, leaf piles), the neighbourhood's sounds; pigeons, chimney smoke + steam, car-alarm lights, friends' footsteps
  js/world.js  car.js  traffic.js           road + scenery chunks, Lulu's car, traffic
  js/input.js  audio.js  hud.js  models.js  controller/keyboard/touch, sound, HUD + menus, model loading
  js/features/<id>/index.js                 ← ONE DIRECTORY PER FEATURE (imported by features/index.js)
  blender/lib.py  lib_people.py             Blender helpers (meshes, materials, baking) + character builder
  blender/assets_<id>.py                    ← one Blender asset module per feature
  blender/make_assets.py                    runner → assets/<name>.glb + blender/blend/<id>.blend
  assets/*.glb                              exported models
scripts/smoke3d.js + scripts/tests3d/<id>.js  headless tests (one file per feature)
```

## Ground rules for feature work

* **Own your files**: `3d/js/features/<id>/**`, `3d/blender/assets_<id>.py`,
  `3d/assets/<your files>.glb`, `3d/blender/blend/<id>.blend`, `scripts/tests3d/<id>.js`.
  `features/index.js` already imports `./<id>/index.js` for every planned feature.
* **Don't edit core files** (`js/*.js`, `js/core/*`, `style3d.css`, `index.html`) unless
  there's truly no hook for what you need. If you must, keep it tiny and additive (a new
  optional parameter, a new hook call), never change existing behaviour, and list it in
  your final report. Prefer asking ctx for things over reaching into internals.
* Put your CSS in your feature via `css(id, text)` from ctx.js; your DOM in your own elements.
* **Every screen must work with a controller** (D-pad + ✕/A + ○/B — the PS5 DualSense is a
  first-class target), keyboard and touch. Use `<button>` (or `.nav`) elements inside
  `showScreen` cards — spatial navigation is automatic. Show prompts with `glyph(action)`.
* Everything in-world is 3D (three.js / Blender models), not 2D sprites. DOM is for HUD,
  menus and dialogue only.
* Port the 2D game's humour, names and story faithfully (it's in `src/*.js` — read the
  relevant fragment). Jewish-family warmth, gentle slapstick, nothing mean. Reuse its text.
* Keep it fast: instancing for repeated scenery, dispose what you create, lazy-load models
  your feature only needs in its own scenes (`ensureModels`), target 60 fps on a phone.
* Errors must never break the frame: listeners/hooks/actors are already wrapped, but guard
  your own async code.

## ctx — the shared context (`js/core/ctx.js`)

```js
import { ctx, on, emit, hook, registerState, setState, addMenuItem, addActor, removeActor, css, MPH, pick, rand, wrapAngle, fmtTime } from "../../core/ctx.js";
ctx.renderer ctx.scene ctx.camera ctx.lights{hemi,sun,sunOffset}   // the driving scene
ctx.world ctx.car ctx.traffic ctx.cam                                // created at boot (use them in on("boot") or later)
ctx.G            // per-run state: mode, hearts, maxHearts, coins, score, closeCalls, combo, boost, boosting,
                 // invT (invincible seconds), runTime, startS, distance, tickets, crashes… add your own fields in hooks.runStart
ctx.state ctx.stateT ctx.stateData ctx.paused ctx.dialogOpen ctx.time ctx.frames ctx.TEST ctx.tv ctx.platform
ctx.view         // null → render the driving scene; {scene,camera} → render your set instead
ctx.trip         // { label(), progress(), prio?, blade()? } for the road sign at the top (journey owns it; ci/exitsign)
```

### Events (`on(name, fn)` / `emit(name, payload)`)
| event | payload | when |
|---|---|---|
| `boot` | ctx | world/car/traffic exist — do world setup (signs, reserve, biomes) here |
| `state` | {from,to,data} | after every state change |
| `run:start` / `run:end` | {mode,opts} / {reason,score,coins,distance,G} | run lifecycle |
| `coin` | {n, why} | coins earned (also added to the wallet) |
| `closeCall` | {oncoming, combo} | near miss |
| `crash` | {impact, kind, car?, collider?, actor?} | any bump (impact in m/s) |
| `damage` | {power, why, source} | a heart was lost |
| `wreck` | {why, source} | out of hearts (before the wrecked state) |
| `knockout` | {n, banked, fee, where: car \| foot \| scene, why, source} | out of hearts was a KNOCK-OUT: the cost was just applied (see Run API) |
| `score:bank` | {reason, score, best, G} | a knock-out banked the score so far (best + lifetime); the score starts over |
| `heart` | {n} | healed |
| `speedTrap` | {mph, ticketed, trap, handled} | passed a parked cop — set `handled = true` to take over |
| `honk` / `boost` | {} | player honked / started nitro |
| `stat` | {id, n} | generic lifetime counter (meta/scrapbook listens) — emit your own! |
| `chunk:build` / `chunk:dispose` | {chunk, world, rnd, s0, s1, biome} | a 200 m road chunk was built / recycled |
| `title` `pause` `quit` `pad` `device` `skin` `wallet` `shared:changed` | | UI-level |

### Hooks (`hook(name, fn, priority)` — higher priority runs first)
| hook | signature | use |
|---|---|---|
| `controls` | (ctl, dt) | mutate `{steer, throttle, brake, handbrake}` before physics (Ima's call flips steering) |
| `update` | (dt, P, controlsOn) | every frame of the driving sim (playing/intro/wrecked/arriving) |
| `damage` | (info) → `false` vetoes | shields, invincibility items |
| `wreck` | (info) → `true` claims | out of hearts, after a ~1 s spin-out: an arrest (law), now and then the crash comedy (cameos)… (first claimer wins; return true only when you take over). Unclaimed = core's knock-out: back on her feet beside her car |
| `runStart` | (G, opts) | add run fields, set `G.goText`, pick biomes |
| `hud` | (dt) | every frame while the driving HUD shows |
| `titleCamera` | (dt, camera) → true | own the title-screen camera |
| `prerender` | (dt, camera) | right before the driving scene is drawn, every frame in every state (app.js `present`): pack what's in view (atmos' street lamps) |

### States
```js
registerState("myScene", {
  hud: false,        // driving HUD (hearts/coins/speedo/trip)
  touch: false,      // driving touch controls (stick + pedals)
  pausable: true,    // Start/Esc/❚❚ opens the pause overlay (ctx.paused; your update() stops)
  driving: false,    // true = this is a driving state (camera cycles with △/Y, Restart in pause)
  world: true,       // keep streaming/animating the road world (ignored while ctx.view is set)
  enter(data, prev) {}, exit(next) {},
  update(dt, P) {},  // P = edge-triggered input this frame (see Input)
  camera(dt) { return true; },   // own the driving-scene camera (cutscenes); omit for default
  skip: true,        // a CUTSCENE: show the ⏭ Skip pill (or a () => bool, e.g. only some phases)
  onSkip() {},       // optional: called when the player skips (for anything waiting on real time)
});
setState("myScene", { any: "data" });
```
**⏭ Skip** (`core/skip.js`): in a `skip` state the player can hold ○/B (Backspace), click the
pill, or pick "Skip this scene" in the pause menu. Skipping FAST-FORWARDS your scene behind a veil
(many game-time steps per frame, dialogue lines advance themselves) so every side effect still
happens in order; it stops at a `choose()`, a `showScreen` card, a state change, or when `skip()`
turns false. So: time your beats in GAME time (`ctx.time`/`dt`, a Flow's `sleep`), not
`setTimeout`. A cutscene inside another state: `ctx.cutscene.begin(id, {onSkip})` … `end(id)`.
`ctx.skipping` is true meanwhile (keep sound effects quiet).
Built-in: `title`, `intro` (3-2-1), `playing`, `wrecked` (the ~1 s spin-out before a knock-out), `gameover` (a card — no longer
reached by running out of hearts, or by parking: the 🅿️ challenge ends with the attendant's board on the lot), parking's `parking` (a driving state: the challenge on a rest area's lot), world's `worldPullOut` (pulling out of the
home driveway — a driving state with its own camera until she's on the street), `worldHomeBeat` (the day's ending at home → back on her feet at home, `ctx.onegame.home`), plus journey's
`arriving` / `arrivedScreen`. To drive the car from your state call
`updateDriving(dt, P, controlsOn, ctlOverride)` from `core/driving.js`.

### Menus
`addMenuItem("title" | "pause" | "settings" | "titleInfo" | <your own>, { id, order, label, visible, action, group, sub, short })`.
**ONE GAME, NOT A MENU OF MODES** (roadmap 10, the owner 2026-11-20: "too many modes is too confusing… the main thing
should be the open world"). **Don't add a play mode to the title** — add a place / a ✋ spot / a 📱 app in the world
(`features/onegame` shows how), and end it back in the world (`ctx.onegame.home()`), not on the title.
**The home screen is grouped** (keep it uncluttered — don't add info lines or buttons to the home card):
- The hero is core's **▶ PLAY** (`id: "play"`, order 5): `startRun({ mode: "cruise" })` — the open world, starting at
  home on foot; never locked (the old "Cruise unlocks at Bubbe's" gate is gone). Its subtitle: the first non-empty
  `addPlaySub(fn, priority)` line (`core/screens.js`; shabbos: "🕯️ Erev Shabbos!" on a Friday afternoon) or a default.
- Under it, at most `PLAY_TILES` (2) small tiles from the other `"play"` items: `TILE_FIRST` ids first
  (`friends` / `party` — 👯 Friends, owned by `ci/everyone` — then `dina`), then by order. **There is no "More to play"
  overflow**: any further `"play"` item is listed under ⚙️ More (`T.overflow`).
- other title `group`s: `"garage"`, `"book"` (scrapbook) or `"more"` (each a soft tile that opens a tabbed sub-menu;
  L1/R1 switch tabs, ○ backs out). Without `group`, the order decides: < 70 play · 70–79 garage · ≥ 80 more.
  `sub` = a subtitle line (string or fn); `short` = the name in its group tile's summary.
- Title order guide: 5 ▶ PLAY · 12 🗺️ story map (book) · 30 shop · 32 car · 35 Dina · 50 scrapbook ·
  55 quests · 57 💼 side jobs (book) · 60 🎉 party / 👯 Friends (Shared Road lives inside its hub) · 65 📸 photo · 72 distracted · 80 settings · 86 controls · 99 2D.
  (Gone from the title, entered in the world instead — `features/onegame`: 📖 Story Trip → the 🧳 suitcase / 📱 🗺️ Map
  app (tap a stop); 🛣️ Cruise → ▶ PLAY; 🅿️ Parking Challenge → pull into the START box at a rest area's course (the booth's ✋ unlocks it, the 📱 💼 Jobs card marks it); the 🕯️ Friday chip → Ima at the door.)
- `titleInfo` items: `bar: true` (a chip in the home top bar — bar orders: 5 holiday · 6 streak), `for: "<item id>"` (appended to that item's
  subtitle) or `group: "<group>"` (a line atop that sub-menu); otherwise a small note at the foot of the home card.
- pause `group`: `"main"` (full width), `"tools"` (2-column grid) or `"exit"` (quiet bottom row); default by
  order < 10 main · 10–69 tools · 70–89 main · ≥ 90 exit.
- The layout picks the colours: `cls` is ignored on the title and pause menus (it still works on your own
  `showScreen` buttons). A `settings` event {id} fires after any settings change.
- Tests: `__lulu3d.openMenuItem(menu, id)`, `revealMenuItem("title", re)`, `titleLabels()`, `openView(view)`;
  the harness's `t.click(re)` reveals items tucked in groups, `t.titleItems()` lists every title label.

### Actors (things on the road)
```js
addActor({ update(dt) { …; return stillAlive; }, collide(car) { return hit ? { impact, why, source, harmless } : null; }, dispose() {}, foot: false });
```
Core calls `update` every driving frame (and on foot if `foot: true`) and turns
`impact > 6.5` into lost hearts. Actors are cleared at every run start.

## Run API (`js/core/driving.js`)
`startRun({mode, s})`, `resetRun(opts)`, `endRun(reason)`, `damage(power, why, source)`,
`wreck(why, source)`, `heal(n)`, `addCoins(n, why)` (HUD + shared wallet),
`addScore(n, why)`, `updateDriving(...)`, `updateActors(dt, onFoot)`, `roadPos()`,
`autoDrive(dt, d, speed)` (returns a ctl that steers along lane d), `statsHtml(extra)`, `MAX_HEARTS`.
A `runStart` hook may set `G.introStart = opts => bool` (world: the run starts ON FOOT at home — it sets the state
itself; `false` = it couldn't, count down) or `G.introState = "<state>"` to replace the 3-2-1 countdown;
`startRun({ quick: true })` asks for the plain countdown. `startRun` ends a run that's still going first
(`endRun("restart")`), and going to the title ends it too (`endRun("quit")`) — with no game-over card those are where
`run:end` fires for an endless Cruise.
**No game over — the knock-out** (`KO`, `knockout(info, {fee, hearts, where})`, `bankScore(reason)`,
`recoverFromWreck(info)`): out of hearts in the car = `wreck` → ~1 s spin-out (`KO.spin`) → `hooks.wreck` claimers →
otherwise `recoverFromWreck`: the cost, then `ctx.foot.start("knockout")` (she climbs out beside her patched-up,
drivable car; ✋ back in) — or, with no foot feature, back in her lane rolling. Out of hearts ON FOOT = foot's
knock-out (she sits up seeing stars and walks on; ~1 in 5 the ER instead). **What it costs (the rule):** the score
so far is banked (best + lifetime + the scoreboard, `score:bank`) and starts over (combo too); hearts go back to full;
a tow &amp; patch-up fee of `KO.feeBase` (10) + `KO.feeStep` (5) per earlier knock-out this run, capped at `KO.feeMax`
(30) and never more than she has (the ER's bill replaces it; Hillel's insurance claim waives it). Nothing about it
pays coins, and nothing resets a run's caps (G is NOT reset — couch coins, robbery caps, the one-a-run insurance
payout stay spent). A cop's wreck is still law's arrest; warrants / fines / bail are untouched.
**Paved ground off the highway** — `paved` (an array) / `pavedAt(s, d)` (the registry lives in `world.js`; `driving.js`
re-exports it): features push predicates `(s, d) → 0 | 1 | 2 | 3` in highway road coords (ignored in a district).
2 = asphalt: the car drives it like road (no grass drag, no shoulder rumble — a rest area's lot); 3 = a LANE off the highway
(an exit's decel / accel lane, a ramp, a painted gore, a cross road, a lot's drive aisle): asphalt too, and **nothing may stand
on it**; 1 = walkable grounds (a lawn: grass for the car, but foot's bounds skip the tall grass / mud / fence there, zone
`"grounds"`). **The rule for anything placed beside the road: check `offLanes(s, d, halfD, halfS)` (world.js) first** —
`Chunk.addSign` does it for every sign (one that would stand on a lane slides out past the asphalt; `sign.builtD` = where it
went), roadevents' zones slide past interchanges and rest areas, and `exits.js` / `midwood.js`… scan their layouts in tests.

## Saves (`js/core/save.js`)
* `store("myFeature", defaults)` → your persistent object (3D save). Call `saveSoon()` after changing it.
* `save3d.settings` — quality, vibration, invertLook, steerSens, calm, tv, hud.
* **`shared`** = the 2D game's save (`localStorage.luluSaveV2`). Shared across versions — use it
  for anything the 2D game also has: `totalCoins` (use `wallet`), `ownedSkins`, `selectedSkin`,
  `missiles`, `pepperSpray`, `shields`, `distractedUnlocked`, `horn`, `ownedHorns`, `decor`, `ownedDecor`,
  `luluHair`, `luluHairStyle`, `avigailRel` (0–100), `postcards`, `storyStop`, `storyCycle`,
  `storyStars`, `parkingBestLevel`, `parkingTotalStars`, `convictions`, `offenses`, `erVisits`,
  `stats`, `badges`, `quests`, `stickerBook`, `dinaBest`, `cookieBest`, `streak`, `dayNum`…
  (see `defaultSave()` in `src/01-engine-core.js`). Read with `shared.get()` (fresh copy, don't
  cache), write with `shared.update(s => { s.missiles++; })` (read-modify-write, safe with an open 2D tab).
  `shared.stat(id, n)` / `shared.best(id, v)` feed the 2D scrapbook's `save.stats`.
* `wallet.coins`, `wallet.add(n)`, `wallet.spend(n) → bool`.
* **`ctx.player`** (`js/core/player.js`) — ONE player identity for every online feature (👯 friends, 🏘️ the property
  registry): `id()` a random public id (16 base32 chars, made on first use, nothing personal) · `secret()` a separate
  192-bit secret that leaves the device ONLY to prove "I am id X" to a server keeping its hash (never in a party / Shared
  Road / friends message) · `label()` "Kugel Kid #37" (the shared save's `mpName` + `#` + a number from the id;
  `setLabel(l)` caches one a server handed out) · `backup.code()` / `restore(code)` = the scrapbook's 💾 save code (a
  restore replaces the id + secret too: a new phone is the same player) · `backup.add(section, get, set)` a feature's own
  little section (snapshotted by `saveToCode`, handed back on the first boot after a restore). Stored as
  `save3d.player = { id, secret, made, label?, sx? }`.

## Models & Blender
* JS: `registerModels({ key: "file_name" }, { preload })` at import; `await ensureModels([...])`
  before use; `models[key]`; `cloneWithColors(models.key, { MatName: "#hex" })`;
  `instanced(template, n, tintMatNames)`; `findNodes(root, "NamePrefix")`.
  Preload only what driving needs (set pieces built in `chunk:build`); lazy-load scene models.
* Blender: create `3d/blender/assets_<id>.py`:
  ```python
  from lib import *
  from lib_people import build_person
  def setup(): pass                       # optional; runs after lib.reset()
  def build_heshy_pool(): coll = scene_coll("HeshyPool"); root = root_empty(coll, "HeshyPool"); …; bake(parts, "HeshyPool_body", coll, parent=root); return coll
  ASSETS = [("heshy_pool", build_heshy_pool), ("heshy", lambda: build_person("Heshy", dict(hair="short", extras=["kippah"], …)))]
  ```
  Build: `<bpy-python> 3d/blender/make_assets.py --only <id>` (bpy venv:
  `/tmp/claude-0/-home-user-lulu-game/42007f9f-6ed4-510c-86fb-af583029b013/scratchpad/bpyenv/bin/python`).
  Only rebuild YOUR module. Helpers: `Part(coll, name, bm, material, loc, rot, smooth)` with
  `.bevel(w, segs)` / `.cut(cutterPart)`, `bm_box/bm_cyl/bm_sphere/bm_ico/bm_torus/bm_prism/bm_text`,
  `limb(a, b, r)`, `bake(parts, name, coll, parent)` (joins → 1 object, N materials = N draw calls),
  `bake_at(..., pivot)` (origin at a joint), `anchor(coll, root, name, loc)`, `mat(name, "#hex", rough, metal, emit)`,
  `shared()` (Tire, Chrome, Glass, Headlight…), `wheel/four_wheels`, `house_parts` (in assets_core).
* Conventions: metres; FRONT = Blender −Y (= +Z in three.js); y-up export; materials are
  matched by NAME at runtime (Paint/Body/Walls/Roof are recolourable; Glass* transparent;
  Water* translucent; Headlight/Taillight/LightRed/LightBlue/Neon* emissive & animatable).
* People: `build_person(name, spec)` → Body + Arm_L/Arm_R (shoulder pivot) + Leg_L/Leg_R (hip pivot).
  Animate with `spawnPerson(key, {colors, scale})` → `person.update(dt, {walk, wave, talk, cheer, sit, point, dance})`, `person.face(x, z, dt)`.
  Core already has `luluPerson`, `dinaPerson` (preloaded) and, lazily (`ensureModels`), the recurring cast
  `avigailPerson`, `heshyPerson`, `imaPerson`, `copPerson`, `hillelPerson` plus townsfolk `npcWoman`, `npcMan`,
  `npcKid` (recolour `Top`/`Bottom`/`Hair` for crowds). **Use these for the recurring characters** so Avigail,
  Heshy, Ima, cops and Hillel look the same in every feature. Prefix your own model keys/files with your
  feature id (`law_judge`, `garage_unicorn`) so they never collide.

## World (`js/world.js`)
* Road coordinates: `s` = metres along the road, `d` = metres to the RIGHT of the centre line.
  Our lanes `d = +1.75, +5.25`; oncoming `−1.75, −5.25`; asphalt `|d| ≤ 7`; shoulder to 8.8.
  `road.point(s, d) → {x, z, h}`; `road.at(s)`; `road.nearest(x, z, hintS) → {s, d, h}`.
  Heading h: forward = (sin h, cos h); right = (−cos h, sin h). `facingRoad(h, side)` = rotation.y
  for a model whose front faces the road from side ±1.
* `on("chunk:build", ({chunk, world, rnd, s0, s1, biome}) => …)` — add set pieces inside [s0, s1):
  `chunk.add(obj)`, `chunk.addMesh(geo, mat)`, `chunk.own(disposable)`, `chunk.addCollider({x, z, r, kind, onHit?(impact) → false to ignore})`,
  `chunk.onAnimate(t => …)`, `chunk.sign(world, def)`, `chunk.coins` (push `{x, z, s, d, taken, value}` before end of build).
  Chunks are recycled ~160 m behind the car; the same chunk is rebuilt identically (seeded `rnd`).
* `world.reserve(s0, s1, side, dMin, dMax)` keeps random trees/houses/poles out of a stretch.
* **Districts** (features/town): `world.setDistrict({ road, chunks, ground })` takes the player off the
  highway into a separate street network in the same scene. While one is set, `world.road` IS the
  district's road (same `at / point / nearest` API, `s`/`d` along whichever street she's on),
  `activeChunks()` yields the district's chunk-likes (`{s0, s1, colliders, coins, hearts, traps}`),
  the highway's chunks stay built but hidden and stop streaming, and `traffic.road` follows
  `world.road`. `world.highway` is always the highway's Road; `setDistrict(null)` puts everything back.
  So code that asks `ctx.world.road` keeps working in a town; code that needs highway-only
  behaviour checks `ctx.town && ctx.town.active`. `keepHighway: true` (a town ATTACHED to the highway, see Towns): the
  highway's chunks stay drawn (culled to the fog like on the road — `world.cullChunks` — and hidden behind the town's
  blocks: `district.see(chunk)`), and with `highwayS` the highway keeps streaming round that s, every chunk in slices (a
  warp into an attached town lands with nothing built there; `chunk:build` listeners that skip districts must let a
  `keepHighway` one through — exitbuild / exits do).
* `world.addSign({s, d, lines:[...], bg, fg, w, h})` before that chunk is built (in `boot` or ≥700 m ahead).
* `world.biomeAt = s => ({ ...world.defaultBiome(), trees: {...}, density, houses, houseModel, walls, roofs, poles, coins, ground: "#hex" })`.
* `registerScenery("palm", { model, collide, scale: [a, b], tint: [matNames], colors: {Mat: "#hex"} })` then use it in a biome's trees mix.
* `world.setSky({top, mid, bottom, fog, fogNear, fogFar})`; `ctx.lights.hemi/sun` for day/night.
* `world.config.speedTraps` (bool) — the built-in parked-cop speed traps.
* Exports for set pieces: `ribbon(road, s0, s1, d0, d1, y, vScale)`, `signTexture(lines, bg, fg, w, h)`,
  `worldMaterials()` (road, shoulder, drive, pole, metal, coin…), `canvasTex`, `mulberry32`, `HALF_ROAD`, `SHOULDER`, `LANE`, `CHUNK`.
* **A chunk is cheap by construction:** its trees, bushes, houses and power poles are baked by `js/merge.js`
  (`ChunkMerger`) into a few vertex-coloured meshes — one per look (roughness / metalness), split into
  shadow-casting (|d| ≤ 40 m) and not, leaves on their own look (they sway: `core/gfx.js`). Parts with a texture,
  transparency, a glow or an animatable name (Neon, LightRed…) stay instanced, so a feature's scenery keeps its look;
  `Window` parts merge into a look that SHARES the template window's emissive (atmos lights it). Shoulders and
  driveways are one mesh each, a sign is two (metal + face, one cached material per sign texture), a heart one.
  A chunk wholly beyond the fog (× `world.drawScale`, the tier's draw distance) isn't drawn (`noCull` if it holds a
  `fog: false` material).

* **🌉 Places on the highway** (`features/landmarks/`, ci/polish-road 2026-12-23): `data.js › MARKS` = [id, lap metres, the
  roadside it reserves]. `index.js` streams them (one build a look, ≤ 700 m ahead; LOW ≤ 525 m), `build.js` makes each from the
  road's own curve with `highwaylook/props.js › Builder` (+ `tri`, `face`, `grid`) into one vertex-coloured mesh. To add one: a
  row in MARKS on a free stretch, a function in build.js, its circles in `solidOf`, a line in `LINES`. The river needs no height
  in the road: `GU.uHwCut` (x, z, heading, half width) discards the ground plane there, the banks + water are meshes below it —
  one cut at a time. The tunnel: `ctx.landmarks.depth(s, d)` 0..1 → `ctx.atmos.indoorDim` (sun + sky light down, headlights on),
  `ctx.atmos.roof`, `A.setEcho`. `ctx.landmarks.walled(s)` = between walls: put no roadside there. Test `landmarks`.
  `quiet.js` = three places for the lap's emptiest stretches (driven day + night, a picture every 200 m): the balloon field (9 980), the
  drive-in whose film runs on the world's clock (12 900, `frameOf(g, t)` draws it), the lighthouse whose beam turns at night (15 080).
* **🎥 Big things no lens may sit in** (`core/bigthings.js`, ci/polish-road 2026-12-23; test `lensbig`): the cameras know walls
  (foot's `cam.carClip` / `clipCam`) and traffic (`ctx.traffic.cars`); anything else that big — the freight train at the crossing,
  the tunnel's walls — says where it stands with `bigThing(() => boxes)` (or its own line test) and the chase cams, the look-behind
  button, scene shots (`cam.cinematic`), a friend's cam and the foot cam all stay on her side of it. Building something taller than a car
  that stands or drives where she drives, and that isn't a traffic car? Register it. `ctx.cam.rig` = who holds the lens now.
* **🚗 How it drives** (ci/polish-road 2026-12-23; test `roadfeel`): `car.step(ctl, env)` — `ctl.fine` (a person steers:
  `steerCurve`, full stick = the tires' limit at any speed; bots / scenes leave it off and keep the raw wheel angle) · `env.wet`
  (`WET`: longer braking, softer bends) · the body on springs (`SPRING`, `car.jolt(ix, iz)` for a knock; the wheels stay on the
  road) · a hit = the hazards blink, the car is never hidden. `A.setEngineVoice(A.voiceFor(stats, mass, borrowed))` when the car
  under her changes. Traffic: `traffic.js › DRIVER` + `dress(car)` — `car.brk` 0..1, `car.sig` −1 / 1 / 2 (left / right / both)
  worked out from what the car DOES, whoever drives it; drawn by `atmos/lights.js › trafficLamps` in the one flare mesh.
* **🛣️ The highway's look** (`features/highwaylook/`, ci/highwaylook 2026-12-05): the lap road as a designed world, cheap by
  construction. (1) GROUND (`ground.js`): chained into the world ground's shader (after world.js' patches, journey's sand blend +
  atmos' weather, at `color_fragment`): a mown verge in stripes along the shoulder, then a patchwork of fields (hashed cells of a
  turned, warped grid: pasture, crop rows, wheat, ploughed, lush, a wildflower meadow; grassy margins) and a darker band under the
  roadside's tree lines — read from ONE 512 px mask (2 m a pixel) drawn on a canvas round the camera and redrawn every ~150 m:
  R = a coarse distance to the centre line (13 added strokes), G = no fields (near the road + every `world.reserved` place),
  B = shade. Rows / dots / stripes fade where smaller than a pixel (`fwidth`): no shimmer. Fields only in the lap's green regions
  (journey palette keys fall / pool), faded by the sand blend; off inside a town. (2) ROAD (`road.js`): the shared asphalt material's
  shader adds older / newer sections, tyre tracks, a repaired patch now and then, tar snakes, tired paint (from its uv: d across, s
  along); each highway chunk's shoulder mesh gets `hwShoulder` (a clone following the shared colour — wet / snow) with an `hwUv`
  (u = 0 at the asphalt on both sides): a lighter paved shoulder, a rumble strip, a gravel fringe. (3) ROADSIDE (`props.js`, a
  `chunk:build` listener): tree clumps, hedgerows, farm fences, far tree lines (the middle distance, 115–230 m out), a barn + silo
  / water tower, billboards with DRAWN parody ads (one canvas atlas, `data.js` › `ADS`), reflector posts every 50 m, quarter-mile
  markers, a guardrail on a tight bend's outside — vertex-coloured, flat-shaded, ALL merged into ONE mesh per chunk (+1 draw a
  chunk on MEDIUM / HIGH, ≤ ~5 on screen; LOW none). Seeded by the lap metre with its OWN stream (never the chunk's `rnd`); nothing
  on a lane / paved apron (`pavedAt`), a reserved place (`world.isReserved`: exits, rest areas, JFK, dealers, the towns'
  interchanges, her house), near a chunk's houses / signs / poles, nor far out on the right of a town's exit (`ctx.town.exits`).
  Solid pieces get `tree` colliders. Away from the green regions (coast, dusk, desert, strip) only the road furniture + billboards.
  Every number in `features/highwaylook/data.js`. `?highwaylook=0` = off. Test `highwaylook` (HWL_SHOTS=before|after,
  HWL_TIER, HWL_UPRIGHT: pictures `3d/docs/qa/highwaylook-*`).

## What a player downloads: the pack (`scripts/pack.js` → `3d/play/`, `ci/polish-engine`)

~1,420 script files (22 MB, 8.2 MB on the wire) were 71 % of everything a new player waited for. `scripts/pack.js` cuts the SAME modules, in
the order the browser would run them, into ~100 chunks without comments and spaces (5.1 MB on the wire; names stay readable). Facts to know:
* **Tests and `?src=1` load `3d/js` file by file**; players load the pack (`index.html` decides, `window.__lulu3dPack`). `?test&pack=1` = the
  pack in a test page (don't `import("./js/…")` there: that would be a second copy of the module). Test `pack` plays what's live.
* **Order is a promise:** the build stops if a file would run at another moment than in `3d/js`, or a chunk needs a later one.
* **A change = one or two new chunks.** A cut stands after a file whose name's hash says so; the chunk's file name holds its content's hash; the
  import map in `index.html` names today's. The worker (`sw.js`) keeps a chunk for good: a returning player downloads only what changed.
* `import.meta.url` keeps pointing at the source file's place. A dynamic `import("./x.js")` works as before (its own chunk, asked for at the start).
* The app has the same page and the same chunks (`copy-web.js` stages today's only).

**The first start on a slow line** (`js/models.js` › THE FIRST START, `features/onegame/playgate.js`, `index.html` › `earlyPlay`; test `firststart`).
The line carries one thing at a time: the scripts → what the title's picture shows (≤ 20 models) → her street → the rest.
* **▶ PLAY is on the loading screen from the first second** (plain HTML: tap, Enter, ✕). A press there is kept (`window.__lulu3dEarly`, over a
  reload too) and pressed again on the title, so it goes through the same gates. A new player's name card comes first (`ctx.nameAsk()`). Not on a `?party=` link.
* **▶ PLAY waits for the WHOLE street**: the town's models, what features said with `needAtHome([keys])` (the crowd, Ima, her parked car, the
  coach stop) and the street standing (built a slice a frame while she waits, not in one freeze at the start). Does your feature put a model
  of its own on her street at the start? `needAtHome([key])`, or on a slow line it pops in a minute later.
* A preloaded model the title doesn't show: `registerModels({…}, { preload: true, later: true })` (or a function: is that so on this graphics level?).
* What features ask for meanwhile (`ensureModels` at boot) waits until the street is in, or until she leaves the title or opens anything on it but ▶ PLAY.
* A file lost on the way is asked for twice more before anybody hears of it; the title's own: again and again ("The connection dropped. Trying again…").
* In `?test` all of this is off (everything at once, as ever); `&firststart=1` switches it on.
* **What every place costs:** `node scripts/perfplaces.js` (draws, triangles, memory, worst frame, what stays behind; the table of
  2026-12-23 is in `3d/docs/next/polish-engine.md`; `--compare before.json after.json` for your own place).

## Graphics & performance (`js/core/quality.js`, `gfx.js`, `post.js`, `js/lod.js`)

**A painted sheet nobody draws on again is packed: `packSheet(material, ctx.renderer)`** (`js/core/packtex.js`, `ci/smooth`): a worker turns the canvas into ASTC / BPTC, a quarter of the memory, letters as sharp; the canvas shows until then and stays on a device without the formats. Every canvas texture of 1024 × 1024 or more goes through it (test `smooth`). Two sheets never change over in one frame. `?packtex=0` = plain.

**A model of many plain-painted parts is one draw: `oneDraw(root)`** (`js/core/onedraw.js`, `ci/smooth`) — **OFF for players** (`SWITCH.on`; `?onedraw=1` on, `ab` = five seconds each way with both fps, for a real phone): one shared table for every model, sent once BEFORE the renderer draws (never a texture sent mid-picture: it stalls a phone's chip); a shader that doesn't link → off for the session, the real parts are drawn. the real parts stay in the scene and are read every frame (place, colour, roughness, metalness, glow, visible), so go on moving / painting / hiding them; they are only left out of the camera's pass. A part with a picture, glass, or a shader of its own is drawn by itself. Traffic, `spawnPerson` and her car have it; give it to a new hand-built prop of more than a few parts. For instanced props nobody recolours: `instanced(tpl, n, [], null, { one: true })`. `?onedraw=0` = part by part. Look at who draws: `node scripts/smooth/draws.js midwood low`.
* **Tiers** — ⚙️ Settings → 🖼️ Graphics cycles AUTO / HIGH / MEDIUM / LOW (`save3d.settings.quality`); `ctx.gfx`
  = `{ setting, tier, T, pixelRatio, info() }`. Read `ctx.gfx.tier` (or atmos' `quality()`), never the raw setting.
  LOW: no shadow map (blob contact shadows instead), 65 % draw distance + the fog pulled in to match, LOD from 40 m,
  30 % particles, no headlight spot, no sway / reflections / bloom, pixel ratio 1. MEDIUM: 1024 shadows over ±38 m,
  85 % draw distance, LOD 55 m, sway + reflections, ≤ 1.5 px ratio. HIGH: 2048 shadows, all of it,
  bloom. AUTO guesses from the GPU / device (software GL, old mobile GPUs, consoles / TVs → LOW; phones, tablets,
  integrated GPUs → MEDIUM; else HIGH — `?test` runs keep the desktop guess), then holds 60 fps: the pixel ratio
  slides between the tier's floor and cap, and when the floor isn't enough it steps a tier down for the session
  (a 30 fps-capped display isn't mistaken for a slow GPU). The `gfx` event fires after a change.
* **Far LODs** (`lod.js`): `farLod(obj)` → past `LOD.dist` the model shows ONE merged vertex-coloured mesh
  (traffic cars, the speed-trap cop); Headlight / LightRed / LightBlue / Neon / Glass parts stay real.
  `updateLods(camera)` runs before each render. Parts a feature adds later are never touched.
* **`core/gfx.js`** (before each driving render): contact shadows under Lulu's car + nearby traffic (one instanced
  mesh), the leaves' wind sway (stronger in rain), a PMREM of the current sky on car paint (`Paint` / `Body` /
  `CopPaint`…) and on the wet road (`ctx.atmos.wet`), the exposure lift at night. **`core/post.js`** (HIGH): a soft
  bloom on anything brighter than white (headlights, neon, windows, nitro, the sun) + the tone mapping. Only the scene goes
  through the public `renderer.render`; the bloom passes (and the PMREM rebuild) use `ctx.rawRender` and `renderer.info`
  is put back to the scene's numbers, so draw-call counts in tests / the perf harness are the game's. A `?test` run
  has no bloom unless it opts in with `&enable=bloom` (`gfx`, `perf` do): in software WebGL it nearly doubles the
  frame time. Test: `scripts/tests3d/gfx.js` (the setting by pad / keys / touch, saved + reloaded, each tier, bloom
  fallback, AUTO's step-down).
* **🌙 Night you can play in** (`core/nightlight.js`, ci/nightlight 2026-12-04): night was a black screen with lit shop
  windows (Lulu a silhouette at 0.015 average brightness). Now, on every tier and for every player alike: (1) atmos' NIGHT
  palette (`features/atmos/sky.js`) is a brighter, cooler moonlight — the hemisphere fill + the moon's key; the SKY colours
  are unchanged, dusk + dawn blend through the same keyframes; (2) ONE cool directional light without a shadow, `nightKey`,
  added at boot (a fixed light count: no recompiles when night falls), at intensity 0 by day and `NL.key` at full night,
  aimed from over the camera's shoulder at Lulu / her car — so her back, the street ahead and the cars beside her read;
  (3) Lulu's own materials get a small cool emissive lift at night (`NL.lift`) — her floor; (4) an open shop's windows
  throw a warm patch on the pavement (`features/storefronts` › `GLOW`: one additive instanced decal for the town, 1 draw
  only after dark, none for a shuttered shop); (5) atmos' headlight beams a little stronger (her car 0.36 → 0.44, traffic
  0.3 → 0.36). The lamps' / porches' pools were already there (atmos, the towns, `features/life`). No real per-lamp
  lights anywhere. Avenue M at 10 pm on LOW: Lulu 0.015 → 0.12 (noon 0.19), the street around her 0.11 → 0.18, her car
  on the highway 0.11 → 0.22; the sky top stays 0.005. Tune `NL` in `core/nightlight.js`. Test `nightlight` (pictures
  `3d/docs/qa/nightlight-*`). **Rooms** (round 2): every indoor / night set from `core/sets.js` › `makeSet` has a warm
  `key` light from over the camera's shoulder (aimed each frame by `set.view.frame`, which app.js calls before a set's
  render; `set.keyLevel` 0 = off) + a soft vignette (`#roomVignette`, a CSS layer over the canvas, while such a set
  shows); a room's backdrop past the cut-away wall is a muted warm colour with a brightness floor (was a black void), and a
  low warm ambient `fill` lets dark walls read. Test `roomlight` (pictures `3d/docs/qa/roomlight-*`). **Dusk + dawn**:
  atmos' keyframes have a real golden hour (0.41–0.445, a low deep-amber sun) and a BLUE HOUR after sunset (0.535) and
  before dawn (0.875) — pictures `3d/docs/qa/dusk-avenue-m-*`.
* **The sun's shadow** follows Lulu snapped to whole shadow texels (no shimmering edges).
* **Shadow proxies** (`lod.js` › `shadowProxy(root, { skip, lod })`, MEDIUM / HIGH): a multi-part model's shadow-casting
  parts are baked (positions only, in the root's space) into one mesh that is hidden in the main pass and switched on
  only inside `renderer.shadowMap.render` (`installShadowProxies`, app.js); the baked parts stop casting on their own.
  Same silhouette (a same-frame A/B is pixel-identical), one shadow draw instead of 10–25. Used by every traffic car
  (`Traffic.make`, with its far LOD: far = no shadow, as before), Lulu's car (body + rear wheels — NOT her, her hair,
  the steering wheel, the steered front wheels or anything on an `Anchor_*`), the towns' e-bikes, Lulu's house (not its
  `Deco_*` holiday pieces / anchors) and the title's lapping minivan (the title on MEDIUM: 108 → 69 shadow draws). A part that is
  hidden / removed / switched back to `castShadow` hands the casting straight back to the real parts (never a missing
  shadow) and the proxy re-bakes from what's there ~30 frames later. **Animated figures don't get one** (a baked pose
  would freeze their shadow). Adding parts to a proxied model later is fine (they cast on their own); `shadowProxyInfo()`
  / `shadowProxiesOn(false)` for tests. Note: `renderer.info.render.calls` never includes the shadow pass (three
  resets it after the shadow map) — the perf harness counts real WebGL draws (`gl`, `shadowGl`).
* **The clouds** (`world.clouds`) are 16 baked meshes, one per cloud (5 puffs each; was 80 meshes ≈ 10–22 draws whenever
  the sky shows, now ~3–6; each cloud is frustum-culled on its own — one mesh for the whole ring put all 6.4k cloud
  triangles on every frame); the group still turns / follows the camera and atmos tints their one shared material.
* **Before / after numbers + screenshots** of this work: `3d/docs/gfx-perf.md`.
* **No lag (`ci/perf-nolag`, 2026-12-18 — the same picture for less; nothing here changes a tier, a resolution or what's
  drawn).** *Find it:* `node scripts/perfroute.js` walks one fixed route (title → ▶ PLAY → her house → highway → Midwood →
  Lakewood on foot → bar → arcade → casino → night + rain → JFK terminal; + Jerusalem, Tel Aviv legs; MEDIUM 844×390, every
  feature on, seeded) and times every frame: JS ms, frames > 33 / > 100 ms, KB allocated + GC ms a frame, shader programs
  linked + ms waited on them, texture uploads, saves, innerHTML writes — each LONG frame with the game functions the CPU
  profile saw in it (`PERFROUTE_CPU=4` = Chrome's CPU throttling; `PERFROUTE_DIAG=1` names the object behind every new
  program; `--compare a.json b.json`). *Prove the picture:* `node scripts/perfpicture.js "<query A>" "<query B>"` freezes
  the game at exact frames (ctx.hold) in fixed spots, twice for A (the noise floor) and once for B. *Keep it won:* test
  `nolag` (counts, never timings). What landed:
  * **A room made a little a frame (`features/interiors/slices.js`, ci/polish-home).** Walking in: `freeze()` (core/transition.js) holds the
    street's last picture, easing toward the door; `Room.steps()` (a generator) makes the room under it, ≤ 9 ms a frame: model → her → the def's
    `build` → floor shading → all shaders asked for at once → the camera settled → shaders linked → textures → shapes (one hidden
    pixel is drawn) → its first picture. Until then `room.ready` is false, `ctx.view.hold` is set (nothing is drawn, AUTO graphics doesn't judge) and nobody
    is told `interior:enter`. A heavy room: `build: sliced(function* (rt) { …; yield; … })` (engine.js exports `sliced`; without it the whole build is one
    step). `room.log` = ms a step. The tests' fast clock builds in one go (`?roomslices=1` slices there too, `=0` never). Numbers: `node scripts/perfdoor.js
    [room…]`, `--compare`. Test `roomslices`.
  * **Only the copies in the picture (`core/instcull.js`, ci/polish-home).** three.js draws an InstancedMesh whole or not at all: half of
    Midwood's triangles at rush hour were crowds, meters, pigeons and a protest behind her. Around every draw of the world each registered mesh hands
    over only the copies whose ball is in view, then is put back: nobody else ever sees it changed. It finds ordinary ones by itself;
    one that places its copies in its SHADER (frustumCulled = false + its own shader) calls `cullCopies(im, { pad })`, or stays whole. `?instcull=0`.
    Test `instcull` (pixel for pixel). `node scripts/smooth/who.js [tier] [hour]` = whose triangles a street is, and which aren't in the picture.
  * **Shaders before first sight (`core/warm.js`).** three.js builds a program the first time it DRAWS a material it
    hasn't seen with these lights / fog, and that frame waits on the GPU: the #1 hitch (▶ PLAY → home ~0.7 s, a room
    ~0.5 s, a town ~0.3 s, unthrottled). `Object3D.add` is watched: whatever was added to a game scene (`userData.warm`:
    the world, every `makeSet` scene) is compiled with three's own `renderer.compile()` at the next frame's start, before
    anything is drawn — just the new meshes, against that scene's lights; a root built OFF the scene for a known scene
    (`root.userData.warmIn = scene`: the town engine's sliced builds) while it is still being built; anything else waits
    until it joins a game scene. Same programs, only earlier — added ahead = ready by its first draw; added and drawn in the
    same frame = at least all sent together (the browser compiles them side by side). `?warm=0` = off. Route: waits 5.05 s
    → 3.50 s. What's left is things CREATED at the moment she arrives (a room's set, a town's entry cars / crowds): the
    browser's own shader cache makes a second visit cheaper on a real device. Its own cost (4× CPU): 0.14–0.17 ms a
    frame driving, 0.5–0.65 ms in towns / rooms; an off-scene tree is tracked by its top group only (~340 entries, was
    ~4,400 parts).
  * **A dressed room's sign atlas** (`interiors/dress.js` › `D.paint`): the edge smear drew the 2048² atlas onto ITSELF four
    times a sign (a whole-canvas copy each: ~1 s in the first frame of Ima's house); now on a small copy of that sign + its
    gutter — bit-identical atlas.
  * **The room camera's rays** (`interiors/engine.js` › `rayList` / `rayHits`): nearLens' 63-ray fan and fadeOccluders'
    lines walked the whole room per ray and swept every triangle of the big merged shell (JFK's terminal: ~100 ms every 3rd
    frame). Now what a fan from the lens can reach is gathered once, and a mesh ≥ 1500 triangles is tested as its 2 m chunks
    (`rayChunks`: its own triangles, the mesh's positions — never drawn). Same hits, same distances (`rayDebug`, test).
  * **`ctx.town.homes` / `stores` / `fronts`** map every spot to the world once while the same spots stand in the same
    place (a fresh array each read, records shared): playershops read the stores a few times a frame on foot.
  * **The whole route, CPU 4× (a phone-speed stand-in), main vs the same main with these changes reverted:** frames > 100 ms
    172 → 134, ms over 33 ms 79,974 → 69,591; her house's worst frame 6,941 → 2,469 ms; JFK terminal p90 547 → 154 ms
    (frames > 100 ms 45 → 24); the arcade p90 216 → 96 ms; ▶ PLAY → home frames > 100 ms 18 → 12. The median frame
    driving / walking is unchanged within run-to-run noise (interleaved re-runs: highway 52.3 / 50.8 / 49.8 ms).
  * *Round 2 (the entry frame of a room / a town), measured and stopped:* a room's step through the door is ~0.25–0.4 s of
    shader waits unthrottled, and nearly all of it is what the room's BUILD makes (its set clone's materials after the room
    adjusts them, the dressing atlas, cabinets / tables, Lulu's + the people's figures, their shadow variants) — each room
    has its own light set (0–8 point lamps, added by its code), so nothing is shared between rooms. Tried: a stand-in set
    with the room's remembered light set compiling its model + her figure during the walk-up (`warm()`): the model's
    programs still didn't match the built room's (the room changes its materials as it builds) — 40–100 ms, within noise,
    nothing on a first visit: not landed. Going further = building each room off-screen before the door (`Room.build` and
    ~40 room defs go live as they build: the HUD chip, music, people, world-clock seeds). A town's entry frame: the parked
    cars / near cars / bus stop / protest / crowds / signs each made by their own feature on `town:enter`, 1–9 programs
    each (< 100 ms apiece) — the same per-feature restructure.
  * *Measured, not landed:* three.js draws a transparent DoubleSide material in two passes and flags it `needsUpdate` twice a
    frame (shader parameters rebuilt: ~0.1–0.2 ms + ~40 KB a frame where glass is in view) — inside the vendored library.
    The scene dissolve (`core/transition.js`) re-renders the frame and reads the canvas back (80–290 ms here, software GL —
    a real GPU copies it, unmeasurable here). A room / town's textures upload in its first frame (16 MB atlases).
* **Rooms (`ci/glowup`, 2026-12-21).** At the end of `Room.build`, in this order: `frontWall(rt)` → `oneDraw(rt)` →
  `groundRoom(rt)`. (A room in several parts, the TKA Hotel, swaps `rt.bounds`: the picture is taken again where she is; `userData.moves` on a thing
  that rolls about keeps its shadow out of it. A mode she SITS in says `up: true`: a GET UP button for a finger.) *Shading* (`interiors/ground.js`): every opaque material of the room (not its people, not instanced
  crowds) is patched once — NOT in the door's frame: the shaded shaders are compiled on stand-ins in the background and the
  materials patched when those are ready (`prepare`), at strength 0, then all of it eases in — to read one small R8 picture of what covers the floor: it darkens the
  albedo by `dark · cover(x, z) · a falloff with height`, takes light surfaces down by `white` and deepens the others by `colour`. No
  draw, no transparent layer. The picture is rasterised from the room's own triangles by a generator drained ≤ 2 ms a frame
  from `Room.update`, then eased in over 0.4 s: nothing is added to the door's frame. A room whose floor isn't y = 0 is read
  against `def.ground`; `ground0: false` on a def = none. **A see-through copy of a room's material must be made with
  `groundClone(m)`** (a plain clone drops the patch: the piece would flash bright as it fades). *Shell* (`onedraw.js`): the
  model's `_static` meshes that are opaque, plain, unlit and never fadeable are one mesh with colour + roughness / metalness on
  its vertices; the originals stay in place, hidden, because the camera's rays read them. A room that recolours its shell while
  she's in it must not be in `WALLS`. *Paved ground* (`world.js` › `uPave`; a town's `pave: 0…1`): `ground:` only TINTS the
  grass picture, so a stone town came out as a lawn; `pave` draws slabs in the tint's own colour. Tests `roomground`, `roomperf`.
* **Her weight** (`lulu/person.js` › `carry()`, numbers `CARRY`): two springs on top of the walk cycle — the spine leans into a
  start / a run and tips back on a stop (the head stays level, the feet aren't touched), the `Hem` bone trails and swings. Test `lulucarry`.
* **What stays on the graphics card (`core/kept.js`, ci/leak 2026-12-22).** three.js uploads a geometry / texture the first time it is
  drawn and only `dispose()` ever frees it: taking an object out of the scene frees nothing. So whatever you BUILD for a visit (a
  chunk, a stop, a town's boards) you also let go:
  * in a chunk: `chunk.own(geometry)` for each one you made (the chunk disposes them when it is recycled);
  * a group of your own: `freeTree(group)` when it goes — geometry, instance buffers, materials and their pictures. It leaves alone
    what a cache keeps, and it never throws a compiled shader away (the last material of a program is set aside, empty: disposing it
    would mean compiling again, a hitch, the next time);
  * something the same every time (a kit's materials, a board's one picture): make it ONCE and `keep(x, "shared")`;
  * pictures painted by key (messages, neon): `pictures(name, idle)` — the ones showing + the last few, not every one ever seen;
  * **vertex buffers shared between geometries** (`carshape.js`): dispose() frees every buffer the geometry lists, so take the shared
    ones off it first (`dropCarObject`), or reuse the mesh (`nearcars.js`: each town takes over the last one's).
  A cache names what it keeps — `keep(geo, "people")` — and has a ceiling in `scripts/lib/leakprobe.js` › `CEILING`. The model library
  (`"models"`) stays on the card once seen: ≤ 54 MB if she saw every model in the game, ~3 MB of it out of sight after a 240 s highway drive.
  Tests: `leaks` (a drive of 120 s against 40 s), `leakstown` (town ↔ highway over and over, round Midwood), `leaksrooms` (ten rooms,
  three times round), and `perf`'s drive prints EVERY row: scene · kept (by whom) · held (out of the scene, no cache's name) · lost
  (nobody has it, never disposed: always a bug), each with where it was and who made it.
* **Measure** with `node scripts/perf3d.js` (`scripts/tests3d/perf.js`; `--compare a.json b.json`; `PERF3D_TIER`,
  `PERF3D_DRIVE`, `PERF3D_TOP=1` lists what's on screen by draws): busy Cruise, a storm at night, a rest area,
  Lakewood, on foot, the bar, a 🌍 Free Roam convoy — draw calls, triangles, JS ms (update vs render), DOM
  mutations a frame — and a long drive that fails on geometries / textures / materials that leave the scene undisposed.
  Since `ci/perf`: `gl` / `shadowGl` (every real WebGL draw / the ones in the sun's shadow pass), render median / p90 /
  max, the scenes `highway` (1.5 km on — `cruise` is measured ~100 m from the start, by Lulu's house), `towndrive` /
  `townfoot` (Lakewood's Main St) and `middrive` / `midfoot` (Midwood's Avenue J), `PERF3D_TOP` also lists the shadow
  casters, and `PERF3D_PROFILE=1` adds a CPU profile + an allocation sample per scene (ms a frame by file / function,
  "(garbage collector)", KB allocated a frame).
* **Phone pass (`ci/perf`, 2026-11-21)** — `main` (ab85486) → `ci/perf`, measured back to back on the same machine with
  `node scripts/perf3d.js` (`PERF3D_ADD=all`: every feature on, like the real game; 40 frames a scene; 1280×720, software GL
  in the container). LOW draws no shadow map, so its `calls` are all its draws; MEDIUM's real draws are `gl` (`calls` + the
  sun's shadow pass, which `renderer.info` never counts). Render JS = the median ms three.js spends issuing a frame (× ~3–4
  on a mid-range phone; frame ms in software GL are noisy — compare the draws). LOW is batch 1; MEDIUM is batches 1 + 2.
  † re-measured with the same road events on both sides (a barrier set / a pedestrian / a billboard came and went between
  runs: ±40 draws of content).
  *Flat things a few cm apart* (ci/glowup2): NEVER one long quad under them — a 500–1800 m quad loses so much depth precision at her
  feet that it's drawn OVER what lies 3 cm above it, a frame at a time (grass over the pavement). The world's ground is a grid (small
  pieces near her), a town's street strips are ≤ 36 m each (`town/build.js › strip`). Test `groundclean`. *Lamps:* a town's `lampGap: 25`
  = a street lamp every 25 m, all of them 2 draws; a PLACE's own lamps → `ctx.atmos.addLamps(() => [{ x, y, z, r, k }] | null)`: a flare
  + a pool of light each after dark in the two meshes atmos draws anyway (campus, farm, the Kotel plaza). Return a kept list, null when far.

  | scene | LOW draws | MEDIUM real draws (gl) | MEDIUM shadow-pass draws | MEDIUM render JS (median ms) |
  |---|---|---|---|---|
  | cruise (by Lulu's house) | 211 → 182 (−14 %) | 301 → 260 (−14 %) | 107 → 71 (−34 %) | 3.9 → 3 |
  | highway (open road) | 320 → 316 (−1 %) † | 433 → 406 (−6 %) | 120 → 100 (−17 %) | 5.1 → 4.8 |
  | rain (storm at night) | 315 → 310 (−2 %) | 344 → 313 (−9 %) | 64 → 48 (−25 %) | 4.3 → 4.9 |
  | towndrive (Lakewood) | 201 → 172 (−14 %) | 272 → 198 (−27 %) | 59 → 44 (−25 %) | 4.7 → 4.5 |
  | townfoot (Lakewood) | 225 → 160 (−29 %) | 325 → 209 (−36 %) | 70 → 42 (−40 %) | 5.5 → 4.7 |
  | middrive (Midwood) | 167 → 135 (−19 %) | 235 → 178 (−24 %) | 58 → 43 (−26 %) | 4.5 → 3.7 |
  | midfoot (Midwood) | 205 → 172 (−16 %) | 275 → 229 (−17 %) | 64 → 40 (−37 %) | 5.7 → 4.6 |
  | tee (the interchange) | 262 → 257 (−2 %) † | 328 → 308 (−6 %) | 60 → 45 (−25 %) | 6 → 5.9 |
  | attached (Lakewood from the highway) | 245 → 183 (−25 %) † | 311 → 224 (−28 %) | 71 → 49 (−31 %) | 6.9 → 5.5 |
  | foot (on the highway) | 276 → 262 (−5 %) | 377 → 352 (−7 %) | 87 → 64 (−26 %) | 5.5 → 5.1 |

  **Batch 1**: the shadow proxies (MEDIUM / HIGH), the clouds in 16 meshes (was 80), the towns' e-bikes far-LOD'd (bike +
  rider were ~20 draws each at any distance) and the HUD score's number formatter made once (`toLocaleString` built a new
  one every frame: ~0.3 ms). **Batch 2**: face parts (`Eye` / `EyeShine` / `Cheek` / `Mouth`, `models.js` › `prepare`)
  don't cast — 1–7 cm patches on the head, under a shadow texel (7.4 cm MEDIUM / 4.5 cm HIGH) and inside the head's own
  shadow, but ~4 shadow draws a person: −12…−24 shadow draws on the title / a run's start / on foot; a same-frame A/B is
  identical on the title and ≤ 8/255 elsewhere (24 pixels up to 18/255 on HIGH, not visible zoomed in). The title on
  MEDIUM: 108 → ~56 shadow draws in all. Steady allocation is small everywhere (2–7 KB a frame); the GC pauses measured
  are after a town is built / torn down, not churn. Left: §7 › Performance.
* **Batch 3 (`ci/perf`, 2026-11-21)** — main (326790f) → after, matched scenes:
  * **The people's shadow batch** (`lod.js` › `shadowBatch(root, { skip })`, MEDIUM / HIGH): every spawned person
    (`core/people.js` › `spawnPerson` registers it) and Lulu at the wheel (`car.js`) cast through ONE shadow-only
    `THREE.BatchedMesh` per material side. Each shadow pass copies every part's live `matrixWorld` + visibility in,
    so walk cycles / waves / Lulu's head stay exact, and the batch culls per part against the shadow camera. It is
    drawn with ONE `WEBGL_multi_draw` call — Safari on iOS 15+, desktop Safari 15+, Chrome / Android; not Firefox,
    where three draws the parts one by one (no worse than before). A part that is removed, or whose `castShadow` a
    feature turns back on (together's rooms, feel's damage…), hands that person back to casting on their own;
    people out of the drawn scene ~10 s free their slots and re-join later. Same-frame A/B: identical pixels (one
    pixel at 1/255). Shadow-pass draws, MEDIUM: the title 53 → 15, a run's start 54 → 16, on foot on the highway
    59 → 8 (HIGH: 57 → 19, 55 → 17, 72 → 8). `shadowBatchInfo(renderer)` / `shadowBatchOn(false)` for tests; the
    perf harness counts a multi-draw call as one draw.
  * **Street lamps** (`atmos/lights.js`): every chunk's lamps in ONE pole / bulb / light-cone instanced set (was 2–3
    draws PER CHUNK + one shadow draw per chunk), repacked each frame from the core `prerender` hook — only lamps in
    a chunk that's drawn AND within 60 m (anything that can cast into view) or inside the view, so per-lamp culling,
    finer than the old per-chunk boxes. Highway, LOW: the chunks' lamp meshes 37 → 31 + the 2–3 batched draws.
  * **LOW: tall grass on foot** (`foot/bounds.js`): one clump per 3 m cell beyond ±24 m of her (was two; the same
    deterministic clumps, every other one left out) — grass triangles 16.3k → 9.1k in that view.
  * **`compileAsync` that survives a disposed material** (`models.js` › `safeCompileAsync`, installed on the renderer
    at boot): three's version polls each compiled material's program from a timer and threw "reading 'isReady'" as
    an uncaught page error when a material was disposed meanwhile (`mpworld`, on main too). Same work, same promise.

  | scene (LOW, matched) | draws | triangles |
  |---|---|---|
  | highway | 316 → 279 (−12 %) | 119.3k → 113.3k (−5 %) |
  | attached (Lakewood from the highway) | 177 → 160 (−10 %) | 122.7k → 121.1k |
  | foot (on the highway) | 271 → 242 (−11 %) | 139.6k → 127.5k (−9 %) |
  | tee (the interchange) | 244 → 242 (−1 %) | 154.7k → 156.3k |

  The interchange's remaining weight is the two standing towns (`features/town` — `ci/exits2` is reworking the
  interchange, so not touched here) and each chunk's road + shoulders + signs.

## Traffic (`js/traffic.js`)
`registerKind(name, { len, halfW, circles, r, mass, model, paint | colors })`.
`ctx.traffic.add(kind, s, d, dir(+1 ours / −1 oncoming), speed, { ai(dt, car, traffic), data, onRemove, noNearMiss, immune, keep })`
→ car `{obj, s, d, dTarget, speed, dir, x, z, h, hit, data, free}`. A custom `ai` drives it
(change s/d/speed, or set `car.free = true` and drive x/z/h in world space). Set `car.onCrash = e => false`
to stop a crash with it costing a heart. `traffic.config = { enabled, ours, oncoming, mix, honkMoves }`.
`traffic.remove(car)`, `traffic.clear()`, `traffic.cars`. Car bodies are pooled per kind; `add()` always hands one back
VISIBLE (a feature that hides its far cars — the town's LOD, Free Roam's loops — must never leak an invisible body to the
next owner, e.g. a chase cruiser). `traffic.road` is a getter for `world.road` (a district's streets while one is active).

**Drivers see her (`ci/traffichit`).** `traffic.herAhead(car)` → `{ gap, v }` when Lulu's CAR is in that car's way — in its lane,
on her way into it (her side gets there within `SEES_S`: a merge, a lane change, coming back across the road), or in the lane
it is moving into — else null. An oncoming car only "keeps coming" at a player who is driving AT it; one stopped or crossing
it brakes for. `traffic.safeSpeed(gap, v)` is the fastest it can go and still stop short of her, even if a barricade stops
her dead; `traffic.brakeFor(car, gap, v)` how hard it brakes (14–24 m/s²). **A custom `ai` that isn't chasing her calls these
three** (the ambulance does — `roadevents/drivers.js`), or it will sit on her bumper. The towns' cars that run on a CLOCK
(party / online loops + the avenues' through traffic, `openworld/towntraffic.js`) hold back behind a player on each screen:
`lagClock()` gives such a car its own clock, `data.lag` ms behind the shared one (`data.at` = that clock, so
`townCarsAt(at)` is still its exact pose), and it catches up once the way is free. After `HOLD.patience` (15 s) behind somebody who
just stands there it goes round them when that way is clear (`data.side` m to its left): one idle player never stops a street. **Anything that waits on a clock counts
the REAL time since its last look, never the frame's `dt`** (capped at 1/20 s: on a phone under 20 fps the clock runs on
faster than the hold, and the car creeps into her). Test `trafficyield` steps all of it at 60 / 30 / 20 steps a second and
16–300 ms a frame.

**🛣️ One shared highway (roadmap 47, `ci/sharedhighway`).** Online (multiplayer's `worldSky.on()`: connected, the world
clock measured), on the one world's lap (a Cruise run — friends' own runs too), out on the highway (not in a town), and no
party activity running: the highway's traffic is the party conveyor (`features/party/traffic.js`) on the WORLD clock —
`configureWorld(seed, () => ctx.worldClock.now())`, driven by party/index.js › `worldRoadTick`. Every car is a pure function
of (seed, clock): the same cars at the same lap metres on every screen, **zero messages**. The lap repeats every 16 km, so
does the conveyor (each lane's slot divides `LAP`; a car's key is its slot on the lap — two players a lap apart at the same
lap metre see the same car; multiplayer draws other players by lap metre too: `net.js` › `lapNear`). Rules:
- `traffic.shared = true` stops the core spawner (its own random cars carry `data.spawned` and are taken off); the switch
  `config.enabled` stays the towns' / scenes' own. **Every feature's own car stays that screen's own** (a cop, a road
  event's driver, a job's car, underworld / heist cars…) — the road's events become shared in stage C.
- Shared cars are `immune` (never spin on one screen only) and run their own `ai` (so code that grabs "a plain traffic car"
  — honk scares, polite dodges, the siren clearing lanes, foot's hitch-hike — skips them, as in a party). A missile on one
  pulls it over for everyone (`garage/items.js` › `knock` → `ctx.party.claim`).
- A shared car never rear-ends anyone: on each screen it HOLDS BACK ~9 m behind a slower player in its lane (her, or another
  player drawn there — `ctx.mp.roadPeers`, friends' cars) and slides back onto the clock after (≤ 6 m/s over its lane speed).
- A crash she causes costs what it costs alone (solo rules; `onCrash` → undefined); a hard ram, flagging one down on foot,
  stepping out in front of one or jacking one is the towns' world claim (`tcl` / `tj` reliable events, `worldClaims()`).
- Offline / an old relay / a town / a party race: `releaseWorld()` → her own traffic again (a 3 s grace over a reconnect).
- **The road's events (stage C1):** online on the shared highway the road events the party plan already places — 🍦 ice-cream
  stands · 🍔 drive-thrus · ⛽ gas stations (+ their nitro cans) · 🚧 cones · 💦 puddles · 🕳️ potholes · 🦆 animals · 🚶 walkers ·
  🙋 hitchhikers — come from the WORLD's road plan (`party/plan.js` › `worldPlan`: one world seed + the chunk's place on the lap +
  a 10-minute time block, staggered per chunk; its fixed-place check compares by lap metre), the same thing at the same lap metre
  for everyone; `roadevents/party.js` › `planNow()` serves the party's plan or the world's, and the random scheduler skips those
  kinds online (`PLANNED`; zone crowds with their own kind stay each screen's). What you do with one stays yours.
- **The road's stops (stage C2):** whatever stops the road's traffic — a train's gates, a parade, a stopped school bus, the
  crossing guard, a duck parade (roadevents' `blockers`, `ctx.roadevents.stops()`) — also stops the shared cars: they queue
  behind it in the hold-back (gap 3 m). Online a 🚂 railroad crossing comes from the world's plan and keeps a TIMETABLE on the
  world clock (a freight every 150 s, each crossing on its own beat; the plan seeds its consist), so everyone at the gates
  sees the same train at the same moment. Where the lanes narrow (`ctx.roadevents.funnels()`: a 🎫 toll's open booths, a
  work zone's one open lane) the shared cars merge over to the nearest open lane at the funnel's speed, behind whoever's in it,
  then drift back to their lane and onto the clock. Online the toll comes from the world's plan too (its open booths seeded:
  the same lanes for everyone).
- **The law on it (stage C3):** online law's own dice stay off (no random trap / patrol of her own — `cops.js` ›
  `updateRandom`'s `shared`): 🚓 cruisers are a `cop` kind IN the shared traffic (`ctx.party.addTrafficKind("cop", 0.035, …)`,
  world only — about 7 on the lap, the same ones for everyone), and one that sees her speeding does what a patrol does
  (`sharedPatrols`: a WARNING, a chase if she keeps it up — the chase is HER units, seen by others through `d.ch`; the shared
  cruiser drives on). 📸 Speed traps are a BIG slot in the world's plan (`roadevents/party.js` › `BIG.trap`, law: true):
  `ctx.law.trap(0, side, at)` parks one at the plan's lap metre, so the trap is in the same bush for everyone; what it
  clocks is each player's own. Zero messages.
- **The zones (stage C4):** online the road's zones (🚧 construction · 🏫 school · ⛽ gas · 🥕 market · 🍸 bars · 🏙️ downtown ·
  🏥 hospital) come from the world's plan too (`roadevents/zones.js` › `worldZone`: the lap in 1600 m cells, each cell's zone —
  kind, start, length, or none (12 %) — seeded from its place + time block; `nextWorldZone` picks the next one past the built
  road). The zone's set pieces get a seeded `rand` (`startWorkZone(s0, s1, rand)`: the work zone's closed lanes alternate the
  same way for everyone — the shared cars merge through the same open lane; the gas station's side, the parked roller). A zone
  planned before she went online plays out first. The zones' CROWDS too (shared everything): road workers crossing a
  work zone, kids crossing a school zone, tipsy walkers along the bar district are world-plan smalls (`party.js`
  `smallsAt` › `zc:` via `zones.js` `worldZoneAt`) — the same people at the same lap metres for everyone; the scheduler's
  own stand down online. The road's other set pieces that stop traffic are world-plan BIG slots too
  (`roadevents/party.js` › `BIG`): 🎉 a parade / marathon (its kind seeded), 🚌 a stopped school bus (whether Dina's on it,
  seeded), 🦺 a crossing guard — so the shared cars wait at the same ones for everyone; the scheduler leaves them alone
  online (`PLANNED`).
- **The plan's other kinds (shared everything, step A0):** `ctx.party.planNow()` (party/plan.js) is the one question every
  planned feature asks — the party's plan, the world's, or null (solo dice). Online the world plan's 🎭 cameos (Chez Fabio's
  salon, Heshy's pool, the uncle, the sasquatch — `cameos/party.js`) and 💼 payphones / job boards (`hustle/party.js`) are
  built from it like a party's (their solo timers stand down online; Avigail's coupe and the phone's own ring stay hers); the
  world plan gives no slots to a roadside Avigail (she's at her house — features/family) or to paint garages (their solo booths
  are already at fixed spots, the same for everyone).
- **The road's own vehicles (step A1):** online the world's traffic carries 🚌 school buses, 🚑 ambulances (siren + lights),
  🚧 steamrollers and 🍺 drunk drivers (`roadevents/shared.js` › `WORLD_KINDS`, through `ctx.party.addTrafficKind(kind, w,
  on, opts)`). `opts` are new in party/traffic.js: `v` — a SLOW mover's own speed (the slots' second look in `trafficAt`
  finds it where its speed puts it; the cars coming up behind it in its lane merge round it — `PT.moverF`, a moving funnel);
  `dir` — only in lanes going that way; `weave` — a lateral drift that's a pure function of the clock. The scheduler's own
  ice-cream truck / school bus / convoy / ambulance / steamroller / fender benders stand down online (`index.js` ›
  `WORLD_OWN`; rides' off-duty ice-cream truck, ambulance, bus and taxi were already in the world's traffic). What one asks
  of HER stays hers: the ambulance held behind her → "pull aside", and +50 when she clears it (≤ 5 an hour).
- **Wrecks + breakdowns (step A2):** online the world plan's smalls add, on our side's shoulder, a 💥 wreck (two cars nose to
  tail, the drivers arguing and maybe a cop — `fenderBender(a, b, { parked, rand })`, its scene seeded) or a 🔧 breakdown
  (hazards on, the hood smoking — `malfunction` with `parked`), at the same lap metre for everyone (`roadevents/party.js` ›
  `smallsAt`, its own dice `re2:` so the other picks never move). Nothing in the lanes: the shared cars drive on.
- **One date + the sky's details (step A3):** online `ctx.worldDate()` (multiplayer) is New York's calendar day + wall time
  from the relay's clock, as a Date whose local fields read New York's (offline: the device's date). It's for what two
  players standing together would otherwise see differently: the mayor's edict of the day (when she hasn't struck it down),
  the protest topic, city hall's hour, the yeshiva street's "sometimes" (stares, the OTD guys), the storefronts' weekly
  COMING SOON, life's season / cold. LEFT LOCAL on purpose (the owner): the Jewish calendar — Shabbos, Yom Tov, the
  holidays, candle-lighting, the seasons decor, parody days' never-on-Shabbos rule, the Friday bakery steam — follows the
  player's own date and place, never a server's time zone; and her own once-a-day caps (gifts, hearings, fees, the shul's
  lollipop). Homes' day key is the town-engine agent's (it can call `ctx.worldDate()`). `ctx.mp.worldSky` adds the sky's details from
  the same 100 s blocks: ❄️ snow in some clear blocks on Chanukah, 🌈 a rainbow after rain, the wind's direction, the fair
  clouds, and ⚡ lightning — a strike time per 8 s slot in a heavy rain and a point in the 800 m cell, so neighbours see the
  same bolt and hear the same thunder (atmos/weather.js `strike(x, z)`).
- **Other players' encounters (step B):** the cars of an encounter built around ONE player — the road-rager / gang cars
  (underworld), the crooked cop or the shomrim (underworld `cop`s), a robbery's getaway car + its cops (heist), the cab job's
  "follow that car" (hustle), Avigail's coupe (cameos) — ride on her EXISTING update as `d.ec`: ≤ 3 things within 110 m,
  each `[kind, dx×10, dz×10, heading×100]` relative to her — in her car or ON FOOT (measured from `ctx.foot.pos`, where her
  figure is drawn: a delivery while she walks, a robbery, a job on foot) (multiplayer/index.js `encounterCars`, net.js `validEc`; not in
  a group, not law's own units — `d.ch` draws those). Any feature shows its own with `ctx.mp.showMine(kind, { traffic:
  true })` (her `ctx.traffic` cars of that kind) or `{ source: () => [{ x, z, h }], model, colors, bar }` (anything else);
  a kind a copy hasn't registered is never drawn (net.js `ENC_REG`). Whoever's near draws them
  as baked puppets around her ghost (ghosts.js `encTick`, ≤ 4 for the nearest players): scenery — no collisions, nothing to
  earn, nothing a stranger can steer. 0 extra messages (a few bytes on the update while one's on).
- **Honks (step C):** a honk on the shared highway makes the shared cars 4–30 m ahead of the honker in her lane flinch — a
  sway of ≤ 0.55 m inside their OWN lane for 1.4 s, to the side their key picks (party/traffic.js `honkAt`; ai's `D.flinch`).
  Her own honk + every honk the room already hears (multiplayer's rate-limited "honk" event → party's `mp:honk`), so the
  same cars sway the same way on every screen near, at 0 extra messages. It can't slow a car, move it out of its lane or into
  anyone — not a griefing tool.
- **Rooms + JFK (step D, first part):** online a room's build — who's in it and where, the interiors engine's dice — runs on
  `Math.random` seeded by the room + a 10-minute slot of the world clock (`interiors/engine.js` `withSeed`): every player
  walking into the bar / the school / the hospital / the precinct / the beach / city hall's lobby / a courthouse / the
  terminal sees the same people at the same spots. **And what happens after (ci/sharedrooms — ONE ROOM FOR EVERYONE):** a
  public room entered online gets `rt.shareKey` (def id + together/rooms.js' instance, via `setShareInst`); every repeating
  `rt.every` moment fires on the world clock's beat (every (min + max) / 2 s, a per-timer phase) with dice seeded by
  (room, timer, beat) — the same line from the same person, the same kid running past, on every screen (`{ mine: true }`
  keeps one personal); rooms' tick code uses `rt.moment(key, min, max, dt, fn)` (a countdown → a shared beat + seeded dice;
  offline the old countdown), `rt.beat(key, every)`, `rt.seeded(key, fn)`, `rt.shared` — converted: the yeshiva's
  chavrusas + vaper, city hall's ding, the bank guard's snore, the school's bell rush, the beach gull. What one player does to
  a person (a hotspot with `who`) → the engine's `interiors:served` → together/rooms.js sends ONE room event `rx` {room,
  instance, who} (≤ 1 / 2 s) → everyone else in that room sees that person turn to her (the player drawn nearest) and talk,
  with a small drawn "• • •" speech bubble over them (hidden while they're off her screen; never on the HUD); the dialogue, the choice and the coins stay hers. Houses (`home`, `luluHome`, `realestateHouse`) opt out:
  homes/sharedVisit.js shares residents among friends. Test `sharedrooms`. JFK's planes overhead run on
  the world clock (`airport/planes.js`), the same take-offs + landings for everyone at the airport. Inside Terminal 4½
  (`airport/terminal.js` `worldTick` / `boardAt`): the departures board's 7 flights (a 42 s slot), the row that flips (9 s)
  and the passengers walking out of arrivals to their greeters (18 s, seeded) follow the world clock too. Left local: the
  kerb's taxis + shuttles (an agent loop with gaps and dwells — a pure clock version is a rewrite of `airport/life.js`).
- **A way back to normal (repairs, step E1):** a shared car stopped / rammed / flagged on the highway no longer quietly
  refills its slot out of sight after 3 minutes: its claim makes a features/repairs record (`party/index.js` `claimRepair`,
  key `hc:<lane>_<slot>` — the relay's key rule; since / until = the claim's T0 / T0 + 3 min; at = where it parks) —
  🚛 Tuvia's tow truck pulls up in front of it, hooks it (its nose lifts) and takes it at the record's end (`hwytow`), or a
  car she flagged for a ride: the driver pulls away (`hwyleave`). `traffic.js` `endClaim` ends the claim then; its slot waits
  out of sight to rejoin the conveyor (`PT.towed`). A car somebody drove off (jacked) clears its record — no tow for an
  empty spot. The same record from the claim's own times on every screen: 0 messages. Without repairs: the old expiry.
  The road's own breakables too: a 🚂 crossing's gate arm she ran (`train.js` `GATE_FIX`, key `ga:<lap m>:<l|r>`) — the
  railroad's van fits a new one — and a 🎫 toll arm (`toll.js` `TOLL_FIX`, `ta:<lap m>:<booth>`) — the toll authority's truck
  brings a new arm and the lane closes again; recipes `gatearm` / `tollarm` in `roadevents/shared.js` (local records for
  now: the smash is her screen's; the room-memory notes make them everyone's in stage E2).
- **The relay's claims + room notes, the game's side (step E2):** `multiplayer/memory.js` — `ctx.mp.claim(k, op, { d, ttl })`
  (take / hold / drop: who's first), `ctx.mp.note(k, d, ttl)` / `unnote(k)` (what the room keeps, ≤ 30 min), the room's live
  ones (`ctx.mp.claims()` / `notes()`, events `mp:claim` / `mp:note`, also for each one in a hello), `ctx.mp.memKey(prefix,
  raw)` (any id → the relay's key rule). Null / off unless `ctx.worldClock.flags.claims` / `.memory` is 1; one secret per
  page rides on every c / m. Used now: her own shared-car claim is a note (`hc:…`, `{ c: [key, T0, L×10, dS×10, hail] }`,
  until the tow's done — a late arrival sees the car on the shoulder + Tuvia taking it; jacked → unnoted); a gate / toll arm
  she ran is a note (`roadevents/mend.js` `shareDamage` → `{ r, a, b, s, d }`) → the same repairs record on every screen, and
  a set piece built while it's broken is built broken. Messages: 1 per claim / smash (+ 1 unnote when a claimed car is
  driven off) — a few a player-hour. The work zone's ONE parked 🚜 steamroller: whoever hops in first has it
  (`dozer.js` `commandeer(vkey)`, claim `veh:roller_<lap m>`, held every 40 s while she drives, dropped when she's out); on
  other screens it's gone from the zone meanwhile and back once it's free and out of sight (2 messages a minute while
  driving one, 0 otherwise).
- **🎳 The alley in public (bucket 2):** out of a group, her own game rides on her EVERYONE update as `d.bw` = `[lane, gid,
  frames, her balls, Shimmy's balls]` (`lanes/net.js` `publicWire`; ≤ ~260 bytes, only while she's bowling — 0 extra
  messages: the update she already sends) and everyone in the alley (`ctx.mp.roomPeers()`) sees it on its lane
  (`syncPublic`, grey). Strangers WATCH — they can't join (joining stays friends-only, in a group).
- **🧠 A room remembers (golden rule 11 (d)):** `ctx.roomMemory` (`multiplayer/roommem.js`) — one helper for any public
  room's owner: `remember(room, key, data, { mins })` ("lanes:midwood", "trophy", { back: 1 }, 30 min) → online a relay room
  note (everyone there now + whoever walks in later, in the hello), offline this screen only; `recall(room, key)` when the
  room is built; `onRestore(room, fn(key, data))` = the way back to normal, called once at the end on every screen with the
  record — the room stages its staff putting it right (never a silent reset); event `room:mem`. Used by the lanes: the 1994
  trophy someone brought back is in the case for everyone for 30 min, then Sheldon carries it to the back to polish it.
  1 message per `remember()`.
- **✂️ The mayor's ribbon cuttings online (golden rule 11 (a)):** ONE per town every 4 min on the world clock, at a seeded
  spot on one of the town's streets (`cityhall/ribbon.js` `worldSpot(now, plan, town)`, pure): everyone near (≤ 120 m) sees
  the same mayor open the same absurd thing, the speech and the SNIP at the same moment — the phases follow the clock (wait
  6 s · speech 7 s · snip · cut). Her ✋ (hold the other end / a photo) stays hers; her own random ones stand down online.
  0 messages.
- **🚒 A smashed street prop, everyone's (the owner's hydrant case — golden rule 11 (d)):** online with the relay's memory on,
  a smash (`streets/props.js` `smash`) is a room note (`shareSmash`: `{ sp: key, r: hydrant | prop, a, b, pk, at }`) → every
  screen there gets the same repairs record (the same crew at the same time) and breaks the prop if it's built there (the
  hydrant sprays); a chunk built later builds it broken (`ctx.repairs.broken`). 1 message a smash (the relay caps 6 a minute).
- **🍂 Gusts + flyers on the world clock (golden rule 11 (a)):** online a 12-s slot has a gust or not (the offline gaps'
  share), at the same second, from the sky's wind this block (`ctx.mp.worldSky.wind`), with the same strength + the same
  paper flyer on a line fixed in the world (8-m lanes across the wind, 26-m cells along it) — `life/wind.js` `worldGust(sl)`,
  pure. Two friends on a street feel the same gust and either can read the flyer; the leaves stay each screen's handful. 0 messages.
- **🚨 A car alarm, heard by the players near (golden rule 11 (c)):** a bumped parked car / a fumbled hotwire sends ONE
  reliable `alarm` event `{ a: [x, z, heading, hotwire] }` (≤ 1 per 8 s); within 90 m a stand-in at that spot runs the
  same 5 s there — the hazards at a car's corners, the alarm, the owner's line (`life/alarm.js` `SHARE`). A few an hour.
- **📋 World billboards (a):** online the boards come from a world seed + the chunk's place on the LAP (`party/index.js`
  `worldBoardsTick` → `bbReserveAhead`, `ctx.party.worldBoards()`), the same joke at the same lap metre all day; banter's
  random planner stands down (`seededBoards`), and so do its random roadside walkers (the world plan's `smallsAt` walkers are
  everyone's). 0 messages.
- **🔧 The underworld on the plan (a):** online Velvel's shack stands at the world plan's spots (`underworld/mechanic.js`
  `worldShackAt(PL, k)`: ~1 a lap, the chunk's 10-min block, never in a set-piece chunk) — the deal stays hers; the
  road-rager's extra speed trap is gone online / in a party (the plan's next trap is the cop to lead him past —
  `badguys.js` `E.planTrap`); Krupnik's cruiser is already shown to the players near (a `d.ec` puppet). 0 messages.
- **🐦 The sky's critters (a):** online / in a 🎉 party a flock by the road, birds on a wire and a balloon stand at the
  plan's lap spots, built with that spot's own dice (`atmos/life.js` `skyAt(PL, k, kind)` + `PL.seeded`); a V of geese
  crosses on the world clock's 90-s slots over a 400-m stretch. Scaring them stays each screen's own; the banner plane
  stays hers (it flies along with HER car so she can read it). 0 messages.
Test: `sharedhwy` (two strangers, a lap apart: the same cars at the same lap metres, live cars where the clock says, the
hold-back, a pull-over / jack seen by both, the same planned road events, offline → her own traffic).

## Lulu's car (`js/car.js`)
`car.pos (Vector3) car.h car.vx car.vz car.vF car.speed car.s car.d car.spin car.boosting`,
`car.place(x, z, h)`, `car.applyImpulse(ix, iz, spin)`, `car.setSkin(key)`, `SKINS` (same as 2D),
`car.setHair(color, style)` (shows `Hair_<style>` if the model has it), `car.showDriver(bool)`,
`car.attach(slot, obj)` with slots `hood deck front rear head dash passenger mirrorL mirrorR`
(Object3D anchors on the model), `car.fx.emit/burst` (particles), `car.obj` (root), `car.tilt` (body).

## Input (`js/input.js`)
`input.steer throttle brake handbrake boost honkHeld moveX moveY lookX lookY interactHeld fireHeld device padKind padConnected`.
Edges in `P` (passed to update): `confirm back up down navLeft navRight start pause honk camera boost
fire item interact map phone tabPrev tabNext music radio`. Controller: ✕/A confirm+interact, ○/B back, D-pad ↑ fire,
↓ item, L1/R1 tabs in menus, touchpad `phone` (Xbox / Switch have no touchpad: L3 is `phone` there; on a PlayStation
pad L3 is `map`, the story-map shortcut), View/Create (button 8) `radio` (keyboard T), keyboard Tab `phone`.
`P.phone` always sets `P.map` too, so where there's no phone (title, pause menu, photo mode) the button keeps its old
"map · scrapbook · album" meaning. `H.showScreen(…, { onPause })` — Start / OPTIONS / Esc on that card (else they act as ✕ / ○). `glyph(action)` → the right button label for the
current device (PlayStation symbols on a DualSense). `addTouchButton({id, emoji, label, action, visible})`.
`input.stick2d = true` makes the touch stick 2-D (on foot / Dina).
**On foot** (`input.foot = true`, set by foot's `footRun`) three buttons change meaning — never in the car: ○ / B (button 1)
and keyboard Space = **`P.jump`** + `input.jumpHeld` (Space is NOT the handbrake on foot), □ / X (button 2), keyboard C and
the ROLL touch button = **`P.roll`** (features/moves' roll / slide / vault; `P.roll` fires from □ in the car too, unused there),
R3 / V = `P.recentre` (the free camera back behind her), and **△ / Y (button 3) + keyboard B = `P.emote` + `input.emoteHeld` —
RESERVED for the emote wheel (ci/hangout): nothing consumes it yet; tap = a quick emote, hold = the wheel** (△'s `P.camera`
still fires and does nothing on foot). Touch on foot: `#footPad` (index.html: `tJump`, `tRoll`; shown by `body.onfoot`) at the
bottom right, feature buttons (`#touchExtra`, the ✋ hand) stack above it in portrait / to its left in landscape. **Look:** a drag
on the picture (`#scene`: the mouse, any button; a finger anywhere off the stick / buttons) → `input.lookDX / lookDY` (radians this
frame) + `input.lookDrag`; `lookDragged()` tells a drag from a tap. Glyphs: `jump footMove emote recentre freeLook` on every device. `rumble(strong, weak, ms)` (controller: Gamepad API;
touch play: `setHapticSink(fn)` — features/native routes it to the iPhone's Taptic engine — else `navigator.vibrate`).

## UI (`js/hud.js`, `js/core/dialog.js`)
`H.showScreen(html, buttons, {onBack, onTab, focus, wide})` → card (all `<button>`/`.nav` are
controller-focusable), `H.hideScreen()`, `H.menuInput(P)` (call from your update while a screen is open),
`H.refreshFocus()` after re-rendering part of a card, `H.setFocus(idOrEl)`, `H.toast(text, "gold"|"pink"|"red"|"big", {key, merge})`,
`H.banner(html, ms, {prio, key})`, `H.hudSlot("left"|"center"|"right"|"bottom")`, `H.prompt(html)`, `H.flash()`.
**Keep pop-ups off the road:** toasts are a feed on the right edge; while driving/walking
(`playing`, `footRun`, `arriving` → `body.in-play`) a banner is a compact card at the top of the
"center" slot. Don't add your own big centred text over the road in those states — use these.
**HUD fit (`ci/hudfit`):** the slots have a starting place per layout (`style3d.css` › "HUD fit"), and `H.fitHud()` (every 0.2 s
of game time + when a banner / prompt shows) nudges them — the CSS `translate` property, `data-fit-dy`, only as far as needed —
off what they'd cover: "left" / "right" under the pills, "center" (the WELCOME banner, task chips) under the trip bar + the
left / right chips, the ✋ prompt and the controller's `#padHint` UP off the speedo / touch buttons / each other; ⏭ SKIP
(core/skip.js) slides down the right edge off the trip bar + chips. `H.keepClear(el, selectors, dir)` is the helper. Layouts:
a phone held upright (touch, or a controller / keyboard ≤ 600 px wide: pills in a row, the trip bar full width under them, a
compact speedo) — the "center" stack carries on the left column under the chips, clear of the speedo's column; a phone on its
side (touch, ≤ 520 px tall) — the pills in two rows, chips ≤ 260 px wide, a 128 px stick under them, the centre stack between
the chips and the buttons, the prompt low between the stick and the pedals (on foot: right above the ✋ button). On any phone
(touch, ≤ 760 px tall) the ON FOOT chip steps aside while a phone call / text card is up and only the newest of two text cards
shows (both are in 💬 Messages); upright on foot the prompt sits just above the WALK stick; on a small upright phone the
banner's second line stays one line. A piece that keeps clear of the centre stack ITSELF on a wide screen (hustle's 📻 ticker steps
down the right column) is marked `data-fit="self"` so there the centre doesn't also dodge it (two pieces dodging each other
chase each other down the screen); held upright (`H.PORTRAIT`) it stays put and the centre ducks under it. Test:
`scripts/tests3d/hudfit.js` (every pair of HUD pieces, by rect, at 390×844 / 844×390 / 375×667 / 667×375 / 768×1024 touch,
390×844 / 375×667 / 768×1024 controller, 1280×720, TV 720p / 1080p, driving + on foot, the HUD at its busiest — 📝, a 💬 text,
⏭, WELCOME, ✋, the hint — + the Clean HUD on the phones) — add a new HUD piece's selector to its `PIECES` (and to together's
`AVOID`).
**The play HUD's layout contract (`ci/hud`, 2026-11-26 — the owner's friend's Android, upright, with every chip at once
over the car):** a top band (hearts, coins, 📱) and a bottom band (touch controls) as before, and between them ONE
**objective line** (`#objLine`): the chip that matters most right now, by `H.OBJ` priority — `chase` 50 > `timed` 40 (a
side job, the 🅿️ challenge) > `mission` 30 (a robbery to foil / a snatcher / a game / Shomrim) > `errand` 20 (a story task, a
test drive, a ride) > `list` 10 (📝 Ima's list, a shop marker, a friend's ask) > `bonus` 5 (2× coins, nitro turbo) >
`info` 2 (the next-exit chip, no badge). Everything else that's on folds (`.obj-folded`) into a small icon **badge** on that
line (a number on the first two — ⏱ 0:42, 0/3, 30s; a tap shows that chip for 5 s; the 📱 has the detail). On a phone
(≤ 600 px wide or ≤ 520 px tall) that's the ONE full chip, drawn as one compact line (its meters inside it; a long one
shrinks to 78 %, then wraps — never "…"), under the top band upright / between the pills and the 📱 on its side; a tablet
shows 2, a big screen / TV 3, stacked at the top of the centre stack. **A feature registers its chip once**, after putting it
in its slot: `H.objective(el, { prio: H.OBJ.timed, id, icon?, badge?: ".tm" | el => text | false })` — the HUD core moves
it into the line or back to its slot and folds it; never position an objective yourself. `H.objectives()` → `{ main, badges,
full }` (tests). **The trip bar** is the line's quiet default on a phone: it shows only while nothing outranks it —
`ctx.trip.prio` (a getter; none = 9, a town's street name: just under Ima's list; journey's story leg `errand`; the Shabbos
countdown and a party race `timed`); on the open road (`ctx.trip.label()` → null) app.js shows the next exit / rest
stop on the lap and how far. **The road sign (`ci/exitsign`, 2026-12-04 — the pink trip bar is gone):** the top band's
middle is ONE element, `#tripLabel.xsign` in `.hud-top`, drawn like a real road sign so it belongs to the world —
`H.setSign({ kind, tab, name, sub, dist, near, loud, frac })` (hud.js; the DOM is rewritten only when what it SAYS changes —
the distance in 0.1 mi —, the progress line only when its rounded % does). Kinds: `hw` the open road's green guide sign
(`app.js › roadSign`: [EXIT 9] MIDWOOD 1.8 mi, "↗" from 320 m, "other side" heading down the lap) · `rest` the blue services
sign (a rest area ahead / the one she's in, `ctx.exits.inside`) · `blade` a town's street-name blade (`ctx.trip.blade()` →
`{ street, town }`, town/index.js; fades to 14 % after 3.5 s on one street, back on a new one) · `place` JFK while
`ctx.airport.inside`, and any place's title card: `H.banner(html, ms, { sign: true })` lands ON the sign while she's playing
outdoors (the airport's arrival, a rest area's, a town's WELCOME / BACK ON THE HIGHWAY) — never a second card under it ·
`route` any other `ctx.trip.label()` (a story leg, the Shabbos countdown, a party game): the label as the sign's text + a 2 px
progress line inside it. A sign is LOUD (full) for a few seconds when it changes meaningfully (a new exit, 1 mi, ½ mi, the
ramp; a new street; a new place) and QUIET (60 %) in between; past a ramp the next exit comes up quiet. The exits feature's
old "next exit" chip is gone (the sign says it). No emoji on the sign (golden rule 12): its pictograms — the exit
arrow, the airport plane, the services' pump + fork and knife — are inline SVG (`hud.js › GLYPH`; `glyph: "plane" | "rest"`),
anything that lands on it (a title card, a story label) has its emoji stripped (a ✈ card gets the plane, a 🅿️ card the blue
services sign), destinations are mixed case like a real guide sign (`H.signCase`: "Brooklyn", "Rest Area"; JFK stays), the face is
Overpass (OFL, vendored `3d/vendor/fonts/`, modelled on the highway-sign lettering). A new message flips the board over
(`.swap`), a new distance rolls its digits (`.tick`), the ramp's arrow nudges. Its CSS is one block in `style3d.css`
("THE ROAD SIGN"). `H.sign()` → `{ kind, text, quiet }`. Test `exitsign`. **The clear
window** `H.clearWindow()` (screen fractions: upright x 0.26–0.74, y 0.36–0.68; on its side x 0.3–0.7, y 0.4–1) holds
no persistent HUD, ever — Lulu's car and the road ahead; the ✋ prompt keeps its one place, bubbles and toasts are pop-ups.
On its side `#touchExtra` (🚪 GET OUT / 🤸 BAIL — always the end nearest the bottom edge —, 🚀…) is a column beside the stick, not a row under the car. Tests:
`scripts/tests3d/hudworst.js` (every chip at once at 360×800 / 390×844 / 412×915 / 430×932 / 800×360 / 844×390 / 932×430,
a tablet with fingers + a controller, a laptop, TV 720p / 1080p: no overlaps, the window empty, ≤ 1 / 2 / 3 full chips,
no "…"; before / after pictures in `3d/docs/hud/`), `hudfit.js`, and `calm` (on a phone ≤ 1 full objective and ≤ 3 chips at once).
**One activity at a time (`ci/hud`):** `ctx.engaged(except)` (core/ctx.js) → the activity she's in ("" = free): `chase`
(law / a foot chase), `job` (a side job, the Fixer's too), `heist` (a robbery to foil, a snatcher, her own heist),
`parking`, `shabbos` (the rush), `underworld` (a bad-guy encounter), + whatever a feature adds with `ctx.addActivity(id,
fn)` (`ride` — a 🚑 patient run, `testdrive` — Uncle Refael's, `shomrim` — the Shomrim on her tail). Every scheduler that STARTS or OFFERS something new asks it, passing its own family as `except`, and stays quiet
while she's busy. That covers robberies, snatchers, the heist tip, bad-guy cars, the Fixer, payphones / the job phone,
cameos, drive-thru / ice cream, the town's street scenes and crimes, the chop shop and the Shabbos call. A player's own
choice (📱 Jobs, a booth) isn't blocked. Test `oneact`. **Speech bubbles on a phone:** Lulu's line docks in the left
column outside the clear window (`H.dockSpot(w, h)` → a spot, `null` = wait, `undefined` = not a phone); a line over
someone else that would land in the window hides. **The 📱 (landing 3):** 💬 Messages keeps only texts that need her —
`ctx.phone.text({ …, need: true })`, or the threads realtor / council / bank / City Hall / fixer / jfk (`inbox.js › NEED`).
Any other text doesn't happen: no inbox line and no card. Only `"phone:text"` fires, with `quiet: true`. `react: true`
shows the card for a line answering something she just did, never during an activity. The 📱 badge = kept unread +
friends' requests / asks to join. Home screen: 👯 Friends · 🗺️ Map · 💼 Jobs · 💬 Messages · 📞 Contacts · 📻 Radio ·
📸 Camera. An app with `home: false` is opened from another app (📍 Nearby from Friends, 🎨 Paint & Pray from a Jobs
row while she's wanted).

**🫳 Put it away — THE ONE GESTURE (`ci/hudaway`, 2026-12-06 — the owner: "the player may not want to do imas list or xyz
yet it's there on the screen and seems impossible to remove"; hud.js › PUT IT AWAY):** every chip registered with
`H.objective` below `OBJ.timed` can be put away, and the HUD core does it — never a feature's own ✕. A full chip on the
objective line wears a small drawn ✕ (`.obj-canaway::after`) and a tap anywhere on it (not on a button inside it) folds it
into the 📱 (a ghost flies to the phone button, which bumps — no words, no pop-up). The controller / keyboard half:
📱 › 💬 Messages › **🫳 On my screen** (`features/phone/onscreen.js`) lists every line that can go, each with Put away /
Show. It never comes back on its own except: (a) `H.objective(el, { …, away: { stamp: () => v } })` saves it away in
`lulu3dSave › hudaway` for as long as the stamp holds — a NEW stamp (Ima's list: tomorrow's date) shows once for 8 s, then
goes back away; (b) any other chip is away while it stays on — once it goes quiet (empty / hidden / removed: its cause
ended) the next one is news. **Never put away:** `prio ≥ OBJ.timed` (a chase, a timer she started) or `away: false` — the
urgent stays. Opts: `label` (the 📱's name for it). API: `H.putAway(id, stamp?)`, `H.showAgain(id)`, `H.isAway(id, stamp?)`
(a feature keeps its world marker quiet too — Ima's light column), `H.awayList()`; `H.objectives().away` (tests). A chip
put away is `.obj-away` (display none) in its own slot; the layout treats it as on-but-unseen. Ima's list also has
**🙅 Not today** (📱 its view, or a ✋ NOT TODAY, IMA beside her at the door while she hands it out — not on the first-ever
start): no chip, no light column, no list line from Ima for the rest of the day; only its reward is missed; "I'll do it
after all" brings it back (`ctx.day.decline / undecline / declined`). Test `hudaway`. **Timed bonus bars are driving bars:**
roadevents' 2× / nitro / courage / crush chips show only at the wheel (a `driving` state, not on foot); the 2× window ENDS
when her riders get out with her (`foot:start`), counts down only at the wheel, and a chip is kept by reference — the
objective line moves it out of its slot, so looking it up there made a second bar (test `passbar`).

**Places on the map + 📍 ping (`features/pins`, `ci/hud`, 2026-11-27 — the owner: "an easier way for players to see
where each store is … they should be able to ping it"):** a registry, `ctx.pins.add({ id, name, icon, cat: "shops" |
"town" | "help" | "mine", town + spot (a town build's spot) | local: [lx, lz] | lap: m | "jfk", group?, sub? })` — the
places that exist today are registered by `pins/data.js` from each feature's own name data; a NEW place registers itself
(one line in its feature) and shows on the map with nothing else to do. Her homes come live from realestate's registry.
The 📱 🗺️ Map (solo: phone/apps.js › lapmap; with friends: together/map.js) shows them: in a town its streets with every
place an icon where it stands, on the highway the lap ring with each town's places beside its exit; a list grouped by
where it is along the lap, in the order she'd reach them (`ctx.pins.groups()`); a filter row 🛍️ · 🏛️ · 🚑 · 🏠. Tap →
📍 Ping = ONE destination: openworld's beacon at the place (`target()`: the spot nudged out to the first point
`ctx.unstuck.normal` accepts — the town copy she's in, so every lap is right), one edge pointer (together/pointers.js ›
`extra(fn)`: the friend pointers' pill, kept out of the clear window on a phone, hidden in an activity) and the
objective line's lowest slot (`H.OBJ.info`). In another town it points at the way out, on the highway at the place's
town's next exit; arriving clears it (a town place within 12 m, a rest area / JFK when she's in it), a new ping replaces
it, ✕ Clear in the map. 🛍️ Where to shop (shops/guide.js) marks through it (`pingKind`). With friends: `d.x.pg` = my
ping's id (the party packet — no relay change); a friend's ping = their beam in their colour + one quiet line for 8 s.
⚙️ 📍 Destination pointer (off = no beam, no edge pointer; the map + the line stay). Test `pins`.
**Discover by walking** (ci/storefronts): the essentials are always on her Map (help, her homes, the highway's + JFK's
places, City Hall, Ima's house, anything `essential`); every other place shows only once she's been within 28 m of it
(`ctx.pins.shown(p)`, `discover(id)` · `PS.found`), with a small pink dot in the list until she's seen it there. The
registry (`list()`) is unchanged — the Map view filters. Tests opt in with `&enable=discover`.

**The highway both ways (ci/twoway, round 1):** both carriageways are drivable — WRONG WAY means against the traffic of
the side she's on (moves/drive.js); `world.dir` (+1 up the lap / −1 down it; app.js sets it after 2 s of driving down
the lap facing that way) flips the chunk window so the world is built ahead of her either way; place signs are mirrored
for drivers going down the lap (world/places, `addSign({ back: true })`, RIGHT↔LEFT) and lapsigns adds their distance
boards + "exit on the other side" boards (exits are still only taken from the up-lap side — round 2). A ping takes the
shorter way round the lap and says the route in words (pins › `way()`, `target()`). Test `pinroute`.

**🔧 A way back to normal (`features/repairs`, `ci/repairs`, 2026-11-29 — the owner: "instead of stuff randomly being
fixed … at some point, construction workers come to fix it, etc for everything else in the world").** THE RULE: nothing
in the world silently resets — every temporary change is a DAMAGE RECORD `{ kind, key, since, until, at, data }` and the
right crew turns up, does the job and leaves; the thing is whole exactly at `until`. `ctx.repairs.note(rec)` takes a
record from anywhere (the shared room-memory notes online, once they exist; the same key + a later `until` = smashed
again: the crew stays, says its line, the clock restarts — ≤ 3 restarts / 10 min); `ctx.repairs.damage(kind, key, at,
data)` is a feature's own local record (since = now, until = now + the recipe's `dur`: solo players get repairs too);
`ctx.repairs.broken(key)` lets a feature rebuild the thing still broken (a chunk, a town visit); `ctx.repairs.add(kind,
recipe)` registers a recipe (who comes, in what, where they park / stand, a few seeded lines, `near` while broken, `work`
across the job, `fix` at until). Timing comes ONLY from the record (`times`: the crew drives in at until − lead, parks,
walks over, works, walks back, drives off), every choice is seeded from the key — every screen with the record stages
the same scene, 0 messages. Phones first: ONE crew scene, the nearest within 140 m; bubbles only; no colliders (a crew
never blocks or pushes); nothing pays. Recipes (`recipes.js`): 🚒 **hydrant** (the highway's street props: sprays while
she's near until the water department's van + a worker with a wrench come) · 📮 **prop** (a mailbox / trash can / news
box / fence / phone booth lies there — no more shrink-out — until a city truck + two workers, one supervising, set it up;
the fruit stand: its vendor) · 🚗 **parked** (a town car she shoved: its owner walks up and eases it back into its spot —
in Midwood two neighbours watch; back in the merge at until) · 🍂 **leaves** (a burst raked pile: the neighbour rakes it
again, complaining). Keys: street props `sp:<chunk>:<i>` (`streets/props.js`), parked cars `pk:<town>:<i>`
(`town/parked.js`), leaf piles `lf:<town>:<lx>:<lz>` (`life/puddles.js`). **One town on every lap (`ci/lapkeys`):** a town
stands where its interchange copy is — the same turn on every lap (the bends repeat), a lap's shift away (~15 km) — so
anything shared INSIDE a town is kept in the town's own frame and placed per screen: a town record's `at` is
`{ town, lx, lz, lh, park: { lx, lz, lh } }` (`ctx.repairs.pt(p, town)` → world on this screen; a record for a town she's
not in is far away — never drawn, still fixed at until). Already town-local: the shared life (`town/shared.js`), the
crowd's rings, the loop cars, door ids (`town:lx:lz`), parked-car keys, multiplayer's position in a town (an offset from
the town's origin — right because the turn is the same on every lap). Test `scripts/tests3d/townlaps.js` (two pages a
lap apart in Midwood: life, walkers, doors, parked spots, the drawn stranger, a repair crew — all at the same town-local
spots; + driving in from the ramp: every minivan seen from it is a loop car right there). **Round 2** (each registered by the feature that owns
the thing, on boot): 🛒 **cart** (`crime/cart.js`: left out in the street it no longer rolls home by itself — the shop's
stock boy comes out of the door, rights it and wheels it home in front of him, `step`), 🅿️ **parkgone** (`repairs/
recipes.js` + `town/parked.js` › `restoreTaken`: a parked car she drove off in leaves an empty spot — kept empty on a
later visit — until a car in its paint pulls in and parks; at until it's the town's own merged car again, colliders and
all), 🐟 **herring** (`crime/herring.js`: a swiped kiddush jar — a club member walks out of the hall with a fresh one;
before, it reappeared next visit). Recipes can build their own vehicle (`vehicle.build(rec)`) and stage it per frame
(`step(rec, sc, t, T, dt)`); the engine also runs on foot (the frame's hud hook) — both from `ci/towhome`. Already a
visible way back: the cups table (Yanky folds it under his arm and sets it up himself), the bowling pins (re-racked).
Test `scripts/tests3d/repairs.js`.

**✋ The world's things are for using (`features/useit`, `ci/useit`, 2026-11-29 — the owner: "if there's any items or props
that Lulu could use but aren't usable in any way — plz make them usable with animation as well").** A prop a person would
plainly use gets a ✋, a short animation and a small harmless effect. ONE foot spot per kind of use (`addUse({ id, short,
label, r, find() → { x, z (where the ✋ sits), px, pz (the thing) … } | null, act(c) })`): `find` returns the nearest such
thing she's FACING within reach, so only one ✋ shows and a door she walks at still wins (foot's doors rule). `useAt(c,
{ g, at, dur, talk, cheer, code, beat(t, obj, dt), end(obj) })` is the shared foot script: step to the spot, turn to the
thing, play a gesture (`core/people.js` › `GESTURES`; useit adds `rub` · `salute` · `tap` · `shoot`), others see a pose
(`ctx.foot.pose`: 11 sit on prop `i` · 12 reach · 13 toss · 14 lean · 0 clear; `ctx.mp.sitSpot(i)` places a friend's copy
on the same bench on each screen). Lines go through `ctx.foot.say`; nothing pays — the first use of each kind is an earn
"first" (`ctx.earn.first(id, …)`), the newsbox + payphone are 1-coin sinks. Batch 1: 🪑 benches (Main Street's
`chunk.useSeats` ids = lap chunk × 8 + j, Midwood's mall `T.benches` 1000 + i, the Lookout's 2000 + lap chunk; more via
`ctx.useit.seats(fn)`) · 🪨 skip a stone at Lakewood's lake (`lake.js`, her best kept) · 📮📰🗑️☎️ the highway's street
props (`street.js`, `ctx.streets.near(x, z, r, kinds)`) · 🏧 the bank's ATM (the screen shows her wallet; no money
moves) · 🚐 Lakewood's gold minivan (RUB FOR LUCK) · 🫡 the mayor's statue on each city hall plaza (`town.js`; model
points via the town spot's `cx, cz, rot` — `modelPt`) · 🔭 the Lookout's binoculars on foot (`ctx.places.live(id)`) · 🏀
the garage hoop at home (`places.js`). Batch 2 (`yard.js`): seats take `front` / `stand` / `seat` / `label` / `first` /
`onSit` / `cam` — Lakewood's spot-saving lawn chair (its owner objects), city hall's two plaza benches, the yeshiva dorm's
bench, a sukkah in season (seasons' `D.sets` items + the home's `Deco_sukkah`; she sits at its table, "It's so nice in
here." — nothing holy as a prop or a joke; a shot from outside its open front), the Lag BaOmer log benches (facing the
fire) · 🚲 Dina's bike (STAND IT UP — it stays up — then RING THE BELL) · 😎 LEAN on a lamp post (Main Street's
`chunk.useLamps`, the towns' `T.lamps`; held until she moves) · 👀 LOOK UP at city hall's flags / the dorm's laundry line.
Batch 3: 💧 a code-built drinking fountain on each city hall plaza (`fountain.js`) · 🪙 parking meters between two
shopfronts on streets with a parking lane (`meters.js`, instanced; 1-coin sink; paid for `METER.secs`; crime's Malka asks
`ctx.useit.meterPaid(x, z)` before she walks up — her kerb is already legal for Tuvia's tow check) · 🚏 Midwood's line-18
stops (`busstop.js`, online — the town's loop traffic): `openworld/towntraffic.js` plans two stops on the city bus's loop
and EVERY car on that loop waits `STOP_DWELL` s at each, folded into the loop's period (`loopAt(L, phase, v, t)` → { u,
wait, stop }, `loopEta(…, k)`): still a pure function of the world clock, identical on every screen; shelters
(`rides_busstop`), their seats, a timetable counting down from the same clock, ✋ RIDE THE BUS while it waits → on it to
the NEXT stop (free; seat id 3700 = the bus, `ctx.useit.spot(fn)` places a friend there; every seat id fits ctx.foot.pose's 0–4095 — the table is in useit/index.js). **The shared table:** each use names its `ctx.usables.KINDS` kind (post · buy · toss · ring · screen · rub · salute · peek ·
shoot · standup · lookup · drink · ride; sit) — `useAt(c, { kind })` takes the kind's pose code + plays its synth cue
(`ctx.usables.sound`). `ctx.mp.sitSpot` is one slot for two engines: a dispatcher — inside a room the houses' resolver,
outdoors ours first (then any assigned one). **New things to play on (`play.js`, the owner approved them):** 🛝 a
two-seat swing set (✋ taps pump it higher; a pendulum) + ⚖️ a see-saw (alone, a kid from the street takes the other end)
in Lakewood's cheder yard (`spot("yeshiva")`, the open ground before the building) and Midwood's school yard
(`spot("school")`); 🟨 chalk hopscotch on three Midwood sidewalks (ten hops on a 0.55 s beat, a tap near each scores; the
court's best through `ctx.roomMemory.remember("hop:<town>:<k>", "best", …)` — chalked beside it for everyone there); 🏀 a
half-court past Lakewood's bus depot (`spot("buses")`, the town build's new spot, at u 54 / 11 m in: the open corner strip —
checked clear of the town's buildings by `useitplay`; 12 × 13 m, chain-link on three sides with small solids, the block's
frontage circles in front of it switched off so she walks in; `ctx.useit.lots(fn)` / `ctx.useit.onLot(x, z)` mark its pad
open ground for features/unstuck's rescue, the free camera's walls (foot/jump.js `openLot`) and the QA watchdog — like a
driveway; 30-second free throws). Code-built,
one group per town visit; seat ids 3800+ (swings) / 3810+ (see-saw ends). **Round 5:** 🐴 H-O-R-S-E for two at the depot
court (`horse.js`, online: the room's reliable events `ctx.mp.event("horse", …)` — open / join / shot {n, made} / leave —
so both screens apply the same ordered list; only the player whose turn it is sends a shot; the street kid on the see-saw
steps off when a real player sits on the other end (her figure asks `ctx.mp.sitSpot` for that end every frame) · 🍞 feed
Lakewood's geese (`geese.js` + `town/life.js` › `feedGeese`: an `eat` mode, then a short truce) · 🍎 the fruit stands
(1-coin apple, eaten) · 🚦 push-to-walk buttons on the avenue crossings (`crosswalk.js`) · 🪑 her own porch bench (seats
take `y`, a raised floor) · 🚇 Midwood's B/Q stations (`station.js`): the trains run on their timetable EVERYWHERE now
(`town/rail.js` › `railNow` — the world clock online, the device's clock offline; `railEta(tr, z, t)`), a departures board
per station house (repainted once a second within 70 m), a bench, ✋ RIDE THE Q while it stands in the station → off at
the next one (seat 3720 + the train for friends). Two-player test `useitplay2` (swings, see-saw, H-O-R-S-E, the hopscotch
best). Tests `useit`, `useitbus`, `useithuman` (844×390 touch, human pace), `useitplay`, `useitplay2`.
**Storefronts (`features/storefronts`, `ci/storefronts`, 2026-11-27 — the owner: "fill every building and property with
something … some of them can be under renovation — or closed … I don't necessarily want a bunch of stores repeating
themselves … this could clutter the map … done smartly"):** every shopfront (town_shop / town_mw_store — Midwood 165,
Lakewood 19) has ONE state, decided as the town builds: the engine asks `town/fronts.js`' namer (set by
`storefronts/assign.js`) in build order — deterministic, the same for everyone. The first front showing a named shop IS
that shop; every later copy becomes its street's next NEW shop (`data.js` › SHOPS rows with a `list`), then a cycle of
non-shops — so no name shows twice in a town. States: **open** (a one-joke walk-in, `hours` on the world's clock — `hours.js` `worldNow()`: the sky's hour in a
Cruise day, as the 📱 shows it; the car-care row, the school-zone cameras and the shul / yeshiva use it too — + the real
weekday; Shabbos / Yom Tov from `ctx.seasons.day()` shut everything) · **closed** (outside its hours: a red card on the
door, ✋ reads its joke + "opens 6:30 am") · **soon** (papered windows + a sign that changes each real week; Midwood's east
end of Avenue M is kept as one long front for East Midwood Lanes, the bowling alley) · **lease** (FOR LEASE —
`ctx.storefronts.claim(id, { label, enter })` for ci/playershops) · **use** (saved for a feature: ci/cars' car-care row,
"BACK IN 5") · office / dentist / gone. The ONE shop room (`room.js`, code-built on the interiors engine like
places/roadrooms.js) is dressed from the row as she walks in (`dress()`): its colours, its sign, one person, a few lines,
ONE thing to do — a taste, a browse, a seat, or a 5-coin thing (a coin SINK, `garage/buy.js` › `buyExtra`). The door
cards + papered windows + FOR LEASE cards are ONE merged mesh per town (a 4-cell texture); the non-shop signs share one
plain style at a smaller size, and the sign atlas now packs at the largest scale that fits (kit.js: a bisection — Midwood
0.528, was 0.531). One foot spot is always the nearest front's door (`walkIn` only while open); a 🗺️ STREET DIRECTORY
board on each shopping street (✋ → today's hours; a tap pings the shop through a HIDDEN pin — one-joke shops never get a
pin of their own). `ctx.town.fronts` (world coords, build order). heist/bank.js' `TOWN_INTERIORS` lets the shop room play
inside a town. Data: every shop, hour and line in `storefronts/data.js`. Test `storefronts`.

**📶 Show connection (`features/netping`, ⚙️, OFF by default):** a small "📶 48 ms" pill in the top band by the coins;
it times the relay heartbeat the game already sends (`multiplayer/net.js › pingRelay()`: "pi" → the relay's "po" →
`MP.rtt`) every 10 s while it's on and online, never while ⚙️ Play online is off ("📶 offline"); amber ≥ 250 ms, red
≥ 500 ms; hidden in Dina's mode. No server change. Test `netping`.
**The notification manager** (game time): a repeated toast becomes one with a ×N count, signed numbers
sum (+5 💰 ×3 → "+15 💰"); banners show one at a time from a priority queue (`prio`; same `key` replaces), and
nothing new pops up while a dialogue line or menu is open. **The pop-up budget (ci/calm — the owner: "lesser pop
ups, especially in party mode"):** every toast has a priority — `opts.prio` 3 must-see / 2 normal / 1 flavour; without
one it's inferred: a `big` toast or money SPENT (−N 💰, 💸, a fine / bill) = 3, `red` or money earned = 2, anything else
= 1. One toast at a time on a phone-sized screen (two elsewhere). A FLAVOUR toast is dropped — never queued — when
another toast is up or waiting, when she's busy (a chase, a dialogue, any state that isn't the open road), or within
7 s of the last flavour toast (15 s when it's "quiet": in a party or with strangers' ghosts around); flavour toasts
are a little smaller on touch and shorter. While a phone call's card is up (`ctx.phone.active`) flavour toasts drop
and, on a phone, flavour banners wait (gone after 3 s). A toast within 1 s of a button press is the ANSWER to it (🎥 camera, "not
here") and counts as normal. `features/calm` feeds the budget (`H.setCalmGate(() => ({quiet, busy, chase, acted, call}))`).
Speech bubbles over OTHER people (roadevents `bubble`, foot `bubble`, banter `npcBubble`) ask `H.bubbleOk(dur)`: at
most one at a time on a phone (or when quiet), ≥ 5 s apart (10 s quiet), none in a chase, always when she just acted —
a refused bubble is still created, only hidden (`.calm-off`), so callers keep working. **On foot** (ci/calmfoot — a town on
foot reached 13 pop-ups a minute) it's ONE shared budget for every voice around her (townsfolk, Lulu's own chatter, the
yeshiva street, riders, ribbon cuttings…): one talker at a time on any screen, ≥ 8.5 s apart (14 s quiet), a speaker
more than 12 m away (foot's `bubble` passes `{ d }`) waits 5 s longer so the nearest voice wins, and a bubble and a
flavour toast (the weather, golden hour…) share one turn — a toast spends the street's speech turn, and neither lands
within 4 s of the other; the same words never show again inside 30 s and one speaker never twice inside 6 s (pass
`{ text, who }`; every helper does, anywhere, not only on foot); ✋ still makes anyone answer (`acted`). Anything ambient
that isn't a bubble asks **`ctx.calm.ambient({ text, who, d, dur })`** first (true = now, false = stay silent, never queue).
**Driving** (ci/calmdrive — a town from the car read 13–17 a minute, the highway 15–23) is the same one shared turn, town or
highway: one talker, ≥ 12 s apart while she's moving (9 s slow, 16 s quiet), flavour toasts (weather, time of day,
"X went flying") spend it too, and Lulu's own small talk (banter's prio < 3) + a town's remarks for her (all but her
arrival line) ask it; a moment that matters (prio 3, a chase, an answer to a press) still speaks. `ctx.banter.resetThrottle()`
also resets it (`H.bubbleReset`). One incident = one banner: Shomrim's chase puts up one (its first-time explainer is that
banner's small line; the cops' own banner says "called it in"), Heshy is one banner, not a toast + a banner. `acted` ignores the left
stick's menu-nav repeats (holding it forward to walk fired `up` every 0.16 s and switched the budget off on a pad). In
the calm test every pop-up carries `data-src` (`H.popSrc`: the modules on the call stack, only while the test's
sampler is on the page) and a minute over its limit fails listing them — read it to see whose line tipped it; add new
speech through these helpers, never your own DOM. **Give your toast a `prio`** when
it matters more than flavour (Ima's list ticks are 3), and don't add new overlay channels: go through `H.toast` /
`H.banner` / a bubble helper so the budget sees it. Still outside the budget: phone texts / calls (`ctx.phone.text`,
the call card), `metaToast`, law's toasts. Test: `scripts/tests3d/calm.js` (pop-ups a minute in four situations + Midwood on foot; `CALM_ONLY=foot` locally). **HUD style** (Settings → Full / Clean, `save3d.settings.hudMode`): Clean hides the score and anything
with class `hud-secondary` — mark your optional HUD chips with it. **Lulu's chatter** (Chatty / Normal /
Quiet, `save3d.settings.chatter`) is respected by banter.
Dialogue: `await say(name, text, {emoji, color})`, `await choose(name, text, [opts])` → index,
`await script([[who, text], …], {emoji: {who: "👵"}})`. While a line is open, input goes to the dialogue.

## Sets (`js/core/sets.js`)
`const set = makeSet({ light: "day"|"indoor"|"night"|"dusk", sky, fog, ground })` → `{scene, camera, add, own, show, hide, dispose}`.
`makeRoom(set, {w, d, h, floor, walls})`, `textPlane(lines, {w, h, bg, fg})`. In your state:
`enter → set.show()`, `exit → set.hide()` (or dispose), update the set camera yourself.
**`dispose()` really lets go** (ci/roomperf): it marks the scene (`scene.userData.disposed`) so the skinned people in it
leave `features/lulu`'s live budget at once (npc.js › `inDeadScene`; their bakes are freed past the 16 most recent), and frees
each skinned mesh's bone texture + each light's shadow map. Before, a few rooms in one session filled the 40-person budget and
every later room drew its people part by part (~2× the draw calls). One-by-one people are one draw each on EVERY level now —
LOW too (LOW had per-part people, so LOW rooms cost more than MEDIUM). Test `roomperf`: the 5th visit = the 1st (± 3 draws),
nothing piles up, LOW ≤ MEDIUM.
**An OUTDOOR set that follows a drive must match the world's sky:** after `set.show()` call `ctx.atmos && ctx.atmos.dress(set, { lamps: [[x, y, z]…] })` (see ctx.atmos) — never a fixed daytime preset at night or sunshine in a storm.

**🏛️ Set dressing for a walk-in room** (`features/interiors/dress.js`, ci/roomdress): `const D = dresser(rt)` → `D.cluster(name,
{ wall })` then `D.box / block / cyl / sph` (plain colours: each cluster = ONE merged vertex-coloured mesh, small enough
for the room camera to fade it; `wall: true` = hugs a wall, the camera treats it as the wall), `D.paint(key, w, h, draw)` +
`D.decal(rect, w, h, x, y, z, { ry, rx, lit })` (painted things on ONE canvas atlas per room — lettering, posters,
windows (`windowView(g, w, h, hour)`), screens; `lit` = unlit glow), `D.floor(x0, x1, z0, z1, tile, draw)` (a repeating
painted floor over the set's own), `D.pool(x, z, r)` (soft light on the floor), `D.glass`, `D.glow` / `D.glowBall`,
`D.col(x0, x1, z0, z1)` (she walks round it), then `D.finish()` → `rt.data.dress = { pieces, tier }`. `D.low` (gfx tier
low): skip the small props, keep the big shapes + the paint. Static only — no people, nothing that moves. One
`<room>-set.js` per room: the precinct (`interiors/police-set.js`), the courthouse lobby (`places/lobby-set.js`),
Courtroom 2B + the booking room (`law/setdress.js`, a plain set: it passes a tiny `host(set)`), the hospital
(`interiors/hospital-set.js`), city hall (`cityhall/hall-set.js`), the bank (`heist/bank-set.js`), the school
(`interiors/school-set.js`), the one-joke shop room (`storefronts/room-set.js`), the pizza shop + bakery (`shops/rooms-set.js`). The roadside rooms (`places/roadrooms-set.js`), the beach (`interiors/beach-set.js`), the clothing shops
(`clothes/shop-set.js`), the realtor's office (`realestate/office-set.js`). Ima's house (`decor/house-set.js`, ci/homedress: house.js draws no kit model for the kitchen's counter / stove / fridge / table / chairs — `ghost()` keeps their colliders + the usables' records —, bakes its plain shell boxes with `bakeBoxes`, and hangs the fridge collage on the usable fridge door's pivot (`fridgeArt`) so it swings with it; test `homedress`). Test `roomdress` with `ROOMDRESS_SURVEY=1` = one
picture of every room the engine can open. `D.clock(x, y, z, ry)` = the room's ONE wall clock
(features/alive's animated one, else a painted fallback); `D.hasClock()` = the set models its own.
`bakeBoxes(rt, meshes, wall)` merges a box-built room's own plain boxes into one mesh (the shop room: ~100 boxes → a few draws). Test `roomdress` (pieces on MEDIUM / LOW, every ✋ reachable, a draw budget per room,
pictures at `ROOMDRESS_QA=before|after`).

## Flow: no hard cuts (`js/core/camera.js`, `js/core/transition.js`)
The owner's rule: the game should feel like ONE continuous place — nothing pops, cuts or blinks if it can glide.
- **The FREE camera on foot** (`ctx.cam.orbit(obj, { dist, look, fov, y, auto })`, state `ctx.cam.free`): the player turns it
  (right stick = a rate, a drag = a delta; Settings › 🔃 Invert look + 🎥 Look speed `save3d.settings.lookSens`) and it STAYS;
  walking is relative to it (`ctx.foot.frameYaw`). `auto` (foot's `autoFollow`) only straightens it onto the road / street axis
  while she walks roughly "up" and it is already within ~40° of that axis — strafing, crossing, standing still: untouched.
  `free.fromCamera()` starts it from the picture on screen (foot's `beginWalk`: no swing out of the car); a frame where it
  didn't run before (a cutscene / script camera) starts a 0.45 s blend on its own, so a script's shot → walking never cuts.
  In the CAR the look is HELD (`st.lookYaw / lookPitch` stay `LOOK.hold` 1.4 s after the stick / drag lets go, then drift
  back; R3 still looks behind). `snap()` / `blend()` reset the car's look. Tuning: `LOOK` in `core/camera.js`.
- **🎥 The conversation camera** (`core/talkcam.js`, ci/talkcam): while a dialogue line is up between Lulu and a person —
  in a room (`talkRoom(room, camera, dt)`, called by the interiors engine right after its orbit rig) or on foot outdoors
  (`cam.post`, after the free rig + its glide) — the picture eases (`TALK.in` 0.5 s) to a TWO-SHOT and back. It is a
  POST-STEP: the rig keeps running untouched, the picture is blended rig → shot by a weight (an arc round her, clipped
  to the rig's own walls), so weight 0 is exactly the play camera — nothing to restore. Who: `opts.person` on the line,
  the room's talker / ✋ person, else `core/portrait.js › speaker()`'s guess; Lulu's own lines keep the conversation's
  partner, her own line alone with a \*direction\* = her 3/4 front. The shot is picked from candidates (both sides ×
  angles × distances, upright staggered in depth + higher) on a cheap score (heads in frame + above the box's top,
  walls, people in the lens / across a face / big in the foreground), then rays for the best few (room meshes; outdoors
  the meshes ≤ 9 m, gathered once a second while talking); nothing clean → an over-the-shoulder, still nothing → no talk
  cam. OUTDOORS (ci/polish6-knock) a shot is clean only if the PICTURE says so: rays to 5 points of each face (centre,
  cheeks, forehead, chin — `TALK.faceRay`) meet nothing, LEAVES COUNTING (the see-through only thins them for the
  walking camera), and leaves nearer than the pair cover ≤ 6 % of a 6 × 4 grid of rays (`TALK.fg`); once those rays
  look, the colliders' rough guesses (a crown as a cylinder, a stoop as tall as a house) only rank; and no mesh within
  `TALK.lensRoom` (22 cm) of the lens — a porch post hidden only by the near plane. No clean two-shot at
  the usual heights → the same ring higher (`liftsHigh`) → never an unclean two-shot outdoors: an over-the-shoulder, or a
  SINGLE on them from just in front of her at their eye level (`TALK.single`: a pine pressed against her at a boxed-in
  stoop), or the play camera — whichever shows THEM best. Test `lookpass2knock` (a seeded draw of doors in Midwood +
  Lakewood, both shapes, judged on the picture as drawn: clean / fallback / bad). The pair turn to each other, cheated
  toward the lens. The player's look lets go until the next talk; never in a
  car / a chase / a fugitive / a room's mini-game (`rt.mode`) / a set framing itself / Dina; reduced motion (⚙️ Calm
  screen or the OS) = a quick dip. A street chat in bubbles: `ctx.talkcam.beat(who, sec)` (who: a Person, an Object3D,
  or a spot `{ spot: true, x, z, hh }` for an instanced crowd figure). Lines from a person on screen: pass
  `{ person }` to `say` / `choose` so the camera (and the portrait) know who. `?talkcam=0` = off; tuning: `TALK`.
- **🎥 The door shot** (`features/foot/doorcam.js`, ci/camfix): getting in / out of any car through its DOOR (not the
  hurried hop) is watched from a three-quarter shot picked ONCE per beat — 8 bearings round the door × 2 heights (eye
  level, then over the roofs of the cars in the next stall), tested against foot's wall clip AND the real meshes ≤ 12 m
  round the car (Ima's house, a parked van: lines to her head, chest and knees); the clearest with the smallest swing
  from the picture on screen + toward the camera that comes next (the driveway pull-out: in front; the chase: behind)
  wins. `cam.cinematic(from, look, dt, rate, fov, { see })` cuts leaves / hedges on the line (`see`: her chest). Into the
  shot: `cam.blend(sec, focus)` — the look moves along the line between the two pictures' looks at `focus` (her), so a
  90° swing never pans her off a phone; a bad start picture (lens in her hair, her head off screen, a wall between) is a
  cut instead. Out: one eased glide (0.9 s) to the driving camera; after getting out the free camera starts at the
  shot's bearing AND height (a car in the next stall pulled the usual low pitch in to a crop). Test `camfix`.
- **🎥 Never a ghost in a room** (`features/interiors/engine.js` › `ROOMY`, ci/camfix): the near-lens see-through is for
  furniture and walls, NEVER for Lulu — in every room on the engine she stays solid. Where the walls hold the lens close
  it RISES (≤ `ROOMY.rise`, never steeper than ~40°, under the ceiling) and a cramped room (the plane's cabin) widens the
  lens (≤ `ROOMY.wide`°); while the player leaves the look alone it also eases (≤ ~50°, an over-the-shoulder offset — she
  stays seen from behind as she walks in) toward the nearest bearing with room behind her (lines from her middle AND
  both shoulders). The room camera aims nearer and at her middle (`core/camera.js` orbit with `opts.camera`), so a raised
  lens doesn't cut her feet; upright it stands back `ROOMY.port`× less than the street camera. The furniture fade keeps
  a CLEAR ZONE round her (lines ±0.45 / ±0.9 m either side of her chest + knees; a door-sized thing standing open there
  fades too, `narrow()`). `cam.open: { x0, x1, z0, z1 }` lets a room's lens step out past an open side (Ima's house and,
  since ci/lookpass3, every stranger's house + her own bought ones: `z1: 1.0`, the dollhouse cut-away front — sweepcamera
  allows the declared side). `def.cam.roomy: false` / `?roomy=0` = the old behaviour. Test `camfix` (Ima's
  3 rooms, a shop, the hotel lobby, the plane lounge, the casino floor; opacity 1, 15–52 % of the picture's height).
- **🎥 Look pass 3 — the room camera** (ci/lookpass3, `engine.js`): `PEOPLE_FADE.cover / tall` — a person nearer the lens
  than her covering > 9 % of the picture (or 45 % of its height) goes for the frame (never the one she talks to / faces);
  `NEARFADE.big` — a furniture piece filling > 5 % of the picture fades when merely nearer than her (furniture-sized
  CLUSTERS only: dress one cluster per table / shelf run, never one across the room); `WALLEASE` — stopped facing a wall
  within 1 m, the camera eases 0.62 rad toward the open side, the side picked once and held until she moves off, never by
  a door, never while the player looks round (`?wallease=0` = before). A partition merged into a room's shell can't fade —
  give it its own mesh (`userData.fadeOk = true, wallLike = false`; the shul's). Test `lookpass3roomcam`.
- **🎥 Talk shots outdoors see trees** (ci/camfix): the street two-shot's cheap score adds `cam.lineBlock(lens, face)` —
  foot's colliders (`foot/jump.js › lineBlock`: a tree's trunk, its crown — a pine's starts low —, a crown right beside
  the lens, a pole, a car at the kerb) — and tries wider bearings out toward the sidewalk (`TALK.anglesOut`, ≤ `rOut` m).
  Nothing clean: the best candidate still wins when it scores clearly better than the play camera's own picture. During
  any conversation the see-through tube runs from the lens to the MIDDLE of the pair, wide enough for both
  (`SEE.set(a, b, rFar)`, `cam.postSee / postSeeR / postSeeOn`). `?talkblock=0` = without the tree scoring.
- **Same place, another camera** (car ↔ on foot, into / out of a roadside scene): `ctx.cam.blend(sec = 0.6)` instead of
  `ctx.cam.snap()`. The rigs still jump (so the next rig is settled), but the PICTURE eases from the pose on screen to
  wherever the next rig puts it. A jump of more than 70 m is a teleport and stays a cut, so it is safe to call anywhere.
  `ctx.cam.blending` (tests). Keep `snap()` for a new run, a set → world return and anything behind a fade.
- **Another place** (a town's street grid is far from the highway; a warp to a friend): `ctx.dissolve(swap, { ms })`
  (`import { dissolve } from "…/core/transition.js"`) — the frame on screen is frozen onto an overlay, `swap()` runs
  behind it (the teleport, the district swap, even a long building frame), the overlay melts over the new picture. Only
  when the next place is READY (models loaded): a frozen frame that lasts seconds reads as a hang — a download still
  wants a real fade with a label (the town keeps its black + name card for that case).
- **Into a car:** `foot`'s `hopIn(v, { before, after })` — a 0.42 s hop into the seat, then `enterCar` + a blend;
  `before()` takes the other car off the road at the moment she lands. The courtesy shield after it sets
  `G.invSoft` (no blink; a real hit clears it).
- **Back on the road after a scene:** a rolling start (moving + shielded), never the 3-2-1 — that is for a fresh run.
- **Loading ahead:** `ctx.interiors[id].warm()` (foot calls it within 22 m of a door, heist at the bank, homes at a
  front door); a town loads from 900 m. **A warmed building is a soft cut in and out**: `ready()` → `enterInterior`
  builds the room in the same frame behind `dissolve` (`Room.loadNow`, `room.soft`), foot skips its black wash, and
  leaving melts back the same way. Not ready yet → the old emoji-on-black loading fade.
- **Music:** `setMusic` crossfades (0.7 s) and every track resumes where it left off.
- **No build hitches:** a road chunk that enters the 640 m window is built a STEP at a time (`Chunk.build` is a
  generator: the road + scenery, the bake, then one `chunk:build` listener per step; `World.update` gives it ~3 ms a
  frame — one step a frame in a `?test` run), so the worst frame is one step, not a whole chunk plus every feature's set
  pieces. A missing chunk within 300 m of her (a restart, a warp) and `world.prebuild()` build at once, as before. A
  `chunk:build` listener therefore must not assume the other listeners ran in the same frame, and `chunk.building` is
  true until the last step. `world.sliceLog = []` collects `[chunk, step, ms, name]` (a perf probe).
- **No first-sight hitches:** a model that finishes loading has its shaders compiled at once, as if it stood in the
  driving scene (`models.js` `warmShaders` → `renderer.compileAsync(model, camera, scene)`), instead of mid-frame the
  first time it is drawn. (A set with its own lights still compiles on first show; only the party lobby warms the
  whole road — `party` `warmShaders`.)
- **One world — the towns stand at the interchange:** she drives down the ramp, through the T and into Lakewood / Midwood
  with no fade, no frozen frame, no jump, and back out the same way, on foot too (Towns › Attached). A town is built in
  slices (`buildTownSteps`, ~1000+ steps of 1–3 ms) from 900 m out, so the town appears without a hitch and is in view from
  the ramp. Only a warp into a town (Free Roam) or a town whose download is late still dissolves / fades.
- **Doors you just walk through (`ci/doors`, roadmap 29):** a door's ✋ reaches across the whole doorway, from the step
  out to the kerb. A foot spot with `door: true` (or `door: { w, inn, out }`) whose `pos()` returns the town's spot WITH
  its axes (`{x, z, ux, uz, nx, nz}`, as `ctx.town.spot()` gives it) gets that strip from `features/foot`
  (`doorReach`; `ctx.foot.doorReach(at, o, p)` for features that pick the nearest of many doors — homes, real estate).
  **Every new door spot (roadside buildings too) should use `door: true`.** Test: `scripts/tests3d/doors.js` (a probe
  walked across every door's front in both towns + strangers' houses; each building entered and left; the phone ✋).
  **Inside, the same camera as outside** (stage 1, `features/interiors/engine.js` › ORBIT): every room uses the free
  on-foot rig (`ctx.cam.orbit(obj, { camera: room's camera, clip })` — same yaw / pitch / look settings / stick
  directions, run on boost), clipped to the room's box, its ceiling (`def.ceil`, default 3 m) and its big shell meshes;
  furniture-sized meshes between the lens and her fade; a chat turns it over her shoulder. **The use shot** (ci/roomcam, `useFrame` / `SHOT`): while she uses a usable (`rt.useShot`, set by features/usables, ~2.8 s; let go the moment she steps 0.6 m off) or sits, the camera swings to the side of the room with space and the fewest people and frames her + the thing (a seat: from in front, 3/4), ≥ 2.3 m back where there's room; the player's own look always wins; afterwards it eases back. A person ≤ ~1.15 m from the lens or on the line to her fades (`fadePeople`, `PEOPLE_FADE`); her own line's bubble keeps its normal size (`fx.js` › `cap`). A usable merged into a room's kit gets an empty anchor `obj` so the shot knows where it is. `def.cam` is now only a hint;
  `def.cam.fixed: true` (and any `rt.mode` mini-game) keeps the old from-above follow. **No cut** (stage 2): a spot with
  `walkIn: { id, n? }` (id = its interior) is entered by walking into the doorway — the room was warmed from ~24 m; not
  ready → the handle rattles; ready → the swap happens on that frame, no dissolve (`ctx.foot.walkingIn`). Inside, walking
  back into the room's `Spot_door` heading out leaves the same way (`def.noWalkOut` opts out) and she's back in THAT
  doorway facing the street, still walking (`ctx.foot.stepOut()`). Doors with a choice (strangers' houses, her own
  homes, counters, the impound gate) keep ✋ only.
- **A run starts in the world, and never ends in a card:** from the title the camera glides down to Lulu on foot at
  her porch (world › home street) and a knock-out puts her back on her feet beside her car (Run API › the knock-out) —
  the world keeps running through both. Test: `scripts/tests3d/home.js`.
Test: `scripts/tests3d/movement.js` + `movetouch.js` (the jump, low obstacles, the free camera + the car's held look, the
button map per device, the phone layout); `scripts/tests3d/flow.js` (the picture moves ≤ 1.5 m between two frames across a car ↔ foot change; the hop-in;
a teleport still cuts; leaving a stand-alone town is a soft cut with no black; down the ramp into an attached Lakewood and
back out: ≤ 1.5 m a frame, no fade, both towns built before the ramp in small slices, Lakewood in view before the STOP sign).

(THE RULE, the owner 2026-12-18: a door that leads into a ROOM with no choice to make is walked into — never ✋-only. A
front claimed from storefronts passes `walkIn` in its claim — as a GETTER when it follows opening hours, never a value read
once; a spot whose `pos()` slides with her gives the doorway's own frame as `walkIn.at()` (a spot with only its facing
`nx, nz` gets its width axis from it — ci/doors); a room she walks into ON FOOT from a town (or reaches from another
room) keeps the town, whatever its id — ci/doors, the owner 2026-12-21: "Exiting the wall street building teleported to
the highway": the old rule packed a stand-alone town (Manhattan, Jerusalem, Tel Aviv) away behind her and the exit put
her past its exit on the highway. `TOWN_INTERIORS` (features/heist/bank.js) now only matters for a room that opens while
she is NOT on foot there (driving, a scene). Tests `walkin` + THE DOOR SWEEP `doorsweep-*` (scripts/lib/doorsweep.js:
every door of `ctx.foot.spots()` in every world, in and out → at that door, same town, unstuck quiet).)

## Audio (`js/audio.js`)
`sfxCoin sfxCloseCall sfxBoost sfxCrash sfxBump sfxHorn(on) sfxSiren sfxFanfare sfxSelect sfxMove`,
`setMusic(url)` (a 0.7 s crossfade where the browser can set an element's volume — an iPhone can't, and there a set READS BACK for one task before it is 1 again, so audio.js never reads `el.volume`, counts its own levels, and stops every track that isn't the current one: test `music`; one kept `<audio>` per track; `musicSrc()` = what's playing; the 📻 radio uses it to tell the game's pick from its own) — reuse the 2D tracks: `../lulu.mp3 ../luludriving.mp3 ../dina.mp3 ../avigail.mp3
../parking.mp3 ../salon.mp3 ../wedding.mp3 ../prison.mp3 ../court.mp3 ../walking.mp3 ../er1.mp3 ../er2.mp3
../story-relax.mp3 ../story-electric.mp3 ../story-beach.mp3`, plus the one song that is 3D-only, `../dont-wanna-be-frum.mp3`
(“I Don't Wanna Be Frum” — Dovid Dov: the radio's 🎤 DOVID DOV FM station, `features/hustle/data.js`; a new root mp3 must also go in
`scripts/copy-web.js`'s list or the iOS app won't have it). **Dovid Dov canon:** an anonymous singer nobody can identify — and Lulu's
brother. Lulu, the family (Ima, Bubbe, Heshy) and close friends (Avigail) know and keep it quiet; strangers, DJs, billboards and town
group chats only wonder who he is. Keep new lines on the right side of that. Synthesize new SFX with WebAudio if needed
(`unlockAudio()` already happened by the time gameplay runs).

**The interface's sounds — `ui(name)`** (`js/core/uisfx.js`, ci/uisound; audit + measured table: `3d/docs/next/ci-uisound.md`).
ONE named set for menus, the phone, dialogue, the wallet, hearts, signs, doors: `move pick back next open close tick coin chaching
spend nope reward msg toast prompt sign plaque hurt heal doorIn doorOut shutter ping start pickup` — soft mallets / bells in C major
pentatonic, proper envelopes (0 at both ends), ±17 cents wander, a per-name minimum gap + ≤ 6 UI voices at once, on `uiBus`
(`UI_LEVEL` 1.8 → under the sfx bus: the loudest UI sound peaks ~7 dB under the horn). Silent before the first gesture / in a
hidden tab / while an ad holds / with Sound off (`A.uiOut()` → null, no node made). `sfxSelect` / `sfxMove` now play `pick` /
`move` (every old caller speaks it). Wired at the shared builders: hud.js (menu back, toasts ≥ prio 2, the ✋ prompt, the road sign
swap, the room plaque, hearts lost / gained, the coin count — ticks + a chime, ≥ 100 a cha-ching, a spend; a small gain right after
a gameplay `sfxCoin` stays quiet), dialog.js (`next` on a line, the choices arriving, the music dips to 0.22 under a line —
`A.duckDialog`), screens.js (pause open / close, ▶ PLAY = `start`), phone/ui.js (open / close / back), interiors (door in / out),
garage/buy.js (can't afford = `nope`), and three events (`phone:text` → msg, `pins:ping` → ping, `houseitems:add` → pickup).
A new interface moment: call `ui("…")` from its builder — don't synthesise another blip. The master has a gentle limiter
(DynamicsCompressor −6 dB, 4:1). `node scripts/uisfx-table.js` renders + measures every sound offline; test `uisound`.

**Positional audio — `A.spatial`** (`js/spatial.js`, on the core AudioContext, so Sound off mutes it).
Sounds you can LOCATE: a fixed pool of voices (`src → env → lowpass → gain → PannerNode` equalpower →
spatial bus → master), a hard cap (8 voices, 6 on phones/consoles; the quietest is stolen — loops go
virtual and come back, one-shots are dropped), distance roll-off, a "behind you" lowpass (front/back
without HRTF's cost), air absorption and a Doppler pitch shift from the distance rate. The listener
sits on the camera's axes, 75 % of the way to Lulu (`ctx.car.pos`, which follows her on foot); app.js
calls `A.spatial.update(dt, camera, focus, open)` after every render (closed = faded out: paused, a
set (`ctx.view`) on screen, skipping). Nothing allocates per frame.
```js
A.spatial.ready                                  // false until the first gesture → play/loop return null: fall back to your flat sound
A.spatial.play(kind, obj3d | {x, y, z}, { gain, rate, delay, dur, prio, key })  → handle | null   // one-shot (key: replaces the last with that key)
const h = A.spatial.loop(kind, obj3d | {x, y, z}, { gain, rate, floor, prio })   → handle | null   // looping emitter
h.set({ gain, rate, floor, kind }); h.stop(); h.alive; h.info()   // an Object3D target that leaves the scene ends it too
A.spatial.define(kind, { gen: sr => Float32Array, loop, ref, max, gain, prio, lift, doppler })   // your own sound (synthesized once, 24 kHz)
A.spatial.stopAll() · has(kind) · setMaxVoices(n) · stats() · list()
```
Kinds (defined by `features/feel/kinds.js`): `siren` `sirenYelp` `rotor` `ambulance` (loops), `whoosh`
`whooshTruck` `horn` `hornVan` `hornCop` `hornTruck` `trainHorn` `bell` `jingle` `hubcap`, `scrape` (loop).
Users: law (one siren loop per lit cruiser, `spatialSirens()`; the chopper's rotor), banter (`npcHorn(kind, vol,
beeps, obj)`), roadevents (`sfx.bell/trainHorn/jingle/honk/ambulance(…, at)`), feel (passing traffic, the
dragging bumper, the hubcap). For an ambience bed (a town square, a fountain) use `loop(kind, {x, y, z})`.
**The score — the 3D game's own music (2026-11-29):** 15 tracks in `3d/assets/music/` (written for the game; 64–80 kbps,
levelled to the root tracks; the app bundle takes the folder with `3d/assets`). `js/score.js` is the one table:
`TRACK` (chase · sneak/tiptoe · home · shops · office · bowling · terminal), `ROOM_MUSIC` (an interiors def id → its
track: the lanes, the JFK terminal, city hall / the bank / the realtor's = hold music, Ima's + her own homes, the small
shops) — the interiors engine asks `roomMusic(def)` when she walks in, so a room's music changes in that one file — and
`MOMENTS`, played by `features/hustle/score.js` (`ctx.hustle.score.state()`): **a police chase** → 'Left Lane Getaway'
replaces the plain driving / walking track (in the car only on LULU FM — a station she picked keeps playing — and on
foot) and the old track comes back when `cop:chase` ends; **a stranger's house** (`homes:enter`) → the tiptoe theme
(sneaking) or the home theme (a guest). A scene that sets its own music always wins. The other 8 tracks are the 📻
radio's songs (`features/hustle/data.js` › `SONGS`): two more on SIMCHA, two on SMOOTH, 🤠 ROUTE 9 COUNTRY 99.9 (a new
station, all its own) and 'The Dreidel Drop', which SIMCHA plays first on Chanukah (a station's `seasonal`). The radio
plays a song to its end (`A.musicLeft()`), then the next from its start (`A.restartMusic()`); the first tune-in of a
session lands on any of the station's songs. Test `score`.

**Music muffle:** `A.setMusicMuffle(0..1)` routes the music `<audio>` through a MediaElementSource → lowpass
(only once a muffle is first asked for; cheap to call every frame); `A.musicMuffleInfo()`. Feel muffles it
while Lulu is on foot. **Rain** (atmos `sfx.rainLoop(level, "car" | "foot")`): a drum on the car vs. the open-air hiss.

## Testing
**Determinism rule:** gate every RANDOM or surprise thing you add (spawned events, cameos,
patrols, popups, tutorials, daily-gift dialogs) with `ctx.enabled("<id>")`. It's always true in
the real game; in `?test` runs it's false unless the test opts in with `query: "&enable=<id>"` in
its module export. Never put a blocking modal in the title → Story Trip → playing path.
The same gate keeps a 🎉 **party** fair: during a party `ctx.enabled()` is false for the features in party's
`OFF` set (see the parity table below), so every friend's world stays identical (traffic, ramps, play's coin patterns and
billboards come from the party seed; atmos takes its clock + weather from `ctx.party`). The features that are ON
in a party are party-AWARE: what everyone sees comes from the seed, what you do is yours. Anything random you add
must check `ctx.enabled("<id>")` and, if friends could see it, take its dice from the party in a party:
**the road plan** (`features/party/plan.js`) — `ctx.party.road.claim(id, { kind: weight(A) })` at boot, then
`ctx.party.road.slot(k)` → `{ id, kind, k, s, side, key }` (at most one big thing per 200 m chunk, a pure hash of
the activity seed: build yours when `slot.id === id` and your car is near) · `ctx.party.rng(key)` (a seeded
generator) · `ctx.party.seeded(key, fn)` (Math.random seeded for SYNC code) · `ctx.party.h01(key, k)`. A car only
one player should see (a job's prop car, a responder for HER) sets `data.partyLocal` so the party's traffic sync
keeps it. Your random solo scheduler must stand down in a party (`ctx.party.active`).
The party's OFF set is now just `journey`, `dina`, `shabbos`, `ads`. `town` is on, but only **🌍 Free Roam**
(openworld) opens its exits: the town asks `ctx.openworld.partyTowns()` — no random drivers (openworld's seeded
block loops instead), townsfolk + geese + e-bikes built under `ctx.openworld.seeded()` (bikes / charging geese
then go their own way on each screen: personal).
**A special vehicle in the SHARED traffic:** `ctx.party.addTrafficKind(kind, w, on)` at boot (rides' fleet, streets'
coupe) — a hash of its own per conveyor slot, so the plain sedan / van / truck picks never move.
**Claiming a shared car** (party/index.js `claimShared`, traffic.js `claimPose`): a shared car can't stop for her,
so when she steps out in front of one (on foot, in its lane, far enough for it to stop), flags one down (✋ FLAG IT
DOWN from the shoulder / kerb), rams one (impact ≥ 5) or pulls one over in a cop car (law's 🚨 PULL OVER), she
CLAIMS it: one broadcast `"cl"` (+ `d.x.cl` for late joiners) and every screen takes it off the conveyor and brakes
it evenly onto its shoulder by the same pure formula of (claim, party clock); first claim wins. It's hers: her copy
is `data.partyClaim` + `streetsHold` (streets' carjack takes it; a flagged one also offers 🚕 HOP IN on the
passenger side — no crime); friends' copies are puppets nobody else can take. When she drives off in it it's gone
for everyone (`"j"`). Another feature's shared cars plug in with `ctx.party.claimKinds(prefix, handler)` (openworld's
town loops: `"tw:<town>:<loop>:<n>"`). Claims are a streets thing: Road Trip / Free Roam with `streets` on.

**Everything in a party, like the regular game** — a feature is one of: **shared** (the same on every screen:
a pure function of the party seed + clock, or host state), **personal** (only this player's screen runs it; what
friends need to see goes out as *presence* / snapshot extras), **seeded** (random, but from the party seed) or
**still off**. The rules for anything personal: never touch the shared traffic (party cars are `immune` and have an
`ai` — skip `c.immune` / `c.data.party` / `c.ai` cars; a local-only car you add must carry `data.local` (or be a law
unit / foot stub / jack) or the party sync deletes it), nobody loses hearts (damage is vetoed; a knock is a pratfall),
and say what you're doing with `ctx.party.presence?.({ mode, icon, label })` (an automatic presence covers driving /
on foot / an interior / the law's states / the ER / cutscenes). A scene that leaves the road (jail, the ER…) and comes
back through core's `intro` is put straight back into the party (`playing`, no 3-2-1) where it left her car.

**Party parity** (what a 🎉 party has of the solo game — keep this table current when you touch a feature):

| feature | in a party | how / why |
|---|---|---|
| comedy | **on** | The evening is a pure function of the world's clock: the same comic, line and laugh for everybody in the room, 0 messages. A player at the microphone rides in her room bits (which joke, how it went); the others' comic waits, the words are on every phone. Hers alone: the bill, the pay, her heckles. |
| broadway | **on** | The timetable, every actor, line, mishap and the audience are pure functions of the shared clock + the performance's number: friends in the house see the same second, 0 messages. Their seats + poses travel as any room's (together); two never get one seat. A lotto win = one party broadcast (`bwt`, once). In the show or in the finale's line she is drawn on every other phone from the same score: a room's own pose bits (`def.shareBits` / `mate`, `friends.js`: which part, out of step, the hook), 0 messages, late-comers too. Hers alone: strikes. |
| timessq | **on** | Screens, crowd, news band and the ball are pure functions of the world's clock: friends see the same picture, the same people and count the same second. 0 messages. Hers alone: what she says. |
| adspend | **on** | The companies on the screens are a function of the world's clock + the shared tape: 0 messages. Players' ads: the relay's `/ads/*` (`WORLD.ads`; a list ≤ every 5 min near the square, one write a purchase); with it off, hers is on her own phone. Hers alone: the coins, the figures, Mordy's talk. |
| qtrain | **on** (each her own ride; one departure = one car) | The timetable is the world clock's; friends who get on the same Q share the car (`SHARED.manhattanQ`) on different seats and meet on Broadway like in any town. 0 new messages. |
| landmarks | **on** (the same for everyone) | Fixed lap metres + the train on the world clock: 0 messages. Colliders are the same on every screen; the tunnel's light + echo are each player's own |
| highwaylook | **on** (the same for everyone) | Scenery only: the roadside is seeded by the lap metre (its own stream), the ground + road detail are shaders; every player and friend sees the same farms, fields and billboards. 0 messages. |
| roadevents | **seeded** (Road Trip, 🌍 Free Roam; Race / Dash / Tag: hazards only) | `roadevents/party.js`: big set pieces (🍦 stand, 🍔 drive-thru, ⛽ station + nitro cans) from the road plan, small ones (cones, puddles, potholes, animals, strollers, hitchhikers) from per-chunk sub-slots — the same s on every screen, each screen builds its own copy; rewards personal. Off: anything that drives (ambulance, buses, ice-cream truck, drunk / texting drivers, steamroller, fender benders) or must stop the traffic (toll, train, parade, crossing guards, work zones) — party traffic is a pure function of the clock |
| cameos | **seeded** + personal scenes | `cameos/party.js`: Avigail on foot, Chez Fabio, Heshy's pool, an uncle, the sasquatch from the road plan, their verge spot from `ctx.party.seeded`; the porch / salon scenes are YOUR states (no pause — friends keep driving); two friends at one cameo each get their own copy. Off: Avigail's coupe (it drives); the crash aftermath (no wrecks in a party) |
| world | **shared constants**, personal pull-in | Gas 'n' Go / the Lookout / driveways are fixed spots (`where("party")`); a Road Trip has no driveways from Bubbe's on; the visit beat is yours. The start at home on foot is solo only (`wantsDeparture`: a party keeps its own grid start) |
| accounts 🪪 | **on** (personal) | Her username is the party's name for her (party `nameOf`); every member's game sends its name ticket in the snapshot extras (`x.un`, bound to the party room + relay id) and the others ask the server for the name — shown even with ⚙️ other players' names off (people she plays with). Friend requests / the server list work the same in a party. |
| friends 👯 | **on** (personal) | The list, the doorbell and ▶ Join work the same in a party (a JOIN answers with the party's own code); 👯 › a friend → ➕ Add as a friend (`x.fr`, `x.fid` marks who's already on your list). Since ci/accounts the list, requests and blocks are also on the server (`friends/server.js`). |
| careers 💼 | **personal** (solo + 🌍 Free Roam) | Her roles, exams, pay and calls are hers (`f.careers`, the day's ledger in earn's save); a shift's calls are seeded by her and placed at her town's doors; never in a party's lobby activity (`canShift` › party). A friend sees her uniform — the drawn cap + badge / stethoscope + bag included (clothes' `x.ot`: the `acc` piece's shape is registered on every screen) — and the caller of the call she's on as a puppet (`ctx.mp.showMine("career_<cast>")`, a field on her update). 0 messages. Not sent: the props and the gestures of a call (hers and his). The farmer: her work poses ride on her foot code (0 messages), her beds go out as one `farmer` event (12 beds ≤ 24 characters; ≤ 1 per 30 s, ~2–6 a visit) and a guest's crops are drawn on the beds she isn't using; her crates, the tools and the water aren't sent. The clerk: other players in City Hall see her behind the glass in her lanyard (her own update); the line at her window is hers alone, not sent. The lawyer: a hearing is a set scene (places' `placesHearing`), hers alone like every 2B hearing; friends see her blazer in the lobby, and her case (either side) rides in `x.da`: a friend in that courthouse's lobby can watch it from the 2B doors (`dawatch.js`). The family: her tracksuit + shades are her outfit; a round's shopkeeper is the call's puppet (0 messages); the heat and any warrant are hers. 🗳️ The election (stage 4): without the relay it is HER town's election (her lawn signs, posters, rally, count and office are drawn for her; a friend sees her rosette / chain of office — her outfit — and a door call's resident as the usual puppet, 0 messages); the world's one-mayor-per-town is `server/civic.mjs` (`WORLD.civic`, off until the owner says deploy). Never in a party's lobby activity (the rounds are shifts: `canShift`). ⚖️ Player law (stage 5): in a group her mark / an ask / a reply ride her snapshot (`x.pl`, a few bytes, only while the relay's `WORLD.plaw` is on); in the shared world `plm` / `pla` / `plr` reliable events (≤ 6 an hour); every heavy action is decided on the target's own device. 🕴️ The blocks (stage 6): hers alone (her save); the shopkeeper at the door is a local figure. |
| corporate 🏢 | **personal** (solo + 🌍 Free Roam) | The office's people follow core/daytime's hour (0 messages: the same room on a friend's screen); she is seen at the counter / the board / the table as her own figure in the shared room (together's `SHARED.corpOffice`, one copy a company; her board work rides the room's cast field as codes: `share.js`), in the office lanyard (a drawn clothes piece). Her job, shift, notes, supervision and the books' effects are hers (`lulu3dSave.corporate`, careers' `f.careers`); a company's base books are seeded by the world's day (the same everywhere). Not sent: the visitors of a shift, the calendar / board pictures. A shared, world-wide company (one CEO, one books) is a later relay step (plan §1). |
| finance 💹 | **personal** (solo + 🌍 Free Roam) | Her desk work is hers (not sent); a friend in the same bank lobby sees her figure where she stands. Not offered in a party game. |
| onegame 🎮 | **solo only** | The 🧳 suitcase, the 🅿️ rest-area booth (+ its attendant), ✋ Play as Dina, Ima's Friday rush at the door and the 📱 Jobs card all hide in a party (`solo()`; journey, dina and shabbos are in the party's `OFF` set anyway). ▶ PLAY / 👯 Friends on the title are unchanged by a party |
| fresh 🔄 | **on** (personal) | ▶ PLAY's version check runs on the title before any run, the same in or out of a party; a stale tab reloads into the game on its own, nobody else is touched. |
| hustle | **seeded** markers, personal jobs | `hustle/party.js`: ☎️ payphones + 📋 boards from the road plan; taking one, the riders, props, pay are yours; my 📱 still rings at random (nobody else hears it); 💼 Jobs app on the party highway; the getaway only when the party has the law on. "Follow that car" is a `partyLocal` car |
| community | **seeded** in a 🌍 Free Roam town, personal help | `community/party.js`: org cruisers on openworld's block loops (pure f(seed, loop, clock)); roadside scenes in 50 s windows of the party clock (kind, kerb, call-in time seeded); the Bais Yaakov line on the party clock; 📞 Phone calls + help visits are yours (local responders); Shomrim chases only with the law on in the party (local cars; a loop cruiser never leaves its loop). Off: highway sightings (the party's highway traffic is the seeded conveyor) |
| memory | **personal** | grudges, notoriety, the log, texts + recognition lines record / play in a party; grudge cars + WANTED billboards wait for a solo run (a local car in shared traffic / a roadside reservation on one screen) |
| banter | **personal** | Lulu's lines (+ a party opener); NPC reactions skip party cars (they're `ai`); billboards are the party's (seeded); banter's random sidewalk walkers stay out (roadevents' are seeded) |
| meta | **personal** | stats, quests, badges, streak record in a party; a party run is banked (`endRun("party")` once → run:end); no first-drive tutorial with friends |
| shabbos | **off** | the Rush owns the run's goal + sky (`G.mode = "shabbos"`, `G.atmosClock` = the deadline); in a party both belong to the party (the activity, `ctx.party.atmosClock`), so one player's rush would split the sky. A party-wide 🕯️ rush would be its own lobby activity (`addActivity`: a seeded deadline on the party clock, the shops from the road plan, a group candle-lighting at Bubbe's) — not built yet (its shops / timer / sky / ending are all solo-shaped: not a cheap port) |
| day 📝 | **off** | Ima's list belongs to a solo Cruise that starts at home (world's home start is solo; `day` also checks `ctx.party.active`). A party version would be a shared list for the group from the party seed — not built |
| journey | **off** (Road Trip borrows Bubbe's) | Story mode is one player's chapters, stop scenes, calls and G.mode; the 🏡 Road Trip already drives to the journey's stop 0 (Bubbe's house, built in every mode) with a group arrival |
| dina | **off** | Dina's mode is its own world from the title (bus, house, minigames), not the road |
| foot 🚶 | **personal** | Get out & walk on a 🏡 Road Trip / 🌍 Free Roam (not mid-Race / Dash / Cop Tag: `G.arrived`). Her pose is published as HER (`d.p` = her position / velocity / facing, `d.x.f` = [anim, look]) → friends draw a walking Lulu (hair, jumpsuit / disguise, roll · slide · vault · knocked flat · busk · wave); her parked car `d.x.pc`. Peds, animals, parked cars to hotwire, the booth, Avigail, the foot cop are her personal props; no cars spawn behind her (the shared traffic is the party's). Shared traffic + friends' cars knock her flat (no heart); two walkers step aside. |
| interiors 🏠 | **shared room**, personal scripts | Two friends who walk in the same door (the bar / school / hospital / precinct / beach) are in the same room and see each other walk, sit, dance, emote (features/together `rooms.js`: `d.x.in`); the bartender, the cell, the coffee, every reward / bill run on each screen for its own player only. Friends outside get presence "🍺 in The Thirsty Scholar" + her nametag over the door (`d.x.at` / `d.x.dr`), see her step in through the door, and the 📱 map / pointers point at it. The bank (heist) stays personal + shut in a party |
| homes 🏠 | **seeded** crowd in a 🌍 Free Roam town · **personal** houses (the scene inside is **seeded**: house + the host's day + the shared clock — friends at one door see the same household doing the same thing; while she's inside, `d.x.hs` = [door id, scene id] (a few bytes, removed on the way out) so a friend who follows later adopts that scene; jobs, pay, catches are each screen's own) | the crowd's layout (who stands on which porch, the walkers' starting streets) is built under `ctx.openworld.seeded("<town>:crowd")` — the same on every screen; walkers' corner choices and every reaction (wave, gossip, scatter, honk) are local, so nothing is synced; no delivery e-bikes (they'd ride through the shared traffic). A house is a **shared room** (features/together): friends in the same house see each other; at a door a friend is behind, the menu offers 👯 Join <name> inside (in as a guest). Residents, view cones, loot, the call-in / foot chase stay each player's own (a friend can't get you spotted or reported); friends outside get presence "🏠 in the Goldbergs' house" + her nametag over the door |
| law 🔗 partners (`law/crew.js`) | **personal**, joined into a **crew** by the host | Friends seen breaking the law together (≤ 8 s, ≤ 45 m, same zone) or who all asked (`ctx.law.crew.partners`) share ONE wanted level, LOST 'EM only when all are out of sight, split up = the cops pick one; caught together (≤ 20 s, or ✋ GIVE YOURSELF UP beside her) → the same precinct, the same cell on every screen (partners drawn, emotes, one court clock), co-defendants in court, break out together / spring her from the door, out of the door side by side; any friend can bail a friend out at the precinct desk from her OWN wallet. A screen only joins a crew while its own player is in trouble; every coin / verdict on the player's own screen (solo rules). See Partners in crime |
| partners 🔗 (crimes for two) | **personal**, friends' parts by broadcast | Double dare · flag & grab · ring & sneak · getaway peels — each player does her own part on her own screen; a fixed pot split, each share paid + capped on its own screen; party only (Free Roam / Road Trip), never in Dina's mode or solo. See Crimes for two |
| parking 🅿️ | **on with friends in her world** (🌍 Free Roam's light roam), **off** in a party game | One at a time: her run rides on her update as `d.x.pk` ([course, level, stars, lives, best today, on-course]); a friend's START box on that course waits for her turn, their attendant calls her level, her level's two bay cars are drawn on their course, the group's best today on the chip; her car is drawn (party publish mode 3 while she parks). Strangers: `showMine("park_car")`. Each run pays its own player; nothing on the relay. Refael's valet: personal (the waiting trade-in is a `showMine` puppet). |
| crime 🦹 (town crimes) | **off** (solo only) | Her own town crimes (🛒 cart, 🚶‍♀️ jaywalking, 🅿️ double-parking, 🏷️ tags, 🐟 herring, 🌬️ air), the street's (🥄 cups, ⌚ watches, 📦 porch pirate) and the corruption (🧾 Malka, 👀 crooked moments, 🕵️ I.A.) are solo; with friends the crimes are `partners`' crimes for two. A party would need: the cart / the props seeded per town (they already are — fixed spots), each player's own pay on her own screen (already), a remote Lulu sitting in a cart (`d.x`). See Town crimes |
| law 🚓 | **personal** | Her own traps / patrols / chases (cops are local cars, never crash a shared car — a cruiser that hits one bounces off). Friends see up to 3 lit cruisers on her tail as puppets (`d.x.cp`) + her stars on the nametag (`d.x.ws`). Arrest / jail / court are personal (presence 🚔 / ⚖️). In a town (features/places) the arrest → precinct → court plays in THAT town and she reappears on foot at the precinct / courthouse door — friends just see her puppet come back there; arrested on the highway in a party she's released on the highway as before (no warp into a town away from her friends). Stands down in a Race / Dash / Cop Tag and during any 🌍 game she plays (🚓 Cops & Robbers has its own cop): `law/index.js partyStandDown`. |
| streets 🔑 | **on**: seeded props + booths · personal heat · carjack via a **claim** | Carjack like solo: she steps in front of / flags down / rams a SHARED car → it's **claimed** (pulls over the same way on every screen, see above) → she jacks it (or 🚕 hops in, if she flagged it) → `ctx.party.claimTraffic(car)`: gone for everyone (`"j"` + `d.x.jk`, never re-added), friends see her ride's model (`d.x.v`); a passing car can still be jacked on the move. Town loop minivans + the school bus (Free Roam) the same way. Solo, every town driver is jackable (once it's stopped). Hotwiring a parked car on the shoulder: foot's personal parked cars. Props: per chunk from `ctx.party.rng("streets:props:" + k)` (identical on every screen); smashing is personal, a FRIEND's car ploughing through one smashes it on my screen too (cosmetic, no bill). 🎨 Paint & Pray booths: from the road plan (`road.claim("streets", {paint})`, planned ~1.4 km ahead), the drive-through personal (presence 🎨). Roadblocks: personal (`partyLocal` cruisers on the SHOULDERS + spikes across her lanes — never parked in a lane the shared traffic drives). 🔧 Shmuel's calls: personal (the wanted car is a `partyLocal` car riding a gap in the conveyor at lane speed; step in front of it to stop it). Sports coupes join the shared traffic. Her empty car coasting into a shared car only spins itself. |
| rides 🚓🚑🍦 | **on**: fleet **seeded** · personal jobs | The taxi / ambulance / ice-cream truck / bus fleet rides the SHARED traffic (`ctx.party.addTrafficKind`: the same ambulance at the same place for everyone) — claim / jack it like any shared car. Handling, horn, trick per ride; siren / air-horn yields only move local cars (shared ones have an `ai`); the 🚨 pull-over CLAIMS the shared car ahead (it pulls over on every screen; a car she already claimed counts too); dispatch, patients, ice-cream kids, bus riders are her personal props. |
| feel (damage) | personal | Hearts are never lost in a party, so there are no dents to show (nothing published). |
| life 🍃 | **on** (local + cosmetic) | Footsteps, puddles, wind / leaves / flyers / leaf piles and the neighbourhood sounds are drawn and played on each screen only — nothing is published, nothing touches shared traffic. Puddle + pile SITES are hashed from the town's plan, so every friend has the same puddles and piles in the same gutters; the water level follows the weather (the party's shared sky in a party). A kicked pile / a soaked townsperson is personal. Round 2: the chimneys / manholes / vents / pigeon perches are hashed from the town's build too (the same for every friend; chimney smoke follows each device's date); a scatter, an alarm, a smelled vent are personal; a friend walking near her gets footsteps from `ctx.party.remoteCar(uid)` (read-only, nothing sent). Round 3: which houses light up when, the TV windows and bedtime are hashed from the town's build (the same order for every friend; each lights on its own sky — a party's shared clock); breath, the tailpipe, dawn mist, a hotwire's alarm and the radio's weather line are personal (a friend near her breathes too, read from `remoteCar`). Off in Dina's mode |
| moves 🏁 | personal | On already (skill, not chance); roll / slide / vault show on her walker. The JUMP (foot) too: `d.x.f` = [anim 10 = in the air, look, her feet's height in dm] — friends' walker rises with her (a jump, up on a bench / a car roof), eased between the ~10 Hz snapshots. |
| cardoors 🚪 | **on** (visible to everyone near) | Her door is drawn on other screens with no new message: foot code 8 (d.f / d.x.f) during the door beat → a stand-in of her car with its door swinging as she steps out, her car's door shutting as she gets in (strangers: ghosts.js; friends: party/remote.js). |
| openworld 🌍 | shared | (see Open world) · games start as an **invitation** (host state `g.ph = "in"`: the starter in, friends opt in by coming to the spot / the chip / 📱 👯 Join, ≤ 15 s) — nobody is warped or held unless they opted in · 🕹️ / 📋 **game spots** in each town (`spots.js`): personal props (built from `ctx.town.spot`, the same place on every screen); the invitation itself is host state |
| multiplayer 🌐 (EVERYONE) | **on** in 🌍 Free Roam · hidden in lobby activities | Strangers stay ghosts around the group (their own `d.w` places, no collision, flood-guarded); party members tag `d.pt` and are drawn once, by the party. In a race / dash / cop tag / road trip strangers aren't drawn and don't see you (`"~"`). The emote wheel there is the party's |
| emotes 👋 (party/emotes.js) | **personal**, friends SEE them | 8 gestures + fixed phrases (no free text). My `d.x.e = [slot, seq]` while one plays → friends' walker poses (core/people.js) / their car's arm + bubble + emoji. Combos (two gestures at each other ≤ 14 m, ≤ 3 s) and greetings (passing ≤ 9 m, 1 per friend per 90 s) are worked out on each screen from what it saw — nothing extra on the wire, cosmetic only, no coins. Never moves / blocks / holds anyone |
| native (ads) | **off** | `ads` is in party's OFF set and `ads.js` also checks `ctx.party.active`: no interstitial, no 📺 rewarded button with friends (haptics stay — they're personal) |
| exits 🅿️ | **seeded** rest areas · personal visit | Planned from fixed data + the party seed only (never the reserved road): a 🏡 Road Trip gets one on the way to Bubbe's (s = 2350 + seeded 0–400, slid clear of the places), 🌍 Free Roam one after ~every other interchange (`h01("exits:rest", E) < 0.55` → at E + 1600, snug between that exit's ramp and the next one's mile sign); the road plan keeps its big things off them (plan.js `busyAt`). Pulling in, walking the lot, the pumps / Mendel's bays, food, souvenirs: personal; friends see presence "⛽ at the <name>". The town's interchanges are planned from s = 0 from fixed data only (the places' constant spots), so every friend's ramps land on the same metre. No town exits on a Road Trip (towns are Free Roam's: a zone change needs the activity's frame / show / pose hooks, which only 🌍 Free Roam has) |
| town 🏘️ | **on** in 🌍 Free Roam towns | Attached towns stand where `placeAt(def, exitS, k)` puts them — a pure function of the exit's s (planned from fixed data) and the seeded highway, so every friend's Lakewood is on the same metre; a warp / late join into a friend's town enters that same placement (`enter({town, exitS})`), built at once behind the dissolve. Seeded block-loop traffic (openworld), seeded townsfolk / geese / e-bike starts; stop signs, speed bumps, one-way streets, gossip, the 🗞️ Kvetch app, geese charging HER, the e-bikes' rides: personal. Loop minivans / the school bus can be claimed + jacked (above). The kerbside parked cars are the same on every screen (built from the town data); shoving one (its alarm) and hotwiring one off the kerb are personal — it's gone only from her own kerb, friends see her drive off in it. Exits: the interchange (ramps, T-junctions, gas station) is built from the exit's s, so it's identical for everyone. |
| places 🏛️ | **personal** (the buildings are **shared** town data) | The precinct / courthouse / hospital stand in every friend's town (seeded data, same metre). Walking in works in a party's 🌍 Free Roam (`canWalkIn`; still off in a lobby activity, and the bank stays shut): the lobbies are shared rooms (features/together — friends inside see each other; the clerk, the desk cop, the receptionist run on each screen for its own player). Being taken there is personal: in a town she's booked / tried / treated in THAT town and reappears at its door (friends see her puppet leave and come back at the door; presence as law / cameos give it); on the highway with friends the same nearest-place rule as solo (each friend rides her own run since ci/friends stage 1 — her nearest place by her own lap metre; partners caught together are close and share it, bar a tie right at a midpoint). Nothing breaks for friends; no shared traffic is touched (the arrival cruiser is a plain clone). Shloime's hearings (Lakewood's Courtroom 2B) are **solo only** — in a party 2B stays locked (a set scene, not shared); Abba as her lawyer in Midwood is just her own trial's words. |
| shul 🕍 | **shared room** (the clock + calendar are the host's day) | `shul` is in `together/rooms.js` SHARED (the door tells two copies apart, like the bar): friends in a party's 🌍 Free Roam who walk into the same shul see each other (the women's section, the lobby, the kiddush room) with nametags; each screen runs its OWN gabbai / rebbetzin / candy man (a friend is a visitor nobody reacts to). The lollipop is each player's own (once per real day, in their own save, pays nothing). Strangers are never inside. What's on follows `ctx.seasons.day()` (the host's day in a party). Off in a lobby activity and in Dina's mode (the door's `canWalkIn`). |
| yeshiva 🎓 | **shared room** · street life **personal** | `yeshiva` is in `together/rooms.js` SHARED (one big yeshiva in Lakewood): friends in a party's 🌍 Free Roam who walk in see each other in the lobby / beis. Each screen runs its OWN reaction wave, mashgiach and cast (a friend is a visitor nobody reacts to — the wave follows the player on that screen). L.S.D. (the staring), Mrs. Weiss's lunch and the OTD guys are local, cosmetic, per screen (they're the town's own people; `features/yeshiva/street.js`). Off in a lobby activity and in Dina's mode (the door's `canWalkIn`). |
| sem 🍋 | **personal** (the campus is the same scenery for everyone) | `semMain` / `semDorm` are solo rooms (not in `together/rooms.js`); her enrolment, bunk, curfew and chessed are her own save; behind its switch. 0 messages. |
| heist 🏦 | **personal** bits on · robberies + her own heist **off** | ON in a 🏡 Road Trip / 🌍 Free Roam run (never while a party game — race / dash / tag / a Free Roam game she's in — is on: `heist/common.js` `partyFree()`), gated per kind by `live(what)`: the cops' 🕸️ stun net + spike strip in a chase of HER OWN (law is personal; her car only, nothing touches the traffic), the 🛵 moped snatcher (a scene prop, never in the traffic; her wallet, capped + refundable) and the 🚗 thief at her parked car (foot's local stub, `footStub`). Friends see none of it (no presence needed: she's just stopped / on foot / in a chase, which presence already shows). **Still off:** Lulu's own SOLO heist (`live("job")`; in a party the vault offers the crew job instead). **Robberies are ON in a party's 🌍 Free Roam TOWNS** (ci/bankfriends stage 2, `heist/party.js`): one at a time across the party, on the screen whose scheduler drew it (it owns the robber, the getaway car — a local town driver — and the cops) and published in `d.x.rb = [id, phase 1 run · 2 flee · 3 foiled · 4 away, robber x/z ×10, car x/z ×10, car h ×1000, prop]`; friends in that town draw it (the getaway car is SOLID on their screen — a collider actor), get the same chip + beacon, and can RAM it / BOX IT IN / ✋ TACKLE the robber — their screen broadcasts `hk` AND keeps it ~5 s in its own snapshot (`d.x.hk = [owner, id, how, seq]` — a one-off broadcast can be missed by a slow screen), and the OWNER counts it (each once, re-checked every frame for ~2 s: their pose reaches it a beat late) only if it sees that friend's car / walker right there; the owner's foil goes to the party HOST (`hfo` reliable event), which checks it (a new id, members only, ≤ the solo maximum pay, ≤ `PAY_CAP` 3 paying foils per player a party session) and broadcasts the shares (`hfa` — only the host's counts): the solo pay SPLIT among the crew (helpers + friends within 60 m, ≤ 4; each ≥ 5, rounded to 5), never multiplied. Still solo: the highway Quik-Mart robbery (it reserves roadside space). **THE BANK JOB WITH FRIENDS** (stage 3, `heist/crew.js`): in the shared lobby ✋ at the vault → "💰 Plan a job with the crew" + a plan: that friend LEADS; an INVITATION is open 20 s (friends in the lobby: "💰 Join <leader>'s job" at the vault — opt-in, nobody dragged; joining needs your OWN one-a-run + cooldown to allow it); at GO the roles by join order — 🔓 THE VAULT (the leader, at the vault), 🗣️ THE TALKER (a ridiculous story at the teller's window), 🏎️ THE DRIVER (out to your car, pull up out front), 👀 THE LOOKOUT (by the guard) — one ✋ each; all done (or 45 s) → THE ALARM: the crew is out of the lobby and the law chases them TOGETHER — each member's screen asked for the partnership when the job went in (`ctx.law.crew.partners(crew, "BANK ROBBERY")`, features/law's 🔗 partners in crime), so the getaway is one crew wanted level (`ctx.law.crew.wanted(stars)`: caught together → the same precinct, the same cell, one court; coins / charges / verdicts each player's own); where law has its one call `ctx.law.partners.crime({ id, crew, charge, heat, msg })` (ci/partners) the alarm uses that instead on each member's screen (a foot cop at once on foot; its `law:crew` { id, uid, result } is her result); no crew formed (a friend left) → her own chase as solo (`law.startChase` in a car, a cop on foot after 6 s walking). Nets / strips as usual; friends can pile into one car — a passenger gets the driver's result (and features/partners' 🍌 peels). Results from each screen (`hjx`): shook them = ok, `law:arrest` = busted (in town → the precinct, out of its door — features/places). The leader asks the HOST (`hjo`) once with the solo take (the town's base × the plan + heat); the host checks it (members, ≤ `MAX_TAKE` 715, one paying crew job per friend a session) and broadcasts the shares (`hja`, host-only): the take SPLIT among the ones who got away (caught = 0). Taking part spends each friend's own heist (one a run + the cooldown). The leader leaving calls it off for everyone (no pay; chases stay personal). Wire: the leader's `d.x.hj`, broadcasts `hjin` / `hjd` / `hjx` / `hja`, reliable `hjo`. **The bank's lobby is OPEN in a party's 🌍 Free Roam** (`bank.js door()`, ci/bankfriends stage 1): a shared room (features/together, one lobby per town copy) — the teller, the line, the napping guard and the lollipop run on each screen for its own player. A party version would need: robberies from the road plan (`ctx.party.road.claim("heist", …)` for the highway Quik-Mart + a seeded getaway route — a `partyLocal` car riding a gap in the shared traffic like streets' chop target, or a seeded loop car like openworld's in a town), the foil credited to whoever stops it first (a host-validated event, like openworld's `owb`), and a co-op heist as its own lobby activity (`addActivity`: one driver, friends as lookouts, the chase personal to the driver). Test: `partyheist` |
| underworld 😈 | **pickpocket** on · the rest **off** | ON in a 🏡 Road Trip / 🌍 Free Roam run (no party game on — `underworld/common.js` `partyFree()`), gated per kind by `live(what)`: only the 🫳 pickpocket on foot (a scene prop; her own wallet, the take capped and always coming home; her rivals, the Shomrim who jog after him and his mother's text are all hers). Friends see nothing of it (she's just on foot). `why()` answers "party" while she drives and `spawn()` refuses a bad-guy car. **Still off:** the road-rager / gang car (a local car in the SHARED traffic, one screen only), Krupnik's cruiser + Velvel's shack (they reserve roadside space), the Fixer's jobs and the street's heat. A party version would need: the road-rager / gang car as `ctx.party.road` slots (seeded kind + s, a pure f(clock) tail behind the party's leader or a `partyLocal` car only HER screen draws, with friends seeing it as presence), Krupnik's / Velvel's pull-ins as seeded road-plan places (like hustle's payphones), the Fixer's jobs through hustle's party path (`partyLocal` props), heat kept personal, and the pickpocket as a personal foot prop. Test: `partyheist` (the pickpocket) |
| seasons 🕎 | **shared** (the HOST's day) | Every player publishes its own day in `d.x.cal` (`{ f: a preview \| null, t: local "YYYY-MM-DDTHH:MM" }`, `seasons/party.js`); everyone dresses the world for the host's (a guest dresses nothing until it's known — no flicker from one holiday to another). Every placement is a hash of the place (road chunk index + world seed, town + house index), never Math.random, so the same house has the same menorah on every screen. The parade's march and the people of the day (lulav walkers, the dancers, Tashlich…) stand in the same places on every screen; their animation is each screen's own (not synced). The Purim music van is solo-only (it's a town driver; a party town's traffic is the party's seeded loops). The ✋ stall treat, Ima's note and Lulu's line are personal (the treat's coins capped per real day on each device). Test: `seasons` (two real pages: the host's Purim wins over the guest's own Chanukah) |
| shops 🛍️ | **on**, personal | The places are seeded town data (the same lot, the same metre on every screen). In 🌍 Free Roam she can walk up and buy (`canShop`: not in a lobby activity); every purchase is her own wallet + save; driving a car she owns off the lot works. The test drive is solo-only (it swaps her car under her for a minute). Uncle Refael / the keepers / Shmerel's van run on each screen. The walk-in pizza shop + bakery are SHARED rooms (together/rooms.js — one per town: friends inside see each other); the one-a-run snack is each player's own. Her garage at home: solo (a party starts at the grid). |
| together 👯 (friend finder + same car) | **personal**, reads what friends already publish | The 📱 🗺️ Map (friends' dots, a destination beam), ≤ 3 edge pointers, 🧭 switch — all from the party's existing snapshots (`d.w` / the flat frame, `d.x.z`, `d.x.ex`, `d.x.at`, `d.x.pc`, `d.x.pr`) + `d.x.dr` (the door I'm in by). Party members only — never a stranger. No coins |
| unstuck 🆘 | **personal** · refused in a party game / race | The rescue only moves HER (friends see her appear at the new spot through the normal position sync, `ctx.party.respawned()`); a passenger's 🆘 = hop out beside the friend's car (`ctx.openworld.hopOut`) — the driver isn't moved. Refused while she plays a 🌍 game (`openworld.game.ph === "go"` with her in `ps`) or a race (`party.activity.k === "race"`): a reset would be a free shortcut. The automatic rescue still runs there (it only ever puts her at the nearest spot — no gain). Test: `unstuck2` (two pages) |
| airport ✈️ | **on** in a 🌍 Free Roam | Since `ci/exits2` the towns' interchanges keep out of the airport's zones (both from fixed data), so every friend plans it at the same metre: the placement is a pure function of fixed data (the same metre on every screen — tested), the planes are a pure function of the party clock (shared), the doors / the fence joke are personal props; the kerb taxis + shuttles are personal props in a party but, online with no group, run on the WORLD CLOCK (`kerbclock.js`, ci/jfkkerb: the same kerb for strangers, a taken one gone for everyone via one `jfkveh` event), presence "✈️ at JFK" over her car / walker in the landside |
| decor 🛋️ | **visits** on · decorating **off** | In 🌍 Free Roam (`canEnter()`) ✋ GO INSIDE works with friends — the house is right by the party's start: the first friend inside hosts the visit and everyone who comes in after sees THEIR decorations (`d.x.dc`), all of them see each other (features/together). Decorating stays hers alone: in a party the porch, mailbox and yard ✋ spots don't show, the inside slots have no picker, `buy` / `place` refuse (`why: "party"`). Outside, each screen still shows its own player's decorations (her copy of the home street) |
| realestate 🏘️ | **personal homes, shared ownership** (🌍 Free Roam only) | Every home's address / price / today's listing is a pure function of the town data + the device's date. In a party the market, the office, the bank's mortgage desk, viewings and buying work only in 🌍 Free Roam (`locked()`: a lobby activity / a race keeps it shut). Each player publishes the homes they own IN THE TOWN THEY'RE IN as `d.x.re` (`["l178,240,<minute bought>", …]`, the ≤ 10 nearest to her) — `party.js` turns friends' lists into a registry SOURCE: a friend's home is never listed and can't be claimed, gets a mailbox in that friend's colour, and ✋ at its door says whose it is / 👯 JOIN <name> INSIDE when they're in (features/together `SHARED.realestateHouse` — the room's instance is the house id; a viewing stays personal). Visitors look, nobody redecorates in a party (like decor), no coins move. A double booking (two friends signed one home at once): the earlier purchase keeps it, the other gets every coin back + a text. Mortgage payments, rent and tenants are each player's own. Strangers never publish / see any of it. Test: `realestatefriends` (two pages). |
| airport ✈️ terminal | **shared room**, personal scripts | The JFK terminal hall is `SHARED.terminal` (one instance, "jfk"): friends in a 🌍 Free Roam party who walk in see each other walk, sit (the gate seats) and emote; presence "✈️ in the JFK terminal". Everything else in the hall is each screen's own: the crowd, the check-in / bag / security gags, the snacks (each pays her own, capped per run), the planes. The law inside is personal: walked in wanted, the guard + Rex slow her, but the real cops only come in solo. Strangers are never inside. Not enterable mid-chase; with friends only in 🌍 Free Roam (`canEnter()`). |
| airport ✈️ stage 3 (taxi runs, the lost suitcase, Dovid Dov) | **personal**; Dovid Dov **solo only** | 🚕 A JFK taxi run is a personal hustle job, and it is only offered where stage 1's airport is — stage 1 is off in a party for now, so `taxiWhy()` answers "party" (when the airport opens in a party it can follow hustle's party path: her fare, her seat, her pay). 🧳 The lost suitcase is each screen's own scene inside the SHARED terminal (Mrs. Shpilkes, the bag, Mr. Pilkes are crowd records only she sees; friends just see her walk and carry nothing special). 🎤 **Dovid Dov is SOLO ONLY** (chosen 2026-11-21): in a party the VIP carpet stays empty ("his flight's delayed") — a scene where one friend chats to a singer who isn't on the other friends' screens would look like talking to the air, and a shared version would need a host-seeded schedule on the relay. Every reward is capped per real day on each device. |
| hotel 🛎️ | **on** wherever the airport is (🌍 Free Roam too); the lobby + the plane's lounge **shared rooms** (her own hotel room personal) | Built from the airport's frame (fixed data), so every friend's hotel stands on the same spot; the lobby is `SHARED.hotelLobby` ("jfk") and its people (the dates, the board's rows, the spotter) run on the world clock / the party clock (`rt.every` / `rt.moment`). Sitting is `ctx.usables` (friends see her sit). Never in Dina's mode. |
| cityhall 🏛️ | **shared room**; everything else personal / local | `cityhall` is in `together/rooms.js` SHARED (set from `features/cityhall`, the town tells two copies apart): friends in a party's 🌍 Free Roam who walk into the same town's city hall see each other; each screen runs its OWN clerks / secretary / mayor / expediter (which window is "back in 5 minutes" follows each device's clock). The ribbon cuttings are shared by the world plan (`ribbon.js` › `worldSpot`). The PROTESTS are the same for friends in a group in one town (one agreed topic in `x.chp`, the group's clock for where the line is, the shared sky's hours; a friend's chant / honk cheers my crowd) and their place on the loop follows the world clock for strangers online (`sync.js`); nothing pays. Tax, fees, permits and the lien are each player's own save (billed on THEIR played days). The inspector at her homes and the paving crew run with friends out in the world (not in a party game) and are SEEN by friends in the same town (`x.chi`) and by strangers (`showMine` `ch_*`) — the talking, the fee and the cut are hers (`show.js`). Off in a lobby activity and in Dina's mode (the door's `canWalkIn`). |
| clothes 👗 | **shared room**, personal buys; friends SEE her outfit | The shop is town data (`uses.clothes`) and a room in `together/rooms.js` SHARED (one per town + `"jfk"`: `ctx.clothes.shopNow()`). Trying on / buying / the fitting room / the closet are her own (her wallet, her save). Her outfit rides in the party state as `d.x.ot` (a short comma list of piece ids — `ctx.clothes.encode` / `decode`; old clients ignore it, a client that sends none = the default look); a friend's Lulu is dressed with it on the street (party/remote's walker — not in a disguise / the jumpsuit), in a shared room (together/rooms' Mate, re-dressed in place when it changes), stepping in (together/outside) and in the passenger seat (openworld/ride). Strangers in the EVERYONE room stay plain ghosts (no outfits on crowds). |
| lanes 🎳 | **shared room + shared games**, personal fees / rewards | One alley (`SHARED.lanes` = `"midwood"`). The games ride in the group state (`d.x.bw`: each player's OWN balls + the owner's roster) — every screen plays the same balls on the same lane; join = an ✋ invitation at that lane, never a pull. The fee, the knish, the shirt, the best score are each player's own. |
| arcade 🕹️ | **shared room** (stage 1), personal card / tickets / prizes | One arcade (`SHARED.arcade` = `"midwood"`): friends who walk in see each other (together/rooms.js); the house's players and their shots, rolls and bops run on the room's shared timers (the same on every screen). Her card, tickets and prizes are her own. **Stage 2 (friends, `net.js`):** her machine + what she does on it ride on the group's update (`d.x.ar`, a field — 0 extra messages): friends' screens REPLAY it through the same rules (roller throws / hoops shots packed 2–4 characters each, the claw's spot) → the same balls, the same score; a challenge (`inv`) and its yes (`acc`) are fields too; a head-to-head's live state (hockey: paddle + puck, each screen runs the puck while it's on ITS half; karts: progress + spot; dance: score + panels) — at the room update's ≈ 7 a second. Strangers see her at the machine (the room); her game on it: friends only for now. **Stage 3:** a jackpot is `ctx.mp.event("ajack")` (≤ 1 a minute) → the same light show on every screen in the arcade; the birthday party is seeded by the date (the same for everyone). |
| bank 🏦 | **personal** (nothing shared) | Behind its switch (`?bank=1`). The bank lobby is heist's room (shared in 🌍 Free Roam as before); her account, score, cards and loans are her own save — no lending between players, nothing shared with friends. With friends the teller works as solo; the 📱 💳 row shows only once her account is open |
| tamper 🔌 | **shared flags** (room notes) | Behind its switch. A flag (dark block / flood / jam / blind lens) rides the relay's room memory notes (`ctx.mp.note("tp:<site>")`, the streets hydrant pattern, no `server/` change): a friend in the same town sees the same dark block, water, red beacon and smear until its end on the world clock. The charge, the chase and the bill stay hers. |
| power 🎩 | **her plaque + her ribbon shared** (room notes); the rest personal | Behind its switch (`?power=1`). Her plaques in the town she's in ride the relay's room memory notes (`ctx.mp.note("pq:<place>")`, ≤ 1 per plaque per 25 min, re-checked by the username filter on arrival) and the ribbon she cut (`rb:<town>`, once): friends see her name on the building and in the town's welcome line. Her standing, the mayor's favour and the captain are her own. SERVER-WIDE names (everyone, not just friends) need `server/plaques.mjs` (branch `ci/power-server`, not deployed): the client probes `/plaques/config` and stays on notes on a 404. |
| bigidea 📐 | **personal** (her save, her screen) | Coins, fights and the towns' numbers are hers; nothing touches shared traffic or another player's things. What gets BUILT will be seen by friends through features/works. |
| scandal 📰 | **the world's stories shared** (world clock + seed, 0 messages); hers personal | The NPC officials' own stories are seeded by `ctx.worldDate()` (rules.js › worldStories): every player and friend sees the same front page, radio callers and street talk. A story ABOUT her is shared (part 2, `shared.js`): one room note `sh:<id>` where she is while it runs (≤ 3 an hour + one per new room) → passers-by in that room say her headline; the coins she made or lost stay her own result. The player mayor's recall IS shared: a room note `rc:<town>` while her story runs (≤ 3 an hour, only in her town), the signers' open count note `rcn:<town>` (1 a signature), the signature itself one POST to `/civic/recall`; her office check one GET + POST every 5 min only while a story about her runs. |
| secretary 🗂️ | personal (her own results) | City Hall's secretary is cityhall's person (already in everyone's lobby); what she tells Lulu, Lulu's meeting and her own hired secretary are her own results. |
| highlife 💸 | personal (her own results) | The guest aboard sits in her jet's cabin, which is her own room (power's `sharedLife: false`); the deals, the bills and the letters are her own results (golden rule 11's exception). N-LULU on the apron is power's (and goes when the leasing company takes it). 0 messages. |
| fedprison 🏛️ | **shared place, personal term** | Shlufy Pines is ONE place for every player serving, wherever she was arrested: together's ZONED room (`ctx.together.addShared(id, fn, { zone })` — friends + strangers match by the instance alone) + multiplayer sends the fixed zone (`me.w = ["fedpr", 0, 0, 0]` → place room WTFEDPR) — client-only, no relay change. Seen: her figure in the camp khakis (real clothes pieces), walking, sitting (usables), the lap; `ctx.together.mates()` (read-only) gives a room its lines ("walking the lap with …"). Personal (golden rule 11's exception): the term, the day, the NPCs (`sharedLife: false`), every coin, every scheme. Not in a party activity: a party member's federal verdict sends only her. |
| react 🌍 | **personal** (not shared) | Behind its switch (`?react=1`); off in a 🎉 party (`live()`). Who she is (facts, deeds, the cast's view of her), the situations and the stances are her own save (`store("react")`). Online in the EVERYONE room it works as solo: the person who walks up is a local figure on her screen only, the ✋ TALK is hers. A shared version would need the relay to carry a small per-player reputation card — not built (3d/docs/next/ci-react.md). |
| phonestore 📱 | **shared room** (the store); her phone personal | ON since 2026-12-07 (`?phonestore=0` off). Kumquat is the world's: its front, windows + logo are Midwood's for everyone, and its room is in `together/rooms.js` SHARED (`"midwood"`: friends inside see each other, the room's life on the world clock). What she buys — the model, the case, the Map layers — is hers alone (her pocket: nothing sent). |
| soldiers 🪖 | **off in a 🎉 party** (`live()`); patrols on the world clock | Behind its switch (ON; `?soldiers=0`). Patrol positions are a function of `ctx.worldClock` (the same spot on every screen, 0 messages), so a later party version needs no sync for them; the referee, the bench, the scenes and the ✋ talks are local and personal (`store("soldiers")`). |
| pets 🐾 | **on**: a friend's pet is drawn beside her car / walker from the group's snapshot (`d.x.pe`, the same five numbers strangers get in `d.pe`); a trick is one `ctx.party.broadcast("pet", …)` | Her own pet is hers alone (mood, food, tricks are her save). Nothing shared to desync: a puppet has no collisions and nothing to earn. Test `petsmp` covers strangers; the group path uses the same puppet code |
| apps 📲 | **personal** | Her phone, her apps: which ones she keeps, what each may see and what each remembers are hers (the save + her own `lulu3dApps` store). Apps work the same in a 🎉 party (they read HER game through the SDK table; a row whose feature is off there gives nothing). No app can see or message another player — the SDK has no such row, and never will. A friend sees her holding her phone, as with any app. |
| petstore 🐾 | **shared room** (one per town), personal buys | Behind the pets switch (off). Kvetch & Fetch is the world's: its front + the animals in its windows are the same for everyone (a pure function of the world / party clock), its room is in `together/rooms.js` SHARED (the town): friends + other players inside see each other, the pens' animals on the room's clock, and — 8 bits on her room pose — the animal she's meeting come to the front, her pet at her heel, the wash, the check-up. What she adopts, buys and names is her own. |
| market 🛒 | **shared room** (one per town), personal buys | `SHARED.marketStore` = the town: friends in the same Glatt Mahal see each other; the shoppers' loops run on the room's shared clock (`rt.pathAt`), the cast's lines on `rt.every`. Buys, the punch card, the joyride (off in a party's shared room), the sample, the deli number and Ima's shopping are her own; HER CART shows on the others (pose bit 64: `def.shareBits` / `def.mate`, in the bits the room already sends). 0 extra messages. Behind its switch. |
| dmv 🪪 | **personal** (her licence); the office **shared** | Points, the suspension and the stops are hers (`live()` is off in a 🎉 party: no stops, no 📱 row). The DMV room is SHARED by town (`together/rooms.js SHARED.dmv`): friends in the line see each other; each screen runs its own NOW SERVING (her number is hers). The building is town data (the same for everyone). |
| casino 🎰 | **shared room**, personal bets | One casino floor (`SHARED.casino` = `"jfk"`): everyone there sees each other walk; the cast's lines run on the room's shared clock (`rt.every`). Bets, coins and the reels are her own result (golden rule 11's exception); a JACKPOT (≥ 100 × the bet) rings the bell on every screen in the casino (`ctx.mp.event("cjack", {m})` — rare, a few an hour at most). With friends only in 🌍 Free Roam (like the terminal's door). Not in Dina's mode; closed with the 18+ switch off | 🎡 Roulette: ONE wheel for the room (the shared clock; the number drawn by the longest-in-room bettor and sent as one `croul` event a spin; each player's update carries `cr` [joined, bet spin]). 🥯 Bagel Drop + 🎡 the Wheel of Kugel: personal (each screen draws its own board / turns its own wheel; 0 messages — her result is her own; others see her at it).
| animals 🐐 | **on**: a goat along is a pet's five numbers (`d.pe` / `d.x.pe`); the loose one + the posters are the world clock's | Behind `?animals=0`. Rooms' answers are hers; a meal is one small event. The loose goat's slot follows the world clock online, the device's alone or in a 🎉 party. |
| farm 🐐 | **the world's** (the place + the herd); her pen personal, shown | Behind its switch (`?farm=1`). The place is a fixed lap metre; the herd is a pure function of the shared clock (the world clock online, the party's clock in a 🎉 party — `herd.js › herdClock`): every friend sees the same animals in the same places, nothing sent. Petting / feeding / her pen / the eggs / Yankel's talk are her own; friends near her see her gesture (useit's pose), the animal answer and her pen's animals through one small `farm` event (`ctx.mp.event`; the public relay only — in a 🎉 party's own room the herd still matches, the pats aren't relayed). Never in Dina's mode. |
| campus 🍊 | **the world's** (the place, its people, the food truck, the keynote); purchases + lunch personal | Behind its switch (`?campus=0`). The place is a fixed lap metre; the staff on its walks and the keynote are pure functions of the shared clock (the world clock online, the party's clock in a 🎉 party — `life.js › clockS`, `keynote.js › keyClock`): every friend sees the same people in the same places and the same slide at the same second, nothing sent. The four rooms are one shared copy each (`together/rooms.js › SHARED`, "kumquat"): friends inside see each other. Rafi's line, a buy, a lunch are hers alone. Never in Dina's mode. |
| robbery 🦹 | **personal** (off in a party game) | A job is her own business: the till's menu, the take, the hot purse, the status ladder. Friends near her see what the world already shares — the cop's foot chase (law's), the person shouting on the sidewalk (homes' crowd line). No relay message. In a party GAME (`ctx.party.activity()`) nothing starts. |

`scripts/tests3d/<id>.js`:
```js
module.exports = { name: "garage", query: "&enable=garage", save2d: { totalCoins: 5000 }, async run(t) {
  await t.click(/Shop/); t.check("shop opens", await t.L(`!!document.querySelector(".shop")`));
  await t.game(`L3.startRun({ mode: "cruise" })`); await t.until(`__lulu3d.state === "playing"`, "drives");
  await t.tap(12); await t.frames(30); t.check("missile fired", await t.game(`ctx.G.missilesFired > 0`));
  await t.shot("missile");
}};
```
Run ONLY yours, serialized with the other agents:
`flock /tmp/lulu3d-browser.lock env NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=<id> node scripts/smoke3d.js --shots`.
Look at your screenshots in `smoke-shots/3d-<id>-*.png`. The game advances 1/30 s per
frame in `?test` mode (≈3–6 fps in software WebGL) — wait with `t.frames(n)` / `t.until(...)`.
`t.game(expr)` evaluates with `ctx` and `L3` (= `window.__lulu3d`: startRun, setState, damage, addCoins, emit…) in scope.

## Cross-feature contracts

Features talk to each other only through these `ctx` services and events. Provide yours at
import time (`ctx.law = {...}`); always null-check others (`if (ctx.foot) ctx.foot.start("carWreck")`),
and keep working sensibly when another feature is missing.

| service | owner | API |
|---|---|---|
| `ctx.foot` | foot | `start(reason, opts)` — Lulu climbs out and walks (reasons: `carWreck`, `crashReprieve`, `droveOff`, `copWalk`, `jailbreak`, `parked`, `bailout`, `discharged` (out of the ER with no car of hers); `opts.noIntro` when your scene already showed her getting out — she starts on her feet, no second climb-out; `at {x,z}` where she stands, `stubAi(dt, car)` to drive the car she left, `drivable`) · `active` · `script({update(dt,P,F) → true while running, camera?(dt), abort?(why)})` hands Lulu to your animation on foot · `drive(v)` puts her behind the wheel of `{vtype, key, colors, x, z, h, handling?}` (a borrowed-vehicle shell; `handling` = car stats while she drives it) · `shellObj` · `say(obj, text, sec)` · `addSpot(spot)` (`spot.short` = the ✋ button's label; `spot.first` = urgent, it wins the ✋ button over anything else in reach) · `rollInto(x, z, r)` (ci/roll: a roll / slide into a `short: "TACKLE"` spot acts it — moves calls it) · `addParked(pc)` (another feature's parked car she can hotwire — a town's kerbside cars: `{ vtype, key (the shell), colors, obj, x, z, h, circles, r, ext: { taken, drop } }`, never pruned by distance; → remover) · `chasing` (a cop on foot is after her) · `dropChase()` (he gives up) · `startChase({x, z}, {charges})` (charges: what the arrest says when he catches her) · `handoff(id, door)` (walk into `ctx.interiors[id]` from your own ✋ spot; `door` = {s, d, side} where the walk resumes) · `ownCar` — her OWN car this run: `"ok"` / `"parked"` / `"wrecked"` / `"gone"` (impounded, left behind for a borrowed ride; survives the walk ending — law and the ER read it to decide whether she gets a car back) · `dropRide()` (the borrowed ride is gone) · `facing` (her yaw on foot) · `sprayTargets()` (peds / critters / the foot cop for the garage pepper spray) · for a 🎉 party: `vel` (her walking velocity) · `animCode` / `lookCode` (what friends' walker does / wears) · `parkedCar` (`{x, z, h, key, paint, wrecked}` the car she left) · `bump({h, speed, who})` (a friend's car knocked her flat — no heart in a party) · `heightCode` (her feet's height, dm, rides in `d.x.f[2]`) · **🪑 a pose OTHER players see** (ci/partyclock, for every usable prop / a house's things): `pose(code, { prop, secs })` — 11 sit on a prop (held until `pose(0)`) · 12 reach · 13 toss · 14 lean (one-shots held ~0.8 s; receivers play `give` / `toss` / `place` once — `party/remote.js` `poseWalker`); `prop` (0–4095, your own list) rides as `f[3]` (`propCode`) and a sit snaps to that seat on each screen through `ctx.mp.sitSpot(i) → { x, y, z, h }` (the prop's owner sets it); 0 extra messages (the foot code `d.f` / `d.x.f`); test sharedhwy · **the jump** (`features/foot/jump.js`): `airborne` · `height` (her feet, m) · `ground` (what's under her: 0, a bench 0.55, a hood ~0.95, a roof 1.45) · `jump(opts)` (launch on her next walking frame; moves' slide → `{ long: true, vx, vz }`) · `frameYaw` (the yaw "up on the stick" walks toward = the free camera's) · `JUMP` (tuning) · `LOW` (collider kind → `{ top, stand }`: **a collider of one of these kinds is only solid below its top** — `bench` 0.55 + `chair` 0.5 standable, `rail` 0.8 hop-over, `car` 0.95; any other kind stays solid at every height; parked / stopped car-shaped cars are two boxes, hood + roof, `carDims`). Events `foot:jump` {long, from} · `foot:land` {y, hard, over, kind, long}; stats `footJumps`, `footPerches`. A new low thing: give its collider one of these kinds (or add a kind to `LOW`) |
| `ctx.foot.bounds` | foot | (`features/foot/bounds.js`) the soft world edges + nudges: `EDGE` (terrain bands by \|d\|: tall grass 30 m, mud 42 m, the fence line 52 m — tune here) · `NUDGE` (the aimless clock: sore feet 40 s, Ima 70 s, a ride 95 s, then every 45 s; `gap` between nudges; jaywalking warn/★) · `state` · `zone` · `visuals` · `debug.{shoo(kind), aim(s)}`. Off during a foot chase / law flow (only the fence stays solid), in interiors and cutscenes (footRun isn't updating), in the town (`ctx.town.active`) and parties (both get the old far fence); the nudges are gated `ctx.enabled("foot") && ctx.enabled("footbounds")`. Events `foot:shoo` {kind}, `foot:nudge` {kind}; stats `footShooed`, `footRides`, `footBenchSits` |
| `ctx.interiors[id]` | interiors | `{ name, emoji, enter({ exit }) }` — foot shows a door and calls `enter({ exit: () => back to walking })`. ids: `bar`, `school`, `hospital`, `police`, `beach`, `home` (features/homes: any town house — a procedural Room, entered via `ctx.foot.handoff`), `luluHome` (features/decor: Lulu's own house, from her porch) |
| `ctx.law` | law | `startChase(reason, {heat, msg, at: {x, z} (the witness who saw it leads the chase)})` · **heat before a chase** (cops.js `notice` / `callIn` / `changeLook`): `notice(charge, {msg, warn, witness, src, amount})` a PETTY offense a cop saw — the first is a ⚠️ WARNING (`suspicion` 0–1, drains ~22 s of clean driving), another while it is live (or `amount` 1: reckless — nitro / > 92 mph) is the chase · `callIn(charge, {msg, delay})` a witness phoned it in: 📞 `reported`, after 8–14 s one unlit cruiser prowls up the road looking for the car she is in (sees her ~1 s → chase; she switches cars / paints / ditches it / keeps out of its way 35 s → called off) · `changeLook(how)` a new car / paint / disguise unseen: drops a call-in + the warning, and `lowKey` — the warrant file does not know her this run (`wanted` 0) · `copSees(x, z, r)` a cop with a clear line of sight (crimes only count when SEEN) · `hiding` mid-chase she is stopped (≤ 4 m/s) + tucked away while they search (`cops.js hideInfo()`): "lot" (a rest area's lot) / "verge" (> 9.2 m off the highway's centre line) / "town" (`ctx.town.hideSpot`: at the kerb among parked cars, or off the street surface — never a travel lane, a crossing or an empty kerb); verge + town also need no chasing cruiser with a clear line of sight within `tune.hideSeen` (25 m). Hidden, cruisers only spot her within 10 m and the LOSING THEM meter runs 2×; stopped somewhere that does not count, the HUD hint says why ("not hidden — park at the kerb or get out of sight"). Searching cruisers drive on to where she was heading (in a town: `ctx.town.searchPoint`, then crossing to crossing with `prowlPoint` — they do not know where she is) · `lose(how)` (unseen: she got away — `town:enter` while they search does it) · events `law:warning` {charge, heat}, `law:bolo` {active, charge | why}, `law:look` {how, had} · `arrest(charges[], opts)` · `serveFed(total)` (🕴️ phonestore's Bureau: straight to serving time — no cell, no escape try, no bail, a conviction, no release fee, out at HER door via `ctx.onegame.home` so the car is never impounded; refused mid-chase / as a fugitive) · `wanted` (0–5) · `chasing` · `searching` (lost sight of her: the stars flash) · `searchProgress` 0–1 · `clearHeat(msg)` · `copNear(x, z, r)` · `addWarrant(charges)` · `hold(sec)` · `crew` (🔗 partners in crime with friends — `law/crew.js`: `current()` · `partners(uids, why)` · `wanted(n, reason)` · `bust(charges)` · `leave()` · `friendsInside()` · `bailOut(uid)` · `springOut(uid)`; see Partners in crime) · `spot(sec)` (a tip-off — features/community's Shomrim radio: mid-chase she counts as SEEN for `sec`) · `trap(ahead, side)` (park a hidden speed trap up the road — another feature wants a cop around) · `clearWarning()` (wipe a live ⚠️) · `addCharge({key, name, weight, cop, lulu, defense, court, nudge})` (a feature's charge gets its own arrest lines, the lawyer's argument and a courtroom event that always plays — `chargeEvent(charges)`) · the pull-over asks `ctx.underworld.bustOffer()` before her tactics · `lightBar(obj)` → `{set(on, t)}` · `tune` (the pursuit table: cop speed × her top speed, sight range, search time by ★ — tuned with the streets chase lab)  **Releases follow her wheels:** `service.js` `captureRide()` notes at the arrest whether she was in her own intact car (`own`), a `stolen` ride, a `wrecked` car or none (`impounded`); bail / a fine / dismissal / a jailbreak hand back only her own car — otherwise she walks out (copWalk / the jumpsuit jailbreak on foot); served time always walks. The ER does the same (`discharged`). · for a 🎉 party: `partyUnits(n)` (her lit cruisers as `[x×10, z×10, h×1000, …]` for friends' puppets) · `standDown(why)` (a pursuit winds down — law/index.js does it during party races and Free Roam games) |
| `ctx.streets` | streets | `carjack(car?)` (on foot) · `ride` {kind, color} · `jacking` · `canBail()` / `bail()` · `bailHint()` · `rides` (jackable kinds + handling — features/rides adds its fleet here) · `cams` (ride model key → {d, h}: a roomier chase cam for big rides) · `roadblock(ahead, {gap, spikes})` · `spikes(s, d)` · `flat` / `puncture()` / `repairTyres()` · `paint.{cost(), nearest(), enter(), repaint(color), color}` · `damage` ($ this drive) · `smashNear(x, z, r)` · `chop.{request(), job}` · `debug.sim({stars, seed, bot, gap})` (the chase lab) |
| `ctx.er` | cameos | `admit(reason)` — the ER visit (now and then after a knock-out; its bill instead of the tow fee; a patch-up leaves 2 hearts, a bonus 3). In a town (or, solo Cruise, the nearest town) it's that town's hospital and she walks out of its door (features/places) |
| `ctx.civic` | places | the civic buildings (precinct, courthouse, hospital, impound lot): `spot(kind)` (the door, world coords; `cx/cz` the model centre) · `here` · `names()` · `enter(kind)` (walk in) · `place` (where she's being taken: `{kind: law \| er, id, exitS, here}`) · `claim(kind)` · `tick()` · `ready()` · `walkOut({door, car, reason, impound, soft})` · `arrive({charges, sResume})` (the `placesArrive` beat) · `clear()` · `roadside` · `nearest(kind, lapM?)` (THE rule, ci/roadside) · `judgeLine()` · `debug.{impoundedCar(), STAY}`. ARCHITECTURE › Places, › Roadside places |
| `ctx.crime` | crime | 🦹 town crimes (solo): `active` (in a town with the feature on) · `PAY` / `TUNE` (data.js — every cap and knob) · `paidToday(kind)` · `start(kind)` (`"cart"` beside the cart on foot · `"park"` stopped double-parked · `"air"` at the stand · `"herring"` at the kiddush table) · `corruption.{who(id), list(), evidence}` (for `ci/cityhall`: Malka / Tuvia / Pinchas — mood friendly · bribed · partner · nervous · gone) · `debug.{CR, SAVE, CART, JAY, PARK, force: {cop: true \| false}, settleJay(), parkEnd(), today(), day (a Date: tests), log}`. Events `crime:<ev>` (pay, warn, chase, cart, jaywalk, park, monte, watch, porch, tags, herring, air, malka, scene, evidence, hush, ia, cop) + `crime:corrupt` {who, act: bribe · cut · hush · exposed · wink} + `crime:porch` {id, fam, phase: back · kept · gone} (features/homes); stats `crimeCartRides`, `crimeCartMeters`, `crimeJaywalks`, `crimeJaywalkSprees`, `crimeDoubleParks`, `crimeChases`. ARCHITECTURE › Town crimes |
| `ctx.avigail` | cameos | `rel()` 0–100 · `bump(d)` (writes shared `avigailRel`) |
| `ctx.phone` | journey + phone | 📵 **Inside the calm budget** (ci/calmphone): a text's card takes the road's one shared speech turn (`H.bubbleOk`) — no turn → no card (it's in 💬 Messages, the 📱 badge counts it); a card up takes the next texts as one "N new messages" card; never over Lulu's own line or a call card (waits ≤ 3 s, then Messages only); clipped to ~90 chars, ≤ 3.6 s; `prio: 3` / `react` skip the turn. A call that rings by itself (`always` unset) takes the turn too and is never placed over her line — `call()` returns null (busy), callers retry. journey: `call({ from, emoji, lines, onAnswer, onDecline })` — the in-car call card (Ima's calls use it) · `text({ from, emoji, color, msg, dur, thread? })` · `active` / `talking` / `busy()` / `hangUp()` / `prop(on, pose)`. phone (`features/phone/`): the 📱 phone screen + apps — see **Lulu's phone** below |
| `ctx.parking` | parking | the 🅿️ Parking Challenge on a REAL lot (`features/parking/course.js`: a course in every rest area's truck lot + Midwood's municipal lot, `TOWN_LOTS`; `refael` = 🔑 valet for Uncle Refael `{ left(), kerb(), bay(), takeKeys(), car, job }`; `friends` = 👯 `{ mine(), turnAt(c), bestLine() }`). `start({ challenge: true, from, level })` — at a course's START box (in her car, state `playing`) the run begins (state `parking`: a DRIVING state — `updateDriving` with the lot governor, its own camera); anywhere else the nearest / next course is MARKED (a beacon over the START box) · `active` · `phase` (`setup` · `drive` · `result` · `box`) · `here()` · `mark()` · `holdsStop()` (foot's get-out stands down in a START box) · `pose()` → null (the roadside lot's party poses are gone) · `debug.{toBox, place, bay, local, courses, autopark, endRun, unlock, CO}` · events `parking:run` {phase, level, victory, why}, `parking:result`, `parking:unlock` |
| `ctx.journey` | journey | `stop()` (current stop def), `stopIndex`, `mode`, `start(i, extra)` (a story run at leg i; `extra` = more startRun opts — onegame's `home` / `homeAt` / `rolling`). The trip card's way out is 🏠 Head home (`ctx.onegame.home`) and a map launch goes through `ctx.onegame.roadTrip` (no 3-2-1) |
| `ctx.garage` | garage | `items()` (counts), `use(id)` |
| `ctx.play` | play | `save` (f.play: jumps, photos… + `dreidels` / `gelt` — her old golden dreidels, paid out ONCE as coins, 2 each capped at 3,000: `features/play/gelt.js`), `jump` (live stunt-jump state or null), `photo`, `openPhoto(from)` — 📸 photo mode is state `playPhoto` (it freezes the current state WITHOUT `setState`: no exit/enter/`state` event, restored exactly on exit). The road's golden dreidels are gone (2026-11-29): their seeded spots lay ordinary road coins into the chunk's own `coins` (`spots.js` › `addCoin`, thinned by `COIN_KEEP`), so they're collected, counted and shared exactly like the scenery's trails |
| `ctx.banter` | banter | `say(cat, opts)` · `billboard(…)` · `reply(car)` · `gesture(name)` · `bubble(text, object3D, {dur, y, cls})` (a pooled speech bubble over anyone) · `addAd(def)` (another feature's billboard design, never random) · `billboardAt(chunk, s, side, id)` — Lulu's one-liners (`banter:line` {cat, text}) and the in-car rig |
| `ctx.daytime` | core (`core/daytime.js`) | ⏰ **how long a game day lasts — ONE place** (ci/longday, the owner: "~30 real minutes"): `SPLIT` = real minutes `{ day 10 (morning → afternoon, clock 0 → 0.41), dusk 8 (golden hour → dusk, 0.41 → 0.515), night 8.5 (dark, 0.515 → 0.884), dawn 3.5 }` — change the day HERE (a one-line edit); `DAY_S` · `clockAt(u)` / `realFrac(c)` (the curve: a fraction of the real day ↔ the sky's clock; piecewise linear, monotonic) · `advance(c, dtSec)` (atmos' offline day) · `worldClockAt(ms)` (the shared world sky — multiplayer's `worldSky.clock` — and a party's `atmosClock`) · `hourOf(c)` / `clockFor(h)` (the game's ONE hour formula, `7.3 + clock × 24`: the 📱, the shop doors — storefronts `worldNow`, the school cameras —, households' `gameHour`, the title's device-clock sky, City Hall's hour, protests, the parody nights, the gas-station gossip) · `hourNow()` (null when no game day runs: callers use the real hour) · `realMinutes(c0, c1)`. The sky's keyframes + named times are untouched, so every hard-coded clock fraction (the Shabbos rush, the radio, the moon, the tests) keeps its sky. Which DAY it is stays REAL everywhere (caps, "played days", rent, tax, notices). Test `daytime` |
| `ctx.atmos` | atmos | `night` (0–1), `clock` (0–1, the Cruise day), `weather`, `info()` · `debug.{time(name\|t), freeze, weather(kind, strength, instant), rainbow, strike, flock(kind), plane(text), balloon}` — in Cruise it blends the sky/fog/sun over journey's per-leg palette (Story keeps the leg's lighting), wets/snows the road + ground materials, lights house windows; all restored on the title. A run may drive the Cruise-style day itself: set `G.atmosClock = () => 0..1` (+ `G.atmosClear = true` for a clear sky) and atmos runs its day/lamps off that clock in any mode, skips the phase toasts, and puts the Cruise clock back afterwards (shabbos uses it: the sunset IS the deadline) · `look()` (the sky + light + weather the driving scene last showed) · `dress(set, {lamps, sky, stars, fog, lights, weather})` / `undress(set)` — an OUTDOOR cutscene set wears that sky (dome, stars, fog, light, rain/snow + its sound, lamps after dark); the clock stands still behind a set, so walking in and out match (`features/atmos/dress.js`; the precinct steps, the roadside parking lot, Avigail's porch, the wedding, the beach) |
| `ctx.accounts` | accounts | 🪪 accounts + usernames (server/accounts.mjs): `on` (the server answered) · `name` (hers, or null) · `view` (the last hello: `me` {name, gen, ask, next, who}, `friends`, `inReq`, `outReq`, `blocks`, `badge`) · `hideNames` (⚙️ other players' names off) · `off` (she deleted her account) · `rules` (rules.js) · `hello(force)` · `check(n)` → {ok, why, sugg} · `ideas(base)` · `setName(n)` · `nextChange()` · `needsName()` · `ticketFor(room, rid)` (my signed ticket for a relay connection) · `ghostName(room, rid, ticket, {always})` (another player's name from the server, or null) · `report({f} \| {t, room, rid})` · `deleteAccount()` · `call(path, body)` · `addHelloExtra(fn)`. Events `accounts:me`, `accounts:view`, `accounts:names`, `accounts:deleted` |
| `ctx.mp` | multiplayer | 🌐 Shared Road + the ambient EVERYONE layer: `connected` · `riders` · `room` · `online` (⚙️ Play online) · `setOnline(on)` · `near` (riders drawn right now) · 🗣️ `pick(key, list, { every = 6 })` / `beat(key, every)` — ONE LINE FOR EVERYONE (ci/samestreet2): a line over a person every nearby player sees, from a hash of (key, a slot of the world clock — the party clock in a 🎉 party); offline `pick` is today's random and `beat` is null (keep the caller's own timer); key = a stable, LAP-/TOWN-LOCAL id (roadevents: `lapKey(s)`, `sayPick`, `beat` in `roadevents/common.js` — the wreck's argument + the cop, the parade's cheers, the duck) · `drawnPeers()` → the strangers drawn here `[{x, z, mps, foot}]` (life/pigeons.js) · `ghostStats()` → `{built, shown, cap}` · `open(from)` (the Shared Road screen: name + EVERYONE / a 2D friend code) · `connect(room)` / `disconnect()` · `emote(idx)` · parking `parkingRng()` / `parkingSpotIndex()` / `parkingGhosts()` · boards `postWanted(charges)` / `wantedList()` / `scoresList()` · `_debug` (= `MP`). Events `mp:status`, `mp:riders`, `mp:online` {on}, `mp:race`, `mp:honk`; stats `mpEmotes`, `mpRaceWins`, `mpBonks` |
| `ctx.party` | party | `active` (in a party), `connected`, `code`, `seed`, `clock()` (the shared party clock, ms — 🕐 ci/partyclock: with a relay that tells the time it IS the relay's clock (pinged on the party socket: 6 quick, while unsettled, then 1 a minute) minus the host's base `H.wb`, else the NTP-style echo against the host; it jumps while nothing timed runs (the lobby) and slews ≤ 5 % in an activity; every snapshot says whether this page's clock has settled (`d.ck`) and a host's start waits for all of them — "⏳ Getting everyone in sync…", 8 s cap — `_debug.clockInfo()` / `allSettled()`; joining an activity already running waits ≤ 4 s for a friend's live pose first, so she slots in WITH them; test `partyclock`), `isHost`, `players`, `activity`, `hostParty({act})` / `hostRoam()` (🌍 Hang out: straight into Free Roam, no lobby / grid) / `joinParty(code)` / `leave()` / `openHub()` / `invite()` (share the link: `…/3d/?party=CODE&with=<my uid>`) / `inviter` (whose link I opened — Free Roam drops me beside them), `trafficAt(t)`, `atmosClock()` / `atmosWeather()` — Party with friends (`features/party/`: `net.js` netcode over relay protocol v1, `remote.js` friends' cars, `traffic.js` the seeded traffic, `stage.js` the lobby/podium). Events `party:status`, `party:act`, `party:host`, `party:player`, `party:bc`, `party:synced` · **for another feature's lobby activity** (openworld's 🌍 Free Roam): `addActivity(k, def)` (def: `emoji name blurb go`, `init(A)` → extra A fields, `slotIn(A)` late join, `respawnAt()` ↺, `label(icon)` / `progress()` trip bar, `show(p)` / `frame(p)` / `decorate(rc, p)` friends' cars, `pose()` → `{s, d, h}` my pose in another frame, `planFirst`, `ownTraffic()`, `noGrid` (no 3-2-1: everyone just goes)) · `sendEvent` / `broadcast` / `onHostEvent` / `setA` / `members()` / `peer(uid)` / `fresh(p)` / `setExtra(x)` (rides in `d.x`) / `displayName` / `skinOf` / `skinHex` / `remoteCar(uid)` / `beginRun` / `placeCar` / `respawned()` / `visuals` · **the shared world** (`plan.js`): `rng(key)` · `seeded(key, fn)` · `h01(key, k)` · `road.{claim(id, kinds), slot(k), list(s0, s1), span}` (see Testing › party). A party run ends with `endRun("party")` (run:end) · **presence** (`presence.js`): `presence({ mode, icon, label }, { sticky })` what I am doing (held until my state changes; null = automatic: drive · chase · foot · in · law · jail · court · er · scene · lobby …) / `presenceOf(uid)` → `{ mode, icon, label }` / `presenceBadge(uid)` (the nametag chip) / `setX(k, v)` a per-feature key in my snapshot extras `d.x` (tiny; keys in use: `pr f pc v cp ws at jk cl e`) / `claimTraffic(car)` (a shared car leaves the traffic for everyone — carjack) / `trafficGone(key)` · **claims** (see Testing › party): `claim(car, {L, dS, hail, how})` / `canClaim(car)` / `claimKinds(prefix, handler)` / `sharedCrash(car, e)` / `claimsLive()` / `claimPose(key, T)` · `addTrafficKind(kind, w, on)` (a special vehicle in the shared traffic, at boot) · `friendCars()` (friends' cars as drawn: cosmetic contact) · events `party:claim` {key, how, hail}; stats `partyClaims`, `partyHails` · `_debug.world(uid)` / `_debug.xk()` (tests) |
| `ctx.hustle` | hustle | `job` (the active side job `{id: "cab" \| "getaway" \| "delivery", phase, def…}` or null) · `start(id, opts)` · `end(result, why)` · `offer(id, "marker" \| "phone")` · `marker` · `hold(s)` (no random offers) · `register(id, create, def, {listed})` (another feature's job type on this framework — underworld's Fixer; `listed()` → the extra ids the 💼 Jobs app shows) · `radio` `{station, name, stations, cycle(dir), tune(id), state()}` · `log` · `openLog()`. Events `hustle:start` {id, via}, `hustle:end` {id, result, why, pay}, `hustle:heist`, `hustle:bag` {lost}, `hustle:radio` {station}. Riders sit in roadevents' seat (`ctx.roadevents.seat(person, {keep, pose})` / `unseat(person)`) |
| `ctx.town` | town | `active` · `id` / `name` · `street` (the street she's on) · `streets` · `occluders` (world rects) · `enter({town: "lakewood" | "midwood", speed})` / `leave(why)` (no ramp: tests/debug) · `load(id)` / `loaded(id)` (a town's models) · for law: `blocksSight(ax, az, bx, bz)` · `copRoute(car, u, to?)` → `{gap, aim(la, out)}` (to her, or to `to` {x, z, s}) · `hideSpot(x, z)` → `{ok, spot: kerb | mall | walk | yard | lane | junction, why: lane | empty}` · `searchPoint(last)` / `prowlPoint(at, car)` (where a searching cruiser drives) · `copSpawn(how)` → `{s, d, dir}` · for foot: `footYaw(F, roadH, dt)` · `towns` (the data) · for features that live in a town: `def` (the current town's data), `allowState(name)` (your state may play in town), `spot(name)` (a built spot in world coords: pizza, hall, a `uses` landmark…), `exits` (`[{s, id, name, town, emoji, no, label, branch}]` this run: one row per town an interchange offers) · `span` ({a, b}: an exit's signs → ramps, relative to its s), `addDriver(kind, {minD})` (a lane-following town driver the town never respawns), `curbSpot({len, near, minD, maxD, still})` (a free stretch of parking lane; `still`: only parked cars count — a party's seeded pick) · `debug`. Events `town:enter` {town, exitS}, `town:leave` {town, why: highway \| wreck \| quiet \| reset}, `town:gossip` {kind, msg}, `town:talk` {id, line}, `town:stopSign`, `town:bump`, `town:geese`, `town:bike`, `town:oneway` {street}, `town:train` {line}; stats `townVisits`, `townStopSigns`, `townTalks`, `townGossip`, `townEscapes`, `townWrongWay` · for openworld: `plan` (PL, local frame) · `spots` (landmarks, local) · `coins` · for homes: `homes` (the houses' model origin + frame + lot point, world) / `drives` (driveway minivans) · `people()` → [{id, name, x, z}] |
| `ctx.community` | community | The 📞 **Phone** app (`calls.js`, app id `community`, order 22 — right after 💬 Messages) is on the phone EVERYWHERE she has it (highway, rest areas, both towns; car and foot): Chaverim · Hatzalah · Shomrim · 911 · 👩 Ima (a sweater, no reward) · added contacts. Help comes anywhere: in town round the grid, on the highway from behind (in the car once she's stopped — at speed the call card says "pull over"; on foot to where SHE stands, `luluRoad()`), across a rest area's lot (off the lanes the responder drives straight to her). Shomrim only in a town. Lines name the town (`towns.js` FLAVOR + `local()`: Midwood says Coney Island Ave / Avenue J); Midwood has all three orgs but NO cruisers (its triangle / draw-call budget — they come when called). `active` (in a town with volunteer orgs) · `towns` / `register(id, cfg)` / `config(id)` (the per-town registry, `features/community/towns.js`) · `vehicles` · `scene` · `chase` · `help` · `by` · `heat` · `startScene(kind)` · `call(org, reason)` / `reasons(org)` · `addReason(org, fn)` (another feature's reason to call an org: fn() → {id, icon, label, sub, run} | null) · `addContact({id, icon, name, tag, color, render(el)})` (a contact with a page of its own in the 📞 **Phone** app, below Ima — world's 🏡 Family & places is one; the phone stays one 3 × 3 screen) · `nothing(org)` (the one line an org says when there's nothing to call about here) · `heal` {max 3, gap 60 s, left} (hearts from the volunteers, called or not, per run) · `gasGap` (90 s between Chaverim nitro refills) · `callOut(org, lines, then, done)` · `request(kind)` (`fix` `gas` `tow` `unlock` `patch` `fine` `visit` `geese`) · `shomrim(reason, {join, withCops})` / `endShomrim(why)` · `blend({auto})` · `stats` · `debug`. Events `community:scene` {kind, org, phase, byLulu}, `community:help` {kind, org, phase}, `community:shomrim` {active, reason, lead, join, called, why}, `community:hold` {result}, `community:by` {phase, result}, `community:call` {org}; stats `communityChesed`, `communityHelped`, `communityPatched`, `communityCalls`, `communityShomrimChases`, `communityHolds`, `communityBlends`, `communityBlendTries`, `communitySelfReports`, `communitySurrenders` |
| `ctx.homes` | homes | `inside` · `house` ({name, key, mode} \| null) · `homes()` (this town's front doors: `[{i, key, name, cast, ap, door, model}]`, `ap` = where to stand) · `enter(i, mode: "sneak" \| "guest" \| "kid", via: "door" \| "window")` · `knock(i)` · `family(key)` → what that family remembers `{visits, seen, burgled, guest, items}` · `crowd()` (counts + LOD / perf numbers) · `debug.{room(), use(item, kind), near(kind), report(i), force.{knock, unlocked, cop}, startCrowd(), stopCrowd(), RUN, VISIT, CR}` — 🏠 living towns + houses (`features/homes/`). Events `homes:enter` {key, name, mode, via} · `homes:exit` {key, name, exit, reported, spotted} · `homes:knock` {key, outcome: kvetch \| meal \| kid \| nobody \| again_bad \| again_good} · `homes:use` {item, who, fx, line} · `homes:spotted` · `homes:called` · `homes:report` {key, charges, chase} · `homes:couch` {coins, capped} · `homes:recognized` · `homes:grab` · `homes:cholent` · `homes:souvenir` · `homes:hit` · crowd: `homes:wave` · `homes:gossip` · `homes:scatter` · `homes:honked` · `homes:talk` · `homes:jingle`; stats `homesVisits`, `homesBreakIns`, `homesGuest`, `homesKnocks`, `homesItemUses`, `homesCouchCoins`, `homesSpotted`, `homesReported`, `homesWindowExits`, `homesCholent`, `homesSouvenirs`, `homesScatters`, `homesGossip`, `homesChats`, `homesLemonade` · **who lives here** (stable door ids `town:lx:lz` = the door in the town's own frame, the same as `ctx.realestate.keyOf`): `household(id)` → `{id, name, family, cast, names, ap, door, status}` · `householdAt(x, z, r)` · `livedIn(id)` · `idAt(x, z)` · `claim(fn(id, home) → status \| null)` (any status = homes gives the door up: no family, porch scene, knock, break-in or ✋ — real estate uses `mine` / `rented` / `empty`…; homes' own: `lulu`, `moved`) → unregister fn · `refresh()` · `moveOut(id, why)` / `moveIn(id)` · **life**: `sceneAt(id)` → `{id, name, emoji, here, traits}` · `opinion(key)` · `jobs()` (today's ledger + caps) · `delivery`. Events `homes:moved`, `homes:caught` {who, how}, `homes:guest`, `homes:treat`, `homes:wet`, `homes:waveIn`, `homes:offer`, `homes:job` {type, paid, capped}, `homes:jobStart`, `homes:jobDone`, `homes:task`; stats `homesFavours`, `homesJobCoins`, `homesPlayed`, `homesCleaningLady`, `homesWaveIns`, `homesAfikoman` · **households other features bring** (features/family): `addHousehold(fn(townId, ctx.town) → [{key, name, cast, names, colors, door, ap, nx, nz, rooms, palette, basement, scenes, scene(w), menu(api), talk(kind), label, inside}])` · their jobs on homes' ledger: `jobsAdd({type: {emoji, name, pay, cap, deliver}})` · `pay(type)` · `paid(type)` · `errand({type, to, fromName, label})` |
| `ctx.houseitems` | houseitems | `bag` · `hand` · `inHand` · `add(id, from, stolen)` · `use()` → {verb, target} · `swap()` · `addTarget(fn(herPos) → {kind: "thief" \| "cop", obj, hit()})` — 🍳 the things she takes from houses work (`features/houseitems/`). Events `houseitems:add` · `houseitems:use` {id, verb, target} · `houseitems:gone` · `houseitems:owner`; stat `houseItemUses`; homes adds `noticed(key, item)` / `returned(key, item)` |
| `ctx.usables` | usables | `attach(rt, { id, kind, what, obj, part, x, z, r, seat, hinge, slide, col, onUse, enabled })` → u · `use(rt, u)` · `tick(rt, dt, P)` (the interiors engine calls it) · `standUp(rt)` · `seatOf(rt, i)` · `panel(...)` · `sound(name)` · `KINDS` (the shared table — `features/usables/kinds.js`, indoors + out) — ✋ the things in a room that look usable ARE usable. Events `usables:use` {id, kind, what, state} · `usables:sit` / `usables:stand`; stat `thingsUsed`; party state `x.uz = [room, inst, mask]` |
| `ctx.family` | family | `avigail()` ({where, hall, door, rode, pending}) · `secret` ({n, of, day}: Shloime + Toby's beats) · `where()` → Fayge's `{where: home \| playgroup \| makolet \| bakery \| clothes \| ima \| walk \| away, scene, ash}` · `isFamily(x, z)` (her house: real estate never lists it) · `fayge` ({x, z, where} \| null) · `debug.{F, SAVE, force.{where, scene}, placeOf(where), talk(), home()}` — 👨‍👩‍👧 Lulu's sister Fayge, Ash + Chani (`features/family/`). Events `family:place` {where} · `family:knock` · `family:talk` · `family:chani` · `family:circle` {paid} · `family:bags` {paid}; stats `familyVisits`, `familyCircle` |
| `ctx.openworld` | openworld | `partyTowns()` (towns on in a party = 🌍 Free Roam) · `seeded(key, fn)` (Math.random seeded from the party for fn) · `zone` ("" highway \| town id) · `game` (a copy of the live game) · `start(k)` → "" or why not (`cnr` `pin` `kugel` `photo`) · `end()` (host) · `warpTo(uid)` · `pin({x, z, name, icon, uid?})` / `unpin()` / `pinned` · `townLoops()` (a party town's block loops, read-only: community's org cruisers ride them) · `debug`. Events `openworld:start` {k, n}, `openworld:warp` {zone}; stats `owGames`, `owWins`, `owBusts`, `owStashes`, `owSnaps`, `owWarps` |
| `ctx.memory` | memory | `grudges` (live list of remembered carjack victims `{id, name, key, colors, kind, color, run, seen, lastRun}`, ≤ 6) · `notoriety()` → `{score, level 0–4, title, arrests, mugshots, escapes, er, carjacks, maxStars, grudges}` · `remember(kind, data)` (`"grudge"` streets:carjack-shaped · `"poster"` {heat, why} owes a WANTED billboard · `"text"` queues a text · anything else → a capped log) · `recall(kind)` (a copy) · `recognize(who, info)` → a rate-limited line or `""` (`"cop"`, `"moishe"` {color}, `"hitch"` {event: pick\|pass\|drop}, `"avigailRoad"`, `"avigailPorch"`) · `spawnGrudge(rec?, {act, behind})` → Promise<car> (acts `yell` `tailgate` `brakecheck` `cops` `forgive`) · `canMeet()` · `forgive(rec)` · `text(t, {next, after})` · `poster(ahead, side, variant)` · `runs`. Events `memory:grudge` {name, kind, color, act, seen}, `memory:billboard` {variant, key, s, side} |
| `ctx.underworld` | underworld | `heat` (0–100) · `level` {i, name} · `addHeat(n, why)` · `enc` (the live bad-guy encounter {kind: rager \| gang \| pickpocket, phase, result, rival, stolen}) · `offer` (Krupnik's cruiser / Velvel's shack up the road {kind, s, done}) · `rivals` · `SPAWN` / `TUNE` (the knobs, `data.js`) · `bustOffer({reason})` (law/bust.js asks at a pull-over) · `live` · `why()` ("" = a bad guy could show up now) · `spawn(kind, opts)` · `debug {UW, SAVE, force: {offer, sting, hot, flat, trap, always, report}, log, shoulderCop, placeShack, fixerOffer, callShomrim, chaverimFlat, shomerAfter, tackle, payOwed, reset}`. Events `underworld:<ev>` (offer, bribe, velvel, hot, encounter, bump, flat, end, shomrim, chaverim, pick, owed, job, fixer, heat); stats `uwBribes`, `uwStings`, `uwVelvelFixes`, `uwVelvelPaints`, `uwVelvelSales`, `uwJobs`, `uwRagers`, `uwGangs`, `uwPickpockets`, `uwBumps`, `uwCopBusts`, `uwShomrimCalls`, `uwShomrimBusts`, `uwTackles`, `uwChaverim`, `uwBadBusts`, `uwBadEscapes` |
| `ctx.shops` | shops | `guide(back)` (the 🛍️ Where to shop card) · `places()` (rows: id, name, sells, where) · `dest()` / `setDest(id)` (the marked place: `dealer`, `garage`, …) · `openLot(skin)` · `openGarage()` · `debug { dealer, garage, guide, card }`. Buying anywhere: `garage/buy.js` (`buy(kind, id)`, `buyCar`, `buyItem`, `buyHorn`, `buyDecor`, `equipSkin`, `owns`, `countOf`, `priceOf`). Foot helpers it added: `ctx.foot.parkedCar` ({x, z, h, drivable} of her parked car), `ctx.foot.repaintCar()` |
| `ctx.clothes` | clothes | `current()` (what she wears: `{ top, skirt, tights, shoes, outer, acc }` piece ids) · `owns(id)` · `owned` · `wear(outfit, why)` (ONLY from a closet / a fitting room) · `dress(obj, outfit)` (dress any Lulu model) · `encode` / `decode` (the compact form for other players) · `pieces` / `slots` / `shops` · `enterShop()` / `enterAs(id, {exit})` · `shopNow()` · `placeCloset(rt, opts)` · `outfitOf(partyPlayer)` (a friend's, from `d.x.ot`) |
| `ctx.lanes` | lanes | `enter({exit}?)` (through the Avenue M door, or straight in) · `game()` (her game: `{lane, gid, frames, owner, roster, balls}` \| null) · `best` · `debug.{S, G, V, LG.force.{trophy, when}, play.{startGame, joinGame, bowl, myTurn, fromSwipe, atLane, endGame}, order, peersHere, freeLane, joinable}` — 🎳 East Midwood Lanes (`features/lanes/`). Events `lanes:start` {lane, frames, vs} · `lanes:join` · `lanes:ball` {lane, down, gutter, frame} · `lanes:over` {total, best, first200} · `lanes:trophy` · `lanes:knish` · `lanes:end`; stats `lanesGames`, `lanesStrikes`, `lanes200`, `lanesTrophy` |
| `ctx.arcade` | arcade | `enter({exit}?)` (through the Avenue M front, or straight in) · `card` (credits) · `tickets` (on the card) · `loose` (in her hand) · `isOpen()` · `miniCab(rt, at)` (the top-shelf mini cabinet, for her house) · `debug.{S, V, A.force.open/party, loadCard, payGame, countLoose, redeem, use(hotId), addLoose, claimed, doorWorld, allPrizes, jackpot, JK, partyToday}` — 🕹️ Dovid & Bubbe's (`features/arcade/`). Events `arcade:card` {coins, credits} · `arcade:game` {game, score, tickets} · `arcade:count` {n} · `arcade:prize` {id} · `arcade:claw` {got, kind}; stats `arcadeTickets`, `arcadePrizes`, `arcadeClaw` |
| `ctx.adult` | core (`core/ctx.js`) | a boolean: the 🔞 18+ switch (roadmap 48 (c)). ON on the web and, from app version 2.1.0, in the iPhone app (`ADULT_APP = true`, the owner 2026-12-06; a 2.0.0 app keeps its last 13+ copy through `ota.minNative`); `?adult=0` turns it off anywhere. Everything with a bet in it checks it (+ Dina's mode). Off → the casino stands "closed for renovations", no 📍 pin, no What's-new note (`adult: true` notes are hidden) |
| `ctx.casino` | casino | `enter()` (→ false when closed / Dina) · `inside` · `open` (the switch on + not Dina) · `debug.{S, V, BOOT, building, slots.{SL, doSpin}, purse, doorAt, tick}` — 🎰 Resorts Whirled (`features/casino/`). Events `casino:enter` · `casino:leave` · `casino:sit` {machine} · `casino:bet` {game, bet, win} · `casino:jackpot` {machine, win} · `casino:warn`; stats `casinoBets`, `casinoWins` |
| `ctx.lottery` | lottery | `open` (on sale: the 18+ switch on, not Dina, not Shabbos / Yom Tov) · `buy(game)` (→ the ticket, or {why}) · `tickets()` · `bigWaiting()` · `claimBig()` · `drawNumbers(day)` · `debug`. Events `lottery:open` {at} · `lottery:buy` {game, price} · `lottery:settle` {game, win, st} · `lottery:claim` {sum, fee}; stats `lottoTickets`, `lottoWins` |
| `ctx.perks` | perks | ✨ **places + property with a real use** (ci/perks; `3d/docs/next/ci-perks.md`). Timed BOOSTS as data (`features/perks/data.js` › `BOOSTS`, real minutes, saved): 😴 `rested` (driving's `damage` veto at priority −20: the next crash costs no heart, then it's used) · 🍽️ `fed` (a heart back every 60 s, ≤ 2) · ☕ `coffee` (foot `bounds.fast`, ×1.15, all FAST capped ×1.25) · 😎 `charm` (garage/buy.js `pay` asks `discount(price)`: 10 %, ≤ 150 a Charm) · 🕶️ `lowkey` (law's `copLook` ×0.6). `give(id, { mins, from, quiet })` (tops up, never shortens) · `has(id)` · `list()` · `clear(id)` · `once(key, peek)` (a real day) · `stay({ place, tier, nights, startAt })` (the hotel: rested by tier + breakfast; `inStay(place)`) · `room(rt, { bed, stash, meal })` (✋ in any room) · `hideout()` (law's clearHeat) · `homeLine()` (the realtor's one line). Where from: her own home (`home.js`, added on `interior:enter` — the bed, the fridge, 📦 THE STASH (12, shared by her homes + a hotel room), 🚓 the hide-out: walked in wanted with no cop within 7 m → cooled), Ima's (a short nap + Ima's dinner on `day:home`), the bar (`bar.js`: Sol's menu — a tip for 8 (≤ 2 a day: a safe lead that lands in 📱 Notes in the next town / the 🌅 first-job bonus / wanted → JFK), a round for 25 → charm, 🎯 darts → a free round once a day), JFK (`jfk.js`, the terminal's `addBuilder`: the last-minute ticket stand by the departures board sells 🎫 LAY LOW (90, once a day: heat cleared, rested, hearts full, back through arrivals), a 🛍️ duty-free cart, and 🅿️ a car left in the landside is never towed — cars' `safeSpot(fn)`). Cars by a home she owns are never towed. HUD: a quiet emoji strip inside the coins pill (`hud-secondary`); 📱 › 💬 Messages › ✨ Boosts (+ 🏠 Take me home = realestate's Go there). Nothing here pays coins. Test `perks`. |
| `ctx.connect` | connect | 🤝 **a world that knows her** (ci/connected; `3d/docs/next/ci-connected.md`). Connections are DATA rows in `features/connect/data.js` › `ROWS` (or `ctx.connect.add(row)` from your own feature): `{ id, who (a PEOPLE key), where: a room id (the person in it speaks a beat after she walks in — interiors' `interior:enter`) \| "text" (a 📱 text, checked every 3 s while she's free) \| "greet:<place>" (your code asks `greet(place)` → the line, effect applied, or ""), person: [room person ids], when(C) → bool, line(C) → the WHY in the person's words, effect(C, A), cap: { days }, offer?: true, adult?: true, knows(C) → her line in 📱 › 💬 Messages › 🤝 Who knows you }`. `C` = standing DERIVED from what features already count (`stat(id)` the shared stats · `visits(room)` · `word(id, days)` · `coins()` · `wearing(piece)` · `local()` · `loss()` today's casino loss · `bet()` · `lanesBest()` · `tickets()` · `hotelGuest()` · `notoriety()`). `A` = the effects: `offer({ kind: waive \| off \| open, where, max \| pct + cap, say, days })` — ONE waiting at a time (`waive(roomId, n)` is asked by interiors' `Room.pay`, `discount(price)` / `discounted(off)` by garage/buy.js `pay`, `take(where)` by a place: Sal's haggle) · `boost(id, from)` (ctx.perks) · `ping(pinId)` (a lead, only when no pin is set) · `refuse(what)` (`refused("testdrive")`: Refael's lot) · `word`. Word gets around = `did(id, data)` → features/memory's log (`w:<id>`; memory's own `booked` reads too); fed from `casino:jackpot` / `casino:bet` / `lottery:settle` (≥ 500 = `bigwin`) and `shops:test` after a `wreck` (`testwreck`). Never coins; once a real day (or `cap.days`); nothing in Dina's mode or a party's rooms; `adult` rows off with `ctx.adult`. Events `connect:fire` {id, who, where} · `connect:use` {id, kind, where, n}. Test `connected`. |
| `ctx.talk` | connect | 🗣️ **the talk of the town** (ci/polish-connect, `connect/talk.js`): `line(kind, { room, where, lead })` → what a street · ima · food · bar · law · money · hall · shop · travel · desk person has to say to her now (a tale from elsewhere, else — `lead: true` — a place she has never been), or "" · `has(id, days)` (is it news?) · `tell(id, v)` · `been(place)` · `heard()`. Data: `tales.js` (event or counter → words + lines), `leads.js` (place → who mentions it, when she is done). Who speaks in which room: `talk.js › VOICES`. Solo only (like connect); never in Dina's mode; pays nothing. Which features nobody notices: `node scripts/connect-map.mjs`. A line in a room waits until she is within 4.2 m (`connect/index.js › whenNear`) and is not talked over (`rt.bubble(…, { hold: true })`). Multiplayer: her own lines, to her (golden rule 11: a line said to her) 🫶 `carrying()` → the favors she's doing for somebody (`favors.js`: `{ f, did }`); events `connect:favor` { id, st: asked \| did \| over, did }. A favor's `on` must be reachable any time (no two-hour wait) and lead back to its person. |
| `ctx.landlady` | landlady | 🫱 **her tenants + Mrs. Luxenbaum** (ci/polish-connect; `?landlady=0`): `on` · `open` ({ kind: "tenant" \| "rival", home, id } what waits for her now \| null) · `room(rt, at)` (realestate's house calls it when a tenant lives there: the trouble is staged) · `settled(id)` (a tenant for life: rent.js never has them away) · `peace` · `debug`. Events `landlady:open` / `done` { id, name?, n? } / `left`. See Landlady at the end. |
| `ctx.react` | react | 🌍 **the world reacts** (roadmap 61, `ci/react`; ARCHITECTURE › The world reacts). `on` · `facts(scope?)` → { generous, crooked, wild, feared, trusted } 0–3 (scope: a group `street · law · bar · hall · trade`, a cast id, a town id → its street, none → everyone) · `is(fact, scope?)` (level ≥ 2) · `level` · `state()` → sober \| tipsy \| drunk \| high (features/buzz's boosts, feature-detected) · `did(kind, marks, witnesses, group)` (a deed: who SAW it decides who knows) · `stances(person, { only, bribe })` → [{ id, icon, label }] · `resolve(stance, person, { bribe, record })` → { ok, score, marks } (the person's nature + the facts; no dice) · `talk(person, { ask, only, bribe, io })` (a stance menu + "Not now") · `haggle` / `stop` / `bouncer` (the wired talks) · `seen()` (one line per group for 🤝 Who knows you) · `end(thread)` · `flag(k)` · `refused("barDrink")` · `waiting` · `add(row)` / `addWorld(row)` / `addLine(l)` / `addPerson(id, rec)` · `ROWS` `CHAINS` `CAST` · `debug`. Events `react:offer` {id, ch} · `react:choice` {id, key, out, end} · `react:snooze` {id, why} · `react:stance` {id, person, ok}. Tests `react`, `reactrules`. |
| `ctx.tamper` | tamper | 🔌 **tampering** (roadmap 57, `ci/tamper`; behind `features/tamper/data.js` › `SWITCH`, `?tamper=1`). `on` · `live` (she can do one here, now) · `call()` (📞 the noise complaint) · `endAll()` (tests) · `flag(id, x, z)` → the live flag of that id (`dark` / `flood` / `jam` / `blind` / `decoy` / `away`) covering a world point, or null · `flags()` (every live flag, hers + friends') · `sites()` (world x, z + where she stands) · `raise(siteId, {force, via})` (tests / other features; `via: "phone"` = phonestore's 📡 Remote: nobody saw, nothing goes wrong, no item) · `check(siteId, {via})` → "" / `live` / `cool` / `edge` / `need` / `off` · `traced(siteId)` (the Remote was traced: the bill + the cooldown + 1 of the 3 a day, no flag) · `debug`. Hooks it ANSWERS: law `copSight` / `copLook`, cameras `camBlind`, homes `homesVisit`, town `patrolBlind`, storefronts `shopDark`. ARCHITECTURE › Tampering. |
| `ctx.phonestore` | phonestore | 📱 **the phone store** (roadmap 59, `ci/phonestore`; ON since 2026-12-07 — `features/phonestore/data.js` › `SWITCH`, `?phonestore=0` off). `on` · `live` · `model()` (her PHONES row) · `can(k)` (`cams` / `cops` / `radar`) · `caseHex()` · `owned()` · `buy(id)` / `case(id)` (→ `{ ok, why, paid, off }`, through garage/buy.js) · `priceOf(id)` / `tradeIn(id)` · `on_(v)` (tests) · `bureau()` → `{ step }` (🕴️ the Bureau's case: 0 · 1 the line · 2 the van) · `bureauOn` · `debug`. Events `phonestore:buy` / `:case` / `:model` / `:enter` / `:bureau { step }` / `:knock { where }`. ARCHITECTURE › The phone store. |
| `ctx.dmv` | dmv | 🪪 **the licence** (roadmap 53, `ci/dmv`; ON since 2026-12-07 — `features/dmv/data.js` › `SWITCH`, `?dmv=0`). `live()` · `points()` / `records()` (camera tickets READ from `ctx.cameras`, court records; faded / spent flags) · `suspended()` / `daysLeft()` · `suspend(why)` (features/buzz's 2nd DUI) · `reinstate(how)` · `roadTest()` (features/parking: the START box starts a run without the unlock) · `stopBlocked()` · `enter()` / `spot()`. Events `dmv:<suspend · reinstate · points · warn · stop · number · called · paid · quiz · booked · roadPass · class · enter · fee>`. |
| `ctx.apps` | apps | 📲 **apps on the Kumquat phones** (roadmap 63, `ci/appstore-ugc`; `features/apps/data.js` › `SWITCH`: ON since 2026-12-08, `?apps=0` off). `on` · `live()` (the switch, not Dina, a Kumquat 7 +, the iPhone brake) · `tier()` (0–3, from `ctx.phonestore`) · `slots()` · `list()` → `[{ id, name, by, blurb, about, perms, kept, usable }]` · `kept()` · `keep(id)` → `{ ok, why? }` · `drop(id)` · `open(id)` (the phone opens on that app) · `allow(id, perm, yes)` · **`sdk.add(row)`** — a feature gives apps something to READ: `{ name: "ns.fn", min, max, perm?, gives, doc, eg, fn: (…args) => plainCopy }` (never replaces a row; never a row that moves coins, items or the save) · `sdk.rows()` · `sdk.version`. Events `apps:open / close / keep / drop { id }`. |
| `ctx.power` | power | 🎩 **wealth becomes power** (roadmap 58, `ci/power`; behind `features/power/data.js` › `SWITCH`, `?power=1`). `on` · `rung` (0–5) · `standing()` → `{ w, rung, name, line, parts, top, next }` (rules.js, pure; from `ctx.bank.worth()`, homes, cars, `ctx.playershops.mine()`, her own lifetime-spend + played-day counters, a warrant, a scandal) · `facts()` · `favours()` / `mayor(kind)` (`permit` · `ticket` · `ribbon`; ONE a real week from rung 3) · `mayorLeft()` · `pass(charge)` (law/cops.js › notice asks on a 2nd PETTY strike: the captain's line → one more warning, 2 a real week from rung 2; never reckless, never once a call-in is on) · `welcome(town)` (town/index.js's welcome sign asks: "ribbon cut today by …") · `scandal()` · `risk(kind)` (an envelope's odds in words — cityhall's inspector row asks) · `deals` { `offers(who)`, `deal(kind)`, `list()`, `gossiping()` } · `jet` { `jetRows()`, `fly(how, { walk })`, `buyJet()`, `board(dir)`, `flyWhy(dir, { gate })`, `where()`, `gate()`, `stand`, `cabin`, `hire()`, `hired()`, `ride()` } · `plaques` { `PLACES`, `recordOf(id)`, `textOf(id)`, `mine()`, `sponsor(id, text, price)`, `report(id)`, `refresh()`, `atPlaque(id)`, `built` } · `debug`. Events: `power:rung` · `power:favour` · `power:pass` · `power:sponsor` · `power:dinner` · `power:report` · `power:deal` {kind, phase made|exposed} · `power:jet` · `power:driver`. ARCHITECTURE › Wealth becomes power. |
| `ctx.bigidea` | bigidea | 📐 `on` · `open({ where?, how?, do?, what?, idea?, run? })` the sentence screen with those words filled in · `town(id)` → the town's numbers −100 … 100 (`{}` = as always) · `going()` · `ideas` (the pure contract). Events `bigidea:start / event / answer / end / ripple`. |
| `ctx.scandal` | scandal | 📰 **scandals** (roadmap 67, `ci/scandal`; `features/scandal/data.js › SWITCH`, `?scandal=0`). `on` · `stories()` (the world's + hers) · `front()` → `{ s, o, head, stage, heat }` · `under(id \| "mayor:<town>")` → the person's line while that official is under fire, else "" (power's `mayor()`, `pass()` and `deals.offers` ask) · `open(story)` (power's `scandal(story)` is the door for hers) · `learn(who, from)` · `held()` · `use(key, "tip" \| "rival" \| "hush" \| "keep")` · `herHeat()` · `shoppers()` · `way(id, "sorry" \| "amends")` · `today()` · `debug`. Events: `scandal:open` · `scandal:stage` {id, stage, verdict?} · `scandal:learn` · `scandal:use`. ARCHITECTURE › Scandals. |
| `ctx.secretary` | secretary | 🗂️ **a secretary** (roadmap 66, `ci/scandal`; `features/secretary/data.js › SWITCH`, `?secretary=0`). `on` · `atDoor(town)` → City Hall's secretary with her character · `meetDay()` · `boss()` (why she'd need one: shop / route / mayor / ceo / listed) · `candidates()` · `hire(id)` · `raise()` · `fire()` · `mine()` · `calendar()` → [{ icon, text }] · `debug`. Events: `secretary:meet` {town, how booked\|fund\|met} · `secretary:spill` · `secretary:hire` · `secretary:leak`. Hooks it uses: cityhall `LOBBY_BUILDERS`, careers `desks.js › EXTRA`, power `mayor(kind, { meeting })` + `scandal(story)`, scandal `learn` / `under`. |
| `ctx.highlife` | highlife | 💸 **the high life** (roadmap 77 C, `ci/highlife`; `features/highlife/data.js` › `SWITCH`, `?highlife=0`). `on` · `jetWhy(dir)` (power's `flyWhy` asks: "" or Captain Bracha's line when the crew walked) · `payUp()` · `keeps()` · `heat(k)` · `owing` · `behind` · `walked` · `aboard` (`boarding`, `seat`, `rowLabel`, `talk`, `invest(n, side)`, `word()`, `carry()`, `landed()`, `settle()`, `flight`, `AX.force`) · `debug`. ARCHITECTURE › The high life. |
| `ctx.fedprison` | fedprison | 🏛️ **the federal prison** (roadmap 78, `ci/fedprison`; `data.js › SWITCH`, `?fedprison=0`). `on` · `federal(charges)` → the federal ones · `isFederal(c)` · `tag(key)` (another feature's charge is federal: a substring of law's charge strings) · `sentence(charges)` (straight there, no trial) · `term` (a copy) · `serving` · `debug`. Law asks it at a JAIL verdict through `ctx.law.onSentence(fn)` (fn(charges) → null \| { caption, go(data) } — law/service.js `SENTENCE_CLAIMS`, one line in court.js). The camp is LOCKED through the interiors engine's `def.locked(rt)` / `def.onLocked(rt)` (no Back → leave, no 🚪 button, no "leave" in the hint). |
| `ctx.bank` | bank | 🏦 **bank accounts** (roadmap 56, `ci/bank`; behind `features/bank/data.js` › `SWITCH`, `?bank=1`). `on` · `open` · `balance` · `played` (its own played-day clock) · `score()` → { score 300–850 \| null, tier, parts, top (the two that move it most, in words) } · `facts()` · `cover(short, why)` (THE DEBIT CARD — `garage/buy.js` › `pay()` asks it when her pocket is short: the account tops it up, all or nothing, abroad + 3 %) · `levy(n, why)` (`law/rules.js` › `levyCoins`: a court fine reaches the account) · `deposit(n)` / `withdraw(n, fee)` · `atm(id)` (useit's ATM opens the account card) · `addAtm({ id, name, foreign })` (abroad's cities, later) · `openAccount()` · `account()` · `hold(ms, why)` / `held()` / `heldUntil` (a timed HOLD on her credit cards — phonestore's Bureau: no card payment, no new card, no new loan, her score + missed payments untouched, debit + cash work; lifts by itself on the real clock; the account card says "❄️ Frozen until …"). **Cards (landing 2):** `payWith()` / `setPayWith("cash" \| "debit" \| card id)` · `charge(n, kind)` (`pay()` asks it first; null = not a card / refused → pocket + debit) · `canPay(price, kind)` (also `garage/buy.js` › `canPay` — a screen that greys a BUY asks this) · `offerAt(where, io)` (where = "bank" \| "clothes" \| "sal" \| "tka" \| "hotel"; io = { say, choose } in that place's person's voice) · `applyFor(id, deposit)` · `addCard(row)` (a CARDS row: `{ id, name, issuer, at, min, needs(f), limit(score, f), annual, rate, late, pts(kind), noFx, lounge, discount }`) · `payBill(n)` · `redeem(id)` · `lounge()` · `readMail()` · `owed` · `cards()` · `statement` · `worth()` → { coins, banked, debt, score, tier, homes, cars, net } (homes + cars at what she paid; no market; nothing reads it yet — `rules.js` › `worth`). Events `bank:apply` · `bank:charge` · `bank:statement` · `bank:late` · `bank:pay` · `bank:redeem`. **Loans (landing 3):** `loansOn()` · `loans()` (+ owed, payoff) · `debt` · `due` (loans + the cards' minimum) · `blocked(kind)` ("" \| "account" \| "frozen" \| "lien" \| "one") · `blockLine(why, q)` · `quotes({ lender, kind, price, first })` · `canFinance(kind, price)` · `canDown(n)` / `payDown(n)` (pocket, then the account — never a card) · `loanScreen({ lender: "bank" \| "sal" \| "tushla" \| "refael", kind: "car" \| "home" \| "shop", what, label, price, first, who })` → the signed-for quote \| { ok: false, why } \| null · `sign(q, { kind, what, label, id })` (after the seller delivered) · `payLoans(n, id)` · `payDue()` · `payOff(id)` · `loanOn(what)` · `payoffFor(what)` · `settleSale(what, n)` (realestate's sale pays the bank first) · `lien()` · `carry(id, m)` (realestate's old mortgage → the bank at what's left). Event `bank:loan` {id, phase: signed \| missed \| repo \| repoBack \| lien \| plan \| caughtUp \| paidOff \| sold \| carried \| collector}. The money rules are PURE in `rules.js` (Node runs them: test `bankrules`). Events `bank:open` · `bank:move` {k, n} · `bank:day`. Never pays her (no interest). Off in Dina's mode. See § The bank. |
| `ctx.region` | abroad | ✈️ **THE ONE GATE OVERSEAS** (roadmap 49; `3d/docs/next/ci-israel-1.md` has the audit). `id` ("us" \| "il", saved) · `abroad` (bool) · `allows(kind)` (false for the US-only ids in `features/abroad/data.js` › `US_ONLY`: towing, Chaverim, City Hall, the realtor, Hatzalah, Shomrim, police, I.A., impound, valet, bring-my-car, jobs…) · `label(id)` · `set(id, why)` → event `region` {id, from, why} · `ilTime(t?)` → { h, dow, shabbos, label, date } (New York + 7 h; Shabbos by Israel's clock — stage 2 reads it). Abroad is an ACTIVITY in core's one-activity rule (`addActivity("abroad")`): every scheduler that asks `ctx.engaged()` stays quiet there, no per-feature edits. Asked by: friends (the knock's sealed `rg` — JOIN never crosses an ocean, presence "✈️ in Israel"), party (`room` + "IL"), multiplayer (EVERYONE = `ILlobby` abroad, no place rooms — client-chosen names, no relay change), community/calls (a US contact answers, does nothing), cars + world/depart (runStart skips), realestate's `goBlock`. A new US-only thing: add its id to `US_ONLY` and ask `ctx.region.allows(id)`. |
| `ctx.abroad` | abroad | ✈️ **the trip to Israel** (stage 1, behind `?abroad=1` — data.js › `SWITCH` — until a city is in). `status()` → { phase (none · open · booked · checkin · security · passport · boarded · missed), f (the flight), left, dir, standby, cls, group, seat } · `statusLine()` ("TKA 36 boards in 6:40 · Gate 18 · you still have to clear security" — the ✋ and the 📱 say the same) · `ticket` · `passport()` · `onSale(dir)` · `fare(f, cls)` · `buy(k, cls)` · `at` ("benGurion" \| a destination id \| "") · `startAbroad()` · `deport(why)` · **`addDestination({ id, name, emoji, line, go(), start() })`** — stage 2's way in: Ben Gurion's kerb lists it, `go()` takes her there from the kerb (behind the travel card), `start()` begins a run that starts abroad there (a reload, ▶ PLAY) · `destinations()`. Events `abroad:ticket` · `abroad:step` · `abroad:board` · `abroad:cabin` · `abroad:landed` {dir} · `abroad:benGurion` · `abroad:home` · `abroad:turnedBack` · `abroad:deported` · `abroad:courier`. `ctx.onegame.home()` abroad = `startAbroad()` (never Midwood). Nothing pays coins. Tests `abroad`, `abroadmp`. |
| `ctx.places` | world | `add(def)` a pull-in place (`{id, name, icon, kind, where(mode) → [s…], d, bay: {half, d0, d1}, model, sign, colliders(spot), host(spot), cam(spot, t, pos, look), dur, beats: [{t, run(spot)}]}` — a town can register its own) · `get(id)` · `list()` · `spots()` (built ones near the car) · `at(id)` (positions this mode) · `visits(id)` · `inside` · `visit(key)` · `home {ready, phase: "parked" \| "arriving", park {x,z,h,s,d}, parked(), depart(), holiday(), decor, extras}` · `debug {clock(v), localClock(date), parkNow(), holiday()}`. Events `world:depart` {mode}, `world:home`, `world:visit` {id, s}, `world:holiday` {id} |
| `ctx.exits` | exits | `rests` (`[{s, k, name}]` planned this run) · `spans()` (`[{a, b}]` each rest area's signs → accel lane: town's exit planner keeps out) · `inside` (the rest area she's in, or null) · `next` (what the next-exit chip shows) · `dealOfDay` · `debug.{RS, LY, LIFE, restAhead(ahead), pt(i, u, d), actAt(kind), modelsReady()}` — 🛣️ highway exits & 🅿️ rest areas (`features/exits/`). Events `exits:rest` {phase: enter \| leave, s, name}, `exits:talk` {id}, `exits:food` {id, cost}, `exits:restroom` {gag}, `exits:vending` {result}, `exits:souvenir` {id}, `exits:picnic`, `exits:dog`, `exits:pump` {result}, `exits:mechanic` {result}; stats `restStops`, `restMeals`, `restRestrooms`, `restSnacks`, `restKicks`, `restSouvenirs`, `restPicnics`, `restDogPets`, `restTalks`, `restFills`, `restRepairs` |
| `ctx.unstuck` | unstuck | 🆘 "I'm stuck": `now({ car })` (rescue now — no confirm, no cooldown check; `car: true` on foot brings her parked car too) · `offer()` (is 🆘 in the pause menu now) · `refusal()` (why it'd be refused — a party game, a race, the parking challenge — or null) · `cooldown` (s left) · `spot("car" \| "foot" \| "kerb")` (the nearest surely-normal spot) · `normal(x, z, kind)` (why a spot isn't normal: `collider:<kind>` \| `block` \| `water` \| `car` \| `parked` \| `nan` — or null) · `debug.{U (log, autoOff…), badNow(), clearFades(), carBad(), hatch, button}`. `ctx.pauseHatch` (set by it every 0.5 s): a non-pausable world state that has hung — app.js / `pause()` let Esc / Options / ❚❚ pause it. Event `unstuck` {how, auto, dist}; stat `unstucks`. ARCHITECTURE › I'm stuck |
| `ctx.feel` | feel | `damage.{k, stage, info(), repair(why) → bool, hit(side), undo(n)}` — the wear on Lulu's own car (k = hits shown, stage 0–4: dents → cracked windshield → smoking hood → last heart: hubcap off + dragging bumper; never more than the hearts lost) · `debug.{wear(k, side), audio(), emitters(), passes(), muffle()}` |
| `ctx.life` | life | 🍃 ambient details, all local + cosmetic (`features/life/`): `info()` (`{on, foot, town, season, steps {n, kinds, surf}, puddles {level, sites, drawn}, wind {gusts, leaves, flyers, piles, pilesKicked}, ambience {sounds, kinds, crickets}, splashes, carSplashes, soaked, flyersRead, pilesKicked, puffs {chimneys, smoking, manholes, steaming, vents, chim, steam, vent, smelled}, pigeons {flocks, live, drawn, flying, scattered}, alarm {live, alarms, blinks, lines}, friends {near, steps, surf}, lines}`) · `sounds` (get/set: ⚙️ 🐦 Street sounds) · `debug.{rain(level \| null), season(s \| null), gust({dir, leaves, flyer, flyerIdx}), flyer(i, dir, lat), happen(kind), puddle(kind), pile(), probe(kind), off(v), stats, WIND, cold(v \| null), puff(kind), flock(kind), scatter(kind), lineReady(), fakeParty(p), PUFF, PIG, ALARM}`. Events `life:gust` {dir} · `life:pile` {x, z, car} · `life:flyer` {i, title} · `life:pigeons` {x, z, why, kind, n}; stat `leafPiles`. Round 3: `info().windows {houses, panes, drawn, lit, tv, dark, flips, fullT}`, `info().breath {on, breaths, people, exhaust, mist, mistOn, huff}`, `info().radio {hooked, topic, said, log}`, `info().storm {claps, dogs, blips, eeks}`; `debug.{pane(kind), house(), mist(v \| null), radio(kind), WIN, WN, BREATH, BR}`. Listens to `town:parkedHit` ({obj, alarm} — the bumped car), `foot:hotwireFail` ({obj, key, x, z, town}) and `atmos:thunder` ({near}); offers DJ lines through `ctx.hustle.radio.topical(fn)`. Reads (never writes) `ctx.atmos` (`night`, `wet`, `weather`), `ctx.town` (`plan`, `hideSpot`, `people()`, `homes`, `spot(name)`), `ctx.party` (`members()`, `remoteCar(uid)`), `ctx.foot` (`pos`, `vel`, `ground`, `airborne`, `bounds.zone`, `say`), `ctx.seasons` (`is`, `day`), `ctx.banter.bubble`, `ctx.car.fx` |
| `ctx.shabbos` | shabbos | `active` · `phase` ("drive" \| "arrive" \| "done" \| "late") · `left` (s to candles) · `total` · `dest` (Bubbe's house = `ctx.journey.stopS(0)`) · `start(via)` (a fresh rush, `G.mode = "shabbos"`) · `offer()` (Cruise: Ima's "Oy, it's erev Shabbos!" call; letting it ring turns the drive into the rush) · `friday()` · `atDoor()` (a Friday afternoon she hasn't made it yet, solo: world's home start makes it Ima's line, and her hop-in at home (`world:depart`, not `left`) arms the rush with via "home"; ▶ PLAY's subtitle says so — no title chip) · the result card's way out is 🏠 Head home · `records` · `debug.{date(iso), setLeft(s), setFrac(u), line(), props(), info()}` — 🕯️ Erev Shabbos Rush (`features/shabbos/`). Events `shabbos:start` {via, total, dest}, `shabbos:call` {i, result}, `shabbos:candles` {margin, pay}, `shabbos:late`, `shabbos:end` {made, margin}; stats `shabbosMade`, `shabbosLate`, `shabbosCandles`, `shabbosMargin` (best) |
| `ctx.seasons` | seasons | **stable "what is today" API for other features:** `day()` → the calendar day whether or not the decorations setting is on (the host's in a 🎉 party, null until it arrives; `?season=` previews count) and `is(id)` (`"friday"` = Friday afternoon, `"shabbos"`, `"chanukah"`, any id in `seasons/calendar.js › DAYS`) — read these, don't re-derive dates; `today()` (what the world is DRESSED for — null with the setting off) → `{ key, heb: {m, d}, wd (the Hebrew day's weekday, 6 = Shabbos), evening, ids, main, chanukah (1–8), shabbos, yomtov, erev (Friday afternoon), candles, quiet, forced, source: device \| pinned \| forced \| host }` · `ids` · `main` · `on` · `dressed` · `info()` · `debug.{season(id, n, {wd, eve}), date(iso), lit(0..1 \| null), rebuild(), treat(x, z), stands(), items(kind), resetPaid(), D, S, SAVE}` — 🕎 the world follows the real Hebrew calendar (`features/seasons/`). Events `seasons:day` {main, ids, key}, `seasons:dress` {where, n}, `seasons:treat` {id, coins, paid}; stats `seasonsTreats`, `seasonsTreatCoins` |
| `ctx.decor` | decor | `owns(slot, opt)` · `placed(slot)` · `buy(slot, opt)` → `{ok, why: bought \| owned \| coins \| party \| bad}` · `place(slot, opt)` (free — she owns it) · `allowed()` (false in a 🎉 party) · `enter()` (✋ GO INSIDE from her porch) · `pick(slot)` · `slots` · `spent` · `sets` · `debug.{S, pickerSlot, outside(), doorColor(), calls(), spotAt(id), houseSpots, houseLocal(p), room(), reset()}` — 🛋️ Lulu's own house + decorating it (`features/decor/`). Events `decor:buy` {slot, opt, price} · `decor:place` {slot, opt, bought} · `decor:set` {id}; stats `decorBought`, `decorSpent`, `decorSets`, `decorVisits` |
| `ctx.onegame` | onegame | `home({ via, line, camBlend })` — back in the world at home on foot (a fresh `cruise` run: `startRun({ mode: "cruise", home: true, homeLine, camBlend })`, behind a `dissolve` unless `camBlend` glides it) — **use it wherever an activity used to end on the title** · `roadTrip(via, leg?)` (the Story Trip from inside the world: leg 1 = `ctx.journey.start(0, { home, homeAt })` — right where she stands at home; a later leg = `{ rolling: true }`, already moving, no 3-2-1) · `tripBlock()` ("" or why not) · `parking(via)` (the challenge: `ctx.parking.start({ challenge, from: via })`) · `parkBlock()` · `dina()` (`ctx.dina.start({ ret: "world" })`) · `tripLine()` (the next stop / tour / stamps html) · `info()` · `debug.{OG, SC, BT, BOOTH, suitcaseSpot, dinaSpot, boothSpot, unlockParking}`. Events `onegame:home` {via}, `onegame:trip` {via, leg}, `onegame:parking` {via}, `onegame:dina`. The 📱 gets NO new app (it stays one 3 × 3 screen): the 🗺️ Map app launches road-trip legs, and the 🅿️ challenge is a card at the bottom of 💼 Jobs — `JOB_EXTRAS` in `phone/apps.js` (`{ id, html(), bind(el, api) }`), the way to add a card instead of an app. startRun opts it adds: `home` (wantsDeparture from anywhere, not just the title), `homeAt {x, z, face}`, `homeLine`, `camBlend`, `rolling`. Test: `onegame` |
| `ctx.rides` | rides | `add(def)` a ride keyed by the shell's model key (see **Rides** below — a town brings its own vehicles + tricks) · `get(id)` · `list()` · `forKey(key)` · `current` (the live ride `{id, def, key, obj, t, siren, data}` or null) · `id` · `siren` / `setSiren(on)` · `act()` → the trick on offer `{id, emoji, label, ready}` · `use(via)` · `horn()` · `holdsHorn` (holding the horn is the trick right now — Shared Road's emote wheel stands down) · `nudge(range)` (cars ahead move over) · `stats` · `debug.{board(id), R, yieldingCount(), amb, ice, bus}` — 🚓🚑🍦 every vehicle Lulu drives is its own thing (`features/rides/`). Events `rides:enter` {id, key}, `rides:exit` {id, why}, `rides:siren` {id, on}, `rides:horn` {id, kind}, `rides:ability` {id, act, via}, `rides:ticket` {seen, left}, `rides:impostor`, `rides:spikes` {left}, `rides:megaphone`, `rides:patient` {phase: dispatch \| pickup \| drop \| late, pay?}, `rides:jingle` {parked}, `rides:cone` {served}, `rides:busstop` {s, riders}, `rides:fares` {n}; stats `ridesTried`, `ridesTickets`, `ridesImpostor`, `ridesSpikes`, `ridesPatients`, `ridesPatientsLost`, `ridesPatchUps`, `ridesCones`, `ridesFares`, `ridesTaxiBonus` |
| `ctx.moves` | moves | (`features/moves/`) 🏁 the skill moves + the style combo: `on` (get/set — the Moves page switch; off in `?test` unless `&enable=moves`) · `combo` {n, pts, mult, t, distinct, kinds} · `addMove(id, pts, label, {color, foot})` (feed the combo from your feature) · `keepAlive(sec)` (a link: hold the combo open) · `bank(why)` · `break(why)` · `turbo(tier 1–3, src)` (a mini-turbo) · `airBotched()` (play's touchdown asks) · `footMove()` (start the on-foot roll / slide / vault) · `drifting` · `driftTier` · `turboLeft` · `stars(id)` · `list` · `openPage(from)` (📒 › 🏁 Moves) · `debug {D, T, R, DR, W, B, X, TUNE, AIR, FOOT, PERF, LOG, foot(), callout()}`. Events `moves:move` {id, pts, combo, mult} · `moves:bank` {n, mult, pts, total, coins, why} · `moves:break` {n, mult, why} · `moves:turbo` {tier, src} · `moves:drift` {on, dir \| tier} · `moves:pit` {car} · `moves:air` {tricks, flips, rolls, spins, clean}; stats `moves3d`, `movesTurbo1/2/3`, `movesPerfectStart`, `movesSlingshot`, `movesBootleg`, `movesPit`, `movesAirTricks`, `movesCombo3`, best `movesCombo` |
| `ctx.meta` | meta | `stat(id, n)` / `best(id, v)` · `holiday()` · `calm()` · `openScrapbook(from, tab?)` (tab = an index or an added tab's id) · `openQuests(from)` · `addScrapbookTab({ id, icon, name, render(S) → html, wire?(card, rerender) })` (a page after Badges · Record · Crew · Stats) · `addBadge(def)` (a 3D badge, same shape as `BADGES`) |
| `ctx.day` | day | 📝 A DAY IN LULU'S LIFE (`features/day/`): a Cruise that starts at home hands Ima's list for today (seeded by the device's local date — the same all day): one errand at a real place (⛽ / 🌄 / 🏡 Bubbe's via `world:visit`, a town via `town:exit`), a side job (`hustle:end` pass), something silly (counted from `stat` events: pets, closeCalls, footChats, footInteriors); a HUD chip (the next thing + how far) and a light column over the target; all done → 🏠 home for dinner (pull into the driveway / walk up): world's `ctx.places.home.comeHome({ line })` plays the ending beat (state `worldHomeBeat`, skippable: parked, she walks up to the porch, Ima waves) and then glides down behind her on her feet at home (`ctx.onegame.home({ camBlend })` — a fresh run; the title without onegame). On a Friday afternoon (`world:homeStart` `friday`) the list waits: Ima asks for the Erev Shabbos Rush instead (walk off and the list is back). Each item pays `PAY.item` (15) once a day, dinner `PAY.home` (40) once a day. `active` · `today` · `list()` · `done(id)` · `complete` · `home` · `imaLine()` (world's door line) · `ITEMS` · `PAY` · `debug.{date(yyyymmdd), target, beacon, chip, activate}`. Events `day:start` {list}, `day:tick` {id, pay}, `day:home` {pay}; stats `dayItems`, `dayDone`. Test: `scripts/tests3d/day.js` |
| `ctx.lulu` · `ctx.carBuild` | lulu | 🎞️ THE ANIMATED LULU + HER IMPROVED CAR (ci/animate, owner 2026-11-29). **Every Lulu on foot** spawned through `core/people.js` › `spawnPerson("luluPerson[_bouncy\|_avigail]")` (hers, friends', strangers', rooms, cutscenes) comes from `setPersonFactory` as a `LookPerson` (`features/lulu/person.js`): a skeleton (3d/blender/assets_lulu.py › lulu_rig / _bouncy / _avigail), Idle / Walk / Run cross-faded by `update({ walk })`, a lean into turns, every `update()` flag (sit bends her knees) and every `act()` GESTURE on top. Its `limbs.Body / Arm_L / Arm_R / Leg_L / Leg_R` are SOCKETS riding chest / forearms / shins in the old nodes' frames: whatever a feature hangs on them follows her bones, and a turn a feature puts on one after `update()` (a room's `post()`, a cutscene) goes to the real bone at prerender (`handOff`). Cheap: animation LOD (every 2nd frame from 18 m, 4th from 40 m, none off screen), a one-draw shadow (a merged shadow-only mesh whose material is visible only inside `renderer.shadowMap.render` — three.js tests a caster's layers against the MAIN camera, so a layer trick casts nothing), none beyond 30 m; a budget per level (LOW 7 · MEDIUM 7 · HIGH 64 skinned Lulus, hers first — `outfit === undefined` — the rest today's). Falls back to today's Lulu: `?look=0`, another hairstyle, a model still loading, over budget. In the car she stays today's figure (banter/rig.js). `ctx.lulu.info()`. **Her car:** `models.lulu` is a getter over `ctx.carBuild.pick(driven)` → `lulu_car_full` (HIGH; MEDIUM for the car she drives) · `lulu_car_lite` (MEDIUM copies; LOW for the car she drives) · `lulu_car` = base (LOW copies, `?look=0`); **the far tier** (MEDIUM): a copy of the lite build more than ~40 m from the camera swaps its parts' shapes for `lulu_car_far`'s (10.5k vs 14.6k; nodes, paint, wheels, anchors, kits untouched — copies are caught at `template.clone`, the car she drives never swaps; `FARTIER` in car.js); `ctx.carBuild.extraTris()` = the triangles her driven car adds over today's (the town tests' allowance); same part names (template + budgets at the top of assets_lulu.py). Test `scripts/tests3d/lulu.js`; pictures `3d/docs/qa/lulu-sweep-*.jpg`. |
| `ctx.carDoors` | cardoors | 🚪 CAR DOORS (ci/cardoors, owner 2026-12-04: "Anything that doesn't have animation should be added"). **Getting in** (foot › `hopIn`): she walks to the driver's door (or the passenger's when she's on that side — she slides over), it swings open in front of her, she steps over the sill and sits — seated in ≤ ~0.7 s (`GETIN`), steering hers at once (`enterCar` at the sit), the door then shuts on the car she drives (`doorBehind` → `shutDoorBehind`). **In a hurry** (a cop chase, running, the run button held): today's 0.42 s hop (`HOP_IN`) — over the convertible's door (foot code 3, the vault), or a hard-top's door yanked open and slammed. A second ✋ seats her at once. **Getting out** (`droveOff` / `parked`, foot › `doorOut`): the driver's side unless it's blocked (`stepOutBlocked`: `ctx.unstuck.normal` — a wall, a car, something solid — or a travel lane with a car coming within 45 m, ≤ 2.8 m to the side), then the passenger's; both blocked → today's rule (toward the roadside); walking at ~0.5 s as before, the door shuts behind her (`GETOUT`). **The trick, no extra draws while shut:** her convertible's doors are part of the merged body mesh — the first time one is asked for, each per-material body geometry is re-ordered IN PLACE so the doors' triangles sit at the end ([rest \| left door \| right door], region `LULU_DOOR`; shared by every copy, cached on `geometry.userData.doorCarve`); while a door is open THAT car's body meshes draw a view of the same buffers that stops before the doors (`drawRange`) and each door is drawn from a pivot at its hinge (`CarDoor_L / _R`); all shut → the views go, the car is exactly as before. Builds with door nodes (ci/carlook FULL: `Door_FL / Door_FR`) just turn those. LOW graphics + today's base car (`?look=0`): no door — the hop. A moving car's doors shut (> 4 m/s); a car that leaves the scene has its doors shut + restored. API: `has(obj, side)` · `swing(obj, side, k, dur)` · `set` · `angle` · `shut` · `open` · `forget` (parts swapped in the same object) · `leaveBeat(src)` / `arriveBeat(obj)` (other players' screens) · `debug`. **Other players see it (0 messages):** her foot code is 8 (into / out of a car) through the door beat; a stranger's / friend's screen that sees her switch car → foot with code 8 leaves a stand-in of her car there for 0.9 s with its door swinging open and shut (multiplayer/ghosts.js — the baked ghost body is marked `doorKind: "lulu"` and carved the same way; party/remote.js for friends), and foot → car after code 8 / 3 shows her car with its door shutting. **Hard-tops** (a borrowed parked car, a hailed car, the valet's sedan, Ima's minivan, a borrowed ride she gets out of): their road builds have no door, so for the beat the car is DRESSED in its FULL build (ci/carlook — the one she'll drive, with real `Door_FL / Door_FR`): its own parts hidden, the full build in the same paint stands in (`dress(obj, key, colors, side, { auto })` / `undress`; foot warms the full build when she starts hotwiring / hailing — `warm(key)`; not loaded yet → the hop); getting out, it goes back to its road build once its door has shut (`auto`). Ima's minivan uses its hinged driver's door (its sliding door is the back one). **Her other parked cars** (`features/cars` › getIn, landing 2): ✋ GET IN opens THAT car's door (`hopInto(v, { door, before })`); the parked car stays on the street while she steps in (`p.boarding`, ≤ 3 s, its props tick leaves it alone) and leaves it at the seat (`before` → `drop`), when her driven car takes its place. **A friend's 🚗 RIDE** (`together/car.js`, landing 2): from the passenger's side her friend's car's passenger door opens for her (`door: rc.v.model`, `seat: "passenger"`) and swings shut behind her on THEIR car (never snapped — it stays on the road as it is); from the driver's side it's still the hop. **Fares + the crew** (`hustle/rider.js`, landing 4): her passenger door opens as they reach it, they step in over the sill and it shuts after them; out the same way (LOW / no door: today's hop). Stepping out, the parked car rises a touch on its springs (`ctx.anim`). Tests `scripts/tests3d/cardoors.js` (+ PASSENGER) + `cardoorsmp.js` (two pages, local relay) + `cardoorscars.js`; pictures `3d/docs/qa/cardoors-*-2026-12-04.png`. |
| `ctx.anim` | core/anim.js | 🎞️ one-line prop animation on `core/tween.js` (game time): `hinge(obj, axis, angle, opts)` from the rest angle · `to(obj, props, opts)` · `pulse` · `shake` · `ok(obj)` · `stop` / `busy`. Throttled by graphics level: farther than LOW 28 / MEDIUM 50 / HIGH 90 m, or past LOW 24 / MEDIUM 80 / HIGH 240 moving things → jumps to the end state. No messages: shared state animates on every screen by itself. |
| `ctx.alive` + `core/idles.js` | features/alive · core | 🎞️ places that move (ci/alive): every core/people.js Person standing / sitting with nothing asked of it plays the IDLE layer — weight shift, a slow look around, an idle clip every few s (`IDLES`: watch look scratch fold hips sip phone stretch shrug nod type wipe read rock sigh clap groove) picked by seed + `person.idleRole` (`ROLES`: clerk guard wait seat study parent fan listen — rooms infer it from the person id / model, `spawnPerson(key, { role })`), hands that talk with `talk`; `person.lookAt(x, z, secs, world)` / `glance` turn head + shoulders; `person.idleOn = false` = stands still (every Lulu model is). Within LOW 14 / MEDIUM 32 / HIGH 60 m of the camera, ~1 µs a person. homes' instanced crowd uses the stateless `idleAt(a, seed, t, sit)`. `reactNear(kind, x, z)` (via `ctx.alive.react`): people near her honk / roll / jump / item look, flinch, clap. Rooms with nothing moving get a wall clock on the world clock + a ceiling fan (`ctx.alive.loop(rt, "clock" \| "fan", at)`; SKIP = rooms other branches own). Off: `?idle=0`, `?alive=0`. Test `alive` (the survey). |
| `ctx.look` | looktest | 🎨 THE LOOK TEST (`ci/looktest`, evidence for the owner's engine question): **asleep unless the page has `?look=2`** — no model loaded, no hook, no panel, the renderer untouched. With it: `models.lulu` hands out `looktest_car` (the car she drives, MEDIUM / HIGH) or `looktest_car_lite` (copies; LOW: only the car she drives, copies stay today's); `core/people.js` › `setPersonFactory` builds a skinned Lulu for the plain `luluPerson` (`features/looktest/person.js`: Idle / Walk / Run cross-faded by speed, the old poses laid over bone by bone, clothes sockets Body / Arm_L / Arm_R, animation LOD, a one-draw shadow on layer 1; a budget of 3 / 10 / 64 by tier); the light by mode `off · new · lite · full` (Neutral tone mapping, a warmer sun, PCF soft edges; the sky env map from `core/gfx.js` › `skyEnvTexture` on the whole scene on HIGH / `full`, on cars + people only for `lite`; the bloom on MEDIUM for lite / full). `ctx.look.live` = what's on now; the 🎨 panel (`panel.js`) flips car / Lulu / light / time live and shows fps over 2 s. Models: `3d/blender/assets_looktest.py` (+ Kenney's CC0 car in `3d/blender/vendor/kenney_car-kit/`). Test `scripts/tests3d/looktest.js`; pictures + costs `3d/docs/looktest/` (`scripts/looktest/*.js`). |
| `ctx.whatsnew` | whatsnew | ✨ WHAT'S NEW (owner 2026-11-29: patch notes on the title for a returning player, "written good", some things kept secret). `unseen()` (ids) · `chipShown()` · `open(from)` · `markSeen()` · `returning()` · `incoming(list)` (the notes of the copy the iPhone app is about to switch to — `native/ota.js` hands it the stable manifest's `notes`; the ones this copy lacks join the list + the chip at once, same ids) · `debug.{S, NOTES, pick, history, visibleNotes, HIST, incoming}`. The card is the whole recent history (30 days, ≥ 20, ≤ 60 notes; day headings; NEW tags; it scrolls), the same list from the chip, ⚙️ More and the ✨ row in 📱 Messages (shown while anything is unread). **The notes are data: `features/whatsnew/notes.js`** (newest first; `{ id, date, kind: big · small · secret, emoji, title, text ≤ 140, hint (secrets), where? (a 📍 pin id → "Show me") }`; the house style is in its header; a secret's text is never shown — its `hint` feeds the one teasing line). The chip (a titleInfo button in the home notes, under the tiles; a dot = unread) shows only to a RETURNING player (`f.whatsnew.played` from a `run:start` on an earlier visit, or the save already knows: `best` / `arrivals` / `f.meta.tutorialDone`) with any note she hasn't seen (`f.whatsnew.ids` — by id, so a secret or a note added later the same day is never skipped; a day whose only news is a new secret still shows the chip, and its hint takes the teaser first); never a pop-up, never on a first visit (a new player starts with everything seen), never the focus (▶ PLAY keeps it). The card: "Since you were gone", ≤ 6 (big first, shown newest first); a long absence (> 6 over more than a week) → "This week / Earlier", ≤ 10; ✋ Got it marks them seen. Always reachable: ⚙️ More › ✨ What's new (the latest week's notes). `f.whatsnew` rides in the 💾 save code. ?test: off unless `&enable=whatsnew`. **Landing something a player would notice → add ONE note (≤ 2 a landing; AGENTS golden rule 2).** Test `whatsnew.js` (the data checks, first visit, returning, reload, legacy save, 844×390 / portrait / TV, a controller) |
| `ctx.install` | install | 📥 INSTALL ON THIS PC / PHONE (roadmap 46, optional): `info()` → `{ sw, registered, killed, kept, canInstall, installed, native }`. The website is an installable app (`/manifest.webmanifest`, linked from `3d/index.html`'s head: start `./3d/`, scope the whole site so Classic 2D is covered too). `features/install/` registers **`/sw.js`** (scope `/`) once the title is up and the browser is idle — never from a boot script, never inside the iOS app (`capacitor:` / `Capacitor.isNativePlatform()`), never on plain http, never under automation (`?test` / `navigator.webdriver`) unless asked (`&enable=install` / `?sw=on`). The worker only keeps files and is never the reason a request fails (any error inside it → a plain `fetch`): pages / code / css / json **network first** (the kept copy only offline — nobody is stuck on an old game); big files (`.glb`, `vendor/`, audio, images) **cache first**, kept as fetched (the first start's own downloads handed over afterwards, from the browser's cache), a day-old copy re-checked in the background, a 150 MB cap (oldest out). **Before every push to main run `node scripts/sw-version.js`** — `/sw.json` `assets` is the key of EVERY cache-first file (whatever sw.js's `BIG_RE` matches, minus docs / store art); the worker reads sw.json beside every start (never holding the page) and drops its kept files when the key changed, so a new model / three.js / texture arrives on the next start (make_assets.py runs it; the Smoke workflow and `install.js` fail while it's stale). No `skipWaiting`: a new sw.js applies on the next start. **Emergency:** `"off": true` in `/sw.json` (the worker removes itself + its caches at the next start, the game unregisters it too) · a player's `?sw=off` · last resort, a sw.js that only skipWaiting()s and unregisters itself (the recipe is in its header). ⚙️ "📥 Install on this PC" / "…on this phone": only after the browser's `beforeinstallprompt` (held back with `preventDefault` — no mini-bar), hidden when installed (display-mode standalone) / in the app; installed on a computer → "⛶ Go full screen". No title tile, no pop-up. Test `scripts/tests3d/install.js` (its own server: offline start, changed page / model, kill switch, the app) |
| `ctx.fresh` | fresh | 🔄 A FRESH TAB ON ▶ PLAY (the website's version check; the iPhone app's is `native/ota.js`, golden rule 4c): `info()` → `{ on, loaded, last, reloads, checking }`. Wraps `ctx.playGate` (so core/screens.js and the start files are untouched): on ▶ PLAY it HEADs `3d/index.html?sw=fresh&t=…` (no-store, a fresh query past the CDN; the service worker ignores `sw=` URLs) and compares its `Last-Modified` with the tab's own `document.lastModified` — GitHub Pages stamps every file of a deploy with the deploy's time, so it changes on every push with no committed file (a committed version file would clash on every merge). Pages' servers stamp one deploy up to ~20 s apart, so only ≥ 45 s newer counts (`skewMs`; a deploy missed that way is caught at the next). Stale → code this tab fetched in the last 11 min is re-fetched (`cache: "reload"`, ≤ 2 s, so the browser's max-age=600 copies can't mix versions), then `location.reload()` (query + hash kept) and a one-shot sessionStorage flag (`luluFreshV1`) carries her straight into the game (`ctx.resumeUpdatedPlay`). Never in the way: a hard 1.5 s cap; offline / slow / error / 500 / odd header → she plays; a second press while it asks → plays at once; skipped while ▶ PLAY is already waiting on the home street. Never a loop: one reload per live version per tab (the flag holds the highest version reloaded for); no storage → no reload. Back on the TITLE after ≥ 30 min hidden → the same check, a reload onto the title (never mid-game, never with a text field focused). Off in the iOS app (`capacitor:` / `Capacitor.isNativePlatform()` / `ctx.native.ota.active`), with no marker (a server without Last-Modified: the test server, `npm run serve`), in `?test` unless `&enable=fresh`, and for `?fresh=off`. Dina's mode: the same (only a reload). In a party: the same (▶ PLAY's check happens on the title, before any run). Test `scripts/tests3d/webfresh.js` |
| `ctx.ads` | native | (`features/native/ads.js`, the iOS app's AdMob — a port of `src/10c-ads.js`: same ad unit IDs / `isTesting`) `native` (Capacitor + the AdMob plugin) · `ready` (initialized) · `att` (the ATT answer seen) · `rewardedReady` · `rewardedAvailable()` · `showRewarded(onReward)` · `debug.{S, ADMOB, log}`. Launch: ~1.2 s in it asks App Tracking Transparency (only while undetermined) and only THEN `AdMob.initialize` (Apple Guideline 2.1). Placements (owner, 2026-11-20 — AGENTS rule 4b): an interstitial every 2nd BREAK (a knock-out — the `knockout` event — or a `gameover` card; one counter, `interstitialEveryN`, never two within `minGapMs`): a knock-out's starts only once she's back on her feet and WALKING (`calmNow("foot")`, within `KO_WINDOW` s, else dropped); plus ONE per jail stay when the cell is quiet (law/jail.js emits `law:cellQuiet` once a stay; `calmNow("cell")`). The opt-in "📺 WATCH → +50 💰": on a `gameover` card (`#adReward`, one per card) and, after a knock-out, on the ❚❚ pause menu (item `adReward`, one per knock-out, at most `REWARD_KO_MAX` = 3 a run). **While any ad is up the game HOLDS**: `ctx.hold` (app.js skips whole frames — no game time, no state update, no traffic, no world, no render), `A.holdAll` (music paused, AudioContext suspended); released on the plugin's `interstitialAdDismissed` / `onRewardedVideoAdDismissed` / `…FailedToShow` (v8's show() resolves as the ad APPEARS), or after `showWaitMs` if it never appeared / `maxAdMs` if it never closed. `ctx.ads.holding`, `ctx.ads.calmNow(where)`, `debug.{S.holds, interstitial(why), release()}`. Test `scripts/tests3d/adhold.js`. Never mid-drive, in a party or Dina's mode; on the web / in `?test` without `&enable=ads` it never touches anything. Event `ads:ready` {att}; stat `adRewards`. `ctx.native` {active, platform} · `ctx.haptics` {native, debug} (touch-play `rumble()` → `Capacitor.Plugins.Haptics.impact` HEAVY / MEDIUM / LIGHT, throttled per level, off with Settings → 📳 Rumble & haptics). Test: `scripts/tests3d/native.js` (boots the staged `www/3d/` with a fake Capacitor) |
| `ctx.heist` | heist | `job` (Lulu's heist `{town, plan, bags, lost, phase: inside \| getaway \| pulled, stars}`) · `plan` (a cased bank / the tip `{town \| null, plan, via}`) · `robbery` / `snatcher` / `thief` (the live event) · `busy(except)` · `planHeist(town, planId)` · `cooldownLeft()` · `gear.{fireNet(from, {sure}), laySpikes(ahead, d), ripNet(), flatTyres(dur), netted, flat}` · `store` · `tune` / `pay` / `plans` · `debug.{robbery(opts), endRobbery, schedRobbery(), job, tip, snatch(mode), carTheft, enterBank, bypass(on)}` — 🏦 (`features/heist/`). Events `heist:robbery` {phase: staged \| start \| foiled \| escaped, where, how, pay}, `heist:job` {phase: tip \| plan \| start \| escaped \| busted \| failed}, `heist:snatch` {phase: approach \| dodged \| grab \| caught \| lost, n}, `heist:theft` {phase: warn \| stopped \| stolen \| recovered \| ditched}, `heist:gear` {kind: net \| spikes, phase}; stats `heistFoils`, `heistTackles`, `heistJobs`, `heistJobsClean`, `heistBusted`, `heistCased`, `heistBankVisits`, `heistSnatched`, `heistSnatchDodged`, `heistSnatchCaught`, `heistCarStolen`, `heistCarsRecovered`, `heistTheftStopped`, `heistNetted`, `heistSpiked`, best `heistBestPay` |
| `ctx.airport` | airport | ✈️ the JFK exit (ON by default; `?airport=0` off; tests `&enable=airport`): `on` · `planned` ({s, no, name} — its exit metre, a pure function of fixed data) · `ready` (built) · `inside` (she's in the fenced landside) · `spans()` ([{a, b}] signs → accel lane: other planners keep out) · `kerb.pickup()` (the ARRIVALS pickup point {x, z, h} in the kerb lane at f 24 — null until it's built; stage 3's taxi runs) · `zones(s0, s1)` ([{s, a, b}] where the airport WILL be, fixed data only — empty until the switch-on; the towns' + rest areas' planners keep out) · stage 2 attaches `terminal` (`enter({door})`, `warm()`, `canEnter()`) on boot · `debug.{S, LY, AIR, BUILD, PLANES, VEH, JOKE, KERB_HIT, SEC, borrow, BORROW, SEE, lotCars(), kerbShared(v, t), kerbAt(ms), kerbDrift(), kerbIsShared(), kerbLags(), enable(v), party(v), townsKeepOut(v), placeAt(s, {force}), ahead(m), buildNow(), fits(E), findSpot(s), frame(E), world(f, r), local(x, z), roads(), G(), planes(), vehicles(), kerbStats(), route(fx, fz, tx, tz), routes(), pullSpots(), kerbHolds(), KERB_EDGE, netDist(x, z), security(), low(), nearFence(x, z), fenceJoke(force), jokePhase(), perf()}` — ARCHITECTURE › The airport (+ › Polish) |
| `ctx.hotel` | hotel | 🛎️ the TKA Hotel by JFK (roadmap 48 b; `?hotel=0` off): `open` · `ready` (standing with the airport) · `enter()` (the lobby from the red carpet) · `board()` (up the plane's air stairs: the Kugelstellation lounge) · `comp({ nights 1–7, suite, from })` (a COMPED stay — the casino's hand-off; kept in the save until she checks in) · `comps()` · `stay()` (her stay now or null) · `guest()` ({ in, tier, kind, until, room, suite, from } — ci/connected) · `desk(rt)` (the front desk's check-in) · `at(x, z)` (hotel-local → world) · `debug.{H, SAVE, OPEN, LOBBY_DEF, local(x, z), doorPos(), colliders(), build(), perf()}`. Events `hotel:built` {ms, tris} · `hotel:enter` {wake} · `hotel:checkin` {suite, from, room, nights, kind, until} · `hotel:checkout` {kind, early} · `hotel:tube` · `hotel:watch` · `hotel:spot` {livery} · `hotel:nap` · `hotel:room` · `hotel:robe` · `hotel:roomService` · `hotel:sleep` · `hotel:wake` · `hotel:pool` · `hotel:swim` · `hotel:plane` · `hotel:board` {rows} · `hotel:sit` {id} · `hotel:order` {what, cost} · `hotel:comp`; stats `hotelVisits`, `hotelStays`, `hotelNights`, `hotelSwims` — ARCHITECTURE › The TKA Hotel |
| `ctx.coach` | coach | 🚌 Mazel Trails, the Midwood ⇄ Lakewood coach she really rides (`features/coach/`; every number + line in `data.js`): `next(town)` → { n, dep, in, boarding } on the world clock (`railNow`) · `board(n?)` → bool (refused: Dina's mode, no service, a chase, too poor) · `service()` → ok \| shabbos \| yomtov \| friday · `boardText()` · `riding` → { phase: in \| wait \| ride \| off, from, to, tau, dur, nap, held } \| null · `stop` (this town's stop points) · `stops(town)` · `debug.{CO, CS, refuse, instFor, want, tauOf, nap(), snack(), getOff(), path}`. The stop is town data `coach: { street, along, name }`. Events `coach:board` {from, to, n} · `coach:refused` {why} · `coach:depart` · `coach:snack` · `coach:nap` · `coach:arrive` · `coach:off`; stat `coachRides`; foot-pose prop ids 3950–3951 (the shelter benches), 3960–3991 (coach seats); connect rows `coachRegular` (`greet:coach`), `tuviaCoach`, `imaLateCoach` — ARCHITECTURE › The Mazel Trails coach |
| `ctx.farm` | farm | 🐐 Kugel Acres (`features/farm/`, behind `data.js › SWITCH`, `?farm=1`): `on` · `at(max)` → the copy she's near `{ s, x, z, rot, toWorld, toLocal }` · `inside(x, z)` · `plots()` (12 empty beds: the farmer career's) · `stand` · `sold()` (coins the stand paid today) · `sell()` · `pen()` · `canAddChick()` / `addChick({ from })` (the pet store's hook) · `drawn` (the animal kit is there). Events `farm:live` · `farm:pet` · `farm:feed` · `farm:brush` · `farm:eggs` · `farm:sold` · `farm:animal` · `farm:cat` · `farm:nibble` · `farm:scatter` · `farm:herded` · `farm:goose`; stats `farmVisits` / `farmPets` / `farmFeeds`; 3D save `farm` (her pen: `rules.js`). See § Kugel Acres. |
| `ctx.cutscene` | core | `begin(id, {onSkip})` / `end(id)` / `active(id)` — an in-state cutscene gets the ⏭ Skip pill (see States) |
| `ctx.rob` | robbery | 🦹 free-world crime (roadmap 73; US · not Shabbos): `live` · `status()` 0–5 / `statusName()` / `statusInputs()` (THE crime-status ladder: underworld heat + law warrants + seen jobs + react's crooked) · `hot` (the hot purse) · `wash(rate, who)` · `addEntry("cage", { id, label(), approach })` (another feature's way into a big job; robbery rolls, writes, sends the cops) · `countIn()` · `till(place, key)`; events `rob:job` · `rob:pocket` · `rob:wash` · `rob:seized`. Also adds `ctx.homes.pedNear` (homes/crowd.js) and `ctx.underworld.velvelRow` (underworld/mechanic.js). § Robbery |

**Damage you can see (feel):** a lost heart (`damage` event) dents Lulu's car where the last `crash` (within
0.3 s) landed — emit `crash` with `x, z` (or a `collider` / `car`) before calling `damage()` and the dent goes
there (front / rear / left / right); otherwise the front. Only her own car (not on foot, not a borrowed /
jacked ride); in a party it's local and cosmetic. Repairs: `run:start`, the title, `streets:paint` (Paint &
Pray), the ER (`er:admit` → `cameos:resume`); `heart` undoes a stage; a garage/mechanic can call
`ctx.feel.damage.repair(why)`. Cheap: the Body/Chrome geometry is cloned once and vertex-nudged, dents +
scratches are projected decals in two pre-allocated buffers (2 draw calls), the crack is a quad under the
car's `ws` node, the hubcap/bare hub are `feel_hubcap` / `feel_barehub` (Blender), smoke + sparks go into `car.fx`.
Events: `feel:wear` {k, stage, side} (a hit or a heal changed the wear) · `feel:repair` {why} · `feel:hubcap` {x, z}.

Street events (streets): `streets:carjack` {kind, model, color, x, z, witnessed, driver: {key, colors}} · `streets:bail` {speed, ride} ·
`streets:roadblock` {s, gap} · `streets:spiked` · `streets:paint` {cost, color, cleared} · `streets:smash` {kind, value, total, x, z} ·
`streets:crime` {charge} · `streets:chop` {kind, color, pay}; stats `carjacks`, `bailouts`, `roadblocks`, `spiked`, `resprays`, `propsSmashed`, `chopJobs`.

Events between features: `item:use` {id: "missile" | "pepper" | "shield", x, z} (garage → law
reacts to pepper spray near a cop), `missile:hit` {car}, `cop:chase` {active}, `foot:start`/`foot:end`,
`parking:result` {stars, coins}, `avigail:rel` {rel}, `stat` {id, n} (use the 2D quest/stat ids from
`src/06b-quests.js` when one fits — grep `questAdd("` in the 2D fragment you are porting).

**Out of hearts (`hooks.wreck`) priorities:** town **40** (tows her out of town, never claims), law **30** (claims
only when a cop/cop car caused the wreck → arrest), cameos **10** (claims ~1 in 3 car / animal wrecks — never two
knock-outs running, `ctx.cameos.force.scene` true/false for tests — and plays the 2D crash aftermath in the world:
the angry man / Hillel the adjuster / animal swarm…; only the traffic within 90 m is cleared; skippable; it ends in the
ER (~30%) or the knock-out beside her car), foot **1** (only `ctx.foot.force.wreck === true`: the old "borrow a car"
walk-away). Unclaimed → core's knock-out (Run API).

**Home is in MIDWOOD (world, roadmap 14 — `ci/hometown`):** the family house stands on its own lot on a Midwood street
— E 16th St between Avenue L and Avenue K, an EMPTY `uses.luluHome` lot (~14 × 24 m) the town engine reserves among
ordinary Midwood houses (no generated house, `homes` door or parked cars there; the block's ring of colliders is open
across its frontage). `home.js` builds the house, porch, driveway slab, car pose, Ima + Dina and the holiday dressing
around that lot (`ctx.town.spotOf(home.town, "luluHome", home.exitS)` — pure data, ready before the town is built; the
house is solid via `ctx.town.addCollider`). `ctx.town.home` = `{ town, exitS }` (Midwood's own exit, the route's first —
fixed). The town engine builds the home town in slices behind the title (its own idle loop) and keeps it standing across
the title + a run's start. **A day starts IN town:** the `runStart` hook makes home's town the district first
(`ctx.town.warp({ town, exitS, at: the driveway, quiet: true, home: true })` — no welcome sign / gossip) — then the
porch start below; the pull-out + the dinner beat are `ctx.town.allowState`'d. `ctx.onegame.home()` from anywhere
(the highway, Lakewood, a rest area…) lands her on the porch the same way. Pulling out means driving through her own
neighbourhood: Ima's list points a highway errand at `ctx.town.wayOut()` (the beam + "this way to the highway") and the
first drive-off ever gets one "🛣️ To the highway: take Avenue P" line. Features that measure along the HIGHWAY skip /
translate town streets (their s isn't the highway's): the journey's trip layer waits in a town and a leg that started in
town counts from where she joins the road; foot's "you WALKED to Bubbe's" never fires in a town; the Erev Shabbos Rush
measures with `ctx.town.highwayS` (the exit) and Ima's mid-cruise Friday call waits for the highway.
`ctx.home` = `{ site ("town" | "highway"), town, lot, ready, park {x, z, h}, isFamily(x, z), near(x, z, r), startAt,
setStartAt(v) }` — `startAt` (features/realestate's "🏠 Start my day here": `{ town, key, door, face, label, car? }`) starts
a day on foot at THAT door (its town, its kerb; no Ima); "home for dinner" (`onegame.home({ via: "dinner" })`) and
`{ family: true }` always mean the family house. The old highway cul-de-sac (s ≈ 0) is only a FALLBACK now — towns off
(`?test` without `town`) or no town engine; with towns on nothing of it is built.

**The home street (world):** the title is a live scene, not an attract loop. `features/world` wraps the
title state's `update` (menu input + its own tick instead of core's `autopilot`), owns the title camera
(`titleCamera` hook at priority −1000, so every other titleCamera hook still runs first) and parks the car at
`ctx.places.home.park` — NOSE-OUT in front of the garage (`car.showDriver(false)`; on-foot Lulu stands at the porch
steps, chatting with Dina). Coming back to the title from anywhere else, the car drives up the street, stops past
the driveway and backs in. **A run starts at home, on foot** (`world/depart.js`): a run started from the title
(or the pause menu's Restart, `opts.restart`) at the start of the road (Cruise, Story leg 1, the 🕯️ Shabbos Rush) —
a `runStart` hook (priority −100) sets **`G.introStart`** → `ctx.foot.start("home", {at, noIntro, camBlend, home})`:
the camera glides in from the title shot to behind her, she walks at once (no countdown, no card), Ima stands in the
doorway with one line (`imaPerson`), a pink marker bobs over the car, the first-ever start gets a gentler hint
(`store("worldHome").starts`), Ima nudges once if she just stands there; no random townsfolk / busking / "get in a
car" nudges on her own street (`home.quiet`). ✋ GET IN = foot's hop-in into the `worldPullOut` state (driving, its own
camera from the lawn side so the chase cam isn't in the garage — on a town lot, from out by the kerb looking back at
the car, the house and Ima) → `playing` once she's on the street (a glide in town). `startRun({ quick: true })` (every test), checkpoints, mid-run starts and parties keep the instant 3-2-1. atmos: `ctx.atmos.titleClock` (a
function, set by world) keeps the day + weather running on the title on the device's clock; Cruise continues
from that clock. Holiday dressing reads `ctx.meta.holiday()`.

**Title menu orders:** see Menus (grouped home screen). 👯 Friends is 60 (🌐 Shared Road is
inside its hub; its own title button shows only when the party feature is off).
**Pause menu orders:** resume 0 · ⏭ skip 5 · 🆘 I'm stuck 8 (features/unstuck) · camera 10 · 📱 phone 11 (the radio lives in the phone now) · 📸 photo mode 12 · settings 35 (the button guide is
inside) · Shared Road 40 · 💼 quit job 78 (exit row, only during a job) · restart 80 · party: everyone back to the lobby 86 · leave the party 88 · title 90.

**Lulu's in-car rig (banter):** at runtime the car's `Driver` mesh is carved into `BanterBody`,
`BanterHead`, `BanterArmL`, `BanterArmR` pivots (meshes named `BanterPart`, original materials, so
matching by material name — law's jumpsuit, the salon — still works). In driving states the rig drives
`Hair_*` and `Anchor_head`. Photo-mode poses (play) hide arm pieces by position, so they work on either.

**Moves & tricks (moves):** everything rides the existing hooks — a `controls` hook (priority 6/7, before play's
air-steering at 5) turns the handbrake at speed into a kart drift (the wheel sets the ARC, the body hangs out at a visual
angle on `car.model.rotation.y`, sparks go straight into `car.fx`'s buffers), assists the bootlegger (`car.spin`) and reads
air-trick input; an `update` hook (priority −10, after play's) adds turbo acceleration after the physics step (and lights
`car.boosting` flames — visual only, `G.boosting` stays the nitro's), slipstream, the wrong lane and the flip/roll
rotation about the car's middle. The rocket start wraps `intro`'s `update` at boot to sample the gas (a home start has no
countdown, so no rocket start there; `worldDepart` is gone).
PIT: a `crash` with a cruiser at its rear quarter (impact 0.8–8, so law's `onCopCrash` never costs a heart) sets
`car.hit`, a directed `spinV` and `hitT = −2.5` (law shakes it off at 2.8 → ~5 s out). On foot each move is a
`ctx.foot.script` (foot skips its car checks during a script — the i-frames). UI: one pooled `#mvCall` in `#hud`
(its numbers are `.hud-secondary`), the 🏁 Moves page via `ctx.meta.addScrapbookTab`, 3 badges via `ctx.meta.addBadge`,
the button guide via `setControlRow` + a `footMove` glyph. `ctx.dualsense.flash(rgb, sec)` flashes the light bar.
Not in the party OFF set: deterministic per player. Scaled by `car.stats` (a borrowed ride's handling) and, when it
exists, `ctx.rides.moveScale()`.
**What the ROLL is for (ci/roll, the owner 2026-11-29: "make the roll button more useful… it doesn't really have any
purpose"):** (1) 🙅‍♀️ **the cop's lunge** — `features/foot/lunge.js` (`LUNGE` tunes it; only while `ctx.moves.on`): the foot
chase's cop, within `LUNGE.r`, winds up (`lg` 1: plants his feet, leans back, palms out, "GOTCHA—", a light rumble; the chase
box's last line says *He's grabbing — □ ROLL!*) then dives at where she stood (`lg` 2). Caught by the dive = caught, as
before. A foot script with `dodge: true` (each moves script) STARTED inside the lunge (`F.dodgeAt ≥ ch.lgAt`; foot stamps
`F.scriptAt` / `F.dodgeAt` in `script()`) makes him sprawl (`lg` 3: face-down, one shared star ring re-parented onto him,
`LUNGE.fall` s) → `foot:dodge` → moves scores 🙅‍♀️ DODGED! (+ `S.q.dodge`, the roll's 2nd star). A roll already running
when he wound up doesn't count; after a sprawl he won't lunge for `LUNGE.again` s; a plain miss = a short stumble (`lg` 4).
The chase stays losable (standing still, he grabs her). (2) 🏈 **roll tackle** — a roll / slide passing within
`FOOT.tackleR` of any ✋ spot whose `short` is `"TACKLE"` (the pickpocket, the porch pirate, a robber, a friend's robber)
calls its `act()` — `ctx.foot.rollInto(x, z, r)`, no allocation: the same result as ✋, no new coins. (3) 💦 the world
notices — the move writes `F.vel` (life reads her speed: pigeons scatter, leaf piles burst) and a roll through a puddle is
life's big splash (`puddles.landed()`, once a move). (4) 🤫 **in a stranger's house** (homes/house.js, sneak mode only):
□ / C / the 🤸 ROLL touch button (`homesRoll`, shown only while sneaking) = a quiet roll on the interiors engine
(`rt.runMode` + `rt.vel`, her flip posed in `luluPost`) — `HOUSE_ROLL.dur` s where view cones don't catch her (only a
resident within `HOUSE_ROLL.near`, awake, or the dog's nose), then `HOUSE_ROLL.cool`; the first 3 sneaks' hint toast
says so. Personal (her own chase / her own house copy): nothing goes on the wire — friends see her roll through her
walker's pose as before. Test: `scripts/tests3d/roll.js`.

**Runtime wrappers (play):** stunt jumps wrap `ctx.traffic.collide` (no hit when she's above a car →
LEAPFROG) and `ctx.states.playing.update` (slow-mo `dt` scale, exactly 1 outside a jump).

**Hair:** the salon (cameos) adds styles with `car.addHairStyle(style, obj)` and registers
`luluPerson_<style>` models for on-foot Lulu; foot uses `models["luluPerson_" + style] || models.luluPerson`.

**Side hustles (hustle):** random offers (a ringing payphone / the HELP WANTED board 720 m up the road, or a
`ctx.phone.call`) come only in Cruise, never in Story / a party / a chase / on foot / the tutorial, and only
when `ctx.enabled("hustle")`. A job's UI is the objective line + a distance chip (`.hud-secondary`) at the
top of the "center" slot and a pooled beacon in the world — nothing shows outside a job. Pass / fail is the
state `hustleResult` (a card; the car rolls to a stop behind it); a job that fails while Lulu is elsewhere
(busted → law's scenes, a wreck) shows its card the next time she's driving in the same run. The heist exit
is the ⏭-skippable state `hustleHeist`. **The radio** only steers the music while she's in the car (driving
states, not on foot); scenes still set their own music and it takes over again afterwards; LULU FM (default)
leaves the game's music alone. Its ticker is `.hud-secondary`, top-right under the pause button.

**🌍 One world — the lap (`ci/onemap`, roadmap 20; the owner: "I want one main world and that's it"):** the highway is a
`LAP` of 16 km (`world.js` › `LAP`, `lapS(s)` = the lap metre, `lapOf(s)`, `lapAt(s, m)`, `lapWorld()` = a Cruise / 🌍
Free Roam). `Road.headingFn` repeats every lap — the first lap is the old endless road metre for metre; its last
`LAP_BLEND` (600 m) ease into the next lap's straight start, so the road under her never jumps — and the scenery chunks
seed by lap chunk (`k % (LAP / CHUNK)`: the same trees every lap). `s` keeps counting (distance, score, chases); every
PLACE comes round once a lap at a FIXED lap metre — the same place, not a copy: Midwood's exit 3600 (home, E 34th St) ·
rest area 5700 · JFK 8800 (`airport/plan.js` › `AIR.every = LAP`) · Lakewood 12000 (`towns/index.js` › `ROUTE`, period
`LAP`) · rest area 14200 (`exits` › `REST.lap`, placed at its metre every lap, the same name) · the roadside places
(ci/roadside): Trooper Post 7 + the Highway Traffic Court 6800 (`hw:trooper`, `hw:court`), Hatzalah 10700 (`hw:hatzalah`),
the Weigh Station + Doc-in-a-Box 15700 (`hw:weigh`, `hw:clinic`) · Gas 'n' Go 1300 / 6900 +
the Lookout 2400 / 8200 (`world/places.js`) · the roadside storefront blocks (`foot/street.js`: the first lap's, repeated).
The Story Trip's family stops (Bubbe's, the beach…) are its own road: not built on the lap (Story is hidden for now).
Test `exits` › "lap". **ADDRESSES (stage 2):** a place's identity is a fixed string — the same every lap, every run, every
friend's screen; NEVER an exit metre or a lap number (those only say where on the road the one place stands this lap).
In a town: `"<town>:<lx>:<lz>"` (the town's local metres, rounded — `ctx.town.addressOf(x, z)`; the key `homes` › `doorId`
and `realestate` already use for a house; shared rooms' `inst` too) or `"<town>:<spot>"` for a named spot
(`ctx.town.addressOf("luluHome")` → `"midwood:luluHome"`). On the highway: `"hw:rest:<slot>"` (a rest area's `R.address`),
`"hw:exit:<town>"`, `"hw:jfk"`, `"hw:gas:<n>"` / `"hw:lookout:<n>"` (n = its index on the lap). **THE MAP + REAL
DISTANCES (stage 3):** `world/lapmap.js` › `lapPlaces()` (every place on the lap from fixed data — `{ addr, name, emoji,
m, kind }`, sorted by lap metre, cached once a world exists), `ahead(m, from)` (metres on — the road goes one way),
`myLapM()` (in a town: its exit's), `drawLap(cv, { me, dots })` (the ring: lap line at the top, clockwise, names inside).
The 📱 🗺️ Map is the `lapmap` app solo in a lap world (the story `map` hides there); the 👯 friends' map on the highway
draws the same ring with friends as dots. `world/lapsigns.js`: just past each town's and JFK's on-ramp a green board lists
the next three big places in real miles (added 1.2–4.2 km ahead, once per lap per board). Next stage: hooks.

**🔁 No start, no end (`ci/looproad`; the owner: "I thought the highway is one loop rather than having a start and end
point?"):** the road repeats every lap up to ONE fixed move — the LAP VECTOR (`Road.lapVec()`, where lap 0's end sits from
its start) — so it simply carries on BELOW metre 0: `Road.sample(i)` / `at(s)` for i, s < 0 are lap 0's samples moved back
k lap vectors (metres ≥ 0 are the same samples as always, bit for bit; `nearest()` searches through 0 the same way and
never clamps). Nothing in the world is ever moved: `s` may be negative, and everything keyed by the lap metre (`lapS`,
`lapOf`, `lapAt`, the lap-keyed records, the multiplayer `lapNear`) already reads it right. Down the road she meets the
last lap's places like any other: chunks stream below 0 (`World.update`, `k` modulo the lap for the trees), the town
engine plans exits BACK as well as on (`town/index.js` › `planBack`; `routeFrom` unclamped), the rest areas plan ±6 km
(`exits` › `planLap`), the world plan's span runs both ways (`party/plan.js`), and the fixed pull-ins' lists start 25 laps
down (`n = -25`: Gas 'n' Go, the Lookout, the roadside places, the dealers, the U-turns). Per-lap set pieces that reserve
roadside register `world.onLap(fn)` (called once per lap the first time the world streams near it — up or down, for
ever): the storefront blocks (`foot/street.js`). On foot the old "s < 4" wall is gone on the highway (`foot/index.js`,
`foot/bounds.js`). ✈ JFK (`airport/plan.js` › `zones`) still plans from lap 0 upward only — the airport's own files (a
note for its owner). Tests `looproad` (seam, 3 laps down + 3 up from Midwood's exit, a town below 0, foot, a chase, a
tow, a repair, perf) + `looproad2` (two strangers crossing metre 0 in opposite directions).

**Parked cars (town, ci/worldlook2):** every kerb car is one of FOUR body shapes — sedan, minivan, SUV, station wagon
(`features/town/carshape.js` › `SHAPES`, all numbers) — picked by a hash of where it stands (`shapeFor(key, x, z)`, never
the town's seeded stream: nothing else on a street moves; `FAMILY` = which shapes a town's `parked` key may be). One
parametric recipe, the SAME topology for every shape: the FAR build (≈ 110 tris, `town_pk_<shape>`, made in code by
`ensureFarModels`) bakes into the kerb clusters (its `PaintTop` = the paint lifted toward the sky: a black car keeps its form
far off); within 20 m of the camera the far one is HIDDEN (`kit.js › hideTagged`, only its vertex range re-sent) and the NEAR
build (≈ 700 tris: smooth normals, cut arches + liners, round wheels, one glass with a sky gradient, lamps, seams + handles
in the shader, the wagon's wood) is drawn as ONE InstancedMesh for every shape (`nearcars.js`; the shapes are morph offsets
`d1–d3` / `n1–n3`, an instance's `ishape` picks one). A bumped / walked-up car is lifted out as `nearCarObject(shape, paint)` —
the same build. LOW: the far build only. Near cars thin out along the line of sight (`core/seethrough.js`, `all`).
**HERO cars (ci/worldlook3):** the ≤ 6 nearest within 12 m of the camera (`nearcars.js › HERO`) are a SECOND InstancedMesh
of the finer build (`nearSoup(s, true)`, ≈ 1250 tris: 16-sided wheels with a rounded tyre shoulder, the 8-point body ring —
a side that bulges, a two-step shoulder, a crowned hood; +1 draw); a lifted car is the hero build too (not on LOW). Every
near / hero wheel's hub face is drawn in the shader round the axle (`uWheel`: a tyre band, a bright rim lip, five spokes,
a cap), so even the 8-sided build's hub reads round; the glass has a pale sky line along each window's top. `?herocars=0`.
**LOW (ci/worldlook3):** the ≤ 8 nearest kerb cars within 14 m of the LENS are the near build (`nearcars.js › LOW_NEAR`, the
same one draw, no hero) — a car right by her was the hexagon-wheeled far build. LOW's HIGHWAY traffic (`3d/js/lowfleet.js`,
a `prerender` hook): every plain sedan / van / truck within 220 m is drawn as the code-built shapes (sedan, minivan, and a BOX
TRUCK — `carshape.js › TRUCK`, its own geometry + material variant: the box behind the cab white + ribbed, an over-cab panel)
in two instanced draws; the real model stays (hidden) for the physics; a car she hit, or a scripted one (`ai` / `free` /
`keep`: riders, props), stays the real model. MEDIUM / HIGH unchanged. `?lowfleet=0`.

**The pickup coin (ci/worldlook3, `core/coin.js`):** every coin mesh (the road's chunks, a town's `T.coinMesh`, the party's
Gelt Dash via `coinParts`, the story's) shares `coinGeometry()` (a 24-sided disc, 96 tris, a `cface` attribute: face vs
edge) and the coin material patched by `patchCoinMaterial` — the struck face is the SHADER (a raised rim with a lit bevel,
a sunk field with a fine border ring, an embossed star, a milled edge, a glint band that sweeps each coin now and then,
phased by where it stands). `coinPose(c, time, base, phase)` is the one pose: a slow spin + bob, 0.7× on foot (eased),
and a 0.3 s POP when taken (swell, jump, whirl, gone — `c._tk`). Positions, values, the magnet: unchanged.

**Midwood's campus (ci/worldlook3, `landmarks.js › dressCampus`):** Brooklyn Kollege of Knowledge's gate piers carry a
limestone plinth, a string course, a lantern and a carved name plaque each at eye level; the wall a stone coping + an iron
railing; a low name monument by the avenue; a paved round plaza with a flagpole where the paths cross; a path between
the two wings; trees, benches (`T.benches`) and lamp posts (`T.lamps`) along the central walk. All merged into the town's
clusters (0 draw calls, ≈ 4k triangles over the whole block); no `R()` (variation is a position hash: the seeded stream is
untouched). Test `collegelook` (pictures `worldlook3-{before,after}-college-*`).

**Porch frames at the lens (ci/worldlook3, `core/seethrough.js › FRAME_FLAG`):** a Midwood house's porch columns + rail (the
model's `Trim`, only for `town_mw_house` / `town_mw_rowhouse` — `seeFlag(name, key)`) and its porch roof (the `Roof`
vertices below 4.2 m, `kit.js`) vanish right at the lens — gone inside 4.6 m, whole past 4.9 m: a blink, not a stipple (`SEE_NEAR.frame`), never
along the line-of-sight tube. A dark trim colour made them a black post-and-beam filling a corner of the screen on E 8th St.

**Towns (town):** a Cruise run has an INTERCHANGE every few km, and **each town has its OWN** (owner 2026-11-20: "Brooklyn
and Lakewood shouldn't share the same exit"): the route is data — `towns/index.js` › `ROUTE` = `{ period, stops: [{town, at}] }`
(Midwood @ 3600, Lakewood @ 7600, every 8 km), `routeAt(k)` → the k-th stop `{town, s}`, `routeFrom(s)`. The planner
(`index.js` › `planRoute`) slides each nominal metre to the first clear one (`exitFitS`: fixed data only — rest areas, a
bridge, the last exit — never what happens to be on the road), so the exits are the SAME metres on every run and on every
friend's screen. **A new place gets its own interchange by adding a `ROUTE` stop** (a `towns/<id>.js` def with `attach`).
`ctx.town.home` = `{ town: "midwood", exitS }` — the route's first exit, where Lulu lives: block 4,2's west face (E 34th St between Avenues K and J — the owner's address) is an
EMPTY LOT (`uses.luluHome`: `{ lot: true, among, dims }` — the face's houses fill round it; its ring of colliders is open
over the frontage) whose spot (`door`, `drive` nose-out, `kerb`, `street` — its address) is pure data: `ctx.town.spotOf("midwood", "luluHome", exitS)`
answers before the town is built and the same after. `ctx.town.addCollider(c, {town, exitS})` (her house's walls),
`ctx.town.wayOut()` (where the streets hand over to the cross road), `ctx.town.warp({ town, exitS?, at: {x, z, h}, quiet, home })`
(leave the town she's in with no cut of its own, then a QUIET enter: no welcome sign, no lines, no visit counted;
`town:enter` carries `quiet` / `home`). On the title the home town prebuilds in slices (its own rAF loop). The interchange
signs name the one town (`towns/index.js` › `INTERCHANGE` sign copy; `{no}`/`{label}` fill per town). The
layout is data in `exit.js` (u = s − exit.s): advance signs (1 MI, ½ MI with exit-number TABS — `sign.tab`, a last-chance
board), a 55 m taper (u −230) into a parallel deceleration lane with EXIT ONLY + a lane-drop arrow painted in it, the
`exits_gantry` at −110 (its EXIT ONLY board has the exit tab and the yellow EXIT ONLY strip; ↑ THRU TRAFFIC over the through
lanes), a dashed line that keeps the right lane straight, the gore nose at −60 (a painted gore, then grass with a crash cushion
and the gore sign), a RAMP 25 MPH advisory, ONE ramp that S-curves out (one town's exit uses the inner branch `rampD`, u 172.2; the old two-town split — outer
`outerD` → Midwood — is still in the engine: `debug.exitAhead(d, "both")`), guardrails with flared end terminals, and each branch ends at a STOP line
(u 168 / 118) at a T-junction with a two-lane local cross road (`crossRoads(e)`): a green guide board across the T
(`SIGNS.tee`), a gas station (canopy + price pylon, `SIGNS.gas`), "Welcome to …" (`SIGNS.welcome`) and the first houses along
the road into town. The inner cross road's near end turns into the ON-RAMP back (u 181 → 300, a merge gore, an accel lane to
420). `exitbuild.js` draws it all in `chunk:build` (one mesh per surface, the props merged by `kit.js`, every face from one
atlas; models in `assets_exits.py`). A town is only entered from a branch past `COMMIT` (55 m) — `rampPhase(e, s, d)` →
`decel` / `ramp` / `branch`; before that the light ramp cue (`H.prompt`, never a popup) names the choices and she can steer
back across the gore. At COMMIT `town:exit` fires and she drives on down the branch; the fade into town starts 16 m short of
its STOP line (or 7 s after committing, or the moment she leaves the branch). Driving out of town puts her back on that
on-ramp (`onRampSpot`), heading down it at speed — she merges from the accel lane. Every lane is `paved` level 3
(`laneAt(e, u, d)`): nothing stands on it. Planning slides an exit clear of pull-in places, rest areas (`ctx.exits.spans()`) and big reserved
right-side stretches (the coast's ocean, a family's yard). **Dry land:** on the one world's lap the Story's coast (journey/env.js, lap metres ≈ 11.3–20.8 km) is still built — a town has no ground of its own (its lawns are the world's grass at y 0), so the shore steps back behind every attached town's footprint and every rest area (`dryPlaces` / `shoreDry`: DRY_GAP past its far side, eased over DRY_RAMP); before that the sea drew over Lakewood's / lap 2's Midwood's lawns ("the map floor turns into water", 2026-11-29 — test `drywater.js`, the QA watchdog's `water` check, pictures in `3d/docs/qa/water-*`). `exitAhead(ahead, id)` (debug) plans the interchange, or a one-town
exit with that town's own signs. Event `town:exit` {town, s, no} when she takes a branch. Every attachable town an interchange offers loads its models
from 1.5 km out (`def.models`, per town).
**Attached (one world):** a town with `attach` data (`towns/<id>.js` › `attach: { join, dir, streets, addStreets, woods,
skyline, barricades, exits, dropSigns }`, applied by `towns/index.js` `attachedDef`) STANDS at each interchange, turned so
its branch's cross road runs straight on into its first street — Lakewood straight on off the inner T (Route 9, the town
ahead of the ramp), Midwood off the outer T by a new Avenue P to Ocean Pkwy's south corner (the town behind the ramp).
`placeAt(def, exitS, k)` (index.js) is a pure function of the exit's s + the highway → `{x, z, rot}`: the same metre on every
friend's screen. The plan has a frame: `PL.ORIGIN` + `PL.ROT` (a local heading h is world h + ROT; `toWorld` / `toLocal` /
`wH` / `lH` / `dirWorld` in plan.js, and `ctx.town.plan.world(lx, lz)` / `.wh(h)` for other features — never add ORIGIN by
hand). Its APPROACH (`PL.APPROACH`, plan.js) is the cross road itself from 6 m past the T to where the town's drawn street
takes over: a street of the plan the build never draws and nothing in town uses (no nodes, parking, people, drivers;
`hideSpot` calls it a lane). Planning (exit.js `FIT.fits`) slides an exit on in 50 m steps until both towns' footprints
(`boxOf`) are ≥ 100 m from the highway's centre line 3 km back to 4 km on (a third of the spots fit; slides ≤ ~1.3 km). The
cross roads are drawn STRAIGHT (exitbuild.js `crossStrip`, their houses off the same line — two lines of constant u fanned
apart by metres on a bend). From 900 m out `tendAttached` builds the exit's towns in slices (`buildTownSteps` — a generator:
a block face / a few parked cars / 6 atlas signs / 40k merged vertices a step, `Merger.buildSteps`; ~3 ms a frame; each
step's plan swapped in by `withPlan`), culls the standing ones, drops them 600 m past. She's IN when she's 4 m past the line
on the approach (or inside a footprint): `enterTown({entry, drove})` swaps the road model with her position, heading and
speed untouched — the district keeps the highway drawn, the highway's plain traffic carries on down it as puppets
(`data.hwPuppet`: its own s, which the TownRoad answers with the highway, gone 520 m off), the town's drivers start where the
camera can't see them pop in (`randomSpot(…, unseen)`) — plus the ones she already saw: while she's within 520 m of a
standing town (outside it) `ambient.js` drives a few light minivans (the parked cars' LOD model baked to one vertex-coloured
geometry, ONE instanced draw call per town, no shadows) up and down the streets nearest the join, so it isn't frozen from the
ramp, and on the way in `convertAmbient` makes each one a real driver right where it is (counted against `def.traffic`;
off in a 🎉 party). A cruiser on her tail (`data.law`) isn't a puppet and isn't removed: law steers its units off whatever
road is under them, so it follows her in (round the corners — `copRoute`) and back out (its s re-found from the highway).
She's OUT 2 m short of the line (or 20 m outside the footprint and
25 m off the approach): `leaveTown("highway", {drove})` hands her to the highway's road where she stands (car.s and foot's
F.s re-found from the exit — a town s as a hint would send the highway's search 500 km down the road); the town stays
standing. On foot it's the same line (an always-on foot actor). Leaving any other way while she WALKS in a town (a scene
state the town can't host, a reset, a party hand-back) never strands her: in a town standing by the road she stays exactly
where she is (only the road under her is the highway's again); otherwise she's put beside her car on the highway side
(`besideCar`), and her parked car (foot's stub) goes with it. Not attached: `ctx.town.enter()` with no exitS (tests /
debug) builds the stand-alone town at its own far `origin`, and a branch whose town isn't built yet (a slow download) still
fades in at the STOP sign. `ctx.town.attached` · `ctx.town.standing` ([{town, exitS, k, ready, at, steps, ms, worst, p95,
p99}]) · events `town:built` {town, exitS, ms, steps, worst}, `town:enter` / `town:leave` carry `attached` / `drove`.
The stand-alone town is a district (see World) built when she's put there and disposed when she leaves; everything about a
town is DATA in `features/town/towns/<id>.js` (streets with names and extents, block uses, landmarks,
jams, signs, people + lines, traffic mix, the entry and the exits) read by a generic engine
(`plan.js` → streets / crossings / blocks / graph / TownRoad). While she's in town `ctx.enabled()` is
false for the highway's random content (roadevents, cameos, foot's spawners, interiors, journey, hustle,
play, banter's random parts, law's random cops); chases, carjacking and walking still work through the
district. Hooks into other features (all guarded by `ctx.town && ctx.town.active`): **law** —
`clearLine` uses `ctx.town.blocksSight`, a chasing cruiser steers by `ctx.town.copRoute`, new
cruisers join at `ctx.town.copSpawn`, hiding asks `ctx.town.hideSpot` (the kerb among parked cars / off the street — a travel lane never counts), a SEARCHING cruiser drives to `ctx.town.searchPoint` then prowls crossing to crossing (`prowlPoint`); **foot** — the walking frame comes from `ctx.town.footYaw`;
**streets** — no roadblocks and the chop-shop order pauses in town. The town HOSTS the law's arrest → booking → cell →
court → walk-out, the ER and the interiors (features/places — see Places below: `allowState` for `lawArrest`, `lawJail`,
`lawCourt`, `lawExit`, `placesArrive`, `cameosER`, `interior`); any OTHER scene it can't host (a roadside cutscene set,
the ER's ambulance ride-in — skipped in town, parking, Dina…) still sends her back to the highway first (`TOWN_OK`). Out of
hearts in town stands her up on the street she crashed on, beside her car (no tow, no fade; on foot the ER can scoop her
up now that the town has a hospital — `ctx.foot.erChance()`). The group-chat
gossip goes through `ctx.phone.text` (thread = the town's group) and the 📱 phone gets 🗞️ **Kvetch**
(the town's parody local news + what Lulu just did) — a pinned row in 💬 Messages (`ctx.phone.addPin`, id `town`), not an app: the phone stays one 3 × 3 screen.
**Performance:** static pieces are merged by `kit.js` into vertex-coloured 60 m clusters (one material per
look), culled every few frames by distance and by the town's own blocks (a cluster is hidden when every
sample point is behind another block), every bit of text is one atlas mesh,
parked cars use the light `town_minivan_lod` (no shadow, a dark patch underneath) — but every one is SOLID (two
collider circles) and TAGGED in the merge (`kit.js` `opts.tag` → its vertex ranges; `hideTagged`): `parked.js` lifts one out
into a real model when it matters — she bumps it (it's shoved: a slide, a spin, a rock, its alarm; `town:parkedHit`) or walks up
to it (it joins foot's parked cars through `ctx.foot.addParked`, so ✋ HOTWIRE CAR works like the highway's; she drives off in
the full model — `town_minivan` / `sedan` — and it's gone from the kerb, `town:borrow`); an untouched one goes back into the
merge once she's walked on. On foot the town chunk's colliders follow HER, not the car she left on another street. Town
drivers that stopped for her on foot wait a couple of seconds, and one she walks up to stays put, so she can carjack it
(streets only takes a stopped / crawling car); the school bus, the city bus and the sweeper are jackable too. Townsfolk cast no
shadow, and far town cars / people / geese are hidden. The test (`scripts/tests3d/town.js`) logs
`PERF busy cruise` vs `PERF town`.

**Facades (ci/facades, `features/town/facade.js`):** the merged walls / roofs / windows are drawn with their surface detail
in the SHADERS — zero extra triangles and draw calls. `kit.js` (its `Merger.facade` flag, set by the town build; never on
LOW, never for the airport / the exits) bakes two vertex attributes beside position / normal / colour: `facade` = (class,
edge, top) on the solid look — the class from the material name + the model key + the tint (`facadeClass`: siding,
brick, stucco, limestone, roof, concrete, deck, garage; a dark house's windows = class 10, their frame packed in), edge /
top = metres to the slab's side edge / top (walls) or its eave (roofs), measured once per model part — and `win` = (seed + u,
v, w, ±h) on the glow look (each window's own frame; h < 0 = a shop window). `lookMaterials({ facade: true })` patches the
solid + glow materials (`patchLook`) and the town's door leaves (`patchDoor`: raised panels): walls read ONE generated
256 px RGBA texture (R clapboard · G brick · B shingles · A speckle; repeat-wrapped, mipmapped, 4× anisotropy), mapped by
the world position on the wall's own plane and multiplied into the vertex colour — so every house keeps its town tint and
the merge is untouched; corner boards, limestone joints, the foundation band, the eave + ground shadow, window frames /
mullions / curtains / blinds / the sky in the glass, shop goods are filtered lines (`facLine` / `facBand`: they fade to their
average far away — no shimmer). `FAC.on` (a shared uniform) is 0 on LOW (`facadeTier`, every frame from index.js) — life's
dusk panes read it too and cut the frame + mullion out of the pane, so a lit window keeps its cross. `?facade=0` = the old
flat look. Test `facades` (FACADE_SHOTS=before|after: pictures in `3d/docs/qa/facades-*`).
**Adding a town** (Midwood is the second): a new `features/town/towns/<id>.js` (+ its lines file) registered in
`towns/index.js` and given a turn in `townFor()`. Streets are `ns` / `ew` lines (any spacing) or a `diag` one
(`from: [x, z], to: [x, z]` — Kings Highway); each street can say `lanes: 2`, `park: false`, `boulevard: { mall,
service }` (Ocean Parkway: malls + service roads), `oneway: ±1` (the drivers keep to it; going the wrong way is
`town:oneway` + gossip + a crime if the patrol sees) and `priority` (no stop sign facing it at a side street; the
side street waits for its traffic). `plan.js` carries every width per street (`st.curb / outer / walk / front /
park`) and `cutAt(st, node, dir, d, w)` gives stop lines, crosswalks and sidewalk ends square or slanted, so
nothing assumes a 90° crossing or a default street. Blocks are the rectangles between the grid's streets plus
the 4-sided blocks between a diagonal and the nearest avenue (key `"k,<diag name>"`; a diagonal must bound the
grid, not cut through a row of rectangles); `strips` are frontage rows along a street outside the blocks (a
city town's edges; `use: "college"` lays out a whole quad). More data: `rail` (rail.js: an embankment railway
mid-block — berm, girder bridges where streets pass under, stations, trains that run, stop and rumble),
`skyline` (cheap apartment-house boxes in the far looks), `barricades`, `parked` (models + paints, `parkRate`),
`routes` (which streets a traffic kind keeps to), `flock` (`timid`: pigeons that scatter instead of geese that
charge), `notices` (Lulu's first-sight lines), `bikeRider`, `seed`, `models`. New block uses are cases in
`build.js`'s `layoutFace` (+ `DIMS`) with models in their own Blender module (`assets_town.py`,
`assets_midwood.py`). The far looks (`far` / `farglow`, culled at 700 m, no shadows) and a second 150 m merger
keep a skyline to a handful of draw calls. `scripts/tests3d/midwood.js` covers the second town.
A town's `uses: { <kind>: { key, fallback, dims, u, sign, spot, with } }` is plain DATA that places a model another
feature builds (Lakewood's Bais Yaakov is `community_baisyaakov`, loaded with the town's models when it's registered,
else the fallback stands there).

**Erev Shabbos Rush (shabbos):** a run in `G.mode = "shabbos"` from the start of the road to BUBBE'S HOUSE
(the journey's stop 0, built in every mode — we only add Bubbe's door, the candle table and Ima on its transform).
No new home tile: on Fridays (device clock, 12:00–19:59) a `titleInfo` **bar** chip (`#shabbosChip`, a `<button>`
handled by a delegated click; the default title focus stays on the Story hero) starts it; on any day a rare Cruise
event (`ctx.enabled("shabbos")`, once per run, ~8 % / 35 % on Fridays, only in daylight with ≥ 1.7 km to Bubbe's)
is Ima's call — letting it ring arms the rush in place. The countdown is folded into the trip bar (shabbos wraps
`ctx.trip` at boot and hands back to the journey's outside a rush); escalation writes `traffic.config` (restored
after) and adds pooled props (≤ 2 storefronts on world-reserved slots, 1 LED trailer, ≤ 3 sidewalk people). During a
rush the only Ima calls are the two scripted ones (a boot-time wrapper on `ctx.phone.call` drops other `from: "IMA"`
calls; ours pass `shabbos: true`). States: `shabbosArrive` (⏭ skippable; beats in game time) and `shabbosResult`
(the made-it / late card; Retry = `startRun({mode: "shabbos"})`, so pause → Restart and game over → Try again also
restart the rush).

**Seasons (seasons):** 🕎 the world follows the real Hebrew calendar (the device's `Intl` Hebrew calendar, like meta's
holidays — no date table). `calendar.js`: a Hebrew day starts at about SUNSET (a per-month table for the north-east US),
so Chanukah's first candle is the evening of 24 Kislev and each evening adds one; `classify(m, d, wd, chanukahDay)` is
pure (fast days that land on Shabbos move: Tzom Gedalia / 17 Tamuz / 9 Av to Sunday, Taanis Esther back to Thursday;
the Three Weeks / Nine Days; Friday afternoon = `erev`; Shabbos / Yom Tov = `candles`). `data.js` `RECIPES[id]` says what
a day dresses (`windows` menorah | candles, `big`, `stand` {goods, awning, sign, treat, lines, coins}, `sukkah` done |
going-up, `baskets`, `kerb`, `bonfire`, `planters`, `parade`, Ima's note, Lulu's line); quiet days (fasts, the Three
Weeks, Yom Kippur, Tisha B'Av) have only Ima's note — `places.js recipesFor(day)` strips anything festive from them.
**Where** (`places.js`, every dice roll a hash of the place): the highway on `chunk:build` from `chunk.houses` (windows
found from the house model's own front-facing `Window` faces — `frontWindows(key)`, cached per model; a sukkah in the
yard, a planter by the door, the kerb pile at the driveway's end, a stall ~1 chunk in 9 at |d| = 13.6 off any lane /
reservation / pole, a bonfire 44–58 m out in a field; colliders through `chunk.addCollider`, removed again if the
season changes); a town on `town:enter` from `ctx.town.homes` (the same model frame homes uses: +X = −u, +Z = n), the
duplex's own sukkah deck (local 7.0, 3.12, −0.6), Midwood's front strip, homes' doors (`ctx.homes.homes()`) for baskets /
planters / kerb piles, `ctx.town.spot()` for the big menorah (hall → shul → yeshiva lawn) and the stall (beside the
bakery / pizza shop, on the strip between the sidewalk and the lot). **How it stays cheap** (`dress.js`): each prop
(`seasons_props.glb`, `Prop_<Name>`, `3d/blender/assets_seasons.py`) is baked once into a vertex-coloured geometry (+ a
glowing one for `Flame*` parts); each KIND is ONE InstancedMesh for the whole world, re-filled every 6 frames with the
nearest placements (`KIND_DEFS`: ≤ max within R m — a window menorah ≤ 36 within 48 m, a sukkah ≤ 22 within 170 m);
every candle / lamp / fire (`Light_<k>` empties) is one point in one `THREE.Points` per size (an additive glow sprite,
fogged, depth-tested, ≥ 2.5 px far away, faded in by `ctx.atmos.night`; fires burn all day). A whole Chanukah town:
~6 draw calls, ≤ 9k triangles of props, 3700 lights. A stall's sign is a textured quad (`signTexture`). Sets come
and go with their chunk / town (`addSet` / `dropSet`, a `vis()` that hides a chunk's things while she's in a district).
**The parade** (`parade.js`, Purim): 12 marchers on homes' instanced rigs (`features/homes/rig.js`) + instanced hats,
there and back along the main street's sidewalk through `spot("pizza" | "bakery" | "hall" | "shul")`, a banner between
the first two, a positional grogger (`A.spatial.define("seasonsGrogger")`). **Noticing it:** Ima's 📱 note in the family
chat once per day (`run:start` + 4 s), Lulu's line the first time something is in view, a home-screen chip for the days
meta's greeting doesn't cover (order 5.5). **The treat:** the stall is a ✋ `ctx.foot.addSpot` (or pull up slowly within
9 m) — its coins once per REAL day across every stall and holiday (`store("seasons").paid`). ⚙️ Settings → 🕎 Holidays in
the world ON / OFF. Previews: `?season=chanukah&night=5` (any id of `calendar.js DAYS`, + `shabbos` / `friday` / `none`;
`&seasonWd=` / `&seasonEve=0`), `?seasonDate=2026-12-07T19:30` (the real path on a pinned clock); add
`&holiday=chanukah&holidayDay=5` to dress Lulu's own car + house too (meta's). Test: `scripts/tests3d/seasons.js`.
**Round 2 (the owner's approved extras):** 🕎 **string lights** — `strings` in a recipe: a scalloped row of blue / white
bulbs along a share of the houses' front eaves (from `frontWindows` + the model's height), drawn as ONE `bulb` Points
layer with per-bulb colours (a neutral white glow texture) + ONE `SeasonsWire` LineSegments for the whole world; faint
by day, bright at night. **People of the day** (`groups.js`, recipe `groups: [...]`): small groups on homes' instanced
rigs + instanced held props (`HeldLulav`, `HeldEsrog`, `Book`, `Torah`, `Flag`, `Pushke`, `BreadBag`, costume hats) —
`walk` (there and back along a sidewalk through a town spot), `stand` (facing something), `ring` (dancing round a
centre, one in the middle); drawn within 110 m; `groupsAdd(key, specs, {vis})` per town / road chunk. Placed in
`places.js` `groupsForTown` / `groupsForChunk`: Sukkos lulav + esrog walkers (never on Shabbos), Yom Kippur families
in white (a quiet day: no stall, no sound), Tashlich at Lakewood's lake (`ctx.town.spot("lake")`) + a pond in a field
off the highway on Rosh Hashana (not on Shabbos), Simchas Torah hakafos on the lawn in front of the hall / shul (23
Tishri only) with kids waving flags, Purim's costumed collectors with a pushke at four front doors, erev Pesach's
chametz-burning barrel (`BurnBarrel`, a bucket of water beside it) with a firefighter and neighbours (`erevPesach`:
14 Nisan, or Friday the 13th when the 14th is Shabbos). **The Purim music van** (`musicvan.js`): one of the town's own
drivers (`ctx.town.addDriver("van")`) with the `SpeakerKit` on its roof, a sign on both sides of the board and a
synthesized freylekhs (`A.spatial.define("seasonsMusicVan")`, a loop on the van); taken off again in its `onRemove`
(traffic cars are pooled); solo only (a party town's traffic is the party's). **The radio** (`features/hustle/radio.js`):
`ctx.seasons.radioQuiet()` (the Three Weeks / Nine Days / the fasts in them, and only while the setting is on) → SIMCHA
101.3, SMOOTH 88.8, DOVID DOV FM and ROUTE 9 COUNTRY play no music, their DJs only talk (Three-Weeks lines + the talk station's babble); LULU FM (the
game's soundtrack) and KVETCH 1450 AM are unchanged. **meta's car menorah** is built by `features/meta/menorah.js`
`slimMenorah()` (2 body meshes + 1 instanced flame mesh + 1 glow Points: 34 draw calls + 7 shadow → 4 + 2, the same
look; Lulu's window menorah on the home street uses it too).

**Rides (rides):** whatever Lulu drives that isn't her own car is foot's borrowed-vehicle shell (`ctx.foot.shellObj`,
`ctx.foot.vehicle.kind` = its model key) — jacked (streets), hotwired on foot, hailed. Every frame rides polls the
shell and, when its key has a def, makes that ride live (and undoes it all when the shell goes):
```js
ctx.rides.add({
  id: "cop", name: "Cop car", emoji: "🚓", keys: ["cop"],      // shell model keys this ride covers
  handling: { top, acc, grip, brake },  // only when the shell brought none (a jacked ride already has streets' numbers)
  mass: 1.4,                            // shove in traffic collisions (core: traffic.collide uses `player.mass || 1`)
  sturdy: 1.2,                          // heavy: a crash with LIGHTER traffic below this damage power costs no heart
  nitro: { top: 1.5, acc: 15, drain: 0.7 },   // car.stats.nitroTop / nitroAcc (core car.js, defaults 1.32 / 9)
  feel: "heavy" | "floaty",             // steering lag (when streets' jacked-ride feel isn't already on it)
  horn: "siren" | "jingle" | "air" | "plain" | R => …,   siren: "siren" | "ambulance" (spatial kind), lightBar: [x, y, z],
  ability: R => ({ id, emoji, label, short, ready, why }) | null,   use(R, act, via),   // the ONE trick (return a reused object)
  hint: R => html,                      // the first-time card (once per ride per save, store("rides").seen)
  status: R => html | "",               // the chip's status line (a timer, metres to a stop…)
  enter(R), exit(R, why), update(dt, R, playing),   onSiren(R, on),
  traffic: { kind, spec, mix, models, jack: {streets RIDES row}, alsoKinds, cam: {d, h} },   // join traffic (live() only) + jackable
});
```
**Input — no new buttons:** the horn (L1 / LB, H, HONK) IS the ride's horn — rides swallows `P.honk` in a `controls`
hook (priority 60) before the driving sim sees it, except while a phone call rings / talks (honk = decline). Rides with
a trick: TAP the horn = the horn (siren on/off…), HOLD it 0.42 s = the trick (glyph `rideAct`: "hold L1"); keyboard X;
touch: one contextual button (`#tx_rides_act`) that exists only in a ride with a trick. The air horn emits `honk` with
`{ ride }` (the garage then skips its own horn sound). HUD: one `.rides-hud` stack in the "right" slot (a status chip,
the trick chip with its glyph, a blinking 🚨 while the siren's on) — empty outside a ride.
**Siren:** law's `lightBar(shell)` strobes the ride's own LightRed/LightBlue, a spatial loop rides on her car, and
every non-scripted traffic car (no `ai`) ahead in her direction eases onto the shoulder at ≤ 3.5 m/s, oncoming ones
hug theirs — released (back to lane 2, `want = base`) once she's past or the siren goes off. Real cops: a siren near a
cop for ~7 s, or a pull-over (`ctx.law.pullOver()` → law's `lawStop` copStop scene) in view of one →
`startChase("IMPERSONATING AN OFFICER", {heat: 2})`; in a chase the cop car's trick is spike strips (`ctx.streets.spikes`).
Random content (dispatch calls, kids, bus riders, the taxi / ambulance / ice-cream / bus fleet in traffic) is gated by
`ctx.enabled("rides")`; in a 🎉 party the fleet is seeded into the shared traffic (`ctx.party.addTrafficKind`), and the ride she drives keeps its handling / horn / trick and its personal props (patients, kids, riders — her screen only; the siren never touches a shared car, the pull-over CLAIMS one). Set pieces (the ER bay, bus shelters) go up past the
built road with `world.reserve` (released when they're gone); people come from a small pool, one shared beacon.

**Lulu's phone (phone):** one GTA-style entry point for the extras, so features add an APP instead of a button.
The phone opens in `playing` and `footRun` (touchpad / Tab / Xbox L3, the 📱 corner button — it takes the ❚❚ spot in
those states; its ☰ Menu or Start/Esc is the pause menu — or the pause menu's 📱 Phone) and **pauses the game** exactly
like the pause menu (`ctx.paused`, `pause` event). It's a `showScreen` card (class `lphone`), so focus is spatial:
```js
ctx.phone.addApp({ id: "lakewood", icon: "🏘️", name: "Lakewood", order: 70,
  visible: () => !!ctx.town,                 // hide when it makes no sense (missing feature, a 🎉 party for random features)
  badge: () => n || null,                    // a number / "!" on the icon (null = none)
  open: () => …,                             // EITHER hand off to your own view (the phone closes first, the game resumes)
  render(el, api, arg) { el.innerHTML = '<button class="btn lp-row">…</button>'; } });   // OR draw into the phone screen
// api = { close(), back(), refresh(), toast(text), open(appId, arg) } · every <button> / .btn / .nav in el is focusable
// optional app.back(api) → true when it handled ○ itself (a sub-view); optional color / color2 (the icon gradient)
ctx.phone.openPhone(appId?, arg?) · ctx.phone.closePhone() · ctx.phone.isOpen · ctx.phone.apps() (visible ids)
```
Orders: 🗺️ map 10 (together's 🗺️ in a Free Roam) · 👯 party 15 (openworld, Free Roam only) · 💬 messages 20 · 📞 Phone 22 (community, everywhere) · 👯 Friends 23 (friends, outside a Free Roam) · 📍 nearby 25 (openworld) · 📻 radio 30 · 💼 jobs 40 · 🎨 paint 50 · 📸 camera 60 — **that's 9: the grid is ONE 3 × 3 screen** (tests `calls`, `onegame`, `day` check ≤ 9). Something that isn't worth a 10th app goes in 💬 Messages as a pinned row:
`ctx.phone.addPin({ id, order?, visible?, row: () => ({ icon, color, title, sub, badge }), render(el, api) })` (under 📝 Ima's list + 🏠 My house; tap → its view above "‹ All messages"; the badge shows on the row only; `ctx.phone.pins()` = the ids showing) — 🗞️ Kvetch (town) is one.
Styling helpers inside an app: `.btn.lp-row` (a row: `.lp-av` icon, `.lp-tx` with `<b>` + `<small>`, `.lp-meta`),
`.lp-card`, `.lp-note`, `.lp-fine`, `.lp-empty`. **Inbox:** every `ctx.phone.text(…)` still pops the driving bubble
AND is stored in 💬 Messages (thread = `thread` or `from`, case-insensitive; the last 50 in `store("phone")`), with
unread badges on the app + the corner button; tapping the bubble opens its thread. `ctx.phone.inbox` = `{ post(opts)
(store only, no bubble), unread(thread?), threads(), markRead(k), clear(), msgs }`. The family group chat is thread
`"mishpacha"` (shown as *Mishpacha 💕🙄*; Ima / Bubbe / Heshy react at `run:end`, gated by `ctx.enabled("phone")`).
Events: `phone:open` {app} · `phone:close` {how} · `phone:app` {app} · `phone:text` {from, thread, msg}.
The story map opened from the phone (`ctx.journey.openMap({ from: "phone" })`) sits OVER the live run (frozen without
`setState`, like photo mode); ○ returns to it exactly, and picking a chapter ends that run first.

**World memory (memory):** a capped record in `save3d.f.memory` (≤ 6 grudges, ≤ 6 queued texts, ≤ 8 records per
logged kind, ≤ 16 kinds, ≤ 5 paint colours) paid off in later runs, never on the HUD: the grudge car is a plain
traffic car (`traffic.add` + a custom `ai`, Paint restyled and a seated `npcMan`/`npcWoman`/`copPerson`, both undone
in `onRemove`; `onCrash` → no hearts), at most one visit a run, never two runs in a row for the same grudge,
forgiven after three. Texts go out through `ctx.phone.text({ from, … })` — one 💬 Messages thread per sender, `from` is its title — (≥ 40 s apart, ≤ 3 a run, never during a
call / chase / job / on foot). The WANTED poster is banter's pooled billboard with a design added through
`ctx.banter.addAd({ id, dynamic })` (an ad's `art` may be a draw function) and hung with `ctx.banter.billboardAt`.
Other features ask for recognitions in place of their usual line: law's pull-over (`recognize("cop")`), streets'
Paint & Pray (`"moishe"`), roadevents' hitchhiker (`"hitch"` — it also records pick / pass / drop), cameos'
Avigail coupe + porch (`"avigailRoad"`, `"avigailPorch"`).

**The volunteer orgs (community):** Chaverim / Shomrim / Hatzalah + Lakewood's Bais Yaakov. Which town has which orgs
is DATA keyed by town id (`features/community/towns.js` › `COMMUNITY`; a later town opts in with one entry or
`ctx.community.register(id, cfg)`). Their vehicles are ordinary pooled traffic cars with a record
(`fleet.js`): highway sightings on the plain lane AI within `approach` m of that town's exit (`ctx.town.exits`),
town cruisers on the town's own lane AI (`ctx.town.addDriver`), responders that drive to a kerb in road coords or
follow Lulu round corners (`ctx.town.copRoute`, the same routing law's cruisers use), and drive off. Light bars
flash per org on `LightAmber/Blue/Red/White` (cloned once per pooled car); a responding Hatzalah wails through
`A.spatial` (`ambulance`). Roadside scenes sit on `ctx.town.curbSpot()` (or the highway's shoulder) as a stopped
traffic car (crash into it, carjack it) + pooled people. Scenes for Lulu run in the ⏭-skippable state
**`communityScene`** (car held, a roadside camera; `ctx.town.allowState` keeps it in town) or, on foot, in
`ctx.foot.script`. **Shomrim never arrest**: they `ctx.law.startChase` (the call-in), `ctx.law.spot` (radio tips while
a unit sees her) and, after a hold that goes badly, hand her to `ctx.law.arrest` on the highway (`ctx.town.leave("quiet")`
first, so law's scenes play where they always do). The Bais Yaakov is a town `uses` landmark; its dismissal line is
pooled people on a loop in front of the gate, spawned within 75 m. BLEND IN (with heat, on foot) is a rhythm
minigame in `ctx.foot.script` (an in-state cutscene: ⏭ = a perfect walk) with a contextual 👟 STEP touch button and a
center-slot card. The 📞 **Call** app (order 65) is visible only in a town with orgs; a call is the in-car call card
while driving (`ctx.phone.call`) and a short dialogue on foot. Nothing new on the HUD outside a Shomrim lead (a small
"calling it in…" chip) and the minigame. **TODO(rides):** when `features/rides` lands, register the three org
vehicles there (guarded) instead of growing abilities here.

**The avenue keeps the hours (`homes/avenue.js`, ci/polish-home):** the shopping streets have their OWN people (towns whose `CROWD` has
`avenue: true`: Midwood, Lakewood). The block-ring walkers never reached Kings Highway or Avenue J's north side (no whole block there).
Each avenue person is a crowd walker with `p.blk` = her ROW (shops side by side on one pavement: `rowsOf()`, read from the town's plan +
door leaves) and `p.av` = { trip, ph, keep, ds, at }: a TRIP is a closed loop of timed steps (out of a shop with a bag → a window / the
phone → into the next → a while inside), `tripAt(trip, t)` is pure, so where she is = the clock (the world's online, `ctx.time` offline):
0 messages, the same people on every screen — build it only from what every screen has (`f.st.state`, never who CLAIMED a front). A food
shop's LINE is one trip with N riders one place apart in time; TALKERS stand; school kids by their hours. Who's out: `HOURS` / `FRIDAY`
(share by the hour), rain, Shabbos (nobody), the doors she'd use being open — a change only happens inside a shop or out of the picture
(`avenueTick`). `ctx.doors.open(…, "shopper")` swings the door. Tune: `AV.every` (metres of shopfront a person). Test `avenue`, `sharedtown`.
**Ima's house keeps the hours (`decor/hours.js`):** `partNow()` (the game's clock + weekday + calendar) → morning · school · afternoon · dinner ·
evening · late · rest (Shabbos / Yom Tov: the TV is off); `CAST` = who's home + where (the kitchen chairs, the couch, Dina's pouf), `setTable`, ✋
🍲 dinner (`rt.staged` + `rt.camFn` hold one picture; lines from `ctx.blocktalk`, a heart once a real day). The room is built for the hour she walks in
at. `ctx.houseHours.part()` for the porch (world/home.js: Dina's in bed late). In `?test` it's always the afternoon unless `househours=1`. Test `homehours`.
**The street fills up (`storefronts/more-shops.js` + `room-wares.js`):** 22 rows more; `assign.js › opened` turns a street's COMING SOON fronts into them
AFTER the cycle, so no front a feature claims / leases moves. `sig` in a row = the shop's own thing on the floor + the table (every one-joke shop has
one). The town's sign sheet packs tighter (`kit.js › Atlas.pack`, the first of three ways that fits). Tests `moreshops`, `storefronts`.
**A room camera's rays (`core/raytree.js`):** each plain mesh through a small tree of boxes, exactly three's hits (test `nolag`): `rt.rayNow()`.
**The talk of the block (`memory/talk.js` + `talk-data.js`):** `ctx.blocktalk.about(id, what)` / the features' own events (`TOLD`) → a few real
days of lines through `ctx.blocktalk.line(channel)`: hi · pass · chat (two people: [a, b]) · kid · ima · dina · door · lulu; `musing()` is what
she mutters in town. Asked by crowd.js (💬 SAY HI, passers-by, `overhear`), homes' door, Ima + Dina at home, foot's chatter. A new feature
worth gossiping about: ONE row in `TALK` + one line in `TOLD`. Words only. Test `blocktalk`.
Two talks, one story each: `ctx.talk` (connect: what a person says TO her, once) goes first at home and on 💬 SAY HI; `ctx.blocktalk` is what she
overhears + children, doors, Abba, Dina, herself. `TALE` (talk-data.js) says which row there is the same deed: nobody tells it to her face twice.

**Homes (homes):** 🏠 living towns + breaking into houses. **The crowd** (`crowd.js`, `rig.js`): on `town:enter` (gated by
`ctx.enabled("homes")`) ~35–40 walkers (strollers, scooters, pairs, dog walkers on leashes, bochurim, the mail carrier) walk the
sidewalks (round corners, across, back), up to ~40 porch / lawn / driveway scenes sit on the houses (`ctx.town.homes`: a reader on a
rocker, chatters, a family on the stoop, a dad washing a driveway minivan from `ctx.town.drives`, a lemonade stand, season yard work —
raking (Sep–Nov), shovelling (Dec–Feb or snow), watering — and kids playing ball), plus delivery e-bikes in the street (not in a
party). **The skinned crowd** (`skinrig.js`, ci/animate; ON by default since the owner's yes 2026-12-04 — `skinrig.js` › `TOWNSKIN.DEFAULT`; `?townskin=0` / `?crowdskin=0` / `?look=0` off; the same switch covers people spawned one by one, `features/lulu/npc.js`, cap MEDIUM 40 / HIGH 96; a busy Midwood street on MEDIUM measured 134 → 137 ms a frame, draws 112 → 103 — `3d/docs/looktest/perf/townskin-midwood.json`; `?crowdskin=0` / `?look=0` off; MEDIUM + HIGH only, LOW = today's Rig exactly;
`skinWorks()` compiles its shader once and falls back to the Rig by itself on any error): a person template (Body + Arm_L/R + Leg_L/R)
is baked into ONE geometry that knows per vertex its limb, the limb's pivot and how far past the elbow / knee it sits (`sp` = slot,
part, bend weight · `pv` = pivot + the joint's height — 15 attributes in all, WebGL's floor is 16); each drawn person's angles (poseRig's
own + knees + elbows, `poseSkin`) ride as instanced attributes and the vertex shader turns the limbs — ONE draw per template instead
of ~6, knees that bend through a step, shins that hang down when sitting. `posePerson()` returns the right arm's frame incl. the
forearm's bend, so a held prop follows. Seasons' own rigs (groups, the parade) are untouched. Test `crowdskin` (incl. a MEDIUM lineup
of 26 posed by the crowd's code: draws ≤ +5 %, render ≤ +15 % vs today's — measured 176 → 156 draws, 306 → 304 ms);
`scripts/looktest/lineup.js` + `crowdclip.js`. **🔭 The far figure** (ci/insides, the coordinator: "a cheaper far rig … WITHOUT
removing anyone"): each skinned template also bakes `thinSkin(geo, FAR.cell, FAR.nq)` — its vertices snapped to a 5 cm grid,
merged only within the same limb + colour slot + bend band + baked colour + facing, so the outline, the colours, the hard
edges and every pose the shader gives carry over (the man 4,728 → 2,148 triangles, the woman 5,612 → 2,690, the kid 4,512 →
1,605). A skinned person past `FAR.at` (15 m, ± 2 m each by id so nobody switches on one line) is drawn from that second pool
(`add(owner, colours, true)` → an index ≥ max; one more draw call per template only while someone's in it); nearer, the full
one; at 16 m the two are the same picture (`3d/docs/qa/insides/farfig-16m-zoom.jpg`). `?crowdmid=0` / `FAR.force` off;
`crowdInfo().nearTris` counts both; LOW's Rig is untouched. Test `crowdskin` (each template has its far figure ≤ 60 %).
The people spawned one by one (`features/lulu/npc.js` — porch sitters, drivers, locals: a night street had ~24 of them
140–360 m off, each the full ~4.7k) swap their mesh's geometry by distance right before the draw (`npc.js` › `lod`, its
shadow too): past `NPC.lod.mid` (15 m) the same far figure, past `NPC.lod.far` (60 m) a 10 cm one (~12 %: the man 548
triangles — a person is ~18 px tall there; `farfig-50m*.jpg`), 1.5 m of hysteresis. `nightlife` (pinned): MEDIUM 116.3k →
104–105k, LOW 117.5k → 109–110k, same draws; it checks everyone past 63 m is the far one. Every figure is otherwise an **instanced rig**: a template (lib_people's Body / Arm / Leg pivots, the dog's legs + tail, a prop's
`Prop_` sub-root) is baked once into one vertex-coloured geometry per moving part, one `InstancedMesh` each, sharing ONE material
whose shader swaps per-instance `Top` / `Bottom` / `Hair` colours by a vertex slot; each frame `begin → add → end` fills only what's
drawn. Full rigs within `TUNE.NEAR` (30 m, ≤ `MAX_NEAR` 26 of them), a ~70-triangle LOD figure (one draw call for the whole town) to
`TUNE.FAR` (96 m), nothing beyond / behind a block (`sightBlocked`, staggered); far ones simulate every 3rd frame; no shadows (one
blob draw call), one leash line draw call, porch lights are one `Points` (lit by `ctx.atmos.night`; the town's window glow already
lights the houses). Kids / yard work go in at night, half the walkers stay home in the rain. Reactions: a wave / a line as she passes
slowly, gossip once she's notorious (`ctx.memory.notoriety()`, a wanted level, a house she broke into this run), scatter (a jump
sideways + a yell) from a car over 8.5 m/s heading at them, a yell at a `honk`. Sound: a synthesized `homesKids` spatial loop at the
nearest kids' lawn, the `jingle` far off every ~minute. Perf budget (`scripts/tests3d/homes.js` logs `PERF town (crowd off/on)` + what the crowd itself draws, `ctx.homes.crowd().calls / .tris`):
≤ 40 draw calls, ≤ 170k triangles of its own, crowd tick ≤ 2 ms. **Doors:** door offsets per house model (`DOORS` in `homes/index.js`, from
the Blender builders) → one ✋ `ctx.foot.addSpot` for the nearest front door; a door's family is a pure hash of (town, house, door).
The doorstep scene holds her in `ctx.foot.script` (knock → an answering resident at the door + dialogue; `choose()` menus). Going in
is `ctx.foot.handoff("home", door)` → the interiors engine (`ctx.interiors.home`, `house.js`: `defineInterior` with a `build` that lays
out 2–4 rooms from `homes_kit.glb` pieces + JS walls/floors, sets `rt.bounds` / `rt.cols` / spots / hotspots itself). Residents are
`rt.person`s with an AI in `tick`: routine waypoints (through the doorways), a view cone mesh on the floor + a "?"/"!" sprite meter,
LOS against partitions and tall furniture (low pieces — the couch — only hide her crouched), noise from grabbing / digging. Spotted:
per-kind reactions, the alarm spreads, the best adult caller walks to the wall phone (5 s; stunning them drops the call). Items:
`ITEMS` + `REACT[item][kind]` (data.js) → an `fx` (dizzy / wet / laugh / feathers / eat / blown / sneeze / startle / fooled), lines,
fight-backs (Bubbe's rolling pin dizzies Lulu — no hearts — the boy's foam darts). Loot: couch coins once per house per run + a run cap
(`COUCH.runCap`), a souvenir, the cholent (+1 heart). Leaving (door / a window jump) → `backOutside()` puts her by the house, the family
record (`store("homes").fam`, ≤ 60) and `ctx.memory.remember("homes", …)` update, the group chat texts, and a call → `ctx.law.callIn`
per charge (📞 REPORTED) or, with a cop / the town patrol near, `ctx.foot.startChase(from, { charges })`. BURGLARY's court lines and
weight are added to law's tables at boot (`law/data.js` `CHARGE_DIALOGUE` / `CHARGE_DEFENSE` / `CHARGE_WEIGHT`; the lists are in priority order — BURGLARY goes right under heist's BANK HEIST). Town hooks:
`ctx.town.homes` / `ctx.town.drives` (build.js records them), `ctx.town.allowState("interior")`; foot hooks: `ctx.foot.handoff(id, door)`,
`startChase(from, { charges })`.

**House items (features/houseitems, roadmap 32 · stage D — `index.js`, `data.js`):** what she walks out of a house
holding (homes' `homes:exit` carries `held` + `own`) comes with her: a bag of ≤ `BAG_MAX` (3) things, one IN HAND (the
homes_items prop on her right arm, on foot). The item button (D-pad ↓ / G / 🎒 USE) uses it after a 0.3 s beat — two
presses = swap (or 🔄 SWAP); while she holds something the pepper spray yields the button (garage/items.js). Each item's
`verbs` (data.js `ITEMS`) are tried in order, the first that makes sense wins: BONK (a target within 3.2 m — foot's
chasing cop: `F.chase.stunT`, he stops + his hat spins; crime's porch pirate in his run: `tackle("lulu")`; other features
add targets with `ctx.houseitems.addTarget(fn)`), GIVE (Fayge, or a homes crowd neighbour within 2.4 m; its OWNER →
"THAT'S MY KUGEL!" + `ctx.homes.returned(key)` = a favour), EAT (a heart — ≤ `CAP.eat` a run, on top of homes' cholent
cap), DROP (food on the pavement: a chasing cop stops `CAP.dropStun` s; the rubber chicken squeaks), WEAR (on her head;
again → off), SHOW. Used-up things are gone. Using a stolen thing within 12 m of its owners' door → they notice
(`ctx.homes.noticed(key)`: they remember it). Things from Fayge's (`home.family`) or her own homes aren't stolen. Nothing
pays coins; no toasts (bubbles). `ctx.houseitems` { bag, hand, inHand, add(id, from, stolen), use(), swap(), addTarget }.

**House items, round 2 (features/houseitems — `props.js`, `contexts.js`, `gadgets.js`):** (1) more pickups — rolling pin,
rugelach, challah, lampshade, bowling trophy, black hat, broom, spray bottle (`ITEMS[id].make` → a code-built prop,
`props.js`; `pickup` = the surface homes puts it on: two extras per house by seed through `ctx.homes.addPickup(id, def)` →
homes/data.js `EXTRA`, with the room's reactions). The trophy + the hat only GIVE back to their owners (`giveOwnerOnly`).
(2) The hand item works FROM THE CAR (`ITEMS[id].car`, one button, nothing that takes her eyes off the road): TOSS (kugel /
water balloon / challah out of the window — a road-rager is splooshed and gives up, a cruiser behind within 45 m swerves +
slows), HORN (the rubber chicken squeaks instead of honking), GIVE_AVIGAIL (rugelach to Avigail riding shotgun: the meter
+4, quietly), WEAR (the lampshade / hat on her head at the wheel, `ctx.car.attach("head")`). The pepper spray is one more
slot in the swap cycle; while a house item is in hand it doesn't spray. (3) MORE WAYS — `contexts.js CONTEXTS` is DATA:
item × where (`street` | `room:<interior id>`) × who / what is near (`PROBES`: pigeons, a leaf pile, a protest, a car alarm,
a Lag BaOmer bonfire, a stall, Fayge) × when (`WHEN`: the calendar) → an effect (`EFFECTS` in index.js: scatter / feed
the pigeons, kick a pile, muffle an alarm, spend a pepper, a line) + lines; the first match wins, else the item's own
verbs. Rooms call `ctx.houseitems.inRoom(room, P)` from the interiors engine's Room.update (not Ima's home): a black hat
on the shul's hat rack, the trophy to Pothole Phil at City Hall, the lampshade in the fitting-room mirror, pepper into the
Shabbos kiddush cholent / at herself in the fitting room. (4) 🚀 on foot (the fire button, `gadgets.js fireOnFoot`):
straight UP only = a firework (the Ballroom on a wedding evening, Lag BaOmer: their own lines), at the impound gate "nice
try"; never at a person, never indoors and never by a school in school hours (`ctx.cameras.schoolHours()`) — a line,
nothing spent. A cop who sees one → crime's `footCrime("firework", "ILLEGAL FIREWORKS")` (a ⚠️ look, the second a chase);
a rocket from the car that hits a cruiser (`missile:hit`) → `ctx.law.startChase("FIRING A ROCKET AT A POLICE CRUISER")`.
Pepper on a cop stays what law already says. Nothing pays coins; hearts stay capped; Dina's mode untouched.

**Props that are for something (features/houseitems, ci/props — roadmap 75; audit `docs/next/ci-props.md`):** landing 1 —
the inventory is HAND + 2 POCKETS (`BAG_MAX` 3; `S.away` = the hand is empty, everything pocketed). `plan(it)` says what a
press would do HERE (a context row first, food + a chasing cop → DROP, then the item's `verbs` with a target, else STOW) →
`{ verb, label, short, lose, asked, target }`; `use()` does it. STOW puts it away (act STOW: the `pocket` gesture, it shrinks
into her bag; the hand prop is kept drawn `R.keepT` until it gets there), a press with an empty hand = TAKE (it grows into her
hand), double press / 🔄 = the next thing. A loss nobody asked for (`lose && !asked`: eat, give to a stranger, throw, a toss
from the car with nobody to land on) is ARMED by the first press (act OFFER: the `reach` gesture) and done by a second within
3 s; giving back to its owner / Fayge, a chasing cop, a context row count as asked. The hand chip (`#hiChip`, a `.pill` in
`#hud .hud-tl`, on foot while she carries anything; rebuilt only when its text changes, polled 5×/s) and the 🎒 touch button
show `plan()`'s label. Every line `say()`s with `own: true` (it answers her press — the pop-up ration never drops it). SQUEAK /
WEAR lampshade call `ctx.homes.stare(r, n, lines, kidLines)` (homes/crowd.js `crowdStare`: the nearest ≤ 4 look at her, kids
hop + wave, grown-ups point, one says a `STARE` line) and record a react deed (`MARKS`, group street, once per prop + verb a
played day). `add()` refuses a 4th thing (a line). `law:arrest` drops the stolen things (evidence). WEAR / SHOW are no longer
fallbacks; the black hat only goes back (its owner, the shul's gabbai); challah is food and a gift (no DROP / TOSS / crumbs).
Landing 2 — purposes as `contexts.js` rows at the top (a porch / a stoop / the rain beat the pigeons): `panRain` (WHEN `wet`:
`ctx.atmos.weather` rain / snow) + `panPigeons` (`do: "wearIt"` — useContext puts it on, quietly, its own line), `broomStoop`
(PROBES `stoop`: an open storefront's door ≤ 4 m → `remember("SWEEP")`, group trade), `sprayPlants` (PROBES `porch`:
`ctx.homes.householdAt` ≤ 3.5 m, someone lives there → `ctx.homes.favour(key, "plants")` + a react deed; once a door a played
day in `R.marked`). `interior:enter` (not "home", not inside homes' houses) with a BONK-able thing in hand → `S.away` + the
room's bubble (`LINES.SHOP`). homes/safes.js `panIn` also takes `ctx.houseitems.has("pan")`. `ctx.houseitems.holding(id)`:
that thing in her hand on foot (ci/robbery's ladle). Landing 3 — `act.js › VERB_ACT` maps every verb (+ STOW / TAKE / ARM and
the car uses `CAR:<kind>`) to an animation; `actFor(verb, D)` / `hasAct(kind)`; index.js plays BONK / THROW through it, and
`scripts/tests3d/propsanim.js` checks every item's verbs, its car use and every context row's `fx` — a new verb without an
animation fails. At the wheel `playCar(kind, { prop, beat, keepProp })` raises a code-built arm (capsule + hand, made once, on
the car's head anchor's parent, hidden when idle) through `CAR_KINDS` keyframes (rotZ out / across, rotX to the wheel); the
thing rides in its hand and leaves at the beat (the toss flies from there; the lampshade shows on her head then). A GIVE to a
homes crowd neighbour (`target.ped`) sets their lookAt + point (reach) and a wave / hop on arrival; SQUEAK wobbles the chicken.
Friends see her hand + worn prop (`d.hi` / `x.hi`) AND what she does with it: `act()` stamps `R.wire = {code (act.js WIRE index, append-only), seq, t: game time}`, `ctx.houseitems.wireAct` = [code, seq] for 1.3 s of game time (≥ one 1 s send) → multiplayer `d.ha` / party `x.ha` on her EXISTING update (~10 bytes, 0 messages; coordinator-approved, rule 11); the receivers (ghosts.js / party/remote.js) clamp it and call `playOther(person, ha, hand)` — once per seq, within 40 m, the same KINDS through `otherEnv(person)`. Landing 4 + no hard limits (golden rule 14): `fresh(kind, key)` (S.mem timestamps) against `data.js WORLD` seconds — inside it the world says `AGAIN[...]` and nothing is remembered / owed again (no "≤ N a day"). `fry(rt, u)` (usables' oven / lit stove asks `canFry(u)`, once a thing a visit), `favouriteOf(key)` (a family's favourite gift: GIVE_fav = asked, a favour), contexts `chickenFetch` / `pillowPet` (PROBES `pet`: `ctx.pets.active()` → played / petted), homes/stage.js `catchFor`: a grown-up catching her with a broom → the cleaning-lady catch (always after dark, else half the time).

**🔐 Safes (homes — `safes.js`, `safes-data.js`, `safes-talk.js`, `safes-shared.js`; ci/safes, the owner 2026-11-29):** about one
house in three has a safe (`safeOf(home)`: pure, the door's stable id; 20 % a couple, +4 % a person, ≤ 40 % — and NEVER A
BLOCK WITHOUT ONE: `setDoors()` gets the town's doors in street order from homes/index.js, `runsOf()` cuts them into runs of
≤ 6 (a gap > 30 m starts a new run), a run where nobody rolled one gives it to its seeded door — the town's data, so every
screen + lap agrees), somewhere that
fits the family (`PLACES`: behind the dining-room picture, behind the big books, under the sink, at the bottom of the toy box,
in Bubbe's freezer). Every house has one 🔎 peek spot (a funny find where there's no safe) + two or three LOOK spots (the fridge
door, under the wall phone, the homework, the mail, the album, a photo). **The code** is one of the family's facts (`FACTS`:
the anniversary DDMM, a kid's birthday DDMM, the house number backwards, the year Zeidy came / they bought the house, Bubbe's old
phone number's last three) — which one is seeded by the door + HER version (`S.off[key]`: it bumps when she cracks it or pushes
them too hard — hers, like the changed locks). Pieces: `which` ("same as our anniversary"), `val:<fact>` (the fact's value —
never stale), `half:a` / `half:b` (the first / last digits). Inside a house: one piece of each route + a decoy (`planOf`), so
the rest comes from OUTSIDE (`safes-talk.js`, only for a house whose safe she found — no other door changes): after a knock
is answered, 🙃 nosy · 😊 charming · 🔧 "gas company" · 📋 a survey · 🧑‍🤝‍🧑 a long-lost cousin (odds by who answered × what they
think of her; a kid whispers half the digits); a miss = a strike (`SUS`: one push is free; 3 → they keep it short today; 4 →
they change the code + the Shomrim group chat hears); 🔎 snoop around the front (the door menu, once a real day: the mailbox, the
recycling, the pencil marks on the door frame, the brass numbers — someone home in daylight may see her); a neighbour's gossip
(homes' 💬 SAY HI within 60 m, once a real day a house). **📱 💬 Messages › 🔐 Notes** (`ctx.phone.addPin`): what she FOUND, in
the words she found it in ("Mrs. Katz: '…'", "A neighbour: '…'", the fridge note) + where the safe is — NEVER the worked-out code
(the owner: "the phone does not solve it"); `NOTES.on` (data) turns notes off entirely. **The dial** (a bottom card: a keypad ·
TRY · leave; touch / keys / pad): a wrong try CLICKS once per digit in the right place + CLUNKs (noise → the residents' meters);
right → the door swings open (`core/tween.js`), the cash in an envelope + one or two personal things she can't take. **Money
(golden rule 5):** 120–320 a safe by household size, paid only once she's OUT of the door (`exitPay`); ≤ 4 safes and ≤ 1,000
coins a real day; each safe again after 3 real days. Reported → SAFE-CRACKING (its own court lines, above BURGLARY's) + BURGLARY.
**Shared (golden rule 11, `safes-shared.js`):** one cracker at a time (`ctx.mp.claim("sf:<door>")`, held while she turns the
dial); an open safe is a room note (`ctx.roomMemory`, "sf:<door>" › "open", 20 min) — a late arrival finds it open + EMPTY;
never a silent reset: the same record is a 🔑 locksmith on `ctx.repairs` (his van at the kerb) and anyone inside when the
note runs out sees the family find it open and shut it; friends in one house: ONE pot, split when the cracker walks out
(party state `x.sp = [id, each, uids]`, credited once each). Tests `safes`, `safes2`, `safes3` (two strangers online).

**🔎 Finding a safe house (ci/safefind, the owner 2026-11-30: "Where are safes? I couldn't find any"):** the hunt for the
CODE is the game; finding a safe HOUSE isn't luck. ① Every EMPTY peek ends her one bubble with the nearest house that has
one ("…no safe. The Katzes at 14 East 15th St got one though — Mrs. Katz won't stop talking about it.", `leadFor` /
`leadText`) + a 🔎 lead under that family in 📱 Notes (`giveLead`). ② Outside, `safes-street.js`: a SHMIRA SAFES yard sign on
a stake by the front path + a sticker by the door of every safe house (three instanced meshes a town; seeded = the same
doors for everyone), and now and then the Shmira Safes van at one's kerb (a `ctx.repairs` recipe "shmira", the slot +
house seeded by the world clock — the same van on every screen). ③ A neighbour's 💬 SAY HI with no safe of hers in the
works nearby names a real one within 70 m half the time (`neighbourLead`, once a real day a house). ④ The warm first time:
the first house she ever sneaks into (solo, never having found a safe; `S.warm`, hers only) has one, coded to the
anniversary, with the fridge calendar + "the safe = our anniversary" inside (`isWarm`). Numbers: `LEAD` / `STICKER` /
`VAN` / `WARM` in `safes-data.js`; the day caps are unchanged. Test `safefind` (30 houses both towns, every empty peek's
breadcrumb, every block, the stickers, the van, the warm house).

**✋ Everything that looks usable is usable (features/usables — `kinds.js`, `index.js`; homes/`usables-house.js`; ci/safes
stage 4, the owner 2026-11-29):** ONE table of kinds shared indoors and out (`KINDS`: sit · lie · open (a hinge) · drawer (a
slide) · switch · tap · tv / radio (off → on → LOUD) · piano · book · rock · squeak · ring · bell · blinds · sweep · water · coat ·
crib · stove — each: its ✋ label (by state), how many states, her pose for friends (`ctx.foot.pose`: 11 SIT on prop i · 12
REACH · 13 TOSS · 14 LEAN), the THING's motion on the shared tween (`core/tween.js`), a synth sound, a few lines, how loud).
A room attaches things (`ctx.usables.attach(rt, spec)`); the interiors engine ticks them; the ✋ is the room's one prompt (the
thing she faces); a line only the first time a thing is used in a room; ci/earn's one-time first go per THING
(`ctx.earn.first(what)`); nothing else pays. Sitting: her collider-free seat (the furniture's collider steps aside), the stick
/ ○ / ✋ stands her up; `ctx.mp.sitSpot(i)` for friends' screens. A friend in the same room sees what's open / on (party state
`x.uz = [room, inst, mask]`, ORed on each screen). **In a house** (`usables-house.js`, from `V.pieces` — every piece house.js
places): couch / armchair / chairs / bean bag → sit · the bunk bed → flop · the crib → rock · the fridge (a hinged door + its
light) / the oven → open · the counter / the desk → a drawer · the TV → on / LOUD (her footsteps covered: `V.hush` ×0.55 — until
someone comes to turn it down, 9 s) / off · the floor lamp → the room's light (dim: easier to sneak) · bookcase → a book · toy box
→ squeak · plant → water · coat rack → a coat · the wall phone → it rings (the family goes to see) · inside the front door → the
doorbell (everyone to the door) · the sink → the tap. Gated per test (`&enable=usables` / `safes`). Test `usables`.

**From one pose into the next (ci/glowup3, `core/people.js` › FROM ONE POSE INTO THE NEXT; the skinned Lulu: `lulu/person.js` ›
`blendPose`):** `person.update(dt, { sit, wave, point, … })` EASES by itself: a changed pose fades in over 0.24 s, a sit / stand takes
`SIT_S` (0.42 s) with the weight going forward and the feet on the floor (`person.low` = how far the hips are down now; `sitDrop`).
Straight into the pose, no easing: her first update, moved further in one frame than legs could (`jumped()`), a new parent, unseen for
0.6 s, or **`update(0, pose)`** — so pose someone ONCE with dt 0; once with a small dt leaves them half-way. A pose laid over what she's
doing (an emote): set `person.over = pose` every frame it lasts, never a second `update`. `cuffed: true` = hands together in front
(`CUFFED`; a `cuffs()` group sits at (0, 0.86, 0.2)). `act("stroke", 0, low)` crouches, `low` 0…1. Nothing is allocated a frame:
keep it so (`poseperf`). A bone the skinned Lulu's clips drive and a layer turns belongs in `driven` (the mixer writes a bone only when
its value changed). Others see 15 = crouching to stroke, 16 = hands together. Tests `posemotion`; strips from the side `posepics`.

**A hand to a point (ci/glowup4, `core/people.js` › A HAND TO A POINT):** `person.hand = { x, y, z (world), w 0…1, lean, left, soft }` turns
one arm to that point on top of any pose, on all three rigs (the skinned Lulu's elbow bends: `lulu/person.js › reachOut`); null = her own again.
`person.palm(out, left)` = where the hand is. Whoever sets it lets go of it. `soft: true` = anything else may take over (the leash). On it stand:
- **`core/handover.js` › `handOver({ from, to, thing, then: "pocket" | "eat" | "keep", low, step })`** — giver's and taker's hands meet, the
  thing goes across, she eats it / puts it away. Never holds the player. `low` = a counter's top; `step` = the giver's half step. A shop's
  goods: `shops/goods.js › serve(keeper, her, goodId, opts)`. Used by the pizza shop, bakery, makolet, Shmerel's van, Glatt Mahal's counters
  + sample, the shuk, `GIVE` (a neighbour within 2 m) and the food delivery. New places: call it instead of `act("give")`.
- **Doors** (`town/doors.js › REACHING`): foot's `walkIn` says every frame she's heading at a door; her nearer hand goes to the handle (≤ 1.7 m) and the
  leaf swings ahead of her. When she is in is unchanged. The event is `doors:reach`; `doors:open` still means somebody goes through (and is what friends get, once).
- **The car** (`foot/index.js › handOn, hipY`; `ctx.carDoors.handle(obj, side, out)`): a hand on the door while it is within reach, hips first onto / off the seat. Same times.
- **The leash** (`pets/leash.js`): a dog on foot outdoors, hers and other players'; one draw, nothing on the wire, nothing allocated a frame.
Tests `posemotion`, `cardoors`, `realdoors`, `lookpass5pet`; strips `POSE_ONLY=hand,shop,door,car,walk` (`posepics`).

**What using a thing LOOKS like (features/houseitems `act.js` + `core/people.js` › `GESTURES`, 2026-11-29 — the owner:
"nothing happens visually really"):** every use plays an ACTION on top of its bubble. (1) **Gestures:** `person.act(name,
dur?)` plays a one-shot gesture OVER whatever `update()` is asked for (walking, a room's pose) — `swing swat spray blow eat
give toss place wear show sweep squeeze` and the reactions `flinch dizzy thanks`; each is `fn(k, t, g)` writing arm angles
and a lean / sway / twist (the torso bends at the hips and the arms go with the shoulders); `person.acting` = its name.
Any feature may call it (homes' `applyItem` does: a swing / spray / squeeze instead of pointing; garage's pepper on foot →
`spray` through the `item:use` event). (2) **Actions:** `play(kind, opts)` — `BONK SPRITZ THWUMP BLOW SPLOOSH SWEEP · EAT
DROP SQUEAK GIVE WEAR UNWEAR SHOW · CRUMBS FLIP PUSH STEAM PEPPER` — = the gesture + beats on a little timeline (the
"tick" hook: street, room and car alike): the thing is thrown in an arc and bursts / lands (`fly()`), handed over, eaten
bite by bite (a copy shrinking in her hand), popped onto her head when her hand gets there, held up the right way round;
particles where it lands (the world's one pool on the street — `streetEnv()` — a room's own — `roomEnv(rt)`), a comic
word over whoever got it (foot's floaters: BONK! 💫 · PSSHT! 💦), the target's own gesture (`target.person`: a bonked cop
is `dizzy` for as long as he's stunned), a sound, a controller rumble. `index.js` still decides what a use DOES and does
it at once (tests read it synchronously); `act()` there only shows it, and hides whatever is next in the bag until the
action is over. A `contexts.js` row names its action with `fx`. Worn things: `placeWorn` — the house's own props go on
upside down (the pan as a helmet), code-built ones the right way up at `wear: { y }` (they used to sit INSIDE her head).
Other players don't see her gestures yet (only the thing in her hand / on her head travels). Test `itemfx`.

**Fayge's family (features/family, roadmap 32 — `fayge.js`, `scenes.js`, `data.js`):** Lulu's older married sister Fayge,
her husband Ash (a mashgiach at a Lakewood catering hall; four words a day) and Chani (2) live in the BASEMENT of the
landlords' house on East 15th St, Midwood (Avenue M → L; the house at town-local (26, −21) — the landlords stay an
ordinary household). Her side door (a few steps down by the driveway — a dark well + rail + sign, code-built, one draw
call) is a household homes knows through `ctx.homes.addHousehold`: its own id `midwood:fayge`, cast + colours, a fixed
layout (`rooms`), its own scenes (`faygeMorning` / `Supper` / `Bedtime` / `Night` / `Friday` / `Out`, picked by the
clock — never by chance), its own ✋ door menu (she knocks; Fayge or Ash answers; family walks in as a guest; nobody home
→ the note on the door says where she is) and talk lines (sister banter that follows `ctx.moveout`'s days). Real estate
never lists the house (`market.js isFamily` → `ctx.family.isFamily`). Her day (`data.js dayOf(w)`, homes' `when()`, so a
party sees one Fayge): Sun–Thu 8:30–1 Morah Leah's playgroup (the driveway of the house at local (23, 24) on Avenue L —
a baby gate, tiny chairs, six toddlers + Chani), 1–4:30 errands with the stroller (Yanky's makolet, the bakery, Avenue
J'adore's window — rotating by weekday), 4:30–5:30 Ima's, then supper / bedtime / the night at home; Friday the bakery
then cooking for Ima's table; Shabbos at Ima's (a walk past it 2–5). Out in town she's a ✋: talk, say hi to Chani, and
two tiny jobs on homes' ledger (`ctx.homes.jobsAdd`): 🎵 circle time (5) and 🛍️ her bags home — a delivery to her door
(6); each once a real day, inside homes' DAY_CAP. She moves between places only while Lulu isn't standing next to her.

**Avigail at home + the Avenue M Ballroom (features/family, roadmap 32 · stage C — `avigail.js`):** no random Avigail
any more (the owner: "a more willing way for the player to choose"): cameos' roadside walker is off its timer (the
function stays for tests), foot's random wedding roll is 0, and her toasts / banners are gone — the meter moves quietly,
Lulu's replies are her banter line, Avigail's own lines are speech bubbles (her coupe still drives around as a car). She
LIVES at a fixed door on East 34th St between Avenue L and K (the town house nearest local (98, 95); homes gives the door
up with a claim "avigail", real estate never lists it — `ctx.family.isFamily`). Her day (`avDay`): the nail salon in the
morning, home in the afternoon (Sunday morning too), Sunday shopping on Avenue J, the hall in the evening, asleep at
night, Shabbos at her parents'. ✋ at her door: home → cameos' randomized porch conversation ON HER PORCH (she steps out),
the meter +6 (+4 for rugelach) once a real day, and she rides shotgun the next time Lulu gets in her car (cameos'
`startRide`, 2× points) — at most once a run; not home → the note on her door. The hall: town data `uses.simchahall`
(Lakewood's `town_hall` model on Avenue M between the rail and Ocean Ave, block "4,Kings Hwy" north face, spot
`simchaHall`), a marquee by the door that follows `hallNow()`: Sun–Thu 6 pm – midnight "TONIGHT: AVIGAIL & AVIEL" — ✋ →
foot's wedding (`ctx.foot.wedding({ hall: true, paid })`, staged in a ballroom: plum walls, parquet, chandeliers, round
tables); the bouquet pays as before (40 caught / 15 missed) at most once a real day (`store("family").bouquet`), again →
the dancing only; afternoons a vort, mornings the caterer setting up, otherwise closed. `ctx.family.avigail()` →
{ where, hall, door, rode, pending }.

**Shloime + Toby (features/family, roadmap 32 — `couple.js`, `couple-data.js`):** a secret couple found in the world,
never a pop-up. Shloime Pollack (Lakewood, Courtroom 2B's single dad, Baby Gitty) and Lulu's cousin Toby (Brooklyn; her
family on East 8th St, Midwood) are quietly seeing each other — he went out with her older sister RAIZY at seventeen and
Toby's mother (Aunt Brochie) never got over it. Six BEATS in order (`BEATS`), one a real day (`store("family").couple`
{ n, day, cover, picks }), each out at a real place on its hours (never Shabbos / Yom Tov): the little table outside
Midwood's pizza shop · Lakewood's makolet ("strangers") · a walk by Lakewood's lake (Raizy walks up: pick a cover) · the
far end of Midwood's municipal lot (Fayge walks up: distract her) · Toby needs a ride from Lakewood's pizza shop (a soft
beacon round the corner from her house: E 8th St & Avenue L) · Ima on her porch with a Look. From a distance they're
terrible at hiding (bubbles); up close a ✋ plays the beat (dialog + a choice; every cover works, badly). Story only —
nothing pays; the last beat → 🤫 Secret Keeper (secret badge, stat `familySecretKept`). `ctx.family.secret` → { n, of, day }.

**House types (ci/housetypes — `homes/types.js`, `town/housefronts.js`):** every door's house has a TYPE, pure from its stable id + its
family (the cast) + the building model: `classic` · `bubbe` (plastic on the couch, a wall of photos, a china cabinet) · `starter` (small,
kitchenette open to the living room, boxes, a bedroom) · `bigfamily` (a wide kids' room with two bunks, toys, the table's extension) ·
`basement` (2.25 m ceiling, pipes, ONE high window; Fayge's is one) · `newbuild` (open plan, a marble island, bare walls) · `twofamily`
(in through a closed-in porch, a narrow hall with stairs, radiators). A type is DATA: rooms (+ `porch` / `hall` / `bedroom`) with their
own widths, depth `D`, ceiling, open partitions, the door's room, windows per room, palette / floors / kit recolours (`tint`, one cloned
material per name per visit), swaps of a kit piece for a code-built one of the same footprint (`swap`, e.g. the living-room bookcase →
the china cabinet), the lamp, an occasional sound, and `dress(api)` — its clutter as ONE merged Kit + a few solids fitted clear of the
doorways, windows, door strip and furniture. The core rooms keep their furniture frame (room middle + back wall), so `stage.js`
anchors (`BZ` from `V.D`), the pickups, the safe's peek / looks, the usables and the window entrance work in every type.
`ctx.homes.typeOf(id)` → { id, label }; `ctx.homes.debug.htype(id)` pins one (tests). Realestate's viewings take the type's walls /
floors + a realtor line. Outside, `housefronts.js` gives each house / door its own trim + door colours (tints on the model's own
materials) and a few merged primitives (shutters, window boxes, an awning, porch chairs, planters, trash cans) — its own seeded rng
(the build's shared R untouched), no colliders. The tints are free on every tier; the primitives go to their own `"fronts"`
clusters (no shadow), drawn on HIGH only and within 110 m (`town/index.js` › `cullClusters`) — the phone tiers keep the town's
triangle budget. Inside, the type's merged clutter is marked furniture for the camera (`fadeOk`, never `wallLike`: it spans the
house, and by size alone the engine would clip the lens to it), and a low-ceilinged type sets the room's camera ceiling
(`DEF.ceil`). Test `housetypes`.

**Households with a life (homes, roadmap 15 — `life.js`, `scenes.js`, `stage.js`, `visits.js`, `jobs.js`):** every door's family is
a pure function of its STABLE id (`town:lx:lz`, the door in the town's own frame — the same id as features/realestate; a landmark
replacing a neighbour never renames a family; old index-keyed saves migrate once per town) + two `TRAITS` (bakers, musical, neat,
hosts, night owls…) and sometimes a Zeidy. What they think of her (`opinion`: stranger · knows · likes · loves · wary · furious) comes
from the saved record (guest visits + favours − break-ins − reports); a family that likes her greets her BY NAME at the door and from
the porch. **The schedule:** `life.js › when()` = the game clock's hour (the phone's formula on `ctx.atmos.clock`; a 🎉 party shares
it) + `ctx.seasons.day()` (weekday, Shabbos, erev Shabbos, Motzei Shabbos, the holiday ids — the host's day in a party) →
`sceneFor(home)` picks one of `SCENES` by weight × traits, seeded by house + day + a two-hour slot (+ the party seed), so friends at
one door see one scene and a house changes as the evening goes on. **A scene** is data + one `stage(S)` (scenes.js header): who's
away (work, school, shul, the sukkah), where everyone sits / stands / lies (anchors from the furniture: the table's seats, the couch,
the stove, the bunk bed — `stage.js anchors()`, every standing spot pushed clear of colliders), ≤ 3 extra people (mah-jongg ladies,
the plumber, vort guests: the same rigs recoloured), ≤ 8 props merged into ONE `Kit` (decor's primitive builder: 1–3 draw calls),
zones (erev Shabbos' wet kitchen floor: squeaky footprints → "THE FLOOR!!"), ambient bubbles, what she hears from the doorstep (the
door menu's line), the knock odds / its own answer, `noPhone` (Shabbos / Yom Tov / the seder: nobody phones anything in), `hush`
(violin practice covers her footsteps), the cholent state (`notYet` on Friday). ~30 scenes: supper, homework wars, violin practice,
Bubbe's mah-jongg, the plumber, packing the minivan, the morning rush, a quiet weekday, Zeidy's nap, 3 a.m. cereal over the sink,
bedtime, erev Shabbos panic, the Shabbos table, the Shabbos nap, a kiddush, a quiet Shabbos afternoon, Motzei Shabbos pizza, a sheva
brachos, a vort, an upsherin + the year: a Chanukah party (tonight's candles in the menorah), packing mishloach manos, the Purim seudah
(costumes), everyone out in the sukkah / the rain dash inside, Pesach cleaning (a toothbrush), the seder (find the afikoman), Yom
Kippur. **Who catches her** (`stage.js CATCH`, per scene × kind): a kid makes her play / do their maths, Zeidy thinks she's the
cleaning lady, the mah-jongg ladies deal her in, the plumber takes her for his apprentice, the 3 a.m. cereal eater makes a pact, a
Shabbos / seder table sets a place (→ a guest visit: `toGuest`, counted as one). **Reasons to knock** (`visits.js`): porch wave-ins
(crowd.js `HOOKS.porch`), about one door in six with a job today (pure: door + real day; none on Shabbos / Yom Tov): 📬 misdelivered
mail / 🥘 a kugel dish / 🎁 mishloach manos on Purim (a beacon over the other family's door — openworld/marks.js), 🛍️ groceries,
👓 the glasses, 🍼 sixty seconds of babysitting (`jobs.js`); PAY per job (`JOBS`: 5–15) with a per-type cap a REAL day and `DAY_CAP`
40 coins a real day for all of them — past a cap, thanks only. The cholent's hearts: `CHOLENT_CAP` (3) a run across every house.
Phones: nothing loads at the door beyond what the house already loaded; a scene adds ≤ 3 rigs + 1–3 prop draw calls inside the house
and nothing in the street (porch wave-ins reuse the crowd's own figures + bubbles). Test `homelife`.

**🧭 Room to walk (homes — `layout.js`, roadmap 71 c; ci/insides, the owner 2026-12-20: "too many things can be too close
together in a house"):** ONE placement pass for everything that stands on a house's floor — the furniture, the type's own
solid pieces (`types.js` dress `api.solid` / `api.put`), what another feature puts in (the placement service below) — and
the ✋ spots. **The lane:** a band through every doorway at the doorways' height (`LANE` z 0.25–1.15, inside every doorway's
gap) + the strip from the front door down to it: nothing solid stands in it (the Shabbos table stands back far enough that
a guest on a front chair clears it, the kitchen table in front of it where the room is deep enough — else the little
two-seat table), and people who stand still (stage.js `clearSpot`) stand out of it. **The gap (`GAP`):** two big pieces are
one GROUP (the kitchen run, the table + the big family's extension) or ≥ 0.7 m apart (she fits through); a small piece (a
lamp, a plant) keeps 0.12 m; pieces in two rooms with a wall between don't count; nothing tall in front of a window;
nothing in a doorway's clear zone (interiors/clear.js) or through a wall. **The furniture is data** (`FURNISH[room type]`:
each piece's footprint, view, group and its wanted spots best first — `at(room, F)`, F = the room's frame + the pieces
already placed); a piece that doesn't fit slides along its wall (z first), then into the room, then tries its next spot,
then is left out (`layout.dropped`); a must-have piece (the couch, the counter run, the table, the bunk bed) that can't
fit stands where it was asked and says so (`layout.forced` — the test fails on it). house.js builds each piece where the
pass put it (`V.at[name]` / `V.at["room:name"]` — stage.js `anchors()`, the safes' peeks + looks, `surf` and the usables
all read the REAL places, facing included: a toy box on the front wall faces into the room). **✋ spots:** at the end of
the build `spread()` moves any fixed ✋ that is on no free floor (inside a piece) or under `GAP.hot` (0.7 m) from another to
the nearest free floor ≥ 0.7 m from all of them (≤ 2.6 m away; its reach grows by the move) — the grabs give way first,
the door + the windows last; a table's chairs are a ✋ every other chair. The two extra pickups (features/houseitems) go
on two different surfaces. Pure: the same door → the same pieces + ✋ in the same places (every visit, every screen; only
the house's own dice). Test `insides` (every type × 4 doors × both towns: the gaps measured on the room's real colliders,
the lane, nothing outside its room, ✋ ≥ 0.7 m + none in a piece, a 0.9 m-wide body walks from the door into every room,
every ✋ reachable, nobody standing in a wall / furniture, the same house twice; `INSIDES_PERFONLY=1` prints the living
room's draw calls + triangles for before / after numbers).

**🧩 The placement service (`ctx.homes.addInside(id, fn)` — for features/secrets, roadmap 71 e–f):** another feature puts its
things into houses ONLY through this. `fn(H)` runs in every regular house's build (not a family's / a special household's)
after the furniture + the type's dressing, before the residents. `H`: { key, type, mode, rooms, D, wall, home: { name,
cast, names, traits, who }, rng(tag) (seeded by door + feature + tag), spot({ w, d, room ("any" | a type | [types]),
against ("wall" | "floor" | "any"), clear (m of walkable floor kept in front), tag }) → { x, z, ry, room, w, d } | null —
RESERVED through the same pass (the lane, the gaps, the windows), add(obj, at, { solid, view }) (owned + disposed with
the room; solid = a collider), look({ id, at, label, r, action(H), enabled(H) }) (a ✋ — ids `sx_…`, spread with the
rest; `side` m puts it beside `at`, `label` may be a function), bubble(text, who), noise(r), seen() }. After the residents are
placed, anyone standing is pushed clear of every collider (the caller's too). `ctx.homes.doorRow(fn)`: one labelled row in a
front door's ✋ menu before "✊ Knock" — fn(home, { knock, answer(kind), wait(sec), done, end }) → { label, fn } | null. `ctx.homes.who(id)` = the household profile without going in (homes/who.js:
stage, trade, money, hobby, state, ages, teen). Budget for a caller: ≤ 1 draw call (one merged Kit) + ≤ 2 looks a house.

**👪 What's in a house follows who lives there (homes — `who.js`, `dress.js`, roadmap 71 a):** `whoOf(home, type)` is pure per
door id + the family + its traits: **stage** (newlyweds · young · family · big · bubbe · three generations), **trade** (21, each
leaning on a trait ×4: handy → plumber / electrician / contractor, bakers → baker…; Bubbe on her own → retired), **money**
(tight / comfortable / well-off — a new-build leans well-off, a basement tight), **hobby** (12: snow globes, clocks, a model
railway, teapots, puzzles, knitting, a fish tank, a budgie, plants, chess, old radios, photos), the house's **state** (settled ·
just moved in · mid-renovation · spotless · lived-in), the kids' **ages** (a teenager from 13). `dress.js` dresses by it as DATA
(`TRADE_DRESS` / `HOBBY_DRESS` / `STATE_DRESS` / `MONEY_DRESS` / `STAGE_DRESS` / `TEEN_DRESS`): small things on the furniture
(`onTop`), on the back wall where it's free (`wall` — windows, pictures, the bookcase kept clear: house.js `wallUsed`), on the
floor out of the lane (`floor`), a chandelier, string lights, a KNOCK FIRST sign — all into the type's ONE merged Kit
(types.js `dress(T, base, extra)`: no extra draw call) — and ≤ 2 SOLID pieces (`PIECES`: piano, keyboard, fish tank, model
railway, birdcage, a programmer's desk, a mannequin, a stepladder, boxes, toolbox, flowers, a tyre, FOR SALE signs, stock,
a globe, plants, a guitar, a recliner) through the placement pass (no room → left out). The grown-up with the trade dresses
for it (`TRADES[t].look`) and, on an ordinary / quiet weekday (never Shabbos / Yom Tov), holds its thing (stage.js `HELD`:
wrench, whisk, clipboard, laptop…); their lines lean on it half the time (`TRADE_BUSY[t].spotted / .talk`; a teenager's
`TEEN_LINES`). Nothing holy is a prop. Pure — the same house on every visit and every screen.

**🔁 Things with several uses (usables `uses` + homes/`uses.js`, roadmap 71 b):** a usable can carry `uses: [{ id, label, gesture
(core/people.js GESTURES), pose, sound, line(s), state, noise, when(u), act(rt, u) }]` — the ✋ says the use it's on, a press does
it (her gesture, the thing's motion to `state`, its sound, a line the first time, the room's `onUse` when the state changed)
and moves on to the next one `when` offers: the fridge open · a juice box · the magnets · close; the TV on · change the
channel · LOUD · off; the oven, the drawers, the bookcase, the toy box, the plants, the coat rack, the tap; and the pieces
who-lives-here brought (`PIECE_USE`: the piano's scales, feeding the fish, the budgie's bell, the train set, the programmer's
computer — "unmute the call" is LOUD —, the toolbox, the globe, the guitar; the recliner sits). Strangers' houses only (Ima's
house keeps its one-use things). Friends see the states (usables' party mask). Nothing pays. Test `usables` (the fridge's uses
in turn).

**🔐 Safes that differ (homes — `safes-kinds.js`, roadmap 71 d):** the code hunt is unchanged (every kind's lock takes the family's
CODE, so the inside + door + neighbour clues all still count); what differs is the KIND (`kindOf(home, who)`: pure, leaned by
who lives there — Bubbe's cookie tin, an office's filing cabinet, a learner's hollow book, a well-off floor safe — and only
where its place exists), its look and its own played step: **keypad** (the little grey wall safe, as before) · **dial** (a heavy
black safe with a gold wheel behind the big books — TURN it ◀ ▶ and SET each number) · **floor** (roll back the living-room
rug off a hatch, then its keypad) · **tin** (on top of the fridge / in Bubbe's freezer — ROLL the padlock's wheels ▲ ▼) ·
**cabinet** (a filing cabinet placed through the layout — each ✋ slides the next drawer out, LOUD; the cash box in one of them
has wheels) · **book** (TAP the spines and listen — the hollow one goes "tonk"; a wrong pull brings a shelf down, LOUD — then
its little dial). A wrong try on any lock = tryCode's click-per-right-digit + CLUNK (noise), as the keypad. The cash, the caps
(120–320, ≤ 4 / ≤ 1,000 a real day, again after 3 days), `exitPay`, SAFE-CRACKING in court and the shared one-cracker / open
note are safes.js's, untouched — `opened()` is still the one way out. Golden rule 14: as a GUEST she may try a safe too — a
grown-up within 7 m says so loudly and the visit is a break-in from there (`openDial` › caughtGuest). Two keepsakes fit who lives there (`KEEP_BY`: the baker's
babka recipe, the plumber's forty spare keys, the tin's SEWING BUTTONS). `SF.force.kind` pins a kind (the five older safes
tests pin the keypad); test `safes4` (every kind: its step, its lock, a wrong try, the code, paid once out of the door). **🍳 The loud
way** (golden rule 14; `safes-data.js` › `BASH`, `safes.js` › `bash`): holding the frying pan (house.js `V.held`), the safe's ✋
says "or BASH it" and its card offers **🍳 Bash it open — LOUD** — three BONGs the whole house hears (`house.js` › `bang`: everyone
awake who isn't on her side looks up and faces it, sleepers wake, the nearest grown-up walks over to see — `r.check`, then the
usual spotting), a STRIKE at their door today (`r.sus.n += BASH.strike` — the door chat's SUS: they clam up / change the code
sooner), and it gives crooked — through `opened()`, so the SAME cash, the SAME day caps and the code changes after. Seen before
it gives → it stops, nothing opens (the strike stays). A guest can't: the first BONG and a grown-up at home catches her
(`guestCaught`). **The hook** for other features (ci/robbery): every bash emits `homes:forced` { key, what: "safe", kind,
how: "pan", loud (BONGs), heard (resident kinds), came (who walked over), ok, cash, spotted, guest } — listen with `on()`,
don't write a second loud safe. Test `safes5`.

**Lulu's house + decorating (decor):** 🛋️ roadmap step 9, "somewhere for coins to go". `features/decor/`: `data.js` (the
catalogue: `SLOTS` — 11 spots × 5–6 choices, cheapest first, the first one = what the house has today, free; `SETS`; the lines),
`props.js` (every decoration built from primitives: a `Kit` merges boxes / balls / cylinders into ONE vertex-coloured mesh per material
— four shared materials: solid, shiny, glow (bulbs, neon), glass — so a placed thing is 1–3 draw calls and swapping never compiles a
shader; pictures / the welcome mat get a cached canvas texture; `BUILD.outside[slot][opt]` in the house's own metres, `BUILD.inside`
in Lulu's-room metres), `picker.js` (the card), `house.js` (the interior), `index.js` (save, buying, the outside, the ✋ spots).
**Outside:** `features/world`'s home street is untouched — decor adds ONE group (`DecorOutside`, the house's transform) to
`home.group` (so it hides with the street ~900 m away) and gives the house's `HomeDoor` material its own copy for the paint (the
mailbox flag shares it). ✋ spots (`ctx.foot.addSpot`, only within 32 m of the house, on foot, solo): 🏠 GO INSIDE at the front door
(house-local 0.6, 5.0 — not reachable from where a run starts at the bottom of the steps, so ✋ GET IN at the car stays the first
thing she sees), 🪑 the porch, 📬 the mailbox, 🌷 the front yard. Picking outside is a `ctx.foot.script` (she waits, facing it) with
its own camera that glides to a framing of the spot. **Inside:** `defineInterior({ id: "luluHome", model: "homesKit" })` — the kit's
furniture (homes' `homes_kit.glb`) + JS walls: kitchen (Ima at the stove, the kugel on the table), living room (the front door, the
family couch, TV), Lulu's room (bed, nightstand, a shelf unit, a sign for Dina, one warm point light — off on LOW — that the disco
ball / neon / lava lamp tint). The door spot warms it (`warm()` within 9 m, not in a run's first 1.6 s) → a soft cut in and out
(interiors engine › Flow); out the door she stands on the porch steps facing her car (the free camera then sits on the lawn, never
inside the house). Every slot is a hotspot (`slot:<id>`; the front door's asks: head outside / paint the door / stay); the picker
runs as a Room `runMode` with `rt.focusAt` leaning the camera on the spot (aimed under it: it sits above the card). **The picker**
(`openPicker(slot, api)` / `pickerTick(P)` from the host's frame): a bottom card (`body.decor-picking` makes the screen see-through
above it; fits phone portrait / landscape and TV — test), one tile per choice with its tag (✓ In place · Yours · 120 💰); moving over
a tile PREVIEWS it in place (`api.preview`, cached per slot while the card is up, trimmed to what's placed after); a press on something
she owns places it (free); on something new the first press asks "Buy · 120 💰?" and the second buys. If the pause menu takes the
screen the card closes itself. **Coins:** a SINK only — `wallet.spend` (never below 0); owned for good (`store("decor")`:
`owned {slot: [ids]}`, `placed {slot: id}`, `spent`, `bought`, `sets`, `visits`); no refunds, no resale; a SET (every piece placed at
once) is a banner + `decorSets`, never coins. Prices 20–700 (cars are 150–2500). Lines: Ima reacts to buys (a disco ball, the
flamingo flock, Bubbe's portrait…); the 🎤 mystery-singer poster is the only Dovid Dov wink (Ima nearly says it). Test:
`scripts/tests3d/decor.js` (the soft cut in, preview / ask / buy, swap free, can't go below 0, nothing pays out, the mailbox from
outside, a set, a party refuses, the picker fits phone / TV, reload → still there on the title).

**Friends = the same game (ci/friends, 2026-11-27).** 🌍 Free Roam with friends now rides on each player's OWN
▶ PLAY run (`G.mode === "cruise"`): no party run, no reset, no lobby. `party/index.js` `lightRoam()` (🌍 + her own run)
and the service's `ctx.party.inWorld` (a party run OR 🌍 on her own run) / `ctx.party.ownRun`. Hosting from a run keeps
the run (`hostParty({act: "roam"})` / `hostRoam()` skip `bankSoloRun` + the lobby); joining is a TELEPORT: openworld's
roam `lightJoin(A)` takes her to the friend with Go-there's soft cut (`warpTo`: on foot beside them / at their door, or
in her own car just behind them) — the joined friend sees nothing change; from the title her run starts at home first
(`ctx.onegame.home({via: "group"})`, `P.lightPending`), then the teleport. Leaving is one tap and she stays where she
is (`ctx.group.leave()`). Lives and the normal rules stay on (the damage hook only blanks hearts in a party RUN — a
lobby game); a friend's bump is harmless (`bonks`). Missiles + pepper are hers again (her own traffic). What is
shared on her own run: friends' cars + walkers (publish `m=3`), presence + extras, one sky (atmos uses the party
clock when `inWorld`), the towns' loop traffic + org cruisers (shared clock — claims work on them too: `claimWorld()`),
the airport's planes, rooms, missions, crimes for two, the bank job, the law crew. Each screen's OWN: the highway
traffic and roadside set pieces (like EVERYONE's ghosts) — her traffic follows a friend's car as a lead
(`traffic.leads`, so it never drives through her from behind). 🚗 Flag & grab's ONE car on her own run: `lightFlag`
stops a car of hers and broadcasts `"lcl"` [key, kind, paint, x, z, h] → friends within 400 m add the same car
parked there under the same key (`data.lightClaim`, jackable for 90 s). Test: `friendsworld`.
**Stage 2 — games end back in your run (ci/friends-stage2, 2026-12-16).** The old lobby games (🏁 race, 🏡 road trip,
🪙 gelt dash, 🚓 cop tag) are openworld GAMES now (`openworld/games.js` › `race` · `trip` · `dash` · `tag`, next to pin /
cnr / kugel / photo): asked for from 📱 👯 › Games (or `ctx.group.vote.propose(k)`, kept as a shim — `friends/vote.js`
no longer votes), an invitation friends opt into, lined up behind the starter's spot (`g.at`), played on each player's own
run (hearts, coins, car, errand, town untouched), and when it's over everyone carries on from there; a player the line-up
moved gets 📱 results › ↩️ Back where I was (`CL.before`, once; `ctx.openworld.back()`). Race / road trip: a finish
`ahead(m)` up the highway (crossed = her road metre past it) or the far side of town (`pins`); gelt: `scatter(8)` on the
lanes ahead / town streets 40–300 m around, the 4 nearest beamed (the beacon pool is 6); tag = kugel's bump-pass with a
2-minute clock, least time as the cop wins; a road trip in together (≤ 25 s apart) is everyone's win and pays nothing
(`coop`). Mixed versions: a copy that knows them publishes `x.g2 = 1` in its roam extras; with any friend without it the
four are not offered ("ask them to reload") — an older copy would see a game with no rules. The old vote's events (gvp /
gvy / gvx) are no longer answered. The party-run versions (`party/index.js` ACTS race / trip / dash / tag, the lobby) are
only reachable by `ctx.party.hostParty()` (tests) now. **A group from the title starts at home**: world/depart.js lets the
home start through for `homeVia: "group"` (onegame's `home({ via: "group" })`) — it used to be a plain drive at the
highway's start. Tests: `friendsgames`, `friendsform`.
**Open world (openworld):** 🌍 **Free Roam** is a party lobby activity registered through `ctx.party.addActivity("roam", …)`:
everyone drives the seeded highway and can take the town exits (planned from s = 0 for every friend, all of them up to
`startS + 1800` at run start so a late joiner's first chunks already have their ramps; `planFirst` makes the party
plan the billboards AFTER that). In a party town the town's own drivers stay home and `towntraffic.js` runs **right-turn
block loops** — a car's pose is a pure function of (party seed, block, party clock); loops never share a lane or cross
in a box, so no AI. Friends: on the highway the party's road-frame netcode; in a town the pose is published in a
**flat frame** (`s = z + 20000`, `d = −x`, heading 0; `remote.js` interpolates it 2-D, `frame(p)` → `{free: true}`) so a
corner never snaps; a frame / zone change bumps the respawn counter (friends poof instead of sliding); friends in
another zone are hidden (`show(p)`), the 👯 app says where they are and **🚀 warps** you there. My extras ride in `d.x`
(`{z: zone, ex: exit s}`), town coin pickups reuse the party's `"k"` broadcast (`"c-1:i"`, chunk −1 = the town).
**Games** (`games.js`): the host owns `A.g` (a plain object in the activity state: the whole truth in every host
snapshot); screens claim only what they saw (reliable events `owg` start · `owf` finish · `owb` bust · `owd` delivered
· `owk` kugel pass · `owp` snap) and the host validates against `g` (game number, holder, head start…). Solo, the
same rules run on a local `g` ("the host" is you) on a game-time clock. Start = everyone **warps** behind the
starter (`g.at`), 3-2-1 on the party clock (the car is held by a `controls` hook), one objective chip (`#owChip`,
top-centre, with an arrow) + a score list (`#owBoard`, `.hud-secondary`), pooled beacons + roof props
(`marks.js`: 🚓 light bar, 🥘 kugel, 💰 stash); the scoreboard + 🔁 Rematch open in the phone. **Nearby** (📍 app,
solo + party): people / landmarks / coins / exits in a town, the next exit + places + a ringing job on the highway
→ a pin (beacon + chip) that clears on arrival. Test: `scripts/tests3d/openworld.js` (logs `PERF party town`).
**The town as a hangout (ci/hangout):** 🎉 → **🌍 Hang out with friends** hosts straight into Free Roam (`hostRoam`: the activity
starts the moment we're the connected host; `noGrid` — no lobby wall, no 3-2-1); the lobby (races, road trip…) is the second
button. The invite link carries the sender (`&with=<uid>`): a joiner's `lateJoin` lands beside THAT friend (else the host) — in
their town via the warp, and on foot if they're walking (`joinOnFoot`). 📱 👯 has 📤 Invite friends + 🚪 Leave the party (one
tap; friends keep playing). **Invitations:** with friends, every game (phone, rematch or a spot) opens as `g = { ph: "in", k, n,
at, by, spot, ps: [starter], until, req }` in the host state; `owi` opts in (host adds the uid), `owgo` = the starter's "start
now", `owx` = called off; the host launches it (`launch(g)` → `G.setup` with only the opted-in `ps`) at `until`, when everyone's
in or the starter leaves; too few → `ph: "off"` + `why`. Coming within `JOIN_R` (24 m) of the spot opts you in; the chip is
tappable (`HUD.chip(…, tap)`); an on-foot player who opted in is put back in her car at GO (`backInCar`). Players who didn't opt
in are never warped / held (`controls` + the warp only look at `g.ps`). **Game spots** (`spots.js`): a 🕹️ arcade cabinet by the
pizza shop and a 📋 notice board by the hall / shul (first of `PLACES[].keys` the town has — data), plain three.js boxes + one
canvas texture each, built on `town:enter`, disposed on leave; on foot a `ctx.foot.addSpot` (✋ GAMES), in the car a stop
beside one → ✕ prompt; the card lists who's around + the games; solo it starts the solo games. **Emotes** (`party/emotes.js`,
`ctx.emotes`): the wheel = party/ui.js's (hold D-pad ↑ / F / M, aim with the right stick, let go; a quick tap = 👋; 1–8; the 😀
touch button) — on foot (solo + party: ↑ has no other job on foot) and in a party car (↑ is blanked there); my pose is posed on
top of foot's in a `hud` hook (`person.update(0, pose)`), moving off cancels it. Test: `scripts/tests3d/partyhang.js`.

**Roadside places (places/roadside.js, ci/roadside; the owner 2026-11-27: "more hospitals and different prisons/jails/courts
to the highway so people don't end up back in the city")**: three short pull-offs, once a lap at fixed lap metres where they
halve the gaps between the towns, code-built (one model each, shared materials), each with a sign 190 m before and a hello if
she stops in the bay (world/places `addPlace`, kind `roadside`): 🚔 **Trooper Post 7** 6800 (`hw:trooper`: the barracks —
Sgt. Feldman, Lenny in the two-bunk cell — its first-aid room with Trooper Ruthie, its impound yard; and `hw:court`: the
**Highway Traffic Court** in a double-wide next door, Judge Kessler with a tee time), 🚑 **Hatzalah Highway Station** 10700
(`hw:hatzalah`: the garage, the ambulance, Yossi), ⚖️ **the Weigh Station** 15700 (`hw:weigh`: a scale house with a one-bunk
lock-up, Officer Dot, Judge Pfeffer on a video screen from Boca, an impound corner; and `hw:clinic`: **Doc-in-a-Box** next
door). The judges' openers: `ctx.civic.judgeLine` (law/court.js). Worst distance from anywhere on the lap: a jail / court
2.6 km (inside JFK's zone), a hospital / clinic 1.95 km (the towns alone: 4.2 km). `ctx.civic.spot(door)` on the highway is
the roadside door (`hwSpot`: `sp.hw`, `sp.addr`, `sp.kerbAt(ahead)` its stalls, `sp.car` the impound bay); walking in → their
own rooms (`places/roadrooms.js`, code-built on the interiors engine, lines only); the scenes are law's / the ER's unchanged
(same fines, bail, bills). With friends on the highway the same rule (each on her own run — ci/friends stage 1). On the 📱 🗺️ map (lapmap `kind:
roadside`). Test `roadside`.

**Places (places): jail, court and the ER are real places in town** (roadmap 4). **The buildings are town DATA**: each
town's `uses.civic` (`places_precinct` + — its `with` entries are landmarks too, build.js `layoutFace` — `places_court` and
`places_impound`, sharing ONE block face: the towns are tight) and `uses.hospital` (`places_hospital`, an ambulance in its
bay) — Lakewood: Minivan Way behind the Simcha Palace + St. Shloimy's on Route 9; Midwood: Avenue K (green precinct lamps)
+ Midwood General on Avenue L. Models: `assets_places.py` (low-poly, merged by kit.js: ~0 extra draw calls; ~3k triangles
a town, replacing ~6 houses' worth), signs in the town atlas (`SIGNS.precinct / court / hospital / impound` in the
lines files), tints per town (ALWAYS give Walls / Trim / Roof explicitly — materials are shared by name across models).
`T.spots.precinct / court / hospital / impound` are the doors (the spot stands in front of a model's `Anchor_door`);
📍 Nearby lists them (`openworld` `SPOT_NAMES`). **Walking in freely** (`places/index.js`): on foot in a town, ✋ at a door
(warmed from 24 m: a soft cut) → the interiors engine — the precinct is interiors' `police` (Officer Pomerantz, the cell,
the MOST WANTED board, the fines window — its existing rules), the hospital interiors' `hospital` (the waiting room), the
courthouse `places/lobby.js` (`courthouse`: the metal detector + bailiff, the clerk, the docket, the bench, the locked
Courtroom 2B, the fountain; lines only, nothing pays); titles per town (`data.js` NAMES); heist/bank.js `TOWN_INTERIORS`
keeps them in town; she walks back out of the same door. Not in a chase / a party / while ✋ is a tackle. Walking past:
one Lulu line per building per visit. **Being taken there** (`places/out.js`, `ctx.civic`): `claim(kind)` at the arrest
(law/arrest.js enter, `law.arrest({skipCinematic})`) or the admission (cameos/er.js `admit`) decides WHERE: in a town that
town (`here`); on the highway in a SOLO Cruise **the nearest place of that kind ALONG THE LAP, either way round, towns and
roadside places alike** (ci/roadside, `places/roadside.js` › `nearest(kind)` = `ctx.civic.nearest`; the same answer on every
lap — a town: its copy nearest her, `exitOf(id, s − LAP/2)`; a roadside place: `{kind, id, hw, s}` at its copy on THIS lap);
otherwise null = the old flow (the stand-in precinct set, back on the highway; Story / Shabbos / the tests that
don't enable town). In town the arrest plays on the street (no `leave("quiet")`), the cruiser pulls away, then
**`placesArrive`** (⏭, a soft cut): a cruiser rolls up to the kerb in front of THAT precinct and she's walked up its steps
in cuffs → a soft cut into booking (`lawJail {placed}` — no stand-in precinct steps). The cell, the courtroom and the ER
bedside are the same sets as before (the INSIDES of the buildings), all skippable. While she's in one (on the highway
case) `ctx.civic.tick()` builds the target town in ~3 ms slices (`ctx.town.prebuild(id, exitS)` — a small addition to
town/index.js); `ready()` says when walking out is possible. **Walking out** — law/service.js `walkOutOf(door, …)` (same
bookkeeping as `resumeDriving`) → `ctx.civic.walkOut({ door, car, reason, impound, soft })`: into the town if needed
(`ctx.town.enter({ town, exitS })`, already built), on foot on the sidewalk 1 m from the door (precinct: bail / time
served / a jailbreak in the jumpsuit; courthouse: dismissed / fined; hospital: discharged), facing the street, in control
at once; HER CAR: at the kerb out front (`ctx.town.curbSpot` near the door, a drivable stub — ✋ GET IN) when it's hers
and in one piece (law's `carBack()` / the ER's `noCar`), else she walks and — the law's cases — her own car stands
behind the IMPOUND LOT's fence beside the precinct (`impoundedCar()`; ✋ at the gate: "🚗 YOUR CAR (IMPOUNDED)") — it
comes back as before (the next run / the next knock-out); nothing about impound / fine / bail / warrants / the bill
changed. Every way out is a SOFT cut (`goExit` / `ctx.dissolve`), never a black dip; if the town isn't built yet she
waits in the set with a "processing your release…" caption (after 12 s the build is finished on the spot — a slow phone
never gives up on a town; ≤ 40 s, then the old way, logged + `places:fallback` {why}). **A RELOAD in the cell**
(ci/arrestfix, the owner 2026-11-29: "after my case was dismissed it put me in the highway"): the lockup saves the place
(`saveLockup` › `place: ctx.civic.record()` = `{kind, id, hw}`), the resumed cell restores it (`ctx.civic.restore(rec)`:
the town's first-lap copy / the roadside post, built in slices like a highway arrest), and with no run to go back to the
release starts a run whose FIRST moment is the walk-out (law/service.js `walkOutFresh` — a `runStart` hook's
`G.introStart`), never a fresh run at the highway's metre 12 (which also read as the road's start: the road begins at s 0).
The walk-out's town entry is `quiet` (no "WELCOME TO …" card). Events `places:enter` {kind, town},
`places:arrive`, `places:out` {kind, door, town, car, here}; stats `placesVisits`, `placesWalkOuts`, `placesBeeps`. Ads
(golden rule 4b): the jail ad's quiet moment in the cell is untouched (the cell is the same state). Test:
`scripts/tests3d/places.js` (`PLACES_PART=3` runs only the arrests / court / ER part).

**Real estate (realestate): own, buy and sell homes** (roadmap 16, `ci/realestate`; the owner: "realtors, mortgages yada
yada… a maximum of 10 buildings owned per player"). `features/realestate/`: `data.js` (EVERY number + the words: base price per
house model — a Midwood rowhouse 7,000 "cozy", a Lakewood townhouse 9,000, a duplex half 11,000, a Midwood house 16,000 —
× the street (`STREETS`: Ocean Pkwy 1.6 … Route 9 0.85), × next to the B/Q (0.8) / the precinct (0.9), × a per-house
neighbour quirk; the market; `CAP` = 10; the mortgage / rent / sale rules for the later stages), `registry.js` (**who owns
what — ONE swappable interface**: `claim(id, info)`, `release(id, why)`, `ownerOf(id)`, `listFor(town)`, `onChange(fn)`,
`addSource(src)` — her own homes live in `store("realestate").owned`; a 🎉 party's friends (stage 4) or, one day, a server
(golden rule 3: the owner decides) plug in as a SOURCE), `market.js` (every front door of the town she's in as a home:
`catalogue()` from `ctx.town.homes` + the same door offsets as homes' `DOORS`; ids are POSITION-based —
`"<town>:<local x>:<local z>"` of the door, rounded — never the index in `ctx.town.homes`, which shifts when a landmark
replaces houses; a house moved ≤ 3 m by a lot change is found again (`migrate`), a house that's gone is bought back at what
she paid (`compensate`, a text from the realtor); `today()` = the device's local day number (+ `CLOCK.offset` for tests);
`valueOf(rec, day)` = price × (1 ± 3.5 % on a 23-day wave): top to bottom ≤ ~7.5 %, under the 10 % sale fee, so
buy-then-sell always loses; `isListed(rec, day)` — ~7 a town, a listing stays 4 days, staggered, never hers / anyone's /
the family's (`ctx.home.isFamily(x, z)` or a spot `home` within 14 m) / a shtiebel), `signs.js` (a FOR SALE board on a
two-post frame on the lawn of every listed home + her pink mailbox with a "LULU ♥" plate: 4 InstancedMeshes for the whole
town, ≤ 4 draw calls, no shadows, rebuilt only when the listings / owners / the day change), `office.js` (the realtor's
office — interiors engine `realty`, built from homes' furniture kit: the realtor at her desk, today's LISTINGS board on the
wall → a listing → her pitch → 📍 show me (an openworld pin) / 💰 buy it now; a waiting area, a coffee machine that only
gurgles), `house.js` (interiors engine `realestateHouse`: a VIEWING — the sellers' things half packed, the realtor follows
her room to room with a line per room, ✋ at her = make an offer — or HER OWN HOUSE — empty, a beanbag, a mattress, boxes to
unpack, one pickle in the fridge), `rooms.js` (the dollhouse rooms both are built from). **The buildings are town DATA**:
`uses.realty` (Lakewood: Main St across from the bank, a `town_shop` between two shops; Midwood: the Avenue M store row) —
`T.spots.realty` is the door; heist/bank.js `TOWN_INTERIORS` keeps `realty` / `realestateHouse` in town; 📍 Nearby lists
it. **On foot in a town** (`ctx.foot.addSpot`, solo): 🏘️ ENTER <firm> at the office door (warmed from 24 m: a soft cut);
🪧 FOR SALE · price — VIEW at a sign → a `ctx.foot.script` on the lawn with its own framing camera: the realtor hurries up
the sidewalk (homes-style `spawnPerson`), her pitch (`PITCH[kind]`, the street's spin, the neighbours, `PATTER`) → 🏠 look
inside (`ctx.foot.handoff("realestateHouse", …)`; out = back on that front path) / 💰 buy / 🏦 a mortgage / not today;
🔑 YOUR HOUSE — GO IN at her own door (r 3.2 — beats homes' knock menu at the same door; no knocking, no burglary);
📬 YOUR MAILBOX (`first` within 1.3 m). **Buying** (`buy(rec, opts)`): solo only; not if it's hers / not listed today / she
has 10; too dear = the realtor says so and nothing changes; otherwise TWO presses — 💰 buy → ✍️ Sign — n 💰 — then
`wallet.spend` (never below 0), `registry.claim`, ONE must-see banner (🔑 YOUR HOUSE!, prio 3), the realtor's SOLD line; the
rest is dialogue. **📞 Phone › 🏘️ The realtor** (a `ctx.community.addContact` — the phone stays 9 apps): 🔑 YOUR PLACES
(n / 10) + today's listings in this town, tap = 📍 a pin. **For city hall** (`ci/cityhall`): `ctx.realestate.addBill(id,
{ what, amount })` / `bills(id)` / `payBill(id, i)` (a per-home list anyone can add to; real estate never charges it) + the
`realestate:owner` event {id, from, to, price, why} whenever a home changes hands. **For features/homes**:
`ctx.realestate.claims(id)` → "mine" | "listed" | null, `keyOf(x, z)` (the position id of any door). Save: `store("realestate")`
— 3D-only, the classic 2D game never sees it. Test: `scripts/tests3d/realestate.js`.
**🏠 Go there** (`goto.js`, the owner 2026-11-26): 📞 the realtor's contact › Your places has a "🏠 Go there" per home — a
soft cut and she stands at its front door on foot (facing it: the camera stays on the sidewalk), her car at the nearest
kerb, from anywhere (the highway, the other town, a room — out by its own door first). Engine ways only: `ctx.town.warp`
into the NEAREST copy of the town (every lap has one; in that town: the very copy she's in), the door looked up there by
its fixed address, `ctx.town.curbSpot`, `ctx.foot.start("home")`. Free; refused with one plain line (`goBlock(id)`) while
wanted / chased, on a job / heist, in a game with friends, on a test drive, arrested / in court / jail / the ER, on the
road trip / the Friday rush, in Dina's mode, mid-scene in a room, in a borrowed or wrecked / impounded car, for the
Council's or a tenant's home; a 20 s cooldown. With friends she goes alone (the friend finder points to her). The house
list is cached per COPY of a town (lap 2's doors aren't lap 1's), and "🏠 Start my days here" stores the door of lap 1's
copy (`startAtFor`) — a house picked on lap 2+ starts the day at the right door. Test `realestatego` (+ realestatefriends).

**Moving out of Ima's + her home is where friends visit** (roadmap 23 d, the owner 2026-11-26). **d1** (data only, no coin
source): the `STARTER.perTown` (3) cheapest homes nobody owns in each town are ALWAYS listed (`market.js › starters()` — no
discount: a home's value never depends on it, so nothing to flip); her FIRST home's mortgage (`mortgage.js › offers()`: nothing
owned, nothing bought yet) asks 10 / 20 / 35 % down over 30 or 45 played days; one goal line at the top of 📞 the realtor's
contact (`moveOutStep()`: office → look inside a starter home → buy → "Start my days here"; gone once her days start at a home
of her own). A played day earns ~500–650; starter homes are ~5,200 (Midwood) / ~7,000 (Lakewood). **d2**: a friend in her home
sees HER decorations — `party.js` publishes them as `d.x.rd` (one base-36 char per decor slot, parallel to `d.x.re`; a separate
key so older clients ignore it) → `friendDecor(id)` → `house.js` (inside) + `yard.js` (outside); 👯 "Come to my place"
(`visit.js`, a `ctx.group.invitable`): the home's id rides as `d.x.rv` for 30 s, friends who say yes get 🏠 Go there to it
(`goBlock(id, { friend: true })`). The five things Ima's house had that her homes didn't: the couch (inside — the kit couch in
her colours) and the front door's paint, the porch, the mailbox, the front yard (`yard.js`: features/decor's own models moved
onto HER house by an anchor — the door / the stoop or deck found by one short ray / where her mailbox stands / the lawn —
mirrored to her lot's open side; the pink LULU mailbox stands aside for a decor one); decorated from inside (✋ "🏡 Decorate the
outside" → decor's picker, previews on the street). Anything she owns is free to place (ci/moveout's boxes are owned items;
its `seed` puts her room pieces up in her first home). Tests `realestateyard`, `realestatefriends`, `realestatehome`.

**Player-owned shops (playershops)** (roadmap 44, `ci/playershops`; the plan the owner read: `3d/docs/playershops-plan.md`). STAGE 1 is client only — nobody buys yet, because only REAL players will (stage 2: the relay's `/shops/*`, held for the owner's OK), so her shop says OPENING SOON. **Where:** the town engine lists its PLAIN storefronts as `ctx.town.stores` (`town_shop`, `town_mw_store` — never a landmark's own building; local coords like `T.homes`, so a shop id `shop:<town>:<lx>:<lz>` is lap-free); a few per town stand FOR LEASE (`FOR_LEASE`, picked by the week, a poster in the window). `ctx.playershops.claim(frontId)` is the hook `ci/storefronts` asks before giving a front any other state. **Getting one:** ✋ at a FOR LEASE door → Mr. Gelbfish: lease (a deposit + a payment each PLAYED day, taken the moment she has the coins; three missed → the locks: stock home in boxes, the deposit back) or buy the building (cash, or the bank's plans — `realestate/mortgage.js` › `addKind` / `takeFor`: the same payments, letters and friendly foreclosure as a home). She picks a kind from the town's `LICENCES` (a few per kind; friends' shops count). Caps (shops2, the owner 2026-11-29 "less limits"): Midwood 3, Lakewood 5, never more than 8; 4–6 licences per kind per town, and a kind that's full offers 📋 the waiting list — Mr. Gelbfish's line in 📱 💬 Messages when one frees (`waitTick`, stored quietly through `ctx.phone.inbox.post`; never a pop-up). Mayor Marxdani's edict (`cityhall/data.js` › `EDICTS` id `shops`) is the PEOPLE'S PRICE CEILING: nothing in a Midwood shop over 1½ × cost (`CEILING`, `ceilingOn`, `band(g, stars, town)`; client-side — the relay keeps the town-wide 1.2–1.8 band) until Courtroom 2B strikes it. City Hall wants a permit (`PERMITS.shop`, its usual errand) and taxes a building she owns with her homes (`cityhall/tax.js` reads `ctx.playershops.taxed()`; a lease isn't taxed). **Selling, the new mechanic:** 📦 Feldman's Wholesale Depot stands in every rest area's truck lot beside the 🅿️ booth (`depot.js`, the parking course's frame): boxes of goods, or ingredients for the baked kinds, into HER CAR — as many as it holds (`CARRY`: Ima's minivan 12, most cars 6, a Mazelati 2), two presses a box. At her door the ✋ carries three boxes in from the car parked nearby. Inside (`room.js`, realestate's dollhouse rooms): six shelf units × 6 spots (shops2: four along the walls + an island; ≤ 6 units a spot) — ✋ a unit → a spot → a box from the back room → a price inside the band (`BAND`: 1.2–1.8 × cost; a baked good's top rises with its ⭐); the oven (baking kinds): one ingredients box → 4, the stars from a three-beat timing game. Food goes stale after `GOODS[g].stale` real days. Goods ARE houseitems items where one exists (kugel, pan, seltzer…; a buyer gets one through `ctx.houseitems.add` in stage 2) — `item: null` marks a request to `ci/houseitems` / `ci/carcare`, never a second item system. **Friends** (`party.js`): in a party she publishes `d.x.ps` (each shop's id, kind and shelf in 48 chars); a friend's screen draws that front as her shop, ✋ 👀 LOOK ROUND → inside, her shelves as she stocked them, no keys, nothing to buy; the room is shared (`SHARED.playershop` = the shop id). **Stage 2 — real players buy** (`server.js` + `server/shops.mjs`, owner-approved: golden rule 3's fifth exception): asleep until the relay answers `GET /shops/config` (offline / an old relay / the kill switch `WORLD.shops` off → stage 1's OPENING SOON). Then a claim goes to the relay BEFORE any coin moves (taken / the edict / licences / the cap), her shelf is sent a few seconds after she changes it, everyone's shops show on the street (their username on the sign; 🚧 under renovation when the owner's been gone 14 days), and ✋ 🛍️ SHOP AT … → inside, a shelf → ✅ Buy it: the relay says yes (the caps, v2: 8 a shop a day, 400 at one owner, the owner's 750 profit, a username + 3 days, never her own) and only then do her coins move; the good is a houseitems item in her bag. 👍 / 🚩 at the counter. The owner's hello (every 5 min out in the world) takes what sold off her shelf and brings the till (85 %) to her phone. Relay reads are never cached by the browser; a write the relay calls too quick (429) tries once more. **Stage 3 — who minds the shop:** a shop sells only while its owner has been in the game in the last 10 minutes, or she has hired Mrs. Zissel, the clerk (🔑 the keys, inside her shop; 10 % of each sale she makes); otherwise the door is locked ("back soon"). Inside her own shop the owner is AT THE COUNTER (one ping a minute): a visitor's ✋ says SHE'S IN, and after ✅ Buy it can add a 💝 5 or 10 tip — from her own coins, straight to the owner, inside the daily caps. 📍 The 📱 Map shows her shops (always) and everyone's she's walked past, with their 👍 and open / closed (`ctx.pins`). **Stage 4 — Midwood's hearing** (`hearing.js`): pricing a shelf in Midwood under the ceiling offers ⚖️ take the price ceiling to court (shops2; it used to be the landlord turning her away for a second shop) → a case on Courtroom 2B's docket in the Midwood courthouse (`ctx.civic.courts.addCase`, id `playershops:edict`): the People's lawyer, her argument, the judge's ruling (`HEARING.win`, 50/50) — win strikes Marxdani's edict (`ctx.cityhall.mayor31.strike("shops")`) and Midwood's band tops out like everywhere else; lose → again after `HEARING.retryDays`. **Shops 2, stage 2 — how it looks + moves** (`ci/shops2`; the owner 2026-11-29: "more animation, improved graphics"; `models.js` + `look.js`): the 14 goods are small code-built models (one merged vertex-coloured geometry each — `goodGeo`) drawn as ONE InstancedMesh per good, the back room's boxes as one more (a full shop went from ~176 draw calls to ~95 — test `shops2`, ≤ 140); each kind dresses its shop floor (`KIND_PROPS`: a kugel shop's deck ovens + steam table, a bakery's glass case + bread racks + mixer, a sushi bar with stools + a fish case + a lantern, a pegboard of tools, a balloon ceiling + streamers + a piñata, a tyre stack + a rack of oil cans) merged into ≤ 3 meshes, with a till on the counter; 3 looks per kind (`LOOKS`, `sh.look`; built, not priced or sold until shops2 stage 3). Animated on `ctx.anim` (game time, throttled by the graphics level): goods pop onto a shelf, a box bounces into the back room, the oven door hinges down + glows + the tray slides out golden, the till drawer, the roll-up shutter over the door the first time she opens on a real day, Mrs. Zissel walking counter ↔ shelves; Lulu `act`s (place / reach). 📦 Feldman's depot is a little corrugated warehouse (a roll-up door that goes up as she walks over, pallets, a forklift, racks, Feldman in his doorway; solid on foot — `DEPOT_COLS`). Before / after pictures: `3d/docs/qa/shops2-*-2026-11-29.jpg`. **Shops 2, stage 3 — orders from the world** (`orders.js`, every number in `ORDERS`): the shelves stay real-players-only; the WORLD places orders a shopkeeper fulfils herself — 💍 catering (the Avenue M Ballroom on its wedding evenings · the shul's kiddush before Shabbos, delivered to the kiddush room's SIDE door along the front, never inside · the yeshiva's lunch on weekdays), 🚪 standing orders + ⏱️ special orders from households (`ctx.homes.doors()`), 🧺 the Friday stall / a seasonal market (neighbours' pre-orders at a stall outside her shop; four walk up, ✋ HAND OVER each). The loop: accept (📱 💼 Jobs › Shop orders, or ✋ her counter) → ✋ LOAD at her shop door (the car parked within 30 m: trays into the car) → drive → ✋ DELIVER at the door → units × cost × mult × ⭐ reputation (her shops' 👍 + orders on time) + a fee; late = less; ONE order at a time, one chip + one beacon, deadlines in REAL minutes; once a venue a real day, a few of the rest, all together ≤ `ORDERS.dayProfit` (450) of profit a day; none on Shabbos / Yom Tov / a fast; offline, solo, never in Dina's mode. 🛠️ At her keys (two presses): a second counter (+1 standing, +1 special a day), a bigger sign (orders in the other town too), a bigger back room (×2), and the 3 looks per kind (`ORDERS.lookCost`). Tests `shops2orders`; the earnplay bot's `EARNPLAY=shopkeeper` measures a keen owner's hour (2026-11-29: 2,190 coins, 1,998 net of the delivered goods' cost — orders 362 gross alongside earn's jobs; about ci/earn's mixed hour, under 2.3 × the old 1,173: orders replace jobs rather than stack, and they're capped at 450 profit a day). **Shops 2, stage 4 — wholesale + seen by others:** 📦 an owner offers up to 4 boxes from her back room to OTHER players' shops (📦 The back room › Offer a box wholesale; cost × 1.1–1.3 a piece, the relay's `/shops/wsell` · `/shops/wbuy`, ≤ 200 a day each way, the town's 15 %); another owner whose kind sells that good finds a 📦 crate in her shop and buys the whole box into her car (two presses; only after the relay's yes); the seller's hello learns it went. 🎭 Her trays on the way to an order and her stall are `ctx.mp.showMine` puppets (`ps_tray`, `ps_stall`); inside her shop the shutter, the oven, a sale's till and goods going on a shelf are room notes (`ctx.roomMemory`, room `ps:<t>:<lx>:<lz>` — ≤ 24 chars) every screen in the room plays. Tests: `playershopsworld` (wholesale between two pages), `playershopsfriends` (the host bakes, the guest sees the oven), `server/test-shops.mjs`. Every number: `features/playershops/data.js` (+ `CONFIG` in `server/shops.mjs`). Tests: `playershops`, `playershopsfriends`, `playershopsworld` (two players on the local relay), `shops2`, `server/test-shops.mjs`.

**More ways to earn (earn)** (`ci/earn`; the owner 2026-11-29: "2x as easy to make money on average but through more opportunities that don't mess up the ui/ux"). More THINGS that pay (the casual tuning, 2026-11-29, then raised the earn jobs' own pays ×1.25 + the 🌅 first job of the day — measured with `earnplay`; nothing else's rates), never a new button or pop-up: the world's ✋, the HUD's objective line (one chip per job, `common.js` › `chip`), cards at the bottom of 📱 💼 Jobs (`phone/apps.js` › `JOB_EXTRAS`), gold toasts. Golden rule 5 throughout: every source is ONE-TIME or capped per REAL day (`dayLedger(kind)` in `store("earn")`), solo pay (with friends each player earns her own capped share), never in Dina's mode, asleep in `?test` without `&enable=earn`. **Firsts** (`index.js`): the first visit to a place (a room in a town — `interior:enter`, a shop — `storefronts:enter`, a highway stop — `world:visit`) pays `PLACE` once; the first time she does one of `FIRSTS` (a `stat` id) pays 50–80 once; at most `DAY_CAP` of firsts a real day (past it a first isn't recorded, so it pays another day). The record started when this shipped — no back-pay. **Raised:** Ima's list 25 an item / 60 at dinner + 🌟 a GOOD DAY 100 at dinner (no wreck, arrest, ticket, ER or camera flash today — `day/index.js` › `spoil`); the neighbours' favours ×2 with `homes/visits.js` › `DAY_CAP` 120. **🕐 Shifts** (`shifts.js`): a HELP WANTED board stands 2.4 m along the pavement from each shift place's door spot (`SHIFTS`: pizza, makolet, City Hall, bakery, clothes, realtor — town spots); ✋ → the boss asks → a timed task: `doors` (take something to lived-in doors — `ctx.homes.doors()`) or `boxes` (truck at the kerb → the door, by hand); done → 125–175 by speed; late / a chase / leaving town → no pay and the shift isn't used up; 3 a real day in all, 1 per place. **📦 Deliveries** (`deliveries.js`): Mr. Feldman's depot (`playershops/depot.js` asks first) hands anyone a box for a shop in the next town up the road — the chip points to its exit, then to an open storefront's door; 100–150 by how quickly, 4 a day. **🙋 Rides in town** (`rides.js`): driving in a town, now and then someone on the pavement ahead waves (a person + a small teal beacon — drive past and they're gone); pull up slowly → to their door → 50–75, 6 a day. **Stage 4** (`odd.js`): 👛 lost & found on the pavement on foot → the owner's door (50–100, 3 a day) · 🔧 ✋ LEND A HAND to a repair crew at work (`ctx.repairs.scene`, 50–75, once per job, 3 a day) · 📸 📱 💼 Jobs › the local paper wants photos of 2 places today (seeded by the date) — a 📸 snap within 45 m (`photo:snap`) → 75–125 · 👨‍👩‍👧 family errands (Yossi's lunch, Fayge's circle) 75–125, once each, 2 a day. **🌅 The first job of the day** (`common.js` › `payJob`): the first earn job she finishes on a real day pays `FIRST_JOB` (100) on top, said inside that job's own toast (never a pop-up of its own); every job pays through `payJob`. **🪑 Small firsts for other features:** `ctx.earn.first(id, text)` — the first sit on a bench, the first stone skipped… — pays `SMALL_FIRST` (12) once for good per id, no registering, ≤ `SMALL_DAY` (60) a real day inside `DAY_CAP`; the same gold ⭐ toast as every first. Every shift / delivery / ride / odd job emits `earn:job` {kind, phase: "done"} — Ima's "side job" ticks on it. **🔑 Wedding valet** (`valet.js`): on the Avenue M Ballroom's wedding evenings (`ctx.family.avigail().hall`) a VALET podium stands by its door; ✋ → a guest's car pulls up at the kerb → ✋ TAKE THE KEYS (`ctx.foot.hopInto` — a legit hop-in: no hotwire, no theft) → park it at the beacon around the block → 25, then she's back on her feet; 5 a night. **Seen by others (golden rule 11):** the person waving for her ride is `ctx.mp.showMine("earn_rider<n>")` (a puppet on nearby players' screens, on her existing update — test `earnshared`); the guest's car she parks is her own ride on everyone's screen already; her on-foot business is shown too since `d.ec` rides the on-foot update (`shown.js`: `earn_boxes` at the truck, `earn_boxheld` in her arms, `earn_lost` on the pavement, `earn_valetcar` at the kerb — code-built meshes in the shared `models` table); the coins and the toasts are hers. **Calm:** callouts are SILENT cues (a board bounces + glints within 40 m once a day, a rider waves an arm under a small beacon) — no bubbles; any line goes through `ctx.calm.ambient` / `ctx.foot.say`; the test `earncalm` drives + walks both towns with earn off vs on (≤ 18 pop-ups a minute driving / 12 on foot, earn's own ≤ 2 a minute). **Measured** (`earnplay`, a bot playing the real game, before = old pays + earn off): after the casual tuning (🌅 the first job of the day 100, per-job pays ×1.25): a 10-min casual session ~310 → ~504 (1.6× raw; earn's own ≈ +265 a session, ≈ 1.85× on the same road coins — road coins + random events swing ±200), a mixed hour 1,173 → 2,535 (2.16× raw, ≈ 2.3× on the same road coins). Every number: `features/earn/data.js`. Tests: `earn`, `earnshifts`, `earnjobs`, `earnvalet`, `earnshared`, `earncalm`, `earnplay` (a bot plays a 10-min casual session — and with `EARNPLAY=mixed` a mixed hour — before vs after), `earnrate` (the measured road-coin baseline: ~26 coins/km holding a lane, ~57 chasing trails).

**The mortgage desk** (`mortgage.js`, stage 2): added to heist's `bank` lobby from here on `interior:enter` (a desk, a
tower of paperwork, a MORTGAGES sign, the banker — Mr. Pinkus in Lakewood, Mrs. Teitelbaum in Midwood — and ONE hotspot;
heist's file only lists the two rooms in `TOWN_INTERIORS`). 🏠 buy a home with a mortgage = today's listings → 20 / 35 /
50 % down → 10 / 20 / 30 PLAYED days with a flat 5 / 10 / 15 % fee on the loan → the forty-signature comedy + the terms
said plainly → ✍️ Sign (two presses) → `take(rec, plan)`: the down payment, `finalize` (deal.js — shared with cash),
`S.mortgage[id] = {down, loan, fee, total, days, perDay, paid, n, missed, last, due, paidIn}`. `tick()` (index.js's ~2 Hz
hud check, only in `playing` / `footRun`, no dialog): a NEW played day settles the last one (unpaid = `missed++`: 1 → a
stern letter, 2 → the realtor's "we should talk", 3 → `foreclose`: the house goes back and she gets the LARGER of
(today's value − 10 % − what she owes) or half of everything she paid in; never below 0) and bills today; a bill due is
paid by itself the moment the wallet has it (`payToday`, a 🏦 text in 📱 Messages thread `bank`). Days she doesn't play
never happen. 💳 my mortgages: pay today's now / 🏁 pay it all off (`payoff`: owed − half the fee still in it; two
presses). Events `realestate:mortgage` {id, phase: start | payment | missed | foreclosed | paidOff}.

**Decorating, rent, selling** (stage 3). Her own house's bedroom is the SAME size as decor's room (`rooms.js` W 6.2 × D
5.6), so decor's `HOUSE_SPOTS` (shifted to her bedroom) are ✋ hotspots and decor's `openPicker` runs with this house's
api: `owns` = decor's (anything she bought for Lulu's room is free to place here too), `placed` / `place` = this house
(`S.decor[houseId]`), `buy` = `ctx.decor.buy` then her family house gets its old piece back — the same catalogue, prices,
wallet, toasts; `buildOption` / `wallTex` draw it. Solo only, not with a tenant. `rent.js`: the realtor's 🔑 My places →
🧑 find a tenant (`TENANTS`, moves in the next played day; ✋ inside: their lines) / 👋 ask them to leave; each new played
day a tenant pays 1 % of the home's value into ITS mailbox (`RENT.dayCap` 150 across ALL her homes, scaled down; a pile
≤ 3 days); ✋ 📬 collects (`addCoins(n, "rent")`). 🪧 sell it: `quote(id)` = value − 10 % − the bank's pay-off (≥ 0),
two presses, the house goes back on the market (its tenant, decorations and uncollected rent go with it — the rent is
paid out). The value drifts ±3.5 % (≤ ~7.5 % top to bottom) and the fee is 10 %, so buy → sell always loses (test: the
best day-pair over 46 days ≤ 0.97).

**The world-wide market + the government** (stages 5–6; the OWNER approved the shared market and the relay change for
it, 2026-11-20 — scope: the property registry only). `server/homes.mjs` (see `server/README.md`: endpoints, what's
stored, the government's knobs, rollback) + `server.js` here: probes `/homes/config` (an old server = 404 → local,
retried every 5 min; a `?test` page only talks to `&mpurl=`); identity = `ctx.player` (core/player.js, shared with 👯
friends: a random id + a device secret the server only hashes; the 💾 save code carries both); `claim` BEFORE the
coins move (taken / seized / cap → the realtor says so, nothing spent), every release queued + retried, `hello` every
10 min (the idle clock; a restored phone gets its homes back), the town's homes polled every 90 s as a registry SOURCE
(`{ name: "Kugel Kid #37" }` — generated labels only; "a neighbour" while ⚙️ 🌐 Play online is off). A home bought
offline that the world got first → refunded (`refundLost`). **The government:** 14 days without a hello → the
server seizes every home (the Abandoned Kugel Ordinance): `S.owned[id].seized` — no key, a SEIZED board on the lawn
(a 5th InstancedMesh), the Council's letter (📱 thread `council`), no rent and no mortgage billed; 7 days later it's
back on the market (`lost`). **Court** (`court.js`): a case per held home on that town's Courtroom 2B docket
(ci/courts' `ctx.civic.courts.addCase`, data only — the Council's lawyer, three defences, an async `verdict` act) or
the clerk's fast track at her SEIZED board: a held home → the SERVER rolls (`appealWin` 50 %): won → hers again, lost
→ back on the market + 25 % of what she paid in; an already-lost home → the judge rolls 50 %: 50 % of what she paid in,
else 10 %. Once per house, never more than she paid, never below 0. Every notice and deed ends "Subject to change if
the government decides differently." Tests: `realestateworld` (two players, one local relay: shared ownership, a race,
an offline refund, a hacked client, the seizure, the court, an old server), `node server/test-homes.mjs`.

**Shul (shul): a shul you can walk into** (roadmap 18; the owner: "More immersion overall through the cities… A shul?").
One per town, **no new building**: Lakewood's is the existing yeshiva on Carpool Ln (`T.spots.yeshiva`; its sign got a second
line "Shul · Beis Medrash · Minyanim"), Midwood's the existing `town_mw_shul` on E 15½ St (`T.spots.shul`, "Young Israel of East
15½ Street"). The front door is a ✋ spot (`shul/index.js`, the Places pattern: warmed from 24 m → `ctx.interiors.shul.enter()`
is a soft cut; she walks back out of the same door; not in a chase / party outside Free Roam; heist/bank.js `TOWN_INTERIORS`
keeps the town). The outside adds nothing to the town (0 triangles, one walk-by line per visit). **The room** (`shul/room.js`, the
interiors engine with `homesKit` as its base model — built from kit pieces + boxes, no new asset): left → right, seen
dollhouse-style: the men's HALL (aron kodesh behind its parochet, the bimah, benches + shtenders, seforim shelves — seen
through the lattice, never walked: she can't open the aron or touch anything holy, and nothing there is a hot-spot), the
**mechitza** (a wooden lattice), the WOMEN'S SECTION (her own entrance; chairs, a seforim shelf), the LOBBY (the coat rack with
100 identical black hats, the memorial board with its little lights, the candy man's seat), the KIDDUSH ROOM (a long table,
herring, kichel, a wobbling kugel with a DO-NOT-ASK note). Cost: the structure is ONE merged vertex-coloured mesh + a
translucent lattice; benches / shtenders / chairs / hats / the crowd are InstancedMeshes; ≤ 8 people rigs. **What's on**
(`plan()` — `ctx.seasons.day()` + the clock; `ctx.shul.debug.force` in tests): `weekday` (a few learning, the gabbai pacing "we need a
tenth", the kid on his laps), `friday` (setting up the kiddush room), `davening` (Shabbos before 12 / after 17: the hall full, quiet
— only quiet hot-spots), `kiddush` (12–15: a crowd, the regulars, the seat-saver), `afternoon` (15–17), `fast` (subdued light, the
candy man declines, a bare table), `yk` (everyone in white, parochet white, nobody to talk to), + Chanukah's menorah by the door
(n + the helper lit). **Rules**: the jokes are about people; nothing holy is interactive; no coins change hands (the candy man's
lollipop — `SAVE.lastPop` day key, ONE a real day, nothing but a smile; tested: coins, hearts, score unchanged); lines are in
`shul/data.js`. Tests `scripts/tests3d/shul.js`.

**Clothes (clothes, ci/clothes — roadmap 24):** 👗 a clothing shop in each town + outfits on Lulu herself. **Outfits** (`wear.js`):
six slots (top · skirt · tights · shoes · coat · one extra). Top / skirt / tights / shoes RECOLOUR the materials her model already
has (`Top`, `Bottom`, `Tights`, `Shoes` — no extra draw call; the car's Lulu: `Shirt`); a coat recolours her sleeves (`Top`) and
adds its own shape (a lathe coat / robe, the puffer, a cardigan's front), an extra adds one (shades, headband, scarf, pearls, a bag,
the big pocketbook, the iced coffee) — ONE merged vertex-coloured mesh per limb it sits on (`Outfit_Body` / `Outfit_Arm_R|L`,
geometry cached per look and shared), so ≤ 2 extra draws on her and nothing on crowds. **`core/people.js` dresses every Lulu it
spawns** (`setDresser`): her outfit by default, `outfit: {…}` for someone else's, `outfit: false` for none; a Lulu whose `colors`
set `Top` (the jumpsuit, the ER gown, a disguise, a stranger's ghost) is left alone. Her Lulus are remembered and re-dressed in place
on a change (`clothes:changed`). A save without clothes = today's Lulu exactly. **The shop** (`shop.js`, the interiors engine,
built from boxes like shops/rooms.js): town data `uses.clothes` (`clothesUse(town)` in `data.js`) — Lakewood: Simcha's Classic
Clothing on Main St (block 2,1 n, between Pizza Shmizza and the realtor), Midwood: Avenue J'adore on Avenue J (block 1,2 n); the
door is a ✋ foot spot (`spot "clothes"`), the room is in heist/bank.js TOWN_INTERIORS (the town stays) and together SHARED. Racks
→ shops' card (`card.js`: the pieces, a colour dot, the price, one line; ✋ again = Try on, two presses = Buy) → TRY ON in the
fitting room (free; `changeAnim`: the curtain closes, a spin, it opens ≈ 1.1 s, ✕ / ○ skips; the mirror view = the room camera
eased in front of her) → BUY at the counter (`garage/buy.js › buyClothes`: never below 0; the bag crosses the counter while the price
counts down over the till) → put it on (the fitting room). Changing clothes happens ONLY in a fitting room or at a closet.
**The closet** (`closet.js`, `placeCloset(rt, { x, z, ry, col, where })` — one call from each room): in her room at Ima's
(`decor/house.js`, on the far wall in front of Dina's door — changing only, nothing decorated) and in every home she owns
(`realestate/house.js`, the front corner of her room — not a friend's visit, not a tenant's). ✋ → the doors swing open, the
mirror view, shops' card of what she owns slot by slot (+ "my old top" / "no coat" / "no extra"), a preview on her as she picks,
👗 Put it on (the same spin) and ≤ 3 saved looks (`S.saved`). `stage.js` holds what both share (`changeAnim`, `mirrorOn`: the room
def's camera swapped for a close one, put back on any exit). **JFK** (stage 3): `SHOPS.jfk` — Maison de Gelt, the luxury house
(2,000–25,000; one bag costs more than the cheapest house), the same room via `ctx.clothes.enterAs("jfk", { exit })`. Its door
(`airdoor.js`; the owner allowed this one change at the airport): a sign on Terminal 4½'s front past the last door + a ✋ spot on
the pavement (`ctx.airport.at(f, r)`, the airport's one helper for it; logged in `docs/airport-plan.md` › Sync log); out = the
same spot. `?maison=0` shuts it. **Numbered pieces, world-wide** (`limited.js`; the relay's `server/wear.mjs`, golden rule 3's
third exception): `LIMITED` (bag 25 · trench 50 · wrap 75 · shades 100) — the shelf asks `stockOf(id)` (the relay's
`/wear/stock`, cached a minute): "12 of 75 left" / SOLD OUT behind glass / "No. 17 of 50" once hers; buying = `/wear/reserve`
(her number held 5 min) → the coins (`buyClothes`) → `/wear/confirm`; a failed pay cancels, a hold that ran out refunds, a paid
buy not yet confirmed (`S.pending`) finishes at the next launch, `/wear/mine` restores numbers on a new phone (never charged
twice). Needs an account with a username; offline / the relay down → "come back when you're online", the rest of the shop works.
Every number + line: `data.js`. Test `clothes`.

**Arcade (arcade, ci/arcade — roadmap 70):** 🕹️ Dovid & Bubbe's — a walk-in arcade on Avenue M (Midwood, south side, across from
the lanes). **Where:** the papered COMING SOON front of `avem` nearest town-local (104, −74) — `storefronts/data.js › ARCADE` keeps
it (`assign.js`, the pet store's pattern: with `ctx.arcade` its sign reads DOVID & BUBBE'S, no paper, state "use", `reserved:
"arcade"`); the arcade CLAIMS it (`reservedFor("arcade")` + `claim`), its ✋ walks in; without storefronts one ✋ at that spot.
📍 `midwood:arcade`. Hours `0-4 10-23; 5 10-14; 6 20-25` + shut on Shabbos / Yom Tov (`storefronts/hours.js › holyNow / openAt`);
never Dina's mode. **The room** (`room.js` on the interiors engine; `kit.js`): the static parts in ONE mesh per material kind
(vertex colours: solid · metal · neon · glass), every screen a cell of ONE 1024 × 640 canvas atlas redrawn ≈ 8 × a second (one
draw for all of them; a cell redraws only while it animates or its picture changed), the moving parts instanced (the roller
balls, the hoop balls, the plushies, the prongs, the bobkas + challahs, every ticket strip) — the room is ≈ 38 draws without the
people (the test's budget: 45). **The games** (each a class: `build` into the kit + the atlas, `tick`, `play(rt, A)` — a mode on
the interiors engine that sets `A.cam`, the cabinet's own shot; the machine's `slot` is where its tickets come out): 🥔
`roller.js` (four lanes; `rules.js › rollerShot` — the ramp, the hump, a parabola onto the ring board: 10–50, two 100 cups;
nine balls), 🏀 `hoops.js` (`hoopShot` — a fixed-angle shot judged where the sliding hoop WILL be; 40 s, 2 a basket, 3 in the
last 10), 🦾 `claw.js` (`clawPile` — the day's pile, seeded by the world date; `clawGrab` — the prongs hold what's dead centre
under them, slip near the edge, close on nothing further: no rigging), 🍞 `bop.js` (`bopPattern` dealt for the game, `bopScore`
— only her bops count). Her hands (`controls.js`): a swipe up on the picture / hold ✕ (pad) / hold Space (keys) and let go for
the throwing games; the stick / arrows / a drag for the claw; a tap on the hole / the stick / the arrows for the bop. **Money
(golden rule 5):** `index.js › loadCard` (coins → credits through `wallet.spend` only), `payGame` (credits), the tickets
(`data.js › TICKETS`, a pure function of the score) stream out of the machine (`tickets.js`) and go on her card at once (`pay()` — see "At a machine" below; `S.loose` is only an old save's),
Bubbe's Ticket Muncher counts any loose ones onto the card (`countLoose`; leaving with loose ones → counted at the door), `redeem`
(tickets only; the prize's own feature holds it: `decor.grant` earned options · `clothes.give` `prize` pieces · `pets.give`
prize wear — not in the pets' `ITEM_ORDER`, never sold; their wire letters come after the sold ones). The test checks that
nothing in `features/arcade` adds a coin. Save `store("arcade")`. One 📱 Messages pin (`ctx.phone.addPin`, order 57).
**Stage 2:** `rules2.js` (pure) — `hockeyStep` / `hockeyMove` / `hockeyAI` (a fixed 1/120 s step; goals, rails, the paddles kept in
their halves), `kartStep` / `project` / `raceAI` (a Catmull-Rom loop on a 100 × 64 field; gas automatic, steer + brake; off the road
it crawls; laps by the line at s = 0), `danceChart` / `danceJudge` (arrows on the song's beat — `data.js › SONGS2` holds each
radio track's tempo + first beat, measured from the mp3 with ffmpeg + an onset autocorrelation — PERFECT ±0.09 s = 3, GOOD ±0.19 s =
1). Machines: `hockey.js` (the table in the middle; puck + paddles = three instances of one cylinder), `racer.js` (two seats + a big
screen: its own canvas, redrawn every frame only while racing), `dance.js` (two pads — 8 lit panels, one instanced mesh — + a
screen of its own). `wire.js` packs a throw / a shot / the claw's spot; the thrower plays the PACKED throw too. **Head to head**
(`index.js › playCab → setUp`): a two-player machine ASKS (rule 13): a challenge waiting for her first, then alone, then "Challenge
<friend>" for each friend here; the challenger pays and waits at her end (≤ 90 s; ○ calls it off and the credits go back on the
card); the friend's machine label + a line from Dovid say so; she ✋ at the machine (for the hoops: the OTHER hoop) → both play;
`liveTick` swaps the live state; a win adds `H2H_BONUS` tickets. **Daily boards:** `S.board` (today: hers + every friend's `bests`
seen in the room) → each atlas cabinet's attract loop shows TODAY'S BEST now and then; the big screens a line.
**Stage 3:** `rules3.js` (pure) — `stackStep` / `stackStop` (the stacker's row slides; what overhangs the row below is cut; `STACK.rows`
12 = the top = THE JACKPOT, row 8 the minor), `squirtTarget` / `squirtFill` (a stream on target fills the balloon; off it, nothing), `pinStep`
(a ball on a fixed 1/240 s step: walls as segments, two flippers whose surface velocity kicks the ball, bumpers). Machines: `stacker.js`
(a portrait canvas; `stacker.mini(rt, at)` builds the same game on her own shelf), `squirt.js` (three stations: balloons + drops = one
instanced mesh), `pinball.js` (the playfield a canvas texture; ball + flippers). **Jackpot:** the room's neon (`rt.data.neon`) cycles,
a bell; `ctx.mp.event("ajack")` (≤ once a minute) → friends in the arcade see the same show. **The top shelf** (`data.js › TOP_SHELF`,
its own glass case at the counter's end) → `decor` `arcade_minicab` on a shelf → `realestate/house.js` calls `ctx.arcade.miniCab(rt, at)`
(plays at home; pays nothing). **Seasonal** prizes (`SEASONAL`, `prizes.js › allPrizes(date)`) join the wall's counter row in season.
**Parties** (`PARTY`, seeded by the date): a table + balloons + a few kids in the corner (`rt.data.partyKit`), cake once a day
(`perks` fed). **The attendant** (careers: `roles/attendant.js` + `attendantshift.js` — `INDOOR.attendant`): Bubbe's ✋ gets one row
(rule 13); the shift is behind the prize counter (the counter's collider is off while she's in the back), paid by careers' own bands
inside its cap — the arcade's tickets / card are never touched. The arcade is an in-town interior (`heist/bank.js › TOWN_INTERIORS`):
Midwood stays loaded while she's inside.
**At a machine (`play.js`, the owner on touch, 2026-12-18):** `index.js`' camera wrapper (`A.cam` set = a machine / the wall / the Muncher has her) hides her + puts `body.arcade-play` on: CSS hides `#stickZone`, `#footPad`, the pedals, `#padHint` and every `#touchExtra` button but ✕ STEP AWAY (`tx_arcAway`, fires ○) and 🎁 TRADE (`tx_arcTrade`, ✋). Games call `cells([[label, value, colour]])` (the scoreboard strip) and `hint()` (→ the strip's one controls line, faded after 6 s); `pop("+2")`, `power(p, sweet)` (the hold-and-let-go bar), `arrows()` (the dance pad's tap zones). `pay()` puts a machine's tickets ON THE CARD the moment it pays (`addLoose` + `countLoose`), then the paper streams (never lost if she walks out); `endCard` says score + tickets. `cabCamera` steps back on an upright phone (aspect < 1.3). Test `arcadetouch` (CDP touch events only).

**Lanes (lanes, ci/lanes):** 🎳 East Midwood Lanes — a retro bowling alley you walk into and really bowl in, alone, against the
house bowler or with whoever's in the alley. **Where:** Midwood, the east end of Avenue M, north side — the run of six fronts `ci/storefronts` keeps for it (`BOWLING` in
`storefronts/data.js`, x 95…165; COMING SOON until claimed). With features/storefronts the alley CLAIMS them
(`ctx.storefronts.reservedFor("lanes")` + `claim(id, { label, enter })`: storefronts' own ✋ on each front walks in here); without
it, one ✋ (`door: true`) at the middle of the run (`DOOR` in `lanes/data.js`, local x 130, z −46.6 — the door line of Avenue M's
north side). 📍 `midwood:lanes` on the Map (`local`). **The room** (`room.js`, the
interiors engine, built from boxes MERGED BY COLOUR — the room itself is ≈ 35 draws): 4 lanes (one wood canvas), every pin of every
lane in ONE `InstancedMesh` (a lathe pin, the red neck as vertex colours), the rolling balls in another, a scoreboard canvas over
each lane (redrawn only when its game changes), Sheldon's counter (shoes — all one size — and a lane: `TUNE.fee`, a sink), Rivky's
snack bar (one knish a real day: the next 3 balls' power swings slower), the trophy case with the gap where 1994 was (bring the
stolen trophy — `ctx.houseitems`' `"trophy"`, taken with `ctx.houseitems.take("trophy")` — and it goes back, a badge), the high-games board (her best + her username), Sunday
League Shimmy (solo: he bowls against her), league night (Tue + Thu 18–23 h: two NPC teams on lanes 3 + 4) and Yossi's birthday
party (Sundays 10–17 h: lane 4, bumpers up) — the clock + weekday from `homes/life.js › when()`. **The roll** (`pins.js`, pure: node
runs it): a throw is 4 numbers 0–35 (where she lets go, the aim, the power, the spin); the ball's line (straight, then hooking over
the last third), the gutter, then the deck — the ball knocks what it touches, a knocked pin flies and knocks what's on its way
(energy fading, kickbacks off the side boards). The pins that fall are decided ON THE THROWER'S SCREEN and travel with the throw (a
10-bit mask), so every screen shows the same pins + score. 10-pin scoring (`framesOf`), a 10-frame or a quick 3-frame game.
**The controls** (`play.js`, a mode at her lane, ○ steps away): touch = a swipe up from the ball (direction = aim, speed = power,
a bend at the end = curve; a sideways drag first = a step); pad = stick to step, right stick / R1 + stick to turn the arrow, HOLD
✕ (the power swings) and let go, the stick while holding = curve; keys = ← → / Shift + ← → / hold Space or E. A dotted line shows
where it goes; the camera sits over her right shoulder down the lane and follows the ball to the pins (the room's `updateCamera`
wrapped on the instance — no engine change). **Together** (`net.js` + `game.js`): client only — each player publishes ONLY her own
balls in the group state she already sends (`d.x.bw` = `[lane, gid, frames, owner, roster | "", "her balls (6 chars each)", "the
house bowler's"]`, ≤ ~140 chars); every screen rebuilds the same order of balls (`order()`: whoever is mid-frame keeps going, else
the fewest frames done, ties by roster order — a late joiner catches up on her turns) and plays them out on the lane. Another
player's game is just there on its lane — watch it, or ✋ JOIN (≤ 4; her own lane fee); the owner adds her to the roster; a bowler
gone > 6 s is skipped; two players taking one lane at once → the bigger id moves over. Nothing pays coins: a first 200+ game →
the LANES bowling shirt (a `prize` piece in `features/clothes`, `ctx.clothes.give`) + a badge. Test `lanes`.

**Casino (casino, ci/casino — roadmap 48 (a) + (c), the owner 2026-12-04: "a full blown casino in game could be fun and worth an
18+ rating for now"):** 🎰 RESORTS WHIRLED, a parody of the casino out by JFK (its own name, no real marks). **Where:** JFK's
landside, the empty WEST ISLAND between the west leg (f −150) and the parking lot (f −105), north of the lot's main aisle
(`SITE` in `casino/data.js`: f −126, r 135, 28 × 30 m; the door + canopy face the aisle, the canopy's edge at r ≈ 114.5).
`building.js` reads ONLY `ctx.airport.at(f, r)` (the airport's public helper) and pushes its own ~64 collider circles into the
highway chunk under it (the way the airport's own ride there) — nothing in `features/airport/` changed. Code-built, merged by
colour: 6 meshes + 2 canvas signs (8 draw calls, ~1.2k triangles), re-placed ~once a second while the landside is built. 📍
`jfk:casino` on the Map (group "jfk"). **The room** (`room.js`, interiors engine, `SHARED.casino`): the carpet, three slot banks
(one ✋ each), the cage (Mr. Weintraub), the roped-off tables ("coming soon": blackjack → roulette → craps → poker, one landing
each), the buffet's door, Lenny the host, Big Shmuel, Mrs. Feder, Gittel's change cart; ~12 draw calls. **The money**
(`purse.js`): every bet goes through `wager(bet, decide)` — the bet leaves the wallet FIRST (`wallet.spend`, written at once;
never below 0, no credit), THEN the outcome is drawn (`odds.js`, the crypto RNG — never a seed in the save), and the result is
settled in the 3D save at once (`casino.pending` holds the win until the reels show it: `collect()`; a reload mid-spin pays it —
on the way out or at the next boot). NO DAILY CAP (golden rule 5's one recorded exception); every game has a real house edge
(the test computes each machine's exact return: Pickle Payout 95.2 %, Cholent Cash 91.6 %, Minivan Millions 89.8 %). **Slots on the machine** (landing 2, the coordinator's send-back): ✋ at a bank → she steps up to its third cabinet, the camera comes in on it (`machineCam`), and ONE canvas plane on the cabinet is its screen — the paytable on the glass, three reels scrolling a weighted strip (`stripOf`) that ease onto the drawn symbols, the payline, a printed slip for the joke notice — + one lamp box that flashes on a win while coins pour into the tray; the controls are a slim strip at the bottom (`#screenCard.cz-strip`). The engine's name pill + hint are hidden in this room (one banner that fades; the controls hint at the bottom, first visit only). **The
ledger:** `localStorage.luluCasinoLedger` (NOT in the 💾 save code) = {id, seq, net} of every settled bet; at boot, a save whose
casino count is behind it (an older code restored on this device) gets the difference applied again — an old code can't
un-lose a bet (on ANOTHER device it can't be caught without relay state: needs the owner). **The joke warning:** lost over 80 %
of the coins she walked in with (walked in with ≥ 40) → once a visit, a parody "responsible gaming" notice INSIDE the slot card
(no extra pop-up). No casino-only prizes; the 📺 rewarded ad only ever exists on the game-over card (never in here). **The 18+
switch** (`ctx.adult`, core/ctx.js): off (the iPhone app until an 18+ build is approved — STORE_LISTING.md › 5b) → the building
stands with a CLOSED FOR RENOVATIONS banner, its ✋ only says so, no bets, no pin, no note. Dina's mode: no building at all.
**🃏 Blackjack** (`blackjack.js`, landing 2): Dovi's table at the back (the other tables stay roped off). An endless shoe (every
card drawn fresh: nothing to count), NO hole card (the dealer's second card is drawn after Lulu is done — so a 💾 save code made
mid-hand holds nothing to peek at), S17, 3 : 2, double on any two, no split / insurance, a dealer blackjack takes every bet on
the table; exact house edge with perfect play 1.17 % (`odds.js` › `bjEdge`). DEAL = `purse.take` (the bet first), DOUBLE = a
second `take`, the end = `give` + `collect`. The open hand is saved (`casino.hand`: her cards, the up card, the bet, doubled):
a reload / a closed tab finishes it as a STAND at the next boot (`finishSaved`), leaving the room mid-hand does the same at
once. Test `casinobj`.
**Golden rule 12 pass** (landing 4): every reel symbol, card, die and the coin is DRAWN (`art.js`: canvas paths — no emoji on
the machines, the strip, the felt); blackjack + craps are played ON the table (`table3d.js`: the camera over the felt, cards dealt
from the shoe and turned over, dice thrown down the table landing on the roll, a chip stack, the ON puck on its point box;
printed felts — room.js `drawBJFelt` / `drawCrapsFelt`); every game's controls are the same slim strip (`#screenCard.cz-strip`).
**Round 2** (same landing): ONE control strip for every game (`strip.js`: her bet as a chip badge, her coins as a coin badge, 3–4
buttons, drawn icons from `core/icons.js`, no sentences) + THE PRINTED SLIP (the joke notice as thermal paper rolling up out of
the strip); slots square-on to her machine (she and anyone in front step out of the shot), bouncing reels, the win counting up on
the machine; blackjack's totals as chip badges on the felt, Dovi claps / points / nods, pays onto her circle or rakes her chips;
the dealers' lines are one short bubble. **The floor is alive** (`floor.js`): a lamp on every cabinet that chases and flashes on a
win (one instanced mesh), three regulars who pull / win / groan, Malky with the soft-drinks tray walking the aisles — all on the
room's shared clock. **The building**: royal blue + a red band + gold, a tall glowing glass front, the name in big lit letters on
the tower, a curved canopy with a lit underside and a ring of chasing bulbs, palms + flags, the valet at his stand.
**🎲 Craps** (`craps.js`, landing 3): Stickman Shloimy's table at the back right. PASS LINE (come-out 7 / 11 wins, 2 / 3 / 12
loses, else the point rides until it comes back or a 7; 1.41 %) and FIELD (one roll; 2 pays 2 : 1, 12 pays 3 : 1; 2.78 %), exact
(`odds.js` › `crapsEdge`). Every roll fresh from the crypto RNG after the stake is taken; a pass bet on a point is saved
(`casino.craps`) and decided at the next boot after a reload (the dice roll on), or at once when she leaves the room. Test `casinocr`.
**🤵 The host** (`host.js`, landing 2): Whirled Rewards tiers by her all-time bets (`HOST` in data.js: Bronze Bagel 1,500 → he
knows her name; Silver Shmear 6,000 → after a ≥ 600 night he waves her over, ≤ once in 3 real days, and invites her to the hotel
next door: `ctx.hotel.comp({ nights, suite, from: "casino" })` — ci/hotel's hand-off; no hotel → a promise kept later; Platinum
Pickle 25,000 → the suite, two nights). His lines wait until she's out of a game (never over a card). Nothing pays coins.
**🎡 Roulette** (`roulette.js`, landing 5): Pinny's table — ONE wheel for the room on the shared clock (60 s: bets 34 s → no more
bets → the ball runs 12 s → the number till the next spin); single zero, every bet 2.70 % (`odds.js` › `roulEdge`); a real wheel
(the pockets in their real order) + a ball that runs the rim the other way and drops into its pocket; the betting layout printed
on the felt with her chips on it; the strip: ◀ ON RED ▶ (the spot glows on the felt), − / + the chip, the countdown. Who draws
(the coordinator's rules): only after the lock, only for a spin someone has a bet on (each player's update carries `cr` = [joined,
the spin with her bet | −1] — multiplayer/index.js `me.cr`, net.js parses it), the bettor longest in the room draws + sends ONE
event "croul" {s, n}; the next in line takes over after 2 s if nothing came; the first number to arrive is THE number; alone /
offline = a local draw, no events; ≤ 1 event a minute. Bets are taken as placed and saved (`casino.roul`); a reload settles them at
the next boot. Test `casinorl` (the takeover with a stand-in older bettor + a number that arrives first).
**🂡 The poker table** (`holdem.js`, landing 6): Faigy's Casino Hold'em in the front-left corner — each player against the
dealer (no coins between players; friends sit at the same table in the shared room). ANTE → her two + the flop dealt on the felt
(Faigy's two face down) → CALL 2 × or FOLD → the turn + the river → Faigy turns her two; she qualifies with a pair of 4s; the
ante pays by the table printed on the felt (royal 100 … all else 1), the call 1 : 1. A real 52-card deck, crypto-shuffled every
hand (`odds.js` › `deck` / `best7` / `holdemPayout`; always calling loses ~5 % of the ante). Nothing hidden is saved (`casino.holdem`
= her cards + the flop + called): a reload before the call = a fold, after = the rest dealt fresh at boot. At every table she
steps out of the shot (the camera is her eyes). Wins celebrate (`strip.js` › `celebrate`: coins burst up, a gold glow + a
fanfare for big ones). Test `casinohe`.
**🥯 Bagel Drop** (`bagel.js`, ci/casino-parody landing 1 — the first PARODY game; its own name, drawn art, no real game's
marks): two tall peg-board cabinets against the right wall past the craps table (`BAGEL_CABS`; part of the room's merged boxes
via room.js `kit` + one canvas plane each). ✋ → she steps up to the near one, the camera comes square-on to its board (fits
the board above the strip, sideways or upright), the strip says DROP. A drop = `purse.wager` (the bet first), THEN
`odds.js › dropBin` (8 honest left / right bounces → bin 0–8) and `dropPath` (k rights in a random order — what the bagel shows
on the way down; `ballAt` = where it is at time t, peg by peg, ending in the middle of its bin). Pays `BAGEL.pay` (20 · 3½ · 1½ ·
½ · THE HOLE 0 · …), return 92.2 % exactly (`dropRtp`); bets even so a half pays whole coins. Leaving mid-drop: the outcome
stands and is paid. Nothing new in the save (a drop is one wager, like a slot spin). Others in the room see her at the cabinet
(her result is her own). Test `casinobd` (also: Lenny's comp with the REAL hotel — the desk books it free; with the hotel's
switch off he only promises: `host.js › hotelOK` checks `ctx.hotel.open`).
**🎡 The Wheel of Kugel** (`wheel.js`, ci/casino-parody landing 2 — the second parody game): a tall money wheel on the
back-left wall past Dovi's table (`WHEEL_AT`), Yanky beside it, a slanted betting board on the counter in front. 54 stops
spread out by `odds.js › wheelLayout` (1 × 24 · 2 × 15 · 5 × 7 · 10 × 4 · 20 × 2 · kugel · pickle — `WHEEL` in data.js); her chip
on ONE spot (◀ ▶ on the board, − / + the chip), SPIN = `purse.wager` (the bet first), THEN `wheelStop` (every stop equally
likely, crypto); the wheel turns ≥ 3 times and eases onto that stop (its angle when stop k is under the clapper is k × 2π / 54),
the clapper kicks + ticks on every peg, her spot lights, Yanky calls it. A win pays bet × (pay + 1); each spot's return
`wheelRtp` = 76–89 %. Leaving mid-spin: paid, the wheel rests on its stop. Each screen turns its own wheel (0 messages).
Test `casinowh`.
Tests `casino`, `casinobj`, `casinocr`, `casinorl`, `casinohe`, `casinobd`, `casinowh`; pictures `3d/docs/qa/casino-*`.

**The lottery (lottery, ci/lottery — the owner 2026-12-04: "Maybe lottery tickets now that the game is 18+"):** 🎟️ the
**Tri-State Mazel Lottery** (a parody: its own name, games and slogan), `features/lottery/`. **Where:** a lotto machine
(one merged mesh + a canvas screen that shows last night's numbers — or OUT OF ORDER / CLOSED) beside each town's makolet
counter (via `ctx.town.spot("makolet")`) and Midwood's ☕ 24 HR Gas & Gossip (found in `ctx.storefronts`, read only); its
✋ is a useit `addUse` (nothing in shops / carcare changed). ✋ → the machine's card (a foot script): 🪙 four scratch-offs
(Gefilte Gold 2 · Find the Kugel 5 · Mazel Millions 20 · Alternate Side Parking 50 — returns 70 / 71 / 66 / 69 %),
🌙 a **Kvetch 5** quick pick (10; five of 1–32, drawn once a real day at 9 PM New York time — `clock.js`; the numbers
are a hash of that date, so every player and friend sees the same draw, and quick pick means knowing them can't help;
return 50.8 %), scratch a card kept in her bag, check her Kvetch 5 tickets. **The scratch card** (`scratch.js`): the
PRINT (`odds.js › layout(game, prize, seed)` — pure, the same card for the same ticket) under a SILVER canvas that
really comes off — a finger / the mouse; the 🪙 coin on the left stick + hold ✕; arrows + hold Space; □ / C scratches it
all; flakes (a fixed pool), a scratchy hiss, a little rumble; a spot shows once ~60 % of it is clear; the result is ON
the card. **The rules (golden rule 5's casino exception):** `purse.js` — the price leaves the wallet first, then the
outcome (a prize / her numbers) is drawn with crypto and SAVED with the ticket (3D save `lottery`); the device ledger
`localStorage.luluLottoLedger` {id, seq, net} re-applies tickets an older save code would undo; never below 0. Small
wins are paid at a machine; a prize ≥ 500 waits for 🏛️ City Hall's Taxes window (`claim.js`, a hook on
`ctx.cityhall.windows.taxes`, prio 20), which keeps a 10 % "processing fee". **📱** 💬 Messages › 🎟️ Lotto tickets
(`phone.js`, a pinned row): the countdown, her numbers, ▶ watch the last draw (the balls pop one by one; her matches
light up) — watching never pays. Behind `ctx.adult` (off: machines OUT OF ORDER, nothing sold, no 📱 row); closed on
Shabbos / Yom Tov; nothing in Dina's mode. Every number in `features/lottery/data.js`. Test `lottery`.

**City hall (cityhall, ci/cityhall — roadmap 17: "a town that governs (badly)"):** 🏛️ the owner: "Taxes. Banks. Annoying
government regulation. Mayor. Protests… more corruption. More immersion." `features/cityhall/`, landed in stages.
**Stage 1 — the building + the mayors.** The building is TOWN DATA: `uses.cityhall` = `cityhallUse(town, { with })`
(`place.js`, like shops' `dealerUse`) — Lakewood City Hall on Minivan Way (block 3,2 n, next door to the precinct + court),
Midwood Borough Hall on Avenue K (block 2,2 s, across from them), a plain house either side; the face's old houses are
gone (realestate's `migrate` / `compensate` handle any home that was bought there). The model `cityhall_hall` is CODE-BUILT
(`models.js`, registered into `models` when the town file imports `place.js`; merged by kit.js like any Blender model:
~0 draw calls, ~1.5k triangles, tints by material name Walls / Trim / Roof / Accent): a columned portico + pediment
(the town's atlas sign on the frieze), steps, a clock tower stuck at ten to five with a little dome, two flagpoles,
benches, planters and the mayor's statue of himself. `T.spots.cityhall` is the door; 📍 Nearby lists it (openworld
`SPOT_NAMES`); heist/bank.js `TOWN_INTERIORS` keeps the room in town. **Walking in** (`index.js`, the Places pattern):
✋ 🏛️ ENTER CITY HALL at the door (warmed from 24 m → a soft cut), not in a chase / a party outside Free Roam / a robbery;
out by the same door. **The room** (`lobby.js`, interiors engine `cityhall` on `homesKit` + boxes, `rooms.js`): three
dollhouse rooms — the MAYOR'S OFFICE (desk between two flags, his self-portrait, the giant scissors; the mayor himself
unless `mayorIn()` is false: out cutting a ribbon, or lunch 12–13), the LOBBY (the take-a-number machine: her number
`S.ticket` goes up, NOW SERVING stays 37 — now and then it flicks to 38 and straight back; two benches of people waiting
since Chanukah; the notice board; the mayor's poster; his secretary), the WINDOWS (PERMITS · TAXES · COMPLAINTS — one is
always BACK IN 5 MINUTES: `closedWindow()` = the hour mod 3). Later stages hang a window's real business on
`ctx.cityhall.windows[id] = async (rt, who, clerkName) → handled`. **The mayors** (fictional; no party, no real-world
politics): Lakewood's Mayor Fishel Kugelman (ribbon-cutter-in-chief), Midwood's Mayor Hershel Pickleman (nobody else ran)
— lines in `data.js` `MAYOR`. **Ribbon cuttings** (`ribbon.js`): on foot in a town, now and then (≤ 2 a run, gap
150–260 s, `ctx.enabled("cityhall")`), 22–40 m up her sidewalk: two posts + a red ribbon, the absurd thing (a pothole, a
bench, a speed bump, a meter / a trash can, a hydrant, a crosswalk, a bike rack — one baked mesh), the mayor with giant
scissors + three onlookers; his speech → *SNIP* → polite clapping; ✋ before the snip: 🎀 hold the ribbon / 📸 a photo /
walk on. Bubbles only (the pop-up budget), nothing pays. Events `cityhall:enter` {town}, `cityhall:mayor` {town, ask},
`cityhall:complaint` {about}, `cityhall:ribbon` {phase, what, town, held}; stats `cityhallVisits`, `cityhallTickets`,
`cityhallComplaints`, `cityhallSelfies`, `cityhallRibbonsHeld`, `cityhallRibbonPhotos`. Save `store("cityhall")` (3D only).
`ctx.cityhall` = `{ spot, enter, mayorIn, closedWindow, here, mayor(town), ribbon, windows, tax, fees, contactRender, permits,
inspect, protest, story, debug }`. Later stages extend the room through `addWindowHook(id, fn, prio, offer)` (`offer(rt)` → the label of what the hook has for her right now, or null: two or more → the window ASKS what she needs and runs the one she picks with `{ picked: true }`, so nothing she owes stands in front of what she came for — AGENTS.md golden rule 13, test `windowmenu`) / `WIN_LABELS` /
`LOBBY_BUILDERS` / `MAYOR_LINES` (lobby.js) and the phone contact through `CONTACT_EXTRAS` (pay.js).
**Stage 2 — property tax, silly fees, the lien** (`tax.js`, `fees.js`, `pay.js`, `court.js`; numbers in `data.js` › `TAX`,
`FEES`, `FEE_CAP`, `FEE_TUNE`). ONE ledger (`S.ledger.bills`: kind `tax` · `fee` · `lien`) and its own played-day clock: a new
device day (real estate's `today()`, so its test CLOCK moves both) becomes a PLAYED day only once she's out in the world
(`taxTick`, ~2 Hz, `playing` / `footRun`, Cruise / Story, no dialog) — days away never happen, the first day only starts the
clock. Each played day: tax = 0.2 % of each home's listed `price` (stable, mortgage or not; else what she paid / `valueOf`; not `seized` / `lost`),
≤ 50 a day across all homes (scaled down), and unpaid tax stops growing at 7 days' worth; every tax line is mirrored on real
estate's per-home list (`addBill` with a `ref`, `payBill` when settled). NOTHING is taken by itself: she pays at the TAXES
window (`addWindowHook("taxes")`: what she owes → 💰 pay it all / pay what I can → ✍️ Pay — two presses) or from 📞 Phone ›
🏛️ City Hall (`ctx.community.addContact`, the phone stays 9 apps: the bills + two taps) — whole bills oldest first, only
what the wallet has, never below 0. Late (oldest unpaid tax): 3 played days → a stern letter (📱 Messages › City Hall), 6 →
the LIEN ("on your mailbox flag") + a 10-coin lien fee + a case on that town's Courtroom 2B docket (`court.js`,
`ctx.civic.courts.addCase` — the Town Attorney, three silly defences; `LIEN_COURT.win` 50 %: won = the fee waived + the lien
lifted, lost = she pays now, only what she has); everything paid lifts it. Tax NEVER touches who owns a home (real estate's
server-side Abandoned Kugel Ordinance is the only thing that does). **Fees** (`fees.js`): 🔊 loud-honk surcharge (6 honks in
30 s in town) · 🚒 parking near a hydrant (in spirit) (out of her car in town, 30 %) · 🪑 porch-sitting licence (a played day
she owns a home, 40 %) · 📣 complaint filing fee · 📋 inspection finding (stage 3) — each kind once a real day, ≤ 10 a real day
in all, posted quietly to the inbox (`ctx.phone.inbox.post`, no pop-up), expired after 7 played days unpaid. Events
`cityhall:bill` / `cityhall:day` / `cityhall:paid` / `cityhall:letter` / `cityhall:lien` {phase: filed | won | lost | lifted}.
**Stage 3 — permits + the inspector** (`permits.js`, `inspect.js`). Nothing ever WAITS for a permit: a tenant moving into one
of her homes (`realestate:tenant` {phase: "in"}) or a bought change outside her family house (`decor:place` {bought} on
door / porch / mailbox / lawn) → a quiet 📝 note → the errand: PERMITS (the form "in triplicate": two silly questions) →
the stamp at TAXES (or COMPLAINTS when Taxes is "back in 5 minutes") → PERMITS: PERMIT GRANTED (free; one must-see banner).
While a form waits, Permits is never the closed window. The windows' labels say what's next (`WIN_LABELS`). **The
inspector** is crime's Inspector Pinchas (`ctx.crime.corruption.who("pinchas").mood`: `gone` → Inspector Pnina, by the
book; `nervous` → "everything's fine!" and off; bribed / partner / a past donation → a wink): once a real day, walking within
30 m of one of her homes in a town (solo or with friends out in the world), 60 % (always while that home waits on a permit) he's on the front path with an
absurd finding → ✋ 📄 show the permit (granted → he leaves) · 🙄 write it up (a finding fee on the ledger) · 🍩 a
"donation" (3 coins if she has them → no finding; `cityhall:corrupt` {who: "pinchas", act: "donation"}) · 👋 walk away.
Once a run he's inspecting the pizza shop / makolet / bakery as she walks past (bubbles only).
**Stage 4 — protests** (`protest.js`, `PROTESTS` / `PROTEST_HOURS`). In a town's protest hours (Lakewood 10–13, 15–19 ·
Midwood 11–14, 16–20, the device clock) a picket line of 9 walks a loop on the sidewalk by city hall (or the pizza shop, for
the sauce) — homes' instanced rigs + one InstancedMesh per slogan + one for the sticks (≈ +12 draw calls in view). The topic
follows the real day: the crooked eruv wire · the pizza shop's new sauce · alternate-side parking · the Kugel Ordinance ·
double strollers; the day she got the loud-honk surcharge it's HER honking (a marcher points). Chants pass down the line in
bubbles (`H.bubbleOk`); ✋ 🪧 THE PROTEST: join in → a 4-beat rhythm chant (foot's `script`: ✕ while each word is lit) → the
crowd's verdict · what's it about? · walk on; honking near it → "HONK IF YOU AGREE!". Nothing pays.
Never real-world politics, never a real group.
**Between friends + solid** (`sync.js`, `show.js`; ci/protest-sync, 2026-12-16). `sync.mode()` = "party" (friends in a group out
in the world: the group's clock) · "world" (online, no group: the world clock) · "" (solo / a party game: as before). On a
shared clock the picket line's place on its loop is `clock mod (100 loops)` — the same spot on every screen — and its hours follow
the shared sky. Friends in the same town agree on ONE topic: each publishes its own on its update (`d.x.chp = [town, topic id,
cheers]`, ~20 bytes, 0 messages); a friend's honking wins, else the lowest player id's (`agreedTopic`; a change holds 1.2 s
before the crowd is rebuilt). A friend's chant / honk bumps `cheers` → my crowd cheers. Old copies send nothing and keep their
own crowd. Strangers online share the clock (the place on the loop); their topic is each one's own day (her honking / the
struck edicts are her save). The crowd is SOFT-SOLID: on foot `footBump` pushes her out of the marchers after her step each frame
(below 1.6 m — she can hop over; a marcher hops aside + a line, `PROTEST_LINES.bump`), in the car `carBump` slows her to 2.5 m/s and nudges
the car out (`PROTEST_LINES.carBump`). Nobody is hurt or knocked down. **Her business, shown** (`show.js`): the inspector at
her home / a shop and her paving crew run with friends out in the world too (`sync.groupOk`; never in a party game) and ride
on her update — friends: `d.x.chi = [town, ≤ 3 × (code, x×10, z×10, h×100)]` (1 Pinchas · 2 Pnina · 3 the crew); a friend in
the same town draws the inspector as a person and builds the same crew set (`story.js` › `crewSet`; not twice when her own
crew is out); strangers: `ctx.mp.showMine("ch_pinchas" / "ch_pnina" / "ch_crew")`. The ✋, the fee, the cut stay hers. Test
`protestsync` (two copies on the local relay).
**Stage 5 — the corruption thread** (`story.js`, `STORY` / `STORY_PAY`), one story per town: SHMULY THE EXPEDITER on a
folding chair in the lobby (`LOBBY_BUILDERS`) — with a form waiting, 5 coins and it's "stamped" (a sink) → the NOTICE BOARD's
"PAVING CONTRACT AWARDED: <firm>. Number of bids: 1." starts it → from then the brother-in-law's crew is repaving the smooth
street in front of city hall (solo or with friends out in the world — a friend sees it): ✋ 📸 a photo (evidence) · 🤝 a cut (+6 once per town; 15 % an Internal Affairs sting →
`ctx.law.arrest(["BRIBING A PUBLIC SERVANT (MINOR)"])`, crime's charge) · walk on → the photo in 📞 City Hall
(`CONTACT_EXTRAS`): 📰 the local paper (+10) / 🕵️ Internal Affairs (+10) → exposed: the crew gone, the mayor sheepish
(`MAYOR_LINES`) · 💰 sell it back (+6) → the mayor friendly. Every payout once per town, ≤ 15 a real day; `cityhall:corrupt`
{who, act}, `cityhall:story` {town, step, how}, `ctx.memory.remember("cityhall", …)`.
**Roadmap 31 — Midwood's new mayor** (`mayor.js`; owner 2026-11-27). The owner asked for a parody of a real politician
written as an enemy of Jews; the agents declined THAT part (a real, identifiable person is not written as persecuting a
community, and no edict is aimed at one) and the coordinator told the owner. What's built is a communist-wannabe planner,
POLICY satire only. His name is ONE constant (`data.js` › `MIDWOOD_MAYOR`, "Mayor Marxdani" — the owner asked for a name that
rhymes with a real mayor's; the pun is on politics, never on the person or where a name comes from); a generic young
politician in a suit; no religion / ethnicity / looks, no real party or quotes, nobody singled out. Pickleman
lost by 3 votes: his pickle stand on the sidewalk outside Borough Hall (✋ 🥒 PICKLEMAN'S RECOUNT, lines only). `EDICTS`
(10, every one landing on EVERYONE equally: the People's Grocery's one cabbage, free buses that never come, the rent freeze
that froze the boilers, a Five-Year Plan for one pothole, one People's Kugel Kitchen, Avenue K-for-Kollective, the People's
Bench, a ticket quota, one umbrella per block, the People's Loaf) — `todayEdict()` by the real day, skipping struck ones —
drive Midwood's protest topic (protest.js asks `edictTopic()`), the notice board (`LOBBY_BUILDERS`), a Complaints line
(`COMPLAINT_EXTRAS`, lobby.js), staff eye-rolls, and a Courtroom 2B case per edict (`cityhall:edict:<id>`, priority 5, one
hearing a real day, solo): Lulu speaks for the neighbours and the edict is STRUCK DOWN for good (`S.struck`, event
`cityhall:edict` {phase: "struck"}). Ribbon cuttings in Midwood are "the People's ___"; the paving story's Midwood crew is
"The People's Paving Collective"; Kugelman is delighted by comparison. Nothing pays or charges; no new pop-ups / texts.
`ctx.cityhall.mayor31` = `{ today, topic, strike, addCase, standStart, standStop, MY }`.
**Roadmap 38 — the owner's two requested parodies** (`wrongaddress.js`, `comment.js`, `parodyday.js`; owner 2026-11-27).
These are the owner's REQUESTED EXCEPTIONS to "never real-world politics", agreed with the coordinator before anything was
built, with the guardrails written in: the target is the BEHAVIOUR (blaming a neighbourhood shop for a foreign conflict;
conspiracy thinking at a town meeting), never a people — no ethnic, national or religious markers or costume on anyone, no
flags of any real country, no real chants or slogans, nothing about any war or anyone's suffering, no slurs, no violence
toward anyone, nobody is "the enemy"; the owner's first wording ("make [one side] look foolish") was declined and this
version approved. The App Store risk (Apple's rule on content about religion / national origin; satire is usually allowed)
was flagged to the owner. WHEN (`parodyday.js`, pure functions of the date): `dayOn(kind)` = a hash of the real date (the same
for every friend) below `WRONG_ADDRESS.rate` / `COMMENT_NIGHT.rate` (0.5 each — the owner asked for 5× the proposed 1-in-10),
never on a Friday, Shabbos, Yom Tov or a fast / solemn day (the evening one also never on the eve of one: after sunset it's
that day — `quietDay(date, evening)` reads seasons' `calendar.js`); `onNow` adds the hours (11:30–15:00 · 18:00–21:30);
`PD.force` for tests; 👀 a PREVIEW for one page load (never saved, like seasons' `?season=`): `?parody=address` / `?parody=comment` (or `both`) forces it on whatever the date and the hour, `&day=N` steps through the rotation, `&shop=pizza|bakery|makolet` picks the shop (`fromQuery`). Each day's line-up is a seeded shuffle of the date (`waPlan` / `pcnPlan`), so a week doesn't repeat.
🪧 THE WRONG ADDRESS (Midwood, lunchtime): 4–5 archetypes (the clipboard, the man at every protest, the lady who thought it
was the lunch line, a livestreamer with no viewers, megaphone guy, the sign fixer…) on the sidewalk on one side of today's
shop (Slice of Sinai / the bakery / Yanky's makolet — `shops[].crowd`, the door kept ≥ 2 m clear), homes' instanced rigs +
one sign each (the back of every sign blank — "DOWN WITH (see other side)"); the first sign is their own flyer — "THIS SHOP
SELLS LAND IN ISRAEL", the only place the subject appears; the shopkeeper hands out samples; every `leaveEvery` s near her one
gives up and walks into the shop for lunch, and when the last one goes it's packed up for the day (`WAS.done`). Half the days
a counter-protest table (WE BROUGHT SNACKS) + somebody's Bubbe walking between the two with rugelach. ✋ 🪧: her own rhythm
chant (protest.js's bar: "WHAT DO WE WANT? / A SLICE! / … / LUNCH!"), 💬 a line, 📢 what's it about (the flyer vs. the
shopkeeper: "I sell pizza"), 🛒 buy the shop's thing (its price; never below 0; she never earns), 📸 a picture (a stat); ✋ 🥨
the counter-protest. A honk → an eye-roll. Bubbles near her only; no pop-ups, no texts; no cops. 🎤 PUBLIC COMMENT NIGHT
(Lakewood City Hall, evenings — a `LOBBY_BUILDERS` entry): a mic stand, an agenda easel (ITEM 1: THE POTHOLE ON MINIVAN WAY),
a row of folding chairs; two of three named cranks (Gary, Darlene, Ron) give the "they're taking over" speech and it
collapses under its own evidence; the secretary as clerk ("Sir. The item is the pothole."); the mayor asleep in his office;
their own neighbours (Linda, Tom) sit them down by name ("Gary. The Goldbergs shovelled your driveway all winter. Sit."),
Pothole Phil only talks about the pothole — a normal town with a couple of cranks, never two sides. The meeting runs as
bubbles every `beat` s while she's inside (`rt.every`); ✋ 🎤 her turn (the pothole's dimensions · yield her time to the pothole
· ask Gary about the cholent, only when he's there) → the vote → deferred. No collisions on any of them: the doorway, the
benches and the windows room stay free (she can still pay a ticket). Nothing pays anywhere. `ctx.cityhall.parody` = `{ waPlan,
waStart, waStop, leaveOne, buy, chant, talk, WAS, fill, pcnPlan, mic, CNS, dayOn, onNow, quietDay, PD }`; event
`cityhall:parody` {kind: "wa" | "pcn", phase}; stats `parodyChants`, `parodyBuys`, `parodyPhotos`, `parodyMeetings`, `parodyMic`.
Tests: `cityhall` (stage 1), `cityhall2` (stage 2), `cityhall3` (stages 3–5; `CITYHALL_PART=permits,inspector,protest,story`), `cityhall4` (roadmap 31), `cityhall5` (roadmap 38: a year of day rules, a banned-word scan with a hashed slur list, both scenes).

**Shops (shops, ci/shops): the shop moved into the world** (the owner, 2026-11-20: "the shop button … seems pretty hidden
for the average person … move the shop to places in game"). `features/shops/`: the places you buy things at, one buying
pattern for all of them, and the old 🛒 Shop button turned into directions. **The places are town DATA** like the civic
buildings: a town's `uses.<kind>` with code-built models (`shops/models.js` — boxes with named materials registered straight
into `models[key]`, merged by kit.js like any Blender model: ~0 draw calls). **🚗 Uncle Refael's Pre-Loved Cars**
(`shops/lot.js` › `dealerUse()` → `uses.dealer`; Lakewood: block 0,0 on Route 9 — the first thing on the right driving in;
Midwood: Coney Island Ave between Avenues M and L, its frontage kept free of parked cars by `clearParking`): the showroom
(`shops_dealer`: glass front, a fascia for the town's sign, bunting over the lot, a resting tube guy) + one `with` entry per
car for sale (`shops_lotcar`: a ~330-triangle stand-in for Lulu's convertible tinted Body / BodyLight / BodyDark, its pad and a
price board — a 256 px sign in the town's atlas, `signW`); each car's spot is `lot_<skin>` and its merge is TAGGED (build.js:
a `tag: true` landmark → `T.spots[spot].tag`, its `Fixed_*` nodes stay put) so `dealer.js` can lift it out and stand the REAL
car there while she looks (one real car at a time). **Buying in the world** (`card.js`, decor's picker generalised: the same
`decor-card` / `dp-*` styles): walk up, ✋, a bottom card of tiles for THAT place (the lot: every car, D-pad walks the camera
down the row), the focused one's details above (a car: the 4 stat bars + its flavour line); a press on something free does it,
on something for sale the first press asks "Buy · 150 💰?", the second buys (`wallet.spend` — never below zero; a short wallet
shakes the tile and says how much more), one must-see toast. **`garage/buy.js` is the ONE writer** for every place: the same
shared-save fields the old Shop wrote (cars: `ownedSkins` + `selectedSkin`; items: `missiles` / `pepperSpray` / `shields` /
`distractedUnlocked`; horns: `ownedHorns` + `horn`; decorations: `ownedDecor` + `decor`) — the classic 2D game reads them.
A bought car is her ride at once (like the old Shop): a soft cut and she drives it off the lot from the kerb (her old car
"goes home"); **🔑 TEST DRIVE** (solo, a car she doesn't own, her own car around — `ownCar` parked / ok): a soft cut into it
at the kerb (`ctx.car.setSkin` only — the save is untouched), 60 s (`TEST.secs`) with a HUD line + a light over the lot; it
ends when she stops at the lot, gets out, the time's up (a soft cut: on her feet at the lot, her own car at the kerb out front —
`foot.start("droveOff")`, places' `kerbAt`), leaves town (swapped back where she is) or a scene takes over (an arrest, a
knock-out: swapped back at once). **🔑 Her garage at home** (`home.js`): cars she owns wait at home — ✋ 🔑 MY CARS by the
garage door (beside the parked car's rear) → the same card with every car: hers to pick (free: `equipSkin` +
`ctx.foot.repaintCar()` repaints the car in the driveway), the rest dimmed with "at Uncle Refael's". **🛍️ Where to shop**
(`guide.js`; the Garage drawer's item `shop` — same id, order 30 — and the pause menu's tools): every place, what it sells and
where; ✕ on one MARKS it (`store("shops").dest`): openworld's pooled beacon (key `shopsDest`) + one `day-chip`-style HUD line —
over the door in a town that has it, over the next exit into such a town on the highway, over the garage door at home; it
clears when she gets there. **🛒 The makolet** (`counter.js`; town data `uses.makolet`: Lakewood ZISSY'S MAKOLET & PHARMACY on Main St
— block 1,2, a `town_shop` between two others; Midwood YANKY'S 24-HOUR MAKOLET on Avenue J — block 0,2, a `town_mw_store`):
✋ at the door → pepper spray, the bubble shield ("Bubble Wrap for Cars — as seen on TV") and Distracted Mode ("the phone
plan"); the keeper in the doorway, the focused item turning on a crate by the door (garage's item models, loaded when she
walks up). **😈 Shmerel's van** (the black market — Velvel's cousin; cartoon "fireworks"): a dark minivan at the kerb by
Lakewood's construction site on 14th St / outside Midwood's car service on Coney Island Ave (`BLACK.spot`: a town spot + metres
along, that frontage kept clear by `clearParking`) — missiles, the Mega 5-Pack, pepper spray ("the label's in Russian"); the van
and Shmerel are spawned only within 70 m (no collider: the van stands in the parking lane). **✨ Refael's Bling Bay** (`bling.js`;
the dealership's second door — a `with` entry `shops_blingsign`, spot `bling`, pink neon): every horn (focus = hear it) and every
decoration (focus = fitted on a copy of HER car — her paint, `garage/decor.js` `makeDecor` / `attachToModel` — pulled up at the
kerb out front, clear of her parked car); free on what she owns (a horn back on, a decoration on / off). With all three the old
counter is empty (`garage/shop.js` `retireTab` — `cars`, `items`, `bling`; the "shop" state still exists but nothing opens it).
**🍕 Walk-in shops** (`rooms.js`): the pizza shop (Lakewood PIZZA SHMIZZA · Midwood SLICE OF SINAI — the town's `pizza` spot)
and Midwood's bakery (CHALLAH-DAY INN, `bakery`) are interiors (`shopsPizza`, `shopsBakery`) built from boxes on the engine
(model `shops_roomkit`: two empties), warmed within 24 m (a soft cut in and out of the same door): a counter with the brick oven
/ the display case, a menu board, tables, the server, a line of three, someone eating; ✋ lines from all of them. The counter
sells ONE snack a run across every shop (`G.shopsSnack`): a slice 6 💰 / a rugelach 4 💰 that heals one heart — never free,
never a coin source. Both are SHARED rooms (together/rooms.js, one per town) and town interiors (heist/bank.js
`TOWN_INTERIORS`). Ima's list can also ask for milk at the makolet (`shops:makolet`). The makolet itself stays a storefront card.
Ima's list (features/day `ctx.day.addItem`) can say "say hi to Uncle Refael" (`shops:open`) — 15 💰 once a day like every
item. The showroom is solid from the lot too (town data `walls: [w, d]` on a landmark → circles along its front + sides, town/build.js),
the lot is OPEN GROUND inside its block (`ctx.shops.onLot(x, z)` — unstuck + the QA watchdog treat it like Lulu's own lot, and foot's
camera stays over it: `foot/jump.js camClip` stops where the lot ends), and stopping her CAR at the lot says on the prompt line
"get out and walk up to a car". Uncle Refael (npcMan, a dark work jacket — gruff, short, no haggling; the owner renamed him 2026-11-22) stands at the door while she's within 70 m (spawned / dropped — nothing loaded far
away). Events `shops:open` {place, town}, `shops:buy` {kind, id, price}, `shops:car` {id, how}, `shops:test` {id, phase};
stats `shopsVisits`, `shopsTestDrives`, `skinsBought`. Test: `scripts/tests3d/shops.js` (`SHOPS_PART=guide,home,lot,…`).

**The shop kit (ci/shops3: "improved shops in every way").** What every small shop shares is written once in
`shops/kit.js` (+ `shops/goods.js`) and CALLED by the makolet + Shmerel's van (`counter.js`), the pizza shop + the bakery
(`rooms.js`), the storefront walk-ins (`storefronts/room.js`: bell + owner hello / goodbye only) and the clothes shops (bell,
till, the clerk watching). The day's stock: `special(place, ids)` = one good at 20–30 % off, a pure hash of the DATE + the
place (`seasons/calendar.js` now — tests pin it; friends see the same), `KIT.special.max` a day at that price; the weekly
RARE good (`rareOn(place)`: 2 days a week by a hash of the week, 1 a day, then SOLD OUT); a PUNCH CARD per place (`store
("shops3").punch`: 5 paid buys → the next good ≤ `KIT.punch.cap` is free — goods, never coins); hours (`KIT.hours`,
storefronts/hours.js: round the clock, Shabbos / Yom Tov closed — the party's shared day → the ✋ says CLOSED); `bell()` /
`till()`; the keeper (`react(person, place, ev, say, lines)` — a line + a GESTURE for enter / buy / free / poor / special /
sold / bye / nothing; `watch()` turns him to her). `goodsTiles(place, opts)` makes the one buy card's tiles (card.js now
takes a price FUNCTION, `was` (struck through), `chip`, `does` / `has` / `joke`, `try` → one 🎧 Try button, `onPoor`,
`onClose(bought)`); `buyGood` pays through garage/buy.js (`buyItem(id, { price })` / `buyExtra`) and gives what a GOODS row
says (`perk` → `ctx.perks.give`, `heal` once a run, `missiles`). `goods.js › shelf()` stands every good IN the world with a
canvas price tag (yellow = special, red = can't afford, SOLD OUT, ✓ YOURS, 🎟️ FREE) — on a table by the makolet's door /
the van's side door while she's near on foot, on the pizza / bakery counter (each good its own ✋ → the card on it). Every
number + line: `shops/data.js` › `GOODS`, `ITEM_DOES`, `STOCK`, `KIT`. Events `shops:keeper` {place, ev}, `shops:good`
{place, id, price, free, special}. Test `shops3`.

**🤏 Pocket it (ci/freedom, golden rule 14 — `shops/lift.js`).** A good on the makolet's / Shmerel's table can be TAKEN, not
only bought: "🤏 Pocket it" on the card (`lift.buttons(host)` → the host's `openCard` buttons; a sly plum button, never the
shop's pink) → the card closes, a staged beat (`ctx.foot.script`, its own shot: her + the table + the keeper, above the kerb's
parked cars): she turns, reaches (`F.lulu.act("reach")` + `ctx.foot.pose(12)` — friends see the reach, 0 messages), the good
leaves its spot, she whistles. The keeper sees it with `chance(place)` = `LIFT.watch[place]` + how alert she has made him
(`store("shopsLift").watch`: + `after` / `seenAfter` per lift, − `calm` per played day, − `lowkey` while the 🕶️ boost is on),
clamped to `LIFT.min … LIFT.max` — a risk every time, never a free source. NOT SEEN → hers at once (`garage/buy.js ›
giveItem` / `kit.applyGood` — the same effects as the till), he notices once she has walked off. SEEN → he points and shouts
(`own: true`), a cop on foot comes from `LIFT.copFrom` m down the street (`ctx.foot.startChase(from, { charges:
["SHOPLIFTING"] })`; no foot chase possible → `ctx.law.callIn`); the good is hers only if she gets away (caught → evidence,
back on the table); she OWES the shop the good's price — `kit.BLOCK` makes `buyGood` refuse with `why: "owes"` and the keeper
SAYS so (golden rule 13), "💸 Pay for the … · N" is on his card (`settle(place)`: exactly the price, once), her punch card
there is torn up. SHOPLIFTING joins law's court tables at boot (dialogue · defence · the judge, weight 1 — under BANK HEIST,
like homes' BURGLARY). Word: `ctx.react.did("shoplift", { crooked: 1 }, [], seen ? "trade" : "")`. Events `shops:lift`
{place, id, seen} · `shops:liftEnd` {place, id, kept} · `shops:settle` {place, id, price}; stats `shopsLifted`,
`shopsLiftedSeen`. Numbers + lines: `shops/data.js › LIFT`. Multiplayer: the reach (pose 12) + the chasing cop
(crime/show.js) are what others see; the keeper's debt is hers. **In a ROOM** (`liftInRoom(rt, { place, gd, keeper, name,
slot })` — the pizza shop + the bakery, rooms.js; any shop room on the interiors engine, e.g. Kumquat's flagship store): the
same reach / odds / debt; seen, the server points and stands between her and the door — 💸 pay for it (the price, hers,
nothing owed) · ↩️ put it back · 🏃 run for it (she owes the shop; `RUN.outside` → a foot chase with SHOPLIFTING just past
her as she steps out). Test `shoplift`.

**🔑 Keep driving (ci/freedom, golden rule 14 — `shops/dealer.js` › the test drive).** Time's up within `TEST.near` m of the
lot → Yossi takes the keys, as before. Anywhere else the car does NOT swap back by itself: `overdue()` — Refael texts (📱,
`REFAEL.overdue`), the chip turns to "Overdue · N s"; `TEST.grace` s later (or at once if she leaves town with it) `stolen(why)`
— Refael texts again, `ctx.law.callIn("GRAND THEFT AUTO")` (law's 📞 REPORTED: a cruiser looks for the car she's in; a new
look / another car drops it — law's own rules), `ctx.connect.did("testwreck", { why: "stolen" })` (Refael's greet row: no test
drive that day, in his words), `ctx.react.did("testcar", { crooked: 2 })`; the chip says 🔥 Hot car. Overdue / hot, getting
out leaves the car where she parked it (no swap); it ends when she brings it back to the lot (`endTest("back")` — Refael
calls the police back, `law.clearHeat`, unless a chase is on), a cop gets her / a wreck / a new run (`abort` → his car goes
back). Never hers: nothing is bought or sold, and the activity lock (`ctx.addActivity("testdrive")`) lets go once it's hot.
Events `shops:test` {phase: overdue · stolen {why: overdue · left}}; stat `shopsTestStolen`. Test `shops` (step "test").
🔧 **The chop shop** (golden rule 5 › Corruption may pay): once it's hot, Velvel's shack (`underworld/mechanic.js › rideNow`
asks `ctx.shops.hotCar()`) takes it like any "borrowed" car — `chopPay(n)` = `TEST.chop` × `chopDecay`ⁿ for the n-th of
Refael's cars (≈ 225 over a lifetime; at 0 he doesn't want it), the call-in odds `chopReport` + `chopRisk`·n (≤ `chopMax`);
`ctx.shops.chopped()` ends the drive ("chopped": his car is parts, her own car comes round), Refael texts, connect's
`testwreck` {why: chopped}, `react.did("chopcar")`. Stat `shopsTestChopped`; save `store("shopsChop").n`.
The same for the 🔑 VALET (`earn/valet.js › stolen`): past `VALET.lose` from the hall she is still driving the guest's car —
the captain texts, `ctx.law.callIn("GRAND THEFT AUTO")`, no pay, `react.did("valetcar")`, and his podium won't hand her keys
for 12 real hours (`bannedLine()`, said at the podium); the night's cap is his line too (`VALET.full`). Test `earnvalet`.
The dealers' test drives (dealers/drive.js) work the same way: kept past the Lookout, the car is called in as stolen.

**🚪 Duck into a shop (ci/freedom, golden rule 14 — `storefronts/refuge.js`).** A cop on foot after her used to shut every
shop door ("Not with the police right behind her!"). Now ✋ at an OPEN one-joke shop (label "… — DUCK IN?") brings its OWNER
to the doorway (`spawnPerson` from the shop's `who`, a gesture, a line `own: true`). `hider(front)`: today's mood of that shop
= `seed("refuge|id|date") < REFUGE.soft` + `trusted` − `crooked` per level of react's street facts. A hider names
`REFUGE.price` ("for my nerves"); a second ✋ within `REFUGE.window` s pays (`wallet.spend`, never below 0 — can't pay → "No
money? OUT!") → `ctx.foot.dropChase()` + into the room as always (`enter`) + `react.did("hid")`; `REFUGE.waits` of the time
the cop saw her: when she walks back out he's there (`waitedTick` → `ctx.foot.startChase` from 7 m off the door, the SAME
charges). Not a hider: a point, "NOT in MY shop! OUT!", the door rattles, the chase goes on. A player's CLAIMED shop keeps
its door shut to a chase (another player's property). Events `storefronts:refuge` {id, ev: offer · out · hid · waited};
stat `refugeHid`. Multiplayer: friends see her at the door + the chasing cop (crime/show.js); the owner is her scene. Test
`storefrontrefuge`.

**🔔 After hours (ci/freedom — `storefronts/afterhours.js`).** A CLOSED shop (never on Shabbos / Yom Tov: `holyNow()` → the old sign
only): the first ✋ is the sign + the rattle as before; the label turns "🔔 KNOCK — <shop>"; a second ✋ knocks (three raps, the
rattle) and the owner upstairs answers from the window (a bubble above the door): `opens(front)` = today's mood (`seed("knock|id|
date") < KNOCK.soft`) → "Fine, FINE… {fee} for the trouble" and "💸 COME IN — 10" (a third ✋ within `KNOCK.window` s pays
`KNOCK.fee` → `enter(front, { after: true })`), or "WE'RE CLOSED!". Events `storefronts:knock` {id, ev: open · no · in}; stat
`afterHours`. Test `storefrontrefuge` (section 5).

**🚪 In through the back (ci/freedom — `storefronts/backdoor.js`; split with ci/robbery: this is the WAY IN, they own what is
taken).** A CLOSED shop (never on Shabbos / Yom Tov) has a second ✋ beside its front (`backAt(front)`: past its edge along
the street) — "🚪 TRY THE BACK". The beat (`ctx.foot.script`, 1.3 s): the reach (pose 12 for friends), the jiggle, the click.
The ALARM: `BACK.alarm` + `BACK.more` × her recent break-ins (`store("storefrontsBack").n`, − a little a played day) −
`BACK.quiet` for a shop whose owner is a soft touch today (afterhours' `opens`), clamped `BACK.min … BACK.max`. Inside: the
storefront room DARK (`enter(front, { after, dark })` → room.js `CUR.dark`: no owner, no bell, the lights down, a night
vignette right after the canvas, `DARK_HOOKS`). The alarm rang → when she steps out a cop is on the step (`ctx.foot.startChase`
with BURGLARY (BREAKING & ENTERING) — homes' charge, court has its lines). THE HOOK (`ctx.storefronts.breakIn`): `inside()` →
{ id, town, shop, alarm, since, rt } | null · `onEnter(fn(rt, info))` (the till / back office / safe — ci/robbery) · `alarm(why)`
(trip it from inside) · `backAt(front)`; events `storefronts:breakin` {id, phase: in · alarm · out · caught}; stat `breakIns`.
Test `storefrontrefuge` (section 6).

**🗝️ The world says no, part 2 (ci/freedom — one pattern: a PERSON asks first (never a cost), then a price / a bluff / a
sneak / a paper that can go wrong; Shabbos + Yom Tov: only the person's plain line).** HOTEL (`hotel/gates.js`, `GATES`):
Lou at the jet's stairs after dark (`board()` → `louStairs`: the ask, then a tip for `GATES.window` s; `louSoft` = a stable
nightly mood) + the 🤫 sneak spot (`sneakPos`, `louSneak`: odds grow per try, caught → walked down + `louBar` for the day);
Bernie at the pool lift (`liftGate`: rt.choose never mind · bluff · tip; a failed bluff → `leaveTube` + `liftBar`); a guest's
door (`lockGate`: Doris's line, then TRY THE LOCK → security = TRESPASSING + walked out, or a stranger's room = perks'
hideout when wanted). BANK (`bank/file.js`, `FILE`): `cards.js › offerAt` hands the Onyx's "age" to `onyxAge` (the file read,
Bubbe, Shmerel's doctored file → `audit()` on `bank:day`); `loans.js › quotes` reads `floor()` (Bubbe on the paper = the
worst tier); `bubbeCheck()` on `bank:day` / a missed payment pays what's due from HER account and burns the cosign. DMV
(`licence.js › forge / unforge / certOdds`, `office.js › certificate`, a law `EVENT_HOOKS` row in `dmv/index.js`). GATE 18
(`abroad/stowaway.js` through the terminal's addBuilder — features/airport untouched). Tests `hotelfreedom`, `bankfile`,
`dmvcert`, `abroadstow`. THE SMALL LINES (landing D, test `freedomlines`): the appeal's clerk (`playershops/hearing.js › hurry`,
`APPEAL`), Shmerel's resale certificate at Feldman's (`depot.js`, `RESALE`; the depot's API now has `S` + `today`),
Courtroom 2B's bailiff (`places/lobby.js › lockedDoors`, `GALLERY`), 🔔 KNOCK + `DOOR_NO` for a door with no inside
(`foot/index.js`), Dvorah / the Fixer / the attendant speak (and `parking › clockHot` calls in a car that isn't hers),
a second lay-low (`perks/jfk.js`, `LAYLOW2`), the caps said by Hillel, the sergeant, the crew boss, the cashier, Refael.

**The Parking Challenge on a lot** (`features/parking`, ci/parkinglot; the owner, 2026-11-22: "I want one main world and that's
it… parking challenge should move to a lot"). No separate scene any more (the old roadside lot set, its sky, the zoom-in and the
white flash are gone; `parkingEnd` is gone). **The course** (`course.js`): one in every rest area, in the open corner of the truck
lot beside Mendel's garage — rest-area coords u 148.65…168, d 41.6…66: the kerb along the garage's side, the bay row, a 14 m
lane out to the semis, bollards at the lot's edge (the closed end), and at the open end by the lamp the attendant (npcMan +
a clipboard, spawned within 150 m) beside his 🅿️ booth, a painted START box and a sign. A course has its own flat frame: local
X along the kerb, Z away from it, laid out in the 2D game's lot pixels (`lot.js`: X = (x − 240) / 17, Z = (y − 150) / 17) — so
every level's bay, parked cars and numbers are the 2D ones; `toWorld` / `toLocal` / `hWorld` turn it by the highway's heading.
The static course is merged by material into the highway chunk that holds its middle (~10 draw calls, its bollards / booth /
sign posts are chunk colliders). **Starting**: pull into the START box and stop (unlocked: the level starts — no button; locked:
hold ✕ to spend the 1,000 💰, once); foot's "get out & walk" stands down there. The booth's ✋ (on foot) unlocks + marks, the 📱 💼
Jobs card marks (a beacon `parkDest`), neither moves her. **A level** (state `parking`, `driving: true` — `updateDriving` with
`lotCtl()`: 2D's governor 4 / 2.5 m/s, reverse from a stop, gas while rolling back brakes; her real car, the world and its traffic
going on round her; the lot itself is closed to other cars): the crew sets out the level in a group turned with the course (the
parked cars — real clones, dents on their bodywork —, the security cameras on the sidewalk with their lasers, a cone in the bay
4+, a stray shopping cart 6+, a pedestrian 5+ who waits for her and then steps round, cars cutting through from the gap between
the semis 7+ who stop for her, Sasquatch on the sidewalk at 10), popping in with a puff; the attendant whistles. Scoring exactly
2D (★★★ no contact · ★★ no car touched · ★ dinged; level × 25 + 15/★; a hard hit / the pedestrian / a car cutting through /
the clock → CRASH, −1 of 3 lives, the grandpa). **Between levels no card**: the attendant holds up a board (a sprite: the stars +
coins / CRASH) + one toast, and she pulls out into the lane and stops (a beacon) — the crew re-sets the course round her for
the next level (the START box is for level 1). After 10 / the last life: the board shows the run + one line, and she's in `playing` again. Driving out of the course or
❚❚ › Leave the Parking Challenge ends it. HUD: one chip in the left slot (`.day-chip.park-chip`: LVL · ♥ · ★ · 💰 · ⏱ + the level
name; 📝 Ima's list steps aside while she parks — `body.park-on`), the level's name (a moment) / the hints / HOLD STILL TO PARK
on the prompt line, the red low-time vignette and bump flash (`hud.js`). 🎥 cycles Lot cam (higher + further back, eased behind her heading, reversing doesn't swing it) · Overhead (her
+ the bay, the kerb at the top, like 2D) · Chase (the regular camera). The weekly quest `parks3` counts the course's parks.
**The roadside pull-over is retired** (the highway has no kerb to park at and its lanes can't be closed while she manoeuvres;
stopping on the shoulder still gets her out and walking) — with it the Shared Road party lot (`pose()` → null). Ads: there's no
card, so no ad. Test: `scripts/tests3d/parking.js` (`PARKING_PART=basic,levels,layouts`; `debug.autopark()` — a real reverse
parallel park with the car's physics, both directions, and the pull-out between levels — parks all ten levels).
**Stage 2 (ci/parkinglot2):** 🏘️ **a course in town** — `course.js` › `TOWN_LOTS` (Midwood's municipal lot on E 8th St:
the town data's EMPTY `uses.parkLot`, 26 × 20 m). The same course + levels in the same local frame, its O / φ from the lot's
spot (local +Z = toward the street; the kerb + bollards at the lot's back, the lane's far edge at the verge, out onto the
sidewalk = out of the course); only the dressing differs (`TOWN_COURSE`: an asphalt pad, the booth on the back sidewalk,
the sign facing the street, no carts). Built into the scene on `town:enter` (a 1 s check besides), dropped on `town:leave`;
its solids go into the town once per town copy (`ctx.town.addCollider`); key `"<town>:<x>:<z>"`. The `parking` state may
play in town (`ctx.town.allowState("parking")`); cars cutting through come off the street and go back out to it.
🔑 **Valet for Uncle Refael** (`refael.js`, every number in `RV`): in a town with his lot (`spot("dealer")`) AND a course lot,
on foot near his kerb a trade-in waits (`kerbAt(dealer, RV.ahead)`; a `showMine` puppet `refael_tradein` for strangers) → ✋
PARK IT FOR UNCLE REFAEL → `ctx.foot.hopInto` (his car, not a crime; her own stays put) → a chip + a beacon + a painted bay
on the municipal lot's lane, far side (`RV.bay`) → stopped in it: ★ / ★★ / ★★★ by distance + heading either way along it
(`RV.neat`) → `RV.pay` through earn's `payJob` (the day's first-job bonus, earn's ledger key `rf`) → back on foot. `RV.cap` a
real day; > `RV.lose` from the bay = he takes the keys back. 👯 **Friends** (`friends.js`): with friends in HER world (the
group's 🌍 Free Roam, party `lightRoam` — `roamFriends()`; a party game still keeps the course shut) she may run the
course; her update carries `d.x.pk` = [course key, level, stars, lives, best today, on-course] — friends' START box on
that course waits ("<name>'s turn"), their attendant calls her level, her level's two bay cars are drawn on their course
(scenery), the group's best today (`bestLine()`) is on the chip + the end toast. party/index.js › `publish` sends her pose
(mode 3) while she parks with friends, so they watch her car. Strangers see the two cars as `showMine("park_car")`.
Client only; nothing new on the relay; nobody's coins move. Test `parkinglot2` (`PARKINGLOT2_PART=town,refael,friends`).

**Car dealerships off the highway** (`features/dealers`, ci/dealers; the owner, 2026-11-27: "a car dealership for real good
luxury cars somewhere near the highway … a sales man and with real negotiating and upselling packages. And real luxuries for
certain cars"). Both stand at **lap metre 800** (`data.js` › `LAP_M`), once a lap, the same place for every friend.
**Mazelati of Monsey** ("hand-built in Monsey, Italy"): a `world/places.js` pull-off on the right (d 30; `reserve` 766–834,
`paved` 2 for the forecourt), a code-built glass showroom (`models.js` › `dealers_mazelati`: one merged vertex-coloured
mesh + the glass + the fascia; `SHOW` = its layout), four cars on pedestals out front (real car clones + the kit, spawned
only within ~110 m of her — `index.js`; `showcar.js`: a car on show is baked into ~4 meshes, `show.dress(fn)` repaints the real
parts and bakes again: 824 → 325 draws at Tushla, 836 → 355 at Mazelati on MEDIUM) and Sal Mazel. **The lots are places**
(ci/polish-road 2026-12-23, test `dealerslot`): both showrooms are furnished (the "Inside" mesh) behind sliding doors (`lot.js`:
walls with a doorway, `doors`, `inLot`); Sal walks (`sal.js`): out to meet her with a line about what she drove up in (`cameAs`,
`SAL.came`), a word by each thing (`SAL.floor`), ✋ an espresso, ✋ the engine. **The test drive** (`drive.js`, both lots, `TRIP`): from
Sal's menu / the tablet, up to the Lookout (lap 2 400) with Sal beside her or the car talking; stop there → talk price or back to the
lot; a bump = 100 coins; a clean one = one more patience in the haggle; 700 m past it + 25 s → called in as stolen (`ctx.law.callIn`).
Her own car stays as the hostage (no car of hers here → no drive). Event `dealers:drive { id, phase, why, clean }`. The cars are new car ids registered at import into
`car.js` › `SKINS` (stats over Uncle Refael's best + `nitro`, `perks`, `kit: "mazelati"`) and `garage/data.js` ›
`SKIN_SHOP` / `SKIN_KEYS` (price, flavour, `where`); `car.js` › `KITS[sk.kit](model, anchors, sk)` hangs a few parts on the
one convertible (a hood ornament, chrome). Old clients don't know the ids and draw the pink car; the classic 2D game falls
back to pink too. On foot: ✋ at a car → THE MAZELATI CARD (`lux.js`; the owner: "the player isn't able to switch between vehicles to compare
stats since it brings up the sales person right away … more luxury"): BROWSE FIRST — ◀ ▶ / LB RB / a swipe flip through
every car on the floor, each stat a big bar with its number out of 10 (`score10`: 0.7 → 0, 1.6 → 10) and a marker + the
difference for the car she drives now, the perks spelled out, the sticker in gold, a dark showroom look (cream + gold, a
serif name); Sal comes in ONLY on its "🤵 Talk to Sal — make an offer" button (or ✋ at Sal) →
**the haggle** (`haggle.js`, the numbers in `data.js` › `HAGGLE`): a counter (−5 / −10 %) meets her halfway and costs his
patience 1, "final offer" (≈ −12 %, floor −15 %) costs 2; out of patience → back to the sticker, take it or leave it ("you
lost the deal, not your coins"); walking toward the door with a counter on the table → "let me talk to my manager" once
(5 % more off, never under the floor). The deal is paid through `garage/buy.js` › `buyCar(id, { price })` (clamped to
85–100 % of the sticker; never below 0). Then **the F&I office**: one card per option her car can still take (they work —
`perks.js`: 🚀 launch control, 🔋 a bigger nitro tank (`ctx.G.nitroTank`, read by `core/driving.js`), 💆 massage seats
(+1 ♥ once a run), 🥂 the fridge (a nitro sip once a run), 🛎️ the concierge horn) and the nonsense (undercoating,
nitrogen, VIN etching, Platinum Peace of Mind — a joke, remembered: `remembered()`), paid with `buyExtra`. The Machatunim
GT's 🅿️ self-park: ❚❚ › "Let the car park itself" in a Parking Challenge level (`ctx.parking.selfPark()`, once a level,
★ and no level bonus). Nothing here pays coins. 3D save `dealers` (options per car, the nonsense, deals / walk-outs).
`ctx.dealers` = { open(id), haggle(id), perks(id), has(k), debug }; events `dealers:haggle` / `dealers:option` /
`dealers:nonsense` / `dealers:perk`. 📱 Map: `ctx.pins.add` (when ci/hud's registry exists). Test: `dealers`.
**Tushla Motors** (stage 2, `ev.js`): across the highway at the same lap metre — a LEFT pull-off (d −30, `reserve` side −1),
reached by crossing the oncoming lanes like any left turn (never driving along them the wrong way). White, minimalist, no
salesmen: a tablet kiosk (✋ the tablet or a car → THE CONFIGURATOR, `config.js` — the owner: "more of a Tesla experience":
one big white screen — the model, then PAINT · WHEELS · INTERIOR · HORN (`data.js` › `EV_CONFIG`; the car on its plinth
wears the choice at once, `applyCfg`), the add-ons (⚡ Full Schlep Driving, 🏠 the home charger when features/fuel is
there), the price updating live; ORDER = a fixed price, two taps (`buyCar` + one `buyExtra` per option, paid once per car,
saved in `DS.evCfg` / `DS.evPaid`; her Tushla wears it — `KITS.tushla` is wrapped); the DELIVERY: the car rolls out of the
showroom by itself + a software-update joke; 🔑 TEST DRIVE from the screen: to the Lookout and back (`drive.js`); 💨 Whoopee Mode is a PG horn)
and the founder, Reb Zev Volt, who posts too much (toasts while she's there). **⚡ Full Schlep Driving** (`schlep.js`, the
numbers in `data.js` › `SUB`): 100 coins per 30 REAL days, "renews in N days"; cancel any time (it runs to the end of
what she paid); at the end it renews once if not cancelled and she has the coins, else it lapses quietly — never a debt
(`buyExtra`). In a Tushla on the highway, the ⚡ AUTO button (an electric car has no nitro, so the NITRO control — the touch button, RB / R1, Shift — is the self-driving switch there: a press flips it, a finger landing on the button counts even when shorter than a frame; ❚❚ › "⚡ Let the car drive" still works, and ❚❚ › "⚡ Subscribe" sells the subscription from the car): a `controls` hook (after `core/driving.js` ›
`autoDrive`) holds a lane of OUR side at the mode's speed — 👵 Bubbe 50 mph / 🙂 Normal / 🌶️ Meshuga at the limit
(`law/data.js` › `SPEED_LIMIT` − 1 mph: a radar never flags it), a gap to the car ahead, overtakes when the next lane is
clear (`traffic.laneFree`). Steer / brake / nitro / handbrake take over; it hands back with a chime for a chase, a work
zone ahead (`roadevents/construction.js` › `zoneAhead`), a 💼 job, a town, getting out, a crash. `ctx.G.selfDriving`
turns off close calls (`core/driving.js`) and style moves (`moves/common.js` › `addMove`). Quirks (a phantom brake…).
**To the 📍 Ping** (`route.js`): with a place pinged (`features/pins`) it TAKES THE EXIT — ~700 m out it builds one
world-space path (the right lane, the taper, the decel lane, the branch to that town — `town/exit.js`'s own layout —
a full STOP at the T, a right turn onto the cross road, on toward town) and a pure-pursuit follower drives it; the attached
town takes over as she rolls up its approach. IN TOWN it plans a route over `town/plan.js`'s graph (a Dijkstra over
crossing × the way she came in: never a U-turn, never the wrong way down a one-way) to the block with the door on her
RIGHT; turns are the town drivers' bezier (`town/cars.js`), the circle is driven round; a full stop at every stop sign
(`town/life.js` never says she ran one, and the +50 for a full stop isn't paid while self-driving); ≤ 24 mph in town
(Ocean Pkwy's camera fires above 35), ≤ 14 in a school zone in school hours (`ctx.cameras.debug.inZone`), slow down a
speed-bump street; it stops for anything in its path (traffic, `LIFE.people` / `geese` / `bikes`, + `route.js` ›
`SOURCES` for any feature's own walkers) and pulls up double-parked beside the door: "📍 You have arrived. Probably."
It hands back when it's lost (off its path 3 times), stuck (9 s behind the same thing), nosed across a street ("point it
down a street first"), or the ping is in another town while she's in this one (it only knows the way IN, for now).
Tunables: `route.js` › `NAV`. 🌶️ MESHUGA really is (the owner, 2026-11-27): `SUB.modes.meshuga` drives `over` the
limit (82 mph on the highway, `town` 38 in town, no school-zone slowdown), tailgates (`gap` 9), cuts in (`cut`: a few
metres behind is enough) and honks (`honk`) — so a speed camera / a trooper can catch it like any speeder (that's the
price; the tablet says "Tushla is not responsible for Meshuga"); Bubbe + Normal stay ticket-proof. ⚡ NO NITRO in an EV
(`SKINS[id].ev` → `ctx.G.evCar`: core/driving.js won't light it, `body.ev-car` hides the bar + the touch button). ⏱️
CRUISE CONTROL on the Mazelatis (`perks.js`): built into the Kvetchtoria, ADAPTIVE on the Machatunim (`acc`: keeps a gap
that grows with speed), a 700-coin F&I option on the others; ❚❚ › Cruise holds her current speed while she steers (she's
driving: everything earns as usual); brake, a hard swerve, a chase, a crash or getting out cancel it. `ctx.dealers.schlep` = { subscribe, cancel, renewCheck,
active(), daysLeft(), engage(), handBack(why), setMode(m), on, mode }; events `dealers:sub` / `dealers:selfdrive` /
`dealers:ev`. Tests move the clock with `ctx.schlepNow`.

**⛽ Fuel + 🔋 charging** (`features/fuel`, ci/fuel; the owner approved the plan 2026-11-27: "a real necessary thing but
doesn't become a huge burden"). EVERY number is in `fuel/data.js`. Step 1 (landed): every car she owns has a tank in the
3D save (`fuel.cars[skinKey]`, 0..1; a car never seen = FULL — old saves and a new car from any dealer start full); a
borrowed / hotwired ride (`ctx.streets.ride`) gets a random `BORROWED` level for that ride; Dina's mode, the minigames,
Ima's minivan (`NO_GAUGE`): no gauge. It drains with DISTANCE only (`RANGE` km a tank: Refael's 64, a Mazelati 48, the
Machatunim 44, Tushlas 60–80; nitro ×`NITRO_BURN`); parked / idling / walking cost nothing. The gauge is a thin bar under
the speedo (⛽ / 🔋), amber below `LOW` + one quiet objective-line chip. FILLING: the existing drive-up bays fill her up
through their visit (`world:visit` ids in `PUMPS.bays`: Yanky's Gas 'n' Go, the rest areas' pumps), and each town
interchange's gas station has a pad on the paved cross road alongside it (`PUMPS.towns`) — stop there; full in
`TIME.fill` s, paid pro rata (`PRICE`, via `garage/buy.js` › `buyExtra`); short of coins → what she can pay for; 0 coins
→ a quarter tank on account (`IOU`, one at a time, paid off at the next paid fill) — never below 0. The pumps are ⛽
"help" pins on the 📱 Map. Step 2 (`charge.js`): a Tushla at a gas pump gets Yanky's joke, no fill; stopped at a
CHARGER it charges (`CHARGE`: 10 → 80 % in 20 s, 80 → 100 % in 15 s) while it stands there — with her in it or out
(a running session holds `CHARGE.hold` m further: getting out parks the car a step off) — paying a coin as each coin's
worth goes in (`PRICE.charge` a full charge), the same one IOU at 0 coins, a chime when full. Chargers: Tushla's
forecourt, the rest areas' pump bays, each town interchange's pad, and a kerbside post outside each town's city hall
(drawn on `town:enter`). THE HOME CHARGER (`HOME`): Tushla's tablet sells it (two taps) for a home she OWNS
(`ctx.realestate`) — a wall box by the door; a Tushla parked there (`ctx.cars.where(k)`: left at that house, or her
parked car by it) is set full; moving it to another of her homes costs `HOME.move`; a home she no longer owns → it
comes back in a box (`fuel.boxed`). Ima's house: no charger; the extension cord trickles a Tushla there (`ctx.cars`
kind "home") up to `HOME.cord` once a real day. Step 3 (`dry.js`, `DRY` + `RESCUE`): past E a hidden reserve of
`DRY.reserveKm` ("fumes": the chip says so — longer than any gap between two pumps); in a chase the burn stops with
`chaseKeepKm` left; truly dry → `ctx.G.fuelDry`: no throttle (a `controls` hook at −100), no nitro (core/driving.js) —
she coasts + steers; a self-driving Tushla hands back ("dry"). Getting going: 📞 Chaverim (`ctx.community.addReason`:
"I'm out of gas (for real)") — a splash `RESCUE.chaverim.splash` after `wait` s, free once a real day then `fee` (on
account when broke), an EV gets a portable battery; or on foot ✋ 🛢️ a can at any pump (`RESCUE.can`), walk it back, ✋
pour it in. An empty car on the shoulder isn't towed for `DRY.graceMin` real minutes (features/cars' tow tick asks
`ctx.fuel.dryGrace(k)`). A 💼 job starting under `DRY.warnJob` pings the nearest pump (one line; she can go anyway); a
self-driving Tushla under 15 % with no ping pings the nearest charger once and drives there (`ctx.fuel.nearestPump`).
(Chaverim's splash is a timer + a line for now — no truck drives up yet.) `ctx.fuel` = { level(key?), set, range(key?), key(), fill };
event `fuel:fill`.

**The courthouses' own stories** (`places/courts.js` + the words in `places/shloime.js`; owner, 2026-11-20).
**Lakewood — "In re: Baby Gitty"**: Shloime (and the baby) on the lobby bench rehearsing, the case on the docket, ✋ at
Courtroom 2B "⚖️ Sit in on the hearing" → state **`placesHearing`** (⏭ skippable, a soft cut both ways): a spectator scene
on law's courtroom set (`law/court.js` › `courtStage()` hands over the built set — Lulu-in-the-dock + the jury hidden,
Shloime / his hopeless lawyer Fishbein / Malky / the baby added, her very good lawyer is the prosecutor's body, Lulu in the
gallery), then straight back into the lobby. FIVE hearings (`HEARINGS`: steps `[who, text]` / `{do}` / `{choose}`), ONE a
real local day (`store("courts")` `shloime` 0–5 + `day`), hearing 3 puts Lulu on the stand as a character witness (a
choice, all three hopeless); a skipped hearing counts as seen. After the case: Shloime pushes `homesStreet`'s stroller (baby Gitty in it)
up and down the sidewalk BESIDE Lakewood's courthouse door (never across it), ✋ "👶 TALK TO SHLOIME" (bubbles). Pays nothing; stats `shloimeHearings` /
`shloimeCase` / `shloimeChats`, the 3D badge 👶 "Friend of the Court". Solo only: in a 🎉 party 2B stays locked (the scene
isn't shared). **Midwood — Abba is her lawyer**: law/court.js asks `ctx.civic.counsel(tier, charges)` → in Midwood's court a
VOICE `{key, speaker, name, emoji, opening, argue, afterProsecutor, uninvited, beforeJury, verdict}` (null elsewhere): the
lawyer's body is `lawAbba`, his lines replace the lawyer's words (he wraps the rules' own `lawyerChargeArgument`), and with no
lawyer hired he sits in uninvited; tried WITH friends (law/crew.js co-defendants) he represents them all (`codefendants`). The tier, the factors, the random draws and the verdict are exactly the regular lawyer's
(the lines rotate, no `Math.random`). Abba also sits on the Midwood lobby's bench ("I have a 2 o'clock. …It's you, isn't it.");
Midwood's 2B stays locked (a small-claims case through the door) unless a case is on its docket. **New cases are DATA**:
`ctx.civic.courts.addCase({ id, town, title, cast, hearings, oneADay, solo, available(), setup / tick / shot / acts, done(H),
label, models })` (the full shape is documented at the top of courts.js' CASES section) — the lobby's docket + the ✋ at 2B
pick up the first open case in that town, the hearing player seats its cast (`seat`: petitioner / petCounsel / respondent /
respCounsel / judge / bailiff / gallery / stand or coordinates; `model` + `colors`), plays its steps (`[who, text]`, `{do}`,
`{choose}` → `H.choices`), and `done(H)` tells the case's owner how it went (`H.last` = over) — rewards and consequences are
the owner's; progress is saved per case (`store("courts").cases[id]`). Shloime's case is the first one registered. Test:
`scripts/tests3d/courts.js` (`COURTS_PART=1` the hearings, `=2` the trials, Midwood's lobby + a data-only test case).

**Partners in crime (law, `features/law/crew.js` — ci/partners):** 🔗 the owner (2026-11-20): "friends be arrested together
if they're both caught committing a crime at the same time… see the same screen and somehow go to court or both escape
together." The law stays PERSONAL in a 🎉 party (each friend's own cops / chase / cell / court on her own screen); this is one
layer on top that joins 2–4 friends into a CREW (only in 🌍 Free Roam / 🏡 Road Trip — the law stands down in races):
**together** = (a) both are SEEN breaking the law — a chase starts, in the car or on foot — within `CREW_TUNE.crimeMs` (8 s)
and `near` (45 m) of each other in the same zone (the highway / the same town), or (b) every one of them asked for the same
partnership (`ctx.law.crew.partners(uids, why)` — a crime for two, ci/bankfriends' bank job). The HOST pairs them from what
each screen reports about ITSELF (`pzc` / `pzp` events) into `activity.pz.c`; a screen only ADOPTS a crew while its own
player is in trouble (chasing / in custody) or asked for it — so a friend (or a hacked page) can never put you in a crew,
raise your stars or get you arrested; strangers are never party members. **Wanted together:** 🔗 PARTNERS · <names> above
the stars on both HUDs; each member's chase climbs to the crew's highest stars (one star a second, never down); LOST 'EM
waits for the crew — a member's meter holds at the top (`L.crewHold`, cops.js) while a partner is still seen, and lands
for everyone once they're all out of sight. **Split up** (more than `splitD` 150 m apart for `splitMs` 5 s): the host picks
who the cops stay on — the one they can SEE, then more stars, then whoever's driving, then the first in (`pickKept`); the
others slip away ("they went after …"), the crew is over. **Caught together** = cuffed (lawArrest / straight to booking)
within `bustMs` (20 s) of the first, in the same zone (`pzb`); once a partner's caught, ✋ 🚔 GIVE YOURSELF UP with <name>
(on foot within `giveR` 35 m — an urgent spot) or stopping right beside her (≤ 20 m, 2.5 s) while the cops are still on you =
cuffed too (AIDING AND ABETTING). Caught together → the same precinct (features/places; on the highway in a party the old
stand-in set) → **the same cell**: each screen draws its partners in the cell set (a jumpsuit Lulu with her hair + a nametag,
`CellMate`), their emotes (the cell card's 👋 🙌 🤦 💃 — `d.x.e`, the party's own slots), "🔗 Cellmates: you & …" on the card;
ONE court clock (it holds while a caught partner is on her way in — ≤ `waitCell` 40 s — then restarts at 22 s for all).
**The cell's choice:** ⚖️ court (the default — the clock) or 🏃 BREAK OUT TOGETHER (the Escape button becomes a vote; the
break starts on every screen once everyone in the cell said yes; each picks HER OWN lock, eased — a pin fewer, a wider zone
— "<name> makes a scene for the guard"; each her own result). Both out → they wait for each other at the door (≤ 10 s) and
run out of the precinct side by side, fugitives (the fugitive rules per player, unchanged). One out, one in → the one
outside gets ✋ 🔓 SPRING <name> at the precinct door → the one inside gets "🔓 <name> is at the back door — GO!" on her
card (her choice) → the escape vignette → out beside her; the helper gets AIDING AN ESCAPE on her OWN record. **Court as
co-defendants:** the partner in court at the same time stands beside her in the dock (`courtTick`), the judge's pair line
("the two of you AGAIN?!"), they blame each other (her line + a bubble from the partner), each her OWN charges / plea /
verdict / fine from her own save, and her partner's verdict as her screen ruled it (`d.x.pz[6]`). **Out of the door
together:** the release waits (≤ `waitDoor` 10 s) for a partner still inside, then both walk out of the precinct /
courthouse side by side (`walkOut({ side })` ±1.6 m, their cars one behind the other at the kerb); on the highway both come
back to the road at the crew's spot a few car lengths apart (`crewResume`). **Bail a friend out:** any party friend in a
cell — in ANY lockup since ci/crime-friends (2026-12-16; the desk "phones it through": a party highway arrest used to leave
her friends no desk at all), the desk's menu one row a friend — interiors' precinct (Officer Pomerantz) and the
roadside lock-ups' desk officer (Sgt. Feldman, Officer Dot — places/roadrooms.js `desk`) (`friendsInside(true)`:
`{ here, where }`); before that only in THIS building (each screen publishes `x.pw`, the building her cell is in — the town's id, or `hw:trooper` /
`hw:weigh` for a roadside place, the nearest-place rule holding with friends too; the helper's desk is the precinct she's
standing in) — the precinct desk (interiors' `police`, Officer Pomerantz, or the roadside place's own desk) offers 💰 Bail out <name> · 💰<her bail>; the
helper pays from HER OWN wallet, only once the prisoner's screen took it (host-validated `pzh` → the prisoner's `pzha`);
the prisoner's wallet is untouched, she's out on bail (still WANTED till court — the solo rule). A lowball / self / not-in-a-
cell request is refused by the host; nobody is ever paid coins, so nothing can be minted. **Fair + calm:** a leaver (closed
the app, left the party) drops out of the crew at once — the others carry on solo from where they are (no wait is longer
than a few seconds; every wait has a timeout); every coin / verdict / bail amount is computed on the player's own screen
from her own save (the solo rules and amounts unchanged); the iOS jail ad stays "never in a party" (native's OFF); no new
pop-ups beyond one 🔗 toast when a crew forms (prio 3) — the rest is the HUD's crew line + the cell card. **On the wire**
(existing relay protocol only): `d.x.pz = [crew n, stars, flags, evade %, x×10, z×10, verdict, bail]` (~7 Hz while it
changes); events → host `pzc` `pzp` `pzb` `pzx` `pzh` `pzha`; host state `activity.pz = { n, c: [crews], h: {help} }`.
**API** (`ctx.law.crew`): `current()` · `partners(uids, why)` · `wanted(n, reason)` · `bust(charges)` · `leave()` ·
`friendsInside()` · `bailOut(uid)` · `springOut(uid)` · `peel()` · `tune` (`CREW_TUNE`) · `debug`; **`ctx.law.partners.crime({ id, crew,
charge, heat, msg })`** — another feature's crime for a crew (ci/bankfriends' co-op bank job): call it once on EACH member's
screen (idempotent per id): she asks to be partners with `crew` and her own chase starts at `heat` (in a car the pursuit, on
foot a foot cop); when it's over for HER, that screen emits `law:crew` { id, uid, result: "ok" (got away) | "busted" (taken
into custody) }. Events `law:crewFormed` {n, ps, why, mates}, `law:crewSplit`, `law:crewCaught`, `law:crewCell`, `law:crewVote`, `law:crewBail`, `law:crewSpring`; stats
`crewFormed`, `crewSurrenders`, `crewBails`, `crewSprings`. **Taken in together (ci/crime-friends):** `escort(key, anchor, dt)`
— law/arrest.js (key "arrest") and places' placesArrive ("arrive") call it every frame with their Lulu figure: every partner
whose d.x.pz says she's in custody too is drawn cuffed beside her (her salon hairdo — party/remote.js `personKey(hs)` —
her hair colour, her name), walking where she walks, hidden with her (into the cruiser); nothing sent. The cell / dock
`CellMate` wears her salon hairdo too (rebuilt when its model arrives). `trouble(uid)` → { chased, custody, cell, x, z }
(features/partners' lookout), `inCustody()`. Tests: `scripts/tests3d/partners.js` (together / not together /
a hacked friend / a stranger, one wanted level, hiding together, splitting up, caught together in Lakewood → the same cell
on both screens + a cell emote + one court clock → co-defendants → out of the courthouse side by side) and `partners2.js`
(breaking out together, one out one in → spring, bailing a friend out at the desk + a lowball refused, a leaver mid-cell).

**Crimes for two (partners, `features/partners` — ci/partners):** small cartoon crimes that are funny with a friend, in a 🎉
party's 🌍 Free Roam / 🏡 Road Trip; each is opt-in by DOING your own part (nobody is dragged in) and makes the two PARTNERS
(each screen calls `ctx.law.crew.partners` for itself → the crew above). 🎲 **DOUBLE DARE** — both warned / chased for the
SAME thing (a stop sign, a speed trap…) within `TUNE.dareMs` 6 s and `dareR` 40 m: pot 30 split (15 each for two), ≤ 3 a
real day per device. 🚗 **FLAG & GRAB** — one ✋ FLAGS DOWN a car (the party's claim with a hail), a friend nearby JACKS it
within `grabMs` 20 s: partners, pot 30 split (15 each), ≤ 2 a run; the flagger can 🚗 HOP IN beside her (features/together).
🔔 **RING & SNEAK** — a friend is sneaking around inside a house: its door menu offers "🔔 Ring the bell — cover for <name>"
→ on HER screen everyone inside comes to the door for `ringSec` 12 s (homes' `ctx.homes.distract` — the "fooled" pose, no view
cones); out unseen within `ringMs` 90 s = CLEAN JOB, pot 20 split (10 each), ≤ 2 a run. 🍌 **GETAWAY PEELS** — riding in a
friend's car (`ctx.openworld.riding`) while the cops chase HER: the horn button / the 🍌 PEEL touch button tosses a peel →
the nearest chasing cruiser on the DRIVER's screen spins out (`ctx.law.crew.peel()`), ≤ 3 a ride, no coins. **Coins** (golden
rule 5): a fixed pot SPLIT, never multiplied by the party; each share paid by the player's OWN screen into her own wallet
for her own part, capped there — a friend's message can never pay you (a hacked page can only ever pay itself its capped
share). On the wire: party broadcasts only (`pzd` `pzf` `pzg` `pzr` `pzs` `pzt`; the job-settling ones go out three times,
every handler ignores a repeat); small additions in others' files: `streets:carjack` carries the car's party `key`, homes'
door menu + `ctx.homes.distract`. Tune `PAY` / `TUNE` in `features/partners/index.js`. Events `partners:job` {kind, with,
coins}, `partners:ring`, `partners:rung`, `partners:peel`, `partners:peeled`; stats `partnerJobs`, `partnerPeels`,
`crewPeelHits`. Tests `partners3` … `partners6` (`scripts/lib/partnerspair.js`).

**Getting an impounded car back (impound, `features/impound` — ci/impound, roadmap 30):** 🚗 when the law walks her out of a
precinct on foot, her car stays behind that town's impound fence (features/places `walkOut(impound)` → `places:out` {car: false} →
`IM.held = {town}`; `ctx.foot.ownCar === "gone"`). THE LEGAL WAY: one fee (`FEE` in `data.js`: 120, the very first time ever 60 —
a sink, never below 0) at ONE of: the lot's own window (✋ at its gate — places' gate spot asks `ctx.impound.gate()` first) ·
City Hall's PERMITS window (`cityhall/lobby.js addWindowHook("permits", …)`, prio 30: "Form VR-7, in triplicate") · 📞 Contacts ›
City Hall (`cityhall/pay.js CONTACT_EXTRAS`: tap, tap; one `need: true` text). City Hall / the phone give a slip
(`IM.released`); the gate with it (or paying there) → `release()`: the clone behind the fence goes, her car is placed at the
kerb in front of the gate (`places/out.js kerbAt`) and foot restarts `droveOff` beside it (ownCar "parked" — ✋ in and away).
Can't afford it → told, nothing taken, still held (without features/cars a new run resets it; with it, the car stays held
— any number of cars, a tow's price `TOW_FEE` 60, see "Every car she owns is somewhere"). THE BREAK-IN (`breakin.js`):
✋ at the loose panel (the front fence, left of the gate) → `ctx.foot.script`: she sneaks inside the 12 × 12 lot (camera-relative
stick, run = faster + a faster meter; the fence, her car and the two cruisers are solid); Bruno (heist's guard model) paces the
back with a flashlight cone and a camera sweeps from the front-right post (both drawn as fans on the ground); in a cone the "?"
meter fills — full = spotted: first his ⚠️ look (`TUNE.lookLife` 25 s), again while that's live → she's put outside the gate and
`ctx.foot.startChase(gate, { charges: ["GRAND THEFT AUTO (HER OWN CAR)"] })` (its arrest + court lines via `law.addCharge` —
the victim is the defendant); caught → the usual arrest → out of the precinct on foot, the car back behind the fence, the fee
still owed. ✋ at her car unseen for `TUNE.hotwire` s → `release("breakin")` (no fee). One try a REAL day (`SAVE.breakDay`):
after it Bruno is "extra awake" (a wider, longer light that sweeps, no sandwich breaks). Shown on the objective line's LOWEST slot
(`H.OBJ.info`, `.impound-chip`) and on the 📱 Map via `ctx.pins` when that exists. Gated by `ctx.enabled("impound")` (off → the
gate says its old line). Friends: each her own car + fee (all local). `ctx.impound { held, released, fee(), pay(where), gate(),
gateLabel(), release(how), panel(), breakIn(), debug }`; events `impound:<held | paid | broke | release | breakin>`; stats
`impoundPaid`, `impoundReleases`, `impoundBreakIns`, `impoundBreakOuts`, `impoundBreakClean`, `impoundBreakBusts`. Test
`scripts/tests3d/impound.js`.

**Every car she owns is somewhere (cars, `features/cars` — ci/cars, roadmap 35):** 🚗 the owner (2026-11-27): "I don't
necessarily want cars just reappearing at the garage if it was impounded or left somewhere". One record per owned car in the 3D
save (`store("cars")` — so the 💾 save code carries it): `with` (the car `ctx.car` is: she's driving it, or it's foot's stub
where she got out) · `home` · `left` `{ town, lx, lz, h, day }` in that town's LOCAL frame (`ctx.town.plan` ORIGIN / COS / SIN
/ ROT — the same spot in every lap's copy) · `impound` `{ town }`. The first look (`migrate`): the selected car is `with`, every
other owned car `home`. A look every `TUNE.tick` s (the `hud` hook, never per frame): foot's stub of her OWN car (`F.car.key ===
"lulu"`) → that car is `with` and its town pose is written to `SAVE.pend` (a page that closes mid-walk → `left` there on the next
boot); driving her own car (not a borrowed shell) → `with`. When foot's stub stops being hers (`resolve`): she's in a borrowed /
stolen ride or a taxi → LEFT at the stub's pose (foot's orphaned stub is swapped for ours); the town was torn down round it while
she walks → left; the run ends (title, a new `runStart`) → left; the law has it (`ctx.impound.held`) or a carless start (the ER
walks her out to her own car at the hospital's kerb when it's hers; a car she wasn't using stays where it was) → nothing to do; a
cutscene / an interior → waits. The family driveway / lot counts as `home`. Off a town (the highway, a rest area, JFK) the spot is
in the highway's frame `{ hw: { ls, d, dh } }` (its lap metre, the offset off the centre line, the heading off the road's — drawn
on the nearest lap's copy). A `left` car in the town she's in, inside `TUNE.near` (230 m; taken
down past 260), is a real parked car: a traffic car of kind `cars_lulu` (the `lulu` model in its skin's paint, free + keep +
immune, its AI holds the pose — solid to her car and to her on foot, standable like her own) + a foot spot ✋ "🔑 GET IN — your
<name>" → `getIn(key)`: the car she was using is recorded `left` where its stub stands (impounded → `impound`; elsewhere → `home`),
a borrowed ride she got out of is let go (it stays a car on the street), `equipSkin(key)`, `ctx.foot.hopInto({ own: true })` at
the parked car's pose. A new run (`runStart` hook, prio 50 — before world's home start): the selected car not `with` / `home` →
the first car that's `home` is equipped instead (she starts with the car that's AT home); none → (stage 1) it comes home as
before. Another pick (the 🔑 garage picker, a new car bought → `skin` event): the one she had → `home`; the 🔑 picker
(`shops/home.js`) says "📍 Parked in Lakewood" for a car that isn't home instead of fetching it. 📱 🗺️ Map › 🚗 Your cars
(`phone/apps.js MAP_EXTRAS`, shown with 2+ cars or one away): each car, where, how far (metres in its town, else miles up the
road from `lapmap`). Off in Dina's mode and in a party (friends: each player's cars are her own; no network traffic).
`ctx.cars { list(), where(key), atHome(key), leaveAt(key, rec), getIn(key), debug }` — `leaveAt` is how another feature says
where a car is (ci/dealers: the old car waits on the lot, `{ kind: "dealer", name, x, z, h }` in world coords — turned into the
right frame; a `dealer` car is drawn + ✋ like a left one, never towed); events `cars:change {key,
kind}`, `cars:getin {key}`. TOWS (stage 3, Tuvia's Towing → `impound` `{ town, why: "tow" }`, `TOW_FEE` 60 at the gate — a tow is not an arrest; one
`need: true` text): `legal` is decided where she got out (`legalHere`): the highway — only past `TUNE.hwLot` (12 m) off the
centre line (a rest area, a roadside / dealer lot, JFK's parking); a town — the parking lane (even a `clearParking` stretch:
the game itself parks her car in front of a precinct / hospital) or off the street; a travel lane is not. Not legal → towed once she's been more than `hwNear` 300 m
(town: `zoneNear` 120 m) away for `hwAway` / `zoneAway` 120 s, or she left the highway / the town; never while she's near it.
Anywhere: `TUNE.days` (3) real days → towed (never at Ima's, by a house she owns, on a dealer's lot). The tow goes to the town's own
impound; off a town, the town whose exit is nearest on the loop. A WRECK she walked away from: Chaverim tows it home, free. 📞
Contacts › 🚛 Tuvia's Towing (`community.addContact`, id `towing`): each LEFT car → tap, tap → `TUNE.deliver` (40) → `home`
(never an impounded one — "that's the police lot"). THE IMPOUND (features/impound, when `cars` is on): `ctx.cars.held(town)`
is what's held (any number of cars, across runs + reloads — NO auto-return); an arrest's walk-out (`places:out` {car: false})
→ `ctx.cars.impounded(town)` (the car she was using; in a borrowed ride nothing of hers is held); the fee is the tow's 60 or the
police one; a paid slip is saved per car (`SAVE.slip`); the gate's `release()` → `ctx.cars.fromImpound(key)` (that car becomes
the one she uses; the one she came in is left parked where it stands) → the kerb as before; the break-in releases the same way.
NEVER STUCK: a home start with none of her cars at home (`runStart` sets `S.minivan`) → at foot's `foot:start` "home" her stub in
the driveway is swapped for Ima's family minivan (`MINIVAN`: `town_minivan`, slow handling, `F.car.key` ≠ "lulu" — foot's own
✋ GET IN drives it as a borrowed shell: not hers to sell or mod; "bring it back with gas in it"). Plus borrow-a-car, rides and
taxis, another car of hers, Tuvia. HOME (stage 2): a car left on Ima's lot is `home` with its pose (drawn where she put it, unless the car she's using has the
driveway); the others stand on Ima's kerb spaces (`kerbSlots`: picked once with `ctx.town.curbSpot({ near: park, still: true })`,
≥ 6.5 m apart, saved in the local frame — `ctx.cars.slots`; the town's own parked cars are seeded, so a saved space stays free)
— walk up + ✋ GET IN is the picker (the 🔑 MY CARS card in `shops/home.js` steps aside while `cars` is on). A day that starts at
a house she owns (`ctx.home.startAt`, door id `town:lx:lz`) starts with a car left within `TUNE.atHouse` of it. Tests
`scripts/tests3d/cars.js` (stages 1–2) + `cars2.js` (tows, Tuvia, the impound, the minivan).

**Nothing arrests her automatically (ci/arrestfix, 2026-11-29 — the owner: "when hitting a person it had a cop
automatically arrest me? I thought we fixed that?"):** the earlier fix (2026-11-27) only covered a hit MID-chase; outside
one, a patrol / a trap that saw her hit a walker at speed (law/index.js' crash handler › `law.struck`), a parade marcher
and a bonked roadside walker (roadevents parade.js / passengers.js, which called `law.arrest` directly) were still instant
arrests. Now `law.struck` is ALWAYS a chase — HIT AND RUN on the sheet, two stars (mid-chase: piled on, a star up); no
state to chase in → a warrant on file; pepper-spraying a cop is a 3★ chase (on foot: a foot chase). She's arrested only
when a cop actually catches her: the bust (boxed in / stopped beside a cruiser), a net, wrecked with a cruiser on her
tail, a foot chase lost, the Shomrim's hold handed to the cops, a cop face to face (an Internal Affairs sting, airport
security), or her own choice (911 › turn herself in). Tests `lawstruck`, `law`, `arrestfix` › bump.

**A stopped car stays stopped (ci/crimefix, 2026-11-29):** in car.js "brake" from a standstill is reverse — so a scene
that held her car still with `brake: 1` (the bank job's cutscene, the getaway job, the Story trip, the Shabbos rush,
the parking lot's judging, an arrest) backed it away up the street. Now a controls object can say `hold: true`: the brake
brings the car to rest and keeps it there (car.js › `held`). `updateDriving` sets it for every call with the controls
OFF, so a scene can only ever slow her car and hold it. Her OWN brake held through a stop: the car stops there for
`BRAKE_STOP` (0.6 s, core/driving.js) before the same pedal reverses (a fresh press from a standstill reverses at once;
the touch pedal says BRAKE meanwhile). In a town, stopped at the kerb / in the parking lane offers "Get out & walk"
(foot › `atTownKerb`; it used to need the car up on the pavement). Test `crimecar` (two pages, a phone).

**Always a way out of the car (foot/exit.js — ci/exit-car, the owner 2026-12-18: "there should always be a way to exit
a car"):** while she has the wheel (state "playing" — or "parking" mid-level — the controls hers) there is ONE way out:
touch = ONE button, `#tx_foot_exit`, in ONE place (the end of `#touchExtra` nearest the bottom edge: CSS `order`, so
other buttons never move it) whose label says what it does — 🚪 GET OUT (≤ 3 m/s) / 🤸 BAIL (faster, or chased); a pad =
HOLD △ / Y / X (a tap stays the camera, the hold puts the camera back); keys = HOLD E (a tap stays ✋ for whatever prompt
is up; E at > 13 m/s still dives on the tap). Neither fights the gas. The button guide's `bail` row + glyphs say it;
stopped 1.3 s mid-street, keys / a pad also get a bottom prompt ("hold △ 🚪 Get out" — only when no other feature's
prompt has the line). The old kerb rule stays as it was (✕ / E tap after 1.3 s stopped at a kerb / the shoulder,
`ctx.foot.offering`). What it does: stopped → `ctx.foot.start("droveOff")` there and then (the real door); crawling, or
fast with no dive to be had (streets off, a call on) → the car brakes itself to a stop (`hook("controls")`: no gas,
`hold`; ≤ 6 s) and then the same; fast or chased → `ctx.streets.bail()` (her own car too; its warrant / coasting car
unchanged); mid Parking-Challenge level → `ctx.parking.quit()` (= the pause menu's "Leave the Parking Challenge") and
then the brake + out. API: `ctx.foot.exitMode` ("out" | "bail" | null), `ctx.foot.exitCar()`, `ctx.foot.exitBraking`.
Every in-a-vehicle moment and its way out (the audit, 2026-12-18):

| situation | the way out, on screen |
|---|---|
| her own car / a hotwired or borrowed ride / a jacked car (`features/rides`) / the cab job + the getaway drive (hustle) / an openworld game she drives in (race to a pin, road trip, cop tag…) / the airport landside / a phone call (HONK also hangs up) | the one exit (above) |
| the steamroller (roadevents) | the one exit (it had none: only its ~13 s diesel); getting out ends it (`endDozer` on the state change) |
| the Parking Challenge mid-level (state "parking") | the one exit → the run ends the pause menu's way, then out on the lot |
| a friend's car as a passenger (openworld ride) | NOT ours (`exitMode` null): its own 🚪 HOP OUT button + "✕ Hop out" prompt |
| the Mazel Trails coach | waiting: "✋ Get off" + the ✋ HAND button; moving: none — it ends by itself on arrival (`tauOf ≥ dur` → `arrive`) |
| the impound break-in drive-out | scripted, no input; ends by itself after `K.drive.dur` (`driveTick` → `hopInto`) |
| cops: lawBust / lawStop / lawArrest, a wreck ("wrecked", 1.1 s → the knock-out on foot), the pull-out from home ("worldPullOut", ≤ 15 s), the Story Trip's "arriving" (≈ 3 s), intro 3-2-1, Paint & Pray, storyTalk, underworldDeal, communityScene, shabbosArrive | scripted moments that end by themselves (their states' own timers; most have ⏭ skip) — no exit while they run |
| a party race / dash / tag mid-run (`G.arrived`) | none in the car by design (foot never let her out mid-race); the game ends on its clock (race 300 s · tag 120 s) or ❚❚ / 📱 end it |
| Dina's mode | Dina never drives ("dinaBus" is a skippable cutscene); ❚❚ › 🏠 Dina's room — nothing new added |

Test `carexit` (touch + keys + a pad; the button checked ON SCREEN and not covered, then used).

**The bank job together (heist/crew.js, ci/crimefix):** 👯 › Missions › The bank job — saying yes IS joining
(`fromMission`): every friend who said yes is in the crew at once with a part — two: 🔓 the vault + 🏎️ the driver; three:
+ 🗣️ the talker; four: + 👀 the lookout. Phases: MEET (the bank lit — the Map's ping from the road, the cone at the door
/ the kerb; each screen reports "I'm there" — `hjh`; in when everyone is, or the leader's ✋ "Start the job now", or
whoever's there after `MEET_S`) → INSIDE (each part's ✋; the driver = parked along the bank's kerb, `DRIVER_R`) → the
ALARM (law's 🔗 partnership forms here, not before — its tag would take a phone's one objective slot) → THE GETAWAY (the
inside roles run to the driver's car and ✋ HOP IN — openworld/ride.js, one passenger a car; the driver waits ≤
`RIDE_WAIT` s before her chase starts) → the host splits the take (unchanged). ONE line all the way (the objective slot;
inside the bank the same two lines under the room's name — `.heist-room`): what we're doing, my part, each friend's
part, who we're waiting for. ❚❚ › Leave the bank job (`hjl`) any time; nobody left = it's off for the leader too.
The vault's own invitation (in the lobby, `INVITE_S`) still works for friends standing there. Test `bankjob`.

**Robberies in the shared world (heist/public.js, ci/crimefix):** out in EVERYONE (not a 🎉 party — that's heist/party.js)
a town robbery is still one player's, but the relay's claims (`ctx.mp.claim`, MULTIPLAYER.md › Step 4) referee who's
first. `rob:<town>:<spot>` = one robber per place: the player whose robbery it is TAKES it when it's staged (refused →
it quietly never starts; `townSpot` skips a place someone else holds), HOLDS it every ~40 s (≤ 3 min), drops it at the end;
`d = { k: "npc" | "job", t, s, id, pot, h }` — `h: 1` once she's rammed / tackled it herself. Lulu's own 💰 heist takes the
same key for the bank ("Someone's already robbing this one — come back in a few minutes."). `catch:<town>:<spot>:<id>` =
the first catcher, ONE take (her own catch takes it too before it pays; refused → "Someone already caught him."). The
robber (`heist_robber`, `showMine` source) and the getaway car (`heist_getaway`) ride on her update as puppets; a stranger
in the same town reads the live claims (late arrivals included) → the chip + beacon, ✋ TACKLE the robber puppet or pass
through the getaway puppet at speed 3× = a ram. Pay: her own catch = today's foil; a stranger's = ⅔ of the pot to the
catcher (all of it if she never touched it, ≤ `PUB.catchDay` paid catches a real day) + ⅓ to her only if she helped —
never more than the pot, never × bystanders. Claims off (the flag, offline, a party) → every call is null → today's
robbery. Test `robpublic` (three pages on the local relay).

**The lookout (partners, `features/partners/lookout.js` — ci/crime-friends, the owner 2026-12-16):** 👀 on foot in a town
with a group friend right beside her (≤ `LOOK.reach` 2.4 m, crime live, neither in trouble): ✋ 👀 KEEP WATCH for <name>
(an `ambient` spot — anything of hers in reach comes first). The lookout's screen: an objective line (errand, put-away-able)
+ `d.x.lk` = her uid; over when > `LOOK.r` 35 m apart for 4 s, either leaves town, `maxSec` 300, or the law has one of them.
HER screen: a fresh friend in her town within `r` whose `lk` names her = her lookout (a bubble over the lookout once: "I've got your
back"); crime/common.js `footCrime` asks `ctx.partners.cover(kind)` before the ⚠️ look — once every `coverSec` 60 the
lookout spots the cop first ("🫢 Psst — COP!" over the lookout on both screens: `d.x.cm` 5) and it doesn't count. IN THE
CHASE: her chase starts (her `d.x.pz` flags) while the lookout is on foot within `r` → the lookout's OWN foot chase on that screen, charge
KEEPING LOOKOUT (registered here), and both screens ask `crew.partners` — the crew pairs them anyway through "two chases
close together", which an old host runs too. Opt-in only (a friend's `lk` can only soften HER risk); old copies
ignore `lk` / `cm` / `cf`. **💰 The lookout's cut (2026-12-18; the owner via the coordinator: "a small share"):** when one of
HER own crimes pays (crime/common.js `payCapped`, the kinds in `SHARE_CAP`: cart, jaywalk, park, tags, herring, air,
porch:keep, monte:shill — never a report or corruption money) with a lookout at his post ≥ `LOOK.postSec` 8, `LOOK.cut`
20 % (floored) is HELD out of her pay (her ledger counts it all — her cap) and offered: party broadcasts `pzlo` [id,
lookout, kind, n] → the lookout's screen answers `pzla` [id, her, can] (what fits under HIS own daily cap for that kind,
≤ ⌈cap × 20 %⌉; nothing credited yet) → she sends `pzlg` [id, lookout, give] and keeps n − give → he credits give on his own
ledger (`ctx.crime.share.take`). Each sent 3×, every handler ignores a repeat; no answer within `waitMs` (an old copy, a
lost message) → it all comes back to her (`share.back`); a lost `pzlg` → he gets nothing. Her wallet + his never exceed
her unshared pay. A bubble says it on both screens (+ his objective line "· +N your cut"); no pop-up. Events `partners:lookout` {uid, on}, `partners:lookoutCover`, `partners:lookoutChase`; stat
`lookouts`. Test `crimefriends`.

**Town crimes with friends around (crime/show.js, ci/crimefix):** crime's `live()` also runs in a 🎉 party's Road Trip /
Free Roam in the world (never while a party game she's in is on). Each crime is the business of whoever started it — her
screen, her caps (`payCapped`), her charges (`footCrime`); a friend who watches earns nothing and is never charged (law's
crew only ever adopts a screen whose own player is in trouble), unless they do one TOGETHER (features/partners). What
moves (the 🛒 cart she rides, the 📦 porch pirate near her) is shown: to strangers via `ctx.mp.showMine("crime_cart" /
"crime_pirate")`, to party friends (the party sends no `d.ec`) via `d.x.cs` = ≤ 3 × [code, x×10, z×10, h×100], drawn by
show.js. Test `crimecar` › 5. **What happens to her, too (ci/crime-friends):** the cop on foot after her
(`ctx.foot.chaser`) rides as `d.x.cf` = [x×10, z×10, h×100] → friends in her town draw a running copPerson there (strangers:
`showMine("crime_footcop")`); the moment as `d.x.cm` = [code, seq] for 4 s (1 a cop saw that · 2 RUN · 3 got away with it ·
5 her lookout whistled) → a bubble over her on friends' screens (`crime:friendMoment` {uid, code, shown}), never a toast.
Test `crimefriends`.

**The street's crime, the same for everyone there (crime/sync.js, ci/crimefix):** what isn't anybody's doing runs on a common
clock + seed — online with no group the WORLD's (town/shared.js: the world seed, `ctx.worldClock`), in a 🎉 party's Road
Trip / Free Roam the PARTY's (`ctx.party.h01` / `clock()`), solo / offline each piece's own timers as before — 0 messages:
the three-cup table's idle shuffle + Berel's "wins" (`monte.js` › `idleTick(t)`; her own game at the table stays hers),
Reb Getzel's turns to argue about the kichel = the same window to swipe (`herring.js` › `lookAt(t)`; caught = he watches
HER for 6 s on her screen only), the porch pirate = a slot per DOOR (`porch.js` › `slotAt(key, t)`: every `slot` s,
staggered per door, on with chance `slotP`, seen up to `late` s in; his walk + run follow the clock, his way down the
street is the slot's; no per-run cap — the pay keeps its per-day one). A REPORTED table stays packed up for everyone
there for `foldMins` (`ctx.roomMemory.remember("cups:<town>", "folded")` — one room note; a screen that gets it folds
him up and he walks off), and when it runs out every screen with the record sees Yanky set it back up (`onRestore`);
a table folded because a cop's in sight stays that screen's own. Test `crimeshare` (two strangers, local relay).

**The car-care row (carcare, `features/carcare` — ci/carcare, roadmap 43 b):** 🧽 storefronts keeps Midwood's Coney Island
Ave row + both Minivan Washes for us (`NAMED` rows with `reserved: "carcare"`); on the way into a town carcare CLAIMS the
named ones (`ctx.storefronts.claim(id, { label, enter })` — the ✋ at that door is ours) and stands an attendant at each
door while she's on foot nearby (≤ 45 m, gone past 60 m). Each car's CONDITION is saved WITH ITS CARS RECORD
(`ctx.cars.care(key)` → the live object in `cars` › `SAVE.care[key]`, so the 💾 save code carries it): `{ dirt 0..1,
dents 0..3, tire, tireAt, muf, shine }`. A shop works on her car if it's parked within 35 m (her own stub or one of her
parked cars — `ctx.cars.props()`); Ima's minivan / a borrowed car get a line instead. The services are `shops/card.js`
cards through `garage/buy.js` › `buyExtra` (never below 0):
• 🧽 **wash** 8 — dirt builds with distance (`TUNE.dirtKm` 40 km, × 3 on a wet road, + 0.03 a puddle splash — life's
  `carSplashes`); it SHOWS (the Body paints toward grime, rougher; `look.js`, re-dressed only when its look changes); a
  wash = clean + 10 real minutes of sparkle (glossier, twinkles, no dirt meanwhile). Dirty (≥ 0.6): law's `copLook` × 1.1
  and Ima texts at the door once a real day. Ima's minivan: always a bit dirty (looks only).
• 🔧 **body shop** — every lost heart in her own car (`damage`) = a dent level (≤ 3; 2 decals each, raycast onto the lulu
  model's body once); 25 a level, or 🪠 10 to pop them herself (`dents.js`: 20 s, an arrow + a green zone, ✋/tap).
• 🛞 **tires** — All-season (free) · Sport 60 (grip × 1.12 dry, × 0.92 wet) · Rain 50 (× 1.18 wet, top × 0.98), blended
  by `ctx.atmos.wet`, fading to 1 over 3 real days; the same set again half price. Applied as `car.mods = { grip, top }`
  (car.js multiplies them in `step`; null when she isn't in her own car — a ride's / shell's stats stay theirs).
• 🔊 **mufflers** — Stock · LOUD 30 (pops + a flame puff when she lifts off above 12 m/s; law's `copHear` × 1.2 on the
  "they still hear her" gap) · QUIET 30 (at night `copLook` × 0.85). Law: `copMul(name)` multiplies the hooks' numbers
  into the trap / patrol / BOLO / warrant looks and the search gap.
• ☕ **Gas & Gossip** — free: one TRUE fact about today, picked by the real hour (`gossip.js` reads cityhall's protest
  hours + topic, the mayor's edict, the parody days, the Ballroom's wedding nights, storefronts' late hours, the cameras).
  The pump is ci/fuel's. Nothing is sent to friends (the relay only carries the car's model key). Every number + line
  in `carcare/data.js`. Test `carcare`.

**Speed cameras (cameras, `features/cameras` — ci/cameras, roadmap 36):** 📸 the owner (2026-11-27): "speed cameras… only on
ocean parkway for now at 25mph and only trigger if going above 35mph… a flash… a few days later it'll come on the mail to one of
lulus houses with the pic attached and the fine… court or cops will come after her… speed cameras to all schools as well with
maybe a 15mph limit for that block". THE POLES (built on the town tick, keyed by town id + ORIGIN so a town placed somewhere new
gets new poles; disposed on `town:leave` / title; one baked mesh + a canvas sign each, school ones + a beacon): Ocean Parkway
(Midwood) — `PKWY.at` local z 95 + 200 (between the avenues), on the sidewalk (`st.outer + 1`); the zone is the whole boulevard
(|lx − c| < outer + 1, ±6 m along). Every school block — town spots `school` / `yeshiva` / `baisyaakov`: the same street as the
spot (`road.nearest`) within `SCHOOL.reach` m; only in school hours (device clock, `SCHOOL_HOURS`: Sun–Thu 7:30–16:30, Fri to 13:00,
never Shabbos) — the beacon blinks then. Numbers (all in `data.js`): parkway limit 25, fires ONLY above 35, fine 40; school limit
15, fires above 25, fine 60. One ticket per pass (re-armed `TUNE.rearm` m past the pole), ≤ `TUNE.dayCap` (3) a REAL day, never in
a chase / as a fugitive, never outside cruise / story mode, never a self-driving car. THE FLASH (`fire()`): a white overlay pop
(`#camFlash`; reduced motion → a fainter, slower fade), a point light on the car for 0.15 s, Lulu's one bubble line (banter, only
when `H.bubbleOk`) — no toast; and THE PICTURE: the scene rendered from the pole into a 192 × 112 target (a pale clear colour for
the sky), gamma-fixed, a caption strip (mph · limit · where) → a ~5 kB JPEG data URL kept on the ticket (≤ `TUNE.photos`; the
oldest closed ticket's picture goes first). THE LADDER runs on `cityhall:day` (City Hall's played-day clock, `tax.ledger.played` —
playing rarely never misses a step, not playing can't dodge one): `mailAfter` (2) played days after the flash → `addLine("fine",
…)` on City Hall's ledger (paid at the Taxes window / 📞 Contacts › City Hall like the property tax, `cityhall:paid` closes the
ticket), the notice is unread, ONE `need: true` 💬 line ("📬 Mail from the Borough of Midwood"), Ima's one line when the day
starts at the family house, and "📬 You have mail" on the objective line's LOWEST slot (`H.OBJ.info`, `.cam-chip`) until she reads
it; + `dueAfter` (3) unpaid → a late fee (`TUNE.lateFee` 20, another line) + a SECOND NOTICE; + `summonsAfter` (3) → a SUMMONS: a
case `cameras:<id>` in that town's Courtroom 2B (`ctx.civic.courts.addCase`, the Borough Attorney, three defences; `rule()`:
dismissed `TUNE.dismiss` → its lines waived, else upheld → she pays what she has, the rest stays owed, never below 0); an
unanswered summons `warrantAfter` (3) played days, or `warrantUnpaid` (3) OVERDUE tickets at once → a BENCH WARRANT on law's own
file (`ctx.law.addWarrant("UNPAID SPEED CAMERA TICKETS")` — a cop who gets a good look at her lights her up; only a judge clears
it; the charge's cop / Lulu / court lines via `law.addCharge`); `law:arrest` while it's on → the warrant's served (its open
tickets closed). Licence points: none. THE MAILBOX: where her day starts — `ctx.home.startAt.door` (her own house, realestate's
"🏠 Start my day here") or the family house's mailbox (house-local 3.0, 12.4 — decor/props.js); a `ctx.foot.addSpot` (`first`,
"📬 MAIL FROM THE CITY") while anything's unread → `read()`: one `H.showScreen` card, every notice with its photo, where, the speed,
the fine owed and the pay-by. 📱 Map: a "Pay tickets here" pin (`ctx.pins`, cat mine) at the city hall of the town she owes in.
`ctx.cameras { cams, tickets(), unread(), mailbox(), read(), schoolHours(), warrant, debug }`; events `cameras:<built | flash |
capped | skip | mail | late | summons | ruled | paid | warrant | served | read>`; stats `camFlashes`, `camPaid`, `camDismissed`,
`camUpheld`, `camWarrants`. Test `scripts/tests3d/cameras.js` (tests set `debug.CM.force.manual` and drive `check()` themselves).

**Town crimes (crime, `features/crime` — ci/crime, roadmap 18):** 🦹 the owner (2026-11-20): "More crime. More corruption.
More immersion… more to do in cities". Small, complete loops the law already understands, SOLO, in a town (Cruise / Story run;
never in a party — friends have Crimes for two — or Dina's mode; `ctx.enabled("crime")`). Each: a spot / a moment in the world →
a risk → a small CAPPED reward (per REAL day — `PAY` in `data.js`) → caught = its charge in court (`law.addCharge`: arrest lines,
the lawyer's argument, a courtroom moment that always plays). **Who's watching** (`common.js copWatching`): the law's own units /
traps (`law.copSees`) or the town's patrol car with a clear line of sight (`ctx.town.blocksSight`) — strangers' ghosts and friends
never count. **On foot** (`footCrime`): the first petty thing a cop SEES is a ⚠️ look (a banner, `TUNE.susLife` 30 s), the same
kind again while it's live = `ctx.foot.startChase(cop, { charges })` (caught → `law.arrest` → the town's precinct → court).
**In the car**: `law.notice(charge, { witness })` (the law's own warning → chase). 🛒 **The cart** (`cart.js`): a baked
one-draw-call cart on the sidewalk by the pizza shop / bakery (`ctx.town.spot`, u +7.5 — the arcade is at −7.5); ✋ RIDE →
`ctx.foot.script` (she sits in it; downhill for 4.5 s, then drag; the stick steers); townsfolk within 2.6 m scatter
(`ctx.town.people()`); ends on a stop / a building front / a car; pays 4 + 1 per 12 m + 2 a scatter (≤ 15 a ride; only the first
2 rides of a real day pay); a cop who sees it: look → chase (GRAND THEFT SHOPPING CART); it rolls home 12 s after she's walked
off. 🚶‍♀️ **Jaywalking** (`jaywalk.js`): kerb → the other kerb of the SAME street, mid-block (≥ 11 m from every crossing), in
≤ 9 s; another within 14 s = the combo (a bubble); a car > 3 m/s within 4.2 m = a close one; the combo settles when it lapses:
from ×2, 2 a crossing (+1 a close one), ≤ 12 a real day; each crossing a cop sees counts for the look → chase (SERIAL
JAYWALKING). 🅿️ **Double-parking** (`doublepark.js`, a `hook("update")` — driving frames only): stopped ≥ 1.6 s in the
outside travel lane of a street with a parking lane, mid-block → the prompt → ✕ hazards on: the town drivers that queue up
behind her (their own gap rule) = a honk each; drive off → 1 a car (≤ 8 a stop, + 3 for "the order" after 24 s), ≤ 16 a real
day; out of the car / any other state = no pay. A cop who sees it past the grace (Midwood 40 s — "hazards are on, it's legal",
the patrol shrugs; Lakewood 14 s) → `law.notice("DOUBLE PARKING")`. **Pop-ups:** one must-see toast a crime (its payout); the
rest are speech bubbles. **Cost:** the cart is built on `town:enter` and disposed on `town:leave`; per frame a street lookup
(`TownRoad.nearest`, sticky) while she walks / stands still in the car. Tune `PAY` / `TUNE` / `LINES` in `data.js`. Test
`scripts/tests3d/crime.js`.

**Crime that isn't hers (crime stage 2 — `others.js` wires `monte.js`, `watches.js`, `porch.js`; `street.js`):** street
characters exist only while she's near (`Character`: spawned within 90 m, dropped past 120 m), each one something she can
REPORT (✋ in person → `community.callOut("police" | "shomrim")`, or from the 📞 Phone — `community.addReason`), foil, ignore
or join. A report sends a BEAT COP (`sendCop`: walks in from ~28 m up the street, nabs the perp — a hand on the shoulder,
cartoon). 🥄 **Find the kugel** (Yanky Three-Cups' folding table by the bank / hall / bakery, u −10): play = rigged, −3 💰
(≤ 3 plays a real day: a sink) · report → +8 once a real day, he remembers ("Not YOU again." — the table folds when she walks
up) · be his shill → a mark every 5 s, 2 💰 each, ≤ 8 a real day, +heat; a cop who SEES her shilling: the ⚠️ look. The table
FOLDS whenever a cop is in sight of it (`copWatching`, 40 m) and is back 45 s after they've gone. ⌚ **The coat of watches**
(Shmuly "Rolecks", pacing 9 m of sidewalk up from the bakery / pizza shop, u +20): buy one (−6, once a real day) · report →
+6 once a real day · a cop in sight / the snitch walking up → he's gone for a minute. 📦 **The porch pirate** (an event while
she walks in town: the first after 45 s, then every 80–150 s, ≤ 2 a run): he takes the parcel off a lived-in front door
12–45 m from her (`ctx.homes.homes()` + homelife's `householdAt` / `livedIn` when present) and runs along the sidewalk
(road coords); ✋ TACKLE → ✋ pick it up → ✋ RETURN at that door (`first: true` only while she's carrying it — it never
fights the door's KNOCK) → +6 (≤ 12 a real day) · 📞 Shomrim → a Shomer runs him down and brings it back: +3 · let him go →
the town's group chat · walk off with it (> 70 m, or into a car) = KEPT: +4 (≤ 4 a real day), heat, and the family's
doorbell camera → `law.callIn("PORCH PACKAGE THEFT")`. Every outcome is `emit("crime:porch", { id, fam, phase: back | kept |
gone })` for features/homes (the household remembers) + `features/memory`'s log.

**Her other crimes + street corruption (crime stage 3 — `tags.js`, `herring.js`, `air.js`, `corrupt.js`):** 🏷️ **The
mattress-tag ring** — once a REAL day coming into a town (60 %, not when underworld's heat > 70) the Fixer texts in his own 💬
thread: 4 mattresses lean on a kerb 30–110 m away; ✋ RIP each (*RRRIP*, passers-by gasp) → all four within 120 s = +12
(once a real day) + 3 heat; a cop who SEES a rip: the look, then the chase (MATTRESS TAG REMOVAL). 🐟 **The kiddush heist** —
ON THE SIDEWALK ONLY (a folding table outside the hall / the bakery; nothing inside a shul is ever a crime scene): Reb Getzel
guards the good herring with a view cone (70°, 9 m) and turns every 3.5–6 s to argue with his friend about the kichel; ✋
SWIPE while he's looking away → 22 m away unseen = +8 (once a real day); seen = "GANEF!", he snatches it back (and a cop
who SEES it: the look). 🌬️ **Authentic air** — a stand by the welcome sign / bakery: ✋ SELL → a 30 s shift, a customer
every 6 s, pick a pitch, 2 💰 a jar, ≤ 10 a real day; INSPECTOR PINCHAS (60 %) asks for a permit: 💸 a "donation" (4) → he
didn't see any jars (remembered: next time he just winks) · 📄 "of course I have a permit" (half the time) · 🏃‍♀️ run — not
believed / ran = the shift's over unpaid + his `law.callIn`. 🧾 **Corruption** (`corrupt.js`; city hall proper is
`ci/cityhall`'s — it gets `crime:corrupt` {who, act} and `ctx.crime.corruption.{who(id), list(), evidence}`): MALKA THE METER
MAID walks up to her window after 12 s double-parked → 🧾 the ticket (10, a sink) · 🍬 sweet-talk (35 %, 70 % once she likes
her; fail = 12) · 🍩 a "donation" (5: torn up; 15 % an I.A. STING → `law.arrest(["BRIBING A PUBLIC SERVANT (MINOR)", …])`)
· 📸 "about this photo of you…" (with evidence: hush money). CROOKED MOMENTS (one every 90–160 s while she walks in town,
≤ 3 a run, 18–45 m up her sidewalk, ~18 s): Malka taking an envelope, TUVIA'S TOWING hooking up a legally parked minivan
(the plain traffic truck at the kerb), INSPECTOR PINCHAS pocketing a challah. **Evidence**: a 📸 Camera (photo mode) snap with
it in frame (`photo:snap` + a frustum test, ≤ 34 m) or ✋ → "📸 Snap it" → `SAVE.evidence` (one per character). ✋ → "🤝 for a
cut" = +4 (≤ 8 a real day), heat, 12 % a sting. **🕵️ Internal Affairs** is a 📞 Phone contact (`community.addContact`): hand
it in → +10 (≤ 20 a real day) and that character is REASSIGNED for good (Malka → Officer Pnina: tickets only; no more tows /
inspections) — or sell it back to them (+8, ≤ 8 a real day, +5 heat) and they're NERVOUS for good (Malka never tickets her
again). Every choice: `SAVE.mem[who]` (mood: friendly · bribed · partner · nervous · gone · snitch) + `ctx.memory.remember
("crime", …)`. Tests `crime2.js`, `crime3.js` (+ the chase-frequency measure).

**The big yeshiva (yeshiva): a parody campus in Lakewood** (roadmap 45; the owner, 2026-11-27: "a parody of BMG… a huge yeshiva… packed
with bochrim who are startled when Lulu a girl walks into the building… LSD — Lakewood staring disorder… OTD npcs"). **Beis Medrash Gadol
HaMinivan** — an invented parody name (never a real institution's name / initials / logo). **Outside** (`models.js`, code-built like
shops: `yeshiva_hall` a brick hall with a columned portico + a clock tower, `yeshiva_wing` the dorm with a fire escape + a laundry
line, `yeshiva_lot` a car park with ~26 minivans — ≈ 3k triangles merged by the town, ~0 draw calls): Lakewood town data `uses.campus`
(block "2,3" south face on Minivan Way, across from the precinct; `towns/lakewood.js`, signs in `lakewood-lines.js`), spots `campus`
(the door — ci/doors walk-in, no ✋, no fade), `campusDorm`, `campusLot`; on the Map (`ctx.pins`, id `campus`). **Inside** (`room.js`, the
interiors engine on the on-foot camera; the shell is ONE mesh under `rt.root`, tables / crowd / hats InstancedMeshes, ≤ 12 rigs hidden
beyond 36 m; ~25–65 draw calls): the lobby (a hundred black hats on a hook wall — one empty hook: the black hat she took from a house
(`store("homes").souvenirs`) goes back on it —, the notice board, the mashgiach's desk, the coffee room — the real centre of power —
the dorm staircase she can't climb), an archway, then the beis medrash: 43 long tables with shtenders, ~150 bochurim, ten pillars, a
platform + blackboard at the far end, the aron behind its parochet (never interactive). **THE WAVE** — a girl in the building and nobody
knows what to do — in five beats by how far in she goes: 1 the doorway (the nearest few stop mid-word) · 2 every head snaps to its
Gemara, spreading at ~11 m/s (the instanced heads: look at her, then dip) · 3 a bochur walks into a pillar, one hides behind a shtender
· 4 "mashgiach!" — he appears with a clipboard and asks, politely, what she needs (four choices; "wrong building" gets a walk to the door,
never a shove) · 5 he settles it and the room hums back. A new visit starts fresh; she is never thrown out or humiliated. **The cast** (✋
lines): the chavrusas arguing whose turn the coffee is, the stair vaper ("it's a humidifier" — a light background reference), the sleeper
(Yossi, row nine), the car-knower, the shidduch-list guy, the pizza guy (directions: eleven), a l'chaim corner (a bottle on Purim /
Simchas Torah via `ctx.seasons`, background only — Lulu never drinks). **The parody shiur** (weekdays 10–11:30 and 3–4:30 by the clock,
never Shabbos / fasts): a rosh yeshiva on a platform; the comedy is the FORM (seven steps — "where exactly does a minivan END?", "is
double-parking a ma'aseh or a machshavah?" — a tangent that eats the hour, one question from the back), no texts / pesukim / davening.
**The errand**: Mrs. Weiss by the door some daytimes hands Lulu Yossi's forgotten lunch; delivering it to row nine emits `yeshiva:lunch`
(Ima's list item `yeshivaLunch`, `ctx.day.addItem` — the list's own small capped pay; nothing from here). **Street life**
(`street.js`, Lakewood only): **L.S.D.** — the town's own people (`LIFE.people`, never the instanced crowd) turn to follow her a beat
too long, farther for a new car / a worn item; four at once = the 👀 Patient Zero badge (`stats.lsdPeak`); ✋ STARE BACK = stand still
3 s and she wins; **OTD guys** (Sammy by the lake, Yitzy at the back of the car park, Mo on his stool; dusk / night, some evenings, a
stable per-real-day chance) — warm, funny, they ask after yeshiva names; no cautionary tale, no contempt either way. Tests `yeshiva`
(the campus, the wave by depth, the cast) + `yeshiva2` (the other days, the hours, the errand, L.S.D., OTD, layouts) incl. a
banned-content scan (nothing holy as a joke, no contempt); lines in `data.js`. 13+: vaping + a bottle are only light, cartoonish
background references (see AGENTS.md roadmap 45 for the rating note).
**The yeshiva, round 2 (ci/yeshiva2 — the owner, 2026-11-28: "Bmg is too empty and glitchy. Needed to be improved"):** the QA
before / after pictures are `docs/qa/yeshiva2-before-*` / `-after-*`. **Glitches fixed:** she came in 10 m inside facing the
street door (0 bochurim on screen) → in at the door facing the hall (`build`: position + `rotation.y = π`; a spot's ry only reads
back within ±90°); the arch wall that hid the hall (and put half a phone of beige wall in the shot) → a COLONNADE (two columns
under a beam; the coffee room + the stair bay keep their own back walls); rigs half a seat off, inside the next seat / the
stairs → on their real seats, the vaper on a step; leaving any building said jail's "Free… and on foot" → `FOOT_EXIT_QUIPS`
has a neutral line. **Packed** (`crowd.js`): every seat of every table (weekday 94 %, shiur 98 %, Friday 66 % — thinner, never
empty) + standing groups (the lobby, the aisle ends, the pillars, the coffee queue) — ≈ 370 bochurim as ~8 InstancedMeshes
(sitting / standing bodies, heads with hair, hats, an arm for the ones who need one, an open book per seat, a turning page,
a phone): they sway over the Gemara, chavrusas lean in and gesture, thumbs go, pages turn, the shiur nods; far + calm ones
update every 3rd frame; standers have small colliders; two of the cast (the car-knower, the shidduch-list guy) are crowd members
with their own ✋ (a rig is ~17 draw calls; rigs hide past 24 m). People who WALK: a pacer with a sefer down the aisle, the
coffee-cup tower (coffee room → beis → back) — the hush freezes them (back turned, studying a pillar). **The reaction** now
starts a step inside the front door and spreads OUT FROM HER (`V.front`, 8.5 m/s) through the lobby, the columns and down the
whole hall — every head turns to look (st 1) then snaps down (st 2); standing groups turn their backs; the lobby's lines one at
a time, then the hush line, then "a hundred pages"; the hum (`hum.js`: synthesised, wordless — band-passed noise + short formant
"syllables", no file) drops to ~14 % and comes back when the mashgiach settles it. A fresh visit = a fresh room. **More:** the
coffee room with a queue, a 🪜 peek up the dorm stairs (the camera looks up; a head pops out of the dorm door), talkable lobby
groups (`D.GROUPS`), a notice board + blackboard + the shiur topic by the real day (two new topics: the shopping cart, the door),
🍽️ a DINING ROOM wing off the hall's left wall (`DX0…X0`, `DZ0…DZ1`; full at lunch 12–2 on the clock, chairs up otherwise; the
kitchen hatch). **Outside** (`outside.js`): bochurim on the front steps, by the door, on the dorm lawn, by the minivans — one
group of instanced meshes from the town's campus spots, heads turning to watch her go by (L.S.D.). Budget: the room ≤ ~70 draw
calls / ≤ 90k triangles on the phone tier (test). Tests `yeshiva` § 9 (in at the door facing in, ≥ 60 bochurim on a phone's
screen from the door, the reaction + the hush on every fresh visit, nobody inside a table / pillar / wall / anybody — every seat,
stander and rig, weekday + lunch) + the old sections.

**The wave, seen by everyone** (ci/yeshivawave — the owner: "every single aspect is multiplayer viewable"). When she steps
inside, `room.js › shareWave` sends ONE reliable event, `ctx.mp.event("ywave", { r: "", z: <town>, t0: <world clock ms> })`
(the relay keeps it 20 s for late joiners). Every screen whose player is inside the same town's yeshiva and calm
(`guestWave`: her own wave settled, no dialogue, not already watching one, the stamp ≤ 18 s old) runs the reaction for
the NEWCOMER: `V.focus` (her published spot in the room — multiplayer's `peer.in` — or a walk in from the door) replaces
Lulu as the point the crowd (`crowd.js`) and the walkers react to; the lobby lines, the hush, the snap into the books,
the hum down, the mashgiach walking over to HER (his question stays the walker's — the watcher sees him ask), then the
hum back at 17 s or when she leaves — all timed from `t0` on the world clock, so both screens hush and recover
together. Two walking in together each run their own (the second's event is ignored mid-wave). Pays nothing. Test
`yeshivawave` (two pages on the local relay).

**Everyone in one world (ci/everyone, roadmap 11 — `features/multiplayer`):** out in the open world (driving, or on foot
outside: `def.driving` or `footRun`) the game is **online by default**: `index.js` `ambientTick` joins the relay's EVERYONE
room (`lobby`, the one the Classic 2D game uses; the relay caps a room at 24 → close 4001 → straight on to `lobby2` …
`lobby8`, client-side) — no lobby, no code, no screen. Off: ⚙️ Settings › **🌐 Play online** (`ctx.mp.setOnline(on)`, the
shared save's `mpAutoOff` — the 2D game reads the same flag; the phone's 👯 app has the same switch as one tap: Go solo / Hide
other drivers), **Dina's mode** (any `dina*` state disconnects; reconnects back in the world). **A 🎉 party stays in EVERYONE**
(two sockets: the party's room + EVERYONE) during 🌍 Free Roam, so strangers stay in the world around a group of friends; a
lobby activity (race, dash, cop tag, road trip) hides strangers and hides you from them ("~"). Party members send `d.pt` (a hash of
the code — it tells nobody the code), so a friend is drawn ONCE, as the party's real car with their name, never also as a ghost.
Only a Classic-2D **friend room** is left when a party starts (one group at a time). Unreachable relay → silently solo (the socket backs off
≤ 10 s, no chip, no toast; the riders chip shows only when someone else is there). Anywhere that isn't the open world (indoors,
a scene, Story cutscenes, menus) she's `"~"`: hidden from everyone, nobody drawn, nothing sent but a 1 Hz "hidden" beat.
**Where a 3D rider is** (`d.w = [zone, a, b, h]`, ignored by 2D): zone `""` the highway (a = s, b = d, h = yaw relative to the
road — riders' roads can bend differently), a town id (a, b = metres from that town's `plan.ORIGIN`, h = yaw: the same spot in
everyone's copy of the town), `"~"` hidden. Receivers place 3D riders by `d.w` (no ring aliasing: someone 5 km on isn't "here";
other zone = not drawn) and 2D riders on the highway only (the old ring). In town a 3D rider's 2D fields say "parked by the
exit" (di = the town's exit, x = 470, sp 0). **Strangers vs friends:** in EVERYONE every rider is a **stranger**: labelled
"colour + number" (`strangerLabel`: their skin's colour + a hash of the relay's random id — never a string they sent), drawn as
a translucent ghost, no collision (BONK / slipstream / convoy are friend-room only), and nothing a stranger sends can start
anything on my screen: race invites, tag markers, the parking lot are ignored outside a code room; their emotes (≥ 1.5 s apart),
honks / waves (≥ 0.8 s) and record toasts (≥ 90 s, only when they're on screen) are flood-guarded on the RECEIVING side
(`MP.recv` counts what was dropped); every field is range / format checked (`sk`, `co`, `vk`, numbers). Friends (a 🎉 party or a
Shared Road code room) see each other's curated names. The emote wheel / 1–7 keys / 😀 button appear only when someone is
actually around (alone, the horn is just a horn) and not in a party (the party's wheel is the emote system there). **Cost:** at
most `CAP` = 6 riders are drawn (`ghosts.js`: the nearest in range, a little stickiness so equal distances don't flicker). Another
player's CAR is baked into ONE solid vertex-coloured mesh (geometry shared per model + paint + hair colour, one shared opaque
material, glass left out; the wheels don't spin — stage 3, "no ghosts": it was see-through before): measured, the full model was ~58 draw calls a ghost (1 ghost 265 → 6 ghosts 555 calls); merged it's ~2 (body +
name sprite), so a full road adds ≤ ~15 calls. A walking ghost is the Person rig (a handful of calls). Anyone else has no model at all, a ghost that drops out of the nearest few is freed after 3 s; nobody around =
no per-player cost (the peer loop is empty). **Nothing personal leaves the device:** the relay gets a curated name, the car's
skin, where Lulu is in the GAME world, and (in a party) a random id — no location, no contacts, no device or account info, no
free text. **👯 Friends** (the title item, id `party`; `party/index.js openHub`): 📤 Invite friends (`hostRoam`: straight into 🌍 Free Roam,
friends who open the link land beside you — from mid-drive the solo run is banked first) · 🔑 Join with a code · 🎮 Party games
(the lobby: races, road trip, gelt dash, cop tag — what can't be a spot invitation yet) · 🌐 Play online on/off · 🕹️ Classic 2D
friends (the Shared Road screen: a 2D-compatible code room + your rider name) + a line saying who's around. The phone's 👯 app is
there solo too (who's near you, 📤 invite, 🌐 go solo). **Strangers vs friends on screen (stage 3 of roadmap 25, "no ghosts", owner
2026-11-27 — landed 2026-11-28):** everyone is drawn SOLID — her car in her paint + hair colour (baked into one mesh), or
walking in her own outfit (`d.hc` / `d.ot` in the EVERYONE state; an old client without them: a top in her car's colour) and
her salon hairdo (`d.hs` / the party's `hs`: the style's hair piece on her car, its walking model on foot) and her moves on foot —
rolls, slides, vaults, dancing, the jumpsuit and disguises (`d.f`, the friends' foot code, one `poseWalker`), her bling on her
car and her own horn when she honks (`d.dc` / `d.hn`; the party's `dc` / `hn`); ONE emote system — the party's 8-gesture wheel
with its fixed phrases for strangers too (`party/emotes.js` → `ctx.mp.gesture`, the same `em` event as before + `d.eg`; in the car
online without friends: hold the horn) and her POLICE CHASES — `d.ch` (her heat) → every screen near her draws one or two
cruisers on her tail itself, lights flashing (`ghosts.js` › `chaseTick`, the nearest chase only); one
bump rule (one harmless bounce, then she drives through for a moment — `index.js` › `strangerBump`); the friends' name tag
(the label: "Gold 72" or her signed username; a friend's is her name with the 👑 / presence chips); other players inside
PUBLIC rooms (`d.in`, `together/rooms.js` › `publicRoom` — houses friends-only, Ima's private). **The world clock's client
half** (MULTIPLAYER.md › What the game does with the world clock): one sky for everyone online, other players drawn ~150 ms
in the past between the relay's timestamped updates, emotes + town-loop claims as reliable `r` events, and a town's loop
minivans the same on every screen (`ctx.openworld.worldTowns()`; each screen keeps its own extra drivers). Test: `scripts/tests3d/mpworld.js` (offline
boot · two pages with no code see each other · a hostile stranger · the cap with 14 riders · a rider in town · ⚙️ Play online ·
Dina · the 👯 hub · a party still sees strangers · a friend drawn once, as a friend · the phone's go solo).

**🌍 One street for everyone online (`ci/sharedtowns`, roadmap 47's town half — `features/town/shared.js`).** Online with
no group (`shared()`: worldSky on, a Cruise, not a party), a town's street life comes from the WORLD SEED + the WORLD
CLOCK + the place — 0 relay messages: **townsfolk** + the pizza line (each one rolled from its own world-seeded generator:
`seeded(key, fn)`, so the rest of the game's randoms can't shift them; the chat beat on the clock), **geese** (the flock's
spots seeded; grazing is a pure wander on the clock — `life.js` › `grazeAt`; a charge / a scare at HER is her own and
eases back onto the shared pose), **e-bikes** (each rides a seeded CLOSED TOUR of the streets — `buildTour`: ~24 random
crossings, then the shortest way home — at a speed whose integral is closed-form, so `bikeAt(b, t)` is pure; her close
shave is a wobble on her screen only), the **ambient minivans** by the ramp (`ambient.js`: up and down their stretch on the
clock), the homes crowd's **porches** (each home decides by its own seed — a lower-quality screen draws a subset of the
same porches), and **Midwood's trains** (`rail.js` › `railProfile` / `railAt`: one run simulated once with a fixed 7.5 s
dwell, a run every run + 31 s, each train on its own seeded beat — the station chimes fire as it pulls in, on every
screen). Entered offline (the boot at home), the street re-seeds once when the clock is measured (`town:shared` → the
homes crowd rebuilds). Offline / an old relay / a party / Dina: the game as it was. Test `scripts/tests3d/sharedtown.js`
(two strangers). **Stage 2:** the town's **extra drivers** (`def.traffic`, bar the cop — the law stays each player's own)
ride the world's loops too (openworld `planLoops(…, extra)`: each on a seeded loop with room, at that loop's speed; the
town's own drivers go once out of sight — `cars.js` › `dropOwnDrivers`); the **Purim music van** is the world's loop
minivan with the lowest key, dressed (`seasons/musicvan.js`); the homes crowd's **walkers** go round their block's
sidewalk on the world clock (`crowd.js` › `blockRing` / `ringAt`: each block's walkers at the density she used to see
around her, each from its own seeded generator — a lower-quality screen keeps a subset; no more recycling around her;
drawn only within `TUNE.RING_FAR` 75 m, so the draw budget holds — a scatter from her car is an offset that eases back)
and the **delivery bikes** ride seeded tours (`life.js` › `buildTour` / `bikeAt`); the town's **entry road** gets its own
walkers up and down its (1 m) sidewalks; the **ramp's distant minivans** are the town's world-loop vans (`ambient.js` ›
`startLoops`: openworld's `planLoops` under that town's plan) — driving in, each becomes the real loop car where it is;
a **door's lock** is the same for everyone trying it in the same ten minutes (her burgled-family lock change stays hers);
the **ice-cream truck's jingle** is on the world clock (a seeded street spot each minute, heard within 140 m). The scene
inside a house was already seeded by home + day + two-hour slot (the hour from the shared sky), so residents agree.

**A friends list that lasts (friends, ci/friends, roadmap 19 stage 1 — `features/friends`):** the owner (2026-11-20):
"combine party mode into the main world so friends could just friend each other and teleport and join their friends". No
server change: everything rides the relay's protocol v1 in rooms the CLIENT names. **Identity**: the friend id IS `ctx.player.id()`
(core/player.js — one identity with the property registry); `store.js` (the save's `f.friends`) adds a random 11-character **doorbell** (room `"B" + bell`), made once; the list (≤ 30:
id, curated name, car skin, THEIR doorbell, our shared secret), `blocked` (≤ 50), `join` (`always` / `ask` / `nobody`, default
ask), `hidden` (🙈 appear offline). It rides in the scrapbook's 💾 save code with the rest of `save3d` (restored → the same id,
the same friends, they find her again). **Making a friendship** (`handshake.js`, both must say yes): a channel = the EVERYONE
room (Shared Road state `d.fr`, from 📍 Nearby › a driver), a 🎉 party (snapshot extras `x.fr`, from 👯 › a friend), or a
friend-code room (`"F" + CODE`, open only while 👯 › ➕ Add by code is on screen, or a `?friend=CODE` link). An entry
`{ to, pk, f, c? }`: A's fresh ECDH P-256 public key → B says yes (or had asked A too: mutual) with B's key + B's CARD sealed
with the ECDH secret (HKDF → AES-GCM, `crypto.js`) → A opens it, sends A's card → both keep each other. Strangers watching see
two public keys and two sealed blobs. `f` (the random id, in the clear) lets a BLOCKED player's ask be dropped before anything
is sent. A stranger's ask is never a pop-up: one line on their row in 📍 Nearby ("🤝 wants to be friends"). **Presence + join**
(`bell.js`): while she plays with ≥ 1 friend (not hidden, not Dina's mode, relay allowed) her game sits in her doorbell with
state `{ o: 1 }` — one idle socket. A friend's game KNOCKS (👯 opened, once ~6 s after boot): joins the doorbell for a moment,
state `{ k: { f, c: sealed({ q: "where"|"join", ts, nn, n, sk, w, i, nb? }) } }`; her answer (state `{ o: 1, r: [{ to, c }] }`,
sealed for that friend; ≤ 4 kept) → `{ on, w: "in Midwood · …", i, j, code?, u?, wait?, no? }`. Not a friend / doesn't open /
> 10 min skew / a replayed nonce → no answer. A knock also tells HER the friend is on (presence both ways). **JOIN**: `nobody` → a
friendly no; she's not out in the world (a scene, a menu) → "busy"; `always` → `letIn`: she's in a party already, or her game
hosts a 🌍 Free Roam silently (`ctx.party.hostRoam()`), and answers with the party code + her uid; `ask` → ONE quiet chip
(`#frChip`, "🙋 Kugel Kid #37 wants to join you · 📱 👯") + ✓ / ✗ in 👯, the friend waits ≤ 30 s. The friend then
`ctx.party.join(code, { with: uid })` → lands next to her. **Remove / block** → her doorbell changes (`newBell`): the ex-friend's
knocks find nobody; every friend left is owed the new name (`nb`), handed over inside her next knock at THEIR door. Names: the
12 curated ones + `#NN` from the id (many players share a name), never free text. **Phone:** the 👯 Friends app (outside a
party's Free Roam; inside one, openworld's 👯 has "📇 My friends list" → the same views). **The screen is simple on purpose**
(the owner, 2026-12-15: "really simple with friends rather than all these buttons and features" — `friends/ui.js`, test
`scripts/tests3d/friendsui.js`). The HOME view is, top to bottom, and nothing else: ① ONE status line, only when friends can't
see her — why, in plain words, + a one-tap fix where there is one (`offline()`: a solo copy of the app · no connection ·
⚙️ Play online off → Turn on · 🙈 appears offline → Show me · the relay not reached for 4 s; never in a group for the two
everyone-world lines) ② asks, answered ON their row — "X wants to be friends" / "X wants to join you" + ✓ Yes / ✗ No (her
name → her page: Block · Report this name) ③ her friends, one row each — playing: where she is + ▶ Join (▶ Go when she's
with you) · not playing: greyed; a name → her small page (Join · Remove · Block) ④ ➕ **Add a friend** → ONE page: her
username (Pick your name first when she has none), the asks she sent (tap = cancel), then the other ways as small rows —
📤 Play with a friend (a link) · Add by code · 🔑 Join with a code · 📍 Players near you ⑤ ⚙️ **Settings** → ONE page: 🚪 Who
can join me · 📨 Friend requests from · 🙈 Appear offline · 🚫 Blocked players. **A new row goes on one of those pages, never on
the home view** (friendsui fails on any other control there). Pages are one tap deep each; ○ / ‹ Back goes up ONE page and
lands on the row she left (`back()` — openworld's 👯 calls it for its "My friends list" pages); what she types survives a
re-draw, and a passing update waits while she types a name. (The 👯 app is these settings' only home: ⚙️ Settings must fit 720p.) 👯 is order 23 (after 💬 Messages + 📞 Phone); with it the phone is exactly 9 apps solo (🗞️ Kvetch moved to a pinned row in 💬 Messages) — the grid still goes four across past 9 so a 10th never falls off, but keep it one 3 × 3 screen. **Cost:** nothing without friends; with friends one idle
socket + a burst of ≤ 30 short knocks (3 at a time) when 👯 opens. **`ctx.group`** (`group.js`, stage 2 step 1): "with
friends" as a GROUP you're in — today it IS the party (`active`, `roaming` = in 🌍 Free Roam, `members` [{ uid, name, me,
friend }], `size`, `leave()`, `invite()`, `isFriend(uid)`; event `group:status`). **Read `ctx.group.active` instead of
`ctx.party.active`** when you mean "with friends" — the party can then dissolve into the world (§7 › Friends STAGE 2)
without touching your feature again. **Step 2 (forming / leaving):** joining a friend (▶ Join) or 📤 inviting forms the
group; 👯 › **🚪 Leave the group** is one tap and she carries on ALONE FROM HOME (`ctx.group.leave()` → `ctx.party.leave(false)`
+ `ctx.onegame.home({ via: "group" })`, not the title screen; friends keep playing; the list stays). Pulling into a town none
of her friends are in (≥ 12 s, once per town, ~9 s) shows ONE quiet chip "🚪 Your friends are in Midwood — leave the group?"
(`ctx.group.away`, the friends chip; a tap opens 👯 — never automatic). **Step 4 (the lobby games as invitations, `vote.js`):** in 🌍 Free Roam 👯 › Games
also lists 🏁 Race · 🏡 Road trip · 🪙 Gelt dash · 🚓 Cop tag "(everyone)": anyone asks (`ctx.group.vote.propose(k)`),
everyone who hasn't answered gets ONE quiet chip ("🏁 Kugel Kid wants a race — 1/3 in · 📱 👯") + a ✅ I'm in row, and the
HOST starts it (`ctx.party.hostStart(k, { fromRoam: 1 })`) only when EVERY member said yes within 40 s (a party shares one
activity — a maybe never pulls anyone in); the asker can ✖ call it off. Votes are reliable host events (`gvp` / `gvy` /
`gvx`), the tally is the host's snapshot extra `x.gv` = [n, key, byUid, yesUids, untilClock]. A voted game's results offer
🔁 again (still from Free Roam) and **🌍 Back to Free Roam** instead of the lobby (`pt_roamback`). **Step 5 (👯 is just "Friends"):** the title's 👯 Friends
hub leads with YOUR FRIENDS — up to 4 "▶ Join Kugel Kid #37 · in Midwood" (it knocks on opening; `hubJoin` → the same JOIN as
the phone) + a line (how many, how many playing, "add or manage them in 📱 👯") — then 📤 Invite friends · 🔑 Join with a
code · 🌐 Play online · 🕹️ Classic 2D. **No lobby to host** (the old `pt_host` "🎮 Party games" is gone: those games are votes
in Free Roam); `ctx.party.hostParty()` still hosts the lobby for tests / old flows. The host's pause item reads "🌍 Everyone
back to Free Roam" during a voted game (hidden while roaming). **Step 3 (missions together, `missions.js` — the API each
feature adopts in its own branch):** `ctx.group.invitable({ id, icon, title, blurb, max, canStart() → "" | why, start({
members, me, by, seed }) })` registers something friends can join (a side job, Ima's list, a road-trip leg, a crime for two,
the bank job). `ctx.group.offer(id)` (👯 › Missions, or the feature's own button) → the others get ONE quiet chip ("🔥 Kugel
Kid: Hot Delivery — join?") + ✅ Join in; whoever opts in within 30 s plays (the offerer can ▶ Go now once one friend is in;
`max` starts it at once), everyone else carries on. The HOST starts it: a broadcast `gms` [n, id, members, seed, by] → `start()` on
every participant's screen at once (only the host's `gms` counts). Offers / opt-ins are reliable host events (`gmp` / `gmy`
/ `gmg` / `gmx`), the open offer is the host's extra `x.gm`. **Rewards are the feature's own rules** (per player as solo, or a
pot split + capped) — never multiplied by the group (golden rule 5). `ctx.group.offerNow()`, `missions()`.
**Registered (2026-11-22, `ci/friends`):** 🚕 / 🔥 / 💰 **side jobs for two** (`features/hustle/together.js`: the offerer
drives the normal job, a friend rides along as navigator (openworld's ride-along); every pay line goes through
`payCrew(job, pay)` — the driver keeps her share, the crew's arrives through a running total in her party extra `x.hc`
[jobKey, totalEach, crew], credited once per navigator; together = the solo pay, same caps) · 📝 **Ima's list together**
(`features/day/together.js`: the OFFERER's list on her screen as solo; helpers see it in a chip (her `x.dl` [key, ids,
doneBits, home]) and whatever they do on it ticks hers (a `dlb` broadcast she checks against her list); home for
dinner → the helpers get Ima's thank-you, no coins; in a group the solo home beat is skipped so nobody leaves) ·
🎲 / 🚗 / 🔔 **the crimes for two** (`features/partners/missions.js`) and 💰 **the bank job** (`features/heist/missions.js`)
as invitations + one shared briefing (who does what, where to meet) — they still happen by doing them, their own
triggers unchanged. The road-trip leg waits (the Story Trip is hidden, roadmap 21); ci/crime's solo crimes stay solo in a
party (a race / duet version isn't cheap: each is built around one player's cops + court). Test: `scripts/tests3d/friendsjobs.js`.
**The list on the server (ci/accounts, `friends/server.js`):** the list, friend REQUESTS and blocks also live on the relay
per account, so a request waits for a player who is offline. 👯 › ➕ Add a friend by name (or 📍 Nearby › a driver with a
name: a server request by ticket, it waits if they drive off) → `/acct/ask`; she sees it next time as a quiet number on
the 👯 app (`badge`, no pop-up) and a row on its home view — ✓ Yes / ✗ No right there (a no isn't told to them); her name
→ her page: Block / Report this name; the asks she sent wait on ➕ Add a friend and can be cancelled; 👯 › Settings › 📨 Friend
requests from: Everyone / Friends of friends / Nobody.
A friendship made on the server has no doorbell yet: each side seals its card ({ f, n, sk, b } — the handshake's card) with
the secret ECDH(my long-term key, their public key) gives both (my key pair: `S.ek`, a JWK in the save → the 💾 code), and
posts it on the friendship at hello; the other side opens it (`cin`) — the server only holds the sealed note; a changed
doorbell re-posts (`pb`). `store.ready(f)` = has a secret + a doorbell (knocks / ▶ Join skip a friend until then). Every
on-device friend is CLAIMED at hello (migration); when the other side claims back the server has the friendship; a friend
the server once confirmed (`sv`) and then dropped (they removed / blocked her) leaves her list; removals that couldn't
reach the server wait in `S.rm`. Labels: `f.u` (their username from the server) wins over "Kugel Kid #37". Deleting the
online account clears the list. Test: `scripts/tests3d/accountsfriends.js` (B's page closed while A asks, reopened → badge
→ accept; A reopened sees B; the sealed cards cross; A's knock finds B playing; decline; block; remove; who-can-ask;
migration of an on-device friendship with one side updating first).
**Friends among the ghosts (2026-11-22):** the sealed knock + its answer carry `m` = which ghost the sender is in EVERYONE
(her relay connection id there) → `ctx.friends.byMp(id)` → multiplayer's `labelFor` shows 👯 + the friend's name
(`ctx.mp.relabel()` on `friends:presence`); coming online re-knocks (≤ 1 a minute). **Tap a name over a car**
(`ctx.mp.ghostAt(x, y)` / `tagOnScreen(id)` in multiplayer/ghosts.js; a short still tap, not on a button) → 📍 Nearby's
driver page (➕). Test: `scripts/tests3d/friends.js` (add from Nearby, no
pop-up for a stranger · presence, also off the EVERYONE room · nobody / ask me (the chip) → join lands next to her · a
stranger at a leaked doorbell gets nothing · appear offline · add by code + the code dies with its screen · the save code
restores the list · remove (new doorbell) · block).

**Friends who are both playing find each other (owner 2026-12-15: "we couldn't see each other… it showed as if we're
offline to each other").** Checked on the live game with two copies: the open world worked (same Midwood room, each
heard the other), but (1) a friendship made BY NAME has no doorbell until each side's sealed card reached the other, and
cards only travel with `accounts.hello` (boot, every 5 min, 👯 opened) — so both showed "not playing", no ▶ Join, for
up to ten minutes; (2) players on the family lot are not drawn (roadmap 23), friends included. Now: `friends/server.js`
› `quicken()` / `quickGap()` — the hello runs every 5 s for 3 min after an ask / a yes, every 8 s while 👯 is open,
every 45 s while a card is owed or an ask of the last hour waits, and not at all otherwise (the server allows one per
0.4 s per account); a card's arrival emits `friends:ready` → `index.js` knocks at once (presence both ways + which player
each is). `bell.js`: a knock's `ts` is the RELAY's clock (`ctx.worldClock`), fresh by either clock on arrival — a device
whose clock is over 10 min off used to get no answer, ever. Recognition: `where()` also carries `ms` = her session tag
(`MP.sid`, already public in her place-room state), `byMp(id, sid)` / `fidByMp(id, sid)` match either — the relay id
changes at every room boundary and dropped the 👯 name until the next knock. 🙈 appear offline and a block call
`ctx.mpNet.newSid()` (one last hidden state under the old tag, then a new one) before re-joining. `ghosts.js`: the lot
rule skips a recognised friend. Tests: `accountsfriends` (LIVE: both playing, one clock 3 h fast, nothing done by hand),
`moveout` (a friend on the porch), `friendsride` (🙈).

**A friend who is playing shows as playing (ci/presence; owner 2026-12-21: "says he's not playing even tho he is").**
Cause: `room.js` pinged every 25 s but never listened for the answer — a phone that sleeps / switches app / hands over
Wi-Fi↔cellular leaves the socket SILENT while it still says OPEN (no close comes), so her game sat in its doorbell for
the rest of the session while no knock reached it: friends saw "not playing" for good, she still saw them (her knocks are
fresh sockets). Now every room that stays keeps `heard` (any message), pokes (`pi`) after `DOG.quiet` (30 s, above the
25 s ping: no extra traffic) and drops + reopens a socket that doesn't answer in `DOG.wait`, or that hangs opening;
`wake()` asks at once on visible / online / pageshow / focus. `opts.onBack(r)` → the doorbell knocks at every friend's
door (≤ 1 per 15 s: they had her as not playing). `index.js` knocks when the page comes back (≤ 1 per 30 s); 👯 re-knocks
every 20 s while its home view is up (`ui.js` › statusTick). `bell.js` › `seen` carries `why` (away · quiet · net · card)
and `ok` (her last answer): the row says not playing · couldn't reach them · new friend (`offWhy`), one lost knock doesn't
flip a friend who answered in the last 90 s, `checkAll` knocks a quiet one once more; ↻ Check again on a friend's page.
Secrets: `server.js` keeps `f.pk` (their key) / `f.ks` (the key `s` came from) — a changed key remakes `s` and re-seals my
card; a card (or, in `onKnock`, a knock) that won't open with `s` but opens with the secret from our long-term keys moves
this side to that one (two sides holding different secrets — an in-person one vs the keys' — heard nothing from each
other, for good). 🩺 `check.js` — the friends check (👯 ⚙️, copyable; the 🐞 report's details with names left out): account,
online play, my doorbell (heard / reopened), clock, and per friend card · key · last answer · what the last knock found —
no ids, doorbells, secrets. Test: `friendsplaying` (SILENT fails on the old room.js).

**Accounts + unique usernames (accounts, ci/accounts — `features/accounts` + `server/accounts.mjs`):** the owner (2026-11-26):
"add real usernames … unique … make the friends thing work even if a player is offline. Like a real multiplayer game."
**One account** = `ctx.player`'s random id + device secret (the pair the property registry already used; the server keeps
the secret's SHA-256 only; the 💾 save code carries both — a new phone is the same account). `hello` (boot, every 5 min,
👯 opened) makes it on first sight and brings back her name + friends + requests + blocks. **The name rules are ONE file,
`features/accounts/rules.js`**, imported by the game (instant feedback) AND by the worker (`server/accounts.mjs` imports it;
wrangler bundles it) — the server's answer counts: 3–16 characters, letters / digits / `_`, starts with a letter, no `__`,
no `_` at the end; unique on `norm()` (lower case, `_` dropped, look-alikes 0/o 1/l/i 3/e 4/a 5/s 7/t 8/b rn/m vv/w folded);
the filter (rude words + slurs + sexual words incl. leet / stretched letters, staff impersonation, contact details: 5+
digits, social apps, "dm me", www) works on folded words — SUB lists match anywhere, short / ambiguous words only as a
whole word, so "Annalise", "Classy", "Something" pass. **The name card** (`ui.js`): the first time she's on the title
with the server up (never in a test unless `&acctname=1`): 3 one-tap ideas (the server's, free), a text box checked as she
types (rules here, "taken" from the server 350 ms after she stops, with ideas), "Don't use your real name", Later (asked
again after 3 days). Offline / server down → she plays at once as "Kugel Kid #37" and is asked on a later title.
⚙️ › 🪪 Your name (only when the server is up or she has a name): change it (once every 30 days; a first pick and a name the
server replaced are free), 👀 Other players' names On / Off, 🗑️ Delete my online account (the server deletes the account,
its friendships, requests, blocks, reports; coins / cars / homes stay; no account is made again until she picks a name).
`ctx.player.label()` is the username once she has one (the curated `mpName` stays untouched — the 2D game and the board
still use it). **Other players' names are never read off the wire:** her game asks the server for a TICKET for each relay
connection (`/acct/ticket` {room, rid} → `pid.exp.HMAC(pid|room|rid|exp)` with a key the server made itself) and sends it
as `d.un` (EVERYONE) / the party extra `x.un`; a receiver asks `/acct/names` [[room, rid, ticket]…] (batched, cached 10 min)
→ the name, or null for a forged / copied / expired ticket — so nobody can appear under someone else's name (and get THEM
reported). multiplayer's `labelFor` order: 👯 friend → the server's name (unless hidden) → the curated name in a code room →
colour + number; party's `nameOf` shows members' names always (people she plays with). **🚩 Report this name** (📍 Nearby ›
a driver with a name): hidden on her screen at once; the server counts DIFFERENT accounts at least a day old (≤ 5 reports a
day each) within 14 days — 3 → the name is replaced by a generated one ("Knish4821"), the old one retired for good, and
the owner is asked to pick again (the card says why). No human in the loop. Old clients: they never send `un` and ignore it
(colour + number / curated names as before). Test: `scripts/tests3d/accounts.js` (+ `node server/test-accounts.mjs`).

**Friends together (together, ci/together):** 👯 the owner (2026-11-20): "in party mode friends should be able to go to
the same house and both be visible to each other. We also need some sort of way for finding friends in the map — need
to be clean." `features/together/`: **`where.js`** — ONE answer to "where is friend X, from here": `locate(uid)` →
`{ kind, x, z, dist, label, zone, inside }` — `"here"` (drawn on my screen: `ctx.party.remoteCar(uid)`), `"door"` (inside
somewhere in my zone: the door they went in by — `d.x.dr`, else `d.x.at` / their parked car), `"track"` (same zone, not drawn:
their last pose) or `"exit"` (another zone: on the highway the exit into their town — their `d.x.ex` — "in Lakewood · take the
Lakewood exit"; in a town the nearest ramp out, "on the highway · head out of town"). Only party members — strangers (the
EVERYONE room's ghosts) are never located, pointed at or on the map. **`pointers.js`** — at most `MAX` = 3 small pills
("➤ Dina 240 m" + a second line when they're inside / elsewhere), the nearest friends + the destination: on the TOP edge
when they're ahead (right above where they really are when they're in the picture), down the LEFT / RIGHT sides when beside
/ behind (never the bottom 30 %: the car, the road, the pedals); a friend drawn on screen within 140 m fades out (their
nametag says it); each pill slides along the edge to keep clear of every HUD bit / touch button (`AVOID`, measured ~3×/s)
and sits out if there's no room. **`map.js`** — the 📱 🗺️ Map in a 🎉 party's 🌍 Free Roam (app id `tgmap`, order 10: the
story map's slot — that one hides in a party): a canvas sized to the phone (labels at real px) — in a town its streets from
above (fixed orientation), the 🛣️ ramps, me (an arrow), each friend as a dot in their colour + name (🏠 when inside, 🚶‍♀️ on
foot); on the highway one straight strip (ahead = up) zoomed to fit the friends + the next exit, the exits, friends in a town
at their exit — plus a row per friend ("in the Friedmans' house · 260 m"), 🧭 the pointers switch. Tap a dot / row → the
**destination**: openworld's beacon (`marks.js`, key `"tg"`, in the friend's colour) over them / their door / the exit,
their pointer stays on (ringed) with the distance; it clears when we meet (≤ 12 m) or they leave. The 👯 app's friend page
"📍 Head to …" sets the same destination. ⚙️ Settings › **🧭 Friend pointers** (`store("together").pointers`, ON by default;
the same switch in the map). Runs in its own rAF, nothing at all outside a party. `ctx.together = { dest(), setDest(uid),
pointersOn(), setPointers(on), locate(uid), locateAll(), debug }`. Wire: `d.x.dr = [x×10, z×10]` (the door I went in by,
while inside — world coords). **Friends in the same building (`rooms.js`):** every walk-in place runs on the interiors
engine, so ONE layer covers them all: while I'm inside a SHARED room in a party, `d.x.in = [room id, instance, x×100, z×100,
facing×100, pose bits]` (~7 Hz: party/net.js sends at the driving rate while `d.x.in` is set; ~40 bytes); every party member
whose `d.x.in` is MY room (same id + instance — a house's `town:house:door`, Lulu's house's owner uid — or, for the roadside
doors, `d.x.dr` within 25 m of mine) is drawn in my room's own scene: their Lulu (`luluPerson` + hair) walking where they walk
(~220 ms behind, eased), sitting / dancing / crouching (pose bits: 1 sit · 2 dance · 4 point · 8 cheer · 16 crouch · 32 talk),
their emotes (`d.x.e` — party/emotes.js allows the wheel in a shared room: `ctx.together.inRoom()`, my pose via
`roomPose`) and a nametag; they come in at the door and walk out through it. **What stays each screen's own:** the room's
people and scripts (the bartender, residents + view cones, Ima), every reward and every bill — a friend can't spend my coins,
get me spotted / arrested or lock me in: on my screen they're a visitor nobody reacts to. Strangers are never inside (only
party members publish / match `d.x.in`; indoors the EVERYONE layer already hides everyone). `SHARED` (rooms.js): `home`
(homes' houses — knock, sneak or 👯 **Join <friend> inside**: homes' door menu offers it when `ctx.together.friendIn("home",
key)`; it goes in as a guest; each player's own stealth / residents), `luluHome` (decor: in 🌍 Free Roam ✋ GO INSIDE works;
the first friend through the door hosts — whoever comes in after sees THAT friend's decorations, `d.x.dc` = the option index
per inside slot + the door, published by everyone inside; no picker, nothing sold, nobody's save touched), `bar`, `school`,
`hospital`, `police`, `beach` (the roadside doors) and `courthouse` + the town's precinct / hospital (features/places reuses the `police` / `hospital` rooms — the door tells a town's from a roadside one). and `bank` (heist's lobby, one per town copy — ci/bankfriends; the solo job still can't be planned with friends). Every
match also checks the two doors are within 80 m (a town can stand at more than one interchange). From OUTSIDE (`outside.js`): a walking friend who goes in is seen taking the
last steps through the door (a stand-in for ~0.6 s, `together:stepin`) instead of blinking out; they come back out at the door.
Cost: one Person rig + one nametag sprite per friend inside; nothing when alone. **In the same car (`car.js` + openworld's
`ride.js`):** on foot by a friend's car (stopped or crawling ≤ 3 m/s, their own car — not a borrowed ride) its PASSENGER
door (their right side) is a ✋ spot "🚗 HOP IN with <name>" — never the driver's door (no carjacking a friend); one hop
(`ctx.foot.hopInto(v, { after })` — foot's hop-in beat, `v.seat: "passenger"`) and `ctx.openworld.ride(uid)` sits her in
their seat (`d.x.rd`; everyone draws her there). ONE passenger a car (`seatOf`): a taken seat reads "💺 SEAT'S TAKEN (Dina)"
and its ✋ is a "shotgun!" line. Her own car comes along on every ride (hidden, following), so it's never lost: ✋ / ROLL /
the 🚪 HOP OUT touch button → slow (< 4 m/s) on her feet at the passenger door with her car parked right there; moving → back
in her own car alongside, rolling at the driver's speed (no heart). Fair: the driver can't keep her in (hop out always works;
a driver who parks / walks off / goes inside lets her out at the kerb); she can't steer, brake or honk for them (her honk +
emotes are a wave from the seat); she's never ticketed or chased for the driver's driving (law holds while she rides, a
`speedTrap` is handled). Riding = 🌍 Free Roam only, not while she's in a party game (a game that starts with her in it lets
her out); through a town exit she warps along; friends only — strangers' ghosts are never a car.

**A world that feels alive (life, `features/life`, ci/life — the owner, away for Shabbos 2026-11-21: "add more features to make it more
immersive"):** small ambient details you NOTICE rather than use — no menus, no modes, no toasts (a line Lulu says is her own speech
bubble on foot, `ctx.foot.say`, and only on Normal / Chatty chatter). Four parts, each one file, ticked from `hook("hud")` (+ `update`
when the state has no HUD) once per game step, only while the world is on screen in a run (`footRun` / a driving state; not the title,
not a set / interior (`ctx.view`), not Dina's mode):
- 👣 **Footsteps** (`steps.js`): a step on every half-turn of her walk cycle (core/people.js swings the legs at 2.2 + 2.4·speed rad/s), the
  sound picked by what's under her (every 0.22 s): a car's hood / roof (`ctx.foot.ground` > 0.85) → metal, a bench → wood, a puddle → a
  splash, in town `ctx.town.hideSpot` (walk → concrete, yard / mall → grass, else asphalt), on the highway `ctx.foot.bounds.zone` (verge →
  gravel, grass, mud); snow → crunch; a wet road (`ctx.atmos.wet` > 0.35) → splashy.
- 💧 **Puddles** (`puddles.js`): sites from the town's plan (`ctx.town.plan`: every street, every 7 m, each side, a hash → ~10 % a gutter
  puddle, ~5 % one in the lane, ~6 % a sag in the sidewalk; never within 13 m of a crossing) — the same for everyone, every visit. The
  water level fills over ~20 s of rain and drains over ~3–6 min after (it outlasts atmos' wet road). ONE InstancedMesh (≤ 44 drawn, the
  nearest within 75 m, re-picked every 0.5 s or 6 m), a small shader: an irregular rim, the sky's (fog's) colour, rain rings while it
  rains, the scene fog. Splashes go into `ctx.car.fx` (no new particles): a step (5 drops), a jump landing in one (`foot:land` → 18 + a
  SPLOSH + now and then a line), the car through one at > 5.5 m/s (30 drops off both sides; a townsperson within 5.5 m — `ctx.town.people()`
  — gets a `ctx.banter.bubble`, ≤ 1 every 25 s).
- 🍂 **Wind** (`wind.js`, tune `WIND`): a gust every 26–60 s (16–40 s in the fall) in town or on foot (not the desert): its sound upwind,
  20-odd leaves (autumn colours Sep 20 – Dec 12, blossom petals Mar 25 – May 15, a few dry ones otherwise, none in snow / heavy rain)
  blowing across, now and then (in town, dry) a paper flyer tumbling straight past her — `FLYERS`: 8 community notices on one canvas atlas
  ("LOST CAT: KUGEL", "UMBRELLA GEMACH — 14 umbrellas, all black"…); walking into one → she reads it out (once per notice per run, ≤ 1 / 30 s).
  In the fall leaves drift down around her in town, and LEAF PILES (the same site walk: ~12 % per 7 m at the sidewalk's kerb edge, not on a
  boulevard) burst when she walks / drives through (a crunch, 18–30 leaves, stat `leafPiles`; flat for the rest of the visit). Three
  InstancedMeshes: leaves (≤ 120, typed arrays), piles (≤ 36, a lumpy vertex-coloured dome), flyers (≤ 3, an atlas cell per instance).
- 🏘️ **The neighbourhood** (`ambience.js`): every 4.5–10 s (9–16 s driving through town) a positional one-shot 10–45 m off — in town a
  songbird, a dog (and ~45 % of the time the one next door answers), a screen door, a basketball being dribbled, someone hammering (much more
  before Sukkos — `ctx.seasons.is("sukkosPrep")` — and never on Shabbos / Yom Tov), wind chimes when it's gusty; at night dogs, doors, an owl
  (fall / winter) and a crickets bed (2 looping emitters, warm months only); rain hushes the birds. On the highway on foot: birds in the
  fields, a far dog, an owl.
**Sound**: every kind is synthesized once (`sounds.js`, 24 kHz, core `spatial.define`, ids `life*`, prio 1 — anything of the game's own
wins a voice), played at pooled `{x, y, z}` points. ⚙️ **🐦 Street sounds** (Settings, order 64, listed only in a run — ⏸ → ⚙️ — because the title's Settings card is at its 720p limit; saved in the 3D save's `life` store)
turns all of it off; the visuals have no switch (they're quiet). **Seasons** follow the device's date (`?lifeSeason=autumn|spring|summer|winter`
to preview). **Perf**: ≤ 4 draw calls (only while there's something to draw), nothing allocated per frame (typed arrays, pooled points,
in-place sorts); the `life` test measures it on vs off in Lakewood in the rain in the fall. Test: `scripts/tests3d/life.js`.

**Round 2 (ci/life2, 2026-11-21):** four more files, the same rules (ticked from index.js, local + cosmetic, hashed sites, no toasts).
- 🐦 **Pigeons** (`pigeons.js`, tune `PIG`): rows of 3–6 on ~20 % of the houses' roofs (`PERCH` per model: the duplex's ridge, the
  townhouses' parapet, the Midwood house's flat top, the rowhouses' cornice — model frame, through `ctx.town.homes` like homes' `DOORS`), gangs
  of 3–7 pecking on the pavement (~3.5 % per 7 m of a street side) and always one outside the bakery / the pizza shop (`ctx.town.spot`). Only the
  flocks within 75 m are simulated + drawn (≤ 72 birds, ONE InstancedMesh, the wing flap in the vertex shader like atmos' birds). A `honk`
  within 35 m, running (> 4.2 m/s) within 3.6 m of a gang, the car > 8 m/s within 8 m (> 15 m/s within 13 m) → they burst up (a flutter,
  event `life:pigeons` {x, z, why, kind, n}), circle the block, and glide back to the same perch once she's ≥ 14 m off (roofs: 10 m). A coo
  from a flock within 18 m every 7–15 s (not at night / in the rain). 🌍 Online the same triggers fire for the OTHER players drawn on
  this screen (`ctx.mp.drawnPeers()` — strangers' ghosts — + `ctx.party.friendMovers()` — friends in a party: `{x, z, mps, foot}`, read 4× a
  second; a peer's honk via `mp:honk` at her drawn spot): a friend running / driving fast through a gang sends it up on every screen that
  draws her — 0 messages (ci/samestreet2).
- 💨 **Smoke + steam** (`puffs.js`, tune `PUFF`): ONE InstancedMesh of camera-facing soft puffs (a small shader, premultiplied blending so
  the alarm's glows are additive in the same draw; typed arrays, ≤ 220 + 16). Chimney smoke on a COLD day (`coldNow()`: snow, winter, or
  Nov–Mar by the device's date; `?lifeCold=1|0`) from ~50 % of the chimneys (75 % at night) — `CHIMNEY` tops per model (the duplex, the
  Midwood house), the nearest 10 within 150 m; the wind's gusts lean it over. Midwood's MANHOLES: covers in the lanes (~4.5 % per 7 m, not
  at a crossing; a second InstancedMesh, "CON ED" on a canvas), 70 % of them steaming (thicker when cold), the nearest 5; her car swirls
  the cloud as it punches through; a hiss loop at the nearest one within 12 m. The bakery's / pizza shop's OVEN VENT on the roof (`VENTS`, from
  `ctx.town.spot`). Walking into the steam / past a vent → Lulu's line (once a visit each).
- 🚨 **Car alarms** (`alarm.js`, tune `ALARM`): town/parked.js already shoves a bumped car and plays 4 whoops; its `town:parkedHit` now also
  carries `obj` + `alarm` (the tiny additive hook). Then: the hazards blink amber at the model's four corners (its bounding box, measured
  once per model) for 5.2 s, the alarm's tail plays positionally ON the car (WHOOP ×6 … BEEP ×3, kind `lifeAlarm`), and at 1.8 s the
  nearest townsperson (`ctx.town.people()`, ≤ 28 m) or a window of the nearest house yells (a bubble).
- 👣 **Friends' footsteps** (`friends.js`): the 4 nearest friends walking (`ctx.party.members()` + `remoteCar(uid)`: `foot`, `anim` 0 / 3,
  `vx/vz`) within 26 m step on the same rhythm as hers with the surface under THEM (town `hideSpot`, a puddle, snow, a car roof by `footY`).
- 🙋 **The crowd answers a honk** (features/homes/crowd.js `crowdHonk`, a small additive change): a kid waves back ("HONK AGAIN!"), a grown-up
  jumps + points and yells (`PED.honk`) or "Nu?!" (`PED.honkNu`); `homes:honked` carries `kid`.
- **Lines**: every round-2 line (Lulu's, a neighbour's) goes through ONE budget in common.js (`lineFree` / `luluLine` / `npcLine`: ≥ 40 s apart,
  chatter Quiet = none) so the `calm` per-minute count doesn't move. **Perf**: ≤ 3 more draw calls (puffs, manholes — Midwood only — and
  pigeons, each only while it has something to draw); the `life2` test measures Midwood on vs off. Test: `scripts/tests3d/life2.js`
  (friends' footsteps through `debug.fakeParty`: a real party needs two pages + the relay).

**Round 3 (ci/life3, 2026-11-21):** three more files + two tiny additive hooks, the same rules.
- 🪟 **Windows at dusk** (`windows.js`, tune `WIN`): the town engine warms every house window at once (one shared material —
  right far away, a switch up close). Over the houses within 110 m life lays its own pane on each FRONT window (measured once per
  model from its own geometry: front-facing "Window" faces merged into rectangles — like seasons' `frontWindows`): until a room
  lights it's deep-blue glass covering the town's glow; each house has its own night level between 0.1 and 0.62 (atmos' `night`)
  and its rooms come on a beat apart (84 % ever light), so the street lights up a few windows at a time; ~1 house in 9 has a
  ground-floor TV (a flickering blue); after a while at full night ~⅓ of the rooms go dark (bedtime); at dawn the rest switch
  off as the night level falls. Houses the town built `dark` (nobody home) are left alone. ONE InstancedMesh (≤ 360 panes, nearest
  houses first; matrices written only when the set changes — every 0.5 s / 8 m — per frame one vec4 each), premultiplied blending
  (a dark pane covers, a lit one adds), faded out over its last 30 m into the town's own glow.
- 🌬️ **Cold air** (`breath.js`, tune `BREATH`): on a cold day (`coldNow()`) when it's dark / snowing / winter: Lulu's breath
  (2–3 small puffs in front of her face every 2.5–3.4 s, every 1.1–1.5 s running and for 6 s after a run), the named townsfolk
  within 22 m (`ctx.town.people()`) and friends walking near her (`remoteCar`); on any cold day in town the car's tailpipe steams while
  it idles / crawls (< 9 m/s, thinning with speed); 🌫️ at DAWN in town (atmos' clock > 0.86 or < 0.06, not snow / heavy rain;
  thicker when the ground is wet) up to 26 low mist banks 5–34 m around her drift with the wind and burn off — her car stirs them.
  All are puffs.js' instances (no new draw call); puffs.js now also ticks outside town (her breath on foot / a hotwired shoulder car's alarm).
  `?lifeMist=1|0` previews. One "Brrr!" line a run (the shared line budget).
- 🚨 **A fumbled hotwire** (alarm.js): foot's `hotwireFail` now emits `foot:hotwireFail` {obj, key, x, z, town} (the tiny hook) →
  the same hazards + alarm tail as a bump, starting at once (no shove whoops before it), and in town the owner / a window yells
  about THAT ("Young lady! That is NOT your car!"). Works on the highway's shoulder cars too (no yell there: nobody around).
- 📻 **The radio looks out of the window** (`radio.js`): rain / snow / fog starting, the rain stopping, the sunset (clock 0.47) and
  nightfall (0.66) are offered for 70 s as a TOPIC; the next time a talking station (SIMCHA / SMOOTH / KVETCH / DOVID DOV FM)
  picks a line, its DJ talks about that instead (per-station lines; LULU FM has no DJ). Through `ctx.hustle.radio.topical(fn)`
  (the tiny hook in hustle/radio.js: fn(station) → a line | null, asked after the live news) — the radio's own ticker and timing.
- ⛈️ **After the thunder** (`storm.js`): atmos' clap now emits `atmos:thunder` {near} (the tiny hook in weather.js); in town a dog
  barks 0.4–1.1 s later (two after a close one, the next door may answer — ambience.js' `happen`), a close clap (near > 0.55) makes
  the lit panes flicker for 0.5 s (windows.js `blip`: the power nearly went) and Lulu on foot jumps ("EEK! …I meant to do that.",
  once a visit, the shared line budget).
**Perf**: +1 draw call (the panes, only in town at dusk / night); see the `life3` test (Lakewood, night, cold, on foot).
Test: `scripts/tests3d/life3.js`.

**🌙 Night life (ci/nightlife, 2026-12-04):** the towns feel different after dark, the SAME for every player (the shared day
clock + the town's seed / hashes; no relay messages). Never on Shabbos / Yom Tov / a fast (`ctx.seasons.day()`): those keep
their own quiet. Dina's mode: life is off there.
- 🏪 **Shops close** (`features/storefronts/index.js` › `shutters()`, tune `SHUT`): a shop with hours rolls its window shutters
  down when it closes (its hours on the world clock, hours.js) and up when it opens — part of the storefronts' ONE mesh (a 5th
  texture cell; a shutter that's up is folded into its roller, zero height), rolling ~1 s when she's within 45 m. Late places'
  windows stay the town's night glow.
- 🧍 **Who's out** (`features/homes/crowd.js` › `NIGHT`, `addNight`): over atmos `night` 0.55 strollers / scooters / shoppers /
  the mail go home with the kids; dog walkers + bochurim stay out; night-only people come out over 0.5 — two night-shift workers
  in hi-vis (online: round a block on the world clock like the shared walkers) and a late crowd of four by the pizza shop's door.
  `ctx.homes.crowd().night` = { shift, late, out, home }.
- 🧍 **Standers + holds** (ci/jlm3, `features/homes/crowd.js` › `STANDERS`, `HOLDS`): a town's people who stay put are the crowd's
  own — `ctx.homes.standers(townId, fn(R) → [{ x, z, h (local), look, sit?, chat?, show?(), quiet?, pray?, lines?, top/bot/hair? }])`
  (seeded per town; a porch-kind ped with `stand: true`: the rigs' faces + hair + idles near her, the LOD far off — sitting ones
  squat; `show()` gates them (the shuk's hours); `quiet` = no ✋ / no reactions; `pray` = hands holding a book + a slow bow, at
  their own pace (the Kotel's people, landing 2); they never pull the lens in — `crowdCamBlock`
  skips them). `addHold(townId, fn(lx, lz))` = a walker waits before stepping onto that local point (Jerusalem: the trackway with a
  tram coming); the town's crowd config adds `near: { max, rig }` (the full-figure cap + × each look's pool; the radius draws in
  when more are about, nearest first; a full pool falls back to the LOD, never vanishes), `lod` (the far pool), `talk` (the
  town's SAY HI lines), `kerbEnds: true` (walkers turn back at the kerb of the street theirs ends at, not in its middle).
- 🚋 **A street tram** (`town/rail.js` › `buildTramway`, ci/jlm3): `rail.dwell` (s at each stop — Jerusalem 14), the platform-side
  doors are their own two meshes (`tr.doors.set(open)` on the dwell), `rail.trackway { half, every, cross: [[z, w]] }` (a basalt
  band, white lines, bollards with colliders, gaps at the stops + crossings), the terminus' buffers past the nose
  (`rail.bufferAt`). `useit/station.js` on a street stop: ✋ RIDE from anywhere on the island (outranks the bench), the bench's ✋
  counts down to the next tram, sitting there as it comes the ✋ is RIDE, on board ✋ = stay on one more stop; the stop never
  takes the camera (it only turns hers, ≤ 0.5 rad/s, standing still with the look idle); the tram is solid to her and rings +
  nudges her off its track (the shared timetable never brakes for one player). Test `jlmtram`.
- 🪧 **Where she is, on foot** (`town/index.js` › `here()`, ci/jlm3 landing 3): the blade at the top reads the first of
  `def.squares` that holds her — a circle `{ name, x, z, r }` or a box `{ name, x0, x1, z0, z1 }` (local m; Jerusalem: the Kotel
  plaza, the Jewish Quarter, David St, Jaffa Gate, the Old City, the shuk, Zion Square) — else, on foot, the street nearest HER
  (≤ 40 m; it used to read the parked car's street), else the car's.
- 🗣️ **More business on a townsperson** (`town/life.js` › `TALK_HOOKS`, ci/jlm3): `ctx.town.talkHook(town, id, { label?(r),
  act(r) → truthy })` takes that person's ✋ (rule 13: the hook's own menu; its "just chat" calls `ctx.town.chat(r)`, their
  own next line); `ctx.town.person(id)` → the live record (its Person in `r.p` — a feature may walk them: Moti's tour).
  Dodah Ruchie's ✋ (ilhotel's couch) takes extra business the same way through `ctx.ruchieBiz` [{ offer(P), label(P),
  act(rt, who, o, P) }] — offered in the one menu with the couch.
- 🗺️ **Things to do in Jerusalem** (`features/jerusalem/do.js` + `list.js` + `sheshbesh.js`, words `dolines.js`): seven
  played things, none paying coins (golden rule 5) — the tour, Ruchie's shuk list (her purse in ₪, never coins), the tastes
  passport (stamps; the shuk's buys arrive through `shops:good`), shesh-besh, the busker's clap-along (`town/sfx.js` › `tune`,
  `clap`), a café sit-down, a postcard. Save `store("jlmdo")`; ONE 📱 row (`jlmdo`); pins `jlm:tour|busker|sheshbesh|postcard|
  sabich` + `jlmtour:<stop>` while on the tour; gifts + posted cards → texts on the next `town:enter` of Midwood. `ctx.jlmdo`.
  Test `jlmdo`.
- 🌙 **Moments** (`features/life/night.js`, tune `NIGHT`): garbage night (≈ 8 % of houses put a can by the front walk — hashed by
  house; walk / roll slowly up to one and, at most once a can a night, a raccoon pops out, stares, scurries off over the lawn; an
  earn first "raccoon"), motion-sensor porch lights (≈ 1 house in 4: walk up its front path → a click + a warm lamp + a pool of
  light for 22 s), a far train horn on the world clock (every 3½ min), the bakery's ovens before dawn (3:30–6:30 its vent puffs
  twice as hard — `PUFF.dawnBake`). Three draw calls at most (cans, the raccoon, the lamps — the raccoon's eye-shine rides the
  lamps' quads), only while dark and near. `ctx.life.info().night`.
Test: `scripts/tests3d/nightlife.js` (the clock, Shabbos, the moments, a night picture that reads, the budget on LOW + MEDIUM:
Midwood's Avenue M at 10 pm — LOW ~142 draw calls / ~110k triangles, MEDIUM ~141 / ~113k average, a passing B / Q train's frames peak ~121k).

**Banks, heists & robberies (heist):** CARTOON ONLY (the owner's call; 12+): the robbers' "weapons" are a banana, a water
pistol, a baguette and a confetti blaster (`heist_props` Prop_* nodes), nobody is ever shot, nobody is hurt beyond the
usual knock-down / heart rules, the cops bring a stun net and a spike strip. **The bank is town DATA**: `uses.bank` in
`towns/lakewood.js` (Main St, beside the Simcha Palace) and `towns/midwood.js` (Avenue J, re-tinted limestone + a green roof)
places `heist_bank` (merged by kit.js like any building: ~0 extra draw calls) with its sign in the town's atlas; `T.spots.bank`
is its door. On foot ✋ ENTER (a `ctx.foot.addSpot`) opens the interiors engine's `bank` (`defineInterior` from
`interiors/engine.js`; the town `allowState("interior")` — but only the town's own buildings keep her in town — the bank and features/homes' houses (`home`; `TOWN_INTERIORS` in `bank.js`) —
any other interior there still leaves it quietly). **Robberies** (`robbery.js`, gated `ctx.enabled("heist")`, Cruise only, never in a chase / a job / the
tutorial): in a town the getaway car is a town driver started at the door (`ctx.town.addDriver(kind, { at, cruise })`, an additive
option), on the highway it's a traffic car fleeing in its lanes at 0.8 × her top with a cosmetic cruiser (`ctx.law.lightBar` + an
`A.spatial` siren) behind — in a town that cruiser joins at `ctx.town.copSpawn` and chases the getaway car round the corners with `ctx.town.copRoute(c, u, target)` (the optional target: anything with `{x, z, s}`, default Lulu); `data.pit` lets features/moves PIT it (a one-word addition to its `isCop`), `onCrash → false` makes rams
free; `ctx.law.hold()` every frame while it plays (helping is never a crime). The scheduler also runs while she WALKS round a
town (the `hud` hook; at most `TUNE.robbery.footMax` a run): it picks a door 8–30 m from her and the robber fights his money
bag in the doorway for `footFumble` s before he lugs it to the car — the window for the ✋ TACKLE (an `addSpot` with `first`). **The job** (`job.js`): state `heistJob` (⏭, in game
time; `ctx.town.allowState`) → `ctx.law.startChase("BANK HEIST (WITH A BANANA)", { heat })`; results come from `cop:chase` {result}
(escaped / disguise / left / safe → paid; busted → wait for `law:arrest` or a talked-out pull-over) and `law:arrest` (law's arrest now leaves a town BEFORE making its cruiser — the town's quiet exit used to clear it); a clean escape
`ctx.law.addWarrant`s the charge. law's `data.js` carries the charge's weight, cop / Lulu lines, the lawyer's argument and
`CHARGE_COURT` (prosecutor + judge lines, read by `rules.js courtLineFor` in court.js). **Snatchers** (`snatch.js`): the moped is a
plain Object3D (never a traffic car — on foot that would knock her flat), the take is `min(45, 12 % of the wallet)` and catching
him `wallet.add`s exactly that back (+ a bonus); the car thief swaps the `ai` of foot's parked-car stub (found via
`ctx.foot.parkedCar`) for a lurching learner that brakes when she's within 5 m, and every ending leaves her car parked and
drivable. **Gear** (`gear.js`): hooks only (`controls` / `update`), reads law's chasing cruisers from the traffic (`data.law.mode`),
uses streets' `puncture()` for the flat when it's there and `ctx.feel.damage.hit()` for a dent. One objective chip
(`.heist-chip`, sub-lines `.hud-secondary`) + one pooled beacon cone; no other HUD. **In a 🎉 party** every gate is
`common.js live(what)`: only `PARTY_OK` (`gear`, `snatch` — which also covers the car thief) runs, on a Road Trip / Free Roam
run with no party game on (`partyFree()`); robberies and the job stay solo (the parity table). Tests: `scripts/tests3d/heist.js`,
`partyheist.js` (the party side).

**Rest areas (exits):** a service plaza off the highway every ~7 km in Cruise and Story (`REST` in `exits/index.js`), planned
≥ 2 km ahead and slid clear of the town's interchanges, pull-in places, big reserved stretches and (Story) the family stops.
No district and no fade: everything is in the highway's road coords (u = s − rest.s, d) — `layout.js` is the whole plaza as
DATA (decel lane, off-ramp, the lot, on-ramp, accel lane; props, colliders, people, ✋ spots, the two drive-up bays) — and
`build.js` draws it in `chunk:build` (ONE asphalt mesh, stall lines, gores, the props merged with town's `kit.js` Merger,
every sign face from one atlas: ~8–10 draw calls a chunk). Its lanes (decel lane, ramps, gores, the drive aisle, the accel
lane) are `paved` 3 — nothing stands on them — the rest of the lot 2 and its lawn / verges 1, so the car drives
the lot at road speed and foot walks it without the wilderness (the reserve also clears foot's grass / mud / fence visuals).
Drive-up bays go through `ctx.places` (`exits_pump`: nitro for coins; `exits_garage`: Mendel takes the dents out via
`ctx.feel.damage.repair("mechanic")`, and a flat via `ctx.streets.repairTyres()`); on foot one `ctx.foot.addSpot` spot picks the
nearest thing (talk to travellers, the food court `choose()` menu, the restroom gag and the picnic sit in `ctx.foot.script`, the
vending machine, the souvenir stand's deal of the day written to the shared save, Kugel the dog). The cast is pooled npcMan /
npcWoman / npcKid (+ law's K9 as the dog) spawned only within ~250 m, casting no shadow and hidden past 40 m from the camera; parked cars are merged, shadowless. While she's in the lot
`G.noPullOver` is set (stop = get out & walk; the roadside pull-over is retired anyway). The 🅿️ Parking Challenge's
course stands in the truck lot beside Mendel's garage (features/parking/course.js — see **The Parking Challenge on a lot**). HUD: the decel-lane cue (a prompt) and the next-exit
chip (`.exits-chip.hud-secondary` in the "center" slot, only ≤ 1 mi ahead — interchanges and rest areas). Gated by
`ctx.enabled("exits")`; in a 🎉 party the rest areas are seeded (see the parity table) and the visit is personal (presence ⛽).
`scripts/tests3d/exits.js` covers passing / both branches / the rest area; `partyplus.js` the party side.

**The airport (airport): ✈️ JFK, stage 1 — the exit and the kerb** (roadmap 12; plan + the owner's decisions:
`3d/docs/airport-plan.md`). **ON by default** since the interchange planner was split per town (`ci/exits2`): it is planned FIRST from
fixed data and the towns' exits keep out of its zones (`town/exit.js` › `clearOfPlaces`); `?airport=0` turns it off, `?test` runs
need `&enable=airport`, or `ctx.airport.debug.placeAt(s)`. `features/airport/`:
`layout.js` (DATA) · `plan.js` (where + world geometry) · `build.js` (drawing) · `planes.js` · `life.js` (the kerb vehicles,
the doors, the fence joke) · `lines.js` (all text; parody airlines only — Kugel Air, El Oy, Shmear Jet, Nu? Air).
**Engine choice — a small engine of its own** that borrows from both existing ones: the INTERCHANGE is the town exit's
shape in highway coords (u = s − exit, d — taper, a parallel decel lane with EXIT ONLY, the `exits_gantry`, a painted gore +
cushion, a RAMP 30 advisory, an off-ramp that eases away to d 30 at u 60, guardrails; from u 600 the on-ramp back, a merge
gore, the accel lane to u 840; advance signs ✈ JFK AIRPORT 1 MI / ½ MI / LAST EXIT with an EXIT 12 tab) and, like a
REST AREA, everything is in the driving scene on `paved` ground with its colliders in the highway's chunks — no district, no
fade. But the airport itself is RIGID: its own frame (`frameAt(E)`: origin on the highway's centre line at u = `UA` 330, f
along the road's heading there, r to its right — like an attached town's `PL.ROT`), because an airport isn't a ribbon that
bends with the road (a straight runway, a rectangular terminal). Not the town engine: an airport isn't a street grid
(no blocks, no drivers, no TownRoad), and a district swap would cost a cut / a ~1000-step build for a car park. Two cubic
Béziers (world space, built from both ends' exact poses) join the ramps' ends to the loop's legs, so the joints are exact
on any bend. **Layout (f, r):** the fenced LANDSIDE f ±175, r 55 → 245: a one-way loop (up the west leg at f −150, the kerb
road at r 190 — three lanes, the terminal on her right: DEPARTURES then ARRIVALS — round to the east leg, down and out), the
lot inside the loop (seeded parked cars, a pay booth), the kerb sidewalk r 195 → 203, Terminal 4½ (`airport_facade`, the
OUTSIDE — stage 2's hall is `airport_terminal`) r 203 → 238; the AIRSIDE behind the runway fence: the apron + three gates (jet
bridges, parked jets in liveries), the tower, the taxiway, the runway (r 330 → 375, f ±450). **Placement** (`plan.js`) is a
pure function of FIXED data (the constant highway, the world's places, the journey's stops + the coast — Cruise layout), so it
is the same metre every run and on every friend's screen: from `AIR.first` (5.9 km) it slides on in 50 m steps until FIT (no
highway sample inside its box `BOX` from 3 km back to 3.6 km on, and every landside / airside point finds its nearest highway
point with the road's own ±120 m local search — `car.s` / foot's s stay smooth in there) and clear of places, the journey's
stops (±1.1 km) + the coast's ocean, the towns' planned interchanges (± `townGap` 1.5 km: their attached towns) and the rest
areas. The search runs a few candidates a frame (`searchSteps`). `plan(E)` reserves the ramps (d 7.2 → 70), the airport
(±640 m round E + UA, d 7.2 → 3000) and a thin strip (d 9 → 22, signs → accel lane + 1.5 km) that the towns' and rest areas'
SOLO planners see as busy (`reservedRight` / `clearAt`), and adds the three highway signs. **Ground:** a `paved` predicate —
3 on every lane (the highway-side lanes in (u, d), the roads as world polylines in a hash grid), 2 on the whole landside (the
car drives it like road; a lawn too — no world fence push at |d| > 70). **Foot:** `ctx.foot.bounds.free` (a tiny registry in
foot's `bounds.js`: predicates (x, z) → no world fence there) holds the landside, so walking 200 m off the highway isn't pulled
back; its own fence (posts every 1.4 m, `kind: "fence"`) keeps her in. **Colliders** ride in the highway chunk of their
nearest s (`G.byChunk`, added on `chunk:build`); the kerb vehicles' circles are live objects in the kerb's chunk. **World:**
`world.keepBehind` (a tiny core addition) keeps 900 m of highway chunks behind her while she's round the airport (the ramps
stay drawn from the kerb). **Build** (`build.js`): its own group, ~120 small steps (~3 ms a frame from 2.6 km out; dropped
3.2 km away; the sign font + emoji are warmed at boot, the atlas is drawn a cell a step and kept for the next build): ~40k
triangles, 40 meshes — every surface one mesh (ramps, the loop, the lot, stall lines, walks, gores, the
kerb paint, apron, taxiway, runway), the chain-link fence one alpha-tested mesh, every static model + guardrails + fence posts
merged by the town's `kit.js` Merger (160 m clusters), every face of text one quad mesh from one atlas. **Planes** (`planes.js`):
3 planes, each livery's model BAKED into one vertex-coloured geometry (`bake.js`) and instanced — packed, so only the live ones are
drawn (~5 draw calls for the sky; the gear its own set that folds to nothing in the air), a pure function of
one clock (the party clock with friends): every 32 s a departure (roll, lift off past the terminal, a climbing left turn back
over the landside and the highway) or an arrival (in from over the highway, line up, touch down, roll out); a soft shadow quad
under each along the sun; a jet roar on `A.spatial` (kind `airportJet`). **Life** (`life.js`): 5 taxis + 2 shuttle buses
(baked + instanced: one draw call a kind) drive their own closed loop (the right-hand lane all round, through the lot's aisle), the taxis queue on the
ARRIVALS kerb, the shuttles stop at DEPARTURES and pull out to the middle lane; they stop for her (car or foot) and her parked
car. The terminal doors: ✋ "🚪 TERMINAL 4½" — opening soon; once stage 2's hall is in, `ctx.airport.terminal.warm()` within
22 m and `enter({ door })`. **The runway fence joke**: pressed against the airside fence (~0.7 s on foot, or nosing the car into
it) → Officer Segal of airport security rolls up on his Segway (sometimes a parked jet honks first), two lines, Lulu answers, he
rolls off — speech bubbles only, 4 variants in turn (`SEGAL`), at most 2 a visit 25 s apart (after that, one line of Lulu's).
Cartoon only: nothing about real security procedures. **Budget** (test `airport`, 1280×720, the kerb's busiest view; AGENTS §7 › Airport): ≤ 240 draw calls / ≤ 120k triangles
on MEDIUM and LOW (measured 209 / 118.9k), the build's slices p95 ≤ 10 ms / worst ≤ 60 ms on a CI runner (3.9 / 30.5).
**HUD:** the decel-lane / ramp cue (a prompt) and ONE banner on the first
arrival of a visit (`prio 1`) — no toasts. `G.noPullOver` in the landside (stop = get out). **Party:** OFF in a 🎉 party for now
(the towns' party planner doesn't know about it — `ctx.airport.debug.party(true)` turns it on); the placement is already fixed
data, presence "✈️ at JFK" and the planes on the party clock are wired. `ctx.airport` { on, planned, ready, inside, spans(),
debug }; events `airport:enter` / `airport:leave` {s}, `airport:door` {f, in?}, `airport:fence` {variant}, `airport:built`
{ms, steps, worst}; stats `airportVisits`, `airportDoors`, `airportFenceTries`. Models: `3d/blender/assets_airport.py`
(`airport_facade`, `_tower`, `_jetbridge`, `_plane`, `_taxi`, `_shuttle`, `_booth`, `_segway`, `_guard`, `_windsock`,
`_suitcase`; it reuses the exits' gantry / cushion / advisory / guide / lamp and the town's LOD cars). Test:
`scripts/tests3d/airport.js`. The advance signs + the gantry: `3d/docs/airport-signs.jpg` (1 MI · ½ MI · LAST EXIT · the gantry).
**Airport › Polish (`ci/airport-polish`, 2026-11-21).** **The chase** (`chase.js`): highway cruisers that follow her off the exit
drive the airport's ROAD NET — six world polylines meeting at four junctions: the highway's right lane → the decel lane → A (the
gore) · A → the highway → B (the merge) · B → the accel lane → on · A → the off-ramp → the road in → up the west leg → WA (the lot's
aisle) · WA → the kerb road past the terminal → EA · WA → the aisle → EA · EA → down the east leg → the road out → the on-ramp → B.
A route = the cruiser's nearest point on the net → the shorter way round the junctions (Dijkstra on 6 nodes) → her nearest point →
straight to her (she may be in the lot); while they SEARCH it goes to where they last saw her, on a pull-over to its stop behind her
car. Law asks through two small hooks in `features/law/cops.js`: `hook("copRoute", (c, u, chase) → { gap, aim(la, out) } | null)`
(used for `chase` / `pull` units outside a town; null while both are on the highway's own lanes) and `hook("copSight", (ax, az, bx,
bz) → true | false | undefined)` (the terminal + the tower block the view; the open landside doesn't — the highway's "roadside on a
bend" test would have blinded them past 11 m off the road). Any other place off the highway with roads of its own can use them.
**Kerb collisions** (`life.js` `V.collide`, an actor): her car meets the taxis + shuttles with traffic.js's own collision —
circles, a push apart by mass (taxi 1.2, shuttle 5), the impulse — so a hit over 6.5 m/s costs a heart like traffic; past `KERB_HIT
.knock` (taxi 3.5 m/s, shuttle 9) the vehicle slides + spins (damped like a traffic wreck), its driver yells (`L.KERB`), then eases
back onto its place in the loop (1.6 s; the ones behind queue, they also stop for a cruiser). The vehicles' circles in the kerb chunk
are now foot's only (`off` while she drives). **LOW** (`build.js` `setLow`): what the LOW tier leaves out — two of the three parked
jets (+ their livery faces), every other parked car, 8 of the 20 lamps, the bottom fence's trees, the windsock, the facade's trim /
door mats / hedges (`splitTemplate`) — is merged LAST into the same clusters, so LOW is one draw range per merged mesh (no extra draw
call on MEDIUM) and the atlas mesh's last quads; their colliders switch off with them (`notLow`). ~9.3k triangles left out at the
kerb (AGENTS §7 › Airport for the numbers; the test counts the shadow pass too now). Also: the roads in / out share the ramps' mesh
(2 draw calls fewer). **Airport security at the kerb** (`security.js`, the owner's decision 10): a WANTED Lulu (law's stars — a
chase, a fugitive stretch, warrants she hasn't changed her look since) in the landside → Officer Segal's Segway (12.5 m/s — "it has a
WARRANTY") + Rex roll out of the nearest door: at the wheel he rides at her window and holds her car to `SEC.carCap` 4.5 m/s
(a "controls" hook: throttle off, a touch of brake, no nitro); mid-chase he keeps the cops' eyes on her (`ctx.law.spot`), with
warrants only he radios it in (`ctx.law.callIn`); on foot Rex has her shoelace (`ctx.foot.bounds.slow` × 0.5) and after 3.5 s a
foot cop comes out of the doors (`ctx.foot.startChase`). He gives up at the landside's edge ("Next time, ma'am!"), when she's no
longer wanted or after 32 s (the battery). Once a visit, solo only, speech bubbles only; events `airport:security` {how: kerb |
radio | gone}, `airport:bump` {kind, impact}; stats `airportSecurity`, `airportKerbBumps`. **Switch-on model** (`plan.js`
`PLANNING` / `zones()`): the airport FITs only at a few stretches of the constant road (8.8–8.9 km, 22.4–29 km…), so after
`ci/exits2` it is planned FIRST from fixed data and the towns + rest areas keep out of `ctx.airport.zones(s0, s1)` — the steps:
`3d/docs/airport-plan.md` › Sync log, AGENTS §7 › Airport. `ON_BY_DEFAULT` in `index.js` is the switch. **The chase cam's walls**:
`ctx.airport.camClip(tgt, dx, dy, dz, D)` — Terminal 4½ and the tower as boxes in the airport frame (a pad of 0.3 m), asked by
foot's `cam.carClip` (the same slot a town's blocks use; null away from the airport) — a chase round the kerb no longer parks the
camera inside the terminal (ci/qaweekend's flat-colour frame; `qaweekend-air` checks it). The doors' boards are a plain door sign.
**Airport › Kerb (`ci/airport-kerb`, 2026-11-21) — the polish's two leftovers.** **A bust at the kerb** stops right where she
is: law's pull-over (`features/law/bust.js` `autoLulu`) used to steer for the highway's shoulder (`pullDAt` → d 7.9) — at the
kerb, 190 m from it, she crept a few metres and turned ~30° toward the highway while braking. Law now asks one more small additive
hook first, `hook("pullOverSpot", car → { h } | null)` (`bust.js` `pullOverSpot()`, exported): an answer = brake right there,
facing `h`, no roll-on; the roadside shot (`roadsideShot`, also the arrest's) is taken along `h` too. Null = law's own shoulder,
unchanged everywhere else. The airport answers (`chase.js` `pullOverSpot`) off the highway's own lanes on its right side (the
ramps, the roads in / out, the loop, the kerb road, the lot): `h` = the road net's direction at her nearest point, the way she's
already facing (off the net, in the stalls: her own heading); the cruiser's `copRoute` already brings it to its stop 7.2 m behind
her. Any other place off the highway with roads of its own can answer it. **A cruiser's shove** can't put her car on the kerb
sidewalk (`chase.js` `KERB_EDGE`, no geometry): law's `crash` event with a law car (`e.car.data.law`) arms the kerb edge for
`hold` 2.5 s (only if she's on the road then — she may still drive up on the sidewalk herself); while armed, every frame after
traffic her car's outer edge toward Terminal 4½ (its two circles + radius) is held at the kerb line `WALK.r0` + `give` 0.25 m along
the terminal's kerb (f `TERM` ± 22), her velocity into it is dropped (`bounce` 0.2), and a cruiser pressing on her is pushed back
off her car (nosing into her: it stops, then eases on at law's own pace) — so it can't drive through her either; still pressing =
still armed. Debug `ctx.airport.debug.pullSpots()` / `kerbHolds()` / `KERB_EDGE`; test `airport` steps "kerb bust" + "kerb shove"
(a lean + a ram; before the fix: 29.5° off at the window, the lean put her car at r 200.6 — against the terminal).
**Airport › Cars you can take (`ci/jfkcars`, 2026-11-29; the owner: "jfk cars should be drivable just as any other cars").**
`borrow.js` hands the airport's vehicles to the SAME code paths the towns use — no copy of them. **The lot's parked cars**
(merged decor): each has its own merge tag (`build.js`; `town/kit.js` takes an array of tags, so a LOW-cut car keeps LOW's
tag too); she walks within 10 m → it lifts out of the merge (`hideTagged`) as a real model and joins foot's parked cars
(`ctx.foot.addParked`) → ✋ 🚗 HOTWIRE CAR, foot's minigame, alarm and law; taken → `gone` + its two colliders `off` (LOW's
switch leaves a gone one off); 24 m away it settles back. **The kerb's taxis + shuttles** (instanced, on life.js's own loop):
one STANDING within 9 m (the nearest 2) is hidden on the loop (`V.hide`, its place kept: the ones behind queue) and a real
traffic car stands in (kinds `airport_taxi` / `airport_shuttle`, free-placed + held, `data.jackParked` — streets' `jackable`
lets exactly that through) → streets' ✋ 🚕 JACK THE TAXI / 🚌 JACK THE SHUTTLE (its door, the yanked driver, `crime()`);
jacked → `gone` for the visit; she walks 18 m off / gets back in a car → `V.show`. A MOVING one: ✋ 🚕 HAIL (foot's odds; a
shuttle always stops) → `c.hold` brakes it beside her → foot's hop-in (`ctx.foot.hopInto`). **Security as a witness**
(`SEE`): a theft within 40 m of a terminal door, 28 m of the lot's booth or 45 m of Officer Segal, that no highway cop
already saw → `ctx.law.startChase` (a failed hotwire → `addWanted`); security.js then sends Segal + Rex for a wanted Lulu.
What she drives off in is just a car (the airport's roads, the on-ramp, fuel, care); her OWN car left in the landside is a
legal lot for ctx.cars (`TUNE.hwLot`). Nothing pays; the 🚕 JFK taxi JOB (stage 3) is her own car's fares, untouched.
Multiplayer: a LOT car she takes is gone for everyone at JFK (one reliable event `jfklot` {e: the exit metre, i: the seeded lot index}). **The kerb on the world clock (`ci/jfkkerb`, `kerbclock.js`):** online with no group (town/shared.js's `shared()`), each taxi + shuttle's place round the loop is a pure function of the world clock — the rank is a rota (one taxi leaves the head every `KC.D` 34 s, drives a trapezoid lap to its queue place, moves up one place a slot), the shuttles dwell `KC.shDwell` then lap; positions are unwrapped loop metres (continuous for ever). life.js keeps only a LOCAL lag per vehicle (her in the way, her parked car, a cop, a knock, a stand-in, a hail) that catches back up ≤ `KERB.catchUp` m/s; the lag integrates the clock's own step, so slow frames don't drift. Online the taxis keep to the kerb lane and the shuttles to the middle lane (double-parked at their stand) so the two schedules never meet. A taxi / shuttle she jacks or hails → gone from every kerb. **Remembered (`ci/jfkmemory`):** whatever she takes at JFK (a lot car, a taxi, a shuttle) is a room note (`ctx.roomMemory`, room `jfk:<exit metre>`, key `l<i>` / `t<i>` / `s<i>`, `BORROW.memMins` 20 min; one message) — gone for everyone there now and for whoever arrives later (recalled when the airport builds); when the note ends it comes back visibly on every screen (`onRestore`): a car in that paint drives into the lot space, a replacement taxi / shuttle pulls round from `BORROW.backFrom` m behind its place. A kerb note from another player applies only where the kerb is on the world clock (the same index = the same taxi). Without roomMemory (an older build) the one-time events `jfklot` / `jfkveh` of before. Offline, in a party, in Dina's mode: the old loop exactly. Debug: `kerbShared(v, t)`, `kerbAt(ms)`, `kerbDrift()`, `kerbIsShared()`, `kerbLags()`. Test `jfkcars` (phone + controller + the event).

**Airport › Terminal (airport, stage 2 of roadmap 12 — `features/airport/terminal*.js`, `ci/airport-terminal`):** ✈️ ONE
walk-in hall at JFK ("TERMINAL 4½") on the interiors engine (`defineInterior("terminal")`, model `airport_terminal` +
`airport_terminal_props` from `assets_airport_terminal.py`). The plan + the owner's decisions: `3d/docs/airport-plan.md`; stage 1
(`ci/airport`: the interchange, the kerb loop, the terminal's OUTSIDE + its doors) owns `features/airport/index.js` and calls
`ctx.airport.terminal.enter({ door, exit })` from the doors' ✋ spot (warm it within ~22 m: `warm()` → the step in is a soft cut).
**The hall, left (landside) → right (airside)**, x ±28 m: the terminal doors (Spot_door) · check-in for the parody airlines
(Kugel Air, El Oy, Shmear Jet — `AIRLINES` in `terminal-data.js`: an agent each, a hello pool + three questions) + Bubbe Faigy's
overweight bag on the Kugel Air scale (wear her sweaters: Lulu puffs up · "lighten" a kugel · sit on it: the scale goes UP) · the
departures board (a canvas: `FLIGHTS` + `STATUSES`, a row split-flaps every ~9 s, redrawn only while it flaps) · ARRIVALS (the
frosted doors are movers `ArrDoor_L/R`; every ~18 s or on ✋ 1–2 people walk out with suitcases, a greeter cheers + hugs;
greeters hold signs — four quads on one canvas) + an empty VIP red carpet (`vip()` — stage 3's Dovid Dov comes through here)
· SECURITY: the snake (one collider, `Col_snake`), the BEEP-O-MATIC 3000 arch (`ScanLamp_red/green`), the tray belt, the glass
divider at x = 12 and a ONE-WAY exit lane (`Col_exitGate` is on only while she's landside). ✋ the line → ⏳ wait (an auto-walk
through the snake with captions) or 🏃 duck under the ropes (crouched; the line's outrage bubbles; Officer Segal Segways to the
arch → 😇 back of the line, or 🥺 plead → the scanner adds CHUTZPAH DETECTED); the scanner: keys (a tray rides the belt) → her
kugel (Ima packed it; Rex the sniffer dog only ever finds kugel — once a run, `rt.used.kugel`; after that a bobby pin) → clear →
airside. Cartoon only: nothing about real screening. · THE FOOD COURT: Shmuley's Sky-High Deli (knish 8, pastrami 14, a pickle 3)
and the H2-OY! water bar (water 12): a snack is a fixed price and +1 ❤️, nothing sold when her hearts are full, at most
`TUNE.FOOD_CAP` (2) hearts a run (`rt.used.healed` — survives the door), nothing ever pays a coin. · THE GATE (GATE 18, "CHAI!"):
three rows of seats — ✋ 💺 sit (pose sit, pinned in the seat by `luluPost`, the camera turns to the window; the stick stands her up;
friends see her sitting), the gate desk ("BOARDING SOON — NOT YOU"), the man asleep across four seats, the window onto the apron:
a parked Kugel Air plane at the jet bridge, planes (`Prop_Plane`, livery per airline) taking off down the runway every ~18 s, the
runway fence, the tower. **The crowd** (`terminal-crowd.js`): ~55 people on homes' instanced rigs (`Rig` per body: man / woman /
kid / cop — ~5 draw calls each for all of them; the far ones homes' `LodCrowd` figure; the nearest `TUNE.FULL[tier]` full) —
desk agents, the check-in lines, the snake (it shuffles forward… then reconsiders), walkers rolling suitcases (one instanced mesh,
a colour per instance), the family with ten kids doing laps of the food court looking for gate 18, the sleeper; Rex is law's K9
on a rig of its own. People are records, not Object3Ds (an empty anchor each for speech bubbles); Lulu is pushed out of the
standing / walking ones. The hall casts no shadows; the sun's shadow box follows her. The PA is an in-world bubble (no toasts).
**The law:** walked in WANTED (`ctx.law.wanted > 0`, not low-key): Officer Segal + Rex follow her and slow her (`TUNE.SLOW` while
Rex is at her heels — "Rex has your shoelace"), after `TUNE.COPS_AT` s two real cops walk in through the doors; caught → the room
melts back out (soft) and law's arrest plays on the kerb (`ctx.law.arrest([warrants…, "RUNNING FROM A SEGWAY"], { onFoot })`).
Leave first and they lose her. In a 🎉 party only the guard + Rex play (the law stays on its own screen). Not enterable mid-chase.
**Friends:** a SHARED room (`together/rooms.js` › `SHARED.terminal = "jfk"`): friends in a party (🌍 Free Roam) see each other walk,
sit and emote inside; presence "✈️ in the JFK terminal" (the interior's name + emoji); strangers are never inside. Each screen's
crowd, gags, purchases and law stay its own. **Service:** `ctx.airport.terminal = { enter({ door, exit }), canEnter(), warm(),
ready(), inside, vip(), addBuilder(fn) (stage 3: runs at the end of every build with the room), tune, debug }`;
`ctx.airport.debug.enterTerminal()` walks in from wherever she's standing (tests; until stage 1's doors). Events `airport:terminal`
{in, wanted}, `airport:checkin`, `airport:bag`, `airport:security` {how}, `airport:scanned` {kugel, chutzpah}, `airport:snack`,
`airport:sit`, `airport:arrival`, `airport:takeoff`, `airport:cops`, `airport:caught`; stats `airportTerminalVisits`,
`airportScans`, `airportLineCuts`, `airportSnacks`, `airportSits`, `airportBagGags`… **Budget** (1280×720, measured — see
AGENTS.md §7): measured MEDIUM 71–90 draw calls, 109–118k triangles · LOW 72–90, 84–89k; the test's limits: MEDIUM ≤ 110 calls (≤ 130 worst
frame), ≤ 140k triangles · LOW ≤ 110 / 130, ≤ 110k. Test:
`scripts/tests3d/airport-terminal.js` (`AIRPORT_TERMINAL_PART=solo|perf|friends`; the QA watchdog), and
`PERF3D_SCENES=foot,terminal node scripts/perf3d.js`. **Stage 3 hooks:** `addBuilder`, the VIP carpet (`vip()`), the arrivals door
(`debug.arrive`), the empty Shmear Jet line, `airport:*` events.

**Airport › Stage 3 — things to do (`features/airport/stage3*.js`, `ci/airport-stage3`; the owner's decision 8):** three capped
things at JFK, in their own files, hooked in from outside (no edits to stage 1's or stage 2's files): `stage3.js` (the service, the
day ledger, the hall's hint, wiring) · `stage3-taxi.js` · `stage3-hall.js` (a stage-2 builder: `ctx.airport.terminal.addBuilder`) ·
`stage3-data.js` (every line, `PAY`, `TUNE`). **🚕 The JFK taxi run** — a hustle side job (`ctx.hustle.register("jfk_taxi", …)`, so
the 💼 Jobs app lists it and the pass card / log are hustle's): a traveller (Mrs. Gittel Blabberman the yenta → the Simcha Palace,
Yanky the bochur back from yeshiva in Israel → Midwood's pizza shop, Gary from Ohio looking for "the Brooklyn Bridge" → Brooklyn
College, Mr. Shapiro back from Florida → the lake) waits at the ARRIVALS kerb; pull up slow → they hop into roadevents' passenger
seat; the beacon sits on the next interchange that offers their town (`ctx.town.exits`), then on the landmark in town
(`ctx.town.spot(key)`, with fallbacks); the wrong town = a ↩️ line and no beacon; stop by the landmark → pass. A FIXED fare
(`PAY.taxi` 40), `PAY.taxiPerDay` (3) paid runs a real day — past that it isn't offered at all. **Only from the airport:** `taxiWhy()`
needs stage 1 (`ctx.airport.on` + `planned` + `inside`, the kerb from `ctx.airport.kerb.pickup()` if stage 1 adds it, else
`ctx.airport.debug.world(24, 193.5)` = the ARRIVALS kerb lane) — until `ci/airport` lands it is never offered. Also: JFK dispatch
texts once a visit when she drives into the landside, and a traveller at the terminal's arrivals door can be BOOKED ("Taxi? Are you
a taxi?") — the run starts when she's back behind the wheel at the airport. **🧳 The lost suitcase** — Mrs. Perl Shpilkes by
ARRIVALS: her pink suitcase (a pom-pom, FRAGILE: KUGEL) is on Bubbe's scale / under a tired man's feet by the board / by the plant at
the doors, or Mr. Pilkes is doing laps of the landside with it (his is identical; hers has a name tag). Carry it back (`rt.luluHold`)
→ `PAY.bag` (15) once a real day, a rugelach after that. **🎤 Dovid Dov on tour** (canon: Lulu's brother — the family knows, strangers
don't): ~40 % of solo visits (`TUNE.dovidChance`; never in a party, never while she's wanted, never at random in `?test`) the PA
announces a VIP, stage 2's arrivals doors open, he walks behind the rail and down the red carpet (`vip()`), six fans gather in an
arc, Officer Segal Segways round by the exit lane and stands guard ("…who IS he?"); ✋ → he whispers, then 🤳 a selfie (a flash +
confetti) / ✍️ an autograph on Ima's kugel / 🤫 "strangers"; once a real day `PAY.dovid` (10) "gas money"; the stat `airportDovid` →
the scrapbook badge 🎤 Front Row (`ctx.meta.addBadge`). He leaves through the hall after ~70 s either way. Everyone is a
terminal-crowd record (no new draw calls; the suitcase is one cloned prop): measured with him + the fans in view, the hall stays
inside its MEDIUM budget. **The hint:** inside the hall `ctx.G.hint` reads "✈️ Explore the terminal · ✋ talk / look · leave" instead
of foot's "Find a car to “borrow”" (put back on the way out). **Service:** `ctx.airport.stage3 = { today(), ledger(), PAY, TUNE,
taxi: { id, why(), offered(), book(id), booked, pickup() }, debug: { date(v), fakeAirport({x, z} | null), dovidNext(v), bagNext(v),
hall(), SV, HALL } }`. Events `airport:taxi` {phase: offer · book · start · pickup · wrong · drop}, `airport:bag` {phase: ask · found ·
return, variant, pay}, `airport:dovid` {phase: arrive · here · meet · leave, choice, pay}; stats `airportTaxiRuns`,
`airportBagsReturned`, `airportDovid`. Test: `scripts/tests3d/airport-stage3.js` (`AIRPORT_STAGE3_PART=hall|taxi`; the taxi part
pretends the airport with `fakeAirport`).

**The TKA Hotel (hotel, roadmap 48 b — `features/hotel/`, `ci/hotel`; the owner 2026-12-04: "the perfect idea for a hotel… Parody
somewhat. But try to mimic it as close as possible… a real actual place and look similar").** A parody of the 1962 jet-age
flight-centre hotel at JFK, under its own name + airline (Trans Kugel Airlines, the jet-age parent of the airport's Kugel Air — no
real names or marks). **Where:** INSIDE the airport's fenced landside, on the open ground west of Terminal 4½ (airport frame f −143 …
−99 for the head house, the plaza out to f −175, r 200 … 238), facing the kerb road: she drives up the DEPARTURES kerb and walks in
off the red carpet. Built BESIDE the airport — nothing in `features/airport/` is edited: it reads `ctx.airport.planned` / `ready` /
`debug.frame(E)` (the airport's rigid frame, a pure function of its exit metre — the same on every screen) and puts its own
colliders in the highway's chunks the way the airport does (`⌊s / 200⌋` of each one's nearest highway point; `chunk:build` adds
them to chunks built later). **Outside (`shell.js`, code-built, 4 draw calls, ≈ 9.6k triangles):** the head house — a roof of two
thin shells (a parametric surface: upturned wingtips, a beak over the doors, a seam down the spine) on four tapered piers over a
curved, outward-leaning green glass front with white mullions; the plaza (terrazzo) + the red carpet to the kerb; the TKA sign;
two white tube corridors on pylons over the runway fence (their bottoms clear its 3.4 m) to the curved dark-glass GUEST WING
(7 floors, airside — looked at, never walked) with the ROOFTOP POOL on its slab facing the runway (deck, loungers, a glass rail,
umbrellas); the old four-engine propeller plane with the triple tail + red cheat-lines + air stairs on the plaza (the
Kugelstellation — its cocktail lounge is a later landing). Two builds from the same code: the near one (≈ 6.5k triangles) while the camera is within `LOD.near` (16 m) of the head house's FOOTPRINT, a FAR one (≈ 1.7k: lower-res
roof, the wing's front only, no plane engines / pool details) beyond — JFK's kerb view keeps to its MEDIUM triangle budget (test
`airport`; the valet guy, a whole person, is only drawn while she's on foot within 40 m). Opaque parts = ONE vertex-coloured mesh (front faces only: no
shadow speckle), glass = one more (glows at night: `ctx.atmos.night`), the pool's water, the sign. LOW: no shadow cast.
**The lobby (`lounge.js`, the interiors engine `hotelLobby`, boxes merged by colour):** in from the kerb under the white vault;
the front desk on the right (Doris, since 1962 — `ctx.hotel.desk(rt)` is where rooms + stays plug in), the bar on the left
(Sid: a seltzer 2 / a Shirley Temple 3 — a coin sink, no effects), ahead the SUNKEN LOUNGE (`groundAt`: the pit is 0.6 m down,
three steps at its front; red carpet, red banquettes = `ctx.usables` seats, white tulip tables) with the SPLIT-FLAP BOARD on
two posts at its edge (a canvas redrawn only while it flips: each cell clatters through letters to its target; silly
destinations `FLAPS` × `STATUS`; a new set every `FLAP.every` s on `rt.moment` — the world clock's beat online, so every
player reads the same board), the great window onto the airfield (one painted plane), the two red-carpet TUBES to the rooms
(coming soon). **People:** two shidduch dates at the tulip tables (`DATES`: him, her, the beat — the same three questions, the
two Cokes, the silences; `rt.every` on the shared clock), the shadchan's buzz, somebody's mother two sofas away, a
plane-spotter at the window. Jokes about people only; nothing holy as a prop. A shared room (`SHARED.hotelLobby = "jfk"`).
**Stays (`stay.js`, landing 2):** at the front desk (Doris → `ctx.hotel.desk(rt)`): 🛏️ a room tonight (`STAY.room` 180) or 👑 the
Saarinen Suite (`STAY.suite` 600, room 1962) — paid through `garage/buy.js` › `buyExtra("hotel", …)` (the shared wallet, never below
0) — or 🎁 a casino COMP (`ctx.hotel.comp({ nights 1–7, suite, from })`, kept in the save until she checks in; nights = how many
mornings). A stay lasts until noon the real day after its last night (`ctx.hotel.stay()`); one at a time; 🧳 check out at the desk.
**Her room (`room.js`):** built INSIDE the lobby's room at x ≈ 46 (the interiors engine has no room-to-room door): the red tube is a
soft cut (`core/transition.js` › `dissolve`) that moves her, swaps `rt.bounds` (and the lower ceiling: the def's `ceil` is a getter)
— walnut + a king bed (✋ lie), the red womb chair (✋ sit), the bar cart (✋ a seltzer, free), 📞 the rotary phone = room service
(Manny wheels it in; `STAY.roomService` 3 a stay), 🥋 the robe (a clothes piece no shop sells, `tka_robe`, put on through the clothes
dresser — never saved to her outfit), ✈️ the window (a jet slides past on `rt.moment`), 😴 sleep till morning (a soft cut, sunrise in
the window, breakfast). Personal (only she is in her room). **🌅 Her day can start there (`wake.js`):** after she has slept in it, the
next run from the title while the stay is on begins IN her room in the morning, once a stay: a runStart hook at priority −90 (before
world's home start) marks the start `quick` (world's depart steps aside) and sets `G.introStart` — it plans JFK through the airport's own
`debug.placeAt` (the same fixed-data spot; its search is stopped so it doesn't plan twice), parks her car in the kerb lane by the
hotel, builds the airport + the hotel and walks her into the lobby `{ wake: true }`; out of the doors she's on foot on the carpet
(`foot.start("droveOff", { at })`). Anything missing → false → the normal 3-2-1 start. Never in Dina's mode / a party.
**🏊 The rooftop pool (`pool.js`, landing 3):** like her room, built inside the lobby's room (x ≈ −50), reached by the lift on
the lobby's left wall (a soft cut; `rt.bounds` + the def's `ceil` getter swap): the deck in four pieces round the water, the water
(a sunken floor — `groundAt` → `poolGround`, she's in up to her waist; a see-through blue surface; a splash + ripples; her first
swim a line + `hotel:swim`), loungers (✋ lie), umbrellas, Ziggy's towels, a swimmer doing lengths, a sunbather, the glass rail and the
painted airfield past it with a jet taking off across it on `rt.moment` (the shared clock: everyone on the deck sees the same one).
A PUBLIC deck (it's in the shared lobby). **✈️ The Kugelstellation lounge (`plane.js`, interiors engine `hotelPlane`, a shared
room `SHARED.hotelPlane = "jfk"`):** ✋ at the plane's air stairs on the plaza → a long cabin of red booths + little tables, round
windows, Lou's bar where the cockpit starts (an egg cream / a Shirley Temple 3, a seltzer 2 — soft drinks only: drinks with
effects are not decided), the cockpit door's joke, a second date in a booth, a tourist. **More of the lobby's cast:** a wedding
photo shoot in front of the flipping board (the kallah, the chosson, the photographer + his flash on the shared clock), two
tourists, a stewardess in the jet-age red.
**💑 People-watching (`dates.js`, golden rule 12: ACTED, not captioned):** four named couples at the tulip tables (`CAST` in data.js:
Yossi + Chaya Leah frozen stiff on a first date with her mother "coincidentally" two sofas away behind a menu, Dovid + Rivky already
choosing Lakewood vs Monsey, Shmuli + Esty who both know it's a no by minute four, Ari + Malky and Mendy the waiter's wrong drinks),
each at a stage of an arc that moves a step each REAL day (the same for everyone); a stage is a script of beats played on the shared
clock (`rt.moment` per table) as body language on the instanced crowd — lean in, sip, check a watch, text under the table, look away,
freeze (the long silence), a dropped fork, a napkin sketch, stand up for a mazel tov — and now and then ONE short line. Mendy walks
his loop with a tray; a bellhop wheels a brass luggage cart desk ⇄ tube. **🚇 The tube to Terminal 4½:** the lobby's LEFT tube →
`ctx.hotel.toTerminal(rt)`: she steps out onto the kerb at the terminal's west door for one frame and `ctx.airport.terminal.enter()`
takes her into the hall (a soft cut — the interiors engine has no room-to-room door); in the hall a ✋ "Walk to the TKA Hotel" added
through the terminal's public `addBuilder` brings her back out of the lobby's tube mouth (`enter({ via: "tube" })`). Nothing in
`features/airport/` edited. **🚗 Getting there (`valet.js`) — a running joke, never a wall:** on free landside ground (the airport's
roads untouched): cheerfully unhelpful drawn signs ("TKA HOTEL ← YOU JUST PASSED IT", "→ GO ROUND AGAIN"; one atlas mesh), the VALET
stand by the carpet (✋ on foot next to her car: `PARK.valet` 25, free on a comped stay — the valet really moves her parked car to the
back of the self-park lot; ✋ "Get my car back" brings it to the kerb), the cheaper SELF-PARK lot in the landside's north-west corner
(stall lines, a pay machine: `PARK.self` 8, a "shuttle every 2 hrs (ish)" shelter); the 📱 Map's ping leads straight there. **👀 People-watching (`dates.js` › `watchTick`):** sat on a lounge banquette or a bar
stool, the camera turns gently (the engine's `rt.focusAt` — the player's own look wins) to the table whose couple just acted, and
the lines she overhears come up a little bigger; standing up hands the camera back. **The looks pass (landing 2, golden rule 12 —
shown, never "*stage directions*"):** the lounge is a real pit two steps down (brass nosings), wall-to-wall red carpet + the upper
floor's penny tile (tiling canvas textures), tufted red banquettes that follow the pit's rounded outline (`pitPath`), white balcony
parapets, a tilted great window with the propeller plane painted outside, warm globe lamps + one warm light; the board hangs from the
vault. Her room: the room-service cart rolls in with the dish (four small models), the dome lifts, she eats (core/people's `eat`
gesture; the dish shrinks a layer a bite; the engine's `rt.useShot` frames her + the cart); lying on the bed tips her back onto the
mattress and swaps the room to the engine's fixed shot from the bed's foot (`room.js` › `bedCam`, restored on every way out). The
pool: a caustic floor + rippling surface (scrolling canvas textures), a foam rim, rings on the water (6 pooled), shoulder-deep
water, a paddle gesture (`GESTURES.paddle`, added from `pool.js`), wet footprints. The plane: a curved cabin, round windows with
daylight, headrest covers. The outside glass: a sky reflection + panel lines + lit windows at night from the world position in the
shader (`shell.js` › `glassLook` — no geometry: JFK's kerb budget). The room's / the deck's ✋ seats are placed inside their own walls (they were outside the lobby's
bounds and never usable before). Prompts carry drawn icons (`ic()` in data.js → core/icons.js).
**Perks:** a night's sleep in her room calls `ctx.perks.stay({ place: "hotel", tier })` (features/perks: rested + breakfast; a suite 3,
a comp 2, paid 1). Hotel prompts carry no emoji (golden rule 12); its signs, board and sign boards are drawn.
Tests `hotel`, `hotelwake` (+ pictures `3d/docs/qa/hotel-*`).
**Round 2 (`ci/hotel2`; the owner 2026-12-06: "make the hotel better… slightly bigger from the inside… the long red halls walkable…
viewing the planes from the hotel window doesn't really work… a reason to ever use the hotel room").** **🚇 The tubes, walked
(`tubes.js`):** each tube is a ZONE of the lobby's room (x 80 / 110, the same trick as her room + the pool): an oval shell (`TUBE.a/b`,
vertex-coloured rings, one mesh, `wallLike` so the engine's camera clip stops at it), a red carpet + glowing side strips on a floor
that rises `TUBE.rise` over ~38 m (`tubeGround`), a warm oval behind her and a bright one at the far end; soft steps on the carpet, a
stewardess walking the other way (an instanced crowd agent). Walk into a mouth on a balcony → in (or ✋); walk out of the near end →
the balcony. "rooms" ends in the GUEST WING corridor (her door — a stay: in, else locked —, two doors' jokes, the pool lift, guests
only; her room's door + the pool's lift come back here); "terminal" ends in Terminal 4½'s glow (`ctx.hotel.toTerminal`, as before;
back from the hall = the far end of that tube). The camera in a tube: `def.cam` { roomy: false, height 1.1 }, the def's `ceil` getter
2.15 (the orbit reads it over her feet) and the free pitch held a hair below level (`tubeTick`) — the engine reads the ceiling as
ABSOLUTE for a lens pitched up, which on the slope pinned the lens over her head. **🏛️ Bigger inside (`mezz.js`):** the lobby is
30 m wide under an 8 m vault: a balcony along each side wall (y `MEZZ.y` 3.6), a curved red-carpet stair up to each beside the desk
/ the bar, a FOOTBRIDGE along the great window joining them; single-valued ground (`mezzGround`; parapet + balustrade colliders keep
the floor below unreachable from up there and vice versa); the tube mouths are in the side walls up there; the left balcony is a
tiny museum (three parody uniforms on code-built mannequins + the 1962 living room, ✋ each a line); the bridge's window table is for
guests. All boxes in the lobby's colour-merged kit. **✈️ Planes you can watch (`view.js`) — why it didn't work:** a room is its own
scene, so the airport's real traffic is never drawn inside; the windows were paintings and the "jet" a 0.9 m (room) / 5 m (pool)
cut-out sliding over them. Now ONE airfield (a ground texture with the runway at `VIEW.run` m, a sky half-cylinder, the old prop
plane in the lobby) stands behind whichever window she's at (`VIEW.zones`: the lobby, her room, the pool deck — moved + dropped by
that zone's height), and a full-size jet — the airport's own plane model (`models.airport_plane`, `airport/bake.js` ›
`bakeTemplate`, baked once per parody livery, the sun baked into its vertex colours: one MeshBasic draw) — takes off or lands across
it on the room's shared clock — on the runway RIGHT OUTSIDE (`VIEW.run` 46 m), slowing to ~`VIEW.slow` of its speed as it crosses
the window (a take-off rotating, a landing floating past: a few seconds at its biggest). ✋ a window (her room's chair, the pool's
rail, the lobby floor's two window spots, the bridge's table for guests) = she steps up to the glass and the WATCH SHOT takes the
lens (`watch()` swaps the room's `updateCamera` for `watchCam` until she walks off): at the glass beside her (she's out of the
picture), a spotter's lens (`WATCH.fov` / `fovTall` upright), between the lobby's mullions, following the jet a little; a pass is
staged to cross within a few seconds; the glass hums when one goes by. `hotel2` measures it: at its closest the jet spans ≥ 25 %
of an 844×390 screen's width for ≥ 2 s (room, lobby, pool), ≥ 35 % upright, and Lulu's body never covers the screen's middle
(`view.luluCovers`). The tubes' walls: warm-lit low, cooler at the crown, a dark panel seam ring every 2.4 m, the floor strips
fog-free, a lit doorway (`farDoor`) at each far end, the free camera eased ~10° off her axis so her head isn't on it. 📒 The spotter's card (`SPOTTER`, 8 parody tails): a tail counts when the jet is in the camera's frustum; the full
card hangs a framed print in her room + the `hotelSpotter` stat (a badge), never coins. Nothing of `features/airport/` edited.
**🛎️ A reason to take a room:** the desk's card says what each option DOES before she pays (`STAY2`; `<small>` second lines); a
DAY ROOM (`STAY2.day` 60, `dayHours` 3, once a real day): the bed = a nap + a shower → Rested `dayRested` min, no morning, the next run
doesn't start there; her room is a base till checkout — the stash (`ctx.perks.room(rt, { stash })`), the hide-out (walking in wanted
→ `ctx.perks.hideout`), the next day starts there after a night. **For other features:** `ctx.hotel.guest()` → { in, tier, kind
("room" | "suite" | "day"), until, room, suite, from }; events `hotel:checkin` { kind, until, … } · `hotel:checkout` { kind, early } ·
`hotel:tube` · `hotel:watch` · `hotel:spot` · `hotel:nap`. **🧑‍💼 The concierge (`concierge.js`):** Mr. Ostrow at the desk's far
end (+ Doris's "The concierge"), guests only, ONE favour a real day (`SAVE.conc`): today's best shop special in town (the shops
kit's own `special()`) PINGED on the Map · a cab to her ping (`CONCIERGE.cab` via `buyExtra`; out of the lobby → `ctx.town.warp`
+ `pins.target` + `curbSpot` + foot's home start, her car at the kerb; never while wanted / chased, on a job, in a party game,
on the road trip or Erev Shabbos — `cabBlock()`) · a wake-up call (a night's stay: the next TKA morning wakes Rested + coffee,
`wake.js`, `hotel:wakeCall`). Her room's 📞 also sells the shops' goods (`RS_SHOP`: × `markup`, an item through `buyItem` + a
fee, a good through `buyExtra` + its perk; `cap` a stay). **🔑 The valet brings a car** (guests): any car of hers that's `left`
in a town or at home → `ctx.cars.leaveAt(key, { kind: "left", …, valet: "tka" })` at the hotel's kerb (`PARK.bringMax` a
real day; `ctx.cars.safeSpot` keeps it from being towed). After dark the propeller plane's lounge is for guests
(`hotel:planeNo`). Events `hotel:concierge` · `hotel:cab` · `hotel:roomServiceShop` · `hotel:valetBring`. Test `hotel2` (+
`hotel`, `hotelwake`).


**The underworld (underworld):** corrupt people + bad guys, cartoon only (`features/underworld/`). Everything random is gated by
`live(what)` = `ctx.enabled("underworld")` && (no party, or — in a 🎉 party's Road Trip / Free Roam — `what` is the pickpocket) && Settings › 😈 Bad guys ≠ Off; **every knob is `SPAWN` in `data.js`**
(rate × Settings Rare 0.5 · Normal 1 · Often 2; `firstAfter` 60 s; `gap` 150–260 s between bad guys; `roll`; the crooked cop's
`warn` / `bust` / `sting` / `price` / `cool`; Velvel's `every` / `fix` / `paint` / `hot` / `buy` / `report`; the Fixer's `every` / `maxHeat`)
and `TUNE` (heat add / cool / what it does to the law; `coinCap` 30; per-bad-guy speeds and distances). One actor (`foot: true`) ticks it
all. The scheduler (`why()`) never spawns in the first minute of a run, during a chase / call-in, in a job, on a call, in a town (cars)
or while slow; one encounter at a time; a chase on HER makes any bad guy scram. **Hooks elsewhere (small, additive):** law
`bust.js` (the pull-over asks `bustOffer` before the tactics), `service.js` (`trap`, `clearWarning`, `addCharge` / `chargeEvent`),
`court.js` (a charge's event always plays); hustle `register` / `listed` (+ phone/apps.js lists them); community `addReason` / `callOut`
(+ the 📞 app shows an org off-town when another feature has a reason); party's OFF set. **Crooked cop:** `law:warning` → a parked
`cop` traffic car on the shoulder 230 m ahead (lit via `ctx.law.lightBar`, `uw_krupnik` with the `uw_kugelcan`), a glowing pad;
stopping on it → the state **`underworldDeal`** (car eased to a stop, a roadside camera, core dialog `say` / `choose`; `D.after(fn)`
runs on the road a frame later — the sting's `startChase(…, {heat: 2})`). Pay → `ctx.law.clearWarning()`; sting → the 2★ chase; drive
past / refuse → nothing. Pull-over (only after a ≤ 2★ chase, `UW.lastHeat`): pay → released; sting → `law.arrest([BRIBING AN OFFICER
(KUGEL FUND), reason])` (its arrest lines, the lawyer's line and the courtroom's Exhibit A kugel come from `law.addCharge`).
**Velvel:** the `uw_shack` 720 m ahead (`world.reserve`d, round colliders) + a pad → the deal (fix: `feel.damage.repair` + `heal` +
`streets.repairTyres`; paint: `streets.paint.repaint` + `law.changeLook("paint")`; sell a borrowed ride: `foot.drive({own: true})`,
maybe a `law.callIn`). Hot parts: a cop that sees her 1.2 s → `law.notice(…, {witness: true})`. **The Fixer:** `ctx.hustle.register`
of `uw_package` / `uw_wheelman` (a 2★ `startChase`, lose it, drop off) / `uw_tail` (the gang car's AI, grey); offers = a text +
`ctx.hustle.offer(id, "marker")`. **Heat** (`heat.js`, 3D save): + per job / bribe / sting / sale, − 0.2 per s of play and 2 per
real minute away; it scales `ctx.law.tune` (`sight` up to +35 %, `susDecay` −50 %, `warrantSee` −40 %) from a snapshot of the base
values, restored exactly at 0 or when not live. **Bad-guy cars** (`badguys.js`): `underworld_rager` / `underworld_gangcar` traffic kinds
with a road-coords `ai` (highway only), `keep`, `data.local`, `onCrash` → no heart under impact 9.5 (a shove is slapstick); a seated
`npcMan` / `uw_goon`; removed out of sight. Any law unit / trap `copSees` him 0.5 s → our own cruiser pulls him onto the shoulder.
Shomrim (📞) = a `community_shomrim` car (falls back to `cop`) closing at 1.25 × her top speed. **Pickpocket** (`pickpocket.js`):
a person in the scene walking up, `takeCoins` (≤ `coinCap`), runs along `world.road` (works on a town street too), the ✋ TACKLE
`ctx.foot.addSpot`, `refund` (+4); escaped coins → `SAVE.owed`, paid back with a text later. **Rivals:** ≤ 6 in the 3D save
(name, met / busted / escaped), ~55 % come back, `ctx.memory.remember("underworld", …)` + a `ctx.memory.text`. 📒 Scrapbook ›
🕶️ Underworld (heat, rivals, numbers). Models: `3d/blender/assets_underworld.py` (10, `underworld_*`). Test: `scripts/tests3d/underworld.js`.

**I'm stuck (unstuck):** 🆘 the owner (2026-11-20): "a respawn button that respawns the player to the closest for sure
normal point … in case someone ever gets stuck to a glitch in the map." `features/unstuck/index.js`. **The button:** ❚❚ ›
🆘 I'm stuck (pause order 8, main group) → a card ("Lulu goes … — the nearest spot that's surely clear") → 🆘 Yes / 🚗
Bring my car here too (on foot, only when her parked car is itself stuck) / ↩ Back. Offered in `playing`, `footRun`,
`interior`; in any other WORLD state only once it has run `HUNG` (12) s or a fade is stuck; never in Dina's mode, a
party lobby, the shop / parking challenge / photo mode, or while an ad holds the game. **Surely normal** (`normal()`):
a spot made ON a lane / a sidewalk / a shoulder / a lot (the candidates: her nearest street — or stretch of highway /
ramp / rest-area lot — ±64 m along it, nearest first) that is finite and clear of the world's colliders (a car keeps a
body's width from anything tall, 1.1 m from a rail, 1.3 m from a parked car's ring; on foot she may stand beside a low
thing), outside every town block (`PL.OCCLUDERS`) and lake (`def.water`), and not on a car. **Where:** the car → upright
on the nearest lane heading its way (a town: her side of the nearest street; the highway: our side, or the oncoming
side if she faces that way on it; a ramp: the ramp, heading down it; a lot: a free bit of the lot), velocity zero, the
non-`keep` cars within 40 m in that lane removed (as `rollingRecover`); on foot → the nearest clear sidewalk (town) /
shoulder or lot (highway), facing along it, the free camera behind her; her parked car stays where it is unless it's
the stuck thing; in a room (the interiors engine — bars, lobbies, homes, Lulu's house, the bank) → the room's
`Spot_lulu` / door spot (a pending `walkTo` resolves), and a room that isn't ready / is leaving / is busy → its
`finishLeave()` (out of the front door); a passenger → `ctx.openworld.hopOut`; a hung scene → `skipNow()` (then, if
she still isn't somewhere normal, the quiet rescue), or — not skippable and run for 30 s, never a law / party / Dina /
heist scene — `setState("playing")` + the car on the nearest lane. Every move is a `ctx.dissolve` soft cut + a 2.5 s
soft shield (`G.invT` / `invSoft`); stuck fades (`#townFade #footWash #intFade #cameosFade #lawFade #softCut`) are
cleared (class-driven ones keep no inline opacity). **No cheating:** nothing touches the law (wanted, a chase), a job,
coins or hearts; 10 s between presses (the card says "one moment"); refused in a party game / race / the parking
challenge (`refusal()`); an arrest / a knock-out / the climb-out / a hot-wire on foot is never cut short ("one moment").
**Automatic** (every 0.5 s of game time via app.js's `tick` hook — an add and a compare per frame): `playing` (not
riding) / `footRun` walking: a NaN position → at once; below the ground (y < −1.5) → 1 s; inside a town block / a lake /
a big collider (r ≥ 1 car, ≥ 0.6 foot, not low things) while still (car < 1 m/s, her < 0.6) → 2 s; off the world (a
town: > 90 m car / 120 m foot from every street; the highway: |d| > 90 / 240 on unpaved ground) → 1 s. One quiet line
("🆘 back on the road"). In `?test` it runs only with `&enable=…,unstuck` (not `all`: other tests teleport her about).
**Always reachable:** `ctx.pauseHatch` opens Esc / Options / ❚❚ for a non-pausable world state that has run 12 s (or
whose fade is stuck 4 s) — never Dina's / a party's / the shop / parking / photo mode (they use ○ / Esc as "back"); a
spare touch ❚❚ (`#unstuckPause`, top-right) shows there and in a pausable state whose HUD is hidden for that long;
while paused `body.unstuck-paused #screen` sits above every fade (law's / cameos' fades have z-index 30–35).
Tests: `scripts/tests3d/unstuck.js` (each stuck case on the highway, a ramp, a rest area, both towns, a room, the home
start; a chase / a job untouched; the cooldown; hung scenes; every fade; 3,000-frame monkey runs with no false rescue),
`unstuck2.js` (two pages: a passenger, friends see the auto-rescue, refused in a party game).

## The Mazel Trails coach (`features/coach/`)

The owner (2026-12-06): "a parody of a Monsey trails bus that goes from Brooklyn to Lakewood and vice versa where the
player can actually ride the bus". A SCHEDULE, not a simulation: each coach's pose is a pure function of the world
clock (`railNow`, the Q's clock) along one fixed world path, so every screen shows the same coach in the same place
with no new messages. `path.js` builds the path once per (town, exit) pair: the town street (town data
`coach: { street, along, name }`) → the interchange's cross road (`town/exit.js`'s lanes) → the on-ramp → the highway
(every 18 m) → the off-ramp → the STOP at the T → the other town's street to its stop. It is timed with a forward and
backward speed pass (accelerate, brake, hold at the stop sign). `poseAt(P, t)` gives the position and heading.

She RIDES as a foot script (`ctx.foot.script`, `noPickups`, `footY` = the coach floor): `F.pos` follows her seat,
so world streaming, the town hand-over (`town:enter` / `leave`) and the highway all work as if she walked. The coach
waits at the T (`holdForTown`) until the town ahead stands. The town's models are loaded at boarding
(`ctx.town.load`). The camera is her window seat (look around with the stick or a drag). The inside (seats,
racks, the coat on four seats, the driver, 5 passengers with the shared idles) exists only for the coach she's in.
Friends see her seated through her foot code: pose 11 with a seat prop id, plus her height (`foot/index.js`
`heightCode` reads a script's `footY`). `ctx.useit.spot` maps a seat id to a world point. ✋ before departure
gets her off. The fare (12, through `garage/buy.js`) is taken when it pulls out; every 10th ride is free. After
`RIDE.napAfter` s, ✋ = 😴 nap: a dissolve to `RIDE.lastM` before the other exit, `rested` once a real day.
The model is code-built (`model.js`): one merged body, glass, wheels (none on LOW) and a livery canvas, ≤ 14 draw
calls with its stop. No service on Shabbos / Yom Tov (`seasons/calendar.js`); on Friday the last coach goes
at 3 pm, and the board jokes about it. Nothing in Dina's mode. Tests: `coach` (Midwood → Lakewood and back), `coachfriends` (two pages: the shared seat).

## Abroad: the trip to Israel (`features/abroad/`, roadmap 49 stage 1)
**One gate** — `ctx.region` (`region.js`): "us" | "il", saved; abroad is an activity in core's one-activity rule, so the
schedulers that ask `ctx.engaged()` stay quiet without edits; the rest ask `ctx.region.allows(id)` against ONE table
(`data.js` › `US_ONLY`). **The timetable** (`tickets.js`) runs on the shared clock (interiors' `roomClock()`: the world /
a party's clock, else the device's): flight k departs at k·1200 + 300 s, so friends who buy the same one sit on the same
plane (a 🎉 group shares the cabin room — `together/rooms.js` SHARED — and a row: `seatFor` seeds it with the group code).
A ticket is a round trip: `out` / `back` legs, each `booked → checkin → security → passport → boarded`; missed = the
gate closed (−60 s) → rebook (a fee; business + the way home free) or standby (free: a seat if she's airside at the close).
**Rooms**: Terminal 4½ gets the trip through the airport's own `addBuilder` (`jfk.js`: the TKA island + its line, the
hall's security snake = a step on `airport:scanned`, a passport booth reading law's file, gate 18 boarding by groups,
the Kugel Lounge, Ima at arrivals coming home); the cabin (`cabin.js`) and Ben Gurion (`bengurion.js`) are code-built
rooms on the interiors engine. Room → room goes behind a travel card (`kit.js` › `transit`: a state `abroadTransit`
so the engine's exit never drops her to the title; no US street ever flashes). **Lines** (`line.js`): instanced
line-mates on the terminal crowd, one step every 6–8 s, ≤ 90 s, ✋ the line-mates; walking off = losing the place.
**The way in for stage 2**: `ctx.abroad.addDestination({ id, name, emoji, line, go, start })`; `ctx.region.ilTime()`.
**Luggage** = a courier favour only (`courier.js`, data `COURIER`): a text after buying, declared at check-in, customs'
question at Ben Gurion, handed over at the rail for a boost. **Hearts out abroad** never reach an American ER: `index.js`
wraps `ctx.er.admit` while `region.abroad` → 🚑 Ichud Kugel (data `MEDIC`: the ER's bill, never below 0, hearts back) and
`startAbroad()` — she wakes where she sleeps there (`abroad:medic`). **The cabin's lens** is its own (`cabin.js` ›
`seatCam`, `cam.fixed`): the aisle shot, or the window view (an outside group — sky dome, cloud deck, sea, the coast, the
wing — drawn only then; `CABIN.window`), `CB.viewMix()` for tests. Tests `abroad.js` (on a phone held upright: the gate rows,
the passport, the whole trip, missing a flight, turned back when wanted, 0 coins gets home, a reload abroad, Dina) +
`abroadmp.js` (two pages: JOIN across the ocean refused both ways, allowed within one).

## A place to stay abroad (`features/ilhotel/`, roadmap 49 stage 4)
**One stays engine** — `features/hotel/stay.js` › `makeStays(SAVE, now, cfg)`: `book({ kind, price, item, nights, room,
suite, from, extra })` pays through `buyExtra(cfg.shop…)` (never below 0), sets the key + checkout (`cfg.checkoutHour` on
`cfg.offsetH`'s clock), emits `<cfg.ev>:checkin / :checkout`; `current()`, `checkOut(why)`, `guest()`. The TKA keeps its
layer on top (`checkIn` — comps, the day room) with `TKA_CFG` = its old numbers; ilhotel builds its own with `data.js` ›
`CFG` (Israel's clock, its own save `ilhotel`: a stay abroad never touches the TKA's stay or a home).
**A town declares its beds as DATA** (`towns/<id>.js`): `hotel: { id, style: "grand" | "tower", view: "walls" | "sea",
shabbos, lot, door, rooms: [{ id, price, name?, perks? }] }` (one or a list) + `beds: [{ id, kind: "hostel" | "couch",
price, shabbos, door }]`; names + lines come from `data.js` › `PLACES[id]` when it has one, else the style's defaults — a
town's data alone is enough (the test's stub "tower" proves it). On `town:enter` `index.js` builds the fronts on their lots
(merged, jerusalem/geo.js Parts, one ✋ spot for every door, colliders through `ctx.town.addCollider`) and pins
`ilhotel:<town>:<id>` with a "what you get" line. Rooms (`rooms.js`, interiors engine, code-built): `ilLobby` (grand /
tower: the desk, the concierge, the forty-salad buffet, the pianist, the doorman, a guest crowd — Shabbos: families),
`ilRoom` (the window: `view.js` builds the view INTO the room's scene beyond the glass, unlit + merged, MEASURED by
`viewMix` — the test asks walls / sea most, upright + sideways), `ilHostel`, `ilCouch`. Lobby ⇄ room = the lift, its own
state `ilLift` (the town keeps standing — `abroadTransit` isn't a town state); heist/bank.js's TOWN_INTERIORS lists the
four rooms. **Where she wakes**: `ctx.abroad.addBed(fn)` — abroad's `startAbroad` asks each bed first; a stay in the city
she's in starts the next run IN her room (morning after a night, once), out of the door into that town. **Shabbos** by
Israel's clock (`ctx.il`): no paid booking, a booked stay goes on (the Shabbos lift). A stay ends on the flight home /
a deport (`region` → us, `abroad:deported`). connect rows `ilSuiteGuest` / `ilBusiness` offer the suite at the room's
price (`where: "ilLobby"`, the desk takes it). Test `ilhotel.js` (`ILHOTEL_PART=` runs parts).

## Midreshet Tequila (`features/sem/`, `ci/sem`)

Behind its own switch (`data.js` › `SWITCH.on = true` since 2026-12-06 — it landed off; `?sem=1` / `?sem=0` for a page; other tests: off unless the page
names it in `&enable=…sem…`); never in Dina's mode. **The campus** (`campus.js`) is a `jerusalem/index.js` › `addPiece`
built in Jerusalem's local frame on `town:enter` (merged Parts + canvas signs, colliders through `solid`), on the lot in
`data.js` › `LOT` (Yaffo's east strip is split at z −170 for the lane; the skyline line at x 44 stops at z −232). Foot's
far fence: `ctx.foot.bounds.free` gets the campus + lane box. The area sign: sem puts `{ name, x0…z1 }` at the front of
`TOWNS.jerusalem.squares` on `town:enter` while the switch is on (so it never names an empty lot). **Doors**: two foot
spots in `index.js` (the main building → `semMain`, the dorm → `semDorm`) + one TALK spot (Avi, Mrs. Ganz, the other
sems' shut doors); out = `toCampus(door)` (on her doorstep facing out). Both rooms are in heist/bank.js › TOWN_INTERIORS
(the town keeps standing). **Her bed** is DATA: Jerusalem's `beds` row `{ id: "sem", kind: "dorm", owner: "sem" }`;
`ctx.ilhotel.own("sem", { room, on(), info })` lets ilhotel's ONE stays engine book it (price 0), sleep it (`RESTED.dorm`),
and start the next run abroad in it (`ctx.abroad.addBed` → `semDorm` with `wake`); a bed with an `owner` is skipped by
ilhotel's fronts / door spot / pins (its owner builds them) and only exists while `on()`. **State** (`state.js`,
`store("sem")`): enrolled (once, by the office / the Eim Bayit), every "once a day" keyed by ISRAEL's date (`ctx.il`,
before 5 am = last night; a pinned test clock moves the date too), classes / meals / curfew from `CLOCK`, perks from
`GIVES` (no coins: class → coffee, schnitzel → fed, chessed → fed; the first chessed ever → `ctx.earn.first`). **Curfew**:
`isCurfew()`; walking into the dorm late starts the sneak in `rooms.js` (homes' view-cone pattern: a fan on the floor, a
"?" sprite that fills, crouch on `input.pressed.item` / the 🤫 touch button; she dozes) → `madeIt` or `caught` (a
talking-to + tea, then a soft cut to her bunk — never a fine, never a lockout). News is a line: Ima via `ctx.phone.text`
(the first day, once a morning in the dorm, after a caught night), Ruchie via `ctx.ruchieBiz`. Events: `sem:enrol`,
`sem:class`, `sem:meal`, `sem:bed`, `sem:sleep`, `sem:curfew`, `sem:chessed`, `sem:guard`, `sem:ruchie`. `ctx.sem` = { on,
enrolled, enrol, curfew, classNow, today, spots, go, enterDoor, debug }. Party: personal (the rooms are solo rooms; the
campus is scenery every friend sees the same). Test `sem.js` (`SEM_PART=` runs parts).

## The bank (`features/bank/`, roadmap 56, `ci/bank`)

Behind its own switch (`data.js` › `SWITCH.on = false`; `?bank=1` for a page, `?bank=0` off; other features' tests: off
unless the page names it — `?bank=1` or `&enable=…bank…`). Built ON what stands: heist's bank in each town (the lobby, the
teller) and useit's ATM — no second bank. **Landing 1 — the account:** heist's "💬 Talk to the teller" hotspot becomes
"🏦 The teller — your account" (`interior:enter`; the chat is still one of her options): open an account (free), the ACCOUNT
CARD (deposit 50 / 200 / all, withdraw 20 / 100 / all — the same card at the ATM, `ui.js`), the score in her words. THE
DEBIT CARD: `garage/buy.js` › `pay()` → `ctx.bank.cover(short)` when the pocket is short — no prompt. What reaches the
account: a court fine (`law/rules.js` › `levyCoins`, used by `court.js`'s verdict). What doesn't (her pocket only, as
before): pickpockets + road-ragers (`underworld/common.js` › `takeCoins`), the moped snatcher (`heist/snatch.js`), bail +
the release fee + lawyers (`law/jail.js` › `chargeCoins`), the ER bill (`cameos`), a room's fee (`Room.pay`), every bet
(casino `purse.take`, lottery — `wallet.spend` only). THE SCORE (`rules.js` › `score(facts)`): 600 for a new account; +2
a played day open (≤ 60), statements on time / late and how much of her limits she uses (landing 2), a lien (−80) or tax
past its letter (−30) at City Hall, an open warrant (−60), camera tickets past due (−25 each, ≤ −75), a repossession and
collections (landing 3); 300–850. People react through `ctx.connect` rows (`greet:bank`: the teller). 📱 💬 Messages ›
💳 Wallet (`phone.addPin`, order 58). Tests `bank` (the switch off first, then on) + `bankrules` (pure, Node).

**Landing 2 — credit cards** (`cards.js`; every card a row of `data.js` › `CARDS`, more via `ctx.bank.addCard`): the
Kugel Starter (secured: a deposit from the account = the limit, back when it's closed), the Plain Bagel (no fee), TKA
Kugel Miles (Trans Kugel Airlines: an annual fee, points ×5 on TKA, no foreign fee, the Kugel Lounge, points → an upgrade /
a TKA Hotel night through `ctx.hotel.comp()`), the Clothes Club (Shmatta Financial: 10 % off clothes, a high rate), Mazelati
Financial (Sal's desk; needs a Mazelati), the Onyx (60 played days + a home). Applications where the brand lives — the
teller (the bank's cards), the clothes counter's clerk, Sal, Shira at the TKA counter after a ticket (the hotel's front
desk: a `"hotel"` place for ci/hotel to call `offerAt` from) — a pitch away from the bank only when she'd qualify on the
facts, once a real day. PAY WITH is ONE setting in 📱 (cash · debit · a card): `pay(price, kind)` charges the card first;
a card never takes `REFUSE` kinds (a bet, bail, a fine, a tax, another card's bill, a down payment, a loan) — and those
never reach `pay()` anyway. A statement every 7 PLAYED days (`rules.js` › `post`: simple interest on what was carried,
capped with the late fees at 25 % of what she borrowed; the minimum 10 % ≥ 10; due in 3 played days) → 📬 the mailbox of
the house her day starts at (the cameras' mailbox; their notices first) + the 📱 row; pay at the teller, the ATM card
(Pay my statement) or 📱; autopay from the account (never the pocket). Late: a letter + a late fee + the score; two in a
row → FROZEN (no charges) until the minimum's paid. Points → perks / an upgrade / a stay — never coins. Abroad: cards
work (3 % foreign on all but the TKA card + the Onyx), statements wait for her mailbox, autopay still runs.

**Landing 3 — loans** (`loans.js`, every number in `data.js` › `LOAN`, the arithmetic in `rules.js`): ONE financing
screen (`ui.js` › `showLoan`: terms, down, borrowed, the flat fee, each statement, the total) for every lender — Sal's
haggle (🏦 Finance it), Tushla's tablet (a finance toggle), Refael's car card (his guy Feivel, +5 %), and the bank lobby's
desk, whose banker is the bank's LOAN OFFICER while the switch is on (`realestate/mortgage.js` › `officer`). The rate is a
flat fee by score (540 is the floor; a first home ≤ 10 % down), fixed payments on the 7-played-day statement, early payoff
waives half the unearned fee; fee + late fees ≤ 25 % of the loan. `buyCar(…, { financed })` takes only the down payment;
the seller calls `sign(q, meta)` after delivering. THE LADDER (`loanDay` on the statement's due day, after auto-collecting
from the account then the pocket): 1 behind → a letter · 2 → frozen · 3 → a car HELD AT THE DEALER (`ctx.cars.leaveAt(k,
{ kind: "repo" })`, never her last car, never while she's in it) or a LIEN on a home (no selling, no new home), and Mendy's
polite call (≤ once a played day, not abroad) · 4 → a hearing in Courtroom 2B (`ctx.civic.courts.addCase`) → a payment
plan (a tenth of each coin earned, `on("wallet")`). Catching up undoes every step. Never a home, her last car or a coin
below 0. ONE mortgage system: with the switch on realestate's `tick()` hands its mortgages to the bank at what's left
(`carryOver`) and a financed home's sale pays the bank first (`rent.js` › `sell`; short = she brings the rest). Golden
rule 13: what's due is a menu row, never a gate; a block is one line with the way out in the same choose. THE DEVICE LEDGER
(`localStorage` › `luluBankLedger`, like the casino's): cards + loans restored on boot when the save is older. Tests
`bankloans` (browser) + `bankrules` (loans × every loop × 4 players × 90 days).

## Tampering (`features/tamper/`, roadmap 57, `ci/tamper`)

Behind its own switch (`data.js` › `SWITCH.on = false`; `?tamper=1` for a page, `?tamper=0` off; other features' tests: off
unless the page names it — `&enable=…tamper…`). Cartoon only: no real-world steps, nothing pays. **ONE table:** `data.js` ›
`THINGS` (box · hydrant · cabinet · lens) — each row its hold (s), its FLAG (`id`, radius `r` m, `min` minutes on the world
clock), its cooldown (`cool` min, per site), the chance it goes WRONG + how (`wrongKind`), its CHARGE (law's table, court
lines in `CHARGES`), its City Hall repair BILL, its CREW (`CREWS`) and its `react` numbers; `TUNE` holds the rest (dayCap 3
a real day, reach, stopped speed, sight ranges, the holy radius). **Pure rules** in `rules.js` (`check` → "" / edge / cool /
live / need; `raise`, `expire`, `flagAt`, `toNote` / `fromNote`, `sane`, `season`) — Node test `tamperrules`.

- **Sites** (`sites.js` › `planSites`, seeded by the town id, the same on every screen): junction boxes at mid-block (the back
  of the sidewalk), hydrants by every other crossing, signal cabinets + a span-wire beacon at priority × side-street
  crossings, and the speed cameras' poles as lenses (not the yeshiva's). Nothing near a holy door (`TUNE.holyR`). Ids
  `town:kind:lx:lz`. All props are ONE merged mesh + one InstancedMesh of beacon lamps + one Points glow (≤ 3 draws).
- **Doing it:** ✋ only close and stopped (`ctx.foot.addSpot`, `first`) → a HOLD (`ctx.foot.script`, a ring fills; let go =
  nothing) → `raise` → a flag `{kind, id, site, town, lx, lz, r, a, b, mine, seen, billed, wrong}`. Not now → "✋ LOOK" and
  her line (cooling down, the city's on edge, needs the spray bottle). Discovery = the ✋ + ONE 📱 row of gossip.
- **What a flag does:** `dark` — the town's lamp pools + halos in r hidden, lit windows dark (`ctx.town.built`), cameras
  blind, a cop past 22 m can't see her at night (`copSight`), cops' look × 0.7 (`copLook`), a house visit in r: no phone +
  hush × 0.6 at night (`homesVisit`), neighbours on porches with flashlights for 60 s who can SEE her. `flood` — spray + a
  water sheet + kids (summer) / an ice sheet + a frozen jet (Dec–Feb); every car in r crawls (her car too), cops' look × 0.75.
  `jam` — the beacon steady red, cars on the approaches held (one through every 6 s), her car crawls in it. `blind` — the
  camera sees nothing (`camBlind`) until cleaned; done in FRONT of the lens = her photo.
- **Going wrong** (comic): a zap (sparks + frizzy hair, a stagger), a soaking (knocked back), a door that beeps (cops look
  faster there), spray in her own face.
- **Caught:** a cop who SEES it → a foot chase with the charge; identified (cop, the lens, a neighbour's flashlight) → ONE
  repair bill on City Hall's ledger (`ctx.cityhall.tax.addLine("fee", …)`, never blocks) + a 📱 row.
- **The crew:** a `ctx.repairs` recipe per kind (`tamper_<kind>`): the van arrives `TUNE.lead` s before `b` and puts it right
  at `b` (earn's "lend the crew a hand" works on it like any repair).
- **Off:** Dina's mode, abroad (`ctx.region` / a town's region), Shabbos / Yom Tov / quiet days (`ctx.seasons.day()` — it's
  electricity; friends' flags still show), the tutorial. Multiplayer: Party parity (room notes, `tp:<site>`).
- **The blackout (the look pass):** everything that glows in the block goes out — the town's lamp pools + halos, every
  `lit` / `glow` cluster any of which is inside (no half-lit facades; a cluster swaps to one dark material), homes' porch
  lights (`homes/crowd.js` › `C.lights`, read here), the shops' light on the pavement (storefronts' `shopDark` hook +
  `ctx.storefronts.relight()`). It goes in a RIPPLE out from the box (`TUNE.ripple` 0.6 s: a pop + sparks at the box, one
  "Ohhh…" from the first porch) and comes back with a FLICKER (`TUNE.flicker` 0.9 s) when the crew's done. Inside: the
  moon, headlights, the flashlight cones and `TUNE.candles` candle-yellow windows; the next block stays lit. By DAY the
  nearest shop's keeper steps out and looks up at the pole (`TUNE.keeper` s) — she learns when it's worth it.
- **The jam:** a 4-way signal head on the span wire (the body baked into the props; 12 lenses a crossing in ONE instanced
  mesh: blinking amber normally, all four faces RED with a slow blink when stuck) + the first car of each queue honks once.
- **Landing 2 — decoys** (rows `alarm`, `noise` in the same table, `decoy: true`: no crew; they count in the back-off):
  🚗 ✋ KICK THE BUMPER at a parked car's bumper end (the door side stays the hotwire's ✋) → life's alarm (it hears
  `town:parkedHit`) + the owner in a bathrobe; for 25 s every cop near it looks THERE (`copSight` false unless she's within
  6 m of him), the town's patrol too (`patrolBlind`), homes' crowd turns to look (`lookAt`), a dark block's flashlights
  swing round. The 2nd on the same block that day: "that car again" — nobody looks (`rules.js` › `alarmWorks`).
  📞 A NOISE COMPLAINT: 📱 📞 Contacts › 🚓 Precinct — non-emergency (a contact, `addPin`; never a pop-up) → the patrol
  on her block is off for 2 min (`patrolBlind`); the 2nd call is "the girl who cried kugel" (still sent), the 3rd brings a
  cop to HER (a chase, FILING A FALSE NOISE COMPLAINT + a bill), then nobody answers (`rules.js` › `callOutcome`).
  Dropped from landing 2: the pizza decoy (no ordering exists to hook — it would be a new system) and a dumpster / hedge
  hide (features/roll's 🌳 HIDE already is that: roll in behind cover with the cop well back, he searches, gives up).
- Hooks added for it (one line each): `town/index.js` › `get built`, `cameras/index.js` › `camBlind` + `sees(i)`,
  `homes/house.js` › `runHooks("homesVisit", V)`, `town/life.js` › `patrolSees` asks `patrolBlind`,
  `storefronts/index.js` › `packGlow` asks `shopDark` + `ctx.storefronts.relight`. Tests `tamper` + `tamperrules`.

## The high life (`features/highlife/`, roadmap 77 C, `ci/highlife`)

What big money is FOR and what it costs; built on power's jet (`power/jet.js`, `jetstand.js`, `jetcabin.js`). Plan + later
landings: `3d/docs/next/ci-highlife.md`.

* **Aboard** (`aboard.js`): `power:jet` `fly` → `boarding()` seeds who asked for a lift (`rules.js › aboard`, the played day +
  her flight count; nobody on Shabbos / Yom Tov); `power:jet` `cabin` → `seat()` puts them on the couch (`data.js › ABOARD.seat`,
  the upright lens slides `camZ` toward them through power's `jetcabin › cam`). The in-flight menu gets ONE row through
  power's `JCB.rows` hook. Three people, three deals, each drawn when the coins leave and stored: the fund (`FUND`, a played
  week; depth past `room`; the side pocket's INSIDER TRADING), Councilman Feffer's quiet word (`WORD`, a contract a few played
  days later; BRIBING A PUBLIC SERVANT + `ctx.power.scandal()`), Benny's case (`CASE`, on `abroad:landed`; SMUGGLING). Heat per
  deal (+1 a use, −1 every `fade` played days) raises the risk — no caps (golden rule 14). Charges: `data.js › CHARGES` through
  `law.addCharge`; found out = `law.addWarrant`.
* **The bills** (`index.js`): a played week's statement (`rules.js › statement`: the crew + fuel per leg on her own jet, on top
  of power's daily hangar) — Mr. Zeitlin (📞, `community.addContact`) pays it from her coins when he can; behind 1 → a letter,
  `UPKEEP.crewWalks` → the crew walks (`jetWhy` blocks her own jet in power's `flyWhy`), `UPKEEP.repo` → power's `repossess()`.
  `payUp()` clears it all and brings the crew back.
* **The suite as a home** (`suite.js`, landing 2): a standing booking (`SUITE`) — `night()` each played day adds a suite night
  to the statement (`keeps().extra`) and keeps ONE comp `from: "standing"` waiting through `ctx.hotel.comp`; the bills'
  crew-walks week → `drop()` (hotel's additive `uncomp(from)`, the manager's letter) and on `hotel:enter` Mr. Plotkin is
  spawned in front of her in the lobby to say it (once). Test `highlifesuite`.
* **Money** (golden rule 5): `scripts/tests3d/highliferules.js` — the honest fund ≈ +0.9 % a played week with ~15 % of weeks
  down, money past the room loses on average, every crooked path positive only cold and a loss with use, a greedy year loses,
  the jet's upkeep dwarfs what honest deals make. Played: `scripts/tests3d/highlife.js`.

## Wealth becomes power (`features/power/`, roadmap 58, `ci/power`)

The owner (2026-12-06): players who spend a lot and own a lot "should be able to acquire more power, connections … a
personal relationship with important people like maybe the mayor and some cops … put their name on a building or yeshiva
or shul" — "server wide … just use the current names filter for that". Behind `data.js` › `SWITCH` (`?power=1`).

- **One standing, never a currency** (`rules.js` › `standing`, pure): a weight from what the game already counts —
  net worth / 1000 (≤ 50, `ctx.bank.worth().net`), lifetime spend / 2000 (≤ 25; her wallet's spends, NOT a deposit to
  her own account, NOT a casino / lottery stake), homes × 4 (≤ 16), her shops × 4 (≤ 12), cars (≤ 6), played days × 0.4
  (≤ 12) — less a warrant (15), a scandal (30, fading over 10 played days), the collector (10), owing more than she has.
  Six rungs: Nobody 0 · A Regular 10 · A Somebody 25 · A Macher 45 · A Big Macher 70 · A Gantzer Macher 100 (money alone
  tops out at 75: the top rung needs homes, shops, days). It shows as PEOPLE (below) + one 📱 row (her rung, a 6-step
  ladder, the two parts that move it most — what pulls her down first). Nothing that existed is gated by it.
- **Connections** (`index.js`; `ctx.connect` rows + hooks, each favour a THING, capped on a rolling real week): rung 1 the
  bartender's "the usual" · rung 2 Captain Ostrow — `law/cops.js` › `notice` asks `ctx.power.pass(charge)` before a second
  PETTY strike turns into a chase/call-in: one more warning, 2 a real week (never amount ≥ 1, never with a call-in out; a
  real chase, a hit, a warrant, court are untouched) · rung 3 📞 Contacts › the Mayor's office (`community/calls.js`
  contacts take a `when()`): ONE favour a real week from a menu that always shows all three, a blocked one saying why
  (golden rule 13) — a permit waved through (`cityhall/permits.js` › `wavePermit`), a camera ticket "lost"
  (`cameras` › `lose(id)`: not a summons / served, owed ≤ 150), a ribbon she cuts (`ctx.cityhall.cutRibbon({ hers })` —
  `ribbon.js`: the mayor hands her the scissors and waits for her; the town's welcome sign's small line names her for a
  real day, `town/index.js` asks `ctx.power.welcome`) · the TKA desk's "the usual" · rung 4 people on the street say hello
  by name (`town/life.js` LIFE.people within 9 m, every 70–140 s on foot) · Sal shows her a car first · rung 5 a table
  held. Off on Shabbos / Yom Tov (the office is closed), abroad, Dina's mode.
- **Her name on things** (`plaques.js`): 7 places (`data.js` › `PLACES`: a bench on Ocean Pkwy 1,500 · the Sunday bowling
  league 4,000 · the Carpool Lane Shul's kiddush room 8,000 · Young Israel's simcha hall 10,000 · the big yeshiva's
  dormitory 18,000 · each hospital's wing 30,000) — a ROOM or a BUILDING, never anything holy. A bronze plaque (a 512×352
  canvas texture) on a brick plinth by each door, from the town build's spot (`ctx.town.spot`; the lanes: `lanes/data.js`
  DOOR; a bench: its facing) — 3 meshes a place, built on `town:enter` for that town only, disposed on leave. ✋ → a menu:
  put my name on it · read it · change what it says (hers, once a real day) · 🚩 report (someone else's) · not now. Buying
  is a pure SINK: one sponsor a place, held `hold` real days, then 1.5× the last price takes it (nobody is paid back); the
  wings are forever. The dedication card draws the plaque live as she types; the text goes through
  `accounts/rules.js` › `checkText` (the username's own blocklists, spaces + ' . - & allowed, ≤ 32) and a refusal is the
  filter's own `WHY` line. Then the dinner (dialogue: the host's speech that runs long; the journal ad, a drawn page;
  the plaque spelt wrong for a real day — `rules.js` › `misspell`, fixed the next). A reported plaque reads
  `replaced()` ("A Friend, Knish4821") for her at once.
- **Server-wide**: `server/plaques.mjs` (built on `ci/power-server`; merged + deployed by the coordinator on the owner's
  word, 2026-12-06 — the worker bundles `power/data.js` PLACES + SPONSOR and `rules.js`, so changing a place / price /
  hold / the text rules needs a relay redeploy). The client probes `GET /plaques/config` (once a session, every 10 min while off) and stays local on a 404; with it, `list`
  on the way into a town, `claim` BEFORE the coins move, `text`, `report` (3 accounts → the generated name), `release`.
- **Loop proof**: `scripts/tests3d/powerrules.js` — 20,000 random power actions: coins never rise because of power.
- **The look pass**: the plaque is a monument sign (1.9 m of light bronze, 2.3 m for the dorm / wings, the name ≤ 66 px on
  the canvas or two big lines; a little self-lit) so a friend driving past reads it; the dedication card is two columns
  sideways (landscape ≤ 620 px tall) and on the TV.
- **Envelopes** (`deals.js`, landing 3 — a risk, not a button): 📞 Captain Ostrow (rung 2, a contact) fixes a camera ticket
  for 40 % of it (`cameras` › `lose(id, 2000)`), the Mayor's office's aide (rung 3) pushes an open permit through for 300
  (`permits.wave`), and cityhall's inspector "donation" (`inspect.js` asks `ctx.power.risk("inspector")` for its row label;
  power hears `cityhall:corrupt`). Each row SAYS its odds (1 in 4 / 1 in 3 / 1 in 5); tap 1 = the ask, tap 2 = the coins
  leave first. `rules.js` › `fate` rolls at the hand-over and the result is stored (no re-roll on reload); once a kind a
  real week, ≤ 3 out. On the played day it comes out (`dayTick` from `newDay`): a 📱 Messages row from *The Midwood
  Shmooze* (`need: true`, no pop-up), the favour undone (`cameras` › `unlose(id)`, `permits.revoke(kind, home)` → open
  again, the inspector's finding via `fees.charge`), `ctx.power.scandal()`, `ctx.law.addWarrant("ATTEMPTED BRIBERY (…)")`
  (court), and 3 played days of street gossip (any rung). Safe after 5 played days. Never a refund, never a coin minted.
- **Anyone may try (ci/freedom, golden rule 14):** both contacts are there for every rung (📞 Captain Ostrow answers a Nobody
  "Who is this? …I don't know you"; the Mayor's office puts a Nobody through to the AIDE — the envelope row, never the mayor's
  own favours, which stay for his friends). The rung, the "once a real week" and the "too many out" are no longer locks but
  the ODDS (`rules.js › odds(kind, list, now, rung)`: + `DEALS.risk.nobody` below the deal's rung, + `again` the same kind
  inside a week, + `crowd` at `DEALS.max` open, capped at `risk.cap`); the row says the odds and why ("1 in 2 it comes out
  (they don't know you)"), the fate is rolled with them (`fate(…, chance)`). Prices unchanged. Tests `power`, `powerrules`.
- **Toys** (`jet.js`, rung 4): ✈️ 📞 Your jet — buy (a 150,000 lease + 350 a played day; 2 unpaid → gone) or charter one
  way (6,000); from JFK — at the private gate (within 8 m of it); the documents stand exactly as for a TKA ticket
  (passport ready, `abroad/jfk.js` › `lawFile` clean, a booked ticket flies first). `board(dir)` is THE ONE PLACE to swap
  for a boarding path: it leaves the room / ends the walk, `abroad/jfk.js` › `leaveCar`, then behind `abroad/kit.js` ›
  `transit` into the `powerJet` room (`enterRoom`). 🚘 📞 Your driver — 900 a real week up front; on foot in a town with a
  📍 ping there (`ctx.pins.target` kind "at") → a drawn Town Car card (a `foot.script` moves her to the door).
- **The jet you can see** (landing 4): `jetstand.js` — a stand on JFK's apron through the public `ctx.airport.at(f, r)`
  (`STAND` in data.js: f 112, r 272, past the terminal's east end; the gate in the fence at f 112, r 241). A `hud` hook
  twice a second builds it near the airport (rung 4+ or owned, not abroad) and drops it away; ONE merged mesh per
  material (7 draws; owned: the pink cheatline + an open hangar with a canvas "<NAME>'S HANGAR"; charter: plain white
  N-SHMR). `ctx.foot.addSpot` ✋ the private gate → `gate()`: Officer Gluckstern (`flyWhy(…, { gate })`), Captain Bracha's
  rows + Not now → `fly(id, { walk })` → `walkToStairs` (a `foot.script`: gate → the stairs' foot → the door) → `board`.
  `jetcabin.js` — room `powerJet` (`defineInterior`, `abroad/kit.js` boxes baked to one mesh, one merged window mesh with
  a scrolling sky, Captain Bracha a `rt.person`), Lulu seated (`luluPose.sit`, sunk into the chair), ✋ one menu, its own
  lens from the aisle; after `JET_CABIN.flight` the captain's line → `land()` → `ctx.abroad.landed` behind the card.
  ci/jfk2's one entry: home from Israel `board` goes `ctx.abroad.bridge({ way: "on", f: jetFlight(dir), next })`, and every landing `ctx.abroad.bridge({ way: "off", next: ctx.abroad.landed })` (as the TKA cabin); out from JFK the stairs stand in for the tube. Friends don't see her stand
  (per player). features/airport + abroad are not touched.

## Substances with a purpose (`features/buzz/`, roadmap 60, `ci/buzz`)

The owner (2026-12-06): "alcohol and maybe some parody drugs should be a thing … These substances should have a reason
to be used", then "What about addiction and stuff? Or overdoing something?". Behind THE 18+ SWITCH `ctx.adult` AND
`data.js` › `SWITCH` (`on: true` for the web since 2026-12-06, `app: false` = not in the iPhone app yet; `?buzz=1` / `?buzz=0`; tests `&enable=…buzz`); `live()` = both + not Dina's mode. Made-up, cartoon
substances; nothing holy touched; no selling; no coins out (every one is a SINK).

- **Files**: `data.js` (every number + line), `rules.js` (PURE: tolerance, drinks in a row, the habit meter by real
  day, prices, DUI escalation — test `buzzrules`), `index.js` (the engine: `take(id)`, the boosts, the effects, the
  slow `tick`), `places.js` (where she gets it), `law.js` (DUI stops, possession, JFK), `habit.js` (landing 4).
  Module order: `index.js` imports the parts at its top; their top level only defines + registers listeners, and
  anything that needs an index binding at load (`TAKE`, `TICK`) is handed over on `boot`.
- **The effects are perks BOOSTS** registered into `ctx.perks.BOOSTS` on boot (tipsy, nerve, drunk, hangover, shvitz,
  crash, mellow, hungry, sleepy, zoom, dud, jitters, coma, craving) — the ✨ Boosts row and the coins pill's strip are
  the "what's in her system" display; gives are `quiet` (no toasts). Aftermaths (`S.after`) start the moment their
  cause ends (drunk → hangover, shvitz → crash, mellow → sleepy). Foot speed through `ctx.foot.bounds.slow/fast`.
- **Hooks into others (a few lines each)**: foot's `footHit` veto (Nerve: a knock → a shove, no heart) + the hotwire
  needle × `ctx.buzz.timing()`; perks/bar.js darts × `timing().speed`; homes/safes-talk.js odds + `ctx.buzz.talk()`;
  shops/kit.js `EXTRA` (Shvitz on the makolet's shelf, the brownie at Shmerel's van); interiors/bar.js (the old
  liquid courage is 💪 Nerve on foot; with buzz on the spot is `ctx.buzz.bar(rt)`); the hotel lobby's Sid ✋ is
  wrapped on `interior:enter` (nothing of the hotel edited); JFK through `airport:scanned`; the Fixer is a
  `ctx.community.addContact`; law: `law.stop(opts)` (index.js: pull her over with `{ reason, charges, beat, impound }`),
  bust.js plays `data.beat` lines, law/data.js has DRIVING UNDER THE INFLUENCE (weight 2, lines, defence), court.js
  asks `ctx.buzz.courtOrder(charges)` (a 3rd DUI: a jail verdict becomes the fine + the meetings).
- **At the wheel**: `impaired()` (tipsy .18 · mellow .22 · zoom .14 · drunk .42) drives a `controls` hook (prio −20)
  that adds a slow drift + a wobble to the steer (drunk: late hands); ⚡ AUTO (`ctx.G.selfDriving` / the schlep) skips
  it and is never a DUI. `law.js` rolls a DUI stop every 40–75 s (55 %) on the highway outside a chase / activity /
  town / abroad; any stop while impaired adds the DUI; carrying Zoom at a stop → searched (60 %, a DUI stop always).
- **Landing 4 (`habit.js`)**: `TAKE.before` returns "stop" past a CEILING (the dose is recorded, nothing given) and
  queues `HB.pend`, run by the tick once she's out of any room (`onegame.home` with a line, or `ctx.er.admit("buzz")`
  + a text afterwards). The habit record per substance (`S.rec[id]`: H, last, dec, days, peak, helped) moves only on
  the first dose of a REAL day (`rules.dose`), winds down by `settle` on days off, and `help(kind)` takes it down once
  a real day per kind (the meeting once a week). `WO[id]` (stage 2+, none in her) feeds foot speed / timing / talk.
  `S.played` marks played days (clean days + the licence's countdown count those). DUI convictions are recorded on
  `law:verdict` (`S.dui`); `S.licence = { left, last }`; a suspended-licence stop uses `law.stop({ impound: true })`
  (`run.ride = "impounded"`: she walks out, the car behind the impound fence).

## The world reacts (`features/react/`, roadmap 61, `ci/react`)

The owner, 2026-12-06: "Shouldn't there be more open world possibilities based on dialogue and based on drinks and drugs?
Maybe with ethics also … we need more immersion". Behind `data.js › SWITCH` (ON since 2026-12-07 — it landed off; `?react=0` / `?react=1`; 18+ rows: `adultOk()` = ctx.adult, and in the iPhone app buzz live too; a test page only with
`&enable=…react…`); never in Dina's mode or a party; rows marked `adult` also need `ctx.adult`. Notes + the plan for
landings 4–6 + the ink evaluation: `3d/docs/next/ci-react.md`.

- **Who she is** (`rules.js`, pure): five facts 0–3 — generous · crooked · wild · feared · trusted — per GROUP (street, law,
  bar, hall, trade) and per PERSON (`cast.js`: records with a group, a nature — soft / proud / greedy / strict / nosy /
  tough — and relations). Derived from counters the game already keeps (`data.js › SOURCES`: the shared stats, memory's
  notoriety, power's favours / deals, buzz's drinks) + DEEDS (`S.deeds`, ≤ 60: marks + WHO SAW IT). A person knows only
  the deeds they witnessed; a group knows what any of its people saw (landing 4's gossip grows a deed's witnesses).
- **Situations** (`situations/*.js`, DATA): `{ id, chain, thread, who, where: street | room:<id> | text, when(F), hook, ask,
  choices: [{ key, label, needs, cost, stance, careful, say, flags, marks, end, boost, ok, no }] }`. `F` (rules.js › view):
  `is / lv / state / drinking() / rung / coins / since(id)` (PLAYED days since that choice, −1 = never) `/ chose / out / flag
  / didRecent`. THE PICKER (`rules.js › pick`, deterministic): ≤ 1 waiting, never while `ctx.engaged()` / a dialog / a
  screen, `TUNE.firstGap` (180) s of play into a run, then `TUNE.gap` (540) s of play between offers, ≤ `TUNE.perDay` (5)
  a PLAYED day, never the same person twice in a row (`env.notWho`), a cooldown after it was offered (ignored or "Not now"
  — never nags), a chosen row is done. Delivery, no pop-up of its own: **street** — `walkup.js`: the PERSON HERSELF (her
  look fixed per cast id in `LOOKS`: a town model + her colours, from `core/people.js › spawnPerson`) walks up from ~8 m to
  ~1.8 m of Lulu, on a clear spot on screen (`findSpot`: not in an occluder, a clear line, inside the frame), turns to her,
  waves and says the hook in her OWN bubble; the ✋ `TALK TO <NAME>` spot (`first: true`) is on her. No clear spot → the row
  waits (never a ✋ on empty ground, never a passer-by in her name). "Not now" / the talk's end / walking 30 m away / 45 s →
  she walks off ~7 m and is gone. A cast line with a `who` (a rival, an overheard secret) is the same figure in pass mode
  (says it, leaves); **room** — only when Lulu is within `TUNE.roomNear` (4.5 m) of the person, who turns to her, bubbles
  it and gets the ✋ hot (Sol's cut-off is framed at the bar, not from the door);
  **text** — a 📱 text (`need: true`) + a pinned 💬 row "… wants a word" (Talk / Not now; "Pull over first" while driving).
  The dialog always ends with "‹ Not now". A choice: its cost leaves her wallet (a sink — NEVER a payout), flags, an END
  for its thread, a deed (marks + witnesses), a perks boost, `ctx.power.scandal()`.
- **End states the world shows**: `WORLD` rows become `ctx.connect` rows (a person's line where she walks in; an offer
  that is a THING — a waived round / slice / small fine); `LINES` are what passers-by say on foot now and then; 📱 › 🤝 Who
  knows you (connect's page asks `ctx.react.seenHtml()`) shows one line per group from its strongest fact.
- **Stances** (`stances.js`, pure): kind · blunt · lie · bribe · threaten · pull rank (ci/freedom: offered to ANYONE — below feared 2 / rung 3 the sum loses `SHORT`, so a Nobody is laughed off; Sal's two haggle lines prefer truth › kind › rank › threaten) · say
  what you really think (tipsy / drunk only); drunk or high → the careful ones (kind, lie, bribe) are missing. The outcome is
  a SUM (`SCORE`: the stance's base + the person's nature + the facts THEY know + her rung), never a dice roll; each leaves
  marks (`MARKS`). Wired (`talks.js`): Sal's haggle (`dealers/haggle.js` adds ≤ 2 stance lines a round, each once a haggle;
  the price moves, never under his floor, or his patience drops), the traffic stop (`law/bust.js`: rank / truth join "How do
  you play this?", free or the ticket by the sum), Big Schlomo (`interiors/bar.js`: his ✋ is a stance menu while this is
  on), City Hall's Permits window (its own `addWindowHook("permits", …, offer)` — pull rank / an envelope that lands → the
  permit waved; anything else → the form as always).
- **The game's own people under their own names** (`known.js`): a cast member who already exists elsewhere takes that
  feature's name, place and look (`KNOWN`: read from its exported data and laid over `cast.js` at load — Midwood's where a
  role differs per town; `TEXT`: people who live only in a room builder, the test reads the file). ids never change, only
  what's shown. `reactrules` checks every name against its source and that no invented name is one the game already uses.
  Adding someone another feature has? Map them here, don't retype. The table: `3d/docs/next/ci-react.md › The name audit`.
- **Add a situation from your feature**: `ctx.react.add(row)` (+ `addWorld`, `addLine`, `addPerson`); use stances in your
  own talk: `const r = await ctx.react.talk("<person>", { ask, only, bribe, io })` or `ctx.react.resolve(id, person)`.
- **Landings 4–6 — the cast, gossip, favours, the marks** (all small data, computed on demand: nothing per frame).
  `cast.js`: 33 records (`hrs` = where by the hour; `OVER` = the marks laid over a record — Knish out of a job, Sergeant
  Pomerantz…). `social.js` (pure): `graph` (relations both ways + her changes `S.rel`), `knowers(deed, day)` (the witnesses,
  then along the relations: family 0 / friend + debt 1 / feud 2 played days, ≤ 3 tellers; a TOUGH one tells only family; a
  hushed one tells nobody; LOUD = the whole group next day; a deed with no witness is a secret) — `index.js › knownDeeds()`
  feeds the facts, so a group's opinion follows the story. `chat()` = the 🥯 group-chat pin in 📱 (`reactChat`; read-only,
  mutable — the way back is in Who knows you), the Kvetch's weekly line (`biggest`), `hushable`. `secrets.js`: overheard
  on foot (a passer-by's line, `linesNow`), then `secretAsk`. `favours.js`: the table + `askable / spend / owe / ledger`;
  `index.js › DO` runs a favour through `ctx.connect.give` (the ONE waiting offer), `ctx.law.clearHeat`, `ctx.cameras.lose`,
  `ctx.perks.give` or a one-shot flag (`useFlag("door" | "stamp")` — the bouncer + the Permits window ask it). Recurring
  rows (`situations/social.js`: `hushAsk`, `secretAsk`, `callIn`, `argue` + the `introduce` chain) read their subject from
  the view (`F.hush() / secret() / callIn() / argue()`), held for the length of the talk (`HOLD`).

## Soldiers (`features/soldiers/`, roadmap 62, `ci/soldiers`)

The owner, 2026-12-07: soldiers who walk around Israel "and act kind of like cops who don't let Lulu or others cause
trouble". Behind `data.js › SWITCH` (ON since 2026-12-07; `?soldiers=1` / `?soldiers=0`; a test page only with `&enable=…soldiers…`).
`live()` = the switch + il (`ctx.region`) + a town in `PLACES` (jerusalem, telaviv) + not Dina + not a party. Notes:
`3d/docs/next/ci-soldiers.md` (the trouble inventory lives there).

- **Hard lines**: no weapon modelled, drawn or mentioned; no checkpoints, searches, IDs, arrests, enemies, units, insignia,
  flags, politics or news. The Kotel (`PLACES.jerusalem.quiet`): two standing still, no lines, no ✋, no reactions. No coins,
  no hearts, no lock-out — the heaviest thing is 20 s on a bench. `soldiersrules` greps every line for the words.
- **Figures** (`figures.js`): ONE `homes/rig.js › Rig` of the crowd's `npcMan` (instanced, per-instance colours) + a `Kit`
  of merged instanced pieces hung on posed parts (kit matrix = posed part × rest⁻¹ × piece-in-root-frame): base (belt,
  beret, daypack — no front straps: side-on they read like something slung), duty (cap + a belt radio), big (the huge
  pack + bedroll), pony, boots (per leg), falafel / phone (right hand), scooter, ball. Full figures ≤ `TUNE.draw` (20 m) and only
  the nearest `TUNE.full` (2; +2 in a scene, its people first), nothing behind the camera, `LodCrowd` far figures to
  `TUNE.far`; ≤ `TUNE.maxFig`. Zion Square: +10 draws, ~+11k triangles (the town alone peaks ~568–604k sideways).
- **Where** (`data.js › PLACES`, the town's LOCAL frame): patrols (`route: { st, side | d, from, to }` ping-pong on a
  street's sidewalk via `plan.js › streetPoint`, or `{ pts }` a loop), posts, `quiet`, `off` (a seat via useit's benches or
  a standing spot). Patrol position = `rules.js › along(path, clock / length)` with clock = `ctx.worldClock.now()` when
  synced. Per-person states (`index.js › step`): route → (go → here → watch → back) | talk | scene.
- **The referee** (`index.js › trouble(kind)`; `rules.js › next / apply / newDay`): a trouble (`town:tramNudge`; a scooter
  ≥ `scooterV` within `scooterR` of a crowd walker; a roll / slide within `bowlR` of one — debounced by `gap`) is only
  counted if a soldier SEES it (`canSee`: `see` m in the `cone`, or `hear` m any way, + `sightBlocked`). Warn → the pair
  walks over (brisk), the talker stops `stand` m off and bubbles `L.warn[kind]`. Again within `again` s of play → cool:
  a black card (`#soldCard`, the only overlay, no pop-up), she's sat on the nearest free seat (`ctx.useit.debug.sit`, ≤
  `seatR`), the camera faces the pair, `L.sit`; `cool` s with `ctx.soldiers.refuse(kind)` → "They're still watching."
  (called by `telaviv/scooter.js › rent` and `moves/foot.js › footMove`). Ruchie: `ctx.react.did("soldiers:cool", …)`
  when react is live, else one `ctx.phone.text` a day. The third cool-down a day → `L.again3` (same bench).
- **Scenes** (`SCENES`, `SCENE_ORDER`): `rules.js › sceneOk` — not while `ctx.engaged("abroad")` / a dialog / calm says
  busy / a cool-down; ≥ `sceneFirst` s in, ≥ `sceneGap` s apart, she's walking within `sceneNear` of a pair on screen.
- **✋ talk** (`talk(e)`): a choose menu (golden rule 13) — say hi (first `L.hello`, then `L.duty` / `L.off[kind]`), ask
  the way (`L.way[town]` rows whose 📍 exists → `ctx.pins.ping`, the soldier points, `soldiers:way`), with react on: be
  nice / pull rank (comedy).
- **Events**: `soldiers:trouble { kind, step }`, `soldiers:cool`, `soldiers:coolEnd`, `soldiers:way`, `soldiers:scene`.
  API: `ctx.soldiers = { on, live, refuse(kind), trouble(kind), cooling(), debug }`.
- Tests: `scripts/tests3d/soldiers.js` (played: the pair on Yaffo, the Kotel two, ✋ + the way, the ladder to the bench +
  refusal + the third, each scene, off-duty, the Zion Square budget, Tel Aviv, the gates) + `soldiersrules.js` (pure).

## The phone store (`features/phonestore/`, roadmap 59 (a), `ci/phonestore`)

The owner, 2026-12-06: "apple parody store with options to upgrade the users phone for better features." Behind
`data.js › SWITCH` (ON for players since 2026-12-07; it landed off. `?phonestore=1` / `?phonestore=0`; a test page only with `&enable=…phonestore…`); `live()` = the switch
and not Dina's mode. The owner's approved plan, its decisions and its 24 edge cases → tests: `3d/docs/next/ci-phonestore.md`.

- **The name + look are its own**: KUMQUAT (a small orange fruit with a leaf — no apple, no bite, no real mark or slogan),
  the Mavens at the Maven Bar, phones called Kumquat Mini / 7 / 7 Pro / 7 Pro Max Ultra.
- **Where**: Midwood, Kings Hwy — the storefront that already said "KINGS HWY SAVINGS BANK — NOW A PHONE STORE, coming soon".
  Its storefronts NAMED row carries `reserved: "phonestore"` + an `open` override (`assign.js`: a kept row whose feature
  isn't on stays as it was), so no other front changes state. `front.js` claims it (`ctx.storefronts.claim`), draws two lit
  windows + the logo over the door (ONE mesh, one 512×256 canvas, only while she's in Midwood), adds the `phonestore:kumquat`
  place (found by walking, like every shop). Hours: `TUNE.hours` (storefronts/hours.js; Shabbos closes it).
- **Inside** (`room.js`, interiors engine, boxes baked per group like storefronts/room.js): the white box, light strips,
  two pale-wood tables (the left = one phone per PHONES row on a stand + its price card; the phone she's looking at on the
  card lifts and turns, a bought one spins once), the logo wall, the case wall, the Maven Bar + four stools; Dovi (behind
  the bar) ASKS what she needs (golden rule 13), Rivky by the tables, a shopper at the demo table (✋ there = a joke).
- **ONE table** `PHONES` (tier → `adds`): each model keeps every feature below it. The Mini is the phone she had — every app,
  always hers (`rules.sane` puts it back). Money (`rules.js`, pure): a model's price less the TRADE-IN (`TUNE.tradeIn` × the
  price of the phone in her hand, capped, never coins); no going down for money; the traded-in phone leaves her, the Mini
  never does. Cases (`CASES`): owned once, switching back is free. Every coin through `garage/buy.js › buyExtra` (pocket,
  debit, card — never below 0).
- **What her phone does** (`phonefx.js`, drawn only when the 📱 Map draws — nothing per frame): 📷 `cams` the town's speed
  cameras (`ctx.cameras.cams`, red = on now) and 🚓 `cops` the cop cars + parked traps within `TUNE.copsR` (`ctx.law.near`, new,
  read-only) on the town map through `pins/map.js › TOWN_LAYERS` — drawn by BOTH Maps (the solo one's `drawTown` and the
  party Map's `together/map.js › draw`, the same projection); on the highway one row on the places card through
  `pins/map.js › MAP_NOTES` (also shared by both Maps): how many, how close. 📡 `radar` THE RADAR BUZZ (the Pro Max): a hud
  hook checks 4× a second, only while she DRIVES (not paused, not on foot): a cop car / a parked trap (`ctx.law.near`) or a
  camera that's on now (`ctx.cameras.sees(i)`) within `TUNE.radar.ahead` m in FRONT of the car (cos > `cone`) → the 📱
  corner button (`#phoneBtn`, on every device) gets `.pst-radar` (a red glow; no animation with reduced motion) + ONE soft
  rumble as it starts. No pop-up, no sound. (Find My Car was dropped: the Map's car list already says where her cars are.)
- **Her handset shows it**: the phone's card gets `pst-m` (the model's finish), `pst-f-<front>` (notch / island), `pst-case`
  (a rim in the case's colour), `pst-gold` on the Pro Max; `journey/phone.js › caseTint` paints the 3D phone in her hand
  (the GLB's `PhoneCase` material) with the case.
- Tests: `scripts/tests3d/phonestore.js` (rules, the front, inside + the card, a buy with the trade-in to the coin, too few
  coins, a case, the handset, the Map layers, the switch) + `phonestore2.js` (the plan's edge cases: an old save, the
  highway line, the radar, every model upright + sideways, the case in her hand, mid-chase, Shabbos, pocket → debit, a frozen
  card, can't afford, the phone she has, the 📱 in the store, a controller only, the party Map, abroad, shared, Dina).
- **📡 The Remote** (stage 2, `remote.js`; its own switch `data.js` › `REMOTE`, ON since 2026-12-08, `?remote=0` off; the plan:
  `3d/docs/next/ci-phonestore.md` › 14): tampering from her phone, INSIDE the 📱 Map (no new icon). `has()` = the switch +
  the store live + a 7 or better + `ctx.tamper.live`. `targets()` = tampering's own `sites()` within each `HACK` row's reach
  (`data.js` › `HACK`: lens lock 1 · cabinet lock 2 · box lock 3, 60 m), nearest first, each with why not (`tier` — the phone
  that can, `hunted` — mid-chase, or tampering's own `check(id, { via: "phone" })`: `live` / `cool` / `edge` / `off`). Drawn
  by BOTH Maps: a `TOWN_LAYERS` entry (a dashed reach ring + a drawn glyph per box) and a `MAP_NOTES` entry whose `html()`
  is the rows (📡 Try it) / the game / the result and whose `bind(el, api)` wires them (`pins/map.js` › `bind` now calls
  each note's `bind`). The game (`rules.js`, pure: `game` / `tick` / `tap`): a kumquat spins round a ring, TAP (✕ / A / a
  finger) in the green — `HTUNE.taps` + the lock taps; a miss locks taps for `missLock` s; Gary's trace bar fills in
  `traceSec` = `HTUNE.trace` ÷ `traceTier`^(her tier − the lock). It ticks on requestAnimationFrame while the phone is open
  (the world is paused), touching only its own nodes; closing the phone / losing `has()` mid-game = nothing happened. IN →
  `ctx.tamper.raise(id, { via: "phone" })` (tampering's own flag; nobody saw, nothing goes wrong, no item); TRACED →
  `ctx.tamper.traced(id)` (tampering's repair bill on City Hall's ledger + the cooldown + 1 of the 3 a day, no flag). Both
  share tampering's 3 a real day with the ✋. Saves only `hacks` / `traced` (the scrapbook). Nothing pays. Test
  `phonestore3` (the plan's R1–R20).
- **With features/purpose** (agreed 2026-12-07): `ADDS.needs` (a PHONES row's `also`, from the 7 Pro) → `can("needs")`: purpose draws
  her errands on the Map; `room.js` › `effLine` shows the card's line only while `ctx.purpose.needsOn`. `glowNear(fn)` puts
  fn(x, z) in `phonefx.js` › `GLOW`: the radar scan asks it after the cops + cameras (kind `near`).
- **🕴️ The Bureau of Beeps** (stage 3; its own switch `data.js` › `BUREAU`, ON since 2026-12-08, `?bureau=0` off; the plan:
  `3d/docs/next/ci-phonestore.md` › 15 + 15.7). `bureaurules.js` (PURE, every number in `BTUNE`): the case file
  `{ step 0–2, base, last, day, dirty, clean, at, knocks, wait, spot, fooled, disg, mail }` (in the store's own save,
  `SV.bureau`; `sane(b, score)` — missing / broken = step 0 with base = her score NOW, so an old save is never knocked for
  its past) · `roll(b, { score, day, now, holy, abroad })` → `open` (score ≥ `line` 20 AND ≥ `fresh` 6 over base) / `van`
  (a real day on, not abroad, past `wait`) / `back` (`clean` 3 real days with no new points — a day abroad counts clean;
  a day with new points never does, `dirty`) · `knockNow` (step 2, home, solo, not hunted / holy / abroad, `morning`
  5–9 or no clock) · `spotted` / `disguise` / `fooled` (ci/purpose: a change of BOTH `lookKey` + `carKey` after the van
  saw her, with `purpose:disguise` between = it waits `wait`, once a step) · `fineFor(total, cut)` (never more than she
  has) · `lawyerCut(mitig)` · `close`. `bureau.js` (the world): the score is `ctx.memory.notoriety().score` + the Remote's
  `traced` — DERIVED, never a second record; a 1 s hud tick rolls it; step 1 posts ONE kept 💬 row ("Unknown", `need`);
  step 2 builds the van (a static `models.van` clone, `Paint` white, a canvas sign both sides) at
  `ctx.town.curbSpot({ near: luluHome, minD 10, maxD 45, still })` + one `npcMan` agent, only in Midwood and not on a holy
  day; dropped on `town:leave` / a step down. A `ctx.foot.addSpot` at its window (florist lines), `ctx.mp.showMine("bureau_van",
  { source })` (friends see it), a `GLOW` fn (the Max's radar, `vanR`). The knock (`knock(where)`): her porch (on foot ≤ 14 m
  from `luluHome`, on the tick) or `interior:enter luluHome` (+1.4 s) → `core/dialog.js` say / choose (come quietly / a
  lawyer: `law/data.js` › `LAWYER_TIERS`, `law/rules.js` › `lawyerFee` + `chargeCoins`); any line closed / a state change /
  a chase before the end = nothing happened. Then all at once: `law/rules.js` › `levyCoins(fineFor(pocket + bank))`,
  `ctx.bank.hold(DAY, "bureau")`, `ctx.power.scandal()`, `ctx.react.did("bureau", { feared: 1 }, [], "law")`,
  `ctx.law.serveFed(stay)` — then `close` on her record AFTER the conviction, `mail` = the letter row on `law:release
  { how: "fed" }`, stat `bureauKnocks` (badge `bureauMet`). Service: `ctx.phonestore.bureau()` → `{ step }` ·
  `bureauOn` · `bureauOn_(v)`; events `phonestore:bureau { step, … }` · `phonestore:knock { where }`. Test `bureau` (B1–B24).

## The pet store (`features/pets/store/`, roadmap 65, `ci/petstore`)

The owner, 2026-12-11: "let's work on adding a pet store and system in place. Must be viewable for all players. Must be
integrated nicely." This folder is the PLACE and the adopting / shopping flow; the animals, their prices, names and the pet
system are `features/pets` (`ctx.pets` + the animal kit `rig.js`, `ci/pets`) — the store asks through ONE file
(`store/animals.js`) and never builds an animal itself. It has NO switch of its own: `features/pets/data.js › SWITCH`
(`?pets=1`; a test page with `&enable=…pets…`); `live()` = that switch and not Dina's mode. Report: `3d/docs/next/ci-petstore.md`.

- **The name + look are its own**: KVETCH & FETCH ("pets · supplies · opinions"), a floppy-eared pup in a speech bubble
  (`art.js` — canvas + SVG), teal + cream + coral. No real brand, nothing holy.
- **Where**: ONE papered COMING SOON storefront per town — Midwood: Avenue J (local 23, 237) · Lakewood: Main St (local 177,
  144). `storefronts/data.js › PETSTORE` + `assign.js`: the fill-cycle "soon" front nearest that spot carries
  `reserved: "petstore"`; while the switch is off it is a COMING SOON front like the others (same sign, same paper); on →
  state `use` (no paper) and `front.js` claims it (`ctx.storefronts.claim`). Never a FOR LEASE front (player shops), no new
  building, no sign-atlas cell (the store's own sign board hangs in front of the old one).
- **The front** (`front.js`, built in the front's own frame — x her right, z out of the wall): a sign board, a painted
  glass door, TWO BAY WINDOWS (plinth, posts, a little roof, glass) and a water bowl on a mat — the woodwork is ONE merged
  vertex-coloured mesh (≈ 600 triangles), the sign + both back walls + the door ONE 1024×768 canvas (2 draws: the sign
  stays lit, the back walls dim to 34 % when the shop is shut), the tank's water + the bowl 2 small unlit meshes (the tank
  GLOWS after dark), the glass 1 (not on LOW). In the windows: three puppies (one per look, the order turns with the day), a
  kitten that watches the fish, four goldfish — kit animals at puppy scale, built + moved only while the camera is within
  `TUNE.near` (70 m) of the door. **Where each one is = a pure function of the clock** (`animals.js › wander(key, T, area)`
  / `swim(key, T, tank)`; `clockNow()` = the world clock online, the party clock in a party, else the game's): two players on
  the same sidewalk see the same puppy in the same corner, and what it's doing at a rest (a roll, a play-bow, a sniff, a
  sit) comes from the same dice. 0 messages. Hours `TUNE.hours` (storefronts/hours.js: the world's clock, shut on Shabbos /
  Yom Tov; closed → the door rattles + one line). The place `petstore:<town>` on the 📱 Map (found by walking past).
- **Inside** (`room.js` + `layout.js`, the interiors engine, boxes baked per group; `together/rooms.js › SHARED.petstore` =
  the town, and `heist/bank.js › TOWN_INTERIORS` keeps the town standing): the puppy + kitten pens by the door (picket
  fences, a gate that swings), six lit tanks on one wall, a bench on the other (the hamster's cage — the wheel spins while
  it's in it —, the rabbit hutch, the turtle under a heat lamp), and along the back Shaindy's tub, the counter (Tzippy, the
  parrot on its perch: it says a line on the room's shared beat), the shelf wall + the fitting podium, Dr. Katz's table.
  One animal per LOOK in each pen (+ company): each is where the room's clock says, like the windows. Tzippy ASKS what she
  came for (golden rule 13) and has an opinion on every animal; one of her lines points at Kugel Acres (`features/farm`).
- **Adopting** (`adopt.js`): ✋ a pen → the camera goes to it and the house buy card opens (`shops/card.js`) — each tile is
  a look, its picture the REAL animal rendered once into a small image (`animals.js › portrait`), its fee a coin chip, two
  or three chips from the species' own fields; moving to a tile brings THAT animal to the front of its pen, sitting, looking
  up at her, tail going; the pet system's name field (type a name, or 🎲 for the next list name). First press asks, second adopts:
  `ctx.pets.adopt` (the fee through `garage/buy.js`, never below 0; "full" at 4 pets greys the tile). Then the gate swings
  and it walks out to her heel (the parrot flies to her shoulder; a fish / hamster / turtle goes into a carrier in her
  hand) and follows her out; the pen gets a new one a few seconds later. Out of the door with a new pet = event
  `petstore:home { pet, town }` — the hook for the pet system's "Ima's reaction".
- **Supplies / the wash / the check-up** (`shop.js`): ✋ the shelves → "Food · Something to wear · Toys and beds · Not now",
  then ONE short row (only what's for an animal she has); the thing she looks at is WORN on the fitting podium by her own
  pet (the shop's model when it isn't for hers) before she buys — `ctx.pets.buy` (kinds `pet:food` / `pet:toy` /
  `pet:wear`; two bed rows — kind `toy`, shape `bed` — were added to `pets/data.js › ITEMS`, marked). Shaindy's FLUFF 'N' BUFF
  (`TUNE.groom` coins, `buyExtra("pet:groom")`): into the tub, suds, a shake — and the kit rebuilds the same animal with a
  bigger ruff, cheeks and tail. Dr. Katz (`TUNE.vet`): up on the table, a listen, two kind lines, a treat. Both only for a
  pet at her heel; no pet → a line, no charge. Pets are never sick. Every coin is a SINK; nothing here pays her (one
  `ctx.earn.first("petstore")` for the first visit; a `ctx.connect` row `petstoreRegular`: after she adopted, Tzippy gives
  the family price — 15 % off ONE buy, ≤ 40 coins).
- **Every player sees it** (golden rule 11, way (b) — 0 messages): the store is the world's; in the room her pose carries
  8 bits (`shop.js › shareBits`: a pet at her heel · which species · which look · meeting / washing / at the vet) and every
  screen draws it (`mate`): the animal she's meeting comes to the front of its pen there too, her pet trots at her heel,
  hops in the tub / on the table. What she owns, pays and names is hers.
- **The animals are the heroes** (the coordinator's review, 2026-12-11): every animal is the pet system's SIZE
  (`ctx.pets.sizeOf(species, look)` in `animals.js › make` — the dog in the pen, the window, the close-up and on the podium
  is the dog that walks out; only the tanks' company fish are scaled up). The pens are full: five puppies / four kittens
  kept in the front half by the rail + a sleeping pile each (the kit's `makeHerd`: one draw a pose); when she stands at a
  rail the two nearest come over and beg, looking up at her. THE CLOSE-UP (`layout.js › camTo` / `camBack`, used by the
  adopt card, the podium, the tub and the table): the lens goes to that spot — `cam.dist` away on the `cam.yaw` side, a
  little above it, the look point under the animal so it sits above the card (lower still on a sideways phone) — by
  pushing `rt.focusAt` out so the engine's own 45 % blend lands on it and swapping `def.cam` for the shot. The animal on the
  card sits in its pen's OPEN GATEWAY (nothing between it and the lens). The card's button says what it does: "Adopt
  <name> · <fee> (drawn coin)" → "Yes, adopt …"; the name is its own small control. Tanks: bigger goldfish in a few sizes,
  bubble strings (one instanced draw, on the clock), the turtle basks on its rock. Upper walls: bunting, a paw frieze down
  both sides, a clock, a rail of leads. Street windows: a raised deck so the animals stand at a passer-by's eye, side-on to
  the street; after dark the glass adds the lamps' warm light (additive) while the shop is open.
- **Events**: `petstore:enter { front, town }` · `petstore:adopt { species, look, name, pet }` · `petstore:buy { item,
  price }` · `petstore:groom / :vet { pet, price }` · `petstore:farm` · `petstore:home { pet, town }`.
  `ctx.petstore = { on, live, open(), front(), debug }`. Test `petstore`.

## Glatt Mahal (`features/market/`, roadmap 52, `ci/supermarket`)

The big kosher supermarket: a parody Thursday-night mega-store in each town, a room she walks into. Behind `data.js › SWITCH` (ON for players since 2026-12-07; it landed off)
(parsed in data.js at import, because the TOWN FILES read it while they lay out: `place.js › marketFace(was)` gives the
face kind "market" only while it's on — off, Lakewood's Route 9 face 0,2 w keeps its homes and Midwood's Avenue L
face 1,1 s its houses; both are house rows — realestate buys back a house a landmark replaces, while a player shop's front
is keyed by its lot, so a store row is never used). `?market=1` / `?market=0`; a test page only with `&enable=…market…`. Notes `3d/docs/next/ci-supermarket.md`.

- **The building** (`models.js`, `market_store`, ~2k triangles merged by the town engine like City Hall's): a big low box, a
  taller portal round the sliding doors (the town's sign on it: `Anchor_sign`; `Anchor_door` right of centre), glass + striped
  awnings, a cart corral + loose carts + bollards on the apron. `uses.market` = `marketUse(town, { with })` (`walls` keeps her
  + the camera out of the box). The spot `market` is the doors' ✋ (`index.js › doorPos`, warmed within 26 m: a soft cut).
- **The room** (`room.js`, interiors engine `marketStore`, 26 × 22 m, ceiling 4.9 for the camera; the set through
  `interiors/dress.js`: merged clusters + one painted atlas — the gondolas' products are a few hundred merged boxes, fewer on LOW).
  Layout constants are exported (`GONDOLAS`, `AISLE_X`, `JOY`, `PYRAMID`, `LANES`, `DELI`, `SUSHI`, …). Counters are the
  shop kit's places `mktDeli` / `mktSushi` / `mktFront` (index.js adds their GOODS / STOCK / hours / keeper lines to
  `shops/data.js` at import, and their looks to `shops/goods.js › LOOKS`): goods stand on the counter, one ✋ each → the one
  buy card. Food → `ctx.perks` (`FROM` names the counter).
- **People**: Shimmy (deli), Yanky (sushi), Mrs. Ehrenfeld (samples), Rivky (lane 3), Mr. Pinter (the manager, by the pyramid);
  THE LINE (`WEEK.line` by `rushNow()`: Thursday from 5 pm / Friday till 3 pm / quiet — the seasons date + the world clock's
  hour) standing still with full carts; shoppers pushing carts round fixed loops (`ROUTES`, never aisle 3) — `rt.pathAt` in a
  shared room, `localPathAt` otherwise. Carts are `cartParts()` children of whoever pushes them; arms on the handle in `post`.
- **Her cart**: ✋ at the corral; `luluPost` keeps it `TUNE.cart.ahead` in front of her. **The joyride** (✋ at aisle 3's
  mouth while pushing): a run mode — she hops on, accelerates down the aisle, the pyramid (one InstancedMesh of cans) is
  knocked over, Mr. Pinter's line. Once a visit, no coins, off in a party's shared room.
- **Free things pay nothing**: one sample a visit (flavour only), the deli number (`TUNE.numberWait` s, then "THIRTY-SEVEN!").
- **Ima's shopping** (`list.js`, list item `glattmahal`, kind "event" ev `market:shopping`): today's three things from the
  date (`LIST.things`, a hash — friends match), rings on gondola faces (`SPOTS`), saved per day (`store("market")`); the till:
  THE LINE (a choice: wait `TUNE.lineSecs` of comedy) or the self-checkout (two "unexpected item" beeps) — both take the total
  (never below 0; too short → a line, nothing lost) and emit `market:shopping` (the list ticks; the list's own 25 💰).
- **The season** (`data.js › SEASONS`; `room.js › seasonOf(ids)` / `seasonNow()` from `ctx.seasons.day().ids`, the host's day in a
  party; tests pin `roomDebug.SEASON.force`): picked when she walks in (`rt.data.season`). `dressSeason` stands the Pesach
  pallets in aisle 4 (against gondola 4, the shoppers' path clear; + LIMIT 40) or the end-cap's treats (sufganiyot / baskets);
  aisle 4's + the end-cap's signs are atlas cells named by the season; its lines mix into the line's + the greeting.
  `closed` (Pesach, all eight days): the doors' ✋ says CLOSED FOR PESACH, `enter()` refuses with the season's line, and the
  list errand's `can()` (features/day: an added errand may drop out of a day's pool) keeps Ima from sending her.
- **Friends' carts** (together/rooms.js room hooks, generic): `def.shareBits(rt)` ORs bits from 64 up into the pose bits she
  already sends (64 = pushing a cart; an older client ignores them); `def.mate(rt, person, bits)` runs after each friend's
  pose — the market hangs a `cartParts` cart on her figure (`userData.mktCart`) + her arms on the handle.
- **Stock runs** (the back-room door): `ctx.playershops.stockRun({ who, goods, … })` (playershops/depot.js) — Feldman's boxes,
  prices, per-visit + car limits, only `STOCKRUN.goods`. No shop → "for shop owners" and nothing else.
- Events `market:enter / buy / cart / joyride / sample / number / list / shopping / stockrun`; stats `marketShops`,
  `marketJoyrides`, `marketSamples`. Town interior (`heist/bank.js › TOWN_INTERIORS`), music `ROOM_MUSIC.marketStore`.
  API: `ctx.market = { on, enter(), rush(), debug }`. Test: `scripts/tests3d/market.js`.

## The DMV + licence points (`features/dmv/`, roadmap 53, `ci/dmv`)

Behind `data.js` › `SWITCH` (ON for players since 2026-12-07 — it landed off; `?dmv=0` / `?dmv=1`; a test page only with `&enable=…dmv…`); US-only (`ctx.region.allows("dmv")`,
`abroad/data.js` › `US_ONLY`); never Dina's mode, never in a 🎉 party. Every number + word in `data.js`.
- **Points** (`licence.js`): camera tickets are READ from `ctx.cameras.tickets()` each time (never copied): a ticket from the
  notice in the mail on (`mailed / late / summons / ruled / paid / served`) carries `CAM_POINTS[kind]` (parkway 2, school 3); a
  `dismissed` ticket — the judge's, or one the mayor "lost" (features/power › `ctx.cameras.lose`) — carries none, and one
  that turns up again (`unlose`) carries them again: power stays consistent with no bookkeeping. Court convictions
  (`law:verdict`, not dismissed) add ONE record with the `POINTS` of its driving charges (a substring table, ≤
  `TUNE.courtMax`). Every record counts for `TUNE.fade` REAL days from when it happened (`dayOf`, device-local), then fades.
- **Suspended**: `TUNE.limit` points at once (checked once a second) → `S.susp` + one `need` 💬 line from "the DMV" (and a
  heads-up text at `TUNE.warnAt`). It ends at the DMV or by itself after `TUNE.wait` real days; either way every unfaded
  record is SPENT (`S.spent[key]`, crossed out on the card), so the same points can't suspend her again. The points class
  (window 1, once a `TUNE.classDays`) spends up to `TUNE.classPts` of the oldest.
- **The stop** (`index.js`): driving herself on the highway while suspended (not ⚡ AUTO — `G.selfDriving` / dealers'
  schlep / `car.selfDrive`; not riding with a friend; not on foot / the coach / the Q; not in town; not mid-chase; not while
  a road test is booked = the permit) → the first look after `TUNE.stop.first` s, then every `TUNE.stop.every` s a coin flip
  → `ctx.law.stop({ charges: [DRIVING WITH A SUSPENDED LICENCE] })` → booked, with its own court lines (`CHARGE`,
  `law.addCharge`); a conviction adds 4 points + one more day. The stop itself never impounds. Lulu says one line when she
  drives suspended (once a real day, through banter). features/buzz: its 2nd-DUI suspension calls `ctx.dmv.suspend("dui")`
  and its own licence stops stand down (`licBlocked` → "dmv") while this is live.
- **The building** (`model.js`, `place.js`): `dmv_office`, code-built like City Hall's (named materials → merged by the town
  engine, ~0 draw calls): a beige one-storey office, a blue sign band (the town atlas sign), glass doors under a canopy, the
  stanchion rope out front, the ROAD TEST lot (bays, cones, the examiner's booth). Midwood, Avenue K block 1,2 south face
  (`towns/midwood.js` › `uses.dmv`), a house either side; it stands whatever the switch says. The spot `dmv` is the door; its
  ✋ (foot's `addSpot`, warmed from 24 m → a soft cut) only while `live()`.
- **The room** (`office.js`, the interiors engine + `cityhall/rooms.js`): the waiting room (take-a-number, NOW SERVING drawn
  on a canvas — one number every `TUNE.line.tick` s, `sitTick` while she sits on the ✋ chair — three regulars, one asleep),
  the counter (WINDOW 1 Mrs. Fruma Glick; WINDOW 2 closed, a plant through the slot; the photo stool), the test room (desks,
  the eye chart, the poster). Window 1 without a called number = ONE plain line (the real block); with it the clerk ASKS
  (golden rule 13): get my licence back (the fee — what she has if less, never below 0) → the written test (`TUNE.quiz`: 2
  of 3, retry free) → book the road test; how many points; the points class; a new photo (once a real day; the card's face).
- **The road test** = the parking challenge: booked for today (`S.susp.road`) → `ctx.dmv.roadTest()` → features/parking's
  `unlocked()` is true and its prompt says "Road test"; a run that IS the test (never unlocked: `testRun()`) pays no coins
  and dmv ends it after its one bay; `parking:result { ok }` while booked → `reinstate("test")`.
- **The 📱**: `ctx.phone.addPin({ id: "dmv" })` — the row (points + when the next fades / SUSPENDED / road test booked) →
  `card.js`: a drawn licence (her face in SVG, the DMV's three famous takes), points as pips against the limit, the stamp,
  each record with its fade. A 📱 Map pin "The DMV" while suspended.
- Multiplayer (golden rule 11): her licence is her own result (not shown to others); the room is shared by town; nothing sent.
- Tests: `scripts/tests3d/dmv.js` (points incl. power's lose / unlose + a faded one, the suspension + the card, the stop's
  gates + the stop, the door on Avenue K, the line, window 1's block + menu, the short fee, the test, booking, the road-test
  pass, the wait-out, Israel = off).

## Apps on the phone (`features/apps/`, roadmap 63, `ci/appstore-ugc`)

STAGES 1–2 of the plan `3d/docs/next/ci-appstore-ugc.md`: the folder and the Workshop (the Grove + Review, "Describe it" and
paid things in apps come next and plug into this). `data.js` › `SWITCH` (**ON** since 2026-12-08; `?apps=0` / `?apps=1`; a test page only with `&enable=…apps…`).
`SWITCH.native` is the iPhone-only brake (the owner chose the iPhone app from the start: plan §13). Never Dina's mode.
The makers' reference is `3d/docs/apps-sdk.md` — GENERATED by `node scripts/apps-sdk-doc.js` (test `appslang` compares).

**An app is DATA.** A short text in Pip, walked by the game. Nothing in `features/apps/` reaches `eval`, `new Function`,
`import()`, a frame or a worker, and an app has no way to name the page, the network, the save or `ctx`.

- **`lang.js` — Pip** (pure: node tests import it; the relay will too). `compile(src, sdk)` → `{ ok, ast, error, perms,
  uses, tier }` never throws; `print(ast)` is canonical (`parse(print(x))` is the same tree — the Steps editor of stage 2
  edits the tree and prints it); `check` resolves every name statically, so WHAT AN APP CAN SEE is worked out from its
  text, before it runs. `Runtime(ast, host)`: `open()`, `render()` → plain data `{ title, items, error, dead, screen,
  depth }`, `fire(id)`, `setBind(id, value)`, `tick_(dt)`, `back()`, `close()` — none of them throws.
  - **The box** (`LIMITS`): every node walked is a step; a press / a timer / one drawing of a screen gets
    `steps` of them (and any one second `perSecond`), so an endless loop costs a few milliseconds and ends in a plain
    sentence; `overruns` cut-offs in a minute close the app. Text, lists, records, the heap an app holds between presses,
    things on a screen, screens deep, call depth, timers and the app's own store all have hard sizes.
    **Whatever does work must be charged or capped** (an outside review, 2026-12-07, froze a tab four ways with work
    the budget never saw): every turn of a loop is a step even when the loop is empty; `show()` (a value → text) has a
    hard length budget, because a value can be small to hold and enormous to write out (`[b, b, b…]` where
    `b = [a, a, a…]`); `list.sort` works out each key once, `list.join` stops at the size limit as it goes; what an app
    hands the game is copied with a cell budget (`toPip(v, L, 0, left)`) and paid for; `store.set` weighs a value
    (`weight()`) before writing it out; a waiting `after` counts in `weigh()`. A new library function or SDK row must
    follow the same rule — `appslang` holds one check for each.
  - **Values are immutable**: a "change" (`r.a.b = 1`, `list.add(xs, v)` as a statement) rebuilds the path from the
    variable down, so there are no cycles and nothing an app holds can alias the host. Records have no prototype;
    `__proto__`, `constructor` and `prototype` are refused as names everywhere. What the host hands in goes through
    `toPip` (numbers, text, yes / no, lists, plain records — anything else is nothing).
  - **A screen is a function of the variables** (immediate mode): it is run again after every press and timer. Looking
    inside `nothing` is `nothing` (a refused read shows blanks instead of tripping the app).
- **`sdktable.js` + `sdk.js` — THE SDK TABLE**: the only doors out. The table is pure metadata (name, arguments, the
  group she is asked about, what it gives, one line, an example); `sdk.js` is the code behind each row: it READS a
  feature's public `ctx.<feature>` API inside `safe()` and hands back a plain copy (a feature that is off / absent → an
  empty list or nothing). Within `SDK_VERSION` rows are only ADDED and never change shape. Three rows DO something
  (`map.ping`, `map.clear`, `radio.play`): the Runtime runs an `act` row only inside her own press, one a press — never
  from `on open`, a timer or a drawing. **There is no row, and there must never be one, that moves coins, items or the
  save** (golden rule 5: test `apps` mashes every app with everything allowed and compares her coins; `appslang` holds
  the table's rules). A feature adds a read with `ctx.apps.sdk.add(row)` (it cannot replace a row).
- **`ui.js` — the screen kit**: draws `render()`'s items with the phone's own classes (14 parts: `lang.js` › `UI`).
  `draw()` builds a screen; `patch()` changes the SAME screen in place when its shape (`sig`) is unchanged — a
  stopwatch redraws ten times a second and the button under her finger must stay the same element (and keep the
  controller's ring). A text box hands its text over before the button she taps next runs (`flush`), stops the game's
  keys from hearing her typing, and the redraw waits `TUNE.inputWait` so her tap lands. The app's bar (its icon, name,
  the i button) is LAST in the page and first on screen (CSS `order`), so a pad's ring starts on the app's own first
  control. Icons are drawn ones (`core/icons.js`; an unknown name → a sparkle), colours only plain `#hex`.
- **`index.js` — the folder**: ONE `ctx.phone.addApp` ("Apps", `visible: live`), three pages (her apps — and a "More from
  Kumquat" list only when this phone knows apps she doesn't keep · an app's page: add / open / what it can see / forget / take off · the running app). The first time an app
  that reads something of hers is opened she is asked on that page ("Allow and open" / "Open without") — no pop-up
  (the calm budget); grants are per app, per group (`S.grants`), changed any time with the i button. One app is open at
  a time: putting the phone away lets it SLEEP (timers stop, `time.now()` keeps counting — the Stopwatch times a lap);
  another phone app or ‹ Back to the folder closes it (`on close`). `render` / `back` are the phone's own contract.
- **Where things are kept**: the save (`store("apps")`) holds only which apps she keeps and what each may see. What an
  app remembers (`store.get / set`) is in localStorage `lulu3dApps` (≤ `LIMITS.store` an app, ≤ `TUNE.dataApps` apps):
  an app can never bloat or break the game save. (Stage 3 moves it to her account.)
- **Which phone**: `tier()` reads `ctx.phonestore.model().tier` when the phone store is live; `SLOTS` = places by tier
  (the Mini 0 → no icon). While the phone store's own switch is off, nobody has a Kumquat 7, so `live()` is false even
  with this switch on — except on a page opened with `?apps=1` (shown as the top phone) or a test's `&appstier=N`.
- **`starter.js`**: `STARTER` = the THREE apps on the phone (Pump Finder, Tickets & Points, Notes — the owner,
  2026-12-08: "1-3 could be ok … i dont want to clutter the phone with unuseful features"; don't add a fourth without
  his word) · `EXAMPLES` = seven more that are NOT on the phone (the tests' and the reference's worked examples; the
  Workshop will offer them to start from; a test page lists them with `ctx.apps.debug.examples()`). All are Pip text —
  the same thing a player's app will be; `appslang` compiles, round-trips and mashes every one, allowed and refused.

- **`workshop.js` — THE WORKSHOP (stage 2)**: her own apps ("drafts"). A draft is Pip text in localStorage
  `lulu3dAppDrafts` (`{ n, list: [{ id: "my.N", src, at }] }`, read back defensively: a damaged list never breaks the
  folder; a text may be up to twice an app's size so a half-typed one is not lost). A draft that compiles is put in the
  folder's `REG` as an app `by: "you", draft: true`: it runs through the SAME `startApp` / `Runtime` / screen kit as
  every app, takes none of `SLOTS` (`DRAFTS` = her own count by tier), and is not asked the "may it see…" question
  (she wrote what it reads; no app has any way to send what it reads anywhere; the i page keeps the switches). The
  folder hands the Workshop its pieces once (`init(H)`); `NAV.page` gains `"new"` and `"make"` (`NAV.tab`: try · steps ·
  pip · book; `NAV.card` / `NAV.add` / `NAV.pick` inside Steps). Try draws the running app into `#pwStage` under the
  tabs (`startApp(id, true)`: the page stays the Workshop's, and a stopped app stays stopped so its card shows);
  `running()` / `stage()` in `index.js` are the two places that know an app can be on screen in either page. The tabs are
  LAST in the page and first on screen (the pad's ring starts in the content) and stay put while a long page scrolls.
  A changed draft stops its running copy; Try starts the new text. Delete and "Take it out" always take two presses.
- **`steps.js` — the card editor's MODEL (pure: node tests import it)**. Steps keeps NO second copy of an app. The
  canonical text (`print`) has one step per line, so a card IS a line: `outline(src)` → cards `{ ln, depth, kind, chip,
  tone, text, opens, bad }` (the tree gives each line its words; `else` / `elseif` are cards of their `if`); `form(m, ln)`
  → a card's blanks (`expr` blanks are `{ mode: "words" | "pip", text }` — Words writes the quotes for her); `save` /
  `add` / `copy` / `move` / `remove` change LINES, parse the result again (the parser stays the one judge) and print it
  back, finding the card again by its place in reading order. A change that does not PARSE is refused with the parser's
  own sentence and nothing changes; one that parses but is not right yet (a screen she has not made) is KEPT and the
  card flagged. `PALETTE` = the steps she can add, each a few lines of Pip that already work (`$v` brings a new
  variable with it). The Book reads `sdktable.js` (`LANG_DOCS`, `PART_DOCS`, `SDK_ROWS`, `CORE_DOCS`) — the same tables
  `scripts/apps-sdk-doc.js` writes the reference from, so neither can fall behind the code.

Tests: `appslang` (node: the language, the box, the doors, 6,000 broken programs, the table's rules, the generated doc) ·
`appsbuild` (the Workshop in the game: the way in, Try, cards and their blanks, add / move / copy / take out, mistakes kept
and named, Pip, the Book, a copy of an app, her own count, a reload and a damaged list, a pad, both ways up, the coins) ·
`apps` (the game: which phone, the folder, typing / remembering / screens, the question and a real "no", her places,
a ticking screen, a pad, a bad app, the SDK live, THE COIN PROOF, phone-shaped screens both ways up).

## Purpose (`features/purpose/`, `ci/purpose`)
The glue that makes places need each other (the owner 2026-12-07; plan + audit + decisions: `3d/docs/next/ci-purpose.md`).
Owns no place: everything is added to other features' rooms / cards / rows from outside, labelled, behind `data.js › SWITCH`
(one key per stage; `?purpose=1|0`; a test page only with `&enable=…purpose`). Never Dina's mode; never pays a coin.
**Stage 1 (`s1`).** `look.js`: a piece → `{ p, kill, style }` (`DRESS`, else 1 / own 0; style from the piece's shop —
`STYLE_OF_SHOP`); an outfit → `{ pts, kill, lux, level, style, counts }` (`LEVELS`: simcha ≥ 5 pts, luxury ≥ 9 pts + ≥ 2
Maison de Gelt; a `kill` piece = never dressed up). The disguise: `interior:enter` remembers whether she was wanted and
whether foot's chase was within `DISGUISE.close` m; the first `clothes:changed` (closet / fitting) to a DIFFERENT outfit in
that visit, while wanted and nobody close → `ctx.law.changeLook("outfit")` (law/data.js `LOOK_MSG.outfit`) or, a fugitive,
`clearHeat`. homes/crowd.js `HOOKS.sayHi(p, town)` → a line or null (`HI`: 35 %, ≥ 40 s apart). Connect row `purposeSal`
(`greet:sal`, an `open` offer, 5 %). `kitchen.js`: `store("purposeKitchen")` (servings at home, one pantry for all her
homes), `trunkOf` / `seatsOf(skinKey)` (rows over key + marque + kit + name, like playershops' CARRY); `ctx.purpose.carry /
carLine` read by shops/dealer.js, dealers/lux.js, dealers/config.js. `groceries.js`: a ✋ by market's `ENDCAP` (goodfor's
`placeNear`), paid with `garage/buy.js › buyExtra` (Charm / bank work), the cap per room visit = 1 in her hands or the trunk
of her car (or Ima's minivan) parked ≤ `GROCERIES.near` m from where she walked in. The stove = a ✋ in realestate's owner
room (the stove of a 3-room house / the counter + a pot otherwise); 🍲 Home cooked is a perks boost (`BOOSTS.homecooked`):
its two effects are wired here — `damage` at −21 (after Rested) + foot's `footHit`, one forgiven a meal (`S.on.homecooked.k`),
and a `hud` heal every `COOK.every` s ≤ `COOK.heals`. Sharing: the host's `purpose:serve` → `party.setX("pc", "home|t")` for
20 s; a friend in `realestate` visit mode of that home takes it once (`served`). Test `purpose1`.

### Stage 2 (`SWITCH.s2`) — the week + her errands on the Map
- **day's `LIST_HOOKS.errand`** (`features/day/index.js`, additive): `(yyyymmdd, ids) → id | null` names the day's errand
  before the hash; an id not in today's pool is ignored. Purpose's hook reads the weekday from the list's own date (so
  friends on one date share it): 4 → `glattmahal`, 5 → `purposeFriday`, 0 → `town`; null abroad / switch off.
- **`purposeFriday`** is an ordinary day errand (`kind: "event"`, `ev: "purpose:friday"`) whose `place` / `text` are
  GETTERS on what's left (`store("purposeWeek")`): the beam over the bakery until it's done, then the florist's words.
  Its `can()` is false on every other day, so the pool (and everyone's hash) only changes on a Friday with s2 on.
  NB: never read `ctx.day.today` inside a `can()` — it re-checks every `can()` (a loop); `week.js › dayNum()`.
- **`needs.js`**: `openNeeds()` = today's undone `kind: "event"` items whose `place` is a spot in the town she's in →
  a glyph on `TOWN_LAYERS` (only for the town she's in) + one `MAP_NOTES` row (no buttons: no focus fix needed). Gated
  on `ctx.phonestore.can("needs")`; `glowNear` is registered once, on boot or the first `town:enter` it exists.
- **`simcha.js`**: family/avigail.js `HALL_HOOKS.push({ at(now) → { marquee, label } | null, enter() })` — asked by the hall's
  ✋ label, its `hall()` and the marquee; purpose answers only when `now === "vort"` on this week's day (`thisWeek()`: the
  calendar week, Sunday-start, from `storefronts/hours.js › worldNow()`; the day = a hash of the week, 1–4; the kind by week
  parity). `enter()`: `dressed("simcha")` or Mr. Gold's line (`purpose:door {ok:false}` emitted BEFORE the dialog) + a
  ping of `<town>:clothes`; else the room (`defineInterior`, homes' kit, `realestate/rooms.js › rooms(rt, 2)`), its exit
  back to foot like city hall's. `purposeSimcha` is in heist/bank.js `TOWN_INTERIORS`. Save `store("purposeSimcha")`
  { week, gift, been, gave, fed }. Tests force the hall's afternoon with `family.debug.avigail.force.hall` (its clock is the
  sky's, the pinned date only moves the weekday).

### Stage 3 (`SWITCH.s3`) — Israel gives what home can't
- **3a the suitcase.** `caserules.js` is PURE (Node / a page import): one record `{ where, cap, items, home, trip }`,
  `where` ∈ home · hand · hold · carousel · room · lost · unpack, the legal `move`s, `add` (≤ cap: economy 4 / business 8),
  `unpack` (once: items → `home` counts), `take`. `suitcase.js` moves it on abroad's EVENTS (`abroad:ticket` → out of the
  closet; `abroad:landed` out → carousel, back → hand; `abroad:deported` → lost; `abroad:home` → unpack; leaving Ben Gurion
  for the city → room) and `settle()` repairs it against `ctx.region` + the ticket on every room entry. The record moves
  BEFORE a scene plays, and the unpack moves everything at the scene's end in one step: a reload never duplicates a thing.
- **In rooms** (no edits in `features/airport`): on `interior:enter` the room's definition is wrapped once — `luluPost`
  (her suitcase follows her: behind + beside, leaning with her speed, wheels turning, her arm back; the scenes' tweens),
  `shareBits` / `mate` (👯 pose bit `CASE.bit` 0x2000 = "wheeling a suitcase": another player gets one at her side — 0
  messages). Terminal 4½ + Ben Gurion get a BAG DROP (`casemodel.js › bagDrop`: scale, belt, flaps, a screen that draws
  the slots) played by abroad's new `TRIP_HOOKS.checkin` (abroad/data.js: awaited after the desk's own words, both
  airports); Ben Gurion gets the CAROUSEL (one instanced mesh of bags + hers; ✋ `pcaseGrab` once she's stamped). Abroad it
  lies open beside the bed whose ✋ id is in `CASE.beds`; at home (`CASE.homes`; Ima's house has fixed spots in
  `CASE.luluHome`, a home she owns: the back wall by her bed) it stands by her SHELF (`pshelf`; `SHELF_HOOKS` = stage 3c's
  uses) until ✋ `pcaseUnpack`. The camera: the room's own use shot (`rt.useShot`).
- **3b the goods.** `IL_GOODS` rows become shop-kit goods (no boost; `def.cant()` → "" | "Suitcase full" | "No suitcase":
  shops/kit.js refuses the buy before any coin moves and shows the tag) at one more vendor in jerusalem's `SHUK`
  (`IL_STALL.vendor`, pushed at init when the switch is on: the shuk's spot, person, card and hours are its own) and in
  telaviv's `NIGHT.places.tlv_kiosk.day`. `shops:good` for one of them → `suitcase.add`. Each good is a `pack` (a slab /
  a jar with its label painted on a canvas): `ITEM3D[id]` draws it in the tray, on her shelf and on the stand beside
  Tzvika (built while she's in Jerusalem, hidden while the shuk is shut); `ICON2D[id]` is its drawn icon in 📱.
- **3c gifts (`SWITCH.s3c`).** `gifts.js › offer(rt, hotId, who, …)` wraps a room person's ✋ on `interior:enter` (Ima's
  `ima` in decor's `luluHome`, Bubbe's `purpose:bubbe` in `purposeSimcha`): with something on the shelf the ✋ ASKS first
  (their own talk is the second answer). `suitcase.take(id)` runs BEFORE the scene (`handOver`: the pack rides in her
  hands — `d.carry` in suitcase.js's `post` — she walks up, it passes over, `Object3D.attach` leaves it in their hands).
  `store("purposeGifts") { ima: until ms, bubbe: week, n }`; `day:home` while `ima` runs → perks `fed` for `GIFTS.ima.fedMins`.
  Ima's list: errand `purposeIsrael` (`kind: "event"`, `ev: "purpose:gift"`), `can()` only with a full shelf at home.
- **3c the package / 3d work there.** The package: react rows in `asks.js` (thread `package`; asked while `P.flying` — her
  suitcase out, at home, room in it), `suitcase.stow / unstow` (a slot, not sold, never unpacked onto the shelf), Bracha's
  `semBracha` ✋ wrapped in `errands.js`; home with it inside → `missed`. The lost tour (`tourjob.js`): four `spawnPerson`
  figures at `TOURJOB.start` (town-local) while `can()` (Jerusalem, Moti's tour done, not Shabbos there, tours left today);
  two `ctx.foot.addSpot`s (the group; the stop she must tell them about); following = each keeps `(k + 1) × 1.15` m back
  along her trail; pay through earn's `dayLedger("purposeTour")` + `payJob`. `abroad:courier` → `TOURJOB.courier`. The
  group is local to her (not yet a `showMine` puppet).
- **3e the sem year.** `semyear.js › count()` reads sem/state.js's own save (`classes` keys + `chessed` + `onTime`), capped
  at `SEMYEAR.need`; the easel is built on `interior:enter` of `semMain` (redrawn on `sem:class`); the graduation wraps the
  `semOffice` ✋ (rule 13: it asks) and plays in that room (Ima = a person added for the visit); `store("purposeSem")
  { grad }`; `ctx.purpose.reference()` = graduated + the switch.
- **The Imported shelf** (`purpose/imported.js`; store `purposeImported { bag, shelf: [{ id, paid }], paid: { id: [prices] },
  shop, last, sold }`). `shops:good` records what she paid per pack; suitcase's `SHELF_HOOKS` (the home shelf's ✋) bags the
  spares (lowest recorded price each, used once; unknown = 0); on `interior:enter` of `playershop` in owner mode the stand
  is built at `IMPORTED.at` (shop-floor coordinates) with its own ✋. `sell(i)` is the ONLY way coins come out: pay = the
  pack's `paid` + `ctx.playershops.orders.bookProfit(markup)` (orders.js: `profitRoom()` = `ORDERS.dayProfit − st().profit`;
  `bookProfit(n)` adds what fits and returns it) — 0 fits → no sale, the pack waits. A live sale is booked when the
  neighbour's coin lands on the counter (she left mid-way = nothing happened). Away sales: `floor((now − last) / awayMin)`
  packs on entering, each through `sell` (today's room only). Purpose never writes playershops' state. Friends: the shop
  def's `shareBits` / `mate` are wrapped at init → bit `IMPORTED.bit` (0x1000) = "stocked" → their copy shows
  `IMPORTED.demo` on the stand while she is in the room. The scenes use suitcase's `stageShot` (lens outside the cut-away
  front wall, from the left of the door).
- **Heshy's alibi (law hook).** `law/court.js` exports `EVENT_HOOKS` — fn(court, { solo }) → ONE event row for her hearing
  (asked before the charge's own event and the random ones; `solo` = no co-defendants, no party); a row's `drop: 1` removes
  the lightest charge (`chargeWeight`) when ≥ 2 are on the sheet, BEFORE the verdict (the fine stays `bountyFor` on what's
  left); a line's `text` may be a function of the dropped charge; `played(dropped)` runs after. `"heshy"` is a witness on
  the stand (`heshyPerson`). Purpose's hook answers only while `G.heshy` (set by the hospital hand-over) and ≥ 7 real days
  since `G.heshyUsed`.
- 👯 Multiplayer: her suitcase in the halls = the pose bit (0 messages); the bag drop, the carousel and the stand are
  scenery (the same for everyone); what's IN her suitcase is her own result. Party parity: as abroad's (a party in the
  open world can fly; Story / Dina's mode: none).
- **Sol's tips**: perks/bar.js `addTip(fn)` (fn → `{ kind, name, line, act() } | null`); purpose's `solTip()` is null once
  she's been to this week's simcha or it's past.

### Stage 2c (`SWITCH.s2c`) — the block asks her for errands
- **`asks.js`** is pure (no ctx: the test imports it with react/rules.js in the page): `makeRows(P)` → react rows, chain
  `errands`, threads shop / babka / simcha (`ASK_CHAINS`, every end proven reachable with `R.explore` over P's states),
  `ERRANDS` (icon, words, the town spot it pins, the row + key that says yes), `ASK_LINES` (react's passer-by lines). `P` =
  `{ state(id) → "open" | "done" | "missed", ahead() }`. A row-level `kill` is copied onto every branch (react's `apply`
  reads a branch's), so once one ending of a thread has come the other can't follow it.
- **`errands.js`**: on `boot`, `ctx.react.add` each row with `when` wrapped in the switch (`live(2) && live("2c")`), plus
  `addLine` + `CHAINS.errands`. `react:choice {id, key}` with the yes key → `store("purposeAsks")[id] = { at, week, done }`;
  only events AFTER it count (`market:shopping`, `shops:good` bakery babka, `purpose:simcha` in that week). simcha
  "missed" = its week gone or its day past. `openAsks()` → needs.js' pins (dropped once react's thread has ended).
  simcha.js `GUESTS` (fn(rt, { DF, SM, tag })) puts Ezzy in the room; `simchaAhead()` gates his ask.

- **The Bureau's van** (phonestore stage 3, roadmap 59 (c)): `look.js › bureauOut()` = `ctx.phonestore.bureau().step >= 2`; with
  it a change of clothes unseen emits `purpose:disguise { how: "bureau" }` even with no warrant (the law is not touched); the
  van compares `lookKey()` + `carKey()` itself.

## Kugel Acres (`features/farm/`, `ci/farm`)

🐐 A farm off the highway with animals (the owner, 2026-12-11) — `ctx.farm`, behind `data.js › SWITCH` (`?farm=1` / `?farm=0`;
tests `&enable=farm`). Report + hand-offs: `3d/docs/next/ci-farm.md`.

- **The place** (`data.js` layout, `build.js` + `geo.js`): the `places/roadside.js` pattern — `addPlace` at lap metre
  `LAP_M` = 4,650 (right side, a kilometre past Midwood's on-ramp; NOT lap metres 11.3–16 km: the Story's coast is there on
  the first lap), `world.reserve`, `paved` (the gravel lot = 2: she drives on it; the whole farm = 1: grounds she walks) and
  `foot.bounds.free` (the highway's fence line stands at 52 m; the farm goes to 92 m behind fences of its own). ONE model,
  built once and cloned per lap copy: `FarmStatic` (one vertex-coloured flat-shaded mesh), `FarmInside` (unlit: the barn's
  inside is in the roof's shade by day and lantern-lit at night — its material's colour is the light), `FarmRoof`,
  `FarmSigns` (one 1024² canvas atlas, hand-lettered), `FarmWater`, `FarmGlow` (panes + lanterns: emissive × `atmos.night`),
  `FarmShafts` (additive light through the barn windows, by day), `FarmFan` (turns) — 8 draws, ~30 k triangles; the same
  build returns the colliders (`rail` = fences she can hop, `bench` = bales / the spool she can stand on, `building`).
- **The herd** (`herd-data.js`, `herd.js`): 31 named animals. `planAt(a, T)` is pure: the shared clock (`herdClock()`:
  the world clock while `ctx.mp.worldSky.on()`, the party clock in a 🎉 party, `ctx.time` offline) and a fixed seed give
  every animal a stop (a seeded spot in its own yard, a new corner every 5 stops; goats now and then on top of a rock /
  spool / bales; ducks on the water; the goose on the bank; the cat on a perch; chicks a beat behind their mother), the
  walk to it and what it does there. On top, per screen: it walks to where the plan says on its own legs (never a jump);
  players this screen knows of (`ctx.mp.drawnPeers` + her) scatter the hens when they run, draw the yard to the fence
  when they hold feed, get nibbled when they stand by a goat. Night (`atmos.night`, each animal a little earlier / later)
  or rain (hens + the cat): the walk yard gate → lane → barn doors → its stall (`WAY`, `STALLS`), asleep; arriving
  mid-night she finds them asleep. Built within 170 m of her, dropped past 230 m; LOW draws 6 fewer.
- **The animals are the kit's** (`features/pets/rig.js`): `species.js › defineFarmSpecies` adds cow, donkey, goat, sheep,
  chicken, rooster, chick, duck, goose as data; `animals.js` maps the farm's poses to the kit's clips and gives it the
  ground speed (`move`) for the gait. No second animal builder.
- **The ✋** (`live.js › SPOTS`, foot's `addSpot`): the nearest animal (PET / FEED / BRUSH), the dispenser (1 coin,
  `wallet.spend`), the brush's hook, the nests in her pen, Yankel. Gestures are useit's `useAt` (other players see the pose).
- **Her pen** (`rules.js`, pure; save `farm`): chicks (40) / one goat kid (150) from Yankel, or a chick through the pet
  store's hook; real days → hen / goat; a hen lays 1 egg a real day (one day's eggs wait, never more); `collect` → her
  basket (12) → `sell` at the stand: 4 coins an egg, **HARD CAP `PEN.dayCap` = 20 coins a real day** (test `farmrules`:
  300 random weeks). Shabbos / Yom Tov (`ctx.seasons.day()`, her own date): Yankel's home, no feed, no collecting, the
  stand is shut, nothing lost. The pen's animals are drawn by the same herd engine (`makeHerd({ defs })`).
- **Yankel** (`lines.js`): `talk()` builds a menu of what's on offer right now (golden rule 13); `opinion(context())` picks
  by the sky's phase, the weather, the season, her pet, her pen; his hello depends on the real days since her last visit.
  The free kitten = `ctx.pets.adopt("cat", { free: true })`, once, only while `ctx.pets.on()`.
- **Multiplayer** (golden rule 11): the herd = way (a), 0 messages; her gesture = her existing update; ONE event kind
  `farm` (`ctx.mp.event`): `{ a: "p" | "f" | "b", i }` (a pat / a handful / the brush — at most one per `ZOO.shareEvery`
  = 40 s) and `{ a: "n", w }` (her pen's wire, `rules.toWire`: when she steps onto the grounds and when another player
  comes into view, ≤ 1 per 15 s). A visitor's animals are drawn in the pen beside hers, both names on the gate's board,
  and leave when she does. Not kept by the relay (no server change). Measured in `farmmp`: a whole two-player visit ≤ 5
  messages a player.
- **Hooks for the farmer career** (`ci/careers` §6.10 — BUILT 2026-12-13, `features/careers/farmwork.js`): `ctx.farm.plots()` · `.stand` · `.at()` · the live copy (`debug.live.L.spot`) · `live.js › YANKEL_ROWS` (rows in Yankel's menu). The eggs keep their own 20-a-day cap (`.sold()`); the crops are paid through careers' 500-a-day cap.
- Tests: `farmrules` · `farm` (`FARM_SHOTS=1` [+ `FARM_UPRIGHT=1`, `FARM_TIER=low`] → `3d/docs/qa/farm-*.png`) · `farmmp`.

**HER PEN IS THERE WHEN SHE ISN'T (2026-12-13, the owner: "Do the server changes"):** `pens.js` tells the relay what is in her pen (`rules.js › toRow`: kind, picked-name index, the day — no free text; `POST /farm/pen`, on a change and once a real day she visits) and asks who else keeps one (`POST /farm/pens` → ≤ 6, friends first; cached 5 min; `server/farmpens.mjs` is the coordinator's). `live.js › syncNeighbours` draws them in the SIX NEIGHBOURS' PENS along the back lane (`data.js › NEIGH`, yards `nb0…nb5`, built in `build.js › neighbours`; 3 on LOW) on the herd engine, grown by the VIEWER's day, with "<username>'s pen" painted on the board (`nbBoard`); an empty pen has bare planks. A player who is at the farm live is never drawn twice (her animals are in the big pen). Looking + petting only — no coins, no eggs. NO ANSWER (offline, 404, 5xx, the kill switch, no account) = exactly the farm before. Tests: `farmrules` (row rules, the cap K), `farm` › neighbours (no answer ×4, the cap, looking only), `farmmp` › AWAY (two players against the local relay). Pictures `3d/docs/qa/farm-pens-*.png`.

## Kumquat Park (`features/campus/`, roadmap 72 B, `ci/kumquat`)

🍊 The phone maker's campus at its own exit (the owner, 2026-12-20: "…the Apple parody company be somewhere… a huge
place with things") — `ctx.campus`, behind `data.js › SWITCH` (`?campus=0` / `?campus=1`; tests `&enable=campus`).
The plan: `3d/docs/next/ci-kumquat.md`. Kumquat is `features/phonestore`'s parody phone maker: its own name and look,
never a real company's mark, building shape or product.

- **The place** (`data.js` layout, `build.js`): the farm / `places/roadside.js` pattern — `addPlace` at lap metre `LAP_M`
  = 2,745 (right side; the one straight free stretch between the Lookout's lake (ends 2,480) and Midwood's exit boards
  (2,880 / 3,110) — measured from the live `world.reserved` list and the road's heading), `world.reserve` (s ±122,
  d 7.5 … 210), `paved` (the visitor lot = 2: she drives + parks; the whole park = 1: grounds she walks) and
  `foot.bounds.free` (past the highway's fence at 52 m; the park goes 200 m out). ONE model built once and cloned per lap
  copy: `CampusStatic` (vertex-coloured, flat: the ground, the buildings' solid parts, trees, benches, lamps, the sculpture),
  `CampusGlass` (every pane + the lamp heads; a warm emissive × `atmos.night`, a quarter on Shabbos), `CampusSigns` (ONE
  1024² canvas atlas — the monument, every fascia, the plots' frames; the kumquat drawn by `phonestore/art.js ›
  drawKumquat`), `CampusTruck` + `CampusTruckSign` (shown at lunch). ≈ 15.6 k triangles, 3 draws (+2 at lunch). The same
  build returns the colliders (circles round each wall, a big one down each wing's middle; `rail` = the lab's hedge).
- **The layout** (model-local, +z toward the road): the lot (z 30 … 61) · the plaza + Rafi's booth · the visitor centre
  (a glass box, left) · the keynote hall (a dome, right) · the lawn ("the Peel", the kumquat on its plinth in the
  middle) · the Rind (four curved wings, `RING.wings`, gaps at the front, back and sides) · the atrium (a glass drum in
  the back gap) · the cafeteria (the right gap) · the lab wing (the left gap, behind a hedge + a shut badge gate) · the
  monument by the road · `PLOTS` (three pads + blank sign frames for ci/corporate: `ctx.campus.plots()` →
  `{ id, x, z, w, d, door, company, claim(company), world() }`).
- **Life** (`life.js`, way (a), 0 messages): 22 staff + 3 on scooters on five routes (the spine lot → atrium, the ring
  walk, the cafeteria ⇄ the atrium, the plaza), each a pure function of the shared clock (`clockS`: the world clock online,
  a party's clock, else hers) — the same people in the same places on every screen; how many show = `busyAt(worldHour())`
  (the morning in, lunch, the evening out; none at night or on Shabbos / Yom Tov — `storefronts/hours.js › holyNow`).
  homes' instanced `Rig` (two body types; LOW one, ≤ 10 people). Rafi at the booth (`spawnPerson`): turns to her within
  14 m and says one line within 7 m (`sayAt` — a bubble, never a pop-up; ≤ one each 40 s); `campus:guard`. Built within
  260 m of a copy, dropped past 320 m.
- **The insides** (landing 2): `rooms.js` — four rooms on the interiors engine, built from boxes baked per group (the
  phonestore / roadrooms way), each one copy for everyone (`together/rooms.js › SHARED[id] = () => "kumquat"`, set from
  here): `campusStore` (the visitor centre + flagship store: its phones table + Maven Bar stand where the Kings Hwy store's
  do, so `ctx.phonestore.cards.phones(rt)` / `.cases(rt)` — phonestore's OWN cards, two lines it exports — frame them;
  one catalogue, a buy is a phonestore buy; Noa asks), `campusAtrium` (Tova asks; the lift's reader says no — a world
  lock; landing 3 gives the badge + the crooked ways round it), `campusCafe` (`MENU`: coins through `garage/buy.js ›
  buyExtra` → `ctx.perks.give("fed" | "coffee")`; nothing pays), `campusKeynote` (seats, the stage, a 12 × 6 m canvas
  screen redrawn only when the slide changes; the audience on homes' `Rig` in the nearest row + `LodCrowd` (70
  triangles) for the rest). `doors.js`: one foot spot per doorway (`door: true`, `walkIn` a GETTER — null while shut),
  warmed from 24 m; `parkOpen()` = `HOURS.open` on the world's clock (`storefronts/hours.js › openAt`) and not a holy day;
  a shut door says so in one bubble (`campus:shut`). `keynote.js` (PURE): `showAt(T)` — a show every `KEY.every` = 2 h of
  the shared clock (the world clock online, a party's clock, else the device's), `KEY.len` 9 min: the walk-on, a deck of
  13 slides seeded by the show's number (`deckOf(n)`), the bow; `ctx.campus.keynote(T)`; `campus:onemore`. Budgets (the
  room's own pass, test `campusrooms`): store 65 draws / 50 k triangles, atrium 34 / 51 k, the Pith 34 / 60 k, the hall full
  ≈ 46 / 100 k.
- **The lab + the leak** (landing 3; golden rules 14 + 5 › Corruption may pay): `labrules.js` (PURE, every number in
  `LEAK`): one prototype a real week (`weekKey`), `pocket(s, week, roll)` (`caughtRisk` → it goes back), `offer(n)` (Moti
  pays `base × decay^n`, the trace risk `risk0 + riskStep × n`), `sell(s, roll)`, `traceCost(pay)` = `clawback × pay + fine`,
  `ev(n)` (+84 for the first sale, negative after). `lab.js`: the save `store("campus").lab` (sane ONCE, `v: 1` — a copy
  per call lost a sale made while a line was up); the badge gate (✋: a badge → through; none → red, the hedge is `rail`
  — hoppable); Gil's badge in the Pith (`rooms.js › CAFE_HOOKS`; `borrowRisk`); the lab door (✋ ASKS: badge in / wait and
  slip in — `slipRisk` → "Badge?", a TRESPASSING warrant / never mind); `campusLab` (benches, the drop-test rig, the
  plinth + the cloth; `caughtRisk` → "HEY!", THEFT OF A TRADE SECRET); Moti by the monument 18–22 world hour (✋ sell →
  `addCoins(pay)`; traced → `pend` a minute on (real time), then `law/rules.js › levyCoins(cost)` (never below 0) + a
  warrant + `ctx.react`). Hooks: `ctx.corp.books("kumquat").move("leak", −5 × pay, …)` when ctx.corp has books (roadmap 68);
  `ctx.campus.lab` = `{ onPlinth, has, badge, sold, spot }` — `spot()` is the lab door for ci/secrets' trails. Events
  `campus:badge` · `campus:gate` · `campus:lab` · `campus:pocket` · `campus:leak` · `campus:traced`; stat `campusLeaks`.
  Test `campuslab` (the rules incl. 2,000 simulated players × 52 weeks; the way in; the lab; the leak + the trace).
- **The accessories wall** (`accessories.js`, with ci/freedom): `STOCK.kumquat` + three `GOODS` rows + `KIT.hours.kumquat` +
  `LIFT.watch.kumquat` (0.8) in `shops/data.js`; the store's ✋ opens the shops' buy card (`kit.goodsTiles`) with
  `LF.buttons` → `LF.liftInRoom(rt, { place: "kumquat", keeper: "maven" })`. The phones stay phonestore's card. Test `campusshop`.
- **Jobs** (landing 4; `ci/corporate`'s contract, plan `ci-corporate.md` §2): `corp.js` — the `KUMQUAT` company row
  (`ladder`, `books`, `boss`, `deskWho` "Tova (reception)", `at()` = `ctx.campus.at(260)` → careers' `placeOk`: a shift
  counts as "in town" at the park), registered when `ctx.corp` exists (feature-detected); `openDesk(rt)` (Tova's "Working
  here" → `ctx.corp.desk(rt, "kumquat")`), `corpEffect(fx, why)` (the leak: income −5 × pay, rep −4). `work.js` — `WORK`:
  five `addWork` rows (rungs 1–5, from their rung up), each with `run(rt, api)` staged in the room she's in (a person of
  that room asks; three answers shuffled — well / okay / bad — each a books effect); careers' runner does the plan, pay
  (CAREER_DAY), ranks, quitting. Test `campusjobs` (the row, the rows, the desk, a CEO's shift: three pieces of work, the
  books move).
- Tests: `campus` (`CAMPUS_SHOTS=1` [+ `CAMPUS_UPRIGHT=1` / `CAMPUS_DESK=1`, `CAMPUS_TIER=low`] → `3d/docs/qa/campus-*.png`) ·
  `campusrooms` (`CROOMS_SHOTS=1` [+ `CROOMS_UPRIGHT=1`] → `3d/docs/qa/campus-room-*.png`) · `campuslab` (`CLAB_SHOTS=1`) · `campusjobs`.

## The animals get out (`features/animals/`, roadmap 89, `ci/animals`)

`ctx.animals`, behind `data.js › SWITCH` (`?animals=0`; tests `&enable=animals`). What it is: FEATURES › animals; the audit: `3d/docs/next/ci-animals.md`.

- **The guest slot** (pets/index.js `GUEST`, `along()`, `ctx.pets.setGuest({ sp, look, name })`): one animal along at a time. A guest is
  shaped like one of her pets, never saved in `pets`, never fed; everything that asked for "the active pet" asks `along()`. Its species are
  rows in pets/data.js `SPECIES` (`comes: "rope"`), outside `SPECIES_ORDER` (the store's shelf), at the END of `WIRE_ORDER` (the wire's
  letters never move; an older copy draws nothing for a letter it doesn't know). Save: `animals` { g: { n, from, day, look } }.
- **Errands** (pets/world.js `W.errand` = { step(dt, her, c, clamp) → still at it, stop(c) }, `W.mind` decides, `endErrand()` at every door,
  car and drop): outdoors and in rooms the companion does the errand instead of following. `eatErrand`, `climbErrand` (hood / roof heights
  measured once per car shape by a ray), `leaveErrand`. Kit clips: `yank`, `chew`, `leap`, `lord`.
- **Doors** (`doors.js`): `ctx.pets.waitsAt(id)` = `staysOut(id)` while the feature is on. A tick after `interior:enter` (pets/rooms.js
  has put the animal in): the exchange by `KIND`, said only by a person in the camera's view (`seen`). A new room needs nothing: it falls to
  "shop"; give it a row in `KIND` if it's another kind of place. Test `animalsrules` walks every registered room id.
- **The loose ones** (`loose.js`): `outNow(T, town)` is pure in the clock; `layHerd` finds a free kerb (places/out.js `kerbAt`, careers/scene.js
  `kerbClear`), `layCow` one of three lap metres kept clear with `world.reserve`. `herding.js › wish()` (pure) is one animal's will; an animal
  is stepped by the screen of the player nearest to it (`owns`) and rides on her update as `d.az` = [group, i, dx×10, dz×10, …] (≤ 5 + 1 animals,
  0 extra messages, validated in multiplayer/net.js); who is up in the wagon = a room note { lo, m: mask } per change (≤ 7 an escape).
- **A car always stops** (`hazards.js › HZ.list`, rebuilt every frame): town/cars.js `otherWalkers`, openworld/towntraffic.js (`playersHere`,
  `blockedAhead`, `flowBlocked`) and roadevents' `blockers` read it; her own car through `hook("controls")`: speed held to √(2·20·room).
  Measured 25 … 80 m/s straight at the cow with gas + nitro: nearest 3.4 m, 0 damage. Anything new that walks on a road: push it on the list.
- **Jobs** (③): `W.mind` is asked for her OWN pet too (`petMind`), so a job is an errand like the goat's: `runAt(at, { v, reach, clip, onHit, after })`
  runs at something that moves; friends near her see it through `d.pe`. Thieves are reached through two services only: `ctx.underworld.thief`
  { phase, x, z, runT, foil(how), tackle(how) } and `ctx.heist.snatcher` + `ctx.heist.animalStops(name)` / `gooseGuards()`. The mouse is kit species
  `mouse`, on her own screen. Heard things: save `animals.heard` [{ k, d }] ≤ 3; `animals:told { what }`.
- **A goose on guard** (`goose.js`): save `animals.post` { what, id, town, s: [lx, lz], a, b, h, y, day }: a place in a town is kept in its nearest
  storefront's own frame, so it is the same place on every lap and screen. Others see it by ONE room note { gs } renewed every 20 minutes.
  **The relay takes 6 notes a minute from a player and drops the rest without an answer**: a note that matters is sent again until `ok`, and the
  herd's mask waits its turn (`share`: one per 12 s, the last at once).
- **The lawn + the eggs** (`city.js`): `ctx.homes.doorRow` + a `lawn` job on homes' ledger (`jobsAdd`); the row ends the door scene at once, the grazing
  is an errand (friends see the goat; the neighbour who comes out is on her own screen). `hensOut(town)` is pure in the clock + the escape's mask.
- **A loose animal never runs on the spot**: moving less than 45 % of what it wants for 0.35 s → it goes round (`veer`, loose.js › step), the other
  side if that was no better.
- **`ctx.animals.around()`** = every animal on this screen [{ x, z, r, what }]: ask it before anything lands on a sidewalk (features/ruckus).
- **Cost** (six animals + the wagon + Zalmen in view, 4 alternated pairs): LOW +10 draws / +8 k triangles, MEDIUM +15 / +24 k; nothing past 150 m.
- **The city's own** (`locals.js`): `outHere(town, hour, rest)` says who, `spots()` where (from the posters' walls, `kerbAt`, the laundromat's door, the rail station, a
  front door), `STEP[kind]` what one does this frame; bodies are pets' `Companion`s built within 85 m. A new one = a row in `LOCALS`, a spot, a step, a talk. They
  are kit species outside `SPECIES_ORDER` and `WIRE_ORDER`. `LC.racket` { what, t, x, z } = a noise outside: entering a house near it calls `homes.distract` once.
- **The pet show** (`show.js`): the store's `rt.opts.exit` is swapped for one that opens the next room (state `petShowStep` between them). Its animals are its own
  (`beast`), her real one waits outside (`NEVER`). `lens(rt, shot)` holds the engine's fixed camera (`camTo` + `cam.fixed`), `camBack` frees it. A round = a
  `runMode` that resolves to 0…1; `mode.dbg` is what a test plays with (getters on the mode itself are lost: the engine copies it).
- **Everyone sees it**: posters + the loose goat = the world clock, 0 messages; hers = `d.pe`; a meal = one `goat` event; who took the
  loose one = one claim + one room note. The street's answers are lines said on her own screen.

## Pets (`features/pets/`, roadmap 65, `ci/pets`)

The owner, 2026-12-11: "a pet store and system in place. Must be viewable for all players. Must be integrated nicely.
Maybe even combine the farmer system." Three parts on one base: THIS (the pet system + the animal kit), the pet store
(`features/pets/store/`, `ci/petstore`) and Kugel Acres (`features/farm/`, `ci/farm`). `data.js › SWITCH` is **ON for the
web since 2026-12-11** (with the pet store) and **in the iPhone app since 2026-12-13** (the owner: "Put it in the iOS app")
(`?pets=1` / `?pets=0`; a test page only with `&enable=…pets…`); never in Dina's mode (`live()`); **never inside the
iPhone app while `SWITCH.app` is false** (`isOn()` — it is TRUE since 2026-12-13, the owner's word; the store + the farm ask `ctx.pets.on()`). Report + the API
contract for the two sibling features: `3d/docs/next/ci-pets.md`.

- **Hard lines**: care is light — a pet never dies, runs away, is taken or sold; a neglected one sulks and "Ima fed it"
  (a line); nothing slips on Shabbos / Yom Tov (`restDay`). Money only goes IN (adoption, food, toys, clothes through
  `garage/buy.js › buyExtra`); the only coins out are `ctx.earn.first` firsts. Names are PICKED (index into
  `data.js › NAMES`) because other players see them. Nothing holy is a gag: where a pet can't come in, it waits.
- **Files**: `data.js` every number / name / price / line · `rules.js` pure (the save, mood by the day, food, tricks over
  real days, the wire form; test `petsrules`) · `index.js` `ctx.pets` · `rig.js` + `clips.js` + `shapes.js` THE ANIMAL
  KIT · `companion.js` the body + the follow brain · `world.js` on foot / the car / ✋ / fetch / the world's lines ·
  `rooms.js` rooms + home · `props.js` bed, bowl, ball, fish bowl, cage, tank, perch · `net.js` other players ·
  `phone.js` the 🐾 row. (`world` / `rooms` / `net` / `phone` load lazily after `index.js`: they register their ✋
  spots / pin directly when `ctx.foot` / `ctx.phone` already exist.)
- **The animal kit** (`rig.js`): a species is DATA (`defineAnimal(id, def)`: a plan — quad / bird / fish — proportions in
  metres, colours, ears / tail / beak, looks, `extra` blobs on any bone). An animal is ONE `SkinnedMesh` = one draw call
  (+ a ground blob), vertex colours, built from ellipsoids / capsules with soft two-bone joints; what it wears is part of
  the same mesh. Clips are pose FUNCTIONS (`clips.js`), cross-faded; layers on top: wag, ears in the wind, blink, mood,
  look-at. Budget by `ctx.gfx.tier`: a dog ~1,400 / 2,600 / 4,300 triangles (LOW / MEDIUM / HIGH; ceilings in `petskit`). `makeHerd` = one
  instanced draw per pose, no skeletons (the farm). Test `petskit` (every species × clip, no NaN, the ceilings).
- **In the world** (`world.js`, one `hook("tick")`): driving → the pet is parented to `ctx.car.tilt` at the passenger
  seat (the back when `car.attached.passenger` is taken), clip `ride`, `flap` from speed; hidden in a borrowed ride (its
  model has no seat). On foot → `Companion.follow(her)`: heel (a dog: a step ahead on one side — never behind her legs, the camera walks behind her — looks back, sits a step
  ahead facing her when she stops), aloof (a cat: lets her go, then catches up), hop (a rabbit), shoulder (a parrot, parented to her
  figure). Farther than `far` m → it is simply beside her again (never left behind). ✋ (`ctx.foot.addSpot`) → a
  `choose` of pet / throw the ball / a trick / feed. Lines people say (`notices`): a kid asks, a neighbour makes room,
  street dogs (`crowd.js › dogPos`) are greeted, the parrot repeats — each rare, all through `ctx.foot.say` (the calm gate).
  Measured on foot with a dog: +2 draws (the mesh + its blob).
- **Rooms** (`rooms.js`, `interior:enter` / `interior:exit`): ids in `data.js › COMES` → the pet is added to the room's
  set and follows (`rt.collide` keeps it out of furniture); every other room → it sits where she went in (letter `d`)
  and greets her when she comes out; a room she didn't WALK into (`rt.opts.from !== "foot"`) → no pet. Her home
  (`HOMES`; `HOME_SPOTS` for the family house: in HER room) gets the bed, the bowl (a ✋ hot spot: feed whoever is
  hungry), a console with the fish bowl / the cage (the wheel spins) / the tank, the perch; Ima says one line a day.
- **Every player sees it** (`net.js`; golden rule 11, way (b) — a field on her update): `d.pe = [wire, letter, dx×10,
  dz×10, heading×100]` — **26–34 bytes on the update she already sends, 0 extra messages** (`multiplayer/net.js`
  validates it, `index.js` asks `ctx.pets.wireNow()`; the relay is untouched — it forwards `d` verbatim). Receivers draw a
  kit animal (LOW build, ≤ 4, the nearest) beside each ghost (`ctx.mp.eachGhost`), in her car / on her shoulder (parented
  to the ghost), beside a room peer (`ctx.mp.roomPeers`), beside a 🎉 friend (`d.x.pe` via `ctx.party.setX`), and keep a
  WAITING pet where it sat while its owner is inside. A trick / a pat / a throw = ONE `ctx.mp.event("pet", { a })`
  (≥ 2 s apart: ≤ a few an hour in play). Another player's ✋ on it = a heart on her screen + one `petpat` event
  (≥ 8 s apart); the owner's pet wiggles only if that player really stands within 5 m. Nothing paid, nothing taken.
  Two dogs within 2.6 m look at each other (each screen does its own half; no message). Test `petsmp` (two pages).
- **📱**: one pin (`ctx.phone.addPin`, order 54): each pet with a drawn portrait (`portrait()`: the kit's animal
  rendered once into a 128 px image), a mood bar, bring along / feed / what it wears.
- **Tests**: `petsrules` (Node) · `petskit` (the studio) · `pets` (played: service, car, foot, fetch, tricks over days,
  species, Dina, the app brake, waits, home, phone) · `petsmp` (two players) · `petspics` (the picture set in Midwood,
  each with an in-frame check). Pictures: `3d/docs/qa/pets-*.png`.

## Careers (`features/careers/`, roadmap 64, `ci/careers`)
Become anyone (the owner 2026-12-07; plan + the 19 approved decisions: `3d/docs/next/ci-careers.md`). ONE engine; a role is
a data row in `roles/<id>.js` (collected in `roles/index.js`, each with its `stage`): `home` { spot (a `ctx.town.spot`
name), room (an interiors id), hot (the desk ✋ careers wraps), who } · `need` · `examFee / examPass / examRounds /
examLines` · `ranks` (5 names + titles) · `shift` { mins, calls } · `pay` (5 bands) · `uniform` (clothes pieces) ·
`calls` [{ id, emoji, name, min rank, at, who, ask, opts: [{ t, q, say, fact, envelope }], stances?, then? }] · `L`.
`data.js` (SWITCH per stage, CAREER_DAY 500 = where overtime starts, PER_ROLE_DAY 2 full-pay shifts a role, PAYROLL { tail 100,
role ½, twice }, SP, RANKS, STRIKES, …) and `rules.js` are PURE (Node: `careersrules`): `planShift(role, rank, seed)` (a
reload never re-rolls), `quality`, `payFor`, `capPay(want, workToday)` (the overtime curve: full to 500, then each coin of
work × e^(−over/100) — a day's coins = round(F(work)) ≤ 600; ci/limits), `roleMult(n)` (a role's 3rd shift ½, 4th ¼), `nextRank`,
strikes / suspend / join / quit / `canJoin` / `canShift`, `office`, and the five fairness rules as `canAct(actor,
target, action)` (stage 5 uses it). `engine.js`: `f.careers` (cleaned once per object: broken = no roles), the day's
ledger in earn's save (`f.earn.career` { d, n, coins, by }), `startShift` (uniform on: `ctx.clothes.give/wear`, her
outfit kept in the shift), `target()` (homes' doors sorted by id, seeded per call + leg; the home spot to clock out),
`runCall` (core/dialog `choose`; the envelope → `payCareer` inside the cap or I.A. → `strike` + `ctx.law.addWarrant`),
`endShift` (pay through earn's `payJob` — its 🌅 first job a day applies — SP, `nextRank` + the rank-up line; her clothes
back via `restoreSoon`, never mid-chase: a change then would be purpose's disguise), a `hud` hook (the clock, the chip
`H.OBJ.timed`, the beacon `careers:call`, arriving on foot; abroad / Shabbos end it in any state; a chase = a strike
"seen" + the end; leaving town ends it), `law:arrest` (public roles suspended 3 d) + `law:verdict` (a charge weighted ≥ 3
= a strike 2 in every role). `desks.js`: on `interior:enter` wraps the role's desk ✋ (`h._careers`): a menu [the role's
row · 💬 Something else (the desk's own action) · Not now]; the gates' one lines; the exam (3 rounds seeded by the day,
`K.force.exam` for tests), `licence()` (the wait, `ctx.purpose.reference()` guarded). `work.js`: a `JOB_EXTRAS` card in
📱 💼 Jobs. `apps.js`: the "Your work" rows for apps (`job.roles` / `job.shift` / `job.calls` / `job.ledger`; their
facts in `apps/sdktable.js`, the code `engine.js › app*`, added through `ctx.apps.sdk.add` on boot; empty when off).
Events `careers:role` / `careers:shift` / `careers:call`. Test knobs `ctx.careers.debug.K` { clock, force:
{ shabbos, abroad, exam, pick, sting, conn }, quiet }. Tests `careersrules`, `careers1`.
**A call is STAGED** (`scene.js`, golden rule 12; the engine only asks it three things through `engine.js › STAGE`: `who()` →
the person for the dialogue's face + the two-shot, `picked(def, opt)`, `done(def, q)`, + `wait()` = hold ≤ 1.5 s while the
caller isn't built). A call's `stage` in its role file: `cast` (woman / man / kid / bubbe → `CAST` models, a seeded look
per shift + call), `idle` (gestures he cycles while he waits, core/people `GESTURES`), `prop` (`PROPS`: box / keys / notes /
chair / dominoes / napkins, the pulled-over `car`, or on him: balloon / thumb / bruise), `sit` / `lie` + `up` (he sits up
on a good pick), `lulu` { well, okay, bad } = HER gesture, `follow` + `then` (the lost boy walks at her side, his mother
waits at the second door). Built when she's within 85 m (nobody pops), on the GROUND 1.45 m beside her spot (`placeOf`: a
stoop is a raised slab), moved once off a tree / bench / parked car (`settle` over the town's colliders), dropped 46 m
behind her and at the shift's end. The beacon hides within 9 m of a staged caller. **Uniforms are drawn** (`uniforms.js`):
each role's `acc` piece has a `shape` ("career_cop" / "career_nurse") registered in clothes' `ACC_SHAPES`
(`clothes/wear.js`: name → fn(piece, kit) → { body, armR, armL } parts — the one hook careers added there).
`careerspics` takes the pictures (`PICS_PART`, `PICS_CALLS=role:call,…`, `PICS_WIDE=1`).
**On duty, on wheels** (stage 1b, `ci/careers-world`; `fleet.js`): a role's row may carry `vehicle` { key (a model: the rides'
`cop` / `foot_ambulance`), vtype, from (the rank), ahead (m along the kerb from the place's door), label, line } — the cop's
cruiser from Officer, the nurse's ambulance from Paramedic. On her shift, in its town, within 110 m of the place (or inside
it) the car is built in the parking lane in front of it (`places/out.js › kerbAt`, slid along the kerb to a gap:
`scene.js › kerbClear` over the town's collider grid `ctx.town.built.near`); ONE ✋ (`foot.addSpot`) → `foot.hopInto({ vtype,
key, obj, how: "careers" })`: she drives the rides' own vehicle (siren, handling, light bar, trick). Out of it at a call, it
is foot's parked car (back in by foot's own ✋). Never built twice a shift (`FL.taken` = the shift's seed, or she's driving
it: `foot.vehicle` while `playing` — foot keeps the shell while she walks). Golden rule 14: below `from` the car is out
there all the same (`early()`): ✋ `labelEarly` (BORROW …) → the role's `borrow` radio line + `strike(role, STRIKES.seen)`,
once a shift (`careers:borrowed`). `ctx.careers.onDuty(vtype)` → rides/vehicles.js's cop car stands down its
impostor checks (the suspicious real cop, the seen pull-over) and both rides' hints say "park by the call and walk up". It
pays nothing. Golden rule 11 (b): `showMine("career_cruiser" / "career_amb")` — the waiting or parked car on her update
(`fleet.shown(vtype)`); the one she drives is her ride. While she DRIVES in her shift's town the call's scene is built and
ticked from the car (`scene.js`: the caller is out front before she pulls up; the lost boy rides along hidden). The traffic
stop's car stands at a MEASURED kerb (`scene.js › kerb`: the street's parking lane at the house, heading with the traffic on
that side, in a gap; the driver on the walk at `park + 1.45` m; she walks up behind him). Test `careersworld` (+ `--shots`).
**Played, not picked** (stage 1b, `ci/careers-world`; `engine.js › EXAMS / PLAYS`). `EXAMS[role.examPlay] = { book(rt, r, o),
pending() }`: an exam played out in the world — desks.js calls `book` after the fee instead of the picked rounds (`K.force.exam`
keeps the rounds for tests). `academy.js` (`EXAMS.course`, the cop's `examPlay: "course"`): the booking is
`S.tries.academyCourse` = the day's key; features/parking's ONE hook `ctx.parking.addRoadTest(fn → { label } | null)` (beside
the DMV's road test) lets the START box start a run without the 1,000 unlock and pay nothing (`testRun`), even for someone who
unlocked it; careers reads `parking:result` (ok, not `auto` = `S.exams.academy` → desks.js › licence hires her at the desk;
a crash = today's try used) and ends the run after the bay like the DMV. Sergeant Brisket (a spawned person by
`parking/course.js › boothPoint`) stands by the booth while the course is booked and says the result in a bubble.
`PLAYS[call.play] = async ({ sh, c, def, t, r })` → `{ q, fact? }` (done) · `{ restaged: true }` (`c.played = 1`: she walks up to
the scene where it now stands and the call's `stances` talk follows) · `null` (walked off: asked again). `radar.js`
(`PLAYS.radar`, the cop's `radar` call from Officer): a code-built speed trailer (one 256² canvas redrawn only when the number
changes) on the walk, the radar gun on her `Arm_R`, the call's three `cars` (seeded per call: a speeder, one a hair over,
Bubbe) driven along her side's lane on `ctx.world.road` (one car at a time), a foot spot ✋ CLOCK IT; the stop's car + driver
are hidden meanwhile (`scene.js › stageShow`, `sc.hide`) and on a clocked speeder moved to the measured kerb just past her
(`restage(x, z)`), his car eases in on a curve and hands over. Local only (her own business): the passing cars + the trailer;
the pulled-over driver is the stop's caller puppet as before (0 extra messages). Test `careersworld4`.
A call can be INSIDE her role's building: `at: "home"` → `target()` is the home spot with `inside: <room id>`; arriving at the
door doesn't run it (the room's runner does). `bedside.js` (the nurse's `bedside` call; `EXAMS.bedside` for her licence test,
the row's `examPlay: "bedside"`): on `interior:enter` "hospital" with that call current it stages `rt.person("bed4", …,
pose: { lie: true })` on the model's gurney (the triage bay, x 7.3 / z −0.2, head to the back wall: rotation.x −π/2 held in
its `post`), the chart (`fx.js › canvasPlane`, drawn: name, why, the ONE line in red) on the foot rail and a hot "Bed four";
the play: `rt.walkTo` the bedside, his hello, the chart as a DOM sheet (`#careersSheet`, the same drawing) beside his picked
question, then `rt.runMode` THE RING (`#careersRing`, SVG: the green arc moves each wrap, the needle sweeps; `P.interact` or
a tap on the ring; 3 wraps, a white band on `limbs[pat.limb]` per good one) → well (chart right + ≥ 2 good) / bad (chart wrong
or 0 good) / okay → `pushResult(q)`. `BS.force { pick, wraps }` for tests. Test `careersworld5`.
**The family's extras** (`family.js`). Law's ONE hook `law/court.js › DEFENSE_HOOKS` (fn(charges, { solo }) → a
`DEFENSE_POOL`-shaped row { label, says, outcomes, picked? }; the verdict is law's own `deliberate()` — careers hooks in on
`law:arrest` with a dynamic import: a static import loaded the courtroom module at boot and moved other rooms' timing): a family member on her
own gets 🤐 Say nothing (`picked` → `addSp("mafia", 6)`) and 🗣️ Talk (better odds; `picked` → `quit("mafia", true)` +
`S.n.famTalked`; the desk's `r.refuse()` → `r.L.refused`, desks.js asks it before anything else). Aunt Frumie's word comes
after the verdict as one toast. THE BACK-ROOM GAME: on `interior:enter` of storefronts' room dressed as "shpilkis", a
code-built card table + two seated pals + a hot; `hand(rnd)` (pure: two cards from one deck, ties = the house) and
`payout(stake, h)` (2× on a win) — the stake goes through `rt.pay` BEFORE the cards show, the win through `rt.coins`; a
stake row only with `adultNow()` (golden rule 5's wager exception, recorded in `store/RESUBMIT_18PLUS.md`); the two cards
are drawn on a canvas (`#careersCards`). THE CREW: from rank 3 on a mafia round (on foot), two spawned people follow a step
behind / beside her (`hud` hook), plant and face her while she talks; dropped off the round. Local only. Test `careersworld6`.
**The family for other features** (`ctx.careers.family` = `family.js › FAMILY`; for ci/robbery + ci/corporate — they never edit
careers' files). Guarded, read-mostly, nothing moves her coins (the caller takes / pays its own), never another player; off
(switch / Dina / abroad) → null / false / 0: `member()`, `rank()`, `talked()`; `turf(town, x, z)` → { boss, block, cut } within
`TURF.r` (220 m) of the herring shop's front in Midwood (cut 0.15 for a stranger, 0 for a member) | null; `tribute(n, town, x, z)`
→ { owe, line }; `fence(n)` → { back (×0.7, a member ×0.8), line } | null for a talker; `offer()` → the Capo's offer of the day
for a member { kind: tip | driver (rank 2+) | crew (rank 3+), line, cut } | null, `took(kind)` marks the day; `noticed(town, x, z)`
→ { line, heat } (adds underworld heat, counts `S.n.famNoticed`); `partner()` → { name, boss, consigliere, nephews, charge,
member, talked }. Careers also reads `rob:job` (a non-member's robbery on the block is noticed) and `corp:work`
{ id: "sh_partner", q: "crooked" } (a member gets +2 service points). Numbers in `TURF`. Checked in `careersworld6`.
**Corruption per role** (`bent.js`; golden rule 5 › Corruption may pay). A call's opt with `bent: true` → engine's
`BENT_HOOK.take(sh, r, c, o)` (instead of the old flat envelope): `rules.js › bentRisk(B, count, lastDay, day)` (pure: the
risk of THIS take = `B.risk + B.grow × kept`, capped; one counted take falls off every `B.decay` days) with a roll seeded by the
call (`c.pick`); kept in `S.n.bent<Role>` / `S.n.bentD<Role>`. Not caught → `payCareer(B.coins)` (inside the cap). Caught →
the role's `bent.who` says `bent.caught`, `wallet.spend(min(coins, bentCost))` (every counted take + the fine), the count
wiped, `strike(role, B.strikes)`, law's `B.charge` if any, react `crooked`. Indoor runners call `take(role, r, roll, sayFn)`
themselves (clerkshift.js: the expediting fee, said in the room; nightcourt.js: the bought verdict — 1 in 4 claims a side
says `JUDGE.bent.offer` at the bar and a fourth ruling row is the one `for` that side; `NC.force { bribe, noBribe, takeBribe }`). Numbers in `data.js › BENT`; careersworld7 simulates a year
of takes per role (every offer = a loss; now and then = a few coins a day).
**The realtor's farmland** (`farmland.js`): realestate's ONE hook `office.js › REALTOR_ROWS` (fn({ town }) → { label, run(rt, R, who) }
| null, listed among the realtor's own rows) offers the deed; signing = `wallet.spend(FARMLAND.coins)`, `hire("farmer", "bought")`
if she isn't one, `S.n.farmOwned = 1`, `farm.until` = 2100; `farmwork.js › lease()` reads `farmOwned` first (back to work, no
charge). Test `careersworld8`.
**The bar exam, played** (`ci/careers-world`; `lawshift.js › EXAMS.bar`, the lawyer's `examPlay: "bar"` + `bar` in
`roles/lawyer.js`). After the fee the clerk sends her into 2B: `caseDef(call, town, dice, onDone, side, ex)` with `ex` (the
row's `bar` merged with one of `bar.cases`, seeded by the day; `LW.force.bar` names one) builds a SHORT hearing on the same kit
(`BAR_ID = "careers_bar"`, `available: BAR.live`): Judge Feldman's one line, then each of the witness's three `says` followed by a
`moment("object", …)` of two rows — `ground` (an objection: `well` on `bad`, the line that doesn't hold up, else `bad` +
an `overruled` line) or `go` ("Nothing, Your Honor": `okay`, no answer, or `bad` + `missed` on the bad line). The first objection
or the missed line ends it (`EXS.over`); the ruling = PASSED! / NOT YET! over the judge + his `pass` / `fail`; no client beat, no
sharing (`shareDa` is skipped for `ex`). Back in the lobby (`interior:enter` courthouse) `barResult()` puts it on her record and
runs `deskDebug.licence` with the clerk's person, or says `examLines.fail`. No `ctx.civic.courts` / `sitIn` fails = the picked
rounds (`desks.js › exam`). `K.force.exam` still skips it. Test `careersworld9`.
**A friend in the guru's audience** (`ci/careers-world`; `guru.js › AUD`, golden rule 11). The Kvell front is a shared room:
`together/rooms.js › SHARED.storefront` wrapped from guru.js (`"kvell:<town>"` while `FR.inside`; any other front falls to what
was there — today null). Two of the room's own pose bits (`ROOM_BITS`, riding `d.x.in` — the relay passes `d` unchanged, no
new field, no server change): `AUD.bit.host` 0x400 = her seminar is on (`GU.cur.rt === rt`) · `AUD.bit.seat` 0x800 = I'm in an
attendee's chair. The storefront def is wrapped once (`shareBits` / `mate` / `luluPost`, chained). A friend's `mate` with HOST →
`chairs(rt, seatsOf(rt).seats)` (`seatsOf`: the seminar's floor plan from the room itself — Brendan at the counter, the door —
the same on every screen) + ✋ `kvellSeat` "Take a seat" → `takeSeat` (back row first, not a chair a friend is in) →
`rt.luluPose = { sit: true }`, pinned in `luluPost`, the stick stands her up; HOST unseen 2.5 s → `putAway`. On HER screen a
friend's SEAT → the attendee in the nearest chair (≤ 0.9 m) hidden, back 0.6 s after. Nothing paid or said for anyone. Test
`careersworld10` (one browser: a stand-in figure handed to `def.mate`).
**The grey sedan** (`ci/careers-world`; `sedan.js`, plan §6.8). `why()` = "talked" (`S.n.famTalked`) | "quit" (`S.past.mafia`)
| null (a member, never in, `live("mafia")` off). Each `SEDAN.every` s on foot in a town (not Shabbos / Yom Tov, abroad, a chase,
a dialog), a `SEDAN.chance`: at most `perDay` a real day (`S.n.famSedanDay` / `famSedanN`: numbers, rules.js keeps `S.n`
numeric) and `gap` apart (`SD.lastAt`, this visit) → `across(p)`: the parking lane on the OTHER side of the street from her
(`road.nearest` → `-sign(d)`, the street's `park` distance, `scene.js › kerbClear` along `SEDAN.ahead`) → the `sedan` model
(`Paint` grey; its `GlassTint` cloned see-through on this one car), two `npcMan` sitting inside (children of the car), a drawn
Shmooze with eye holes. Foot spot ✋ "Knock on the window" → one of `LINES[why]` (`foot.say(car, …, { own: true })`), then it
pulls out along its heading (4.5 s) and is dropped; `stay` / `far` drop it otherwise. Her screen only; nothing moves coins,
heat or record. `SD.force.now` for tests. Test `careersworld11`.
**The advisor's marks on the town** (`ci/careers-world`; `advtown.js`, plan §6.6). Two briefing calls with `kind` "pothole" /
"sign" (`roles/advisor.js › calls`; their rows come from the row's `town[id]`: `holes` { id, name, `at` (a town spot) or `civic`
(a civic door), `ahead` m, q } and `signs` { line, q, say? }, q by each mayor's taste). advisor.js asks `holeOpts` / `signOpts`
(no open holes left → `holesDone` + `resetHoles`: winter brings them back) and hands a pick to `pickTown`: `S.advx.holes[town] =
{ id, at, fix: at + FIX_H h ÷ ctx.policy.of(town, "roads"), done }` (the previous one, fixed, joins `done`) · `S.advx.signs[town] =
line` (the "Lulu was here" row is `bad`: crossed out, nothing on the sign). rules.js keeps `adv` (the ribbon — it was dropped on a
reload before) and `advx`. The props (a `hud` tick each second, rebuilt when the town's signature changes; `live("advisor")`
only, in a town with data): each hole in the near lane (`road.nearest(landmark)` → `point(s + ahead, side × LANE)`) — a ragged
dark hole + a pale crumbled rim + rubble (above the town's asphalt strip: y 0.045–0.05 with a stronger polygon offset) · in
works: four cones + a ROAD WORK sawhorse · patched: black asphalt with its pale sealant edge; the sign's line on a staked board
in the welcome sign's flower bed (`ctx.town.spot("welcome")` + 1.5 m out its front). Nothing in features/town is edited. Local
only (her own world's town). Test `careersworld12`.

**The town knows her job** (`greet.js`): `GREET[role]` { on (on its shift), off (holding it, no shift), rank { n: lines from
rank n } } — each line added to react's street lines with `when` (`ctx.react.addLine({ line, when })`; react/index.js ›
`linesNow` says a `when` line while it's true, inside react's shared speech turn: one passer-by line every 80–150 s on foot,
never a pop-up). Never in Dina's mode; a role that's off (the guru without THE 18+ SWITCH) has no lines. **The people she
works with, at work** (`colleagues.js`): `CREW[room]` (police: Officer Knish, `copPerson`; hospital: Nurse Faigy) — spots
in the room's metres, `day` = [from hour, { what, at | walk: [spot, spot], acts (gestures cycled), prop (a code-built mug /
clipboard in `rt.hold`), sit, type, nap }], lines `L[what]` + `mine[what]` (she holds the role: `{t}` = her rank's name).
Added on `interior:enter` with `rt.person` + a `post` that runs the slot (core/daytime › `hourNow`: the same hour on a
friend's screen in the room — golden rule 11 (a)); his ✋ (`rt.hot`) follows him. Tests pin the hour (`CO.hour`). Pays
nothing. Test `careersworld2` (+ `--shots`).
**The Shmooze on the street** (`newsboard.js`): an A-frame sandwich board on the walk beside the newsroom's door (the
front `reporter.js › FR` claims; `spot()`: 1.6 m out, 1.9 m along, turned half to the street), both faces one canvas front
page (masthead, the day, the headline, the byline, a drawn pigeon, column rules) — `page()`: her latest filed story
(`f.careers.news`, < 7 real days: "by Lulu", COLUMN from rank 3) or the paper's own headline of the day (`STOCK`, by the
world's date: the same board for everyone, golden rule 11 (a)); redrawn only when the page changes; built within 120 m in
Midwood while `SWITCH.reporter` is on, dropped behind her. Test `careersworld3` (+ `--shots`).
**Glatt Mahal's produce buyer** (`buyer.js`, plan §6.10): on `interior:enter` of `marketStore` careers wraps the manager's ✋
(Mr. Pinter; nothing edited in features/market): with food crates (`BUY.wants`: not sunflowers) it ASKS [sell · something else
(his own talk) · not now]; `sellTo()` sells only what he wants through `farming.sell(…, room, BUY.mult 1.1)` — the day's
price for everyone, her dip counted — inside the career cap (`payCareer`; what the cap can't take stays), the rest of her
crates untouched; `offer()` is the same sale dry-run on a copy. The crate (a code-built box of what she sold) on his arm,
his `take` gesture. Test `careersworld3`.
**The farmer** (`roles/farmer.js` · `farming.js` pure · `farmwork.js`; `SWITCH.farm`; a role's `stage` may be a switch's
name, `engine.js › live(n)`). Her farm is `f.careers.farm` (`rules.clean` keeps it through `farming.cleanFarm`): { until,
beds × 12: { c, d: local day planted, w: [days watered] }, crates, sold { d, by }, sp }. `bedAt(bed, day, rest)` → stage
0–3 / ripe / wet / thirsty / q; `canPlant` · `plant` · `water` · `harvest` · `harvestSp` (the first of a real day) ·
`marketPrice(crop, dateKey)` (seeded: one price for everyone) · `priceNow` (her dip) · `quote` · `sell(F, now, dateKey,
room)` (whole units inside the cap's room) · `toWire` / `fromWire` (12 beds, ≤ 24 characters). `farmwork.js` builds one
group under the farm's LIVE copy (`ctx.farm.debug.live.L.spot.obj`: the farm's own metres, gone with its chunk): six
InstancedMeshes (leaf / stem / fruit / disc / wet soil / stake tag) redrawn only when `bedStates()` changes or a job
animates, 12 mark sprites (a canvas atlas: seedling / drop / basket), her crates, the counter's crates, the price board
(a canvas, redrawn on a new date). ONE ✋ spot (`bedSpot`, `ctx.foot.addSpot`): the nearest bed of hers that wants
something → `work(i, kind, crop)`, a `ctx.foot.script` (two stops along the bed on her side: walk, gesture `dig` / `spray`
/ `take`, `ctx.foot.pose(14 | 12)` for other players, the tool on her arm, `anim.k` brings the plants up / takes them
off); the RULE is applied when the script finishes (`apply`: seeds through `wallet.spend`, `addSp`), a cut-short script
changes nothing. Yankel: `farm/live.js › YANKEL_ROWS` (the hook careers added there: fn → [{ label, run → a line }]) —
the lease (`hire("farmer")` + `payLease`), the crates (`sell` → `payCareer` → the counter). Work clothes: `dressFor` /
`undress` (exported from the engine) with her outfit kept in `W.dress`, off 2.5 s after she leaves the grounds. Other
players: `ctx.mp.event("farmer", { w })` when she arrives / changes something (≥ 30 s apart; a newcomer's event makes
her answer once) → `W.guests` → drawn on the beds she doesn't use, counted down from bed 12. Events `careers:farm` { a:
lease | plant | water | pick | sell }. Test knobs `debug.farm.W.force` { rest, crop }. Test `careersfarm` (+ pictures with
`--shots`).
**The clerk** (`roles/clerk.js` · `clerkshift.js`; `SWITCH.clerk`): an INDOOR shift. `engine.js › INDOOR[roleId]` = async
(rt, role, opts) run by the desk's "Start my shift" (`desks.js › business`, now exported and given the speaker's name in
`opts.name`) right after `startShift`; `K.indoor` is true while it runs, and the engine's hud hook ends any indoor shift it
finds with `K.indoor` false (a reload). The runner: `rt.lock`, her figure behind the counter of the window with no clerk
(`rt.hots` › `win_*` without `who`), per call `rt.person("careerLine<i>", …)` walked up by its `post` callback, a form
(`ClerkForm`: a paper + ruled lines + a stamp mark from a 3-frame canvas atlas), `rt.choose` with the person as `person`,
her gesture (`stage.lulu[q]`) then `swing` with the stamp on her arm, the mark shown (`opt.stamp`: ok / no / odd),
`pushResult(q)` (the engine's indoor twin of finishCall), the person walked off and removed from `rt.people`; `finally`
puts her back, unlocks, `endShift`. Its own camera: a `hud` hook sets the view camera while `CK.shot` is set, from HER side of the glass
(over her shoulder: her hands, the form, the stamp, the line's faces through the window; a small shake when the stamp
lands). The whole line stands behind the one at the glass (`slot(win, k)`) and shuffles forward; she hangs a one-sided OPEN
card over the hall's BACK IN 5 MINUTES sign for as long as she serves. The job's row: `cityhall/lobby.js › addWindowHook(id, fn, 4, offer)` on all
three windows — with `picked: false` (the only offer) the hook asks itself and returns false for "Something else".
Test `careers2` (+ pictures with `--shots`).
**The lawyer** (`roles/lawyer.js` · `lawshift.js`; `SWITCH.lawyer`): the second INDOOR role. `INDOOR.lawyer` turns the
shift's one call into a case def for `features/places/courts.js` (`caseDef`: cast client → seat `petitioner`, witness →
`stand`, pros → `respCounsel` = law's prosecutor, Abba in the gallery in Midwood; ONE hearing whose steps are lines + three
MOMENTS — each a `do` step that cuts to her, asks with `dlgChoose(…, { person: her figure })` (her live face in the box),
records the quality, plays her gesture; an objection holds the word OBJECTION! (`word()`: a drawn DOM word for a beat),
cuts to the witness (flinch) and the judge (a look); a last `do` step is THE RULING: close on the judge, the gavel + a
small shake (`tick`), the word DISMISSED! / FINED! / GUILTY!, his line by `verdictOf(qs)`, then the two of them at the
table (`SHOTS.pair`) for the client's reaction. `SHOTS` has a sideways and an upright framing of each. Every await checks
`gone()` (the scene was skipped)), with `setup` standing her at the defence table
(`H.seat.lulu = "petCounsel"`, its own `shot`), `available: () => LW.active`, `priority: 9`, `oneADay: false`; its saved
progress is reset and it is launched with `courts.sitIn(def, back → ctx.civic.enter("court"))`. `done(H)` → `pushResult`,
then `settle()` (on the lobby's `interior:enter`, or 2.5 s later) ends the shift: paid there. The desk is the lobby's
`clerk` ✋, wrapped by `desks.js` like the precinct's (`L.greet` = what a desk says to someone who doesn't work there).
Test `careerslaw` (+ pictures with `--shots`).
**The lawyer's sides — the DA's office** (`roles/lawyer.js › SIDES`; `SWITCH.da`; lines `3d/docs/qa/careers-da-lines.md`):
a role may have `sides` { sw (its switch), from (the rank), every (days between switches), def, da (each: ranks, L, cases),
L (the desk's words) }. engine.js reads them for everyone: `sides(id)` · `sideOf(id)` ("def" | "da" | "", kept in the
role record's `branch` + `branchAt`, which `rules.clean` keeps) · `sideDue` · `rankName(id, rec, rank)` (the DA's own
titles) · `sideLine(id, key)` (welcome / clockIn / promoted, her side's own) · `sideWait` · `pickSide`. desks.js: a due
side turns the row into "⚖️ Pick a side" (`chooseSide`: defence / the DA / Not now); with a side the status menu gets
"🔁 Switch sides" (`switchSide`, free, once per `every` days). lawshift.js: with `sideOf("lawyer") === "da"` the shift's
call is swapped for a DA case (seeded by the call's `pick`, written back to `sh.calls[0]` so 📱 names it) and `caseDef(…,
"da")` mirrors the hearing: she stands at `PROS_TABLE` (x +1.95), law's own prosecutor is MOVED to the defence table as
Mr. Lefkowitz (key `defence`, put back by `prosHome` in `done`, `settle` and on leaving `placesHearing`), the defendant
is `client` at `petitioner`; her shots are the defence's mirrored in x; an answer's speaker is its pick's `by` (judge ·
witness · client · room = a plain "COURTROOM 2B" line); the ruling's word is GUILTY! / WARNED! / DISMISSED!, the judge
says the case's `sentence` on a win, and the defendant has the last word (`last[v]`). A DA win counts in `n.lawWins`.
🌍 A friend watches (EITHER side): the hearing's cast rides in the snapshot extra `x.da` = { z, s: "da" | "def", c, r: rows }
(`shareDa`, the rows of rooms.js › shareCast: lulu · judge · counsel · d · w; bits 32 her arm up, 64 the gavel, 4 cheer,
128 a face in a hand); `dawatch.js` wraps the 2B doors (beside nightwatch.js): "👀 Watch the People's case (name)" → the
friend's own copy of 2B with those people in it (the friend's prosecutor moved by the `counsel` row, put back after);
for the defence the label is "👀 Watch the case (name)". The DA's close shots (`daLulu`, `defendant`, the objection) hide
law/court.js's first two gallery rows (`galleryOff`; all back with `prosHome`). Tests `careersda` (+ `--shots`), `careersdashare` (two pages, the local relay).
**The judge — Night Court** (`roles/judge.js` · `nightcourt.js`; `SWITCH.judge`): the third INDOOR role, at the same
courthouse desk (`desks.js` carries several roles on one ✋: a role that needs another career first is only OFFERED once
`inReach(r)` — `need.lawyerRank` 4, or `need.lawyerRankWith { cert: "nightLaw", rank: 3 }`: the Kollege's degree lets a
Partner sit the test; then ten wins, A Macher, not also a lawyer, the bench test 200). A sitting is ONE places hearing
(`caseDef` → `courts.addCase` / `sitIn`, like the lawyer's) of THREE claims from `docket(r, dayKey, k)` — every claim
shuffled by the real day, sitting k takes claims 3k…3k+2, so no claim comes up twice in a sitting or a day (the
engine's own draw is replaced: `sh.calls`). `dress(H)` turns law's courtroom into the night and returns the undo
(`NC.night`, run on leaving `placesHearing`): hemi / sun / key and the room's two ceiling lights down, the windows dark,
the judge + prosecutor + jury + the room's gavel hidden, four adults left in the back rows, a banker's lamp + its light
on the bench, a low light over the well, the NIGHT COURT plate. She stands at `BENCH` with `gavelFor()` on her `Arm_L`
socket; every tick her arms are posed from rest (`poseBone`, `ARM.rest / up / down`) — `blow(hold)` runs the gavel's
timeline in `tick` (up → down → the promise resolves on the hit: the sound, the shake, SO ORDERED! via lawshift's
`word()`) and `release()` lets it back. The bailiff (`C.bailiff`, a baked townsperson) sleeps: `lids(p)` finds his eyes
on his own figure (the dark vertices at eye height) and hangs two lids + lash lines on his Body node, shown while
`NC.nod` > 0.5; his Body leans and sways; z sprites (`tickZ`). The two sides are `api.person` figures walked by
`walkTo` along `DOOR → GATE → TABLE`, then `BAR` for "Approach.". `SHOTS` (sideways / upright each): `room` (the
establishing shot from the aisle), `bailiff` (head-on, a window each side), `seat` (over her shoulder: the walk-in and
the walk-out), `p` / `d` (a side at their table), `bench` (her questions + the ruling pick), `bar` (from beside her:
both faces up at her), `gavel` (higher: clear wall for the word); a turned phone re-cuts the current shot. Her three
picks are shuffled (`mixed`). `NC.force.hold = "room" | "asleep" | "walkin" | "bar" | "up" | "down"` keeps a moment
for the pictures; `NC.force.cases` picks the claims. Multiplayer: hers alone, like every hearing (a set scene with its
own state — not a room, so `together/rooms.js › shareCast` has nothing to carry it; a friend sees her robe + jabot in
the lobby). NPC claims only: nothing rules on a player; no envelope. Test `careersnight` (+ pictures with `--shots`).
Not yet (stage 1b, said in the plan): the cop's cruiser + academy course, the radar trap, the bust-as-SP hook, the
paramedic's ambulance calls, the bandage timing; the exam is still three picked questions (the desk's person asks them).

**The Shpilkis family** (plan §6.8; `roles/mafia.js` pure · `mafia.js`; `SWITCH.mafia`; test `careersmafia`). Three engine
words any role may use: `doors: "shops"` (`engine.js › shopDoors`: the town's open / closed one-joke fronts — never a
claimed, leased or kept one — the spot 1.6 m out along the front's `nx/nz`, which `ctx.storefronts.fronts()` now carries;
`t.doorPt` = the door, so `scene.js › placeOf` stands the shopkeeper on the pavement beside her) · an option's `heat`
(`ctx.underworld.addHeat`) and `risk` + `charge` (`engine.js › street`: seeded by the call's pick, a reload never
re-rolls → `ctx.law.addWarrant([charge])`; test knob `K.force.risk`) · `outlaw: true` (a chase ends the shift with
`L.caught`, no strike; `law:verdict` skips her; never `public`; `K.force.chase` for tests). THE CORRUPT COP: `startShift`
of a `public` role while she holds a live outlaw role → `internalAffairs` (1 in `IA_ODDS`, seeded by the shift;
`K.force.ia`) → strike `STRIKES.ia` (fired) + RACKETEERING. A role's home may be functions: `home.at()` → the door (the
round's clock-out spot), `home.when()` → she's in THIS dressing of a shared room (desks wraps the ✋ and `interior:enter`
clocks out only then). The door: `mafia.js › claim` takes the first `leasable()` front by id (Avenue J first) in Midwood
only (`ctx.storefronts.claim`, `walkIn` = storefronts' `ROOM_ID`) and its `enter` dresses that room with `ROW`
(storefronts' `dress`: the sign, Don Zalman, the herring table). desks.js learnt `need.uwJobs` (underworld's
`SAVE.stats.uwJobs`; `K.force.uwJobs`) + `need.heatMax` (`K.force.heat`), `L.examRow` for a fee-less exam, `L.quitAsk /
quitYes / quitSaid`. Aunt Frumie's text (`mafia.js › frumie`, `f.careers.n.frumie` = once) on underworld's `stat uwJobs`
/ entering a town. Charges RACKETEERING (CARTOON) + EXTORTION OF A BAKERY (weight 3, their court lines) in `index.js`.
Drawn: `uniforms.js › career_mafia` (shades, the chain with a herring charm, the zip, the sleeve stripes). 0 messages:
friends see her tracksuit (her outfit) and the shopkeeper as the call's puppet, like every round.
**The farmer's leftovers** (plan §6.10; `SWITCH.farmx`; test `careersfarm2`). `tractor.js`: farm/build.js's `SCENERY` (the
one hook added there: `tractor()` → false while careers draws its own, `tractorAt` its spot) — careers builds the same tractor
as `models.farm_tractor` (a Group: body, seat, stack, `Wheel_RL/RR/FL/FR` groups, `Paint` material) and parks a clone in the
farm's LIVE copy; a foot spot (farmer only) → `ctx.foot.drive({ key: "farm_tractor", handling: TR.handling })`; the parked
one hides while `ctx.foot.vehicle.kind` is the tractor (on it or left parked); `hud`: on the highway's lanes (not a town,
|d| < 8.5, not at the farm) for `TR.citeAfter` s → `cite()` once a ride (`wallet.spend`, never below 0). `crows.js` + the
pure rule `farming.js › CROWS / crowDay / crowBeds / crowsGo` (a bed's `k` = pecks, cleaned; `harvest` takes them off;
`F.crow` = the day's settled beds): one flock at a time in the farmer's group (`farmDebug.W.G`), in → peck → out; within
`CROWS.scare` m = scared, `peckAfter` s = a peck. `market.js`: `open()` (Sunday 8–15 by `ctx.worldDate`; `MK.force` for
tests), five `STALLS` along the town's `bench` spot on Ocean Parkway (its `ux/nx` axes; `MK.u0 / gap / n`; the E 8th St lot is the Parking Challenge's), stallholders by `spawnPerson`, one foot spot for the
nearest stall front; `sellHere()` → `farming.sell(…, MK.mult)` + `payCareer` (the same cap). 0 messages: the market is on
the world clock; the tractor is her car shell; the crows are hers.

**The guru** (plan §6.9; `roles/guru.js` · `guru.js`; `SWITCH.guru`; test `careersguru`). An `adult: true` role is live only
with `engine.js › adultNow()` (ctx.adult, `K.force.adult` for tests) — roles(), the desk wrap, its front. `fronts.js ›
claimFront(spec)` is the shared "a role's own shopfront" (the family's herring shop, the seminar room, the newsroom): kept
AS THE TOWN BUILDS through storefronts' ONE hook `assign.js › addClaimSign(fn)` — asked for each FOR LEASE front in build
order, the first one in `spec.town` on `spec.list` that no other role took (memo per build) is the role's: its sign band
carries `spec.row.sign` in `spec.style` (the town's own sign atlas: no mesh or draw call of its own), its state is `use`
with `reserved: "careers:<id>"` (no FOR LEASE card, not `leasable()` to playershops); claimed live from `reservedFor(tag)`
(a town built while the role was off: the first `leasable()` front by id, the old way, FOR LEASE sign and all); `walkIn` storefronts' `ROOM_ID`, its `enter` dresses the
room with `spec.row`, `role.home.at / when` set; a once-a-second retry in the right town (the town's fronts can refresh
after `town:enter`). The seminar is an INDOOR runner (`INDOOR.guru`): chairs + whiteboard added to the room, attendees by
`rt.person(…, { pose: { sit: true } })`, Brendan moved aside and put back; `GU.force.pick` for tests. `ENDINGS.guru`
(engine.js › ENDINGS: a role's ending asked at its desk before anything else; desks.js runs it): at rank ≥ 4 the letter.
FRAUD (A LITTLE) is a charge (weight 2) in `index.js`.
**The advisor** (plan §6.6; `roles/advisor.js` · `advisor.js`; `SWITCH.advisor`; test `careersadvisor`). Desk: the cityhall
room's `secretary` hot (desks.js wraps it; the clerk keeps its window hooks). `need.conn` → desks.js › `connected()`
(`K.force.conn`). INDOOR runner `INDOOR.advisor`: the person is `rt.byId.mayor` when he's in, else the secretary; a call's
`q` may be `{ lakewood, midwood }` (his taste); a `kind: "ribbon"` call lists three of cityhall's `RIBBONS[town]` (seeded) +
her driveway; her pick → `f.careers.adv` { town, what, at, used }. The one hook in cityhall: `ribbon.js › RB.pick(town,
list)` → her item (once, its speech + "My advisor's idea"), her own world only.
**The reporter** (plan §6.11; `roles/reporter.js` · `reporter.js`; `SWITCH.reporter`; test `careersreporter`). The engine's
door calls (staged like the cop's); an option's `story` → engine emits `careers:story` { role, story, q }; reporter.js keeps
the shift's and on `careers:shift` off (something done) files the best (`file()` → `f.careers.news`, ≤ 5). The one hook in
react: `index.js › CHAT_EXTRA` (fns(played day) → extra group-chat lines; hers under `kvetchman`, `paper: true`).
**Stage 4 — the election + the elected mayor** (plan §6.7, §11; `ci/careers-mayor`; `SWITCH.mayor`; tests `careersmayorrules`
(Node, pure), `careersmayor` (filing), `careersmayor2` (the campaign → the count), `careersmayor3` (in office); the relay's
`node server/test-civic.mjs`). **`vote.js` is PURE and shared with the relay** (`server/civic.mjs` imports it): the term's
calendar (`termOf(date | { di, hour }, holy)`: 14 real days from a Sunday, `TERM.epoch`; filing days 1–4, the campaign to the
vote's 08:00 on day 12, the vote till 20:00, then "results"; `holyDay(di)` = Shabbos or Yom Tov through Intl's Hebrew
calendar — `moved()` pushes the filing deadline LATER and the vote EARLIER, never onto one), `canFile(facts)` (only the world refuses — the window's dates, already filed, the charter's two-term limit, a full
ballot, the signatures, the fee: golden rule 14), `marks(facts)` (her record used against her: warrant · convicted · judge ·
removed → the Shmooze's headline, the debate jab, `against` in the appeal), `signs(q, rung, roll)` (a nobody's door says yes
less often), `appeal` / `npcShares` (the NPC voters: base · capped effort · power's rung · react facts · endorsements
· scandals, seeded by `seedOf(town:term)` — the same result everywhere), `tally` (the players' half × n/20 under 20 voters,
whole percents that add to 100, ties → the earlier filer), `mayRun` / `nextInRow` (two in a row), `recallPasses`, `stipendDue`,
`checkDecree` / `npcDecree`, and her save's own cleaner `cleanCivic` (`f.careers.civic`, carried by `rules.clean`).
`roles/mayor.js`: TWO role rows on the one engine — 🗳️ `candidate` (rank 1 "Petitioning" = petition calls `max: 1`, rank 2 "On
the ballot" = canvass calls `min: 2`; `noRank` + `noPay`: the engine's `endShift` skips the points' rank-up and the pay line)
and 🏛️ `mayor` (`indoor`, `public`, an OFFICE: conflicts with judge / clerk / advisor, handed in at the oath) — plus the NPC
`SLATE` per town (incumbent + challenger), 40 `SLOGANS`, 12 `DECREES` (each: banner, board line, street lines, chat line),
`ENDORSERS` (react's cast, by their facts about her), `RALLY`, `DEBATE`. Engine words added for it: a call's `max` rank
(`rules.planShift`), a role's `skipDoor(id)` (`engine.target`: a household signs once a term) and the door on `careers:call`
(`door`, `pick`). `election.js`: `pos()` (the world date or `EL.force.pos`), `sync()` once a second (counts a term she ran in
at 20:00 or later, drops the rosette, rolls the term, `elect` → `office` at the next term's start, the office back at its end,
the cardboard cutout for a debate she skipped), the Permits window (`addWindowHook("permits", …, 6, offer)`: "Run for mayor"
→ the petition → "File the form" with a picked slogan + the fee → "My campaign": rounds · a poster 50 · the rally 200), the
ballot booth (a `LOBBY_BUILDERS` set on the vote day: curtain, lever, VOTE HERE; `vote(rt, "booth" | "mail")`), her poster +
the RESULTS sign on the lobby wall, the 📱 › 💼 Jobs card (`JOB_EXTRAS` "election": the stage, her numbers, endorsements, ✉️
vote by mail, 📍 City Hall). `campaign.js` (outdoors, a half-second tick): LAWN SIGNS (one InstancedMesh per candidate +
one for the posts, within 150 m: hers on every won-over lawn, the NPCs' on one door in six by `seedOf(door:term)`), POSTERS on
A-frames along City Hall's frontage, THE RALLY (`RS`: her podium on the forecourt, a crowd in an arc on the sidewalk facing her;
✋ "Start the rally" → three picks, the crowd answers each with gestures + a word: `answer(list, cheer | nod | laugh | groan)`),
THE COUNT (`CS`: the NPC candidates on the steps, a canvas board whose bars grow, she among the crowd on the sidewalk; ✋ "Hear
the results" → the clerk, her speech or concession, the loser's RECOUNT!; `c.shown`). `debate.js`: on an evening (17:00+) of
term days 8–11 the lobby gets three podiums with name cards, the NPCs behind theirs, Yenta moderating, a banner; ✋ "Take your
podium" → `runDebate(rt)` (the room locked, the NPCs answer in bubbles, her pick of four, the benches react). `mayoroffice.js`:
while `isMayor(town)` — the old mayor's figure + ✋ go from the office, her portrait over his, ✋ "Your desk" → office hours
(`INDOOR.mayor`: the decree first when the week has none — three of `DECREES` seeded by town + week —, a letter, the Shmooze, the
developer's envelope); `decreeNow(town)` drives the notice board, a banner over City Hall's door, passers-by (homes' crowd
`HOOKS.sayHi`, chained after purpose's; and a bubble on a near townsperson now and then) and react's `CHAT_EXTRA` (the paper's
line about HER decree; a scandal's headline); `duty(kind)` → the stipend at two duties a week (`payCareer`, inside the cap);
cityhall/ribbon.js › `RB.mayorLook(town)` (the one hook added there: her deputy at the ribbon, a `hers` cutting) → a ribbon
duty; the envelope (40 inside the cap; found out by `envelope.out` played days → `scandalCheck`: the decree undone, react
crooked; two in a term → `remove("scandal")`: the NPC back, `past.removed` = "removed" on her record if she runs again); resigning = the role's
quit (`L.quitAsk` / `quitYes` / `quitSaid`, which work.js now reads for every role). **The mayor governs** — `policy.js` (PURE, shared with the relay): `LEVERS` (tax · meters · cameraFine direct; roads · patrol ·
permits derived), `BUDGET` (roads / safety / services, each 15–60 of 100), `cleanBudget` / `cleanLevers` (a lying client gets a
legal policy), `derived(policy)` (every lever's multiplier, in its band; `NEUTRAL` = all 1), `mood(policy)` → { mood, gripe }.
`govern.js`: `ctx.policy.of(town, key)` / `.here(key)` (1 unless she's that town's mayor; × crooked.js's `leverCut` while a
kickback's crew works), the policy paper (`policyDesk`: presets + lever steps through rt.choose; a duty), the residents' answer
(`TOPIC_HOOK.mayor` / `.byId` in cityhall/protest.js — "mayor:<gripe>" topics; `gripeLine` in the crowd's sayHi chain;
`record(town)` → endorse / against when she runs again). The one-line readers: repairs/index.js › damage (`dur / roads` for a
town record) · cityhall/tax.js (× tax) · cameras/index.js (× cameraFine) · crime/corrupt.js (× meters; 0 = Malka stays home) ·
law/cops.js (the patrol chance × patrol) · cityhall/lobby.js (the ding's interval ÷ permits). Saved as `f.careers.civic.policy`.
**The crooked road** — `graft.js` (PURE: `MOVES` buy / sheet / smear / clerk with cost + risk, `caughtChance`, `TAKES`
contract / skim / permit with pay + heat, `take`, `day`, `npcCheat`, `simulate` — the long-run test). `crooked.js`: Mendel on
the lobby bench while she runs (`WHEN[stage]`), `onBallot` / `onNpc` (election.js' ballot), `atCount` (seeded roll at the
count: a forged sheet = `filed.paid = false`; ELECTION FRAUD (CARTOON) charge; `marks` + "fraud"), `officeRow` / `officeOffer`
(at her desk once a real day: `payCareer`, `graft.heat`, `graft.lever`), `auditDay` (a played day: found → `wallet.spend` the
pot back, never below 0, + mayoroffice.js › `scandal(story, line)` — now the one scandal path: decree undone, react, power's
`scandal()`, two = removed). Test knobs `debug.govern.GV.force` { policy, pick } · `debug.crooked.CR.force` { pick, coins, roll,
played }.
`mayorwear.js` draws `career_candidate`
(the rosette + the clipboard) and `career_mayor` (the chain of office). `civic.js` = `ctx.careers.civic` { mayorOf(town),
stage(), result(), decree(town), probe, refresh, live, NET } + THE SHARED BALLOT: behind TWO switches — `data.js › CIVIC_NET.on`
(the game's; test pages `&civicnet=1` + `mpurl`) and the relay's `WORLD.civic` (`/civic/config` answers `{ off: 1 }`) — with
both on: filing asks `/civic/file` before the fee (`/civic/unfile` if the fee fails; `residence(town)` = a home she owns
there, or Midwood: her family's), her numbers go up through `/civic/effort` (≤ 1 a 10 min), the booth lists the other
players (`others`), her ballot is `/civic/vote` (her row ↔ her public id `p#`), `count()` takes the relay's result
(`countFrom`: "wait" ≤ 25 s, then her own count), another player's office reaches `ctx.policy.of` / the decree banner
(`policyOf` / `decreeOf`), and her own policy / decree / resignation go up. Either switch off, the relay unreachable or
Dina's mode → every call answers null and election.js plays her town alone, as before. Writes are spaced 0.7 s (the
relay's per-account gap) and retried on a 429. Test: `careersmayornet` (the local relay with `CIVIC=1`; a second one
answering off). The local relay: `CIVIC=1` on (else `WORLD.civic`), `CIVIC_HOLY=0`, `CIVIC_CFG`, `POST /civic/_clock`. Test knobs: `debug.election.EL.force` { pos, holy, rung, played, convDays, warrant,
facts, endorse, coins, quiet } · `debug.campaign.CP.force.pick` · `debug.debate.DB.force` { hour, pick } ·
`debug.office.OF.force` { pick, found, played, now, talkEvery }. On a test page stage 4 is on only with `&enable=…careersmayor`.

### ⚖️ Player law (stage 5) + 🕴️ the blocks (stage 6) — `ci/careers` part 4 (plan §8, §12, §19)

**Player law** (`plaw.js` pure — Node: `careersplawrules`; `pvp.js` live; the relay's `/civic/plaw/*` in `server/civic.mjs`
behind its own `WORLD.plaw`). The protections of OTHER players (golden rule 14 keeps them): a heavy action (a player cop's
arrest; the DA / a judge come next) happens only to a player whose ⚙️ setting allows that official (Off · Friends · Everyone —
a change counts after 10 minutes, both ways, never mid-chase), only for a ★ THE GAME gave, never offline, never in Dina's mode
/ abroad / a lobby activity / any room / the casino / Shabbos / jail, and it is **decided on the target's own device**: the
cop's device asks the relay (`/civic/plaw/act`: not paused, ≤ 3 a rolling day → an `aid`), sends the aid to her (a 🎉 group:
her snapshot extra `d.x.pl = { m, a, r }` — the mark, an ask, a reply; the shared world: reliable events `plm` / `pla` / `plr`,
≤ 6 an hour per player); HER game checks it (`/civic/plaw/check`: who asked — the username over the asker's figure must be
that account; the first account to check an aid is its target for good — paused?) and her own setting, ★, block, friend,
place and ledger (`plaw.targetWhy`), then the chip: ✋ STOP = law's own arrest with HER warrant file (`ctx.law.arrest`) ·
12 m in 8 s = away (nothing added) · no answer = running. The cop: +1 service point a real day from players, never coins.
🚩 one quiet "notice" row in 📱 for a day → `/civic/plaw/report` (only the player it was done to; 3 different accounts in 7
days → the official's powers over players pause 3 real days; a pause → `ctx.power.scandal()` + `careers:scandal
{ kind: "badArrest" }` for `ci/scandal`). The drawn gavel mark over a player's head is drawn only on a cop-on-shift's screen.
**Without the relay's word nothing heavy happens** and the ⚙️ row stays hidden (`GET /civic/config › plaw`).
Test: `careersplaw` (two pages in a group on the local relay, `CIVIC=1 PLAW=1`).

**The blocks** (`turf.js` pure — Node: `careersturfrules` + `scripts/family-sim.mjs`; `blocks.js` live). Midwood's storefronts,
by id, cut into six blocks (the same for every player; each named by its first shop): the Shpilkis family's (purple), the
Farfel crew's (mustard) or nobody's. The herring shop's easel map asks (rule 13): mind a block (Soldier+), a sit-down over a
Farfel block (Capo+: a 30-coin kugel, three picked answers — 2 win it), name the family (the Don: picked names only).
🍰 the insurance at a minded block's two shop doors (a shopkeeper steps out): the envelope (`turf.envelope`: base × rank ×
his patience × 0.92^k for the k-th block — more never makes less) through `payCareer` (+1 family SP) — or the wire
(`turf.riskOf`: the block's heat + the Bureau's case): every counted take back + a fine (never below 0), RACKETEERING
(CARTOON) on file (federal: `fedprison`), `careers:scandal { kind: "family" }`, off the block. Patience refills, heat and
the case cool over real days (no caps). `ctx.careers.family.turf(town, x, z)` answers by block (a Farfel block is the
Farfels' whoever she is); her route machines on a Farfel block get a visit now and then (`ctx.route.thieves.rob`); her blocks
are one "owned" row in 📱. Reads `ctx.underworld.streetName()` (one getter added there). Test: `careersturf`.

### 🎓 The Kollege (`features/careers/kollege/`, roadmap 69)

Brooklyn Kollege of Knowledge is the ONE place careers study. `SWITCH.kollege` (careers' `data.js`).

- **The door:** the quad + gate are `features/town`'s landmark; its front (`midwood:college`) is storefronts' — careers
  CLAIMS it (`ctx.storefronts.claim(id, { label, enter })`, `kollege/index.js › claim()`, on town:enter). Off = the old
  one-joke Registrar room, untouched.
- **The hall** (`room.js`): a box-built interior (`defineInterior`, like `storefronts/room.js`), `AT` = every position.
  `HOOKS.build / tick` let the rest of the Kollege hang hots and per-frame work on it. The screen (`rt.data.screen`,
  `drawSlide`) and the chalkboard (`rt.data.board`, `drawBoard`) are canvases; `rt.data.screenTo` 0 / 1 rolls the screen.
- **A programme is a data row** (`data.js`): `PROGRAMMES[id] = { tuition, classes: [ids], diploma, needs? }`,
  `CLASSES[id] = { prog, code, name, prof, slides ×3, kind, rounds ×3, close }`. Adding a programme = rows here, no code,
  as long as its classes use the four kinds: `hand` (hands up, he picks her) · `board` (she plots on the chalkboard;
  `board: { title, days, data, max }`) · `practice` (the front table with a classmate + the toy bin; an option's third
  field is what she does: `bubbles` / `ok` / …) · `paddle` (DO / DON'T).
- **Rules** (`rules.js`, PURE, in `careersrules`): `cleanSchool` (saved as `f.careers.school`), `canEnrol`, `nextClass`,
  `canAttend` (`order` · `tried` today · `day` = PER_DAY), `record(S, cls, right, now)` → `{ grade, pass, graduated }`.
  No function returns coins.
- **A class** (`klass.js › runClass(rt, id)`): the room is locked, she sits (her row's colliders off), `KL.shot` replaces
  the room's camera through a hud hook (`SHOTS`: room · screen · her · faces · board · table, each upright + sideways),
  `KL.beat` names where the scene is (tests + pictures), `KL.force` = { slow, picks }.
- **Graduation** (`grad.js`): `school.walk = prog` is owed after the last class; on foot within 14 m of the quad's spot a
  foot script runs the ceremony (the Registrar, four classmates, caps that fly), then `ctx.decor.grant("art", "diploma")`
  — decor's `earned: true` option (hidden in the picker until owned, never sold). Friends see the people through
  `ctx.mp.showMine("kollege_grad_<model>")`.
- **What a career asks:** `ctx.careers.kollege.has(programme)`.
- **A degree a job's desk asks for** (`roles/<id>.js › need { cert, certSw }`, `desks.js`): nursing → the nurse, Night Law →
  the bar (2026-12-18). The check is `kollege/rules.js › hasDegree(school, prog)` = `certs[prog]` (she studied) OR
  `grand[prog]` (she held the job before the school asked: `careers/rules.js › grandfather`, run on every load and again at
  the desk). `grand` opens the desk and nothing else — it is not a diploma, earns no `grant`, and is not the degree
  `need.lawyerRankWith` / `engine.js › conn` read (those read `certs`). The nurse's grandfathering predates `grand` and
  writes `certs.nursing` (shown as "🎓 learned on the job").
- **A scene's cast is shared with friends** (golden rule 11; `features/together/rooms.js`): a room def that stages a scene
  gives `shareCast(rt)` → ≤ 8 rows `[who, x×10, z×10, y×10, facing×10, bits]` (bits: 1 sit · 2 a hand up · 4 both arms ·
  8 walking) — it rides in her party extras as `d.x.rc` (ids + poses, never looks or lines) — and `castOf(who)` →
  `{ key, colors, scale }` so a friend's copy of the room can draw each as a puppet. The Kollege does both from
  `rec.castId` on a room person (`prof:<id>`, `bt:<child>:<kid|mom|dad|sib>`; `room.js › CAST_LOOKS`); a new scene only
  sets `castId` + registers its look. The Kollege is in `SHARED` (one hall per town). Strangers in the same public room
  see the scene too: the same rows ride beside her `d.in` as `d.ic` (multiplayer/net.js › `validIc`: ≤ 8 rows, a safe id,
  whole numbers), drawn within `STRANGER_CAST` (10 puppets a room, nearest-first by arrival). No server change (the relay
  passes `d` through, 2 KB a frame). Tests `careersshare` (friends) + `careersstranger` (strangers), two pages each.
- **The skills corner + the `dummy` class kind** (`room.js › AT.dummy / AT.dial`, `klass.js`): Mr. Felt is room furniture (a
  group of capsules between joint points, `rt.data.dummy`), with a hidden cuff the class moves to one of `rt.data.cuffAt`'s
  places, and two canvases on a stand (`rt.data.dial`, `rt.data.chart`; `dialTo` → `dialV` eased by `tickRoom`). A class row
  of kind `dummy` carries `dummy: { v, read, row }`; its rounds' third option field names where the cuff goes.
  A programme's `sw` names the careers switch it needs; a role's `need.certSw` likewise.
- **A BCBA's case day** (`../bcbawork.js`, `INDOOR.bcba`; `roles/bcba.js`): built on the session kit below — the plan sheet is
  the same drawn clipboard (`clip({ saw })`), the technician is a classmate (`CAST_LOOKS.mate`, cast id `mate:<n>`), `BW.beat`
  names the moment. While any staged scene holds a shot the room reads `rt.staged` and `core/talkcam.js` stands down (it
  was turning her to the last speaker, her back to the lens). `need: { cert, sessions }` + `feeOnce` + `quietIn` are row data.
- **The Learning Lab + a session** (`room.js › AT.lab…`, `../session.js`): the technician's indoor shift (`INDOOR.bt`).
  It reuses the class's camera hook (`klass.js › SHOTS` + `shot()`), `rt.data.luluY` (the room's `luluPost` sits her ON the
  rug), gold stars (`star()`, ticked by `tickLab`) and a DRAWN clipboard (`clip()`: a canvas beside Mrs. Adler — upright
  above her, sideways on the right above the line box; never over a choice). `SE.beat` names the moment (tests, pictures);
  a role that needs a Kollege certificate says so in its row: `need: { cert: programme }` (desks.js).
- **A new room in a town** must be added to `features/heist/bank.js › TOWN_INTERIORS` (the rooms a town hosts): any other
  interior entered in town quietly sends her back to the highway — the Kollege did, for a day.
- **People in a room are drawn from the pose their own `update()` was given** (`app.js › present` runs the
  `prerenderView` hook before a room's / a set's draw; `features/lulu` hands the limbs to the skinned figure there). A limb
  turned later in a `post` step does not reach a townsperson's figure; a talking pair is turned by the talk camera (a
  figure leaning a few degrees is left alone: grad.js).
- **A fix that came out of it:** `features/lulu/person.js › every()` now asks the camera that DRAWS her
  (`ctx.view.camera` in a room / a set) — it asked the world's camera, so indoors her poses (sit, a raised hand) were
  skipped whenever the world's lens looked elsewhere.

## Secrets (`features/secrets/`, roadmap 71 e–f, `ci/secrets`)

The plan: `3d/docs/next/ci-secrets.md`. Three files: `data.js` (every find, choice, line, trail, number — Node imports it),
`rules.js` (pure: `findAt(doorId, type, month)`, the record she keeps, the choices that are left, the raid's day, the
weekly cut cap, trail steps + the big choice; `secretsrules` runs it in Node), `index.js` (the switch, the save
`lulu3dSave.secrets`, the 📱 pin, the raid scene, the favour spot, the hooks).
- **Seeded, not sent (golden rule 11):** a door's find is `h01(door id + world month)` → the same house holds the same
  thing for her and for a friend, zero messages; a trail's places come from its start door + month (`pickFor`). What
  she SAW, chose and won is her own save. A raid at a door is ONE `ctx.mp.event("secretsraid", { d: doorId })` — a
  friend in that town stages the same cruiser (nothing of theirs changes).
- **Hooks it uses (a line each, never a copy):** `ctx.law.addCharge` (ACCESSORY TO A RACKET (CARTOON)) +
  `addWarrant` (homes' BURGLARY when she'd sneaked in) + `clearHeat` (the favour); `ctx.react.did` (deeds:
  secretsTold / Reported / Tipped / Family / Cut / Raid) + react's `CHAT_EXTRA` (the Shmooze's line); careers'
  `has("mafia")`, `sideOf("lawyer")` + `addSp` (a DA-side lawyer's case — two lines added to `ctx.careers`);
  `ctx.phone.addPin` (🔦 What I've seen, order 61); `ctx.homes.typeOf / household / doors / livedIn`.
- **In the house** (landing 2): only through `ci/insides`' placement service on `ctx.homes` (a free footprint with
  clearance in a given room, stable for the door id; a shut doorway; a door-menu row) — secrets never edits
  `features/homes/`.
- **Off:** Dina's mode, abroad (`ctx.region`), the tutorial; the raid waits out Shabbos / Yom Tov; the lab needs
  `adultOk()` (react's 18+ gate, which follows buzz in the app).
- **Party parity:** finds are seeded (the same in a party); the raid is staged for a friend in that town; the choices
  and notes are hers.

## The corporate world (`features/corporate/`, roadmap 72 A, `ci/corporate`)

Companies, offices, the ladder, the ABA agency (the owner 2026-12-20; plan `3d/docs/next/ci-corporate.md`). → `ctx.corp`.
- **Data + rules are PURE** (`data.js`, `rules.js`; Node test `corporaterules`). A company is a row in `COMPANIES` (name, look,
  `ladder` of 5 rung names, `books` { income, costs, rep, staff, owes, wobble }, `boss`); `STAFF[co]` = its people by the hour;
  `CROOK` = corruption's numbers; `ABA` = the agency's paper. `rules.js`: `booksOf(row, day, fx)` (the seeded base by the world's
  day + her effects × `FADE`^days, never before they happened), `history(row, day, fx, n)` (oldest first — roadmap 68 prices
  this), `addEffect`, the ONE risk ledger (`heatOn` / `oddsOf` / `take`: heat grows per take and fades a point a played day;
  found = a clawback ≥ max(`min`, `claw` × all she took there in 30 days) and the slate wiped), notes / supervision / the stub's
  week, `clean` (a broken save = blank). The save is `lulu3dSave.corporate` (store `corporate`).
- **The API** (`index.js › ctx.corp`): `on` · `addCompany(row)` · `company(id)` / `companies()` · `books(co, day?)` ·
  `history(co, n)` · `job()` → { co, rung, title, onShift } · `desk(rt, co)` (a company's front-desk menu from ANY room's ✋) ·
  `addWork(co, rung, call)` (a played-work row for that company) · `effect(co, fx, why)` · `crooked(co, play)` · `enter(co, front)`.
  Events `corp:job` / `corp:shift` / `corp:work` / `corp:books` / `corp:caught` / `corp:note(s)` / `corp:supervision` / `corp:file` /
  `corp:chair`. Test knobs `ctx.corp.debug` { CF.force: { shut, desk, my, iv, again, roll, chair }, ST.force.hour, WK.force:
  { pick, fast }, AB.force: { pick, sup } }.
- **The ladder on the careers engine, from this folder** (`roles.js`): ONE role row `corp` put into careers' `ROLES` (+ its
  uniform into clothes' `PIECES`, `SWITCH.corp` into careers' switches) — nothing edited in `features/careers/`. Its `calls`,
  `ranks` and `home.name` are getters: the work and the rung names of the company she is in (`CUR.co`) / works for (`SAVE.job`,
  one company at a time). Its `home.hot` is none: the office's own front desk (`index.js › frontDesk`) runs the job rows
  through careers' `hire` / `startShift` / `quit` / `blocked` + `INDOOR.corp` (`work.js`), all in ONE menu with the agency's
  rows (golden rule 13). The interview: 3 of 4 questions seeded by the day, 2 good = hired, one try a real day (the
  receptionist says so). A call: { id, kind, emoji, name, min, max (the rung), at (a room spot), cast, who, ask, opts: [{ t, q,
  say, fx (the books), crook?, cal? / board? (what the drawn thing shows) }] }; a crooked opt is only offered with
  `SWITCH.crook`. `work.js` stages each kind: her seat behind the counter (the phone rings; a visitor walks up from the stairs;
  Mr. Gelt about his calendar), the board, the biller's desk, the meeting table (the staff borrowed from their routine and
  seated), the corner office's visitor chair; then `pushResult`, `endShift` pays (CAREER_DAY). `uniform.js` draws the lanyard
  + badge + portfolio (`career_corp` in clothes' `ACC_SHAPES`).
- **The door**: storefronts keeps Midwood's FIRST `office` fill front for corporate (`storefronts/data.js › CORP`, the
  namer in `assign.js` — its own sign with `ctx.corp.on`); `index.js › claimTick` claims it (once a second in Midwood),
  pins `midwood:corp_aba` (town-local `dlx/dlz`), `enterOffice` sets `CUR.co` and enters `corpOffice` (in heist's
  `TOWN_INTERIORS`); shut = `storefronts/hours.js › holyNow` (the door rattles + a line).
- **The room** (`room.js`, box-built like the Kollege's hall, `bakeBoxes` per group; the glass rooms' aluminium frames are
  separate meshes so the room camera fades them): `AT` = every spot; canvases the feature redraws through `rt.data`:
  `calScreen` (her monitor's calendar ← an opt's `cal`), `boardScreen` (THE CASE BOARD ← `aba.boardRows` + an opt's `board`
  mark), `deckScreen` (the meeting room's screen ← the books' history in the board meeting), `logo`, `plateSign` (LULU · CEO at
  rung 5). `HOOKS.build / tick` for the rest. **People by the hour** (`staff.js`): `slotOf(person, hour)`; a slot is at a spot
  (sit / type / phone / acts) or walks two spots or is `off`; seated people never play a whole-body gesture (they talk with
  their hands); `borrow` / `release` lend a person to a scene. `ST.force.hour` for tests.
- **The ABA agency** (`aba.js`, additive to roadmap 69): `careers:call` of role bt / bcba → a note owed (≤ 6 wait); the desk
  rows (hand in · the stub from Thursday, once a week, drawn, no coins · who's on the board); THE CASE BOARD's rows are the
  families of careers' technician (first names + family names), seeded by the world's week, her name in gold on her own;
  SUPERVISION (Dr. Lowenthal's ✋, once a real week, seated across the meeting table, two picks) → `ctx.careers.addSp(role, 1)`.
- **Rule 14** in the office: the file on the boss's desk (its numbers are the live books; the boss, if he's in, says so —
  staff who read it twice take a strike), the big chair (anyone may sit; Shaindy through the glass has a view).
- **The higher rungs** (landing 2): an opt's `board` moves the case board's magnets (Tuesday's column) + stamps a mark; the
  staff meeting / hiring move the office's mood today (`morale()`: −3 … +3 in `SAVE.n.mood` + `tried.mood`), said first by
  whoever she talks to; at rung 5 the plate reads LULU · CEO and the boss's `dayAlt` puts him at the meeting room's head ("the
  board": `ST.alt`); walking into the corner office while he's in → his bubble, once a visit (`HOOKS.tick`). A call with
  `run(rt, api)` stages itself (any room: ci/kumquat) — api { co, row, say, choose, effect, crooked, force } → "well" | "okay" |
  "bad" (anything else = Not now). `addWork` rows count from their rung up (`max` 9). The runner stops when the shift is
  gone (fired mid-shift).
- **More companies** (landing 3, `companies.js`, PURE): `MORE[id]` = { row, staff (a `crew()` of five: receptionist, a, b, c,
  boss — `dayAlt` for the boss), board(week) → { title, note, rows }, boardLine, calls }. They live in the Kugelman Building:
  storefronts' namer keeps the SECOND `office` front as `corporate2` (`CORP.midwood.tower` sign); `index.js › claimTower`
  claims it (no walk-in: `pickFloor` asks which floor through core/dialog — `TOWER.floors`), pins `midwood:corp_tower`. The
  room is dressed by `CUR.co` (`room.js › markOf`: a drawn mark a company — star / umbrella / building / cone / a monogram).
  A call's `staff` borrows that floor's person by id; an opt's `also` { co, fx } moves ANOTHER company's books (Nebech's claims
  desk → Gold Star's income). Rank-up lines follow her company (`CORP.L.promoted` wrapped in index.js). `SWITCH.more`.
- **Links** (`links.js`): City Hall's Permits window (`addWindowHook("permits", permits, 3, offer)` — rung ≥ 3, once a real week
  a company: `PERMIT[co]`, three picks → `owes` / rep); react's `CHAT_EXTRA` (`chatFor`: a line a week about her company by its
  rep; page one the week she was found out); `ctx.corp.contract({ town, by, kind, kick, crooked })` → Feldstein's books + a
  `kicked` flag (ci/careers-mayor's one call, guarded on their side). Test knobs `LK.force` { pick, again }.
- **Corruption** (landing 4; `SWITCH.crook`): a crooked opt (`crook: "pad" | "cook" | "kick"`) is offered only inside its
  real work; `crooked(co, play)` → `rules.take` (roll seeded by the take count + the day; `CF.force.roll`); not found = paid
  through careers' `payCareer` (CAREER_DAY); found = `FOUND[play.found]`'s person says it, the clawback (never below 0), a
  strike (pad 2, cook / kick 3 = fired), the play's charge (`BILLING FRAUD (PAPER)` registered on boot with its court lines,
  or careers' `BRIBERY`) through `ctx.law.addWarrant`, react's crooked deed, `n.caughtAt` (the Shmooze's page one). THE COUP
  (`coup_file`, rung 4, `play: "coup"`): no coins; `CROOK.coup.odds` (seeded; `CF.force.coup`) → rank 5 now, else strike 3
  (walked out) + the rep. `corporaterules` runs 20,000 takes (greedy → a loss; careful → "some").
- **Hooks for siblings**: `careers:contract` (ci/careers-mayor's event) → `links.contract`; `ctx.corp.contractor(town)` → { co,
  name } for the mayor's lines; `corp:promote { co, rung }` on a rung up (ci/kumquat moves her desk); a company row's `at()` → she
  is at its own place off the town grid (Kumquat Park on the highway) — read through careers' ONE hook `K.placeOk` in
  `engine.js › env()` (`town` = in a town OR at her company's place), set by corporate.
- **Two players, one office** (`share.js`): the room is in together's `SHARED` (`corpOffice` → the company: one copy a company,
  registered from our folder). Her work on HIS board rides on the room's existing scene-cast field — `def.shareCast` sends board
  CODES, never people (`cbt:<families mask>:<name>` while she's a technician here, `cbm:<fit|ok|push>` after her Tuesday pick);
  the friend's `def.castOf(who)` records a code and returns null (nothing drawn), `mergeBoard` lays them on the case board (her
  name on her families' other days, her Tuesday), redrawn when they change, gone 4 s after she stops sending. 0 new messages.
- **The glass at a table talk**: `room.js › glassOff(rt, on)` hides the glass rooms' panes + frames + bands while she works at
  the meeting table / the corner office's chair (work.js `placeHer`) and in supervision — the talk camera looked through a frame.
- **Clients + partners + trails**: player shops are CLIENTS, read only (`index.js › shopsNow`: `ctx.playershops.mine()` / `others()`
  in Midwood — the rent roll's last rows, the shopkeeper calls' `ask()`); the Shpilkis family's "investment" (`sh_partner`, a
  `launder` play → RACKETEERING (CARTOON); her own line when `ctx.careers.has("mafia")`; `companies.js › VIEW`); a call's `ask`
  may be a function. `ctx.corp.addFind({ id, co, spot, label, when({ co, hour, night }), run(rt, { co, night, seen }) })` puts a
  ✋ in a company's office for ci/secrets' trails (`seen` = the cleaner at night / staff by day), `officeDoor(co)` → the street
  door, `hour()`; event `corp:find`.
- **Not yet**: a shared world-wide company (one CEO, one books: the relay step in the plan), the bank's payroll / loan as real
  money, the Shpilkis family as a "partner", player shops as clients, ci/secrets' ledger trail to an office.


## Gelt Street careers + the crooked side (`features/finance/`, roadmap 74 D, `ci/finance`)

The jobs of the stock market and its crooked side (the owner 2026-12-21; plan `3d/docs/next/ci-finance.md`). → `ctx.finance`
{ on, names, spots(roomId), deskRoom(), jobs(), commission, debug }. Events `finance:job` / `finance:shift` / `finance:ticket` / `finance:case`.
- **THE BOILER ROOM** (`boiler.js`, landing 7): the broker's desk row "📞 The phones in the back" passes `o.boiler` to careers'
  `INDOOR.broker` → `boilerShift(rt, o, sh)` (the calls = the shift's calls, `pushResult` each). Events `finance:call` /
  `finance:bell` / `finance:bonus` { n, from, sold } (ci/highlife's seam) / `finance:party` { cost }. The lie = `CROOK.plays.boiler`.
- **`ctx.finance.commission`** (`commission.js`, for ci/ipo): `file(def)` → off (a row at Gittel's 📜 filing window), `case(def)` (a
  listed shop's caught fraud → law's charge, the subpoena, page one, the listing ban; no money), `banned(t)`, `open()`, `room()`.
- **Data + rules are PURE** (`data.js`, `rules.js`; Node test `financerules` from landing 5). `SWITCH` one key a landing; `NAMES`
  = every parody name in ONE place (agreed with ci/wallst + ci/stocks); `STANDIN` = the desk's spot map in the bank lobby; `CLIENTS`
  (NPCs, a grown-up's own money: `fit.what` × `fit.size` → q); `WHAT` / `SIZE` / `ASK`. `rules.js › ticketQ(client, what, size)` =
  the worse of the two halves. The save is `lulu3dSave.finance` (`clean`: a broken key = blank).
- **Roles from this folder** (`roles.js`, the corporate pattern): `BROKER` put into careers' `ROLES` (+ `CSWITCH.broker`, its
  uniform into clothes' `PIECES` — the drawn `career_fin` lanyard + ticker tape in `ACC_SHAPES`); `home.hot` is none: the desk
  (`index.js › desk`) runs careers' `hire` / `startShift` / `quit` / `blocked` + `INDOOR.broker`. A broker's `calls` ARE the
  clients (`id` = the client, `min` = the rank they start coming at).
- **Where the desks stand** (`index.js › deskAt / spots / deskRoom`): with ci/wallst's street on (`ctx.wallst.on` + enabled),
  `data.js › WROOMS` — Nickel & Dime Brokerage (`ctx.wallst.room("broker")`: broker + trader + analyst, a free corner beside
  Mendy's desk), Chutzpah Capital's floor (`fundFloor`: the fund), the Fairness Commission (`regulator`) — each with its own
  spot map + host (`HOSTS`: Mr. Feivish / Mr. Kessler / Inspector Gittel) and only its own jobs on the desk; with the street
  off, every job at `STANDIN` (heist's room `bank`). The names are ci/wallst's (`NAMES`, `FUND_NAME`, `AGENCY`). careers'
  `K.placeOk` is CHAINED (corporate's first): at a finance desk = at work. On `interior:enter` of that room:
  `stage.js › buildDesk` (code-built, `rt.add`), Mr. Feivish (`finHost`) while open, ONE hot `finDesk`. Not in a party game.
- **Staging** (`stage.js`, room-agnostic): `walkIn` (a person from the door to the client's chair, seated), `walkOut`, `seatHer`
  / `standHer`, `act`, THE SHEET (`#finSheet`, a 256 × 340 canvas drawn by the caller: `paper` / `line` / `stamp`; `hideSheet`
  beats a pending show). `STG.fast` for tests.
- **The broker** (`broker.js`): `serve(rt, client, S, o)` → q: the hello, ONE question (`ASK`; the answer that tells her what
  they need carries `key` → ✔ on the sheet), WHAT, HOW MUCH (dialog choices; the sheet fills as she picks), signed (a stamp),
  the client's gesture + line, walks out. `INDOOR.broker` seats her and serves the shift's calls; careers pays at the end.
  The licence (`index.js › licence`) = `serve` with a mock client seeded by the day; `well` → `hire("broker", "exam")`.
  Test knobs `ctx.finance.debug` { F.force: { desk, my, exam, badge, audition, shut, hour, again }, BK.force.pick, TR.force.shout,
  AN.force.rate, STG.fast }. The desk's rows are `index.js › JOBS` (role row + its way in: licence / badge / audition).
- **Every runner sets careers' `K.indoor`** while it runs (careers' hud ends an indoor shift found outside its runner).
- **The trader** (`trader.js`, landing 2): `listing()` = `ctx.stocks.tickers()` + `quote()` (guarded; `FALLBACK` without it).
  An order = `ORDERS[call.id]` on a ticker seeded by the call; its tape = `rules.js › wiggle(base, seed, k)` (a smooth seeded
  wander inside ±`TAPE.swing` around TODAY's quote — it never reads ahead of ci/stocks' tape, so it tells nothing about
  tomorrow); the seed is re-rolled until `fillable` (a well price within the order's ticks). `runOrder` = `rt.runMode` + the
  `#finShout` button (P.interact or a tap); `shoutQ(side, limit, price, base)`. Event `finance:order`.
- **The analyst** (`analyst.js`, landing 2): `covered()` = ctx.stocks tickers whose `co` has `ctx.corp.books` + a `VISIT` row;
  `report(rt, co, S, o)`: the visitor walks in, THE BOOKS on the sheet (`books` + `history(co, 7)`), one question
  (`answer`: a hint from the margin / the income trend / the reputation), BUY / HOLD / SELL → `rateQ(mine, fairRating(books,
  hist))`; the call → `SAVE.calls` { co, t, r, p (today's quote), d }. `judgeCalls()` at the next shift (≥ `RATE.judgeDays`):
  `judge(r, p0, p1)` → the boss's line + `addSp("analyst", 1)` when right. Event `finance:report`.
- **The fund** (`fund.js`, landing 3): `SAVE.fund` { aum (NPC paper), nav0, hi, w (weights), base (each ticker's price when
  set), q (the last letter's quarter) }; `nav()` = `rules.js › navOf(f, quote)` (the high mark follows it up); calls `f_meet`
  (weights: the covered company with the best `bookScore` / spread / all on the ticker that moved most today — `setWeights`
  re-bases so re-weighting makes and loses nothing), `f_investor` (`wantsOut` → a redemption, else a pitch; the paper's aum
  moves), `f_letter` (once a `quarterOf`; else a meeting). Rank 5 = "Lulu Kapital". Event `finance:fund`. Knobs `FUND.force
  { pick, out, letter }`. Way in: `index.js › fundJoin` (rank ≥ `FUND_IN.rank` in broker / trader / analyst, or the seat).
- **The regulator** (`regulator.js`, landing 4; `public: true` in careers): `rules.js › buildCase(seed, listing)` → a pattern +
  four tape lines on a real ticker, the funny line `k` (−1 clean); `findQ` / `knockQ` / `worse`. `runCase` draws the case file,
  asks for the line, then the suspect walks up (THE KNOCK). `RG.hooks.knockOpts(c, sus)` → extra rows [{ label, run(rt, c, sus,
  D) → q }] (landing 5's envelope). Event `finance:case`. Knob `RG.force.pick`. The exam: `index.js › regExam`.
- **The crooked side** (`crook.js`, landing 5; `SWITCH.crook`): `offered(play)` (the switch + her rank in the play's role ≥
  `CROOK.from`), `offer(rt, play, who, ask, [honest, crooked], D)` (a person asks inside the work; `CR.force.take`), `crooked(rt,
  play, D, { pay, noPay })` → `rules.js › take(S, play, now, roll, pay)` (ONE ledger: `heatOn` / `oddsOf` / `takenSince`; roll
  seeded by the take count + the day, `CR.force.roll`): not found → `payCareer` (inside CAREER_DAY); found → `found()`: `FOUND`'s
  person, Mr. Shmeer (`CR.force.shmeer / shmeerRoll`), the clawback (≤ the wallet), careers' `strike(P.role, P.strike)`,
  `S.ban` (the desk refuses a broker / trader shift), `ctx.law.addWarrant`, `ctx.react.did("financeCrooked")`, a 📱 text
  (the subpoena), `S.n.caughtAt` → `chatFin` (react's `CHAT_EXTRA`: page one for 7 days). Where each is offered: broker.js
  (after a signed ticket, once a shift: churn for the quiet clients, front for a big order), trader.js (before order 1:
  pump), analyst.js (after the visit: insider + `ctx.stocks.know(t, "finance:tip")`), regulator.js (`RG.hooks.knockOpts`:
  the envelope), fund.js (a redemption → `ponziStart`; every fund shift opens with `ponziWeek` while one runs: `ponziEnds`
  → chained, else keep / wind down; the meeting → `washRun` when `washOffered()`). `stocks:trade` with `knew` → an insider
  take (`noPay`: the market paid). Charges registered on boot (`law.addCharge` + `court` lines). Events `finance:crook` /
  `finance:caught`. Node test `financerules` (the long run), played `finance5`.
- **The connections** (`links.js`, landing 6; `SWITCH.links`): `careers:call` { role: "advisor" } → once a real day
  `ctx.stocks.know(LINKS.brief.t, "finance:brief")` + `S.pend` { t, pct, why, d }; `settle()` on `stocks:open` (or boot on a
  later played day) → `ctx.stocks.move(t, pct, why, { src: "finance" })`. The guru: `careers/guru.js › ROW.hi.push(LINKS.guru)`
  (additive, from our folder). `movers(list)` → today's top 3 by |`quote().change`| (regulator.js builds its cases on them).
- **`quietIn: true`** on every row: the shift opens on a drawn sheet with a person (no clock-in toast on top of it).

## Robbery (`features/robbery/`, roadmap 73, `ci/robbery`)

Free-world crime — rob places and people — as ONE thin layer over the crime the game already has (heist, crime, partners,
underworld, law, homes, shops' lift, secrets, careers' family). Plan + the connection map (what it reads / gives back,
through which hook): `3d/docs/next/ci-robbery.md`. `ctx.rob { live, status(), statusName(), statusInputs(), hot, wash(rate,
who), till(place, key), debug }`; events `rob:job { place, town, way, take, seen, caught, at }` (careers' cop / DA / judge /
reporter may read it for NPC cases) · `rob:pocket` · `rob:wash` · `rob:seized`; stats `robJobs`, `robJobsSeen`,
`robPockets`, `robWashed`.

- **Gates**: `SWITCH.on` (`?robbery=0|1`; a test page only with `&enable=…robbery`) + `ctx.enabled("robbery")` + US (`ctx.region`, a town's `region`) + not Dina's mode / the tutorial + never on Shabbos / Yom Tov
  (seasons' day). A job never starts mid-chase, as a fugitive or in a party game (`free()`).
- **A till in a room** (`till.js`): data rows `TILL[place] = { room (interior id), keeper (the room's person id), float,
  curve [[hour, coins]], refill }`. On `interior:enter` for that room it adds a register (box-built, a drawer that slides)
  and ONE hot `robTill` to the live runtime (`interiors/engine.js › current()`, `rt.hot`) — the shop's own file is not
  touched. The ✋ asks (rule 13): case · sneak · talk · note · not now. The camera frames the register through the room's
  own `rt.useShot`. The sneak turns the keeper's back by wrapping his `post` for the beat. Seen → the cop on the beat
  outside (`copOutside(charges)` → `ctx.foot.startChase` as she steps out, shops' lift pattern).
- **A pocket on the street** (`pocket.js`): one ambient foot spot; `ctx.homes.pedNear(x, z, r, ok)` (homes/crowd.js ›
  `crowdMark`: the nearest crowd person `ok` accepts, as a handle — `say`, `face`, `flee`, `stop`) — the crowd stays
  instanced. Offered only from behind a markable grown-up (`rules.js › markable`), never within 30 m of a shul / shtiebel /
  yeshiva / kollel / mikvah (`ctx.town.spot`). A person she robbed knows her for the rest of the visit.
- **Money**: every take → `S.hot` (NO cap — golden rule 14: a fat purse is heavy, `RISK.heavy` per 100 hot, and a load over `HOT.load` washes at `HOT.taper` of the rate, `rules.js › washed`), never the wallet. `law:booked` seizes it. Velvel's shack offers "🧾 Wash
  the hot money" through `ctx.underworld.velvelRow({ id, label(), act(D) })` (underworld/mechanic.js › ROWS — any feature
  can add a row there).
- **Risk** (`rules.js › riskOf`): the way's base + the place's memory (`alertAfter` / `alertNow`, calms per real day) +
  `RISK.status` × the ladder + witnesses in the room + the mayor's patrol lever (`ctx.policy.here("patrol")`) − a lookout
  (L4). Seen → `ctx.law.addWanted([charge])` (a warrant until a judge), `ctx.underworld.addHeat`, `ctx.react.did(...)` with
  the room's witnesses.
- **The ladder** (`status()`): 0–5 from underworld heat, law's open warrants, robbery jobs seen in the last 14 real days,
  react's crooked (precinct / street). One number for everyone to read.
- **Court**: the four charges' lines + weights are spliced into law's tables at boot (`data.js › COURT`, like shops'
  SHOPLIFTING).
- **The coin rule** (golden rule 5 › Corruption may pay): `rules.js › simulate` runs thousands of careers; test
  `robberyrules` proves one careful job may pay a little, a farm (every 2 or 10 minutes) and the same tills every day lose,
  and no job's clean take beats an honest hour (150).
- **L5a — the big street jobs** (`atm.js`, `truck.js`, `streettill.js`, helpers `kit.js`): 🚚 the ARMOURED TRUCK's round
  (`rules.js › roundDay(town, dayNum)`: `TRUCK.days` weekdays a week, seeded by the town + the week — the world's schedule;
  it pulls up in the world clock's morning when she's near the bank, at the nearest free stretch of parking lane
  (`kerbBy`, town/plan.js' streets — a no-parking zone too), a guard walking sacks in; `S.truckDay` = this round came);
  🏧 the ATM's service hatch (a second ✋ at useit's machine's side; `atmNow(town, day, hour, { robbed, truckHit })` = the
  last round's fill drained by the hour — robbed or the truck hit → empty until the next round; Velvel's row sells the
  made-up "service key"; the camera = a warrant always); 🛒 the makolet's till on the street (shops' counter keeper,
  found by name `ShopKeeper_makolet` — `TILL.makolet`, the room-till ways on the street dialog). The bank's memory
  `bank@<town>` is shared by the envelope, the ATM and the truck (the next round brings a second guard). `copOutside(charges,
  { fast })` — the cop sooner and closer. `rob:job.way` gains `atm` · `truck`; `place` is `<place>@<town>` (bank@midwood,
  makolet@lakewood…).
- **L5b** (`cage.js`, `links.js`): 🎰 the casino cage — on `interior:enter` "casino" two hots beside casino's own "💵 The cage"
  (`robCage` the side door, `robChips` the window); `rules.js › countNight(dn)` (one Mon–Thu night a week) + `cageNow`; the
  place `cage@jfk` forgets at `CAGE.forget` (slower than a shop: `alertNow(rec, now, calm)` takes the rate); chips wash at
  `CAGE.chips.rate` unless the eye calls it in (`seize` + a warrant). ☂️ `rob:job` with a take at a shop → `ctx.corp.effect("nebech",
  { costs })`; in HER player shop (playershops/room.js › `ROOM.cur.mode === "owner"`) a hot `robClaim` → `rules.js › claimRisk(claims)`
  (her claims fade over `CLAIM.memory` days) — a clean cheque or INSURANCE FRAUD. 🏦 `heist:job` escaped / busted → `bank@<town>`
  alert (heist's pay + cooldown untouched).
- **L5c** (`news.js`, `rings.js`): 📰 two react world rows (`ctx.react.addWorld` → connect): `robBlotter` (the pizza man, while
  `S.news` — her latest big or seen job, `BLOTTER.days`) and `robBlotterDesk` (status ≥ 3). 👮 two rows pushed into careers' cop
  call table at boot (`roles/index.js › ROLES.cop.calls`, guarded, by id): `robTill` (min 1), `robTruck` (min 4 — the detective);
  their `ask` is a getter (the victim describes HER while `S.news`). 🔦 `secrets:robbed` → `S.grudge` → after `RINGS.after` s on
  foot in that town the cousin walks up (family.js' collector pattern): give back × `RINGS.extra` (hot purse first, then her
  wallet), run, or the Shmooze bluff; `ctx.secrets.remember(key)`; event `rob:ring { key, took }`.
- **Seams left**: Gelt Street (manhattan / wallst, switched off) — a truck route / a bank tower there = a `TRUCK`-like row + a
  `roundDay` of its own when they open; `ctx.stocks` listens to `rob:job` (its `place` is `<place>@<town>`).
  Roadmap 77 (big money gets a use — the jet, suites, deals): `rob:job.take` says how big a job was; a place there can wash a big
  hot take with `ctx.rob.wash(rate, who)` (the purse → clean coins at its rate, `rob:wash` emitted) — the seam, nothing built.

## Manhattan (`features/manhattan/`, roadmap 74 A, `ci/tunnel`)

The plan + the names: `3d/docs/next/ci-manhattan.md`. Switch `data.js › SWITCH` (OFF until the drive in, the ground and
the drive out are green; `?manhattan=1`). **Manhattan is a stand-alone town on the town engine** (`towns/manhattan.js`,
`region: "us"`, NOT a `ROUTE` stop: the Cruise order and every friend's lap are untouched) at its own far origin
(5200, −9800), reached through two tubes whose insides look the same on both sides, so the world is traded INSIDE them.
- **The mouths on the lap** (`mouth.js`): A, the Dead Battery Tunnel at lap 4,850 (in heading +s), B, the Hollandaise
  Tunnel at 11,100 (in heading −s), right side, every lap. Each in its own frame u = (s − lap) × dir: a slip road off the
  shoulder (u −60 … 20, out to d 50), the approach at d 50, the toll plaza (u 30 … 85: canopy, booths with their
  collectors, an arm + a light per inbound lane), the portal in a grassy berm and a 205 m tube stub alongside the highway.
  The ground is a pure `paved()` function; the walls are colliders added to whichever highway chunk their s falls in; the
  meshes are one group per copy built within ~900 m of her and dropped past it or in a town (`tickMouths`).
- **The tubes** (`tube.js`): `buildTube({ len, P(t, r), style, berm, sign })` — tiles, trim, lamps, the portal's board,
  a dark far cap; ≤ 5 draws, the same model at the lap's stub (along the curving lap: P = highway.point) and in town
  (straight: `inside.js › PATHS`).
- **The swap** (`swap.js`): ahead of it, from the plaza on, `ctx.town.prebuildFar("manhattan", 4)` builds the town a few ms
  a frame (town engine: a stand-alone town built in slices, `S.far`, taken by `enterTown`). Heading in past `swapT` (40 m)
  of a lap tube → `ctx.town.enter({ town, at, speed })` at the matching town-tube depth (T0 − t), lateral flipped, her
  heading offset carried; `ctx.cam.carry(ox, oz, nx, nz, dyaw, yaw0)` (core/camera.js) moves the picture rigidly — no cut,
  no glide. Out: deeper than 430 m into a town tube, heading out → `ctx.town.leave("warp")`, `world.prebuild` round the
  lap copy (the same lap she came in on: `SWAP.last`), placed in its stub the same way.
- **The toll** (`toll.js`): inbound only, 8 coins (`buyExtra("toll", "manhattan")`, a sink); stop at a booth → the arm
  lifts, it drops behind her; no money → it stays down; driving through a closed arm snaps it up. Shabbos / Yom Tov
  (`holyNow`): dark booths, arms up. **The crooked roads** (`crooked.js`, save `store("manhattan")`: `marks` = how well the
  booths know her car): a puppet plaza car pays in the middle lane now and then — tailgate it (70 %: the camera, a
  `📬 Toll evasion` line on City Hall's ledger, `ctx.cityhall.tax.addLine("fine", …)`, 5 × the toll, + a mark); the
  Easy-Peasy lane (the outer one) reads `ctx.manhattan.pass` rolling (`own`: billed by mail; `borrowed`: 20 % a use it's
  reported → a mark + `ctx.law.callIn`); a honk while stopped at a closed booth = a talk (35 %; no → a mark; ≥ 2 marks
  nobody listens); running the arm → the notice + the call-in. `CROOK.force` / `TOLLS.force` for tests.
- **Not a shortcut** (the owner: "almost like not a shortcut — same idea as irl"): the town tubes run 1,030 m from their
  portals to the swap points; at the legal speeds (`GRID.legal`: approach 35, tubes 40, town 25, the highway 70 mph) the
  way through Manhattan takes ≥ the highway between the mouths (`manhattantoll` sums it from the real geometry).
- **Inside** (`inside.js`, into `ctx.manhattan.root()` on `town:enter`): the two tubes, site hoardings round unclaimed lots,
  Kugel Green's paving, Broadway's Midtown barricade, the Times Square block's fence + board, Dead Battery Park's board.
- **The lots** (`data.js › LOTS` = the engine's own empty lots, `uses lot*` in the town def; test `manhattanground` keeps
  them in step): `ctx.manhattan.plots()` → `{ id, kind, x, z, w, d, x0…z1, door, facing, street, owner, claim, release,
  world() }` (town-local, world = origin + local); `kerbs()`; `root()`; events `manhattan:built` / `manhattan:gone` /
  `manhattan:claim` / `manhattan:toll` / `manhattan:tunnel`.
- **Town engine additions** (all additive): `ctx.town.prebuildFar(id, ms)` / `dropFar()` / `far()`; `def.skylineH`
  (a tall city's skyline heights, landmarks.js); exitbuild skips a town with no `highway` (no interchange).
- Tests: `manhattan` (the contract), `manhattanground` (the ground, the lots vs the engine, the budget, pictures),
  `manhattandrive` (toll → tube → swap in → swap out at B → the slip → the highway), `manhattantoll` (the Map, the boards,
  Dina, not a shortcut, tailgate / broke + talk / run the arm / a reported pass / Shabbos).
- **L2** — 🥖 the bakery is a `TILL` row (same room as pizza; `TILL[place].lines` overrides a keeper line). 🌙 After hours
  (`breakin.js`): `ctx.storefronts.breakIn.onEnter(rt, info)` puts the register (`till.js › buildRegister(rt, at)`) on the
  dark counter + ✋ `robDrawer` (quiet: `BREAKIN.quiet` + status may trip `breakIn.alarm("drawer")`; 🔨 the cash box always
  does); the drawer is `rules.js › drawerOf(shop@town, day)`, once a shop a day; the door, the alarm and the cop stay
  storefronts'. 🚓 Caught as a scene (`caught.js`): foot's `ctx.foot.onCaught(fn(charges, chase) → promise)` (added for
  this, in foot/index.js › `caught()`: the cop holds still while it plays; `{ to: "run", secs }` shakes him off (`chase.holdT`)
  · `{ to: "free", line }` → `lostCop` · `{ to: "arrest", charges }` → law's arrest) — only for her jobs' charges (`mine`);
  bribe = `ctx.underworld.bustOffer()` (null → an honest cop: BRIBING on the sheet), talk = the hot purse seized, quietly =
  the arrest; `rob:caught { pick, charges }`. 💼 The fat envelope (`envelope.js`): a `spawnPerson("npcMan")` out of the
  town's `bank` spot, once a played day (`S.envelopeDay`, the storefronts clock, 13:30–15:30, not Sundays), walking
  `ENVELOPE.path` m; a `first` foot spot only from behind; the teller roll is a warrant; the bank remembers her like a till's
  shop (`bank@town` in `S.places`). 👛 The dropped-wallet bit (`pocket.js › con(m)`): the ✋ behind a passer-by now asks
  (lift · the wallet bit · not now). The sim (`simulate({ way: con | breakin | envelope, caught: quiet | talk | run, door,
  till })`) covers them all; the envelope's place is the world's clock (once a day at most).
- **L3** — 🥖 the bluff (`pocket.js › mug(m)`, the street menu's third row; `MUG`): face to face, always seen; handed over →
  maybe called in (`MUG.report` → `copOutside`), or `rules.js › mugNo` = laugh · run · bonk her. 🧤 A parked car's glovebox
  (`street.js`): town's `PK.live` (features/town/parked.js — cars lifted out of the merge as she walks up; they live in the
  TOWN's frame: `plan.js › toWorld / wH`); the ✋ at the car's back end (the HOTWIRE stays foot's at the door), once a car a
  visit; the alarm is town's `sfx.alarm`. 📦 Parcels (`street.js`): `rules.js › parcelOf(doorId, day)` (`PORCH.share` of the
  lived-in doors, `ctx.homes.doors()`), never where `ctx.homes.household(id).cast` has a child, drawn as a box within
  `PORCH.near`; the doorbell camera = a warrant (no chase). 🔓 `homes:forced` → `record({ quiet: true })` (her record +
  `rob:job` only — no heat / react / warrant of ours; `rob:job.noticed` stays true so careers doesn't count it twice; a job's
  alarm is `rob:job.alarm`).
- **L4** — 🐟 the family (`family.js`, only through `ctx.careers.family`): index.js got three small seams — `PRE` (fns(o)
  before `record` writes a job: the Capo's plan multiplies / cuts the take; a freelancer's job on `turf()` sets
  `o.noticed = true` — careers won't count it twice — and queues the collector), `ESCAPE` (fns(charges) → true = no cop on
  the beat: the Capo's driver within 30 s of the plan's job, or partners' `cover("robbery")`) and `PIN` (rows in the 📱 pin,
  a `<button data-rb>` each: the Capo's `offer()` → `took(kind)` → `S.fam.plan`, Aunt Frumie's `fence()`); `RISK_MOD.crew`
  lowers `riskNow`. The collector = a `spawnPerson` in a tracksuit, ONE dialog (pay · pay + `fence()` the rest · refuse →
  `noticed()`); `FAM.refuseMax` refusals → the nephews empty the hot purse. Everything comes out of `S.hot`, never the
  wallet. 👀 The lookout: `ctx.partners.lookout()` (partners' own accessor) → `RISK.lookout` in `riskOf`.
- **Not yet** (L5, the plan): the makolet / gas kiosk (street tills), the armoured truck / ATM / casino cage, the bank again,
  Nebech Mutual's claims, the Shmooze's blotter, the NPC cases. The arcade's office is left out (a children's place).

## The stock market (`features/stocks/`, roadmap 74 C + 68, `ci/stocks`)

The market itself → `ctx.stocks` (plan + THE API CONTRACT: `3d/docs/next/ci-stocks.md` §1 — ci/wallst's exchange and
ci/finance's careers + crooked side build on it). `data.js` (listings, tape, fees, limits, caps, the broker's lines; SWITCH),
`rules.js` PURE (Node test `stocksrules`): `walk(seed, n)` = a unit random walk at step n by the Brownian midpoint
construction (22 hashes, nothing stored); `priceAt(row, T, events)` = p0 × exp(tape − ½σ²n + her events squashed into
±CAP.total); `clampMove`, `buyCost` / `sellGot` (spread + commission, rounded for the house), `hoursAt`. `index.js`: the save
`lulu3dSave.stocks` (her events by ticker, `know` marks, her tape, holdings real + practice, today's counters), `move()` as
the ONE channel other features change a price through (never set). Readers answer with real shapes while OFF.
`buy` / `sell` (`opts.practice`, `opts.dry` = the first press) check in order: off · dina · ticker · account · adult ·
closed · size; NO caps (golden rule 14): `rules.fill` walks the order through the ticker's DEPTH (buy side = the offers she ate, sell side = the bids she hit — `S.px[t].b / .s`, fading; separate so a climb she made never pays her way out), `price` = the average filled price, `deep` = past the float; then the coins; the real wallet moves
through `wallet.spend` / `add` (+ `flushShared`), the save at once (`saveNow`). `broker.js` = Mendy's conversation on ANY
`rt` ({ say, choose }: an interiors room, or core/dialog from 📱; `ST.FORCE` = scripted picks); `phone.js` = the pinned
row (`addPin` id "stocks"); `hooks.js` = the world's events → `move()` + the bell. Tests: `stocksrules` (Node sim),
`stocks` (played; `STOCKS_PICS=1` → `3d/docs/qa/stocks-*.png`).
A NATURAL MARKET (2026-12-21): `rules.stateAt(row, T, evs)` → { price, era, dead } = the listing's start price
(`eraAt`: busts from `yearEvents` end an era; dark `LIFE.dark`, then a new listing) × the tape since it listed × growth
(`mu` + `lifeComp`) × the year's booms / crashes × the dividends paid out (`exDates`) × her news (`eventLog`: `NEWS.now` at
once, the rest over `NEWS.lagDays`). Holdings carry `era` (an old era = 💀, worth 0, thrown out for 0) and `divAt` (`settle`
pays `divsBetween` × n before every trade, on 📱 render and once a minute; `stocks:dividend`). No `ctx.adult` gate.

## Going public (`features/ipo/` + `server/stocks.mjs` v2, roadmap 77 A, `ci/ipo`)

Plan, the full coin ledger and the rule-5 argument: `3d/docs/next/ci-ipo.md`. Three layers that share ONE pure module:
- **`features/ipo/rules.js` (pure)** — `cleanMargin` (the auditor: related parties + the 20 % one-buyer rule), `multOf`,
  `demand` (three pitches → d), `offering`, `escrow` / `streamWeek` (a quarter at once, the rest over 26 × d × cook
  weeks, each week scaled by real margin ÷ the listing's, ≤ 1), `results` (weekly F + the pitch premium π), `quote` (F × π ×
  stage 1's fair tape seeded "P:<ticker>" × `flowMult` (shared fading pressure through stage 1's `impact`, ±25 %) ×
  `fadeMult` (pumps, raised dividends)), `fillOrder` (stage 1's `fill` on depth 800), `fadeHeat` / `lookOdds` / `looks`
  (seeded by ticker + day), `restitution`, `divCut`. Every number in `data.js › IPO`.
- **The relay (`server/stocks.mjs`, kill switch `WORLD.stocks`)** — tables `stock_list` (+ `s` = the listing's JSON),
  `stock_hold` (+ `lost`, `acc`), `stock_books`, `stock_cust`, `stock_due`, `stock_case`, `stock_kv` (the Fund, bans,
  debts). Everything time-based is LAZY: `settle(row, now)` runs results weeks, escrow weeks, the Commission's daily look,
  "the shop is gone → delisted" whenever a listing is read (board, mine, an order, a sale). `onSale` is called by
  `shops.mjs` at each real sale (`opts.onSale` — wired in `mp-worker.js` + `local-relay.js`): it books the sale and returns
  the float's dividend + any debt, which shops.mjs takes out of the till share. `stockShopLinks(q)` = the shop links
  (`shopsOf`, `shelfOf`, `tillTake`) both relays share. Coins never move player → player through a trade: the float is
  the counterparty; what the relay owes a player sits in `stock_due` until `POST /stocks/collect`.
- **The client (`features/ipo/`, `SWITCH.on` OFF, `?ipo=1`)** — `net.js` (the relay: probe, board ≤ 1/min, mine, audit,
  list, order with a request id, move, collect; quiet when off / unreachable / Dina / a ?test page without `&mpurl=`);
  `road.js` = the conversations on ANY rt (`RD.force` scripted answers, `RD.quiet`): `commission` (Inspector Gittel,
  Window 3 — Form G-1 80, the auditor or the nephew; banned → Mr. Pinsky the consultant), `audit` (at HER counter: the
  relay's books on the sheet, the nephew's ×1.3 / ×1.6), `lawyer` (Reb Feivel, 150, the risks), `kessler` (how much to
  sell, the cousin's rumour, three pitches, the lock-up, a ticker from `data.js › TICKERS` — no free text — THE BELL →
  `/stocks/list`, the bell money collected, `ctx.mp.event("ipobell")`); `index.js` = the people as ci/wallst desks
  (`addDesk("regulator", ipoWindow @ counter / ipoLawyer @ bench)`, `addDesk("exchange", ipoKessler)`), the auditor in her
  shop through `ctx.playershops.addRoomHook` (additive), the 📱 pin "🔔 Going public" (her listing + moves, two presses;
  what's due → Collect; players' shops with Buy 1 / Buy 5 / Sell), letters from `poll()` (the subpoena + `ctx.law.addWarrant`
  with ci/finance's registered charges, the board's letter, the activist, a breach, a holder made whole), and
  `ctx.ipo.rows()` which ci/stocks' `board()` appends (`player: true`) so ci/wallst's big board shows them. Tests `ipo`
  (the road on scripted people against the local relay + a caught cooked listing; `IPO_PICS=1` → `3d/docs/qa/ipo-phone-*`)
  and `ipomp` (two pages: one price, he buys from the float, her real sales pay HIS dividend, a week of escrow).

## Gelt Street (`features/wallst/`, roadmap 74 B, `ci/wallst`)

What stands on ci/tunnel's lower-Manhattan lots (`ctx.manhattan.plots()`) and who walks there; four sessions build row 74
(A `manhattan` the way there + the lots · B `wallst` · C `stocks` the market · D `finance` careers + crooks).

- **Files.** `data.js` (THE SWITCH, `MKT` the market's hours, `ROOMS` / `NAMES`, `CARTS`, `L` lines) · `clock.js` (the
  market's day, THE BELL, THE BOARD) · `kit.js` (the room kit: `kit` / `shell` / `sign` / `redraw` / `crowd` / `standPose`)
  · `exchange.js` (the trading floor) · `rooms.js` (the brokerage, the fund's lobby + floor, the regulator, the bank tower)
  · `hooks.js` (what the others plug in) · `who.js` (who she is, to the street) · `index.js` (`ctx.wallst`).
- **Rooms** are interiors on the engine (`defineInterior`), box-built and baked per group like Kumquat's (`bakeBoxes`), one
  shared copy for everyone (`together/rooms.js › SHARED → "wallst"`). Each has one thing that MOVES (the `alive` rule): the
  ticker tape (a long strip sliding behind the side walls) + the swinging bell, the brokerage's fan, the fund's sculpture,
  the fund floor's clacker, the regulator's fan, the bank's revolving door. Room keys: `exchange · broker · fund ·
  fundFloor · regulator · bank`; ids `wallstExchange …`. `ctx.wallst.enter(key, door)` walks her in from the street
  (`ctx.foot.handoff`, the soft step in); the fund's lobby → its floor swaps rooms by wrapping the lobby's `exit`.
- **The clock.** `bell(T)` is a pure function of the WORLD's hour (`storefronts/hours.js › worldNow`: online every friend
  has the sky's clock, so everyone on the floor hears the same bell, 0 messages): `{ open, ring: "open"|"close"|null,
  phase: pre|open|lunch|after|night|shut, inH }`. 9 open, 5 close (`MKT`, ci/stocks' hours), shut on Shabbos / Yom Tov
  (`holyNow`). If ci/stocks gives `ctx.stocks.open()`, it decides open/closed. `busy()` = how full the floor is by phase.
- **The board.** `board()` reads ci/stocks' contract while `ctx.stocks.on` (`board().rows` `{ t, short, price, change }`
  — `change` a fraction; else `tickers()` + `quote(t)`) → `{ live: true, rows: [{ sym, name, price, chg (%) }] }`; with no ctx.stocks it is a
  seeded PRACTICE board of the game's own companies (the day + the half-hour, the same on every screen), labelled
  PRACTICE on the wall — never invented numbers once C is on. The floor redraws the board + tape only when `key` changes.
- **The floor's crowd.** ~35 traders round five booths + the gallery's tour group + two phone clerks, all instanced
  (`kit.crowd`: homes' `SkinRig` with its thin far figure where the device can run it, else `Rig`; past `EX.lod` m homes'
  70-triangle `LodCrowd`) — how many by `busy()`, arms up when it's loud, a burst at the bell, drifting out after the close.
  Only the people she talks to are Persons (Klinger, Mrs. Edelstein, Zalman the floor guard). Budget: ≈ 99 k triangles, 40 draws.
- **Hooks** (`hooks.js`; `room` = a key above): `addDesk(room, { id, label, spot?|x,z, r?, who?, enabled?, action(rt) })`
  — a ✋ at a named spot (`spots(room)`: e.g. `broker.desk`, `fundFloor.desk1…3 / corner`, `regulator.counter`,
  `bank.desk`); a `broker` desk replaces the empty chair · `addRoomHook(room, fn(rt))` more business after the build ·
  `gate(room, fn(rt) → { ok, line } | null)` who gets past the fund's receptionist (the first answer wins) ·
  `addStand(fn(spot))` something more on the kerb (the street landing). Events: `wallst:enter { room, who }`,
  `wallst:bell { ring }`, `wallst:upstairs { room }`.
- **The boiler room** (`boiler.js`, key `boiler` → `wallstBoiler`, door: the side door on the brokerage lot's front).
  `SPOTS.boiler` = { desks: 12 chairs (sit facing +z), desk, bell, board, speech, office, door }; `ctx.wallst.boiler.board(rows)`
  redraws the sales board ([[name, n], …]), `ring()` swings its bell. ci/finance plays its job there via addDesk / addRoomHook.
- **The exchange's look** (landing 3): `BOARD` stands on brass legs at z −1.6 (the room camera looks down — a board up high
  was a dark strip at the top of the picture); the posts' screen crowns are ONE merged open cylinder mesh on one canvas
  (a band per post: its number + three of the board's rows), redrawn with the board. Test `wallst` checks every trader's
  root up-vector + body bend ≤ 3° at the open, the bell, lunch and the drift out.
- **Lines.** Parody names + our own looks only (no real exchange, company, bank, paper, logo or person; no real prices);
  every sign that could read as advice says it isn't; Dina's mode gets nothing; no pop-ups (lines people say).
- **The street** (landing 2: `street.js` builds, `outside.js` wires). On `manhattan:built` → `buildStreet(root)`: each of
  our lots (`LOT_ROOM`: exchange · brokerage · fund · regulator · bank) is `claim("wallst")`-ed and gets a code-built
  building in the lot's FRAME (`frame(P)`: `f` = out to the street, `u` along the front; `fbox` / `fsign` / `fwindows`) on
  three `Geo`s — static (vertex colours), glass (lit at night), signs (one canvas atlas) — ≈ 3 k triangles for the lot;
  the plaza gets the Stubborn Goat; each kerb in `CART_AT` a cart; `addStand` fns fill the free kerbs. Colliders: circles
  round each footprint through `ctx.town.addCollider`. The ✋ spots are registered at boot and answer `pos()` only while
  she's in Manhattan: five doors (`walkIn` while `doorsOpen()` — 7 am – 9 pm, never Shabbos / Yom Tov; else the door's
  line), six carts (`buyAt`: core/dialog's choose → `garage/buy.js › buyExtra("food", "wallst:<id>")` + a perk; the
  Shmooze's `paperLine()` reads the board), the goat. People: `STREET.walkers()` (48, seeded lanes on Gelt St's two
  sidewalks, Broke St's, Broadway's) → `walkerAt(w, t, bell)` a PURE function of the shared clock (how many by `busy()`,
  morning east into the money, after the close west back out) drawn on `kit.crowd` (skinned + thin far figure past 22 m);
  the lunch line at the knish cart; vendors are Persons (packed away at night / Shabbos); a passer-by within 5 m greets
  who she is (`who.js › GREET`, one bubble every 25 s at most). `manhattan:gone` drops it all.

## Scandals (`features/scandal/`, roadmap 67, `ci/scandal`)

Plan + slices: `3d/docs/next/ci-scandal.md`. ONE engine; no second standing, no second paper.

* **The door:** `ctx.power.scandal(story?)` (power/index.js) — unchanged for its callers (her standing: `S.scandal`), and it
  opens a story about her here (`open({ who: "lulu", … })`). The engine's own "her name in the paper" (hush money gone
  wrong) goes back through that door.
* **rules.js (pure, Node-tested):** `dirtOf(who, month)` · `worldStories(day)` (seeded by the world's day index) ·
  `hearDay` / `verdict` / `heat` / `stage` / `underFire` / `benched` · `front(stories, { w, p })` (two clocks: the world's
  day for the world's stories, her played days for hers) · `odds` / `useDirt` / `ev` / `simulate` (golden rule 5).
* **Where it runs (no new UI of its own):** `careers/newsboard.js › FRONT` (an additive list of page providers, asked after
  her own reporter byline) · react's `CHAT_EXTRA` · `ctx.hustle.radio.topical` (talk station only) · a passer-by's bubble on
  foot (power's street pattern, every 45–95 s while a story is hot) · `ctx.phone.add({ kind: "notice", id: "scandal" })`
  (what she holds + her story running) · `ctx.phone.inbox.post` (page one / the hearing, only for hers).
* **Consequences, once each per story (`S.fx`):** at the break — a CEO's `corp.effect(co, { rep: −5×size })` +
  `stocks.move(ticker, −2 %×size)`; at the hearing — another rep step unless cleared. Under fire (power asks): the mayor's
  favours, the aide's variance, Captain Ostrow's ticket envelope and his extra warning.
* **Her own (slice 4):** `herHeat()` (her hottest running story) is read by `playershops/orders.js › pay` (through
  `shoppers()`: the margin × 1 − 0.35 × heat, never below the goods' cost) and `highlife/penthouse.js › story` (the board's
  heat + 2 × heat) — one additive line each. At her story's break: `react.did("scandal:her", { trusted: −1 })`, and when
  `corp.job().rung ≥ 4` her company's rep + ticker. The way back: `way(id, "sorry" | "amends")` sets `back` / `amend` on
  the story (rules.js › heat: the fade-back from `back`, × `STORY.amend`).
* **Causes (listened to, nothing edited in those features):** `corp:file` → `learn(boss)`; `react:choice` mayorPaper/spill →
  the town's mayor; `cityhall:story` step 3 "paper" → Old Feldstein's bids.
* **Save:** `store("scandal")` — `mine` (her stories, ≤ 24), `held`, `used` (dirt keys), `uses` (this month's crooked uses —
  the growing odds), `fx`, her played-day counter.

### The secretary (`features/secretary/`, roadmap 66)

* **At the door:** a `LOBBY_BUILDERS` entry wraps City Hall's `secretary` hot (never replaces it). When careers' advisor desk
  also wraps it (desks.js, on `interior:enter`), careers shows these rows in ITS menu through `desks.js › EXTRA` and this
  wrapper becomes its "Something else" (straight through to what was there) — one menu, never two.
* **The meeting** goes through power: `ctx.power.mayor(kind, { meeting: true })` skips only the rung check (the price was
  the wait or the fund); the weekly count, Shabbos and `ctx.scandal.under` still stand.
* **The fund's story** is decided when she pays (`S.fundOut`) and runs the next played day through `ctx.power.scandal`.
* **The courthouse clerk (`clerk.js`):** `desks.js › EXTRA` for `courthouse`/`clerk` (careers' lawyer + judge wrap that
  window) and, when no careers role does, its own wrap on `interior:enter`. The missing page is one row on law's
  `court.js › EVENT_HOOKS` (solo only; `drop: 1` or, when found, a "hurt" nudge + the charge + `ctx.power.scandal`), decided
  when she pays (`S.page { found, used }`), used once.
* **The Don's Aunt Frumie (`frumie.js`):** on `interior:enter` of storefronts' room while it is dressed as `shpilkis`; `doors.js › kit` shares
  the patience, dice, odds and stories; the audience is the Don's (`rt.byId.owner`). Her own ✋ `frumie`, the Don's stays careers'.
* **Her own:** `store("secretary").mine` { id, leak, sharp, wage, owed }; a played day = the wage, then a leak roll
  (leak × 0.09 × her highest react `crooked` level in hall / trade / street) → `ctx.power.scandal({ src: "secretary" })`.

## Coney Island, the place (`features/coney/`, roadmap 50, `ci/coney`)

Hand-over: `3d/docs/next/ci-coney.md`. Switch `data.js › SWITCH` (ON since 2026-12-22; `?coney=0` off, tests `&enable=…coney…`).
- **The ground** is a stand-alone town (`towns/coney.js`, `region: "us"`, NOT a `ROUTE` stop) at `layout.js › ORIGIN`. +z = the
  sea. The engine gives the streets, the shops on Surf Ave, the crowd and the townspeople; the blocks of the midway are empty
  (`faceKinds.open`): what stands there is `layout.js › PLOTS`.
- **`index.js`** owns `ctx.coney`: `coney:built { root }` / `coney:gone`, `addPiece(name, build)` for this feature's own files,
  `addAttraction(def)` for everybody else (the header is the contract). One foot spot serves every attraction's ✋ (the nearest
  offered one). A piece / an attraction that throws is noted once in `debug.C.err` and never stops the others. On leaving: each
  group through `freeTree`, then `kit.own()`'s.
- **The Q** (`ride.js` = Coney's table; the machinery is `qtrain/engine.js`, next section): `useit/station.js` is untouched; `find()` offers the ride only when `nextStop()` is null (the outbound
  Q at KINGS HWY). street → the `qRide` card → the room `coneyQ` (its id is in `heist/bank.js › TOWN_INTERIORS`, or the
  town would pack itself away) → card → `go("station")`. During the ride `ctx.town.prebuildFar("coney", 4)` / home
  `prebuild("midwood", exitS, 4)`; the train waits for it. `leaveCar()` runs right before `foot.end`, while Midwood still
  stands (features/cars writes the place in the town's frame). The far end fails → the other end (never stuck).
- **Materials** are made per visit (`kit.js › mats()`), boards painted into one atlas, bulbs = one MeshBasicMaterial whose
  colour follows the night. The sea's emissive follows the fog's colour (gold at sunset). `ctx.horizon` is off while she's there.
- **Party parity / golden rule 11:** the crowd, gulls, ship, clock and shells run on the world clock / the date; friends on
  one departure share the car (`SHARED.coneyQ` = the train's departure number) on different seats; benches are `useit` seats
  (ids 3900+). The food in her hand is seen by everyone near (`ctx.houseitems.addHeld` + `lend`, the `hi` field). Hers alone: the gull's dive, her shells / castle / hat / painting.
- No server change, no new message, nothing in Dina's mode; Shabbos / Yom Tov: the stand's shutter is down, the walk, the
  bench, the sea and the Q are there.

## Times Square-ish (`features/timessq/`, roadmap 85 A, `ci/timessq`)

Part of Manhattan's town, north of Canal St: `layout.js` (pure numbers: streets, the two bent walls as SEGMENTS, buildings, screens, plaza, steps; `on(seg, u, b)`
= a point u metres along a front, b out from it) → `towns/manhattan.js` adds the avenue + the north street from `layout.js › STREETS` while the switch is on, so
traffic, paint, kerbs and the graph are the town engine's own. Everything else is built on `manhattan:built` into `ctx.manhattan.root()` and freed on `manhattan:gone`.
- **THE SCREENS' CONTRACT** (`index.js`): `ctx.timessq.screens()` → `[{ id, size: "giant" | "big" | "small", w, h, x, z, ad }]`; `show(id, ad)` → true / false, `ad` = an id of `ads()`,
  an object of that shape `{ id, art, name, line, c1, c2, ink, pat }` (`art` = a drawing of `art.js › ART`; never free text on a screen other players see), or null = dark. A shown
  screen is the caller's until `release(id)`; the rest follow the rota (a third change every 24 s of the world's clock, the same on every phone). What's shown survives Shabbos and leaving.
  24 companies fit on the sheet at once (16 are ours + 3 of the house); one more is painted into a free slot, an unseen one's slot is used again. Event `timessq:show`.
- **How the screens move** (`screens.js`): one mesh, one shader. Each vertex carries its screen's row; a float texture (5 texels a row) says which two cells of the picture sheet it shows, its
  two colours, the pattern behind, the countdown's mode. The sheet is painted once a visit (a few cells a frame), the drawings on clear ground; the pattern, the bounce, the change between the
  picture and the words, the bulbs, the news band and the digits are the shader's. Changing hands = writing 5 texels. The sheet is 2048 × 4096 on HIGH, ¾ on MEDIUM, ½ on LOW.
- **The light** (`glow.js`): no real light. A sheet over the ground sums the big screens per vertex; MEDIUM (rain) + HIGH follow each ground pixel's mirrored line of sight to the walls (`SEGS`) and
  read a 64 × 84 picture of what glows where; halos are one more mesh. None of it by day. People: `core/nightlight.js › NL.key` turned up while she's in the square.
- **The crowd** (`crowd.js`): places + poses are a pure function of the world's clock and a seed; three figures by distance (homes' `SkinRig`, a thinner far copy, `LodCrowd` refreshed every
  `slow` frames); nobody behind the camera or between it and her. `CROWD.mood` is the ball's.
- **The ball**: `drop.js` (pure): `dropOf(year)`, `next(ms)`, `stateAt(ms)` → `up · eve · fall · party · down · lit · rest`. `ctx.timessq.debug.ball.at(ms, hold?)` pretends a time. The dark round midnight = `G.atmosClock`, only
  while nobody else drives it, handed back when she walks out.
- **The traffic** (`flow.js`, pure, checked in Node): everything repeats every `CYCLE` (60 s) of the world's clock. One platoon (`KIND`: 7 slots, slot 3 the slow one) is worked out once, from standing at
  Broadway's red light until it stands there again `LAPS` (3) cycles later; the platoons are the same journey a cycle apart, so `uAt(platoon, slot, t)` = metres along the way is a look-up and friends see one jam (0 messages).
  `CROSSINGS[].win` = when the stream leaves a gap there, worked out from the same table: that's when people walk (`crowd.js › crosserAt`). `VANS` / `vansAt(n)`; `swingAt` = how far the stream goes round one. Change a number, run `timessqtraffic`.
  `traffic.js` turns it into `ctx.traffic` cars (immune, `obj` hidden, drawn as 3 instanced meshes). `S.lag` = metres behind the timetable on THIS screen: it holds behind her, friends, other traffic; off its time it obeys the light and the
  crossings by itself, then catches up. Stood behind somebody for `TUNE.pass` s: round them, on whichever side is free. The town's own drivers stay out (`towns/manhattan.js › keepOut`, `signals` = crossings with a light: no stop signs, no town zebras).
  **The costumes** (`costumes.js`): `makeSuit(id)` = one SkinnedMesh, six stiff bones, one draw; `.pose({ armL, …, lean, headY })`. `hustlers.js › beat(id, t)` = where each stands (pure, world clock); from the moment one has seen HER he is this
  screen's own (`mode`: come · pitch · pose · ask · follow · home · flee · rival). **Something she has on that isn't hers**: `ctx.houseitems.addWorn(id, make)` once at boot, `lendWorn(id | null)`: friends + strangers draw it (the hat's field, 0 new messages).
  **Live** (`live.js`): a 448 × 208 render target filmed 7 / 12 / 20 times a second (LOW / MEDIUM / HIGH) while somebody stands on the star. `only(fn)` hides every scene child that isn't a light or a figure near the star, so it is ~20 draws; its shaders
  are compiled beforehand (`compileAsync` with the target set) as she walks up. It lies OVER the screen `w3-big`, so the auction underneath knows nothing of it.
  `state.js › clearView(x, z, a, d)` = the heading nearest `a` from which a lens sees that spot past lamps and trees.
  `CROWD.extra` = figures another piece wants drawn this frame (`{ id, x, y, z, h, a: pose }`, by the crowd's own levels of detail); `CROWD.cars()` = whose wheels people jump away from.
- `state.js › addPiece(name, build(root) → { tick(dt, t, her), dispose() })`: one more thing on the square. A piece that throws is noted once in `debug.err()` and stops alone.
- **Speed** (test `timessqspeed`, `TS_SPEED=1`, 4 alternated pairs, software WebGL): see the hand-over. MEDIUM + LOW use matte materials; the tall fronts are occluders for the town's culling.

### Who is on the screens (`features/adspend/`, roadmap 85 B, `ci/adspend`)

- `rules.js` is PURE and is the whole of it: `sizeAt / healthAt / budgetOf` (the shared tape WITHOUT her own world's events, so every phone agrees) → `auction(week)` → `turnsAt(T)`
  (who is in trouble this hour is struck out) → `place(turns, bookings)` (players' ads into the first turn of a few fixed screens a size) → `rotaNow(turns, n)`. `server/ads.mjs` and the Node test import it.
- The square asks: `timessq/state.js › SOURCE.by = { ads(), rota(n), key(), news() }` (`ctx.timessq.source(o)`; null = its own rota). `key()` changes when the answer does, so a screen turns over
  within half a second. A company's words change by the week: the sheet repaints that cell only; an ad no screen shows gives its place up. ≤ 4 different players' ads at once (`ROOM`; more take 10-minute turns).
- **An ad's code** (`"kugel-1-3-0-7-2"`, `"co-nebech"`): kind, picture, two words, line, colours. `decode(code)` is the ONLY way from a code to a picture, on the phone and on the relay: anything else is null.
- **The price**: `stocks/data.js › ADNEWS` + a listing's `ads` = the size of its weekly step, a walk by week number (−½σ²: fair, as the keynote's), from 2026-12-27 on, so nothing before it moved.
- **Her ad** lives in `lulu3dSave.adspend` (`ads`, `ran`, `heat`, `boss`); `settle()` brings the figures after two days, the Commission, the end of the week. The relay's part (`net.js`): config once a session,
  the list ≤ 1 in 5 minutes and only near the square, a write only when she buys; an ad the relay doesn't know yet is sent when it answers again.
- `corporate/rules.js › ADSPEND.by(co, day, income)` puts the ads into the books; `playershops/orders.js › pay` multiplies the margin; `banter/ads.js › SPONSOR.by()` the highway's rented board.

## 🥔 The Potato Cellar (`features/comedy/`, ci/midtown)
`data.js` = every word (comics, MC, Perl, hecklers, her premises × endings). `show.js` (pure, Node can import it) = `evening(r)` → lines with start + length + laugh, `at(second)` → the line, the laugh and who's on now (`ROUND` seconds a round, the order moves on by one each round), `chart()` = her set as moments for the theater's game (`broadway/play.js`: "wrong" = pick the ending, a "note" = the pause; her own clock jumps on when she has picked), `laughOf`, `verdict`, `pack / unpack` = the eight bits others get (`def.shareBits` / `mate`). `room.js` = the interior: the comics are ordinary room people shown when it's their turn, the audience is wallst's instanced crowd sitting, the captions + babble are the theater's. Add a comic = one entry in `COMICS`. Tests hold the clock with `Room.R.s`, the dice with `Room.R.seed`.

## The Dent (`features/cinema/`, roadmap 86, `ci/cinema`)

A movie is a SCREENPLAY written with a running clock (`film.js › Reel`: `scene / put / walk / say / cu / two / over / wide / card / music / fx / laugh …`, the words are listed on top of the file), and `Film.set(t)` looks every frame up from t (Broadway's `Track`): own scene, lights and camera, people from `spawnPerson` + Broadway's wardrobe, sets from `films/sets.js`.
`screen.js` draws it into one picture (324 / 540 / 720 lines by tier) 15 or 24 times a second and shows it through a projector shader (grade, grain, dust, jumpy gate, the burn). `clock.js › showing(s)`: slots of 360 s of Broadway's `nowS()` → doors, trailers (`pre`), film, jam, out; the jam is seeded and stops the film for everybody, so no messages (multiplayer-viewable by the world's clock; friends' puppets sit in the seats by `together`).
`room.js` runs the evening, `seat.js` her view + buttons (Broadway's `.bw-acts` + `Caption`), `house.js` the building's inside. Only the hall she can see is drawn: seated = the hall + the screen, the lobby hidden. The film exists only while she's near it and is disposed on leaving.
**A new film** = one file in `films/`, a row in `films/index.js` (+ `POSTERS`) and in `data.js › ORDER`; look at it with `CN_SHEET="<id>:0:300:6" CN_OUT=<dir> SMOKE3D_ONLY=cinemalook node scripts/smoke3d.js`. Keep trailers + film + jam under `SLOT - DOORS`.
- **Friends** (`friends.js`): eight bits a room may add to her shared place (`def.shareBits / mate`): what she's doing (3), the tub held out, popcorn in her lap, what she is in the film (2), at work / not in this room at all. No messages; `mate(rt, person, bits, dt, who)` now also gets the puppet's `Mate` (uid, name, hair, outfit).
- **Her in a film** (`films/parts.js` = where she stands, her cuts and lines by film and rung; `film.js › recast(list)`): works on a copy of the reel's lists, `cut()` lays her shot over the running one and lets it go on where it would have been, so the film's seconds never change (test `cinemastar` checks no line falls under a cut). Each phone puts its own player first, then the mates whose bits say they're in it. `CN_HER=1|2|3` (11…13 = with a friend) in `cinemalook`.
- **The way up** (`star.js` the ladder, the premiere, her poster · `shoot.js` the basement and its three games; `AUTO` plays them in tests). `rt.camFn` + `runMode`; anything at another height in this room (the booth +30, the studio −30) sets `B.floor` and switches the colliders off meanwhile.
- **Afterwards** (`after.js`): `outside()` runs on foot near the door from the showing's own clock (seeded, the same for everybody); one bubble holds both halves of an exchange, and is only said if the street's calm budget has room. Stubs = a scrapbook page (`ctx.meta.addScrapbookTab`). `ctx.cinema.picture() / pictureNo()` for decor's `dent_poster`.
- **The job** (`job.js`): three buttons shared with the studio (`shoot.js › keys`); `worth(k)` → `payCareer(want, why, job, mult)`, `mult` = earn's `thin` past `JOB.full` a day. The booth's threading is `room.js › thread(rt, B, going)`.

## The Schmaltz Theater (`features/broadway/`, roadmap 85 C, `ci/broadway`)

One room on the interiors engine (`room.js`, id `schmaltz`), one number: **t = seconds since the curtain**. Nothing on stage is stepped; everything is looked up at t, so a late comer,
a friend and a phone that dropped frames see the same picture, and a test can jump to any second (`ctx.broadway.debug.at("kvetch", 120)`; null = let it run).
- **The timetable** (`clock.js`, pure but for the clock): `nowS()` = the world's clock, a party's, else her own sky's (in the room it counts on by itself: `hold / pause`); `onAt(s, len)`
  → `{ P: { n, k, day, show, at }, t, on }`. n numbers every performance for ever; `dice(n, key)` seeds whatever may differ between nights.
- **A show is a SCORE** (`shows/<id>.js`; the words of a score: `stage.js`'s header): actors (model, colours, costume pieces of `wardrobe.js`, a voice), pieces (built in code, painted flats
  `K.painted`), and cues in seconds: `go / say / talk / act / dance / move / light / spot / cam / snd / fx / aud / song / band / gap`. Cues may be written in any order. +x is the house's LEFT.
  `S.can` = what may go wrong where, `S.call` = when she's called up, `S.answers` = what the cast says back, `S.quietAt` = when a phone would hurt. **A new show** = one file + a row in
  `shows/index.js` (its `len` must match the score: test `broadway` says so, and that every line is said on stage and in the picture).
- **`stage.js › Stage.set(t, dt)`**: tracks → pieces, actors, lights, mood, camera wish, the line being said. An actor = `spawnPerson(…, { plain: true })` baked with his costume into ≤ 6 draws
  (one mesh a limb + a mouth that opens). `dance.js`: a move is a pose at a beat; `beatAt(S, t)` reads the recording's tracked beats (`shows.json › beats`), so a chorus is in time by itself.
  People who talk to each other are turned at most 54° from the house.
- **The room's camera**: `rt.camFn(rt, dt, snap) → true` (new in the interiors engine) = a room holds the camera itself. `watch.js`: her eyes from her seat, a long lens on what the score's `cam`
  asks for; a phone held upright follows whoever speaks. The words = `Caption` (a line, or an `aside` over it).
- **Sound** (`sound.js`): the recording is slaved to t (`audio.js › musicAt / musicSeek / preloadMusic`, new); band styles, babble voices and the audience are the synth's. The two songs are not in
  the first download, nor in the app's bundle (`copy-web.js › EXCLUDE`): asked for when she walks in, the app's from lulu.boats.
- **The house** (`house.js`): one merged mesh a part, seats instanced, the audience = Gelt Street's `crowd()`; who sits where and when he comes is a function of t; they step round her. Lights: the
  set's own + three (wash, colour, follow spot). LOW: 54 people, ~65 draws; faster than Gelt Street (`BW_SPEED=1 SMOKE3D_ONLY=broadwayspeed`).
- **She's in it** (`onstage.js`): a part (`parts.js › PARTS[show][rung]`) names an actor of the score (`who`); every frame after `Stage.set` Lulu is put where he is (`shadow()`), with his step or gesture, and he is
  hidden: no second staging. The chart is made from the score itself (`career.js › notesOf`: his dances → steps on every 2nd beat; his unsung lines → "Your line!"). The short version = `segs(S)`, seconds of the
  show, played by driving `clock.js › force` (her own copy of the evening; null = back to the real one). Costumes over her own clothes: `wear(p, list)` → take off. `play.js` knows no stage: `street.js` uses it
  through `ctx.foot.script`. A new show's parts: rows in PARTS + `S.can`; test `broadwaystage` checks the charts. Tests play with `play.js › auto { on, speed, miss }`.
- **Her own show** isn't in the timetable (that is one for everybody): `producer.js › mount(prod)` puts a third row into `SHOWS` (`shows/index.js › put`), and it only ever plays on her own clock (`force`), never for others.
- **Outside** (`town.js`): the marquee is a region of the square's atlas (`ctx.timessq.debug.T.P.repaint(id, fn)`), the booth a ✋, the hat `lotto.js` (pure), two rows in 📱.

## The Q past the last station (`features/qtrain/`, roadmap 84, `ci/qtrain`)

`useit/station.js` runs the trains inside Midwood; a train with no `nextStop()` leaves town, and that is where a LINE starts.
- **One engine, a table a line** (`engine.js › makeLine(L)`, the header is the contract): the station it leaves from, labels, lines,
  the cards, the car's sign, `view(rt, …) → tick(dt, s, sx)` for what is outside (s = where the train is: 0 Midwood, 1 the first stop,
  2 the second), the far town and its `stops`. Lines:
  `coney/ride.js` (KINGS HWY → Coney Island) and `manhattan.js` (AVENUE J → Manhattan). A third one is another table + its room id in
  `heist/bank.js › TOWN_INTERIORS`. One ride at a time across all lines (`riding()`); a new day / the title ends one broken off.
- **More stops:** a ride is one LEG, to the next stop either way. Near a leg's end, while the line goes on, the car's ✋ is STAY ON → the
  stop after (press again: get off after all); at the stop the next leg simply begins in the same room. On the street the ✋ names the next
  stop, or asks which way where trains go both ways. Manhattan's stops are rows of `data.js › STOPS`: `{ id, name, wall, card, where,
  time, out?, back?, stair: { x, z, h } }` — `entrance(stop)` builds the stairs at any heading. Test `qtrainstops` adds one at run time.
- **The way:** street → the `qRide` card → the car (a room, `SHARED[room]` = the departure's number, so friends on one train share it)
  → card → the far end, built during the ride (`prebuildFar`, 4 ms a frame; home: `prebuild("midwood")`); the train waits for it.
  `leaveCar()` runs before `foot.end`, while the town the car stands in is still up (features/cars writes the place in its frame);
  `takesCar: true` = also at the far end. A far end that can't be built → back out where she came from, never nowhere.
- **The law:** a line with `say.chased` refuses the ride (✋ and stay on) while `ctx.law.chasing` / `ctx.foot.chasing`, as the coach does.
  Both lines have one. Being wanted, without anyone behind her, doesn't stop her.
- **The window** (`manhattan.js › view`): seven painted layers on both sides of the car, 14 draws at most, painted once a ride; the
  tunnel's mouth and the platform are planes that slide past. `p` runs Brooklyn → Broadway; the way home is the same list backwards.
- **The entrance** (`entrance.js`, one a stop: `data.js › STOPS[].stair`) goes into `ctx.manhattan.root()` on `manhattan:built`. The town's pavement is one
  flat sheet, so THE HOLE is draw order: the stairwell first (`renderOrder` −30), her while she's on the stairs (−29), then a lid at
  street level that writes only depth (−28); the pavement drawn after it can't cover it. 5 draws, 2.6k triangles (+ halos at night).
  Its place, between two of Broadway's lamps on the kerb side, is checked by the test: clear of every kerb spot, lot door and collider.
- **Party parity / golden rule 11:** the train and its timetable run on the world clock; friends share the car and the street with no new
  message; the stairs are her own few steps (others see her walk to the top / from it).

## The subway is a place (`features/subway/`, roadmap 87, `ci/subway`)

- **The living town behind a room's windows** (`window.js › liveWindow(rt, { place, hide, open, full })`): the car is an ordinary room of the
  interiors engine; in its scene's `onBeforeRender` the TOWN is drawn first, from where the car is on the moving train (`place(m)` → its world
  matrix), only in the part of the picture its windows cover (own viewport + `setViewOffset`: what a wall hides is culled). One depth buffer,
  three steps: the car's shell (`SubwayShell`, layer 1), the town (what the shell covers is thrown away unshaded), then people / signs /
  bubbles; the car has the front tenth of the depth range, so a fence post by the track never stands in a seat. `full: true` = no walls (the
  platform). Works with and without the bloom pass. Nothing in `app.js` / `post.js` knows about it.
- **The street goes on** while the state is `interior`: `win.tick(dt)` moves her street position with the train and runs traffic, the foot
  actors (crowd, trains, town) and the world; `ctx.streetView` (set while a live window is up) tells `atmos` + `life` the sky, lamps and lit
  windows are on screen. Anything else that hides itself on `ctx.view` and should show in a train's window asks `ctx.streetView` too.
- **Outside** = `ctx.view` is a view of the real scene with the camera beside the train; the room goes on underneath.
- **The ride** (`ride.js`): `useit/station.js` still finds the train and draws the boards; its `TRAIN.act` is wrapped. Position = `railAt(tr,
  railNow())`, so a ride lasts as long as the train takes. `SHARED.subwayCar` = `m<train>.<run>`; before the room opens her street position is
  the line's middle, so friends who got on at different stations match (`together/rooms.js` compares doors).
- **Room → room** (hall → platform → car): the exit callback opens the next room through the state `subwayStep`; `finishLeave()` goes to the
  title only when no room was opened; a `dissolve` inside a `dissolve` is the same cut.
- **The hall** (`station.js`): `HERE.v` = this visit `{ stop, line, ways: [left, right], board(), next(), leave }`; a way =
  `{ dir, sign, sub, standing(), go(dash) }`. ONE MORE STATION past Midwood = a row in `LOOKS` + `AGENTS` under the stop's `name` (any line made with `makeLine`); its look = `dress: id` → `dress.js › DRESS[id]`, `FLOORS`, `PICS`. Regulars, the
  agent's shift and the watchers' sweeps are functions of the clock: the same for friends. `sees(d, w, x, z)` = the one test of a look.
- **The stations past Midwood** (`far.js`): `farAt(stop id, dir, t)` = the train there, a pure function of the world's clock (rolls in, stands, goes; the
  two ways half a turn apart). `qtrain/engine.js` asks `ctx.subway.far` (`has / standing / key / enter`) for the ✋ on the street; without it (`?subway=0`) a
  train is always waiting, as before. The platform (`track.js › subwayTrack`) is a built room, the train Midwood's model in three draws; backdrops, flags and
  glass take no camera ray (`raycast` off), or the lens is pushed down. `under: true` = the street is up the front stairs and the trains down the back ones.
- **A scene in the car** (`acts.js › stage(rt, d, { key, hour, holy, u, next })`, called by both ride engines before the riders go in): `castOf(key …)` is pure and
  seeded by the departure (+ `c<n>` for the n-th car she walked to), so friends in the car get the same person; what she answers is hers alone.
  `W.clear` keeps the aisle in front of the lens free, `d.focus { x, z, k }` leans the lens (`car.js › lens`), `W.busy` holds the ride's end: in town
  the doors wait as long as the real train does, then she rides on to the next stop (`d.held`). ONE MORE PERSON = a row in `acts-data.js` + a
  `PROPS[id]` that dresses them and returns their move (runs after the pose). Nobody on → `moments.js` fills the same shape.
- **The next car** is the same room again with another seed: `N.hop` / `Q.hop` carry the ride's own time over.
- **The fare's rules** (`fare.js`, no three.js): `heat(line)`, `officer(line, r1, r2)`, `ticket(where, paid)`. Coins only ever leave.
- **Party parity / golden rule 11:** car, hall and platform are public rooms: friends and strangers in the same one are seen; 0 new messages.

## Arriving somewhere + the light on the pavement (`features/arrivals/`, `features/town/spill.js`, `ci/polish-away`)
- **Arrivals:** a hook on `tick` asks each row of `arrivals/data.js › PLACES` `here(ctx)` four times a second while she's on foot; a new place → `arrive()` once she's free (`foot.phase === "walk"`, no dialog). The first look is a `ctx.foot.script` with its own `camera()` (points in the place's metres, or off her with `her: true`) and `ctx.cam.blend` in and out. Save `arrivals` { n: visits by place }. `?test` pages need `enable=arrivals` (it holds her for five seconds). **Party parity:** her own camera + her own line; nothing sent, nothing shared.
- **Spill:** `Patches` (front / disc / strip) → ONE additive mesh with its fade in the vertex colours, `mesh.userData.night(n)` once a frame, hidden by day. Towns abroad + Coney get their lit shop windows from the town engine (`T.litFronts` → `T.spill`); at home `features/storefronts` lays its own. Used by the shuk, Ben Yehuda, Rothschild, the Tel Aviv beach + bar, JFK's grounds.
- **Big code-built places go block by block:** `jerusalem/geo.js › Parts.build(group, mats, { cell })`; small things (people, tables, sunbeds) through `nearOnly(meshes, far, lens, show)`. One mesh for a whole city is drawn whole, twice (the sun's shadow), whichever way she looks.
- **JFK's grounds** (`features/airport/grounds.js`): the forecourt, the Lost Suitcase, flags, carts, the clipped JFK: three meshes in the airport's own frame; its solid pieces are `SOLID` (plan.js puts them with the terminal's).

## Small pieces far off (`features/town/detail.js`, `ci/polish-away`)
A block of a town, and every code-built place (`jerusalem/geo.js › Parts.build`), is one merged mesh, so a rail's bars 150 m away cost as much as at her feet,
twice (the sun's shadow pass draws the mesh too). `watch(mesh)` puts a mesh's loose pieces in order of size ONCE, 1.5 ms a frame; after that "leave out what
can't be seen from here" is only `geometry.drawRange`: nothing is made twice, no draw is added. The list is [on walls, smallest first | casts a shadow, biggest
first]: the camera takes a stretch out of the middle, the shadow pass (three's `onBeforeShadow`) the second half. Near (35 m) everything is drawn.
- `TUNE.K` a tier: a piece goes when its size is under K × its distance. `?detail=0` off. What belongs together though it doesn't touch (a person built of
  boxes) says so: `userData.glue` (Parts does it for `person()`).
- `geo.js › sift / hidden / facing`: faces nobody can ever see are not built at all (inside a wall, under something on the ground, the back of the skyline).
  `?sift=0` builds them, to compare. A house's own walls must stay: test `lightstreets`.
- What a street is made of: `node scripts/smooth/whatdraws.js telaviv Rothschild medium`.
- A town whose block is open ground says `blocks: { "0,0": { solid: false } }` and lists what does stand on it: `occluders: [[x0, x1, z0, z1]]` (Coney).

## Coney Island's rides (`features/coneypark/`, ci/coneypark)
* **A ride is a foot script** (`ctx.foot.script({ update, camera, abort })`): her walking position stays at the gate (`F.pos`), only her figure goes with the seat. Nothing else in the world has to know.
* **The clock is the ride** — `kit.js › now(id)`: the world's clock online (a group's without it, her own offline) + a small offset per ride. `clock(id, period, on(), group, r)` registers a ride; `hurry(id, s)` moves it on only while no other player is within r metres (she never waits for a train nobody else waits for); as soon as somebody is, a ride she isn't on runs a bit fast until it's back on the shared clock. A connection lost or found mid-ride changes the offset, never the train under her. `track.js` (pure, no three.js) samples the curve every 0.5 m, works out speed from energy once → `sAt(seconds)`, `placeAt(s)`, `trainAt(k, now)`. Change `POINTS` / `RIDE` and the test re-checks length, time, top speed and that two trains never share the station.
* **Seats**: `kit.js › seats(from, n, fn)` answers `ctx.useit.spot`; `taken(id)` = another player's copy asked for that seat a moment ago; two in one seat: `yields(sitter(id))` is true on exactly one of the two screens, she moves over. 4068–4083 = the train's seats with her hands up. A seat `{ x, y, z, h, q, abs: true }` carries a friend off the ground.
* **Cheap**: all planks + rails are one merged mesh (`Planks.build`), trains / bulbs are instanced; below HIGH the station + train are matte (`kit.js › matte`); beams have no end faces; from far off (`mesh.userData.far`) the small braces, riders and day-time bulbs aren't drawn; instances not in use aren't counted. One 440 × 280 render at the drop goes straight into the board's texture (after the train's matrices are set, with the sky light turned up as a flash); read back only when she buys the print (`print.js`: a JPEG < 60 KB in her own save, decor `art` / `coney_photo`; never sent to anyone). `K.keepShared()` keeps decor's four materials when the place frees a plot.
* **At a counter**: `show(code)` / `showToss(code)` put one number (0–4095) on the foot code's lean / throw: the race + lane + points, or the bagel + bottle. Everyone near reads it (`othersAt`, `boothCode`): her herring swims, her balls roll, her bagels fly there too. 0 messages, no new field.
* **Bodies move with the train** (`coaster.js › sway`): out in a bend, off the bench over a hill, forward in the brakes; a pure function of the place on the track, so the same on every screen.
* **Party parity**: everything works the same with friends and strangers (seats, hands up, the race, the bagels). No server change. Never in Dina's mode (the place isn't there).

## One block of Avenue J (`features/artblock/`, roadmap 91 — ON for MEDIUM + HIGH since 2026-12-23; `?artblock=0 / 1 / check`)

The new look of one block, and the people on it. `index.js` = the switch (`SWITCH.on`, `.tiers`: LOW keeps today's street); on, `main.js` is imported, and the pictures + models
(`3d/assets/artblock/`, 1.8 MB) are fetched when she is in Midwood, at a level that gets it, on a device whose note doesn't say "today". Plan, numbers, what a roll-out costs: `docs/next/ci-artblock.md`.
* **It touches nobody's files.** `cut.js` swaps the INDEX of the town's merged clusters for one without the triangles that stand in the block's places; `crowd.js`
  steps in front of the crowd's figure pools (`homes/crowd.js › C.rigs`) and of people spawned one by one (`lulu/npc.js › NPC.live`); `cards.js` takes the flat
  shutters out of the storefronts' card mesh; the doors copy the town's door matrices, the kerb cars follow `T.pcars`. The town's own colliders, spots and ids are never written. `ctx.artblock.flip(false)` = TODAY, all of it back.
* **For whoever hangs something on a shopfront here** (a shop's sign, FOR LEASE, a poster): put it where the town's own sign / wall is, + 6 cm, as before: the new front keeps those planes (its sign is 2 cm behind yours). Look: `scripts/artblock/live.js signs`.
* **One material** (`material.js`): atlas × the shop's colour (atlas alpha = how much of it a texel takes) × occlusion baked in the vertices, plain Lambert. Per vertex
  `aks` = kind, slot, how much of the shops' own light falls there after dark. A shop window is a flat quad with a ROOM worked out per pixel from one picture.
* **One mesh a side** (`block.js › Pile`): each piece is a slice of the index: near, far ("thin" = the same corners, fewer triangles) or not at all; `move(it, matrix)` for a door or a shoved car.
* **Pictures** (`squeeze.js`): a worker packs the .webp into ETC2 (phones) / DXT5 (computers): 1 byte a pixel instead of 4, no extra download; anything missing → the plain texture. `&artblocktex=etc|dxt|raw`.
* **People** (`people.js` + `moves.js`): 24 bones, every garment in ONE mesh; a person's slot in the shared buffer holds only what they wear, their bones are a row of a
  small float picture: everybody = one draw. Skin weights must add up to EXACTLY 255 (1/255 short × 250 m from the town's middle tears a skirt).
  A walk is played by the ground, not the clock: `reach()` tables how far the planted foot has gone back, and the clip is set where that equals the way really gone.
  26 bodies (18 on LOW), `KEEP` of them for the ones who stand about + Lulu; a fuller crowd: the nearest have them (`swap()`, between two frames).
* **The people are the TOWN's** (`town.js`, 2026-12-23): one `Folk` per town (Midwood, Lakewood, Coney, Manhattan; 38 bodies: `people.js › NEAR / FAR`, 14 big places in the shared buffer + 27 small, under 65,536 corners; a richer outfit → raise them), hung in the town's frame, for the crowd within
  ~34 m + the townsfolk spawned one by one; the block's people are the same ones (`PF.block` = there they stand with the block, 5.5 cm up). Rooms, trains, Israel's towns: today's figures. `SWITCH.people` = its levels.
  Nobody changes bodies where she can see it (`may`: off the screen, or > 26 m off). The near figures throw a real shadow (`Folk.casts`: one more draw in the shadow pass).
  A clip for what a clip knows; what a feature does with somebody's limbs (a gesture `act()`, a hand held out, a job's loop, an arm it turns itself, a book, a rake) is read off the old
  figure's limbs each frame and laid over the clip (`crowd.js › takeFolk`, `moves.js › limbs`). Things hung on an ARM follow the new hand; on the head, the back, the legs = that person keeps today's figure.
  Its own self-check (`device.js › checkPeople`, note `medium+people`), away from the block. Look: `scripts/artblock/{towns,acts,models,held,who}.js`. Test `artblockpeople`.
* **Who gets a new body** (`crowd.js › fits`): plain townspeople (`npcMan`…, `town_*`, the mail carrier…) whose every painted part the new wardrobe has. A name (Ima, Heshy), a policeman, a costume, an animal: today's figure, whole. A new garment: `people.py › PARTS` (at the END), then `python3 3d/blender/assets_artblock.py --only bodies` (needs `pip install bpy`; keeps `moves.bin`'s list of parts in step), then `HAS` + `readModel`.
* **Right at the lens** (`core/lensfolk.js`, `core/seethrough.js`): the new bodies step out of the picture with the old ones (`lensOut`), kerb cars + street things thin out, a lamp post between the lens and her too (`Pile.add(…, { see })`).
* **What the crowd holds** hangs from `_arm` (`homes/crowd.js`): `crowd.js › handOf` answers with the new body's own hand, in the WORLD, turned as the old arm would be. Look: `scripts/artblock/held.js`.
* **Lulu, two ways** (`lulu.js`, `ctx.artblock.lulu(true)`, `&artlulu=new`; hers is the default): each frame the new body's bones take the turn her OWN bones have made from their rest;
  her old mesh is off by layers except in the shadow pass; what hangs on her stays on her own sockets.
* **Clouds** (`clouds.js`, code-painted cards): in place of `world.clouds`' 16 and the weather's 22 (`atmos/sky.js`: read from its `userData.list` + `cover`), tinted by the same shared material.
* **The self-check** (`check.js` = the decision, no imports; `device.js` = this device's frames, note, storage). With the switch on (or `?artblock=check`) a device sees TODAY
  first: it times its own frames on the block (windows of 30, the 2 longest dropped, the median window; only like with like: foot / car, along / across, day / night, resolution), then NEW.
  ≥ 12 % **and** ≥ 1.5 ms longer = TODAY is timed once more (heat); still quicker → today's look, noted in `localStorage.luluLook` per graphics level + `LOOK` (raise it when the look
  changes: everybody looks again) and the files are let go / never fetched again. The look changes only while the block's box is out of the picture (`seen()`), first time too. The card
  gives up while NEW stands, the page dies twice with it up (`wake()`), ≤ 2 GB (where the browser says) → today's look. While NEW is timed `gfx.still` keeps AUTO from lowering the
  resolution (≤ 8 s, never under ~33 fps). `?artblock=1 / 0` force it: not timed, not noted. An error in the hook → today's look for the visit. Test `artblockcheck`.
* **Street things are solid** (`solid.js`): trees, benches, mailboxes, baskets, hydrants, crates get the collider the town's equal has (same `kind`, same size), tagged `artblock`, added once a
  town through `T.addCollider`, `off` unless NEW stands (and until she and her car are clear). A new one goes in `block.js › PROPS` AND `solid.js › SOLID`. Test `artblocksolid` (solid, pavement no narrower, doors + the crowd's way free).
* Tests `artblock` (on), `artblockoff` (no trace). Pictures + measuring: `scripts/artblock/*.js`. Party parity: it only changes how what's already there is drawn; nothing is sent.

## The big idea (`features/bigidea/`, roadmap 88, `ci/bigidea`)

An idea is a SENTENCE of blocks; the town is PEOPLE WHO WANT THINGS; what happens is worked out from the two. Nobody writes outcomes.
Files: `blocks.js` (DO, WHAT, WHERE, HOW, KINDS, the numbers, RIPPLES) · `people.js` (INTERESTS, FIGHTS, RISKS, REPLIES) · `ideas.js`
(PURE; its header is the contract with `features/works`: Idea, World, Run, `check / price / answer / start / step / acts / act / change /
drift`; change it only by adding) · `data.js` (switch, clock, UI words, HEADS, card pictures) · `engine.js` (save `f.bigidea`, who she is,
purses, `tick`) · `screen.js` · `faces.js` · `ties.js`.

- **How it's worked out.** A thing's `tags` × the verb's `sign` (+ what the verb and the way add) = what there's more / less of
  (`effects`), louder where it hurts (`FEELS`: noise among homes). Each interest's `want` × that = for or against, how much, and the line
  they say. The start = the way's `pull` + who she is + the two sides; every beat the fights push down, friends push up, a risk may
  bite. ≤ 0 = it fell; all fights over = it stands. Same idea + world + beat = the same answer on every machine.
- **Who notices** (`notice.js`, pure): `loud(run)` = size, more while it's fought over, less once people are used to it → `REACH[n]` says
  what it reaches; `knows(run, world, { town, street })`, `person(run, world, at, k)` → what the k-th person says + does (`act`: stop / point /
  photo / argue / look / pass — nothing plays the gestures yet), `topic(run)` → a picket line (its id travels between friends).
- **One row for everybody** (`ideas.js › ONE ROW`): who she was that day, the beats it has lived, her answers, other players' yes / no by beat.
  `replay(row)` works out the run; whether an answer WORKED is rolled there, never sent. `engine.js › rowOf(run)`; `ctx.bigidea.going()[i].row`.
- **The town feels it** (step 2). `feel.js` (pure): a LAW about a price beats the market (`LAW`: free 0 · cut × 0.75 · frozen × 0.9 · raised
  × 1.15, only on Tuesdays = only on a Tuesday), else the town's number moves it 1 % a point inside `BAND`; `WHY` = the reason said out loud, `TAG`
  = the chip. `world.js` hands it out: `ctx.bigidea.till(n, "food" | "slice" | "bagels" | "rent" | "fare", town?)` → `{ n, was, tag, say }`,
  `price(key, town)`, `lever(town, key)` (inside `ctx.policy.of`: meters, roads, patrol), `record(town)` (election.js: both ballots). Readers, one line
  each: `shops/kit.js › offer + react`, `purpose/groceries.js`, `realestate/rent.js` (the whole day's figure moves, so one more house always adds; a raise
  empties a flat now and then), `playershops › leaseDay`, `coach › fareNow`. A new price: a row in `KEYS` + `till()` where it's shown AND paid.
- **People act it out** (step 2). `signs.js` puts a board at the kerb for each idea in the town she's in (`feel.js › signOf`: a question while it's fought over,
  then the law; frozen ones have icicles); `SG.sites` = where. `scenes.js` (pure) turns an idea + its loudness + who's fighting it into people: `FIGHT[k]` =
  what each way of fighting looks like, `DAY[what]` = a parade, a cook-off…; `street.js` stages it with homes' own crowd (`crowd.js ›
  crowdGather` / `crowdNotice`), `props.js` = what they brought (one mesh). ✋ on them = the same answers as on her phone, said to their face. ≤ 2 scenes near
  her, ≤ 15 people each, nobody on Shabbos / Yom Tov. A new way to fight needs a row in `FIGHTS` AND `scenes.js › FIGHT`.
- **What it costs her** (`court.js`): a lawsuit = a case in 2B (`ideas.js › defences`: the one that answers what they're afraid of works); a forged order found
  out = the paper + a judge, and a warrant if she never comes; the Don's cousins = Moishe asks (`ways.js`); a big one = Gelt Street (up a hair, down more).
- **Her shop is a shop** (`fronts.js`): an idea that funds / opens a shop takes a dead front on its street; `ROOMS[what]` = who's behind the counter.
- **Ways in** (`ways.js`): the pad on the mayor's desk, an empty front's ✋, a row on Mr. Gelbfish's menu, `ASKS` = people who walk up with a wish (a row in
  react's situations), a plea against somebody else's idea.
- **Other people's ideas**: a run with `by` (an interest) + `name`; `engine.js › othersBegin` starts one every 45 minutes of play, one a town, `ideas.js › ideaOf`
  finds the sentence he'd love most; she backs or fights it (`sides_` / `side`, `answerTheirs`), it runs out by itself, it never costs or pays her by
  itself. `going()` / `needsHer()` are hers only, `theirs(town)` the others'.
- **Building against it** (`ideas.js › rivals / duel`): ≤ 3 ready sentences across from a run (the opposite law, another shop, a ride on another lot, a CAMP:
  `WHAT` kind `camp` + `DO.put`, drawn by `props.js` left of its board). `opts.vs` = the run's id, `opts.vb` = the interest that minds (never a child): it's in the
  sentence and fights first. An npc's idea loses `duel()` a beat to hers (`engine.js › beatRun`); a PLAYER's is never touched: starting it is her one "no" (the
  relay's `cast`). When what it was against is gone, a camp has done its job (`alone`); a shop or a ride goes on.
- **No permit** (`opts.permit` "none" / "bent"; `TUNE.noPermit`; the talk `permit.js`): cheaper, and Inspector Pinchas's stop-work order comes at once
  (`foesOf`; a cousin's permit gets by 4 times in 10). `paperOf(run)` → null | { who, name, night } = THE CONTRACT with features/works, pure, from `replay(row)`: up and
  not `night` = the building waits and no ribbon is cut. Two more answers: `late` (buy the permit: legal, dearer than at the start) and `night` (carry on after dark till the
  next beat; heard = a bigger fight + `court.js › nightwork` in 2B, once a building). Fell to the red paper = the town may keep it (`run.seized`); stands = grandfathered.
  bigidea calls `ctx.works.paper(site, p | null)` and `ctx.works.lose(site, "seized")` (only once `ctx.works.seizes` is true); the ✋ on the paper = `ctx.bigidea.paper(site)`.
- **Two players behind one idea** (`mates.js` ↔ `server/ideas.mjs › PARTNERS`; `WORLD.ideaMates`, told as `cfg.mates`; without it nobody is offered it): ask → the owner says yes to
  one. The row carries `m` (who), `j` (the beat she joined: `TUNE.mate` = what two are worth) and `p` (her answers, counted on the NEXT beat, so the owner's `a` never changes under
  her). Her runs are `E.GUESTS.part` (read through `/ideas/hello`, never saved); `S.with[id]` = what she paid. She pays `shareOf` once and half of each upkeep; the owner's
  phone bills the other half; a shop earns each a rate on her OWN coins. Forged / heard at night = both in 2B (`bigidea:blame` / `bigidea:caught`). No coins between accounts.
  Extra requests: one `hello` every 2 minutes while she has a partner, asked, or has a law in the book.
- **A town never fills up** (`engine.js › busy / othersIn`): a fight counts 1, what stands ½ (hers, theirs, guests', the lots'). `OTHERS.slower[busy]` × `every` till an
  npc's next idea; 4 and more = nobody starts anything, and a standing one of theirs runs out sooner (`crowded`).
- **Everybody's laws** (`relay.js`): what she starts goes into the one registry (`server/ideas.mjs`, the client is works/net.js) and takes the row's id before its first
  beat; each beat is asked for there and brings back what the others said. Theirs are read every 3 minutes in the town she's in, `replay`ed, and kept in
  `engine.js › GUESTS` (never saved; ≤ 3): `E.all()` = hers + npcs' + theirs is what signs, scenes, prices and the paper read; `E.S.runs` is what's
  hers to answer. A yes or a no, once (`vote`), 🚩 `report`. Her tenants' rent ignores them (`price("rent", town, true)`). The relay runs
  the same `ideas.js`: change the rules there → the relay is redeployed, or the two disagree and her law goes on in her own town.
- **An older phone, a newer relay (or the reverse)**: a beat says which rules the phone plays by (`ideas.js` › `RULES`, a number made from the tables;
  **count `CODE` up when how a beat is worked out changes**). Other rules, or none said: the relay keeps the row and ends nothing by itself; her phone
  sends `/ideas/end` when it's over. An answer the relay doesn't know (`ANSWERS`) is left out. If the relay says it fell and her phone says it didn't, it
  goes on in her own town. A change to `ideas.js`, `blocks.js` or `people.js` still wants a relay deploy: tell the coordinator.
- **How to add a row** (then `node scripts/bigidea-read.mjs 50` and READ it, then `bigidearules`):
  *a thing* → `WHAT`: kind, card, its names in a sentence (a / the / bare / free), cost, keep, tags (what there's MORE of when it's there),
  push (the town's numbers when it's there), `say: { interest: line | [when more, when less] }` for the joke only this thing gets; a picture in `data.js › PIC`.
  *a verb* → `DO` (the kinds + places it takes, sign, adds) + `GROUP` + a headline in `HEADS`. *a place* → `WHERE` (a lot: `addWhere`).
  *a person* → `INTERESTS` (want, fight, nature) + a face in `faces.js`. *a tag* → `TAGS`, and at least one interest must want or hate it.
- **Money** (rule 5): nothing pays before it stands; a shop's till is a rate on HER coins (`TUNE.payback` 240 beats ≈ 60 h of play), each
  further shop × 0.94; a tax fills the town's purse (`S.purse`), never hers; upkeep is a sink. The town's money can never reach her wallet here.
- **Cost:** `tick` returns on its first line while she has nothing going; no meshes, no per-frame DOM.

## Ruckus (`features/ruckus/`, roadmap 90, `ci/ruckus`)

Cartoon fighting as ONE engine: a hit = WHO × WITH WHAT × WHERE THEY STAND. The plan + the lines that hold: `3d/docs/next/ci-ruckus.md`.

- **Who = a body** (`body.js`): `PedBody` (homes' crowd — `crowd.js › stuntPed(p, S)`: while `p.stunt` is set the street's own life waits and the same
  instanced figure is drawn from S: place, pitch / roll about its middle, squash from its feet, `pose`) or `RigBody` (a rigged Person; the pose goes through
  `GESTURES.ruckus`). `people.js › offers()` is an ALLOW-list and `never(p)` is asked again by `engine.js › hitPed / join`: never call past it.
- **The timeline** (`moves.js`, pure): `SWINGS` (k 0…1 wind-up, 1…2 blow) and `Tumble` (squash → fly / stagger → bounce → down → up → dizzy → done; a wall or a car → splat → pop).
- **What next** (`engine.js`): `answer()` → `ANSWERS[nature]` or `fight()` (square → 0.62 s of wind-up she can see → blow; two swing at once at most) → `goHome()` → `free()`.
- **Her side** (`hands.js`): the press, her strike + being hit as `ctx.foot.script`s; `ctx.ruckus.owns` keeps houseitems off the button, `.takes` makes garage's pepper wait for a tap.
- **Add a weapon:** a row in `data.js › WEAPONS` under the bag item's id (weight, reach, noise, `how` / `quick` = a SWINGS name, `snd` = a sound.js name, `pal`, words, charge, spin). Nothing else.
- **Add a person's answer:** a row in `NATURES` (weights `w` / `m`, lines; `fight` + `hits` + `with` = they hit back) and, if they DO something new, a function of the same name in `ANSWERS` (`(a, dt) → still going?`, it writes `a.b.S`).
- **Somebody another feature runs** (`guests.js`: a cop, a crook): `ctx.ruckus.addGuest(() => ctx.ruckus.guest(eventObject, { role: "cop" | "crook", person, alive(), can(), hold(on), set(x, z), struck(W, power) }) | null)`. `hold(true)` = the owner's tick must leave the
  body alone (foot's chase, underworld's pickpocket and crime's porch pirate look at `.ruckus` on their own object); `struck` tells their story (foiled, tackled, a charge). houseitems' BONK asks `ctx.ruckus.bonk(person)` first.
- **Food** (`food.js`): a weapon row with `throws` (leaves her hand, up to `far` m) or `jet`; its look + whether it sticks = a row in `FOOD`. `feed(p, …)` = a hit + cream on the face; `startFight(actor)` = the fight (mode `food` in `engine.js › MODES`, `stop()` ends it: a child near,
  the time, too few). In the air / on faces: one instanced mesh each. Another mode = a function in `MODES`.
- **Things that break** (`things.js`): `LIST` is laid out from `ctx.town.fronts` (same everywhere: the front's number), a new kind = a row in `STUFF` + `LOOKS` (whole, in bits). All of it near her is ONE mesh, rebuilt when something changes or she has walked 25 m (45 m on LOW, else 70).
- **In a room** (`brawl.js`, called from `interiors/bar.js`): a room's person on loan = `rec.stunt` (the interiors engine leaves them alone) + a `RigBody` + a `Tumble` with the room's own `solid` (its walls, its `cols`) and its own particles / bubbles. The brawl starts on `rt.every`, so a public room starts it on
  everybody's screen at the same beat; what SHE does in it is hers. The cloud: one instanced mesh of puffs + five small meshes. `endBrawl(rt)` puts everybody back, whenever.
- **The ring** (`gym.js`, `ring.js`, `ringdata.js`): the room is `ctx.interiors.ruckusgym`; its door = the first front on Avenue J that is CLOSED for good (`addGoneSign`: nobody can lease those, tag `ruckus:gym`). `startBout(rt, row, onBoard)` spawns the opponent (`rec.stunt`), `boutTick` drives both from the def's `tick`
  (she's the engine's while she walks, a `RigBody` with `rt.lock` while she swings / rolls / flies), `RopeTumble` = a Tumble whose wall gives them back, `endBout(quit)` always puts everything back. Add an opponent = a row in `FOES`, then `node scripts/looktest/ruckusladder.js` (a masher, a hammerer and a reader against each: ~1 min).
- **What comes to her** (`comes.js`): modes `mug` / `mugged` / `collect` in `engine.js › MODES`, `join(p, COMES.grudge)`; `options()` says what could come, `come(what)` starts it, `tickComes` is the clock (time on foot in town only) and ends any fight when a child turns up. Another one = a function in `come` + its row in `COMES`.
- **Launchers, traps, the piano** (`toys.js`, step 4): a launcher = a WEAPONS row with `launch` (never in gentle, always the big one) + one of `throws` / `jet` / `spring` / `gift`, `back` (how often it goes off the wrong way: `fire()` → `R.boom`, played by `boom()` on her next free
  frame, power < 0.55 = never a heart), its bag row in houseitems (`uses`, a shape in `props.js` that points down her arm) and `RK:<id>:1` at the END of the WIRE (56 codes; `multiplayer/net.js` drops 64 and up). A trap = a row with `trap` (never swung), houseitems' verb `LAY` → `lay()`; `TR` is walked only while something lies there; `hitPed(…, { slip | press, unseen })`.
  Fishel (`SPOTS.fishel`) and the piano (`LIST` kind `piano`: smash / owner / bill / sweep / back are things.js') stand at the two free fronts nearest the pizza shop, the same for everybody; prices + odds in `TOYS`. Children: `childNear` at the target (4.5 m), the trap (5 m), the X (9 m). Film: `scripts/looktest/ruckustoys.js`; tests `ruckustoys`, `ruckustraps`.
- **With a friend** (`pals.js`, step 5): a match lives in `PL.M` on both devices, made only by an ask (`rka`) and a yes (`rky`) with both `S.pals` on (⚙️, off by default). While it's on `aim()` returns the friend and nothing else, `begin()` skips nobody's rules, and her swing goes over as `rkh`; `take()` on the TARGET's device
  checks the match, the sender, the weapon (`palWeapon`: nothing used up or fired), the distance and the pace, then calls `HER.hit({ free: true })` (never a heart). `rkd` = I'm down, `rkx` = enough. The group's own broadcasts: no relay change. In a group the street itself is still left alone (`live()` is false). Test `ruckuspals` (`RUCKUS_SHOTS=<dir>` = both screens).
- **The camera's step aside** after a big hit is not on LOW (it cost ~10 ms a frame there), not for something thrown, not in a food fight.
- **Listen:** `ON.push((ev, d) => …)` / `on("ruckus:hit" | "answer" | "hurt" | "won" | "over" | "up" …)`.
- **Cost:** nothing out → no tick; one instanced mesh for all birds, one for all stars. A brawl of ten on LOW from one fixed camera: +1–3 draws, the frame's time the same (4 alternated pairs, `scripts/looktest/ruckusperf.js`); with the camera's step aside (`… ruckusperf.js free`) the picture shows more street: ~+45 draws, ~+20 % frame time in software WebGL while it lasts (≤ 4 s).
- **Party parity / golden rule 11:** in a group the street's fights are off; only the match with a friend (above). A stranger near her SEES it (a pie and what it starts too; a window she breaks breaks there): her strike is a code on her own update (houseitems' `ha`, `act.js › WIRE` `RK:<weapon>:<big>` — append only, 0 messages); `ctx.ruckus.playOther` plays the swing there and sends whoever stands in front of her in THAT street flying (`hitPed(…, theirs)`: no law, memory, coins or fight for the one who watches); her own knock-down is foot's animCode 4. Shared walkers stop for a wind-up (`ped.holdT`) and catch the clock up after. Test `ruckusfriends`.
- **Children outside the crowd** (rides, queues, booths, parades): `people.js › otherKid` — any figure from a child's model within `TUNE.kids`; asked only when she's about to start something. Tests `ruckustowns`, `ruckustouch` (`up`).

## What gets built (`features/works/`, roadmap 88 B, `ci/works`)

Plan `3d/docs/next/ci-bigidea.md`, hand-over `3d/docs/next/ci-works.md`. Switch `tune.js › SWITCH` (ON; `?works=0`: the plot is coneypark's empty lot again, her save is untouched).
* **A ride is six numbers and the clock**: `{ move, theme, size, speed, safety, seed }` (`ride.js › clean` makes any junk into one). `moves.js › make(R)` → `car(i, u, m)` / `parts[].at(j, u, m)`, pure functions of u = seconds into the ride; at u 0 and `dur` everything is where she gets on. `ride.js › at(r, now)` = the round: 12 s loading → the ride → 17 s spare; trip n jams when `h01(seed, n)` says so, and uses the spare time to hang there. Same numbers + same second = the same picture on every screen, 0 messages. The bumpers are played through once with + − × ÷ √ only, so every machine gets the same bumps; the coasters' timetable is energy, as `coneypark/track.js`.
* **A new move** = one row in `moves.js` (stay inside x ± 14.6, z ± 14 round the ride's middle; `row: true` when cars stand one behind another: a closer face camera); **a new theme** = one row in `themes.js` (`car(k)`: floor y 0, bench top 0.62; `prop(k)`: about 3 m, on y 0). It works with all the others; run `worksrules` and look at `scripts/works-sheet.js`.
* **Drawn as** decor's Kit: one merged mesh a material for what stands still, one for the front, an InstancedMesh a turning part, the cars, the riders: 7–12 draws, 14–40k triangles. From the other end of the beach only the parts big enough to see are drawn (`Bag.bigFirst` + `B.way`: −60 % triangles past 95 m on LOW). `Bag.rising()` sorts the parts from the ground up, so `B.rise(k)` (a growing draw range) builds it bottom first, for nothing.
* **A lot** (`plot.js › makePlot`, one for each of `lots.js › LOTS`): one attraction (`ctx.coney.addAttraction`, ids `works`, `works2` … `works7`, plots `extra`, `extra2`, `extra3`, then `sand1` … `sand4` on the beach, their fronts to the boardwalk) that shows whatever stands there: empty (coneypark's `lot.js › makeLot`, each with its sign) → site (`site.js`) → ready → open. `index.js › plug()` takes a lot down and up again when what's on it changes, never under somebody riding or choosing. A lot opens when the ones before it are taken. **A new lot** = a row in `coney/layout.js` + one in `lots.js`, marked `late` until the relay has been deployed with it (`/ideas/config` says which lots it knows, `net.js › knows` offers no other; an older relay: none of the late ones), a sign in `lines.js › SIGNS`, twelve free seat numbers. Riding = a foot script on coneypark's `kit.js` (a clock a lot; seats 4084–4095, then 3860 + 12 a lot, on the sand 3400 + 12 a lot: six, and the same six with hands up; `kit.js › seatOf`).
* **The town lots** (`townplot.js`, `building.js`; two each in Midwood, Lakewood and Manhattan, the last two `late`): `towns/<id>.js › clearings` = a gap in a face of houses. `build.js` throws the same dice as before and leaves out only the houses in the gap, so no other front door gets another address (a `uses` lot re-rolls the whole town after it). A lot stands in the scene while she's in the town (`index.js › townPlug`), its ✋ opens the Big Idea AT the lot, and what she says goes up there. `building.js › buildThing(idea)`: one recipe for each WHAT of kind `shop` / `work` (21), 2–5 draws, 2–9k triangles; a new one = a row in `HATS` (a shop: the big thing on its roof) or `WORKS`, plus `SOLID` and `lines.js › USE`. Look: `node scripts/works-sheet.js buildings --each kind --n 21`. **Rooms** (`room.js`): a new one = a row in `KINDS` (`(X, g)` → `{ act: [x, z], wall, floor, go() }`; `X.piece` furniture, `X.many` n of a thing, `X.loose` things that fall and come back, `X.gift` one that flies into her hands, `X.stock` a shelf, `X.tick`); `hasRoom(what)` then opens the lot's door by itself, the keeper goes inside (`townplot.js › menu(io)` is the same menu at a door or a counter). A record is `{ kind: "thing", i: idea }`; only shops have a box (`rows.js › isShop`).
* **For everybody** (`net.js` ↔ `server/ideas.mjs`, `WORLD.ideas`; off, down or no username = her own town's, the same code). `rows.js › places(town)` is the one answer to "what stands where": the relay's rows win; HER OWN records (this device's save: what she paid, the box, the paint, `rec.id` = the row) follow them. `index.js › start`: the lot first, THEN the coins; `reconcile` after `/ideas/hello`: a row she has no record of, a record whose row is gone (`fell` / `reports`: gone, a letter from Mr. Fink with what it fetched; anything else took only its PLACE: `register` puts it on the next free lot as it stood, and till then it's at a fair in New Jersey, the box still hers). A stage comes from the row's times, never from beats. A stranger's fare goes to nobody.
* **Coney's powers** (`power.js`: a `coney` piece of its own, `addPiece("power")`; saved in `works.pow`): `lift()` → `{ fame, rung, fear }` read by bigidea's `engine.js › world(town)` and so by `packWorld`, i.e. it's in the row like everything else about who she was that day. `chair()` is worked out from the list, nothing sent. The seven are one merged mesh from afar and real people within 19 m. Seat 3448 = the golden chair.
* **The red paper** (`papers.js`, both kinds of lot): `mood.js` says `paper` (the row's stop-work fight) and `framed`; `ctx.bigidea.fights(site)` / `answer(site, who, act, pick)` = the same acts and the same luck as the phone's page. `fall()`: `index.js › plug` lets a thing that's gone come down first when she's near (`rise(1 → 0)`). `lots.js › HURRY` (no permit: × 0.7) is the relay's number too.
* **The town's answer** (`mood.js`): a row → bigidea's `replay` + `notice.js`, so people beside it say the same things and carry the same signs (size 4 and up) on every screen.
* **Money** (`books.js`, pure): `perBeat(r, { beats, painted, n, paid })`; `index.js › earn` runs on played time, never on Shabbos / Yom Tov. Coins come in at three places: the box, the scrap, what a ride they took down still fetched (`TUNE.fell` / `reported`, always under what it cost).
* **With `features/bigidea`**: an idea `{ do: "build", what: coaster | spinner | slowride | wheel, where: "coney:extra", opts: { move, theme, size, speed, safety, permit } }` goes straight into `raise(idea, lot, { paid, mins })`. Mr. Fink's plans (`plot.js › plans`) are the way in until its screen opens at the lot.
* **Party parity / golden rule 11**: with `WORLD.ideas` on, everybody has the same lots and rides (`workspals`: two pages, one relay). Off: friends see her sit in her seat; what stands on THEIR plot is their own. Nothing in Dina's mode.

## Landlady: the people in her houses (features/landlady, ci/polish-connect 2026-12-23, roadmap 92 › rich play)
Played before it: five days as the landlady of six houses = six mailboxes and no word from anybody.
* **One thing a played day, never two waiting** (`rules.js › pickNext`, pure). `newDay` runs on realestate's day; time in here is `S.played`, days she played. She settles it early and plays on (`TUNE.again`)? One more that day. Nothing new on Shabbos / Yom Tov.
* **Tenants** = `realestate/data.js › TENANTS` (a save keeps the number: only ever ADD at the end; `only: true` = never sent by the realtor). Their story: `people.js`, chapters of two kinds: a **job** (`jobs.js`, hands-on in the house) or a **question** on the doorstep (`a: [[button, { cost, mood, say, react, tale, gift, does, needs }]]`, at least one free). Mood 0 = they move out, story told + mood ≥ 3 = a tenant for life. Not going for `TUNE.wait` days: they manage, mood −1. Moved out and back in? The story goes on where it was (`S.story`).
* **Not only tenants** (`posts.js`): `POSTS[id]` = { has() she owns it, at() the town's own spot, look, story, last }; kept in `S.posts["@id"]`, same chapters, same one a day; they never "move out". `needs:` in an answer = `OWNS` (shop, machine, house, mayor, company) or index.js › `NEEDS`: an answer that only shows when she has the other thing too.
* **How she finds out**: a text from the person (💬 Messages), who then stands at the end of the front walk and waves (`stand`), ✋ first within 2 m. The home's row on the Map says who is waiting.
* **A job** never fails, it has a clever way and a silly way; nobody says which. New one: a branch in `setupJob` that calls `end()` once + a price in `HANDYMAN.cost` + a line in `ASK.leave`.
* **Mrs. Luxenbaum** (`rival.js` words, `rules.js` numbers): from two things owned (homes, shops, machines, a company). Visits every third day: the tape, a fruit basket for the least happy tenant, her sign on the lawn, a rumor (react's street line says it too), a check for an empty house, 🔨 an auction. It ends after three auctions she lost or overpaid, or five kind answers: she rents from Lulu (tenant 9).
* **The auction**: a house that is nobody's, not on the realtor's board and within her purse; from 0.97 × today's value; her limit is 1.00–1.35 × (seeded), she holds her pearls near the end (Mrs. Feigenbaum explains it). What she wins is taken off the board in this save (`registry.addSource`) with her sign on the lawn. `ctx.realestate.buyAt(id, n)` signs at a shouted price, through the shared registry.
* **Money**: sinks only. Winning low and selling through the realtor loses (test `landladyrules`); her check is 0.95 × value.
* **Rent's empty days** used to come ten in a row for one house (consecutive days hashed side by side); `rent.js › hashOf` mixes now, the average is the same.
* **Party / golden rule 11**: her own business, solo (`live()` is off in a group), like connect. Nothing in Dina's mode.
* **The talk's camera** (`hold`): from the street side, `TUNE.camSide` behind Lulu, both faces in the picture (the auction: straight across, all three); through `ctx.cam.cinematic(…, { see })`, so walls and hedges give way. Over their head as she walks up: a hail (`HAIL`), never the line they are about to say.
* Tests: `landladyrules` (node, seconds: the data, 120 days, the auction's money), `landlady` (30 s, played).
