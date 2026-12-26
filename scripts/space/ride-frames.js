#!/usr/bin/env node
// ⏱️ The ride in real time, nothing stepped: how long the frames are, part by part, against standing on the pad.   node scripts/space/ride-frames.js [quality] [WxH] [trips]
//   (software WebGL is slow: read the ratios, not the milliseconds. "over" = frames longer than 1.5 × the pad's longest)
const L = require("../looktest/lib.js"), [, , quality = "medium", size = "195x422", trips = "2"] = process.argv, [w, h] = size.split("x").map(Number), RD = "ctx.space.debug.Orbit.debug.RD";
(async () => {
  const s = await L.open({ query: "&space=1", quality, viewport: { width: w, height: h }, scale: 1, touch: true, enable: "space,roadster,atmos,town,world,feel,foot,interiors,bloom" });
  await s.g(`(L3.startRun({ mode: "cruise", quick: true, s: 10100 }), ctx.G.invT = 1e9, ctx.law && ctx.law.hold && ctx.law.hold(36000), ctx.space.debug.clock.force.rest = false, true)`); await s.frames(6); await s.g(`(() => { const S0 = 10245, p = ctx.world.highway.point(S0, -5.2, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = S0; ctx.car.d = -5.2; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(S0); return true; })()`); await s.until(`__lulu3d.ctx.space.site.built()`, "the site", 180000);
  await s.g(`(() => { const f = ctx.space.frame(), p = f.w(56, 0, -52); ctx.foot.start("parked", { at: { x: p.x, z: p.z }, noIntro: true }); return true; })()`); await s.g(`ctx.space.ride.warm()`); await s.frames(30);
  await s.g(`(() => { const B = window.__fr = { m: {}, tag: "pad" }; let was = performance.now(); (function f() { const n = performance.now(), r = ${RD}.on, k = r ? r.phase + (r.phase === "climb" ? (r.T < 25 ? "1" : r.T < 32 ? "-cloud" : "2") : "") : B.tag; (B.m[k] = B.m[k] || []).push(n - was); was = n; requestAnimationFrame(f); })(); return true; })()`);
  const read = () => s.g(`(() => { const o = {}; for (const k in window.__fr.m) { const a = window.__fr.m[k].slice(2).sort((x, y) => x - y); if (a.length) o[k] = [a.length, Math.round(a[a.length >> 1]), Math.round(a[a.length - 1])]; } window.__fr.m = {}; return o; })()`);
  for (let i = 1; i <= +trips; i++) {
    await new Promise(q => setTimeout(q, 12000)); const pad = (await read()).pad; await s.g(`(ctx.space.ride.go({ way: "test", role: "crew", quick: true }), true)`); let went = false;
    for (let k = 0; k < 4000; k++) { await new Promise(q => setTimeout(q, 150)); const p = await s.g(`(() => { const r = ${RD}.on; if (!r) return null; if (r.phase === "window" && r.t > 15) r.leave = true; return { p: r.phase, word: !!r.word && r.phase !== "window" }; })()`); if (p && p.word) await s.page.keyboard.press("KeyE", { delay: 350 }); if (p) went = true; else if (went) break; }
    const m = await read(); console.log(`${quality} ${size} trip ${i}: pad median ${pad[1]} ms, longest ${pad[2]} ms`); for (const k in m) if (k !== "pad") console.log(`   ${k.padEnd(12)} ${String(m[k][0]).padStart(4)} frames  median ${m[k][1]}  longest ${m[k][2]}  = ${(m[k][2] / pad[2]).toFixed(2)} × the pad's longest`);
    console.log("   makers", JSON.stringify(await s.g(`${RD}.last && ${RD}.last.log`)), "programs at the swap", JSON.stringify(await s.g(`${RD}.last && ${RD}.last.swapProg`))); await s.g(`(() => { ctx.space.debug.Orbit.debug.clear(); const p = ctx.space.frame().w(56, 0, -52); ctx.foot.pos.x = p.x; ctx.foot.pos.z = p.z; return true; })()`); await s.frames(20);
  }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 6).join("\n")); await s.close();
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1); });
