# ✨ The big polish (roadmap 92, started 2026-12-23): five builders, every part of the game

**The owner, 2026-12-23:** "send out 5 … agents on medium and high effort levels, and I want them to go through every part of the game and to figure out different things, from if there's anything that could be improved by making performance better, graphics better, immersion better, consistency better. Connecting everything together. Bug fixes. I pretty much want these agents to polish the game. Figure out how to delegate the tasks. And these things don't need to be small changes. If an agent realizes that something needs work, it could take its time working on a big task."

So: this is not a list of small fixes to tick off. Play your part of the game, find what most holds it back, and do that properly, even if it is one big job. Not new features for their own sake: what is there becomes better, truer and more joined up.

## Who has what (every feature folder has ONE owner)
| branch | part | folders in `3d/js/features/` |
|---|---|---|
| `ci/polish-home` | **Midwood + Lakewood on foot, and life at home** | town homes interiors foot openworld places horizon alive community shabbos seasons family life houseitems useit usables props goodfor decor clothes looktest lulu dina storefronts realestate repairs pins memory streets banter react day calm |
| `ci/polish-road` | **Cars, the highway, the law and crime** | journey garage parking roadevents cameos cars cardoors carcare rides exits lanes dealers fuel impound cameras dmv law crime robbery heist underworld fedprison ruckus tamper route highwaylook nozoom hustle partners roll |
| `ci/polish-away` | **Everywhere else you can go** | manhattan timessq broadway comedy cinema coney coneypark qtrain subway airport abroad jerusalem telaviv ilhotel soldiers hotel casino lottery arcade world atmos yeshiva campus shul pets animals farm |
| `ci/polish-connect` | **Money, work, power, the phone and the menus: it all connects** | meta onegame apps phone phonestore whatsnew fresh earn careers corporate wallst stocks finance bank ipo trade highlife scandal secretary cityhall power perks bigidea works adspend playershops shops market purpose secrets sem buzz connect coach play feel |
| `ci/polish-engine` | **How it runs: speed, memory, loading, friends, sound, controllers, tests** | dualsense native multiplayer together friends netping party accounts moves install unstuck bugreport + `3d/js/core/`, `3d/js/main.js`, `sw.js`, `server/`, `scripts/` |

**Also at work:** `ci/newlook` owns `features/artblock`, the new street look, the new people's bodies and new Lulu (roadmap 91). Don't restyle town buildings, street furniture or the people's bodies: tell it what you saw instead. Rooms, cars, places away from the towns and everything else are yours.

**Something wrong in another's folder?** A fix of a few lines with its test: do it. More: write it under *Passed on* below and tell that builder (the coordinator can pass it on). A shared file (`core/`, `ctx.js`, `save.js`, `style3d.css`, the people rig): small additive edits, land them at once.

## How to work
1. **Look before you plan (about a tenth of your effort).** Read your features' entries in `3d/FEATURES.md` and what you need of ARCHITECTURE. Then PLAY your part in the browser as a player would: phone upright, phone sideways, controller; day and night; new save and rich save; take pictures and look at them. Read the open ends in AGENTS.md §7 and your features' `3d/docs/next/*.md`.
2. **Judge it through six questions**, for every place and system you own:
   - *Speed:* draws, triangles, memory, hitches when something opens or arrives. Measured, never guessed.
   - *Looks:* what looks unfinished, empty, clipping, floating, badly lit, stiff, or older than what's next to it?
   - *Immersion:* do people react, does it move, does it sound like somewhere, do time, weather, Shabbos and her own past show? What breaks the spell?
   - *Consistency:* same button, same words, same prices for the same thing, same way in and out, same quality.
   - *Connected:* does what she does HERE matter THERE (reputation, news, friends, family, law, jobs, what people say)? Dead ends are the thing to hunt.
   - *Bugs:* what goes wrong when you do the unexpected: leave halfway, call the train in a fight, run out of coins, lose the connection, turn the phone.
3. **Write your list, best first**, in `3d/docs/next/polish-<part>.md`: what a player would notice most, against what it costs. Pick from the top. One or two BIG jobs that really change how your part feels, and the smaller things around them.
4. **Build, look, land, repeat.** Each landing stands by itself. Cover your whole part before you polish one corner twice.
5. **Before / after for everything**: numbers for speed, pictures for looks, a test for a bug (it fails before, passes after).

