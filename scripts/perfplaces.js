// 🗺️ EVERY PLACE IN THE GAME, WHAT IT COSTS (ci/polish-engine, 2026-12-23): every stretch of the highway with something on it,
// every town street by street, every room, on LOW / MEDIUM / HIGH, in one table.
//
//   node scripts/perfplaces.js                         # everything on LOW → smoke-shots/perfplaces-low.json (about an hour)
//   PP_TIER=medium node scripts/perfplaces.js highway  # only: highway | towns | rooms, or a name: bar  midwood  hw:farm
//   node scripts/perfplaces.js --table a.json [b.json c.json]      # the markdown table (several tiers side by side)
//   node scripts/perfplaces.js --compare before.json after.json    # what changed, place by place
//   PP_PART=2/4  only every fourth place, from the second: run the parts side by side (--table joins files of one level)
//   PP_SIZE=844x390 · PP_QUERY="&onedraw=1" · PP_OUT=file.json · PP_SHOTS=dir (a picture of each place)
//
// The columns:
//   draws, triangles   every real WebGL draw of one frame, shadow pass included (counted at the graphics call). EXACT.
//                      The heaviest of several looks: all of a town's streets both ways, a room in four directions.
//   textures, shapes   MB on the graphics card while she's there. EXACT (what was sent; a driver may pad it).
//   worst frame        the longest single frame on the game's thread while the place arrives / opens, in ms, and how much of it was
//                      the wait for new shaders. NO graphics chip here: only compare it with another run of this script on the same
//                      machine. `again` = the second time she comes, in the same session.
//   left               MB still on the card once she's gone, second visit against the first: 0 = nothing piles up.
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), args = process.argv.slice(2);

const n0 = x => x == null ? "–" : Math.round(x), k1 = x => x == null ? "–" : (x / 1000).toFixed(0) + "k", m1 = x => x == null ? "–" : x.toFixed(0), s1 = x => x == null ? "–" : (Math.abs(x) < 0.05 ? "0" : (x > 0 ? "+" : "") + x.toFixed(1));
const cells = r => !r ? ["–", "–", "–", "–", "–"] : r.error ? ["didn't open", "", "", "", ""] : [n0(r.draws), k1(r.tris), `${m1(r.tex)} + ${m1(r.buf)}`,
  `${n0(r.worst)}${r.wait > 20 ? ` (${n0(r.wait)})` : ""}${r.again != null ? ` → ${n0(r.again)}` : ""}`, s1(r.left)];
if (args[0] === "--table") {
  const R = []; for (const f of args.slice(1)) { const r = JSON.parse(fs.readFileSync(f, "utf8")), o = R.find(x => x.tier === r.tier); if (o) Object.assign(o.places, r.places); else R.push(r); }   // (the parts of one level together)
  const keys = [...new Set(R.flatMap(r => Object.keys(r.places)))];
  for (const [kind, title] of [["highway", "The highway"], ["towns", "Towns"], ["rooms", "Rooms"]]) {
    const K = keys.filter(k => R.some(r => r.places[k] && r.places[k].kind === kind)); if (!K.length) continue;
    console.log(`\n### ${title}\n| place | ${R.map(r => { const t = r.tier.toUpperCase(); return `${t} draws | triangles | textures + shapes, MB | worst frame, ms (shaders) → again | left, MB`; }).join(" | ")} |\n|---|${R.map(() => "--:|--:|--:|--:|--:").join("|")}|`);
    const top = k => Math.max(...R.map(r => (r.places[k] || {}).draws || 0));
    for (const k of K.sort((a, b) => top(b) - top(a))) console.log(`| ${k}${(R[0].places[k] || {}).at ? ` (${R[0].places[k].at})` : ""} | ${R.map(r => cells(r.places[k]).join(" | ")).join(" | ")} |`);
  }
  process.exit(0);
}
if (args[0] === "--compare") {
  const [A, B] = args.slice(1, 3).map(f => JSON.parse(fs.readFileSync(f, "utf8")).places);
  console.log("| place | draws | triangles | textures MB | shapes MB | worst ms | again ms |\n|---|---|---|---|---|---|---|");
  for (const k of Object.keys(B)) { const a = A[k], b = B[k]; if (!a || a.error || b.error) continue; const d = (x, y, f = n0) => f(x) === f(y) ? f(x) : `${f(x)} → ${f(y)}`;
    console.log(`| ${k} | ${d(a.draws, b.draws)} | ${d(a.tris, b.tris, k1)} | ${d(a.tex, b.tex, m1)} | ${d(a.buf, b.buf, m1)} | ${d(a.worst, b.worst)} | ${d(a.again, b.again)} |`); }
  process.exit(0);
}

