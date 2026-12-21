// 🦹 ROBBERY'S RULES, pure (features/robbery/rules.js + data.js — ci/robbery, roadmap 73), run in Node: fast.
//   • the till follows the world's clock (thin in the morning, fat at closing), a till robbed today holds only what sold since
//   • risk grows with everything the world sees (the place's memory, her name, witnesses, the mayor's patrol) and calms
//   • the ladder: 0–5 from heat + warrants + her record + react's crooked
//   • THE LONG RUN (golden rule 5 › Corruption may pay): one careful job may pay; farming LOSES; no job beats an honest hour
//   • the hard lines in the data: never a kid as a mark, no guns, nothing holy in the words
module.exports = {
  name: "robberyrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "robbery");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const HONEST = 150;      // the low end of an honest hour (earn's shifts 125–175 + the first job; secrets' figure)

    // ── the till and the clock ──
    const t9 = R.tillNow("pizza", 9, null), t13 = R.tillNow("pizza", 13, null), t23 = R.tillNow("pizza", 23, null);
    t.check(`🍕 the till grows through the day: 9 am ${t9} < 1 pm ${t13} < 11 pm ${t23}`, t9 < t13 && t13 < t23);
    t.check(`…a morning till is the float only (${t9} = ${D.TILL.pizza.float})`, t9 === D.TILL.pizza.float);
    const now = Date.UTC(2026, 11, 20, 20), robbed = { at: now - 10 * 60000, day: R.dayKey(now) };
    const after = R.tillNow("pizza", 23, robbed, now);
    t.check(`💸 robbed 10 min ago: only what sold since (${after} ≪ ${t23})`, after < t23 / 3);
    t.check("…yesterday's job doesn't empty today's till", R.tillNow("pizza", 23, { at: now - 86400000, day: "2000-1-1" }, now) === t23);

    // ── risk ──
    const fresh = R.riskOf(0.2, {}), known = R.riskOf(0.2, { status: 3 }), watched = R.riskOf(0.2, { alert: 0.37 }), crowd = R.riskOf(0.2, { witnesses: 5 });
    t.check(`🎲 risk grows: fresh ${fresh} < her name ${known.toFixed(2)} · the place ${watched.toFixed(2)} · witnesses ${crowd.toFixed(2)}`, fresh < known && fresh < watched && fresh < crowd);
    t.check("👮 the mayor's patrol lever moves it both ways", R.riskOf(0.3, { patrol: 1.3 }) > R.riskOf(0.3, {}) && R.riskOf(0.3, { patrol: 0.7 }) < R.riskOf(0.3, {}));
    t.check("…never a sure thing either way", R.riskOf(-5, {}) === D.RISK.min && R.riskOf(5, {}) === D.RISK.max && D.RISK.min > 0 && D.RISK.max < 1);
    const a1 = R.alertAfter(null, false, now), a2 = R.alertAfter(a1, true, now);
    t.check(`🧠 the place remembers: a job → ${a1.alert}, seen → ${a2.alert.toFixed(2)}`, a2.alert > a1.alert && a1.alert > 0);
    t.check("…and calms down over real days", R.alertNow(a2, now + 3 * 86400000) < a2.alert);

    // ── the ladder ──
    t.check("🪜 clean = 0", R.statusOf({}) === 0);
    t.check("🪜 a warrant → up a rung; a record of seen jobs → up more", R.statusOf({ warrants: 1 }) === 1 && R.statusOf({ warrants: 1, seen: 3 }) === 3);
    t.check("🪜 the top is 5 (public enemy)", R.statusOf({ heat: 100, warrants: 3, seen: 9, crooked: 3 }) === 5 && D.STATUS.names[5] === "public enemy");

    // ── THE LONG RUN ──
    const ways = ["sneak", "talk", "stickup", "pocket"];
    for (const way of ways) {
      const once = R.simulate({ way, jobs: 1, gapMin: 1440, careers: 4000, seed: 11 });
      const farm = R.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 12 });
      const fast = R.simulate({ way, jobs: 60, gapMin: 2, careers: 2000, seed: 13 });
      const daily = R.simulate({ way, jobs: 60, gapMin: 1440, careers: 2000, seed: 14 });
      t.check(`🎲 ${way}: the first careful job may pay a little (EV ${once.firstJob.toFixed(1)} ≥ −1, well under an honest hour)`, once.firstJob >= -1 && once.firstJob < HONEST / 4);
      t.check(`📉 ${way}: farming (a job every 10 min, 60 jobs) LOSES — ${farm.mean.toFixed(0)} coins (${farm.perHour.toFixed(0)}/h)`, farm.mean < 0 && farm.perHour < 0);
      t.check(`📉 ${way}: faster farming (every 2 min) loses too — ${fast.mean.toFixed(0)}`, fast.mean < 0);
      t.check(`📉 ${way}: the same tills every day for 60 days lose in the long run — ${daily.mean.toFixed(0)}`, daily.mean < 0);
      t.check(`🧮 ${way}: no single job's clean take beats an honest hour (max ${farm.maxClean} < ${HONEST})`, farm.maxClean < HONEST);
      const late = farm.perJob.slice(-20).reduce((a, b) => a + b, 0) / 20;
      t.check(`📉 ${way}: the later jobs of a farm are worse than the first (${late.toFixed(1)} < ${farm.perJob[0].toFixed(1)})`, late < farm.perJob[0]);
    }
    t.check(`🔥 hot money washes at a loss (100 → ${R.washed(100)})`, R.washed(100) < 100 && R.washed(100) > 0);

    // ── the lines ──
    const marks = Object.keys(D.POCKET.take);
    t.check(`🚸 never a kid, a stroller, a dog walker, the mail carrier as a mark (${marks.join(", ")})`, !marks.some(m => /kid|scooter|stroller|dog|mail|pair/.test(m)));
    t.check("🚸 the crowd's kids are never markable", !R.markable({ kind: "walker", type: "kid", look: "kid" }) && !R.markable({ kind: "walker", type: "scooter", look: "kid" }) && !R.markable({ kind: "walker", type: "stroller", look: "woman" }) && !R.markable({ kind: "porch", type: "man", look: "man" }) && R.markable({ kind: "walker", type: "man", look: "man" }));
    const words = JSON.stringify(D.LINES) + JSON.stringify(D.COURT) + JSON.stringify(D.WAYS);
    t.check("🔫 no guns, knives, blood in any line", !/\b(gun|pistol|rifle|knife|knives|stab|shoot|shot|blood|bleed)\b/i.test(words));
    t.check("🕍 nothing holy in a line (no shul, tzedakah, pushke, sefer, tefillin)", !/\b(shul|tzedakah|pushke|sefer|tefillin|mezuzah|siddur)\b/i.test(words));
    t.check("🍼 no child in a line", !/\b(kid|child|baby|toddler)\b/i.test(words));
    t.check("every way has a charge with its court lines", Object.values(D.WAYS).every(w => D.COURT.some(c => c.key === w.charge)) && D.COURT.some(c => c.key === D.POCKET.charge));
    t.check("…every court row: cop, her, the defence, the prosecutor, the judge", D.COURT.every(c => c.cop.length && c.lulu.length && c.arg && c.prosecutor.length && c.judge.length && c.weight >= 2));
  },
};
