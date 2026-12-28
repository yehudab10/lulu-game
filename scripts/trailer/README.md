# 🎬 The film rig

Real footage of the real game, one exact frame at a time. Nothing in the game depends on this folder.

**Current films (2026-12-27): the MOON ones**, `trailer/lulu-slow-game-moon-*.mp4` and `trailer/lulu-nobody-asked-moon-*.mp4` (cuts `moonslow` · `moonslowup` · `moonslowshort` · `moonnobody` · `moonnobodyup` · `moonnobodyshort`). Not in them: voice chat (website only, the films end with the App Store). The launch is filmed from 288° (`LA`, `LD`): from most sides its cloud hides it. Older cuts of the slow game that have the falling piano still show the shoe shop's old name; the shop is WELL HEELED SHOE REPAIR now. Before one of those is used again: film `piano` again and rebuild it, and let the man spring up before the cut.

```
export NODE_PATH=…/node_modules            # playwright (the browser), as for the smoke test; ffmpeg; python3 + numpy, scipy, pillow
node scripts/trailer/peek.js  net wide --t 0.5,2 '3,1.5,6>0,1,0,44; -3,1,5>0,1,0,50'   # one setup, many angles, stills
node scripts/trailer/film.js  net wide --block      # sparse + small: a contact sheet (about a minute)
scripts/trailer/run.sh 3 "wide" chopper home …      # full takes, three at a time (~2 s a picture each in software WebGL)
node scripts/trailer/titles.js wide                 # the words on screen
scripts/trailer/run.sh 1 "wide" msg && cp $TRAILER_WORK/wide-msg.wav $TRAILER_WORK/msg.wav   # the message sound (once; the build needs it)
python3 scripts/trailer/build.py wide [--draft]     # the cut + the sound → <work>/film-wide.mp4, and trailer/lulu-trailer-wide.mp4
```

| file | what |
|---|---|
| `rig.js` | boots the game on the exact-frame clock (`3d/js/core/testclock.js`), HIGH graphics, the same dice every time; our camera (`T.cam`), CSS animations on game time; the game's own sound into an OfflineAudioContext on the same clock → a WAV per take |
| `shots.js` | the shots as data: how to get there, the camera's path (wide and upright, each framed for itself), the events. `H` = helpers (a town, the highway with cruisers, her day at home, Coney Island, a dialogue answered…) |
| `edit.js` | the cut as data: takes, lengths in bars of the song, words, voice lines, levels |
| `titles.js` | the words, in Fredoka, and the loading screen's logo |
| `build.py` | joins, grades, lays the words, mixes, masters to −14 LUFS |
| `listen.py` | tempo + energy of a song, to choose one and find its hits |

- `TRAILER_WORK` = where takes go (default `.trailer-work/`, ignored by git). Frames are deleted once a take is encoded.
- **The game changed?** Film that shot again (`film.js <shot> wide`), then `build.py`. A new trailer = new rows in `shots.js` + a new list in `edit.js`.
- The cuts (`build.py <cut>`): film one `wide` · `story` (upright) · `tall` (30 s) — film two `slow` · `slowup` — film three `nobody` · `nobodyup` — the big ones `bigslow` · `bigslowup` · `bigslowshort` · `bignobody` · `bignobodyup` · `bignobodyshort`. The upright long ones
  also write a small copy for WhatsApp. Titles: `titles.js wide` and `titles.js tall`. The wide cuts need the wide takes, the others the tall ones.
