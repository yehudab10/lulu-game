# ci/space: how the builders work (every part reads this first)

You are one of four builders of SCHLEP-X. You report to the master agent, not to the owner. Your report is a claim: the master reads the diff, runs the tests and looks at the pictures.

**Read, in this order:** `CLAUDE.md` · `AGENTS.md` §1 to §5 (all golden rules; the file is huge: `sed -n '1,573p'`, long lines, take your time) · `3d/docs/next/ci-space.md` (the plan; §7 contracts, §8 who owns what, §9 budgets, §11 lines) · `3d/docs/next/DARK.md` › The lines ·
`3d/ARCHITECTURE.md` › Ground rules, ctx, Sets, Flow, Graphics & performance, Testing · the FEATURES / ARCHITECTURE entries of whatever you build on (`grep -n '^- \*\*<id>\*\*' 3d/FEATURES.md`), then its source. Learn the house style from `features/chopper/` and `features/campus/`.

**Where:** your own worktree and branch. Only your files (§8). `git add` your paths by name. Commit + push to your branch at least every 30 minutes of work with a message that says what is done and what is left. **Never land on `main`, never touch `3d/play/`, `scripts/land.sh`, the relay, the app's ids or version, never open a pull request.** Need something in a shared file or
somebody else's part? Write it in the report, work round it with a stand-in of the same shape. `git fetch && git merge origin/ci/space` when the master says a new base is out.

**Commit messages** end with the two attribution lines the master's brief gives you. No model names anywhere else.

**The bar.** The owner: "Animation and graphics would have to be smooth and nice … interesting. And rlly cool." A finished game, not a demo: weight, easing, something always moving, light that belongs to the hour, sound on every action, jokes that come from people. Words: short, spoken, warm, Brooklyn; `3d/docs/words.md`. No walls of text, no emoji as a picture, no new pop-up, no card where a pair of hands would do.

**Looking is the work.** After every change that can be seen: take pictures (390 × 844, 844 × 390, 1280 × 720) and LOOK at them with the Read tool; for anything that moves a strip of 6 to 12 frames in one picture. Be a harsh judge: would it pass in a store trailer? If not, do it again. `scripts/looktest/lib.js` opens the game; `scripts/chopper/look.js` and `sheet.js` are good examples (time stepped by hand; a model alone on a bare page in 2 s).
Always `query: "&space=1"` + `enable` with `space`.

**Tests:** `NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=<files> scripts/testslot.sh node scripts/smoke3d.js` (four builders share four cores: always through `testslot.sh`, never the whole suite, never `core` on every try; pictures too go through `testslot.sh`). Wait with `t.frames` / `t.until`, not real time. Pictures for yourself go to your scratch directory; at most three finished ones a part into `3d/docs/qa/space-*.jpg`, each under 250 KB.

**Measure, don't guess:** draws, triangles, memory (`renderer.info`), what stays after leaving, the longest frame. Put the numbers in the report, per tier.

**Decide yourself.** No questions about taste or small design; write what you decided in `3d/docs/next/ci-space-<your letter>.md` (under 120 lines: what is built, how it's looked at, numbers, hooks for the others, what's left). Something bigger than your part: say it in the report.

**The report:** what a player can do now, in five lines · the diff's shape · tests run and their real result, failures too · numbers per tier · paths of your best pictures and what still isn't good in them · what's left, in order.