## Rules that bite here
- All golden rules in AGENTS.md, first of all: lag is cured "without sacrificing quality or graphics or animations"; no faucet (rule 5); no new pop-ups; the world says no, not the game; Dina's mode gets nothing new; nothing holy is a prop.
- Don't remove or shrink something the owner asked for. Don't flip a big switch that is waiting for his word (AGENTS.md says which).
- Not yours: app version, bundle id, signing, ads, the relay's DEPLOY (code + tests for it are fine; tell the coordinator), spending money, songs from Suno.
- DON'T ASK, DO (AGENTS.md §5): decide small questions and write them down. A real owner's question goes into your plan file and the report, and you carry on with something else.
- Tests: `node scripts/affected.js`, `node scripts/runlocal.js --close`; at most 3 files at once; never weaken a check to make it pass. No GitHub full-suite runs (the nightly does it).
- Land with `scripts/land.sh` as AGENTS.md says. If a permission check refuses the push to main, don't work around it: push your branch, send the coordinator the commit + test results, carry on.
- What's new: only for what a player would notice, "small", ≤ 2 a landing.
- Economical: no sub-agents unless they save tokens; don't read whole files you don't need. Hand over in your plan file at about 350k tokens; the coordinator starts a fresh session for what's left.
- After each landing: a SHORT report to the coordinator (what a player sees now, commit, tests, what's next).

## Passed on (from one builder to another)
| from | to | what |
|---|---|---|
| road | home | `camfix` › GET IN · driveway: `WorldHome_body_4|Trim` (her house's trim) covers 33–40 % of her as she gets into the car; red on main 2026-12-23 (2 of 2), green before the merge of that day |
| polish-away | polish-home (+ newlook, the bodies) | The crowd near her is the heaviest thing left in the busy towns: at Jaffa Gate 21 women in full detail = 121,000 triangles (`homes/crowd.js`: `NEAR` 30 m, `HomesSkin:woman` 5,772 each, a man 4,928). A full body only within ~12 m, `skinFar` from there, looks the same at phone size. |
| polish-away | everyone | `features/town/spill.js` (light on the ground after dark, one draw a place) and `Parts.build(…, { cell })` (a big code-built place drawn block by block) are there to use. In a test page `enable=all` leaves some thirty features off: `scripts/looktest/away.js` names them all. |
| connect | everybody | `node scripts/connect-map.mjs <your feature>` shows who notices what your features do. To make people talk about something of yours: ONE row in `features/connect/tales.js` (+ one in `leads.js` for a place). No code. |
| connect | home | in your folders: `homes/crowd.js` (a said-back line stays up long enough to read), `day/index.js` (Ima's dinner line may be about her day), `pins/data.js` (The Dent + the Kollege had no pin), `react/` (`SAW` + `ALIAS` in data.js: deeds got their witnesses, words, and the marks `kind` / `sneaky` / `flashy` count now), `interiors/engine.js` (`bubble(…, { hold })`). |
| connect | away | `coneypark/coaster.js` + `wheel.js` emit `coneypark:ride { id }` when she steps off. |
| engine | road | The car dealers are the heaviest places in the whole game: Tushla 968 draws, 460k triangles, Mazelati 831 (MEDIUM; the open road is ~440, 280k). Table: `polish-engine.md` |
| engine | away | Tel Aviv sends 954k triangles, Jerusalem 744k (MEDIUM), other towns 300–450k. Rooms: the TKA lobby's first frame is the longest (1.2 s here), Glatt Mahal draws the most (251–342) |
| engine | all | `node scripts/perfplaces.js <your place>` measures one place; `--compare before.json after.json`. What you build for a visit must not hang on to the town: `LIFE.jamAnchors` kept all of Midwood in memory |
| newlook-lulu | polish-home | The beach's cabana (`interiors/beach.js › restHeal`): on an upright phone its curtain stands in front of the lens the whole time she lies there, so nobody sees her; and she lies beside the lounger, not on it (seen with the new Lulu; the place is the room's own `lounge` spot). |
| away | road / engine | Her own car's shadow is 18,000 triangles a frame (`lod.js › shadowProxy`), more than all the people on a street. Pieces under 33 cm are a third of it: `features/town/detail.js › sortDetail` orders them, then a fixed `drawRange`. |
| away | everyone | `features/town/detail.js › watch(mesh)`: a big merged mesh leaves out its small pieces far off, for nothing (ARCHITECTURE › Small pieces far off). `scripts/smooth/whatdraws.js`: what a street is made of. |
| away | home | `interiors/engine.js`: the settled first picture (ENTRY) now also when the room still had to load: before, a first visit on a phone began looking down on her head. |
| connect | away + road | Manhattan's tunnels took everybody who drove PAST them (hotfix 74a89c77). `manhattandrive` › "wheels on asphalt the whole way out" is red on clean main (f2a51933): 11060 m, 55.2 m off. |
| connect | away | Small ones fixed in your folders: `farm/live.js` (eggs for the pizza man), `coney` (pins, Frieda's hours), `subway` (acts, the platform's sign, the first station emits every visit), `qtrain` (tagline), `hotel` (✋ steps back from the window, two pins), `airport/stage3-hall.js` (Dovid). NOT fixed: the red tubes upright (the lens sits in Lulu), the runway window upright crops the jet. |
| connect | home | `foot/index.js`: a door a few steps ahead can be pressed (`goDoor`). `world/depart.js`: the first start's lines. `decor/hours.js`: `ctx.houseHours.ate()` / `dinaOut()`. |
| connect | engine | `unstuck`: water is never "too far". `core/portrait.js`: children, night. `together/pointers.js`: the arrow. |
| newlook-lulu | engine | **Shaders built for nothing:** in a plain drive with one friend's car 19 of 52 programs belong to no material in the world; at least part of them are twins built by `models.js › warmShaders` before the sun's shadow is on (the key differs only in the number of shadow lights), then built again. And **a race's start freezes** 13–23 s in software drawing (three pages), in `getProgramInfoLog` / `getShaderInfoLog`: past 4 s the party gives the host's role away (that is what makes `party` red now and then). Not measured on a real phone. |