const TIER = process.env.PP_TIER || "low", [W, H] = (process.env.PP_SIZE || "480x222").split("x").map(Number);
const OUT = process.env.PP_OUT || path.join(ROOT, "smoke-shots", `perfplaces-${TIER}${process.env.PP_PART ? "-" + process.env.PP_PART[0] : ""}.json`), SHOTS = process.env.PP_SHOTS || "";
const [part, parts] = (process.env.PP_PART || "1/1").split("/").map(Number); let seen = 0;
const want = (kind, id) => (!args.length || args.includes(kind) || args.includes(id)) && seen++ % parts === part - 1;

// counts every draw + triangle, every new shader + the wait for it, and times every frame (installed before the game)
const COUNT = () => {
  const P = WebGL2RenderingContext.prototype, C = window.__pp = { d: 0, t: 0, wait: 0, prog: 0, look: null, go: null };
  const tri = (m, n) => m === 4 ? n / 3 : m === 5 || m === 6 ? Math.max(0, n - 2) : 0, wrap = (f, fn) => { const o = P[f]; P[f] = function (...a) { fn(a); return o.apply(this, a); }; };
  wrap("drawArrays", a => { C.d++; C.t += tri(a[0], a[2]); }); wrap("drawElements", a => { C.d++; C.t += tri(a[0], a[1]); });
  wrap("drawArraysInstanced", a => { C.d++; C.t += tri(a[0], a[2]) * a[3]; }); wrap("drawElementsInstanced", a => { C.d++; C.t += tri(a[0], a[1]) * a[4]; });
  const ge = P.getExtension; P.getExtension = function (n) { const x = ge.apply(this, arguments); if (n === "WEBGL_multi_draw" && x && !x.__pp) { x.__pp = true;
    const e = x.multiDrawElementsWEBGL, r = x.multiDrawArraysWEBGL; x.multiDrawElementsWEBGL = function (m, c, co, ...z) { C.d++; const n = z[z.length - 1]; for (let i = 0; i < n; i++) C.t += tri(m, c[co + i]); return e.call(x, m, c, co, ...z); };
    x.multiDrawArraysWEBGL = function (m, f, fo, c, co, n) { C.d++; for (let i = 0; i < n; i++) C.t += tri(m, c[co + i]); return r.apply(x, arguments); }; } return x; };
  const lp = P.linkProgram; P.linkProgram = function () { C.prog++; return lp.apply(this, arguments); };
  for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog"]) { const o = P[f]; P[f] = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { C.wait += performance.now() - t; } }; }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => { const f = window.__lulu3d ? __lulu3d.frames : 0, t0 = performance.now(); C.d = C.t = C.wait = C.prog = 0;
    try { cb(ts); } finally { if (window.__lulu3d && __lulu3d.frames !== f) { const ms = performance.now() - t0;
      if (C.look && C.d > 3) { C.look.n++; if (C.d > C.look.d) C.look.d = C.d; if (C.t > C.look.t) C.look.t = C.t; }
      if (C.go) { C.go.n++; C.go.sum += ms; C.go.prog += C.prog; if (ms > 100) C.go.long++; if (ms > C.go.ms) { C.go.ms = ms; C.go.wait = C.wait; } } } } });
};

