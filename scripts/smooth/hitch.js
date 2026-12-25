// 🧊 What a first entry's longest frames are made of: node scripts/smooth/hitch.js <town:lakewood | room id | js:"code|until"> [tier] [query]
//   HITCH_FRAMES=400 HITCH_SKIP=3000 HITCH_TOP=10: the frames after she has arrived
// A CPU profile of the entry (after a quiet drive), split by frame: the 4 longest frames, each with its heaviest functions (own time and with what they call).
const X = require("./textures.js");
(async () => { const [what = "town:lakewood", tier = "low", q = ""] = process.argv.slice(2);
  const s = await X.open({ query: "&mpurl=ws%3A%2F%2F127.0.0.1%3A9" + q, enable: "all", quality: tier, viewport: { width: 320, height: 200 }, scale: 1 }), cdp = await s.page.context().newCDPSession(s.page);
  await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(30); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const town = what.startsWith("town:") && what.slice(5); if (town) { await s.g(`(ctx.town.load("${town}"), true)`); await s.until(`__lulu3d.ctx.town.loaded("${town}")`, "models", 100000); await s.frames(20); }
  await s.L(`(() => { const raf = window.requestAnimationFrame.bind(window); window.__fr = []; window.requestAnimationFrame = cb => raf(ts => { const t = performance.now(); try { cb(ts); } finally { __fr.push([t, performance.now() - t]); } }); })()`); await s.frames(3);
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start"); const t0 = await s.L("performance.now()");
  if (town) { await s.g(`(ctx.town.enter({ town: "${town}", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in", 60000); }
  else { await s.g(`(ctx.interiors["${what}"].enter({ exit: () => L3.setState("playing") }), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in", 60000); }
  await s.frames(+process.env.HITCH_FRAMES || 25); const { profile: P } = await cdp.send("Profiler.stop"), fr = (await s.L("window.__fr")).filter(f => f[0] >= t0 - 5 + (+process.env.HITCH_SKIP || 0)).sort((a, b) => b[1] - a[1]).slice(0, +process.env.HITCH_TOP || 4);
  const by = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children || []) up.set(c, n.id); const nm = n => n.callFrame.functionName + " " + n.callFrame.url.split("/3d/").pop() + ":" + (n.callFrame.lineNumber + 1);
  const T = []; let t = P.startTime; P.samples.forEach((id, i) => { t += P.timeDeltas[i]; T.push([t, id, P.timeDeltas[i] / 1000]); });
  const off = P.startTime / 1000 - t0;          // (the profiler's clock against the page's)
  for (const [a, d] of fr) { const self = new Map(), inc = new Map(); for (const [tt, id, w] of T) { const x = tt / 1000 - off; if (x < a || x > a + d) continue; const n = by.get(id); self.set(nm(n), (self.get(nm(n)) || 0) + w); const seen = new Set(); for (let k = id; k != null; k = up.get(k)) { const m = nm(by.get(k)); if (!seen.has(m)) { seen.add(m); inc.set(m, (inc.get(m) || 0) + w); } } }
    const top = (m, n) => [...m].filter(([k]) => !/^\((root|program|idle)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => `${Math.round(v)} ${k}`);
    console.log(`\n== ${Math.round(d)} ms at +${Math.round(a - t0)}\n own:  ${top(self, 7).join(" | ")}\n with: ${top(inc, 26).join("\n       ")}`); }
  await s.close(); })().catch(e => { console.error(e); process.exit(1); });
