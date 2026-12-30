# HANDOVER: Story Mode (seasons 1 and 2)

*Written 2026-12-30 by the session that coordinated it. The owner paused everything because this account's usage was running out; another account goes on. SPOILERS: this folder stays off main.*

**Start here:** this page → `BRIEF.md` (season 1) → `../home/BRIEF.md` and `../home/the-four.md` (season 2) → "Where every piece stands" below. The agents of the old session can't be woken from another account; everything they made is on the branches named here.

## What the owner said (their words)

- "I got a different idea. Let's pivot this story mode into its own game. For now u can park it at some slash of Lulu.boats. The new story mode would need to be more integrated with the current open world. Less serious but still beautiful and plot twisty, and dark, I guess it would be single player(?) but things can carry over to the main world such as exclusive items only from story mode."
- "it explains why the highway loops around in a circle. And it could also explain coins appearing randomly in the streets. I really like how it fixes plot holes. This would have to be done really well … you'd have to make the player forget about the girl."
- "I want this to be a story mode. It shouldn't be in the open world thing. Like, stuff from story mode should be able to be carried over into regular mode. Maybe even vice versa. But story mode is supposed to be, single player."
- "I don't want to add in more clues later. … fill in existing plot holes about why things exist in this universe. But I also want the wording to be smooth and not sound like AI. … big, beautiful things, maybe dark things."
- Voices: "u can just pick the voices, I trust that you'll choose the best ones".
- Season 2: "in story mode the game will have the player get their own house which would carry over to the main world as well, and they're also decorate it somewhat … Maybe even a cult … the rich people thing games, except this would be even darker … Lulu needs to get rlly close to someone powerful … work her way up … have so much power". Then: "Nah, don't give them a home, give them an apartment instead"; an apartment building with an elevator, so rooms never run out. Agreed: the apartment is hers from chapter 1 of season 2, the same one in both worlds.
- 2026-12-30: "It's ok keep pushing to the site until we're done with season 2". And: "season 2 should really get progressively epic and evil and fun and powerful".
- How to work: "What's slowing us down the most? If it's tests u can use GitHub machines. If it's too much work for a single agent, send out another one to help. I don't want to sacrifice quality anywhere, and rather improve quality instead".
- Standing: "Decide things yourself, and have the agents do the same. Only ask me what only I can answer. Be careful with usage: no agent without a clear job." "You're the only one who puts work on main. Fetch main first, since others land there too. Run the tests that AGENTS.md asks for." "Talk to me in short, plain words." Agents' "reports are claims: read the diffs, run the tests, look at the pictures yourself. Send weak work back." Land small finished slices with `scripts/land.sh`, never edit `3d/play` by hand, check the live site after each landing.
- The older, historical story (Egypt, Jerusalem, the sea; lulu.boats/history) is parked: hidden from players, not in the iPhone app, nobody builds on it until the owner says so. Leave the dedication page alone.

## What's live

Season 1, "Back in Five Minutes", chapters 1 to 5 (chapter 5 since 2026-12-30, dbac4c0fe, played live upright: 5.1, 5.5, 5.8, no errors): https://lulu.boats/3d/storymode.html?storymode=1 (hidden; no button on the title yet). Two scenes by themselves: `&try=write`, `&try=run`. The owner was given both links and asked how they feel; no answer yet. Last landing: 4d5374c12 (every ✋ has a visible button on small phones), checked live in chapter 3; the two places in chapter 4 only by the tests.

## How it hangs together

- Feature `3d/js/features/fivemin/`. `switch.js` SWITCH = false, opened by `?storymode=1`. `OPEN` in `index.js` = number of chapters live (now 5). `ch<n>.js` are loaded lazily. For trying: `ctx.five.open = 6; ctx.five.begin(6); ctx.five.play("<beat>")`.
- Its own save (`lulu3dSave:storymode`), one purse with the regular game (`door.js`). Only `door.js` and `switch.js` may be imported by the regular game. Not in the iPhone app (test `storyapp`).
- Its own pack, `3d/play/story/`; `?src=1` loads the source.
- Voices: `3d/assets/fivemin/voice/<key>.mp3`, played only while the line's text is unchanged. Raw takes and tools: `ci/five-voices`. **Never delete `ci/five-voices` or `ci/story-sound`.**

## Landing a chapter

1. In a clean worktree: `git checkout -B ci/<name>-land origin/main`, `git merge --squash <builder's commit>`.
2. Story pages and generated files stay out: `git restore --staged --worktree --source=origin/main -- 3d/docs 3d/play 3d/index.html 3d/storymode.html sw.json AGENTS.md`, `git clean -fdq 3d/docs`; take out `.github/workflows/five-voices.yml` if it came along. Raise `OPEN`.
3. Commit, test on GitHub (`tools/ghtest.sh <worktree> a,b,c`), then `scripts/land.sh` (or `tools/landwhen.sh`, which waits for the run and for the site; its paths point at the old container).
4. Look at the live site; `https://lulu.boats/3d/docs/next/five/BRIEF.md` must be a 404.

