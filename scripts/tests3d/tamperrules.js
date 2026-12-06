// 🔌 TAMPERING'S RULES, pure (features/tamper/rules.js — ci/tamper, roadmap 57), run in Node: no browser work, fast.
//   • every thing in the table has a flag with an end, a cooldown, a hold, a charge, a bill — and NOTHING pays (no coins,
//     no reward field anywhere in the table)
//   • a flag never outlives its minutes (expire() at b; flagAt() is null at b and outside r)
//   • the same thing can't be done again until its cooldown is over (on the world clock, across a new day too)
//   • the town-wide back-off: after dayCap in a REAL day every thing says "edge"; a new day starts the count again
//   • a friend's note off the relay: sane notes make the same flag; bad / too-long / expired notes make none
//   • the lens needs the spray bottle; the season picks the ice in Dec–Feb
module.exports = {
  name: "tamperrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "tamper");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const MIN = 60000;

    // ── the table ──
    t.check("the switch is ON in the source (flipped 2026-12-06, after both landings were looked at)", D.SWITCH.on === true);
    const kinds = Object.keys(D.THINGS);
    t.check("landing 2's decoys in the same table (a car alarm, a noise complaint)", ["alarm", "noise"].every(k => kinds.includes(k) && D.THINGS[k].decoy));
    t.check(`four things in landing 1 (${kinds.join(", ")})`, ["box", "hydrant", "cabinet", "lens"].every(k => kinds.includes(k)));
    for (const [k, T] of Object.entries(D.THINGS)) {
      t.check(`${k}: a flag with an end (${(+T.flag.min).toFixed(2)} min), a radius, a cooldown, a short hold${T.decoy ? " (a decoy)" : ""}`, T.flag.min > 0 && T.flag.min <= 10 && T.flag.r > 0 && T.cool > 0 && (T.decoy ? T.hold >= 0 : T.hold > 0.5) && T.hold <= 3);
      t.check(`${k}: a charge + a repair bill + something that goes wrong`, typeof T.charge === "string" && T.bill > 0 && T.wrong > 0 && T.wrong < 0.5 && D.LINES.wrong[T.wrongKind]);
      t.check(`${k}: a charge with court lines in law's table`, D.CHARGES.some(c => c.key === T.charge && c.court && c.court.length && c.defense));
      t.check(T.decoy ? `${k}: a decoy — nothing to fix, no crew` : `${k}: a crew to put it right`, T.decoy ? T.crew == null : !!D.CREWS[T.crew]);
    }
    const json = JSON.stringify(D.THINGS, (k, v) => typeof v === "function" ? "fn" : v);
    t.check("nothing in the table pays (no coins / pay / reward / tip)", !/"(coins?|pay|paid|reward|tip|earn)"\s*:/i.test(json));

    // ── a flag never outlives its minutes ──
    const S = R.blank(), day = "2026-12-6", t0 = 1_800_000_000_000;
    let r = R.check(S, "box", "mw:box:1:2", t0, day);
    t.check("a fresh box can be flipped", r === "");
    const f = R.raise(S, "box", "mw:box:1:2", t0, day, { town: "midwood", lx: 10, lz: 20 });
    t.check(`the flag runs ${D.THINGS.box.flag.min} minutes`, f.b - f.a === D.THINGS.box.flag.min * MIN && f.id === "dark" && f.mine);
    const flags = [f];
    t.check("flagAt: inside the block while it's live", !!R.flagAt(flags, "dark", "midwood", 10 + 30, 20, t0 + MIN));
    t.check("flagAt: not outside its radius", !R.flagAt(flags, "dark", "midwood", 10 + f.r + 1, 20, t0 + MIN));
    t.check("flagAt: not in another town", !R.flagAt(flags, "dark", "lakewood", 10, 20, t0 + MIN));
    t.check("flagAt: not another kind of flag", !R.flagAt(flags, "flood", "midwood", 10, 20, t0 + MIN));
    t.check("flagAt: gone exactly at its end", !R.flagAt(flags, "dark", "midwood", 10, 20, f.b));
    let ended = 0;
    R.expire(flags, f.b - 1, () => ended++);
    t.check("expire: still there a millisecond before its end", flags.length === 1 && ended === 0);
    R.expire(flags, f.b, () => ended++);
    t.check("expire: gone at its end (and told)", flags.length === 0 && ended === 1);
    t.check("while it's live the same box says 'live' (nothing to do)", R.check(S, "box", "mw:box:1:2", t0 + MIN, day, [f]) === "live");

    // ── the cooldown (world clock) ──
    t.check("after it's fixed: cooling down", R.check(S, "box", "mw:box:1:2", f.b + 1, day) === "cool");
    t.check("…still cool on a NEW real day (it's the world clock)", R.check(S, "box", "mw:box:1:2", f.b + 1, "2026-12-7") === "cool");
    t.check("…and free again after its cooldown", R.check(R.sane(S), "box", "mw:box:1:2", f.b + D.THINGS.box.cool * MIN + 1, "2026-12-8") === "");

    // ── the back-off: dayCap things a real day, then the city's on edge ──
    const S2 = R.blank();
    for (let i = 0; i < D.TUNE.dayCap; i++) { const k = ["box", "hydrant", "cabinet"][i % 3]; t.check(`thing ${i + 1} of the day is allowed`, R.check(S2, k, "s" + i, t0, day) === ""); R.raise(S2, k, "s" + i, t0, day); }
    t.check(`after ${D.TUNE.dayCap} in a real day every thing says 'edge'`, ["box", "hydrant", "cabinet"].every(k => R.check(S2, k, "other-" + k, t0 + 30 * MIN, day) === "edge"));
    t.check("a new real day: the count starts again", R.check(S2, "box", "fresh", t0 + 30 * MIN, "2026-12-7") === "" && S2.n === 0);

    // ── a scripted player tries 1000 times a day for a week: never more than dayCap a day, never two live flags on one site ──
    let worst = 0, overlap = false;
    const S3 = R.blank(), live = [];
    const sites = Array.from({ length: 12 }, (_, i) => ({ id: "x" + i, kind: ["box", "hydrant", "cabinet", "lens"][i % 4] }));
    for (let d = 0; d < 7; d++) {
      const dk = "2026-12-" + (10 + d);
      let n = 0;
      for (let i = 0; i < 1000; i++) {
        const now = t0 + d * 86400000 + i * 60000, s = sites[i % sites.length];
        R.expire(live, now);
        if (R.check(S3, s.kind, s.id, now, dk, live) === "") {
          if (live.some(x => x.site === s.id)) overlap = true;
          live.push(R.raise(S3, s.kind, s.id, now, dk)); n++;
        }
      }
      worst = Math.max(worst, n);
    }
    t.check(`a week of trying: at most ${D.TUNE.dayCap} a real day (worst ${worst})`, worst <= D.TUNE.dayCap);
    t.check("never two live flags on one thing", !overlap);

    // ── the lens needs the spray bottle ──
    t.check("the lens without a spray bottle: 'need'", R.check(R.blank(), "lens", "l1", t0, day, [], () => false) === "need");
    t.check("…with one: yes", R.check(R.blank(), "lens", "l1", t0, day, [], id => id === "spray") === "");

    // ── friends' notes ──
    const g = R.raise(R.blank(), "hydrant", "mw:hydrant:3:4", t0, day, { town: "midwood", lx: 3.2, lz: 4.4 });
    const note = R.toNote(g);
    t.check(`a note is small (${JSON.stringify(note).length} B ≤ 256)`, JSON.stringify(note).length <= 256);
    const h = R.fromNote(note, t0 + 1000);
    t.check("a friend's note makes the same flag (not hers)", h && h.site === g.site && h.a === g.a && h.b === g.b && h.id === "flood" && !h.mine && h.town === "midwood");
    t.check("a note that's over makes nothing", R.fromNote(note, g.b + 1) === null);
    t.check("a note longer than its thing allows makes nothing", R.fromNote(Object.assign({}, note, { b: note.a + 60 * MIN }), t0) === null);
    t.check("a junk note makes nothing", [null, {}, { k: "nuke", s: "x", a: 1, b: 2 }, Object.assign({}, note, { x: "NaN" }), Object.assign({}, note, { s: "x".repeat(200) })].every(n => R.fromNote(n, t0) === null));

    // ── landing 2: the decoys wear out ──
    const S4 = R.blank();
    t.check("a car alarm: the 1st on a street works", R.alarmWorks(S4, "blk1", day) === true);
    t.check("…the 2nd on that street: nobody looks (\"that car again\")", R.alarmWorks(S4, "blk1", day) === false);
    t.check("…another street still works", R.alarmWorks(S4, "blk2", day) === true);
    t.check("…and a new real day starts it again", R.alarmWorks(S4, "blk1", "2026-12-7") === true);
    const S5 = R.blank(), outs = [1, 2, 3, 4].map(() => R.callOutcome(S5, day));
    t.check(`noise complaints: believed twice, the 3rd brings a cop to HER, then nobody answers (${outs.join(", ")})`, outs.join() === "go,go,cop,deaf");
    t.check("…a new real day: believed again", R.callOutcome(S5, "2026-12-7") === "go");
    const S6 = R.blank();
    for (const k of ["alarm", "noise", "box"]) R.raise(S6, k, "d-" + k, t0, day);
    t.check("the decoys count in the town-wide back-off (3 a real day)", R.check(S6, "hydrant", "h9", t0, day) === "edge");

    // ── the save survives junk ──
    const bad = R.sane({ n: -4, cool: { a: "x", b: 5 }, seen: { nuke: 1, box: 1 }, day: 7, streets: { a: "x", b: 2 }, calls: "lots" });
    t.check("a bad save is repaired", bad.n === 0 && bad.cool.b === 5 && !("a" in bad.cool) && bad.seen.box && !bad.seen.nuke && bad.day === "" && bad.streets.b === 2 && !("a" in bad.streets) && bad.calls === 0);

    // ── the season ──
    t.check("December–February: the ice; June–August: summer", R.season(11) === "winter" && R.season(0) === "winter" && R.season(6) === "summer" && R.season(3) === "mild");
    t.check("goesWrong follows the table's chance", R.goesWrong("box", 0.01) && !R.goesWrong("box", 0.99));
  },
};
