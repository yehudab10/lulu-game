# takes the later trials and their words out of a landing of season 2, chapter 1 (run in the landing worktree)
import re
def sub(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        n = s.count(a); assert n == 1, (p, n, a[:70]); s = s.replace(a, b)
    open(p, "w").write(s)
def rx(p, pat, b, fl=re.S):
    s = open(p).read(); s, n = re.subn(pat, lambda m: b, s, flags=fl); assert n == 1, (p, n, pat[:70]); open(p, "w").write(s)
I = "3d/js/features/athome/index.js"
sub(I, [("and four trials in gray (`3d/storymode.html?storymode=1&athome=1`, `=2`, `=3`, `=4`)", "and one trial in gray (`3d/storymode.html?storymode=1&athome=1`)"),
        (" 2: two.js (&floor=2 … 16). 3: three.js (&half=0.5). 4: four.js (&boxes=8 | 12 | 20, &over=cars, &calm=1).", "")])
rx(I, r's = n === 2 \? new \(await import\("\./two\.js"\)\).*?: new \(await import\("\./one\.js"\)\)', 's = new (await import("./one.js"))', 0)
sub("3d/js/features/athome/hand.js", [("(two.js)", ""), ("(three.js)", "")]) if False else None
s = open("3d/js/features/athome/hand.js").read(); s = s.replace("for a figure somebody else poses (two.js)", "for a figure somebody else poses").replace("a hand one puts somewhere (three.js)", "a hand one puts somewhere"); open("3d/js/features/athome/hand.js", "w").write(s)
sub("3d/storymode.html", [("athome=(?:[1234]|", "athome=(?:1|"), ("open=[7-9]", "open=[89]")])
T = "scripts/tests3d/homestill.js"; L = open(T).read().split("\n"); a = next(i for i, l in enumerate(L) if l.startswith("    const trip = async tag")); b = next(i for i, l in enumerate(L) if l.startswith('    if (want("wide"))'))
L = L[:a] + L[b + 1:]; h = next(i for i, l in enumerate(L) if l.startswith("module.exports")); L = ["// A room seen from one place, a trial in gray (3d/js/features/athome/one.js, storymode.html?storymode=1&athome=1): nothing loads it without its address; a finger, a push, the floor, the lean, the next half of the apartment, the controller, the keyboard, sliding along the floor"] + L[h:]; open(T, "w").write("\n".join(L))
F = "3d/FEATURES.md"
rx(F, r"^- \*\*athome\*\*.*?$", "- **athome** — 🖼️ season 2 of Story Mode (`features/athome/`, branches `ci/home*`; `features/fivemin` has the rest). `chapter.js` plays the scenes one after the other: `SCENES` (what each needs, how it opens), `play(id)`, `soon(id)` fetches the next, and the cut (the last picture stays, the old scene is thrown away, then the new one is made: never two in memory). `fivemin/ch7.js` = the places one can come back to. `still.js` = a room seen from one place, `walkin.js` = a place one walks about in, `lines.js` every word, `voices.js` who's recorded, `sound.js` what's heard. One scene by itself: `3d/storymode.html?storymode=1&athome=<id>` (from the source). In Story Mode's own pack, never in the game's, the worker or the iPhone app (`STORY` in `scripts/pack.js`, `scripts/copy-web.js`; `sw.js`). Pays nothing. Tests `home*` (`homewhole`: nobody touches it, `homewhole2`: hands on everything, `homewhole3`: sideways) and `storyflat*`. What it's about isn't written on main.", re.M)
sub("3d/js/features/fivemin/index.js", [("let OPEN = 6;", "let OPEN = 7;")])