`tools/play.js` plays a scene upright by itself and takes pictures: `[BEAT=bagel] NODE_PATH=/opt/node-tools/node_modules node play.js <worktree> <tag> "<query>" drive|hand|none <seconds>` (without a graphics card about five times too slow).

## Rules that are easy to break

- **The words BACK IN FIVE MINUTES must not be visible before the bench at the end of chapter 3.** No task list, no arrows, no reminders; nobody ever says "you forgot her". The game never reminds, but it always answers.
- The old woman is **Mirel**. Never use the first working name she had: it's in the owner's family's dedication. The bench lady is `bubby` in code and BENCH LADY on screen.
- No striped nightclothes on anybody, no white or cream cloth with stripes that could look like a tallis, no fringes by accident, no caricatures, men's laughs never like fangs. Nothing holy as a prop, a gag or a prize. The flood is invented; no real tragedy is echoed.
- No women singing at the wedding; crowd sounds CC0 only; no voice modeled on a real person.
- Nobody nearer to the lens than 0.6 m; everything to tap inside the picture at 320×640, 360×740, 390×844 and at least 44 px (`scripts/tests3d/five/reach.js`).
- Season 2: the fifteen checks in `../home/the-four.md`. Above all: never a table of four who secretly run things; some twenty neighbors, an open door, everybody touches only their own peg. The two drawings of that kitchen go to two readers who know nothing before anything is built on them.
- Season 2 going live: chapters 1 to 3 each alone; 4 when 5 is nearly done; 6 and 7 together.

## Tests on main that were red without us (last known)

friendsswitch, accountsfriends, skytrain, bankcrew3, voiceblock, voice2, lookpass4cards, moonwhole, robpublic, crimefriends, notch, kugel. Not yet looked at: the big scheduled run on main of the afternoon of 2026-12-30.

## Where every piece stands (all pushed 2026-12-30, about 14:45 UTC, everybody stopped)

What the builders report about their own work is marked "reported"; the rest I checked or saw myself.

### Chapter 5: LIVE (dbac4c0fe)

Builder's branch: `ci/five-trail` 07c821bbb. All 139 `five*` files + core, platform, storyapp, skip, ux green (runs 52780551412, 52783673591).

Found on the way, worth knowing:
- **Her picture could be taken away in every chapter.** On a device the game doesn't know yet, `features/lulu/index.js › look()` times fourteen Lulus behind the first page and then lets the picture go (`dropPicture`); the story's Lulu was sometimes made without one. The timing doesn't run on the story's page any more (`window.__luluSave`), and `five/mem5.js` checks it.
- The beach people of chapter 2 stayed in memory (`coast.js`, `gone()`).
- `fivering4`, "runs off": whoever gets into her own car there comes back with Mirel, and then the chapter may end at the bench instead of with the last song. Both are right.
- Still open: 5.8, when the picture slides, its right edge smears for a moment.

### Chapter 6
| Piece | Where | State |
|---|---|---|
| 6.1 | `ci/five-six` d79be0a12 | not started (bigwater.md, 6.1) |
| 6.2, 6.5, 6.6 | same | accepted. Mirel's lamp is in 6.6 as WIP: one can't see it being hung (road A cut off left, road B behind the hood); the lamp isn't on the car in 6.7 yet. No tests since that merge |
| 6.3 bagel, movie, ramp | `ci/five-water` 0a452bc37 (scenes finished at 5274952ee) | built, tests green (reported); **I haven't looked at these three yet** (I was just about to). No tests since ci/five-people was merged in |
| 6.4 soup | same | only a plan in comments, `soup.js` |
| 6.7 | `ci/five-six` | I played it: accepted, except Mirel's purse handle goes into her chin and the wine-red shoe can't be seen in front of the wine-red purse (`whohas.js`; `m.giveBag()` puts the purse beside her); both faces a little lighter. Not started |
| 6.8 to 6.10 | `ci/five-door` fccef4c27, `&try=door` | rough version plays through (reported); not judged by me yet. 6.9 is 2:37 instead of 1:45. Their proposal: cut two lines ("Four o'clock, up the block…", "It's on the stove. It's hot."). To do: merge ci/five-people e2fd91048 and use the real kerb, handkerchief and shoe; Avenue K is still painted boxes |
| Figures | `ci/five-people` e2fd91048, `ci/people-two` 3b3693b38 | accepted: everybody for chapter 6, Lulu's coat, the kerb, bagel man. people-two is the newer one and contains the other up to 666640355 |
| Voices | `ci/five-voices-six` e99ca2011 | 6.2, 6.5, 6.6: ready, run 52767572423 all green. To be merged into ci/five-six. Next: 6.7 (14 lines), the bagel (3 lines; the man needs a new voice: elderly, polite, not a bit surprised, like someone on a train platform), then 6.8 to 6.10. How to record: `3d/docs/story/sound/make/README.md` on ci/five-voices 14a32d7ef |
| Sounds | `ci/five-six-sound` 2c7cb4cc3 | 6.3: rendered, not in the scenes, credits rows missing. 6.7: only the wish list. Everything in `sound/WHERE.md` there. Before the DING and the clock it should be really quiet for a second |

