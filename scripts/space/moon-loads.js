#!/usr/bin/env node
// 📦 Does the moon load, whole, in the real game? (imports.mjs only reads the names; two files that wait for each other show up here.) After every merge:   node scripts/space/moon-loads.js
const L = require("../looktest/lib.js");
(async () => {
  const t0 = Date.now(), s = await L.open({ query: "&space=1&moon=1", quality: "low", viewport: { width: 640, height: 360 }, scale: 1, enable: "space,roadster,atmos,town,world,feel,foot" });
  try {
    const r = await s.L(`__lulu3d.ctx.space.moon.load().then(m => ({ ok: Object.keys(m), live: __lulu3d.ctx.space.moon.live() }), e => ({ err: String(e && e.stack || e).slice(0, 900) }))`);
    console.log(r.err ? "✗ " + r.err : `✓ the moon loads: ${r.ok.join(", ")} (live: ${r.live})`, `${Math.round((Date.now() - t0) / 1000)} s`); const bad = r.err || !r.live || ["Far", "Ground", "There", "Shared", "back"].some(k => !r.ok.includes(k)); if (s.errors.length) console.log("page errors:", s.errors.slice(0, 4).join("\n").slice(0, 900)); process.exitCode = bad || s.errors.length ? 1 : 0;
  } finally { await s.close(); }
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1); });
