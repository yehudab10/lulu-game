# ci/soldiers — 🪖 soldiers on the streets of Israel (roadmap 62, the owner 2026-12-07)

## Plan (≤ 15 lines)
1. `features/soldiers/` behind `data.js › SWITCH` (off; `?soldiers=1`; a test page only with `&enable=…soldiers…`); live only in an
   `il` town (`ctx.region` il + Jerusalem / Tel Aviv), never Dina, never a party.
2. Figures: ONE instanced rig of the crowd's own `npcMan` (homes/rig.js — ~6 draws for every soldier) in olive + a merged kit per
   piece (cap, beret in the strap, radio, daypack, the huge pack, ponytail, boots on the legs, a hand prop) — drawn in full only ≤ 20 m and only the nearest 2 (4 in a scene); everyone else the crowd's one-draw far figure out to 150 m.
3. Routes + posts + off-duty people + scenes are DATA in `data.js` (street-relative, the town's local frame).
4. Trouble abroad today (inventory below) → a soldier who SEES it (range + cone + `plan.js › sightBlocked`, like the crowd's) →
   a whistle + the pair walks over + a warning bubble; again within 4 min → a black card, she's sat on the nearest bench, 20 s
   cool-down (trouble refused with a line), a react deed (Dodah Ruchie hears) / else one text; the 3rd that day → "You again?".
5. ✋ on any soldier (not the Kotel's two): say hi · ask the way (they point + 📍 ping) · (react on) be nice / pull rank.
6. Ambient scenes (≤ 1 every 5 min, she's near, nothing else on): the scooter on Ben Yehuda, the falafel line, the runaway ball.
7. Pure rules in `rules.js` (strike ladder, sight, scene gate) → `soldiersrules`; played checks `soldiers`.

## The trouble Lulu can make abroad (inventory, 2026-12-07)
| trouble | where it comes from | soldiers |
|---|---|---|
| standing in the tram's way | `town:tramNudge` (useit/station.js — the tram nudges her off the track) | ✅ wired (`tram`) |
| an e-scooter fast through walkers | no event existed — soldiers watch `ctx.telaviv.scooterDebug` (≥ 4.2 m/s within 1.05 m of a crowd walker) | ✅ wired (`scooter`) |
| a roll / a slide into people | no event existed — soldiers watch `moves/foot.js › footInfo` (rolling / sliding within 1.25 m of a walker; the walker says "Hey!") | ✅ wired (`bowl`) |
| Jerusalem's things to do (`jlmdo:*`: tour, list, clap, café, sheshbesh, postcard) | benign | — not trouble |
| the sem's curfew sneak (`sem:*`) | sem's own (the Eim Bayit) | — sem handles it |
| Tel Aviv's swim / matkot / night out | benign | — not trouble |
| tampering, foot crimes, jaywalking, hot-wiring, robbery | US-only (`US_ONLY`) or highway-only — never fire abroad | — n/a |
| messing with a stall | nothing in the game does this today | — nothing to hook (a later `ctx.soldiers.trouble("stall")` is one line) |

While a cool-down runs, `ctx.soldiers.refuse(kind)` turns the scooter rental (`telaviv/scooter.js › rent`) and the roll / slide
(`moves/foot.js › footMove`) into "They're still watching." — the only two lines touched in other features.

## What landed (landing 1, OFF)
- `features/soldiers/` (`data.js` · `rules.js` pure · `figures.js` one instanced rig + a merged kit · `index.js`), registered after sem.
- Jerusalem: 4 patrol pairs (Yaffo by Zion Square, Ben Yehuda, the shuk's side of Yaffo, the square inside Jaffa Gate) + 4 posts
  (Zion Square, the shuk's mouth, HaDavidka's tram stop, Jaffa Gate) + the Kotel lookout's quiet two; Tel Aviv: 2 patrols (the
  Tayelet, Rothschild) + Dizengoff's post. Patrols walk on the WORLD clock (friends would see the same places; 0 messages).
- Off duty: Itay's falafel on a Ben Yehuda bench, Shira's huge pack at the sherut stop, Yoni on the phone with his mother (not on
  Shabbos); Tel Aviv: Omer at the sherut, Eden with a falafel. 2–3 lines each; ✋ → say hi / ask the way (📍 ping + they point).
- The referee: seen (range + cone + `sightBlocked`) → whistle, the pair walks over, a warning bubble; again within 4 min of play →
  a black card, she's sat on the nearest bench (useit's seat), 20 s, trouble refused; Ruchie hears (a react deed when react is on,
  else one 📱 text); the third time a day → "You AGAIN?" — same bench, nothing heavier. No coins, no hearts, no lock-out.
- Scenes (≤ 1 per 5 min of play, ≥ 75 s in, she's walking near a pair, `ctx.engaged()` / dialog / calm all clear): the scooter on
  the walking street, the runaway ball, two over who was first in line.
- Stances (react on): Be nice → a warm line + a wave; Pull rank → "everybody outranks me. The CAT on this street outranks me."
- The kit has NO front straps and no aerial: on the round body they floated off it and, side-on, read like something slung.
- Phone perf at Zion Square (the test measures the same view with the soldiers hidden): the soldiers add 10 draws, ~11k
  triangles (2 full figures 9.5k + kit 0.6k + 7–9 far figures 1.1–1.4k). Frame peak upright 91 draws / 417k (without them
  81 / 437k), sideways 143 / 598k (without them 127 / 568k). Limits 260 / 600k. The first cut (4+ full figures, 36 m) was
  21k and broke 600k sideways — hence `TUNE.full` and nothing drawn behind the camera.

## What's left / not built
- No pair in Ben Gurion's hall (the terminal has its own crowd system; skipped as not cheap). No one asleep on the tram (skipped).
- The sideways Zion Square frame peaks at 598k of 600k triangles with them. The town alone already swings 568k–604k (the
  `jlmtram` test, which never loads soldiers, measured 604k on CI run 47750838580) — the headroom is the town's problem, but
  it means this check can flake until the town sheds some triangles.
- "Messing with a stall" has no game action to hook yet.
- Scenes use the soldiers' own instanced figures for the civilians (olive kit hidden), not the crowd's people.

## Suggested What's New (for the coordinator, once it's switched on)
🪖 **Soldiers in Israel** — pairs of young soldiers walk Jerusalem's busy corners (fewer in Tel Aviv). Say hi, ask the way, and
behave: roll into people and you'll get a warning — twice and you're sitting on a bench for a minute. Dodah Ruchie WILL hear.