**Joining chapter 6:** onto ci/five-six come ci/five-water, ci/five-door, ci/people-two, ci/five-voices-six, ci/five-six-sound. `sound.js` from ci/five-six, `ringcars.js` by hand; beats into `ALL` and `CH6.beats` in `ch6.js`, their order is checked in `fivehump7.js`. With chapter 5, `voices.js`, `spoken.js`, `fivevoice.js` conflict: keep both blocks, 5 first. Bake `fivemin.blend` again.

**Joined:** all of chapter 6 with chapter 5, the figures and the voices so far is `ci/five-join` (worktree `/home/user/w/join`, the coordinator's). Helpers go on in their own branches, small commits, and it's merged from there. Cut in 6.8–6.10: "Four o'clock, up the block…" and "It's on the stove. It's hot."

**New tests for the whole chapter** (coordinator): `fivewhole61/62/63` (every seam, both roads, to the first page) and `fivemem7/8` (nothing stays behind). **All of chapter 6 is accepted by the coordinator** (6.8 to 6.10 on 12-30) and joined on `ci/five-join`. **Before landing:** voices for 6.1, 6.4, 6.8–6.10 (then empty `YET` in `fivevoice.js`), all `five*` files + core, platform, storyapp, skip, ux on the final commit, `OPEN = 6` (set in the join).
GitHub's nightly run on main began at 16:20 UTC on 12-30 and held all machines for hours: test here in the slots meanwhile, never cancel that run.

### Season 2
- **Chapter 1** (`ci/home-rooms` e884392b0): the apartment, the furnishing and the gray hook are accepted. Now her wall, the street and the rest by `key.md`; the helper reports after 1.7 + 1.8. Take `scripts/athome/` out before landing. Landing it changes apartments in the live game, too (kitchen on the side wall; furniture stays where it was pushed; tested with old saves: `oldflat`).
- Landed on the way (6735a7c09, 2026-12-30): the golden toilet out of the kitchen doorway, the three lines about Zaidy, the smear in 5.8, the FEATURES + ARCHITECTURE entries.
- **People** (`ci/people-two`): all figures of chapter 1 finished. Triangles down on `ci/table`, to be merged over. Now Platz: first the still figure and three expressions.
- **The kitchen drawings** (`ci/table` af2ef1b5a): accepted by two readers who knew nothing; what to watch when it's built stands at the end of `../home/board.md`.
- **The run, cars as one, the sliding street** (`ci/home-run` 90321146b, `scripts/homerun/`): the gray trials are accepted (strips seen). Decided: touch = jump, a push sideways = the other row; the tow column stands still; the pen ends after three or four strokes and a second row waits for the first; the curb is only a beat inside the drive (the gap opens where she slows down); the street has 8 boxes, the look back turns, calm = a cut. **Open: nobody has played them on a phone.** Now the real run of chapter 2 (2.4) is being built there.
- **Chapter 1 is shared out:** 1.1 + 1.2 on `ci/home-lamp`, 1.3 + 1.4 on `ci/home-lobby`, 1.5 to 1.12 on `ci/home-rooms`. The coordinator joins them.
- **Two live bugs** on `ci/five-leaves`: the leaves in 5.4 float above the heads; `overcars.js`' jump can overshoot into the next gap.
- Then on by `../home/build-order.md`.

### Small things, for later
- Chapters 3 and 5: the word STEER stands under the stick while Lulu's on foot (text in `features/foot/index.js`).
- Chapter 4: ends of 4.3 and 4.4, rest of 4.8; "I found a shopping list".
- Before the switch goes on: title button, what's-new note, a run on a real iPhone, what carries over from season 1 (bigwater.md, 7 and 8).
- Nobody has listened to the voices and sounds of chapters 3 to 6 by ear, and nothing has run on a real phone.

Pictures: `pictures/` here (the figures of chapter 6 and season 2, my run through 6.7, the rough ending). Tools: `tools/`; paths in them point at the old container.
