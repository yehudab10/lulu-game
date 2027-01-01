# How to make the films again

Needs: Python with numpy, scipy, soundfile, librosa, pyloudnorm; Node with Playwright; ffmpeg; `LOOK` = a checkout of `ci/story-look`; `CC0` = a folder with the recordings of `../CREDITS.md` as `<number>.wav`; `TAKES` = a folder with the takes of `ci/story-voicetakes` and of `takes/` here, as 48 kHz mono wav.

```
node timeline.js $LOOK tl.json 42                 # where feet and hands are in each picture (seconds; nothing is drawn)
python takes.py $TAKES out tl.json takes          # or: voices. Stems, mix, times of the lines, out.curves.json for the mouths
node film.js $LOOK out.curves.json out.mp4 41.5   # the pictures (about a quarter of an hour without a graphics card)
ffmpeg -i out.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart corner-takes.mp4
python kitchen.py $TAKES kitchen                  # the kitchen's files and its table
```

`foley.py` puts the noises, `mix.py` the rooms and stems, `voice.py` and `kit.py` are the small tools, `cast.py` the descriptions of the free voices. No file of the look is changed: `patch.js` opens two doors in the corner's script while it is served.

`play.py` makes the sounds of Jerusalem's games (`../PLAY.md`): `CC0=folder python play.py outdir [name …]`. `beds-forward.py` took the crowd that ran backwards out of `bed-street`, `bed-yard`, `bed-feast` and laid one under them that runs forwards; whoever makes these three anew with `jerusalem.py` runs it after that.

# How to speak a new line (from 2026-12-28 on)

```
bash setup.sh /a/big/empty/folder          # 3 minutes, 13 GB: Python 3.12 (uv), the models, the kept takes as wav, run.sh. Nothing of it belongs in the repo
cd /a/big/empty/folder
./run.sh fun-say.py lines jobs.json out/lines seeds=2     # jobs = [{"name","voice","take":"plain|lively|quiet","text","said"?,"whisper"?}]
./run.sh fun-say.py feels feels.json out/feels seeds=3    # laughs, screams: every try is kept, the best is picked by number
./run.sh fun-kind.py out/feels/*.wav                      # is it a laugh, a shout, a whisper; is any of it singing?
./run.sh fun-same.py game same.json                       # the voices in the game now (je.json, eg.json = node scripts/story/check.mjs jerusalem2|egypt2 --lines)
./run.sh fun-same.py new out/lines same.json              # the new ones, through the same room and mp3
./run.sh fun-same.py table same.json                      # like, words, pitch, speed
```

- **The kept takes (20 MB) live on `ci/story-sound` only**, in `takes/`; `setup.sh` fetches them. A line must come from its person's take, or the person changes. Paser has three (`egypt/senbi`, `moods/e_senbi_lively`, `_quiet`), as everybody has.
- `voice` = the names of `v2-lines.py`: her (8), grown (17), miriam, miri, father, mother, mama (41), yose, shimon, oldshimon, elazar (16), tall (25), potter, roofman; in Egypt e_her, e_hadas (Noa), e_grandpa, e_chanan (Uri), e_meryt, e_senbi (Paser).
- **Memory:** the model takes 6 GB as bfloat16. As float32 it's a quarter faster and takes 12: on a shared 15 GB machine it was killed. Shrinking it to 8 bits: killed while converting. Only the last step (codes into sound) runs as float32.
- **`sox: not found`, `flash-attn`, `pad_token_id`** in the output mean nothing.
- **Never two at a time.** Two threads and `nice` are in `run.sh`.