- A cut may be a `pane` (a 4:3 window on a page; the take is shot for its middle: `PANE` in shots.js), `burst` (the window opens), `hit` / `bed` (the song an octave down).
- Every speech bubble is a line the game says itself. All other lines are hushed (`window.__talk` lets one through).
- `shots-big.js` = the deep places, reached by the game's own tests (`bytest.js`: play a test up to one of its pictures, or let it keep driving while we film). `node scripts/trailer/bytest.js <test>…` = every picture a test asks for, small: a quick look at what is in there. One test (`fedprisonyard`) rewrites a picture in `3d/docs/qa/`: `git checkout` it afterwards.
- `shots-huge.js` = the new stories (the bank from inside, the feds, Seconds, Dr. Lulu, the boss, Tunkel's, one inch, many hands, the Nudnik, window 2). `by()` = the test brings us there, then the game goes on alone; `on()` / `when()` = the test keeps playing while we film; `said()` = the game's own box stays in the picture. Cuts: `hugeslow` · `hugeslowup` · `hugeslowshort` · `hugenobody` · `hugenobodyup` · `hugenobodyshort`. `edit.js` throws when two films that go out together share a shot.
- A survey of a test that takes no pictures: `EVERY=6 AS=_x node scripts/trailer/bytest.js <test>`.
- **Cutting the dark stories** (3d/docs/next/DARK.md › The lines): somebody who is "gone" is happy in the very next shot; nobody goes in anywhere without coming out; no papers with LOST on them; prison and Seconds in different acts; no trains near any of it.
- **The late Lulu**: never the car alone. She is in the picture with the string in her hand, nobody is in the car, and the mustache comes next.
- **Dr. Lulu**: only on a build with the clay ducks on the shelves (2026-12-24 or later), never a row of heads.
- `on(…, { lead: n })` = the test waits n frames before it does its thing, so the shot has a beat first.
- **"How it started"** (`trailer/lulu-how-it-started*.mp4`, 2026-12-27, one minute, upright): a text, a prompt being typed, the FIRST Lulu (`252042c64`, 2026-05-14, one `game.js`), the crash, the versions between, the drop. `oldfilm.js <dir of an old version> <page> <out> <script> [w h scale]` films any old version frame by frame; `origin.py plan` → `origin-ui.js` (texts, prompts, counter) → `origin.py build`. The counter is the repository's real count of commits by date (`DATA`). The first cut (in `trailer/`) has a clock made by us; the current one is cut to TIN, "Ticking", with the real chat: song, chat and film (`trailer/*-ticking*.mp4`) stay OUT of this public repository (`TRAILER_WORK/ticking.mp3`, `chat.json`; `work.json` = the log, the days and lines of code for the scenes about the work: counted from the whole history, every number in them is real; `origin.json` is made by `origin.py plan`).
- `?enable=all` is not enough for some features: the rig names every one.
- **X-ray takes and the work scenes** (2026-12-27): `XRAY=1 node film.js <shot> tall` films the same shot as glowing lines (`tall-x-<shot>`); people always stay solid and dressed. `xray=1` on a shot in `origin.py` starts it as lines and wipes to the real picture; only for shots that repeat exactly (a street with random passers-by does not). `origin-ui.js` also draws the parts map, the version graph and the running tests from the repository's real numbers. The song plays from the first second to the last: only its own breath before the drop is left as a stop.

## The story trailer (`story/`, 2026-12-28)

72 seconds, 24 pictures a second, 80 beats a minute (18 pictures a beat), 1920 × 1080 with a 1920 × 804 picture. Everything is made here: new shots on the story's own look, the story's own page filmed with our camera, a score and noises computed from nothing, free voices.

- `STORY=<checkout of ci/story-engine, plus the people of ci/story-look> node story/film.js <shot> <out> [every nth | =f1,f2] [w] [h]`: the shots of `story/shots.js` on the bare stage (`stage.html`, `land.js`): table, stone, bricks, exodus, march, roofs, exile, feathers, face (`Q="&who=atara&mood=stubborn&side=1"`).
- `node story/page.js <out> <w> <h> "$(python3 story/jobs.py all)"`: the finished scenes of the chapters, from `story/scenes.json`.
- `python3 story/score.py score.npy`: strings, low brass, a reed, plucked gut, skins. The drum is the stone's limp (tk, t-tk). No choir, no singing, no shofar.
- `W=<work> python3 story/edit.py [--draft | --sound]`: cut, lettering (Cinzel and Cormorant Garamond, OFL), voices, mix.
- **What it keeps to** (3d/docs/story/BRIEF.md): the Beis Hamikdash is never in the picture, only its light on a wall and on faces (facts/showing-the-mikdash.md: not in advertising); 1942 is a year on black, in silence; nothing holy is a prop; no soldier, no blood, nobody dying. Where things come from: store cities of brick, Shemos 1:11-14; the doorposts, 12:22; loins girded, shoes on, staff in hand, 12:11; no dog, 11:7; the dough on their shoulders, 12:34; the courtyards lit, Sukkah 5:3; the sieve, Sukkah 53a.

