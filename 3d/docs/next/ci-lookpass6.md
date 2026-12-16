# ci/lookpass6 — look pass 6: THE FIRST TEN MINUTES + THE PHONE (2026-12-16)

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

## Status

Waiting for the coordinator's GO before fixing.
