# ci/lookpass6 — hand-off (look pass 6: THE FIRST TEN MINUTES + THE PHONE, 2026-12-16)

A brand-new player on a touch phone: cleared storage, no `?test`, the real clock — the loading screen, the title, the
name card, ▶ PLAY, the first steps, getting in, the first drive out of Midwood, and every 📱 app. Upright 390×844,
sideways 844×390 and the small 667×375, scale 1.

## The survey

`scripts/lookpass6survey.js` (not a test; `NODE_PATH=/opt/node-tools/node_modules node scripts/lookpass6survey.js
<tag> [up side small]`, `LP6_PART=load,first,drive,phone`, `LP6_DIR=<out>`) — one fresh browser per shape, taps like a
player (the name card's first idea, ▶ PLAY, the WALK stick, GAS), shoots at fixed real-time moments and logs what's on
screen. Raw pictures → `3d/docs/qa/lookpass6-raw/` (not committed).

## STEP 1 — the 12 worst things (ranked), BEFORE sheets `3d/docs/qa/lookpass6-NN-<name>-BEFORE-2026-12-16.jpg`

| # | What a harsh reviewer screenshots | Where (likely) | Sheet |
|---|---|---|---|
| 1 | **The name card is the first screen** — 1 s after the title a form covers it: five equal pink buttons (3 ideas, Use, More ideas), a 🪪 / 🙈 / 🎲 emoji, a big gap; **sideways and on the small phone it runs off the screen** (More ideas / Later can't be seen) | accounts/ui.js | 01-namecard |
| 2 | **The first drive crashes in 2.5 s**: the car waits nose-out in the driveway, GAS = straight across the street into a house (a heart, a red flash, "That's coming out of the gas money!", 45 mph sideways) — and seconds later a street scene (⏭ SKIP) takes the wheel away | world/depart.js, community | 02-firstcrash |
| 3 | **The first-drive lesson**: big dark cards mid-road (ROAD TRIP!, then STEER for up to 99 s while she already holds GAS), 8 pips of highway steps (coins, close calls, honk) on a town street | meta/tutorial.js | 03-tutorial |
| 4 | **Loading** is a plain card on a flat blue gradient, a stray grey bar behind it (the empty screen card), a flat logo unlike the title's sticker logo, then a hard cut to the title | index.html, style3d.css, hud.js | 04-loading |
| 5 | **The title is always sunny; ▶ PLAY cuts to the world's real hour** — here from a bright afternoon to night with a moon in under a second | world/home.js titleShot, daytime | 05-titlehour |
| 6 | **Frame one's goal pill** "📋 0/3 💼 Side job 53 m ⊗": two things in one tiny pill, a pink cone stuck in a house wall — while Messages says the next thing is milk from the makolet | day, hud objective | 06-objective |
| 7 | **📱 Camera (photo mode)**: an emoji toolbar (⛅ 🚗 📒 👁️ ✖), tiny labels, the top chips wrap to two lines upright, a sentence of instructions on the picture | features/play? photo mode | 07-photomode |
| 8 | **📱 Messages** opens on 7 status rows (Ima's list, On my screen, Boosts, flights, licence, who you are, wallet, lotto); the actual texts from Ima and Avigail are below the fold; a thread is one bubble on an empty page | phone/inbox.js | 08-messages |
| 9 | **On foot, walking into the hedge / a wall** puts the camera inside it or right in her hair | foot camera | 09-walkcam |
| 10 | **Getting in**: "Day 1 +25" lands mid-picture on the car and on top of the "→ Avenue P" sign (small phone); sideways the speed strip floats top-centre under the pill | meta progress, hud sign | 10-getin |
| 11 | **📱 Map**: a small map with tiny pins; the first place listed is an EV charger ("Shlepercharger"), not her next stop; lines wrap mid-phrase; emoji in rows | phone map app | 11-map |
| 12 | **Words a new phone player doesn't need**: "🎮 Got a controller? Pair or plug it in, then press any button." on the title on a touch phone; 📱 Jobs locked by "Finish the driving lesson first 📝" (she doesn't know she's on a lesson) | core/screens.js, phone/apps.js | 12-words |

Also seen (not ranked): the phone's home screen, Contacts, Radio and Friends already look finished; sideways, Radio's
big card leaves one row of stations visible; the phone home sideways drops the two message cards.

## What was done

The coordinator's GO came as groups, in this order: B → A → C → D → F → E → G (its decisions: the first pull-out ends IN
the lane, drawn; no lesson cards — coach hints only, town steps on the street, highway steps on the highway, never wait on
a move she's making; the name card stays but redesigned; the title at the world's hour; no controller line on touch; G
collision only — lookpass5 owns the door-entry / get-in camera moves). Each group: its own branch cut from main fe12fe86,
a test that fails on main, local runs in a clean worktree, BEFORE/AFTER sheets in all three shapes. Land order: any (each
is independent); `ci/lookpass6-handoff` (this file, the AGENTS row, the What's New note) last.

**State (2026-12-16, late):** A, C, D, F LANDED (main 20866fae). Round 2 on the coordinator's review: B's pull-out camera made
a chase-style swing, E keeps the world's markers out of her photos, G keeps the lens under the porch roof's height. B, E, G
have main merged in and wait for the coordinator's GO.

| group | items | branch @ head | what changed | test | sheets |
|---|---|---|---|---|---|
| B | 2 3 10 | `ci/lookpass6-drive` @ 2c85c081 | world/depart.js: the FIRST pull-out from home (town, `worldHome.drives` 0) is drawn — a cubic from the driveway into her lane toward the way out, steered on real physics at ~4 m/s (`PULL`); round 2: its camera is the chase cam's own pose looking down the street she'll take (`PULLCAM`) — beside her car at the driveway, close (the car 22–38 % of the picture's height), round behind her as she turns, the chase cam itself at the hand-over (no blend: each 2-frame step ≤ 0.5 m, < 1°); she gets the wheel lined up, rolling (`?pullout=0` off). Also artpass accepts the goal line's own distance chip (`.dc-far`, from D). meta/tutorial.js: no cards — a ghost thumb on the control (touch) / one chip at the bottom (pad, keys); what she's doing counts from the first frame (holding GAS passes GAS unseen); GAS/STEER/BRAKE where her first drive is, NITRO/HONK once on the highway (`metaHw.tipsDone`, never blocks). meta/progress.js: Day 1 docks under the hearts/coins (and the goal line) on touch | `lookpass6drive` (+ the car's size on the picture + the hand-over step; meta, artpass, cardui2 updated) | `lookpass6-B-firstdrive-{up,side,small}-BEFORE-AFTER`, `lookpass6-B-pullout-strip-{up,side}-AFTER` |
| A | 1 | `ci/lookpass6-name` @ 8807eff6 | accounts/ui.js: the field first, 3 ideas as small chips (pick → in the field, lit; the first pre-filled) + a drawn die, ONE primary "Use this name" + Later beside it, drawn head + shield, whole in all three shapes; always 3 ideas | `lookpass6name` (+ accounts, qa19: pick, then Use) | `lookpass6-A-namecard-*` |
| C | 4 5 | `ci/lookpass6-title` @ a1f644b1 | index.html/style3d.css/hud.js: loading = the title's sky + sticker logo, a drawn street, her car driving the progress road; #screen starts hidden (the stray grey bar); a 0.5 s fade into the title. world/index.js `titleLookFor`: the title drawn ≤ 1.5 h off the device's hour (golden by day, dawn from 5, blue hour after 18, night as it is); atmos LOOK_EASE 2.4 s | `lookpass6title` (+ icons updated) | `lookpass6-C-loading-*`, `lookpass6-C-titlehour-up-*` |
| D | 6 12 | `ci/lookpass6-goals` @ fe3dfdcd | day/index.js: the goal line = a drawn list + pips, the next thing's drawn picture, the distance chip; `ctx.day.next()`; the 📱 list's Next is the same. core/screens.js: no "Got a controller?" on touch. phone/apps.js: "Jobs open after your first drive.", no emoji blob on the lock | `lookpass6goals` | `lookpass6-D-*` |
| F | 8 11 | `ci/lookpass6-phoneapps` @ 44191649 | phone/inbox.js + look.js: Messages = Ima's list, the chats, then a "Your stuff" tile shelf. pins/map.js: her house / next stop / shops first, help + chargers last; drawn row pictures; no leading emoji; bigger pins | `lookpass6phone` | `lookpass6-F-phone-*` |
| E | 7 | `ci/lookpass6-photo` @ aa250acc | play/photo.js: a camera app — drawn round tools over the shutter row (filter swatch, the last photo as the Album, a green Done), no top chips, the how-to line only the first two opens; round 2: while it's open the world's markers (her car's pink cone, the goal beam, every `WorldBeacon` "go here" light from openworld/marks.js, the tamper beacons) move to a layer the camera doesn't draw — back on Done | `lookpass6photo` | `lookpass6-E-photomode-*` |
| G | 9 | `ci/lookpass6-walkcam` @ b5a68f5a | world/home.js `houseCamClip`/`houseSolidAt`: the family house's real box (walls + the porch roof's overhang at its height) for the walking camera (foot's clipCam, `ctx.home.camClip/camSolid`); core/camera.js `SWING.tight` (a swing allowed on her lot when pinned) + `SWING.head` (never nearer her head than 1.2 m; not under a street tree, where it may not rise into the leaves); the pink car cone hidden by the lens; round 2: by / under the porch roof the lens stays EAVE_DROP under its height (`clip.maxYAt` → `ctx.home.lensMaxY`, eased; not while the boom is pinned short — the no-hair lift wins there) so the slab is above the picture, not a dark third of it | `lookpass6walk` | `lookpass6-G-walkcam-*` |
| — | note | `ci/lookpass6-handoff` | ONE What's New note `lookpass6-first-ride`, this hand-off, the AGENTS §6 row | — | — |

## Left / known

- `hudfit`'s Parking Challenge small-land case (banner × prompt) fails on main too — not lookpass6.
- In the first seconds of the first drive a street scene (Shomrim "a Crown Vic…") can still start; with no crash it no longer
  follows a hit. Not gated (the coordinator didn't ask).
- Optional, not done (A / C / F landed already): A's third idea chip on one row upright, C's upright loading group bigger, F's
  four "Your stuff" tiles in one row upright.
- G optional, not done: upright, right by her car the lens can look over the open car's seats.
- The pink car cone can still sit over a house wall when her car is behind the house corner on the first frame (the start
  camera's job: it tries to keep the car in view).
- G: right against her car the lens can look down into the car's seats (≥ 1.2 m from her head, not inside it); under a street tree it can sit ~1 m back (it never rises into the leaves).
- meta + world have no FEATURES.md entry; the lesson's new shape is described in meta/tutorial.js's header.
- `scripts/lookpass6survey.js` (on `ci/lookpass6-shots`) re-shoots the whole first ten minutes + the phone: `node
  scripts/lookpass6survey.js after up side small`.
