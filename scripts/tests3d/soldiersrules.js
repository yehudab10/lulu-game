// 🪖 SOLDIERS — the pure rules (features/soldiers/rules.js + data.js, ci/soldiers, roadmap 62), in Node.
//   • who SEES trouble: range + the cone (or close enough to hear) + a line of sight
//   • the ladder: a warning → again within a while → the cool-down → the third time the same day is comedy, never more
//   • scenes: never while she's busy, a while in, then a long gap
//   • the hard lines in the words: no weapons, no checkpoints / IDs / arrests, the Kotel pair says nothing, no coins
module.exports = {
  name: "soldiersrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "soldiers");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const R = await imp("rules.js"), D = await imp("data.js");
    const T = D.TUNE;

    t.check("the switch is ON in the source (it landed off; the coordinator looked at the pictures and switched it on, 2026-12-07)", D.SWITCH.on === true);

    // ── who sees ──
    t.check("straight ahead, in range → seen", R.canSee(0, 0, 0, 0, 10, T));
    t.check("straight ahead, past `see` → not seen", !R.canSee(0, 0, 0, 0, T.see + 1, T));
    t.check("behind them, far → not seen", !R.canSee(0, 0, 0, 0, -12, T));
    t.check("behind them, close (they hear it) → seen", R.canSee(0, 0, 0, 0, -(T.hear - 1), T));
    t.check("to the side within the cone (≈60°) → seen", R.canSee(0, 0, 0, 10 * Math.sin(1.05), 10 * Math.cos(1.05), T));
    t.check("facing +x (h = π/2): a point on +x → seen, on −x far → not", R.canSee(0, 0, Math.PI / 2, 15, 0, T) && !R.canSee(0, 0, Math.PI / 2, -15, 0, T));
    t.check("a wall between → not seen (even close)", !R.canSee(0, 0, 0, 0, 5, T, () => true));
    t.check("the wall test gets the soldier → the point", (() => { let a = null; R.canSee(1, 2, 0, 1, 9, T, (...x) => { a = x; return false; }); return a && a.join() === "1,2,1,9"; })());

    // ── the ladder ──
    const st = R.newDay({ warnT: -1e9, cools: 0, coolUntil: 0 }, "2026-12-07");
    let s = R.next(st, 100, T);
    t.check("first trouble → a warning", s.step === "warn" && !s.third);
    R.apply(st, s.step, 100, T);
    s = R.next(st, 100 + T.again + 5, T);
    t.check("again AFTER the while → just another warning", s.step === "warn");
    s = R.next(st, 100 + T.again - 5, T);
    t.check("again within the while → the cool-down", s.step === "cool" && !s.third);
    R.apply(st, "cool", 300, T);
    t.check("the cool-down counts one + sets the clock", st.cools === 1 && st.coolUntil === 300 + T.cool);
    t.check("during the cool-down, trouble is refused (nothing heavier)", R.next(st, 300 + T.cool - 1, T).step === "refuse");
    t.check("after it, the next trouble is a fresh warning (the window closed)", R.next(st, 300 + T.cool + 1, T).step === "warn");
    R.apply(st, "warn", 400, T); R.apply(st, R.next(st, 401, T).step, 401, T);
    R.apply(st, "warn", 500, T);
    s = R.next(st, 501, T);
    t.check("the third time the same day → still a cool-down, flagged as comedy", s.step === "cool" && s.third);
    R.apply(st, s.step, 501, T);
    t.check("…and a fourth is the same (there is no step past the bench)", (() => { R.apply(st, "warn", 900, T); const x = R.next(st, 901, T); return x.step === "cool" && x.third; })());
    R.newDay(st, "2026-12-08");
    t.check("a new day → the count starts over", st.cools === 0 && R.next(st, 2000, T).step === "warn");
    t.check("the same day again → no reset", (() => { st.cools = 2; R.newDay(st, "2026-12-08"); return st.cools === 2; })());

    // ── scenes ──
    const ok = { t: 1000, last: -1e9, engaged: false, dialog: false, busy: false, walking: true, cool: false, near: true };
    t.check("a scene may start: a while in, walking, near, nothing else on", R.sceneOk(ok, T));
    for (const k of ["engaged", "dialog", "busy", "cool"]) t.check(`…not while ${k}`, !R.sceneOk({ ...ok, [k]: true }, T));
    t.check("…not unless she's walking + near", !R.sceneOk({ ...ok, walking: false }, T) && !R.sceneOk({ ...ok, near: false }, T));
    t.check("…not in the first minute or so", !R.sceneOk({ ...ok, t: T.sceneFirst - 1 }, T));
    t.check("…not within the gap of the last one", !R.sceneOk({ ...ok, last: 1000 - T.sceneGap + 10 }, T) && R.sceneOk({ ...ok, last: 1000 - T.sceneGap }, T));
    t.check("at most one every few minutes (gap ≥ 3 min)", T.sceneGap >= 180);

    // ── paths ──
    const sq = [[0, 0], [10, 0], [10, 10], [0, 10]];
    t.check("a loop's length", Math.abs(R.length(sq, true) - 40) < 1e-9 && Math.abs(R.length(sq, false) - 30) < 1e-9);
    const p = R.along(sq, 0.375, true);
    t.check("along a loop: 3/8 of the way = the middle of the second side", Math.abs(p.x - 10) < 1e-9 && Math.abs(p.z - 5) < 1e-9);
    t.check("along wraps (u = 1.25 = 0.25)", (() => { const a = R.along(sq, 1.25, true), b = R.along(sq, 0.25, true); return Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1e-9; })());
    t.check("ping-pong: there and back", JSON.stringify(R.pingPong([[0, 0], [1, 0], [2, 0]])) === JSON.stringify([[0, 0], [1, 0], [2, 0], [1, 0]]));

    // ── the data: places, the Kotel, the words ──
    const J = D.PLACES.jerusalem, TA = D.PLACES.telaviv;
    const count = P => P.patrols.length * 2 + P.posts.length * 2;
    t.check(`more of them in Jerusalem (${count(J)}) than Tel Aviv (${count(TA)})`, count(J) > count(TA));
    t.check("the Kotel: one quiet pair, nothing else there (no off-duty, no scene place)", J.quiet.length === 1 && J.quiet[0].id === "kotel");
    t.check("3–4 little scenes, each with beats", D.SCENE_ORDER.length >= 3 && D.SCENE_ORDER.length <= 4 && D.SCENE_ORDER.every(k => D.SCENES[k] && D.SCENES[k].beats.length >= 3));
    t.check("every off-duty kind has 2–3 lines", Object.values(D.L.off).every(a => a.length >= 2 && a.length <= 3));
    t.check("every off-duty soldier's kind has lines", [...J.off, ...TA.off].every(o => D.L.off[o.kind]));
    const words = [];
    const walk = v => { if (typeof v === "string") words.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
    walk(D.L); walk(D.SCENES);
    const all = words.join(" \n ");
    const bad = /\b(gun|guns|rifle|weapon|shoot|shot|bullet|ammo|checkpoint|search|papers|passport|id card|your id|arrest|cuff|jail|prison|fined|a fine|ticket|enemy|enemies|war|terror|bomb|idf|unit|brigade|golani|givati|politic)/i;
    // ("Fine. FINE." is a teenager giving in, not a penalty — so "fined" / "a fine")
    t.check(`no weapons, checkpoints, IDs, arrests, enemies, units or politics in a single line (${words.length} lines)`, !bad.test(all), (all.match(bad) || [])[0]);
    t.check("no coins in any line (no free coins, no fines)", !/coin|🪙|\$\d|shekel|₪/i.test(all));
  },
};
