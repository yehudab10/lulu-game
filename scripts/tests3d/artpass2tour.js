// 🎨 ARTPASS2 TOUR (ci/artpass2, 2026-12-05) — not a check: replays an existing test file's flow (the casino, the hotel,
// law, court, a job…) at PHONE size on MEDIUM with the touch layout, and saves every t.shot() it takes as
// 3d/docs/qa/artpass2-<tag>-<flow>-<nn>-<label>-<up|side>-2026-12-05.png. The flow's own checks are only logged.
//   AP2_FLOW=casino AP2_VIEW=up|side AP2_TAG=before|after SMOKE3D_ONLY=artpass2tour node scripts/smoke3d.js
// Skipped unless AP2_TAG is set (pictures only). The flow's setViewportSize calls are ignored (the phone size stays).
const fs = require("fs");
const path = require("path");
const FLOW = process.env.AP2_FLOW || "casino";
const VIEW = process.env.AP2_VIEW || "up";
const TAG = process.env.AP2_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 };
let base = {};
try { if (TAG) base = require("./" + FLOW + ".js"); } catch (e) { base = {}; }
const save3d = JSON.parse(JSON.stringify(base.save3d || {}));
save3d.settings = Object.assign({}, save3d.settings || {}, { quality: "medium" });

module.exports = {
  ...base,
  name: "artpass2tour",
  viewport: SIZE,
  deviceScaleFactor: 2,
  hasTouch: true,
  save3d,
  async run(t) {
    if (!TAG || !base.run) { t.check("artpass2tour: pictures only (set AP2_TAG + AP2_FLOW)", true); return; }
    let n = 0;
    const realCheck = t.check;
    t.check = (label, ok, detail = "") => { console.log(`   ${ok ? "·" : "×"} [${FLOW}] ${label}${ok ? "" : "  " + String(detail).slice(0, 200)}`); return ok; };
    const P = t.page, setVP = P.setViewportSize.bind(P);
    P.setViewportSize = async () => {};
    t.shot = async (label) => {
      n++;
      const f = `artpass2-${TAG}-${FLOW}-${String(n).padStart(2, "0")}-${String(label).replace(/[^a-z0-9-]+/gi, "-")}-${VIEW}-2026-12-05.png`;
      await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
      await P.screenshot({ path: path.join(DIR, f) });
      console.log("   📸", f);
    };
    try { await base.run(t); } catch (e) { console.log("   flow threw:", String(e && e.message || e).slice(0, 200)); }
    P.setViewportSize = setVP;
    t.check = realCheck;
    t.check(`artpass2tour ${FLOW}: ${n} pictures`, true);
  },
};
