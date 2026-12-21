// 🔦 SECRETS' RULES, pure (features/secrets/rules.js + data.js — ci/secrets, roadmap 71 e–f), run in Node: fast.
//   • rarity: over 20,000 doors × every house type ≈ TUNE.rate; the same door + month → the same answer every time
//   • every find fits its house types, has a tell + her line + a note + a keeper line + a door line + a favour line
//   • the lab: only in a basement, only 18+ (adult false → no lab ever)
//   • the coin rule: only "cut" pays, capped per real week across every find; a big find's cut + prize once per trail
//   • the choices close behind themselves (told once, reported once, one raid a played day)
//   • every trail ends in ONE big find with a prize, every step but the last says where it points
//   • trails wait real days between steps (+ a day when warned)
//   • the hard lines: no holy words, no real-world agencies / brands, nothing about a child in the finds' words
module.exports = {
  name: "secretsrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "secrets");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const TYPES = ["bubbe", "starter", "bigfamily", "basement", "newbuild", "twofamily", "classic"];

    // ── the table ──
    t.check("the switch is ON in the source (2026-12-20, after the pictures)", D.SWITCH.on === true);
    for (const [k, F] of Object.entries(D.FINDS)) {
      t.check(`${k}: house types are real ids`, F.types.length && F.types.every(x => TYPES.includes(x)));
      t.check(`${k}: never in a kids' room`, !F.room.includes("kids"));
      t.check(`${k}: a tell, a ✋ label, a look verb, her line, a note`, ["shut", "rug", "glow", "lock", "heavy", "blanket"].includes(F.tell) && F.tellLine && F.look && F.see && F.note);
      t.check(`${k}: the keeper's lines + the door line + the favour`, F.keeper.length >= 2 && F.door.line && /Once\./.test(F.door.favour));
    }
    t.check("the lab: a basement only, and 18+", D.FINDS.lab.adult === true && D.FINDS.lab.types.join() === "basement");

    // ── rarity + stability ──
    let n = 0, hits = 0, labs = 0, threads = 0;
    const byKind = {};
    for (let i = 0; i < 20000; i++) {
      const id = `midwood:${(i * 7) % 900 - 450}:${Math.floor(i / 3) % 700}`, type = TYPES[i % TYPES.length];
      const f = R.findAt(id, type, "2026-12", { adult: true });
      n++;
      if (f) { hits++; byKind[f.kind] = (byKind[f.kind] || 0) + 1; if (f.thread) threads++; if (f.kind === "lab") labs++; }
      const g = R.findAt(id, type, "2026-12", { adult: false });
      if (g && g.kind === "lab") t.check("no lab without 18+", false);
      if (f && JSON.stringify(R.findAt(id, type, "2026-12", { adult: true })) !== JSON.stringify(f)) t.check("the same door + month → the same find", false);
      if (f && !D.FINDS[f.kind].types.includes(type)) t.check(`${f.kind} in a ${type}: doesn't fit`, false);
    }
    const share = hits / n;
    t.check(`rarity ≈ ${D.TUNE.rate} (got ${share.toFixed(4)})`, Math.abs(share - D.TUNE.rate) < 0.01);
    t.check(`every kind turns up (${JSON.stringify(byKind)})`, D.FIND_IDS.every(k => byKind[k] > 0));
    t.check(`threads ≈ ${D.TUNE.thread} of finds that can be one (${threads}/${hits})`, threads > hits * 0.1 && threads < hits * 0.3);
    t.check("a new month turns the town's secrets over (seeded by the month too)", R.h01("find:a@2026-12") !== R.h01("find:a@2027-01"));
    t.check("skip(): a door that isn't a family's never holds one", R.findAt("x:1:1", "classic", "2026-12", { rate: 1, skip: () => true }) === null);

    // ── her record + the choices ──
    const S = R.blank();
    const f = R.findAt("midwood:1:1", "classic", "2026-12", { rate: 1, kind: "fence" });
    const s1 = R.see(S, "midwood:1:1", f, { sneaked: true, day: "2026-12-20", town: "midwood", fam: "Goldberg" });
    t.check("seen: a record + a note row", s1.fresh && S.notes.length === 1 && S.notes[0].text === D.FINDS.fence.note);
    t.check("seen twice: one record, one note", !R.see(S, "midwood:1:1", f, { day: "2026-12-21" }).fresh && S.notes.length === 1);
    const r = S.seen[f.key];
    t.check("at the door: tell / report / reporter / DA / family / nothing (no cut before telling them)", R.choicesFor(r, { door: true }).join() === "tell,report,reporter,da,family,nothing", R.choicesFor(r, { door: true }).join());
    t.check("from the 📱: no door-only choices", !R.choicesFor(r, {}).includes("tell") && !R.choicesFor(r, {}).includes("cut"));
    t.check("rule 14: the family + the DA are offered to anyone (the world answers, not a hidden rule)", R.choicesFor(r, {}).includes("family") && R.choicesFor(r, {}).includes("da"));
    t.check("inside, after the reveal: help yourself to a stash (a fence has one)", R.choicesFor(r, { inside: true }).includes("rob") && !R.choicesFor(r, {}).includes("rob"));
    t.check("tell: once", R.tell(S, f.key) && !R.tell(S, f.key) && r.favour === 1);
    t.check("told → the cut is offered at the door", R.choicesFor(r, { door: true }).includes("cut"));
    t.check("the favour: once, in that town only", !R.useFavour(S, "lakewood") && R.useFavour(S, "midwood") && !R.useFavour(S, "midwood"));

    // ── the coin rule: cuts capped by the real week, across every find ──
    let total = 0, maxWeek = 0;
    const S2 = R.blank();
    const keys = [];
    for (let i = 0; i < 12; i++) { const g = R.findAt(`lakewood:${i}:9`, "classic", "2026-12", { rate: 1, kind: "crates" }); R.see(S2, `lakewood:${i}:9`, g, {}); R.tell(S2, g.key); keys.push(g.key); }
    const wk = {};
    for (let day = 0; day < 365; day++) {
      const d = new Date(2027, 0, 1 + day);
      for (let rep = 0; rep < 5; rep++) for (const k of keys) { const c = R.cut(S2, k, d); total += c.coins; wk[R.weekKey(d)] = (wk[R.weekKey(d)] || 0) + c.coins; }
    }
    maxWeek = Math.max(...Object.values(wk));
    t.check(`a year of cutting everything 5× a day: ≤ ${D.TUNE.cutWeek} a real week (max ${maxWeek}, total ${total})`, maxWeek <= D.TUNE.cutWeek && total <= D.TUNE.cutWeek * 54);
    t.check("the gamble: some households wrote her name down over a year", Object.values(S2.seen).some(x => x.exposed));
    // ── golden rule 5 › Corruption may pay: a long run — cut every household every week until her name comes up, then the
    //    raid's clawback (clawX × what she took there). The expected value is NOT a free income. ──
    {
      let net = 0, n = 0, worst = 0;
      for (let h = 0; h < 2000; h++) {
        const S5 = R.blank(); const g = R.findAt(`sim:${h}:1`, "classic", "2026-12", { rate: 1, kind: "fence" });
        R.see(S5, `sim:${h}:1`, g, {}); R.tell(S5, g.key);
        let got = 0;
        for (let w = 0; w < 52; w++) { const c = R.cut(S5, g.key, new Date(2027, 0, 3 + w * 7)); got += c.coins; if (S5.seen[g.key].exposed) break; }
        const r5 = S5.seen[g.key], v = got - R.clawback(r5);
        net += v; n++; worst = Math.min(worst, v);
      }
      const ev = net / n;
      console.log(`    the cut, cut-till-caught: ${ev.toFixed(1)} coins a household on average, the worst ${worst}`);
      t.check(`cutting till caught: the expected value per household is small or negative (${ev.toFixed(1)}), and it can cost more than it paid (worst ${worst})`, ev < 15 && worst < 0);
      // the careful player: one cut from each household and walk away — pocket money, rare (≈ 1 door in 22, monthly)
      let one = 0; for (let h = 0; h < 2000; h++) { const S6 = R.blank(); const g = R.findAt(`one:${h}`, "classic", "2026-12", { rate: 1, kind: "fence" }); R.see(S6, `one:${h}`, g, {}); R.tell(S6, g.key); const c = R.cut(S6, g.key, new Date(2027, 0, 3)); one += c.coins - R.clawback(S6.seen[g.key]); }
      t.check(`one cut and walk away: ${(one / 2000).toFixed(1)} coins on average (under a few minutes of honest play)`, one / 2000 < 12);
    }
    // ── robbing a stash: once per find ──
    { const S7 = R.blank(); const g = R.findAt("rob:1", "classic", "2026-12", { rate: 1, kind: "payroll" }); R.see(S7, "rob:1", g, {});
      const a = R.rob(S7, g.key, {}), b = R.rob(S7, g.key, {});
      t.check(`help yourself: ${a.coins} once (${D.TUNE.rob.join("–")}), never twice; the ring knows`, a.coins >= D.TUNE.rob[0] && a.coins <= D.TUNE.rob[1] && b.coins === 0 && S7.seen[g.key].ringKnows);
      const c = R.findAt("rob:2", "classic", "2026-12", { rate: 1, kind: "crates" }); R.see(S7, "rob:2", c, {});
      t.check("no stash in every find (the crates: none)", R.rob(S7, c.key, {}).coins === 0); }
    t.check("no cut before telling them", R.cut(R.blank(), "nope", new Date()).coins === 0);
    t.check("no choice row carries coins in the data (only rules.cut / rob / bigChoice pay)", Object.values(D.CHOICES).every(c => !("coins" in c) && !("pay" in c)));

    // ── report + raid ──
    const S3 = R.blank();
    const a = R.findAt("m:1:1", "classic", "2026-12", { rate: 1, kind: "ledger" }), b = R.findAt("m:2:2", "classic", "2026-12", { rate: 1, kind: "press" });
    R.see(S3, "m:1:1", a, {}); R.see(S3, "m:2:2", b, {});
    t.check("report: once", !!R.report(S3, a.key, "2026-12-20") && !R.report(S3, a.key, "2026-12-20"));
    R.report(S3, b.key, "2026-12-20");
    t.check("the raid waits a played day", R.raidsDue(S3, "2026-12-20").length === 0 && R.raidsDue(S3, "2026-12-21").length === 1);
    R.raided(S3, R.raidsDue(S3, "2026-12-21")[0], "2026-12-21");
    t.check("one raid a played day", R.raidsDue(S3, "2026-12-21").length === 0 && R.raidsDue(S3, "2026-12-22").length === 1);
    t.check("a raided house: no choices left", R.choicesFor(S3.seen[S3.raids[0].key], { door: true }).length === 0);

    // ── trails ──
    for (const [id, T] of Object.entries(D.TRAILS)) {
      const last = T.steps[T.steps.length - 1];
      t.check(`${id}: starts at a find, ends in ONE big find with a prize that exists`, T.from.every(k => D.FINDS[k]) && last.big && T.steps.filter(s => s.big).length === 1 && D.PRIZES[T.big.prize.id]);
      t.check(`${id}: every step but the last says where it points (her words)`, T.steps.slice(0, -1).every(s => s.next && s.next.length > 20));
      t.check(`${id}: ${T.steps.length} steps, the first at the find`, T.steps.length >= 4 && T.steps[0].at === "start");
      t.check(`${id}: at least one guarded step`, T.steps.some(s => s.guard));
    }
    const S4 = R.blank();
    const th = { kind: "ledger", thread: "shark", key: "m:3:3@2026-12" };
    R.see(S4, "m:3:3", th, { day: "2026-12-20", town: "midwood" });
    const T = S4.trails.shark;
    t.check("a thread starts its trail at step 1", T && T.step === 1);
    t.check("step 1 waits a real day", R.stepOpen(T, 1, "2026-12-20") === "wait" && R.stepOpen(T, 1, "2026-12-21") === "ok");
    t.check("steps in order only", R.stepOpen(T, 2, "2026-12-25") === "no");
    R.stepDone(S4, "shark", 1, "2026-12-21", { seen: true });
    t.check("seen at a step → the next link is warned: one more day", R.stepOpen(T, 2, "2026-12-22") === "wait" && R.stepOpen(T, 2, "2026-12-23") === "ok");
    R.stepDone(S4, "shark", 2, "2026-12-23"); const big = R.stepDone(S4, "shark", 3, "2026-12-24");
    t.check("the last step is the big find", big && big.big && T.bigFound);
    const p1 = R.bigChoice(S4, "shark", "cut");
    t.check(`the big choice: the prize + the one-time cut (${D.TUNE.bigCut})`, p1 && p1.prize && p1.coins === D.TUNE.bigCut);
    t.check("…once per trail, never again", R.bigChoice(S4, "shark", "cut") === null);
    t.check(`ci/crimepay: the big find's cut is a real score ONCE — ${D.TUNE.bigCut} = ${(D.TUNE.bigCut / D.BAR.hour).toFixed(1)} honest hours (2–4); a household's cut stays pocket money (≤ ${D.TUNE.cut[1]}), a stash too (≤ ${D.TUNE.rob[1]})`, D.TUNE.bigCut >= 2 * D.BAR.hour && D.TUNE.bigCut <= 4 * D.BAR.hour && D.TUNE.cut[1] < D.BAR.hour / 6 && D.TUNE.rob[1] < D.BAR.hour / 6);
    S4.trails.shark = { start: "x", step: 4, bigFound: true, done: false };
    t.check("a second run of the same trail: no second prize", R.bigChoice(S4, "shark", "raid").prize === null);
    t.check("trail places are seeded (the same pick on every machine)", JSON.stringify(R.pickFor("ring", "k", 1, [{ id: "b" }, { id: "a" }, { id: "c" }])) === JSON.stringify(R.pickFor("ring", "k", 1, [{ id: "c" }, { id: "a" }, { id: "b" }])));

    // ── the save ──
    const bad = R.sane({ seen: [], notes: "x", cut: null, trails: 5 });
    t.check("a broken save is made safe", Array.isArray(bad.notes) && typeof bad.seen === "object" && !Array.isArray(bad.seen) && bad.cut.coins === 0);

    // ── the hard lines (the words) ──
    const words = JSON.stringify([D.FINDS, D.CHOICES, D.TRAILS, D.BIG, D.PRIZES, D.PLACES, D.CHARGES]) + D.LINES.reporterRun("X", "y");
    const holy = /\b(shul|synagogue|sefer|seforim|torah|mezuz|tzedaka|pushka|charity box|tefill|siddur|talmud|church|mosque|bible|quran)\b/i;
    t.check("nothing holy in any find, step or line", !holy.test(words));
    const real = /\b(FBI|CIA|NSA|DEA|ATF|IRS|NYPD|Apple|iPhone|Samsung|Sony|meth|cocaine|heroin|fentanyl|gun|pistol|knife|blood|dead|body|kill)\b/i;
    t.check("no real agencies, brands, drugs or weapons", !real.test(words), (words.match(real) || [])[0]);
    // nothing a find shows or says may read as sexual, not even by suggestion: what a photo shows is said outright
    const sugg = /\b(grown-ups?|adults?|intimate|bedroom|undress\w*|naked|kiss\w*|affair|lover|compromising|private moments?|dirty|naughty|scandalous photos?)\b/i;
    const findText = JSON.stringify(Object.values(D.FINDS).map(f => [f.name, f.tellLine, f.look, f.see, f.keeper, f.door, f.note, f.stash]));      // (the words, not the room names)
    t.check("no find's words leave a sexual reading open", !sugg.test(findText), (findText.match(sugg) || [])[0]);
    t.check("the blackmail photos are said outright (an envelope, a car on a hydrant)", /envelope/i.test(D.FINDS.blackmail.see) && /hydrant/i.test(D.FINDS.blackmail.see));
    const kid = /\b(child|children|kid|kids|boy|girl|baby|school)\b/i;
    t.check("no child in any find's words", !kid.test(JSON.stringify(D.FINDS)), (JSON.stringify(D.FINDS).match(kid) || [])[0]);
  },
};
