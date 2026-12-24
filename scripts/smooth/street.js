// After a landing: what stands on a street, what it costs, and what is left when she walks away and comes back. node scripts/smooth/street.js <x,z,h> [times] [tier]
//   x,z,h = where she stands and which way she looks, in the town's own metres · STREET_TOWN=midwood · STREET_AWAY=x,z (default 150 m off)
//   STREET_DO="<js, once>" · STREET_EACH="<js, each time she's there>" · STREET_WAIT="<js: true when it all stands>" · STREET_OFF="<js → the list of objects to count>"
//   per time: draws + triangles with those objects and without them; then, once she's away: geometries, textures, MB, listeners. STREET_SHOT=file.png
const X = require("./textures.js"), { EARS, COUNT } = require("./leak.js"), E = process.env;
(async () => {
  const [at = "-48,246,0", n = "10", tier = "low"] = process.argv.slice(2), [x, z, h] = at.split(",").map(Number), [ax, az] = (E.STREET_AWAY || `${x + 150},${z}`).split(",").map(Number), pw = require("playwright"), launch = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = async a => { const b = await launch(a), nc = b.newContext.bind(b); b.newContext = async c => { const q = await nc(c); await q.addInitScript(EARS); return q; }; return b; };
  const s = await X.open({ query: E.VISIT_QUERY || "", enable: "all", quality: tier, viewport: { width: 480, height: 222 }, scale: 1 }); await X.town(s, E.STREET_TOWN || "midwood");
  await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await s.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
  const put = (px, pz, ph) => s.g(`(() => { const p = ctx.town.plan.world(${px}, ${pz}), q = ctx.town.plan.world(${px} + Math.sin(${ph}), ${pz} + Math.cos(${ph})), F = ctx.foot.debug.F, a = Math.atan2(q.x - p.x, q.z - p.z); F.pos.set(p.x, 0.05, p.z); F.lulu.obj.position.set(p.x, 0, p.z); F.lulu.obj.rotation.y = a; ctx.cam.free.yaw = a; ctx.cam.snap(); return true; })()`);
  if (E.STREET_DO) await s.g(`(async () => { ${E.STREET_DO}; return true; })()`);
  const names = `(() => { const g = {}; ctx.scene.traverse(o => { const p = []; for (let x = o; x && x !== ctx.scene; x = x.parent) p.unshift(x.name || x.type); const k = p.slice(0, 3).join("/"); g[k] = (g[k] || 0) + 1; }); return g; })()`;
  let two = null, last = null, had = null;
  for (let i = 1; i <= +n; i++) {
    await put(x, z, h); await s.frames(20); if (E.STREET_EACH) await s.g(`(async () => { ${E.STREET_EACH}; return true; })()`); if (E.STREET_WAIT) await s.until(`(() => { const ctx = __lulu3d.ctx; return ${E.STREET_WAIT}; })()`, "it stands", 90000); await s.frames(20);
    const c = await s.g(`(() => { const r = L3.renderer, n = () => { r.render(ctx.scene, ctx.camera); return [r.info.render.calls, r.info.render.triangles]; }, L = (${E.STREET_OFF || "[]"}).filter(Boolean), on = n(), was = L.map(o => o.visible); L.forEach(o => { o.visible = false; }); const off = n(); L.forEach((o, i) => { o.visible = was[i]; }); return { on, off, things: L.length }; })()`);
    if (i === 1 && E.STREET_SHOT) await s.page.screenshot({ path: E.STREET_SHOT });
    await put(ax, az, h); await s.frames(90); last = await s.g(COUNT); if (i === 2) { two = last; had = await s.g(names); } console.log(i, JSON.stringify(c), "away:", JSON.stringify(last));
  }
  if (two && +n > 2) console.log(`times 2 → ${n}: ` + Object.keys(last).map(k => `${k} ${(last[k] - two[k] >= 0 ? "+" : "") + +(last[k] - two[k]).toFixed(1)}`).join(" · "));
  if (two && +n > 2) { const b = await s.g(names); console.log("more of: " + Object.keys(b).filter(k => b[k] > (had[k] || 0)).sort((p, q) => b[q] - (had[q] || 0) - b[p] + (had[p] || 0)).slice(0, 14).map(k => `${k} +${b[k] - (had[k] || 0)}`).join(" · ")); }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 4)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
