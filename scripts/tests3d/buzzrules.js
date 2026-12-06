// 🍺 BUZZ'S PURE RULES (features/buzz/rules.js — ci/buzz, roadmap 60), run in Node: no browser, fast.
//   • tolerance: a 3rd of the same in TOL.window gives TOL.mul of the time; drinks in a row; too many; the ceiling
//   • the habit meter: up with use on consecutive days (less after a day off), down with days off, never < 0, ≤ max;
//     stages 0–3; help once a real day (the meeting once a week); clean days count only days she played
//   • the habit's price only ever goes UP from the base (a sink), the dose only DOWN (never more than a fresh one)
//   • DUI escalation: fine → suspend → meetings inside the window, back to a fine after it
module.exports = {
  name: "buzzrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "buzz");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const MIN = 60000, T0 = Date.UTC(2026, 11, 6, 18, 0, 0);

    // ── tolerance + drinks ──
    t.check("tolerance: none before → 1", R.tolerance([], T0) === 1);
    t.check(`tolerance: ${D.TOL.n} in the last ${D.TOL.window} min → ×${D.TOL.mul}`, R.tolerance([T0 - 10 * MIN, T0 - 5 * MIN], T0) === D.TOL.mul);
    t.check("…older doses don't count", R.tolerance([T0 - (D.TOL.window + 1) * MIN, T0 - 5 * MIN], T0) === 1);
    t.check("drinks in a row: the 3rd is too many", R.drinkNo([T0 - 20 * MIN, T0 - 10 * MIN], T0) === 3 && R.tooMany(3) && !R.tooMany(2));
    t.check(`…a drink ${D.DRINK.window}+ min ago isn't in the row`, R.drinkNo([T0 - (D.DRINK.window + 5) * MIN], T0) === 1);
    t.check(`the ceiling: drink #${D.CEIL.drink}`, R.overDrink(D.CEIL.drink) && !R.overDrink(D.CEIL.drink - 1));

    // ── the habit ──
    const day0 = R.dayNum(T0);
    let r = R.fresh(day0);
    for (let d = 0; d < 7; d++) R.dose(r, day0 + d);
    const H7 = r.H;
    t.check("7 days in a row: up by HABIT.up a day (first day upGap)", Math.abs(H7 - Math.min(D.HABIT.max, D.HABIT.upGap + 6 * D.HABIT.up)) < 1e-9, String(H7));
    t.check("…that's 'hooked' (stage 3)", R.stage(r.H) === 3);
    R.dose(r, day0 + 6);
    t.check("a second dose the same day doesn't move it", r.H === H7 && r.days[day0 + 6] === 2);
    R.settle(r, day0 + 10);
    t.check(`3 days off wind it down ${D.HABIT.down} a day`, Math.abs(r.H - (H7 - 3 * D.HABIT.down)) < 1e-9, String(r.H));
    R.settle(r, day0 + 60);
    t.check("…never below 0", r.H === 0 && R.stage(r.H) === 0);
    t.check("keeps only 30 days of the record", Object.keys(r.days).every(k => +k >= day0 + 6 - 30));
    // every other day: slower
    let r2 = R.fresh(day0);
    for (let d = 0; d < 14; d += 2) R.dose(r2, day0 + d);
    R.settle(r2, day0 + 14);
    t.check("every other day climbs slower than every day", r2.H < H7, `${r2.H} vs ${H7}`);
    // stages + what they do
    t.check("stages: 0 / 1 / 2 / 3 at 0, 1, 3, 6", [0, 1, 3, 6].map(R.stage).join() === "0,1,2,3");
    t.check("the dose only ever shrinks with the habit; the price only grows", [0, 1, 2, 3].every(s => R.giveMul(s) <= 1 && R.priceAt(100, s) >= 100) && R.giveMul(3) < R.giveMul(2) && R.priceAt(100, 3) > R.priceAt(100, 2));
    // help
    let r3 = R.fresh(day0); for (let d = 0; d < 5; d++) R.dose(r3, day0 + d);
    const h0 = r3.H;
    const a = R.help(r3, "ima", day0 + 5), b = R.help(r3, "ima", day0 + 5);
    t.check("Ima's help: once a real day", a === D.HABIT.help.ima && b === 0, `${a} ${b}`);
    const m1 = R.help(r3, "meeting", day0 + 5), m2 = R.help(r3, "meeting", day0 + 6);
    t.check("the meeting: once a week", m1 > 0 && (m2 === 0 || Math.floor((day0 + 6) / 7) !== Math.floor((day0 + 5) / 7)), `${m1} ${m2}`);
    t.check("help never takes it below 0", R.help(R.fresh(day0), "clinic", day0) === 0);
    t.check("unknown help does nothing", R.help(r3, "nonsense", day0 + 5) === 0 && r3.H <= h0);
    // clean days
    const played = {}; for (let d = 0; d < 12; d++) if (d !== 8) played[day0 + d] = 1;
    t.check("clean days count the days she PLAYED since the last dose", R.cleanDays(r3, played) === 6, String(R.cleanDays(r3, played)));
    // DUI
    t.check("DUI: first → a fine", R.duiNext([], day0) === "fine");
    t.check("…a second inside the window → the licence", R.duiNext([day0 - 3], day0) === "suspend");
    t.check("…a third → the meetings", R.duiNext([day0 - 3, day0 - 1], day0) === "meetings");
    t.check("…outside the window → a fine again", R.duiNext([day0 - D.LICENCE.window - 1], day0) === "fine");
    // nothing pays
    t.check("every substance has a price > 0 (a sink)", Object.values(D.SUBS).every(s => s.price > 0));
    t.check("the blackout's receipt is a sink with a cap", D.CEIL.receipt.min > 0 && D.CEIL.receipt.max <= D.CEIL.receipt.cap);
  },
};