**What the proof showed (2026-12-28; numbers only, nobody listened):** 44 lines, every word understood but for "Chol HaMoed". Speed: 17 s of machine time a spoken second when the machine is ours, 31 and up to 55 when others run tests on it. **Elazar at 16 must come from `lively` for everything:** `plain` puts him at 130 Hz, in the game he's at 260. **Paser, Uri, Noa: `lively` or `plain`, all right.** `whisper` can't be checked for likeness (there's no pitch left). A shout: right words, higher, but by the sound of it still talking, not shouting. Laughs written as "Hihihi" are read out; take recordings (CC0, FSD50K, `fun-kind.py` tells which are laughs). `fun-jobs/` = the lists that were spoken. `fun-say.py` scores against `same.json` (the person in the game) when it is there: measure the game first. That scoring, `fun-voices.py` (the Athenian, the uncle) and `setup.sh` as a whole haven't been run yet.

**From the page to the game:** `fun-jobs.py lines.md jobs` (who speaks what from which take) → `fun-say.py lines jobs/<block>.json out/fun seeds=3` (goes on where it stopped) → `fun-pack.py lines.md je3.json out/fun,out/pick pack origin/ci/story-fun` (lays the new lines behind the old ones as whole mp3 frames; the old ones aren't encoded again) → `fun-heard.py je3.json pack old` (cuts each new piece out the way the game does and lets a recognizer hear it). `je3.json` = `node scripts/story/check.mjs jerusalem2 --lines` on the builder's branch; copy only from the first `[` on. A line in no scene yet is packed for `home`. On a crowded machine one thread (`THREADS=1`) is much faster than two.

# Parked on 2026-12-29: where everything lies, to go on with the same voices

- **Spoken:** all 174 lines of `../../script/2-fun-lines.md` stand in `3d/assets/story/jerusalem/voice/v2-*.mp3/.json`. Nothing is half done.
- **What makes a person sound like themselves:** the reference takes. The big ones (20 MB) only on `ci/story-sound` in `takes/` (**don't delete that branch**), this round's in `takes-fun/` here. `setup.sh` puts both where the scripts look.
- **The references of the second tries** (`takes-fun/`, name = `take` in a job): `again-yose` (warm, for grins; far better than his `lively`: likeness .77 against .43), `again-elazar` (keeps him from dropping too low), `athenian-mid` (**always this one for the Athenian**: from `athenian` he jumps between 60 and 290 Hz, from this one he stays at 100 to 160). `again-miriam` did no better than her `plain`; `again-miri` no better than her `lively`; `athenian-calm` is unsteady. A new "UP!" of the roof man (O5) was thrown out: in the finished file it was heard as "AHHH!".
- **The dry lines before room and level**, with every try of the second round and its numbers: NOT in git (15 MB; of the first round only the best try of each line): `story-fun-raw-takes.tar` in the working folder of the session that made them. If they're gone, only a new mix needs them; new lines don't.
- **Packing again:** `fun-pack.py` takes the old frames from the ref you name. For Jerusalem that's `1bb9a0937^`, the last state before this round; with a later one every new line would lie in the file twice.

# The casting for "Back in Five Minutes" (2026-12-29)

`3d/docs/next/five/voices/`: `lulu`, `dina`, `bubbe`, `mirel` (A, B, C; one, two, three beeps before each) and `scene-1.5`. Made with `five-cast.py` (descriptions and seeds) → `five-hear.py` (talking or reading?) → `fun-say.py feels` (single lines) → `five-demo.py` (the mp3s; rain, wipers, motor, belt computed).

| | A | B | C |
|---|---|---|---|
| Lulu | `lulua_3`, the Lulu who tells the historical chapters | **`lulue_3`** | `lulue_2` |
| Dina | `dina_24`, from the kitchen | **`dinac_2`** | `dinad_2` |
| Bubbe | `bubbea_3` | `bubbeb_3` | **`bubbec_3`** |
| Mirel | **`mirela_3`** | `mirelb_3` | `mirelc_3` |

Bold = recommended; nobody has chosen yet. The new takes lie in `takes-five/`, the words in `five-cast.py › TXT`; `lulua_3` and `dina_24` on `ci/story-sound`. A take whose text begins with "Whoo!" is a child's all the way through (420 to 560 Hz): start Lulu's with something calm.

## The lines of Story Mode, spoken (`five-voice.py`)

One recording a line of `3d/js/features/fivemin/lines.js`, in `3d/assets/fivemin/voice/`. Which words each was made from is in `five-voices.json` (and in the game: `voices.js`), so:

- **A recording is never deleted or renamed.** `pack` only takes a gone line out of the list and prints which files lie there without one: older versions of the app still fetch them from the website (`scripts/tests3d/fivevoice.js`, KEPT).
- **A line has changed, is new or is gone?** `python five-voice.py list` says which. `python five-voice.py make 1` makes only those (chapter 1; `2` is all the rest). Until then the game shows the line without a voice; it never plays the old words. `scripts/tests3d/fivevoice.js` names them, too.
- **Who, how, where:** `WHO` (whose take), `five-lines.json` (`spell`: names written the way they're said, only for the recording; `line`: single lines, their own words, take, loudness or place), `where()` (in the car, on its speaker, on the phone, in the garage, far below); `try` in `five-lines.json`: several ways to write one line for the machine, the best take wins.
- **Which take?** Each is measured: the words (faster-whisper), whose voice it is, how high, the names by their sounds, and whether each sentence ends the way its punctuation says (`five-end.py`: "My Bubbe." mustn't climb). `python five-end.py packed 1` checks the finished ones.
- **Many lines at once:** `round 1 machines=6 seeds=8` writes `five-github.json`; a workflow on a `ci/` branch runs `share` on up to six machines and leaves the takes as artifacts; `pick <folders> 1` chooses here. Same model, same takes, same settings, just as good, and several times as fast as at home. The workflow itself isn't kept in the repository after a round: it is `.github/workflows/five-voices.yml` in the history of `ci/five-voices`.
- **A man described as excited, high or shouting comes out at 235 to 300 Hz, as high as a woman.** The first Getz and the first man in the parking spot did. Describe him calm and low, without exclamation marks, and measure the pitch of what comes out (the octave errors, too) before a hundred lines are said with it.
- **Laughing** can't be made: "Ha!" is read out. Chapter 4's laughs are real ones, given away (`five-laughs.py`, `takes-five/laughs/`, `../CREDITS.md`).
- **Not in `voices.js` on purpose:** `tapefive` and `imbackhere` (chapter 4). They're played by the hundred and through a shutter, so they are sounds (`3d/docs/next/five/sound/`); `fivevoice.js › WINDOWS` knows.
- Bunim: three voices to choose from in `3d/docs/next/five/voices/bunim-1` to `-3.mp3`; it's number 2 so far (higher than Zaidy, who speaks in the same chapter).
- **Which word has the weight** can't be ordered: capital letters did nothing for "I want THEM." (all 24 takes leant on "want"). Said inside a longer sentence ("Who do I want? I want THEM.") it comes by itself; the rest is cut off (`takes-five/shouts/wantthem.flac`, `inline.flac`: she whispers it, and on LINE the voice comes through).
- **Whispering** (5.1 to 5.3): `m5w` and `l5w` are Mirel's and Lulu's takes with most of the voice taken out and breath put in (`v2-lines.py`, `whisper_`). The model copies that and really whispers: no pitch left (0 Hz in `heard.json`; 105 is a creak), every word clear, and each still nearer to herself than to the other. Which lines: `five-voice.py`, `hushed`. They're 2 dB quieter.
- **The recording workflow isn't in the tree** (it only stays while somebody records). For the next round: `git show 91a120602:.github/workflows/five-voices.yml > .github/workflows/five-voices.yml` on ci/five-voices, then `python five-voice.py round …`, commit, push; take both files out again afterwards.
- **Chapter 6** (6.2, 6.5, 6.6; 28 lines) is recorded. Nine short lines are cut out of longer sentences and lie in `takes-five/shouts/` ("Should I sit down? No.", "Hold on. Wait. The stove."): alone, a word or two sounds like nobody in particular. Zaidy's breath at the door: `five-breath.py`. `lead` in `five-lines.json` puts silence in front of a line that belongs to it (`lettingwetin`: 0.9 s). The raw takes are in `takes/chapter6/`, only on ci/five-voices.
- Mendel (chapter 5, Zaidy at twenty) has one line. His take (`v5`) is the first one of `mendela` in `five-cast.py`: about 120 Hz.
- `python five-voice.py pack 1` treats and packs again without speaking. `python five-voice.py hear out.json 1` reads everything back.
- Every line comes out at -18 LUFS, which is what `sound.js` was mixed under.
- 1.5 with its voices and sounds as one mp3, played by the game's own code: `3d/docs/next/five/sound/listen-ride.js`.

## Where chapter 6 stands (2026-12-30)

- **Every line has a voice.** Which take each line uses: `pick` or `file` in `five-lines.json`; `five-voices.json` says what it was made from. The game's part is on `ci/five-voices-six`.
- **A short line inside a longer one:** in a `try` of `five-lines.json`, `[brackets]` mark the part that is the line: `Forget the string. [Who has Bunim?] Somebody has to get him.` Everything is said, and the part in brackets is cut out at the pauses on GitHub (`cuts()` in `five-voice.py`; the results are in `voices-N/cut/`). Give `pick` those folders too. Without brackets the whole sentence would be the line.
- **Two new voices**, each with a second one in reserve: the man in the bagel is `c6` (`c6b`), the radio is `x6` (`x6b`). A take named `+b` is said with the reserve voice. How they were described and what they said: `bagelmana/b/c` and `radioa/b` in `five-cast.py`; all 25 casting takes: `takes/chapter6-cast/`.
- `thatsme38` is put together from two takes with half a second of nothing between them (`tools/mk38.py`).
- **Lines of one or two words** only reach about .3 to .5 when they're compared with the person's voice, even when they're right. Compare them with other short lines of the same person, not with long ones.
- **"Ettie"** comes out with the soft American t ("Eddie") and stays like that, in 5.8 too (`wheresmirel`). Written "Et-tee" she says a hard t, and "You got old, Ettie." turns into "You got old at tea" (`tools/read.py` compares two readings of one take).
- **Looking at a round:** `tools/rank.py` treats every take as the game would play it and ranks them; `ends.py` says how each sentence ends, `gaps.py` where the pauses are, `check6.py` reads the finished mp3 back, `togame.py` copies it into the game's branch, `keep.py` and `chosen.py` put the raw takes here.
- **Who speaks with which voice:** `WHO` in `five-voice.py` → `takes-five/say/<name>.flac` + `words.json`; whispering: `HUSH`. Bunim is number 2 (`p5`); 1 and 3 are kept for the owner's ear in `3d/docs/next/five/voices/`.
- **Raw takes** (only on ci/five-voices, never to be landed): `takes/chapter6/` (gh20 to gh25 = the rounds, with `heard` and `ends`; from gh23 on the ten best takes of a line and the numbers of all), `takes/chapter6-cuts/` (sentences cut out of them), `takes/chosen/` (the chosen take of every line of chapters 1 to 6 before it's treated; `pack` wants them as `five-lines/<key>.<mark>.wav` in the working folder). The takes of chapters 1 to 5 that weren't chosen are not kept.
- `tools/`: the small scripts for looking at takes, as they were in the working folder (paths in them point there). `run.sh five-voice.py …` starts one; `show.py` lists takes, `wt.py` the weight of each word, `cut7.py` cuts a sentence out at the pauses, `who.py` compares voices.

## Season 2 (from 2026-12-30)

- **Its lines are in another place:** `3d/js/features/athome/lines.js`, recordings in `3d/assets/athome/voice/`, list in `3d/js/features/athome/voices.js` (made by `five-voice.py pack`; `hear("2.2")` fetches a scene's lines and the next scene's). Chapters are called `h1`, `h2` …: `five-voice.py list h2`. On ci/five-voices `lines.js` is put together from the builders' branches by `tools/homelines.py` (`SRC`, `TOW`: which scene comes from which branch; add a scene there once it's accepted).
- **Ten new voices** (`WHO` in `five-voice.py`): Kaminer `kam`, Mrs. Adler `adl`, the woman for everything `wom` (Marisol), the man for everything `guy` (the man from six, the man on the ladder), Platz `plaa`, Peg `peg`, Winston `win`, Connie `con`, Gus `gus`, Mrs. Fein `feia` (reserve `feic`; `fei` and `feib` were the first choice, too near Bubbe and too quick). The same name with a `b` is the reserve, for Platz it's `plab`. `guyb` also speaks small parts (the tow truck's driver, a man at a window).
- **How they were found:** descriptions in `five-cast.py`, all takes in `takes/home-cast/` with their numbers (`cast-N.json`). `cast7.py` and `cast8.py` measure a casting and list it by nearest person, `cast9.py` looks closer (hoarseness, melody, sentence endings), `newref.py` makes a reference out of a take, `trial.py` measures finalists on real lines, `ten.py` compares the ten with each other and with season 1.
- **What was wanted:** nearest other person under about .5 (two takes of the same person usually reach .6 and more). None of it was chosen by ear: these are measurements.
- **A line for somebody without a voice of their own** ("SIDEWALK"): `as` in `five-lines.json` says whose voice.
- **Two folders with one name:** a round's folder must not be called like a chapter (`h1`), or `pick` takes the chapter for a folder.
- Taking finished lines over: `tools/togame.py key,key 2` (onto the season 2 branch in `voicesix`).
- **Chapter 2** (46 lines, on ci/home-voices2): takes in `takes/home2/` (rounds gh28 to gh31), chosen ones in `takes/chosen/`. NEIGHBOR is season 1's cousin (`u5`), the tow truck driver is `guyb`, so that nobody takes him for the man from six. "Kugel's not on it." came out as "Google's" once the street's sound was on it, though the dry take was fine: `tools/fin.py` reads candidates back the way the game plays them, `tools/vot.py` measures whether a k is a k.
- **Chapter 3** (33 lines, on ci/home-voices3): takes in `takes/home3/` (gh32 to gh35), castings in `takes/home-cast/cast-chapter3.txt`. The six callers are on the phone: the old voices `aunt` and `mendel` came too near the others there (.41, .42), so two new ones, `grn` (the lasagna grandmother) and `clk` (the clerk from Permits). Now the highest of the 15 pairs is .37 (`tools/pairs.py`, with the telephone's sound).
- **Platz is `plaa`**: six voices on the same seven lines, 42 takes each (`tools/plz.py` melody, stress, tempo; `tools/who4.py` how near to Peg, Connie, Mrs. Fein).

  | voice | pitch | like herself | Peg / Connie / Fein | melody, three test lines |
  |---|---|---|---|---|
  | **plaa** | 172 Hz | .66 | .14 / .14 / .27 | 2.7 half tones |
  | plab | 192 to 198 | .68 | .31 / .06 / .23 | 3.3 |
  | plaf | 152 | .60 | .26 / .20 / .25 | 3.8 |
  | plag | 205 | .72 | .12 / .18 / .31 | 3.8 |
  | plah | 167 | .62 | .34 / .14 / .20 | 4.7 |
  | plai | 200 | .62 | .31 / .15 / .25 | 4.2 |

  Why: she says it the most plainly, and she's far from the three she mustn't be taken for. Nearest to her are Bubbe, Ima and Marisol. `plaj` was a seventh, tried on six lines in gh36 but never compared.
- **Chapter 4** (4.1 to 4.7, 28 lines, on ci/home-voices4; 4.8 has no words): takes in `takes/home4/` (gh36, gh37). NURSE is `nura`: the woman for everything is too near Platz, and they share the scene.
- **Cut takes are in `voices-N/cut`**: give `pick` those folders as well. If a chosen take is in none of them, it stops (it used to take another one without a word).
- **A machine that hangs:** cancel the run, what it has spoken is uploaded anyway; `tools/meas.py <folder> <the round's five-github.json>` does the measuring and cutting here. It leaves out the check of names (that model isn't here).
- **Lines in files of their own** (`towlines.js`, `waylines.js`, `platzlines.js`, `penlines.js`): `togame.py` finds every `*lines.js` by itself and takes only the words; `homelines.py` has to be told (`WAY`, `CH4`).
- **The sounds of 5.9** (`board-sounds.py <folder>`, run where a `lib/` with the game's own sound files lies; `tools/boardcheck.py` measures them): `forks-twenty` is the tight one of three (`forks-tight`: blow in 12 ms, 40 dB down after 170 ms, 18 dB above the murmur; `-wide` takes 38 ms and risks being a rattle, `-deep` stands 16 dB above). `stop-thump` is `stop-tick-2` 3.1 times slower, with the street and a pane round it (its tones are .79 like the small one's; a step of the bus stop: .24). `clocks-300`: full within 10 ms, thins out over 10 s, the last three singly, nothing above 6 kHz. A phone's speaker takes at most 2.5 dB off any of them. Measured, not listened to.
- **`laugh-too-high` and the whispered "Again."** (`board-voices.py <folder with his-laugh-3> <castings> <out>`, measured with `tools/pitchline.py`): the laugh is a real man's (`his-laugh`, CC0), three and a half times as high with a smaller mouth, 600 to 840 Hz, cut through the middle at half a second. "Again." is the word out of the casting take `kida_4` with breath in place of the voice (.20 periodic); second suggestion `kidb_6`; `kida_5` was nearest to nobody but isn't understood as a whisper. That way anything can be whispered that has been said once.
- **Chapter 5** (runs 52939268473 and 52944247143 = gh38, gh39; `takes/home5`): 43 lines, all word for word but for clock times and "Platz". New people: the man with a clock is `cka` (66, a light tenor, .36 from everybody; `ckb`, a high baritone, is .48 like Gus, who speaks a minute later; `guy`/`guyb` too low), the child at the door `kid5` (`kida_4`, only ever whispers). Pick a plain take with its mark (`1e2yx0p~3`), never `~3` alone: that also fits `+2~3`. A machine that takes an hour isn't always hanging: on 39 the fourth was only slow, and cancelling cost half its takes (measured here with `tools/meas.py`, enough was left).
- **Rooms full of people** (chapter 5): `murmur-twenty.mp3` (round 14 s) = `tools/murmur.py out.mp3 14 20 -27 4`, `kitchen-far.mp3` (12 s, behind a wall) = `… 12 14 -30 12 wall`. Made of the season's own invented voices, cut into syllables and shuffled, laid on a circle; no outside recording in them. `tools/loopcheck.py` measures the seam, how even it is, and whether the word recognizer finds a word (none, as it is, loud or slowed down).
- **A pitch ending on a finished file can mislead** ("falls" for a question): look at the curve, `tools/contour.py`.

## Season 1, gone over once more (2026-12-31)

- 71 of the weakest lines with about 1200 new takes, 4 replaced: `anhour`, `hessleeping`, `sorryow`, `around`. **The rule** (`tools/rule.py`): the old recording is an outlier among the same person's lines of about its length, the new one isn't, and words, sentence ends, pitch and length are all right. If in doubt the old one stays.
- **Measure likeness against the person's other finished lines of about the same length**, not against the voice sample: `tools/scan1.py` makes the prints, `tools/suspects.py` lists who's nearest to somebody else, `tools/versus.py` compares new takes with the old recording.
- **Shouts:** the machine speaks them rather than shouts them. `tools/effort.py` tells (energy at 1 to 5 kHz): "Then LEFT!" and "PUSH!" stayed the old ones for that.
- `b5q`, `m5q`, `f5q`, `p5q` in `takes-five/say/` are second references for Bubbe, Mirel, Fraidy and Bunim, made of finished lines; for quiet lines often better than the first (`tools/ref1.py`).
- **The sounds of chapter 6** (`turn-sounds.py <folder> [name …]`, with `soundkit.py`; run where `lib/` lies; `tools/phonecheck.py` says what a phone's speaker leaves of them, `tools/roomcheck.py` whether anybody could make out a word): one ring of the bell is the stone for all three bells, so `bell-stops` is the same as `bell-two` up to the catch at .72 s and gone .2 s later. The hum is on 120 Hz like `window-hum` and `lamp-hum`, louder in its overtones; the gold tone stands on 480, 600 and 720, the same chord, and `gold-off` has everything beside those notes and nothing on them, so with sin/cos the loudness stays level at every distance. `roar-twenty` has no dip built in: bell .8 over roar .55 is 8 to 12 dB clear in the bell's range. The stairs end 33 dB under the first steps, because the picture waits for them. A recognizer hears sentences in any murmur; run backwards and cut to bits there can't be one. Measured, not listened to.
- **Chapter 6** (runs 52959088563, 52959133522, 52962025051, 52966887918, 52968749042 = gh40 to gh44; `takes/home6`): 33 lines, all word for word. New: the baker `bka` (`bakera_4`, hoarse, .40 like Gus at most), the man in line `lna` (`linea_3`, a friendly light tenor, .39 like the clock man). "Lulu?" was nobody at first (.18): one word alone isn't enough for Platz; cut out behind a whole sentence of hers ("It has been seven o'clock for nine hours. [Lulu?]") it's .39. A calling man: measure with `tools/effort.py` whether he really calls; `n6` never does (-14 dB, a shout has -8 or more), `guy` and `guyb` do, best with something shouted before it ("HEY! Up THERE! [...]").
- **Chapter 7** (gh45 to gh47; `takes/home7`): 38 lines, no new people. Lulu into the receiver is `+w2~3`: half breath, half voice (.52 voiced, evenly); the pure whispers are .04 to .3, the plain ones .8 and more. `goodevening7`, `7b`, `7c` are three men (booth, mendel, radio) at their own table.
- **`turn-voices.py`**: a roomful of good nights, the hello out of a receiver, "Come in!" behind small windows, out of trial takes (names `gnn…`, `hel…`, `cin…` in gh42).
- **The sounds of chapter 7** (`slide-sounds.py` for 7.4, whose builder gave the lengths; `cold-sounds.py` for the other scenes, straight from the page, before anybody had built them: lengths are guesses, ask for others). What is when: `knock-above` the blow at 0, plaster until 1.4 s. `cups-in-air` drops at 0, the cups land from .46 s. `room-lands` has the piano's chord in it (shaken wire, not a tune). `rumble-above` 3.9 s, `sea-leaves` 7.1 s with two swallows at the end (6.55, 6.85), `bow-lies-down` touches the ground from 1.1 to 3.0 s. `town-levels` creaks until 3.4 s, settles at 3.45. **The three hundred horns** are six loops of the same 8 s, `horns-row-1…6`: start them all together, silent, and open one with every row; notes G A B D E, so they go together in any order; one row −25 dB, all six −17, peak −3 at full volume. `row-comes-1…6` is the row itself on its way up (2.4 s, there at 1.9), in the notes of its layer. `horns-stop` replaces them all when everybody holds their breath: .35 s of all of them, then what the houses give back (1.2 s). 7.2 has one beat, 1.6 s from wall to wall: `room-rolls-1…2`, over it `slippers-bunch-1` (each for themselves), `-2` (nearly), `-3` (together), then `room-lands`. `leg-turns-1…4` rise from one quarter to the next, then `leg-fits`. `pot-lies-down` rolls until 2.4 s, circles from 2.6, lies at 4.47; `pots-two` 1.9 s. `clock-throat` ends with the catch at .80, then `clocks-300`. `floor-ding`, `dial-jumps`, `more-chairs`: one of each per floor. `dial-tone` is a loop of 4 s. `house-clack` the lever at 0, floor by floor until 1.3 s, the subway from 1.35; then `chains-click` (2.1 s), then `front-opens` (6.5 s). `lamp-notch-1…3` small, `lamppost-steps` the same thing large, a moment later. `cloth-shakes` cracks at .02, `cloth-comes-down` lies at about 3.1 s. Phone speakers take 0 to 5 dB off. Measured, not listened to.
- **Her pots, 7.6** (`cold-pots.py <folder> <checkout>`): `pot-home-1…5` take every clank out of `3d/js/features/athome/coldpots.js`, the numbers the picture rolls by. Change them there and run this again, or eye and ear come apart.
- **The roofs, 6.6** (`roof-sounds.py`): `roof-trumpet` is one round of 16.00 s, 25 beats of .64 s; the last note ends at 14.3, then breath. Start it again every 16.0 s. The slip is at 8.32–8.55 s, the same every time. `roof-party` is a loop of 8 s. `long-street` (6.8) is a loop of 12 s.
