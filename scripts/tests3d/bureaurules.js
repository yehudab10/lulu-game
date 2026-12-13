// 🕴️ THE BUREAU OF BEEPS' RULES, pure (features/phonestore/bureaurules.js — roadmap 59 stage 3, ci/phonestore), run in Node: no
// browser work, fast. The plan's edge cases that are rules (3d/docs/next/ci-phonestore.md › 16): B1 a clean record · B2 an
// old "Most wanted" save · B5 lying low · B6 the knock's moment · B9 too little money · B13 after · B14 Shabbos · B15 abroad
// (ci/purpose: days abroad count clean) · B17 a party · B19 mid-chase · B22 a broken save · the disguise (ci/purpose (c)) ·
// B24 the loop proof: thousands of random days, the fine only ever takes, never more than she has.
module.exports = {
  name: "bureaurules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "phonestore");
    const B = await import(url.pathToFileURL(path.join(base, "bureaurules.js")).href);
    const DT = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const D = B.DAY, ok = (n, c, d = "") => t.check(n, !!c, d);
    ok("the switch is ON in the source (since 2026-12-08)", DT.BUREAU.on === true);
    ok("the agency is made up (never a real one): no 'Federal', no real letters", !/federal|fbi|cia|nsa/i.test(JSON.stringify(Object.assign({}, DT.BL, { file: "" }))));
    let b = B.blank(30);                                   // an old "Most wanted" save
    ok("B2 old save: no case at 30", B.roll(b, { score: 30, day: "d1", now: 0 }) === "" && b.step === 0);
    ok("B2 …nor at 35", B.roll(b, { score: 35, day: "d1", now: 1 }) === "" && b.step === 0);
    ok("opens at 36 (6 new)", B.roll(b, { score: 36, day: "d1", now: 2 }) === "open" && b.step === 1);
    ok("no van the same day", B.roll(b, { score: 36, day: "d1", now: D / 2 }) === "" && b.step === 1);
    ok("van a real day later", B.roll(b, { score: 36, day: "d2", now: D + 3 }) === "van" && b.step === 2);
    ok("holy: nothing moves", B.roll(b, { score: 36, day: "d3", now: 2 * D, holy: true }) === "" && b.day === "d2");
    B.roll(b, { score: 36, day: "d3", now: 2 * D }); B.roll(b, { score: 36, day: "d4", now: 3 * D });
    ok("B5 3 clean days → back a step", B.roll(b, { score: 36, day: "d5", now: 4 * D }) === "back" && b.step === 1);
    let c = B.blank(0); B.roll(c, { score: 25, day: "a", now: 0 }); ok("first offence 25 from 0 → open", c.step === 1);
    let d = B.blank(0); B.roll(d, { score: 19, day: "a", now: 0 }); ok("B1 19 → never", d.step === 0);
    let e = B.blank(0); B.roll(e, { score: 25, day: "a", now: 0 }); B.roll(e, { score: 25, day: "b", now: D, abroad: true });
    ok("abroad: no van", e.step === 1); B.roll(e, { score: 25, day: "c", now: 2 * D, abroad: true }); B.roll(e, { score: 25, day: "d", now: 3 * D, abroad: true });
    ok("abroad days count clean → back to 0", e.step === 0 && e.base === 25);
    ok("fine 20% of 3000 −25% = 450", B.fineFor(3000) === 450);
    ok("fine floor 150 −25% = 113 (round)", B.fineFor(500) === 113);
    ok("fine ceiling 1500 −25% = 1125", B.fineFor(100000) === 1125);
    ok("B9 never more than she has", B.fineFor(40) === 40 && B.fineFor(0) === 0);
    let k = B.blank(0); k.step = 2;
    ok("knock: home, morning, solo", B.knockNow(k, { now: 0, hour: 6, home: true, solo: true }));
    ok("no knock at 10", !B.knockNow(k, { now: 0, hour: 10, home: true, solo: true }));
    ok("no knock in a party / mid-chase / away", !B.knockNow(k, { now: 0, hour: 6, home: true, solo: false }) && !B.knockNow(k, { now: 0, hour: 6, home: true, solo: true, hunted: true }) && !B.knockNow(k, { now: 0, hour: 6, home: false, solo: true }));
    ok("no day clock → any time", B.knockNow(k, { now: 0, hour: null, home: true, solo: true }));
    B.spotted(k, "L1", "C1");
    ok("disguise: only one changed → no", !B.fooled(k, "L2", "C1", true, 5));
    ok("disguise: both changed out of sight → waits a day", B.fooled(k, "L2", "C2", true, 5) && k.wait === 5 + D && !B.knockNow(k, { now: 6, hour: 6, home: true, solo: true }));
    ok("disguise: once a step", !B.fooled(k, "L3", "C3", true, 10));
    B.close(k, 40, 9); ok("B13 closed: base = 40, knocks 1", k.step === 0 && k.base === 40 && k.knocks === 1);
    ok("B22 broken save → step 0", B.sane({ step: 7, base: "x" }, 12).step === 0 && B.sane(null, 12).base === 12 && B.sane({ step: 2, knocks: -3 }).knocks === 0);
    {
      ok("fine: a lawyer's cut (0.25+0.25*0.86)", B.fineFor(5000, B.lawyerCut(0.86)) === Math.round(1000 * (1 - 0.465)));
      ok("fine: no cut", B.fineFor(5000, false) === 1000);
      ok("fine: never more than she has (40)", B.fineFor(40, true) === 40 && B.fineFor(0, true) === 0);
      let bb = B.blank(30); bb.step = 2;
      B.disguise(bb); ok("disguise before spotted = nothing", bb.disg === false);
      B.spotted(bb, "L1", "C1"); B.disguise(bb); ok("disguise after spotted", bb.disg === true);
      ok("fooled needs disg", B.fooled(bb, "L2", "C2", bb.disg, 100) === true && bb.disg === false && bb.wait === 100 + B.DAY);
      const s = B.sane({ step: 2, spot: { look: "a", car: "b" }, disg: true, mail: 1 }, 5); ok("sane keeps disg + mail", s.disg && s.mail === 1);
      ok("sane: disg without a spot dropped", B.sane({ step: 2, disg: true }, 5).disg === false);
    }
    ok("B14 holy: a new day isn't counted (no clean day, no step)", (() => { const h = B.blank(0); h.step = 1; h.day = "a"; B.roll(h, { score: 0, day: "b", now: D, holy: true }); return h.day === "a" && h.clean === 0 && h.step === 1; })());
    ok("B14 / B15 no knock on a holy day or abroad", (() => { const h = B.blank(0); h.step = 2; return !B.knockNow(h, { now: 0, hour: 6, home: true, solo: true, holy: true }) && !B.knockNow(h, { now: 0, hour: 6, home: true, solo: true, abroad: true }); })());
    ok("a day with new points is never clean", (() => { const h = B.blank(0); B.roll(h, { score: 25, day: "a", now: 0 }); B.roll(h, { score: 26, day: "a", now: 1 }); B.roll(h, { score: 26, day: "b", now: D }); B.roll(h, { score: 26, day: "c", now: 2 * D }); B.roll(h, { score: 26, day: "d", now: 3 * D }); return h.clean === 2 && h.step >= 1; })());
    // B24 the loop proof: random days of random records — the fine is never more than she has, never below 0, and a
    // step only ever moves by one
    let bad = "";
    for (let run = 0; run < 400 && !bad; run++) {
      const c = B.blank(Math.floor(Math.random() * 40)); let sc = c.base, now = 0;
      for (let day = 0; day < 40 && !bad; day++) {
        for (let k = 0; k < 4; k++) {
          if (Math.random() < 0.3) sc += Math.floor(Math.random() * 5);
          now += D / 4;
          const was = c.step;
          B.roll(c, { score: sc, day: "d" + day, now, holy: Math.random() < 0.1, abroad: Math.random() < 0.1 });
          if (Math.abs(c.step - was) > 1 || c.step < 0 || c.step > 2) bad = `step ${was} → ${c.step}`;
          if (c.step === 2 && Math.random() < 0.1) { const have = Math.floor(Math.random() * 9000); const f = B.fineFor(have, Math.random() < 0.5 ? true : Math.random()); if (f < 0 || f > have || f > 1500) bad = `fine ${f} of ${have}`; B.close(c, sc, now); }
        }
      }
    }
    ok("B24 400 random players × 40 days: a step moves by one, the fine is 0 … what she has (≤ 1,500)", !bad, bad);
  },
};