(async () => {
  const pw = require("playwright"), launch = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = async a => { const b = await launch(a), n = b.newContext.bind(b); b.newContext = async c => { const x = await n(c); await x.addInitScript(COUNT); return x; }; return b; };
  const X = require("./smooth/textures.js");
  const s = await X.open({ enable: "all", quality: TIER, viewport: { width: W, height: H }, scale: 1, query: "&airport=1&mpurl=ws%3A%2F%2F127.0.0.1%3A9" + (process.env.PP_QUERY || ""), save2: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true } });
  const cdp = await s.page.context().newCDPSession(s.page); await cdp.send("HeapProfiler.enable");
  const R = { tier: TIER, when: new Date().toISOString(), size: [W, H], places: {} };
  const save = () => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); };
  const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); await s.frames(2); return s.L(`(() => { const M = window.__mem, sum = m => [...m.values()].reduce((a, x) => a + (x.b || x || 0), 0) / 1048576; return { tex: sum(M.tex), buf: sum(M.buf), heap: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0 }; })()`); };
  const look = async (n = 8) => { await s.L(`(__pp.look = { n: 0, d: 0, t: 0 }, 1)`); await s.frames(n); return s.L(`(() => { const l = __pp.look; __pp.look = null; return l; })()`); };
  const timed = async fn => { await s.L(`(__pp.go = { n: 0, ms: 0, sum: 0, wait: 0, prog: 0, long: 0 }, 1)`); try { await fn(); } finally { var r = await s.L(`(() => { const g = __pp.go; __pp.go = null; return g; })()`); } return r; };
  const calm = () => s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
  const put = (id, r) => { R.places[id] = r; save(); console.log(`${id.padEnd(26)} ${r.error || `${n0(r.draws)} draws · ${k1(r.tris)} · ${m1(r.tex)} + ${m1(r.buf)} MB · worst ${n0(r.worst)} (${n0(r.wait)})${r.again != null ? " → " + n0(r.again) : ""} · left ${s1(r.left)}`}`); };
  const pic = async id => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await s.page.screenshot({ path: path.join(SHOTS, `${TIER}-${id.replace(/\W+/g, "-")}.jpg`), type: "jpeg", quality: 80 }); } };
  await s.L(`Promise.all([import("./js/core/ctx.js"), import("./js/core/driving.js")]).then(([m, d]) => { window.__drive = 0;
    m.hook("controls", (ctl, dt) => { if (window.__drive > 0) Object.assign(ctl, d.autoDrive(dt, 5.25, window.__drive)); }, 1001); m.hook("damage", () => false, 9999); })`);
  const road = async () => { await s.g(`(window.__drive = 0, ctx.foot.active && ctx.foot.end("car"), ctx.town.active && ctx.town.leave("reset"), true)`); await s.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "out of town", 30000); await s.frames(12); if (await s.g(`L3.state !== "playing"`)) await s.g(`L3.setState("playing")`); await s.frames(6); };
  await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(20); await calm();
  const at = m => s.g(`(() => { const r = ctx.world.road, s = ${m}, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vF = 27; ctx.world.prebuild(s); ctx.cam.snap && ctx.cam.snap(); return 1; })()`);

  // ── the highway: the lap once, from 200 m before each place to 70 m past it ──
  const lap = await s.L(`import("./js/features/world/lapmap.js").then(m => { const c = __lulu3d.ctx, out = {}; for (const p of m.lapPlaces()) out[p.addr] = p.m;
    try { for (const p of c.pins.all ? c.pins.all() : c.pins.list ? c.pins.list() : []) if (Number.isFinite(p.lap) && !(p.id in out)) out[p.id] = p.lap; } catch (e) { }
    if (c.farm && c.farm.lap) out["hw:farm"] = c.farm.lap; if (c.campus && c.campus.lap) out["hw:campus"] = c.campus.lap; out["open road"] = 9500; return out; })`);
  for (const [id, m] of Object.entries(lap)) if (want("highway", id)) {
    await road(); const before = await mem(); await at(16000 + m - 200); await s.frames(30); await s.g(`(window.__drive = 27, 1)`);
    let l; const go = await timed(async () => { l = await look(300); }); const M = await mem(); await pic(id); await s.g(`(window.__drive = 0, 1)`);
    put(id, { kind: "highway", draws: l.d, tris: l.t, tex: M.tex, buf: M.buf, heap: M.heap, worst: go.ms, wait: go.wait, mean: go.sum / go.n, long: go.long, prog: go.prog, left: null, heapWas: before.heap });
  }

  // ── towns: in twice; every street from the middle, both ways, in the car; then on foot on the busiest ──
  const towns = await s.g(`Object.fromEntries(Object.entries(ctx.town.towns).map(([k, t]) => [k, t.streets.map(q => [q.name, (q.a0 + q.a1) / 2]).filter(q => Number.isFinite(q[1]))]))`);
  for (const [id, streets] of Object.entries(towns)) if (want("towns", id)) try {
    await road(); await at(16000 + 9500); await s.frames(20); const out0 = [];
    const enter = () => timed(async () => { await s.g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "into " + id, 90000); await s.frames(30); });
    await s.g(`(ctx.town.load("${id}"), true)`); await s.until(`__lulu3d.ctx.town.loaded("${id}")`, id + " models", 240000);
    const go = await enter(); await calm(); let best = { d: 0, t: 0, at: "" };
    for (const [name, mid] of streets) for (const dir of [1, -1]) { const ok = await s.g(`(() => { try { ctx.town.debug.place(${JSON.stringify(name)}, ${mid}, 1.75, 0, ${dir}); return ctx.town.active; } catch (e) { return false; } })()`); if (!ok) continue;
      await s.frames(8); const l = await look(5); if (l.d > best.d) { best.d = l.d; best.at = name; best.dir = dir; best.mid = mid; } best.t = Math.max(best.t, l.t); }
    const M = await mem();
    await s.g(`ctx.town.debug.place(${JSON.stringify(best.at)}, ${best.mid}, 1.75, 0, ${best.dir})`); await s.frames(6); await s.g(`ctx.foot.start("droveOff", { noIntro: true })`); await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000); await s.frames(20);
    const f = await look(12); await pic(id);
    await road(); await at(16000 + 9500); await s.frames(40); out0.push(await mem());
    const go2 = await enter(); await s.frames(20); await road(); await at(16000 + 9500); await s.frames(40); out0.push(await mem());
    put(id, { kind: "towns", at: best.at, draws: best.d, tris: best.t, tex: M.tex, buf: M.buf, heap: M.heap, worst: go.ms, wait: go.wait, prog: go.prog, long: go.long, again: go2.ms, left: out0[1].tex + out0[1].buf - out0[0].tex - out0[0].buf });
    put(id + ", on foot", { kind: "towns", at: best.at, draws: f.d, tris: f.t, tex: null, buf: null });
  } catch (e) { put(id, { kind: "towns", error: String(e.stack || e).replace(/http\S*?3d\/js\//g, "").replace(/\s+/g, " ").slice(0, 420) }); await road().catch(() => { }); }

  // ── rooms: in twice, four looks round ──
  const rooms = await s.g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && ctx.interiors[k].enter)`);
  for (const id of rooms) if (want("rooms", id)) try {
    await road(); const L = [], G = [], K = []; let M = null;
    for (let v = 0; v < 2; v++) {
      await s.g(`(ctx.interiors["${id}"].warm && ctx.interiors["${id}"].warm(), true)`); await s.until(`!__lulu3d.ctx.interiors["${id}"].ready || __lulu3d.ctx.interiors["${id}"].ready()`, "warm", 60000).catch(() => { }); await s.frames(12);
      G.push(await timed(async () => { await s.g(`(ctx.interiors["${id}"].enter({ exit: () => L3.setState("playing") }), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside " + id, 40000); await s.frames(30); }));
      if (!v) for (const yaw of [0, 1.57, 3.14, 4.71]) { await s.g(`(() => { const r = window.__interiors.room; if (r && ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${yaw}; r.updateCamera && r.updateCamera(0, true); } return 1; })()`); await s.frames(3); L.push(await look(4)); }
      if (!v) { M = await mem(); await pic(id); }
      await s.g(`(window.__interiors.force.escape = false, window.__interiors.room && window.__interiors.room.leave(), true)`); await s.until(`__lulu3d.state !== "interior"`, "out of " + id, 40000); await s.frames(20); await road(); await s.frames(30); K.push(await mem());
    }
    put(id, { kind: "rooms", draws: Math.max(...L.map(l => l.d)), tris: Math.max(...L.map(l => l.t)), tex: M.tex, buf: M.buf, heap: M.heap, worst: G[0].ms, wait: G[0].wait, prog: G[0].prog, long: G[0].long, again: G[1].ms, left: K[1].tex + K[1].buf - K[0].tex - K[0].buf, heapLeft: K[1].heap - K[0].heap });
  } catch (e) { put(id, { kind: "rooms", error: String(e.message || e).slice(0, 160) }); await s.g(`(window.__interiors.room && window.__interiors.room.leave(), L3.setState("title"), L3.startRun({ mode: "cruise", quick: true }), true)`).catch(() => { }); await s.frames(20); }
  R.errors = [...new Set(s.errors)].slice(0, 20); save(); if (R.errors.length) console.log("ERRORS", R.errors.slice(0, 6));
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
