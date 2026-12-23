// 🚪 WHAT WALKING THROUGH A DOOR COSTS, FRAME BY FRAME (ci/polish-home, 2026-12-23): every room on the interiors engine, entered the
// way a player does (its models fetched on the way up to the door), twice.
//
//   node scripts/perfdoor.js [room …]                 # MEDIUM → smoke-shots/perfdoor-medium.json   (PD_TIER=low · PD_OUT=… · PD_CPU=4 · PD_PART=1/2: every second room · PD_WHERE=highway: not on foot in Midwood)
//   node scripts/perfdoor.js --compare before.json after.json
//
// longest = the longest single frame on the game's thread from the ✋ to 40 frames after it, (in brackets) how much of it was the wait
// for new shaders; shown = from the ✋ until the room's first picture is really on screen (three frames after it was drawn: the
// graphics side is behind the game's thread); then the steps of the build (ms) and the frames. PD_QUERY="&roomslices=0" = all in one frame.
// NO graphics chip here: compare runs of this script on one machine only.
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), args = process.argv.slice(2), n0 = x => x == null ? "–" : Math.round(x);
if (args[0] === "--compare") {   // (a,b = the parts of one run)
  const [A, B] = args.slice(1, 3).map(f => Object.assign({}, ...f.split(",").map(x => JSON.parse(fs.readFileSync(x, "utf8")).rooms))), both = Object.keys(B).filter(k => A[k] && A[k][0] && B[k][0]);
  console.log("| room | 1st visit: longest frame, ms | room on screen after, ms | 2nd visit: longest | on screen after | out, 1st: longest | out, 2nd |\n|---|--:|--:|--:|--:|--:|--:|");
  for (const k of both) console.log(`| ${k} | ${[0, 1].map(i => `${n0(A[k][i].ms)} → ${n0(B[k][i].ms)} | ${n0(A[k][i].shown)} → ${n0(B[k][i].shown)}`).join(" | ")} | ${[0, 1].map(i => `${n0(A[k][i].out)} → ${n0(B[k][i].out)}`).join(" | ")} |`);
  const med = (R, i, f) => { const a = both.map(k => R[k][i][f]).sort((x, y) => x - y); return a[a.length >> 1]; }, max = (R, i, f) => Math.max(...both.map(k => R[k][i][f]));
  for (const [n, f] of [["middle", med], ["worst", max]]) console.log(`| **${n}** | ${[0, 1].map(i => `${n0(f(A, i, "ms"))} → ${n0(f(B, i, "ms"))} | ${n0(f(A, i, "shown"))} → ${n0(f(B, i, "shown"))}`).join(" | ")} | ${[0, 1].map(i => `${n0(f(A, i, "out"))} → ${n0(f(B, i, "out"))}`).join(" | ")} |`);
  process.exit(0);
}
const TIER = process.env.PD_TIER || "medium", OUT = process.env.PD_OUT || path.join(ROOT, "smoke-shots", `perfdoor-${TIER}.json`), CPU = +(process.env.PD_CPU || 1);
const HOOK = () => {
  const P = WebGL2RenderingContext.prototype, C = window.__pd = { wait: 0, on: null, draws: 0 };
  for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog"]) { const o = P[f]; P[f] = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { C.wait += performance.now() - t; } }; }
  const raf = window.requestAnimationFrame.bind(window);
  // (the ✋ is pressed inside a game frame, before it: C.go — the snapshot for the dissolve is part of that frame)
  window.requestAnimationFrame = cb => raf(ts => { const f = window.__lulu3d ? __lulu3d.frames : 0, t0 = performance.now(); C.wait = 0;
    try { if (C.go && /frame|loop|tick/i.test(cb.name || "frame")) { const g = C.go; C.go = null; C.on = []; C.carry = 0; C.t0 = t0; g(); } cb(ts); } finally { const own = C.on && !C.on.length && window.__lulu3d && __lulu3d.frames === f ? (C.carry = (C.carry || 0) + performance.now() - t0) : 0;
      if (C.on && !own && window.__lulu3d && __lulu3d.frames !== f) { const t1 = performance.now() + (C.carry || 0), R = window.__interiors && window.__interiors.room;
      C.carry = 0; C.on.push([t1 - t0, C.wait, t0 - C.t0, R && R.ready && __lulu3d.state === "interior" ? 1 : 0, R && R.log ? Object.keys(R.log).pop() : ""]); } } });
};
(async () => {
  const pw = require("playwright"), launch = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = async a => { const b = await launch(a), n = b.newContext.bind(b); b.newContext = async c => { const x = await n(c); await x.addInitScript(HOOK); return x; }; return b; };
  const s = await require("./smooth/textures.js").open({ enable: "all", quality: TIER, viewport: { width: 480, height: 222 }, scale: 1, query: "&airport=1&mpurl=ws%3A%2F%2F127.0.0.1%3A9" + (process.env.PD_QUERY || ""), save2: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true } });
  if (CPU > 1) await (await s.page.context().newCDPSession(s.page)).send("Emulation.setCPUThrottlingRate", { rate: CPU });
  await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(20);
  if (process.env.PD_LOG) s.page.on("console", m => { if (/DBG/.test(m.text())) console.log(m.text().slice(0, 1500)); });
  const FOOT = process.env.PD_WHERE !== "highway", back = FOOT ? "footRun" : "playing";
  if (FOOT) {      // (as a player does it: on foot in Midwood, in at a door and out again onto the avenue)
    await s.g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true), ctx.atmos.debug.time(ctx.daytime.clockFor(14)), ctx.town.load("midwood"), true)`); await s.until(`__lulu3d.ctx.town.loaded("midwood")`, "models", 240000);
    await s.g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in", 90000);
    await s.g(`(ctx.law.hold(99999), ctx.foot.start("droveOff", { noIntro: true }), true)`); await s.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); await s.frames(140);
  }
  // (the shaders rooms share are asked for while she's out: interiors/roomkit.js. A player has been about for ten seconds before a second door)
  if (!process.env.PD_COLD) { await s.L(`import("./js/features/interiors/roomkit.js").then(m => { window.__rk = m.KIT; m.KIT.now = true; }).catch(() => { window.__rk = { done: true }; })`); await s.until(`window.__rk.done || !window.__rk.on`, "the shared shaders", 120000).catch(() => { }); }
  const R = { tier: TIER, cpu: CPU, when: new Date().toISOString(), rooms: {} }, save = () => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(R)); };
  const [part, parts] = (process.env.PD_PART || "1/1").split("/").map(Number);
  const ids = args.length ? args : (await s.g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && ctx.interiors[k].enter)`)).filter(k => !/^(salon|subwayHall|subwayPlatform|subwayTrack|subwayCar|petShow)$/.test(k)).filter((_, i) => i % parts === part - 1);
  for (const id of ids) try {
    R.rooms[id] = [];
    for (let v = 0; v < 2; v++) {
      await s.g(`(ctx.interiors["${id}"].warm && ctx.interiors["${id}"].warm(), true)`); await s.until(`!__lulu3d.ctx.interiors["${id}"].ready || __lulu3d.ctx.interiors["${id}"].ready()`, "warm", 60000).catch(() => { }); await s.frames(20); await s.until(`!window.__rk || window.__rk.done || !window.__rk.on`, "its own shaders (kitMore)", 30000).catch(() => { });
      await s.g(FOOT ? `(__pd.go = () => ctx.foot.handoff("${id}", null), true)` : `(__pd.go = () => ctx.interiors["${id}"].enter({ exit: () => L3.setState("playing") }), true)`);
      await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside " + id, 40000); await s.frames(40);
      const F = await s.L(`(() => { const o = __pd.on; __pd.on = null; return o; })()`);
      const top = F.reduce((a, b) => b[0] > a[0] ? b : a), at = F.findIndex(f => f[3]), first = F[Math.min(F.length - 1, at + 3)];   // (three frames on: the graphics side has caught up with that picture)
      const steps = await s.L(`(() => { const o = window.__interiors.room.log || {}; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(1)])); })()`);
      R.rooms[id].push({ ms: top[0], wait: top[1], shown: first[2], sum: F.reduce((a, f) => a + f[0], 0), long: F.filter(f => f[0] > 50).length, steps, frames: F.map(f => +f[0].toFixed(0)),
        gaps: F.map((f, i) => [Math.round((F[i + 1] || f)[2] - f[2]), f[4]]).filter(g => g[0] > 60) });      // (the picture stood still this long, and what was being made: the graphics side was busy)
      // …and out again: the same count from the press to 30 frames after
      await s.g(`(window.__interiors.force.escape = false, __pd.go = () => window.__interiors.room && window.__interiors.room.leave(), true)`); await s.until(`__lulu3d.state !== "interior"`, "out of " + id, 40000); await s.frames(30);
      const O = await s.L(`(() => { const o = __pd.on; __pd.on = null; return o; })()`), last = R.rooms[id][v], ot = O.reduce((a, b) => b[0] > a[0] ? b : a);
      last.out = ot[0]; last.outWait = ot[1]; last.outFrames = O.slice(0, 12).map(f => +f[0].toFixed(0)); last.mem = await s.L(`(() => { const m = __lulu3d.renderer.info.memory; return [m.geometries, m.textures]; })()`);
    }
    save(); const [a, b] = R.rooms[id]; console.log(`${id.padEnd(20)} ${n0(a.ms)} (${n0(a.wait)}) shown ${n0(a.shown)} → ${n0(b.ms)} (${n0(b.wait)}) shown ${n0(b.shown)} · out ${n0(a.out)} (${n0(a.outWait)}) → ${n0(b.out)} (${n0(b.outWait)}) ${b.outFrames.slice(0, 6).join(" ")} · kept ${b.mem.join("/")}\n     1st ${JSON.stringify(a.steps)} · ${a.frames.slice(0, 40).join(" ")} · still ${a.gaps.map(g => g.join(" ")).join(", ")}\n     2nd ${JSON.stringify(b.steps)} · ${b.frames.slice(0, 20).join(" ")}`);
  } catch (e) { delete R.rooms[id]; console.log(id, "didn't open", String(e.message || e).slice(0, 200)); await s.g(`(window.__interiors.room && window.__interiors.room.leave(), L3.setState("title"), L3.startRun({ mode: "cruise", quick: true }), true)`).catch(() => { }); await s.frames(30); }
  if (s.errors.length) console.log("ERRORS", [...new Set(s.errors)].slice(0, 8));
  save(); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
