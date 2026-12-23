// 🛍️ The avenue keeps the hours (features/homes/avenue.js): a shopping street has its own people, by the hour.
//   • Midwood + Lakewood: every row of shops has them; at half past five there are people by every one, at four in the morning hardly any
//   • who's out follows the shops, Friday afternoon, Shabbos; school kids at a quarter past three, not at noon
//   • where they are is the clock alone (the same twice), nobody walks through a wall, nobody jumps
//   • nobody appears or vanishes in front of her; a door swings for whoever goes in or out
//   • the line outside a food shop: one place apart, facing the door
module.exports = {
  name: "avenue",
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,seasons,shops",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/homes/avenue.js"), import("./js/features/homes/crowd.js")]).then(([m, c]) => { window.__av = m; window.__crowd = c.C; })`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true), window.__hr = h => (ctx.atmos.debug.time(ctx.daytime.clockFor(h)), 1), window.__pp = () => ctx.homes.debug.CR.peds.filter(p => p.av), true)`);
    for (const town of ["midwood", "lakewood"]) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(__hr(17.5), ctx.town.load("${town}"), 1)`);
      await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town} models`, 90000);
      await g(`(ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, `in ${town}`, 60000)) continue;
      await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
      const rows = await g(`(() => { const R = [...new Set(__pp().map(p => p.blk))]; window.__rows = R; return R.map(r => ({ key: r.key, len: +r.len.toFixed(0), doors: r.doors.length, n: __pp().filter(p => p.blk === r).length })); })()`);
      const all = await g(`__av.rowsOf().length`);
      t.check(`${town}: every row of shops has its own people`, rows.length >= (town === "midwood" ? 20 : 2) && rows.length === all && rows.every(r => r.n >= 3), `${rows.length} of ${all} rows, ${rows.reduce((s, r) => s + r.n, 0)} people`);
      const bad = await g(`__av.blockedSteps(__pp())`);
      t.check(`${town}: nobody's way goes through a wall`, bad.length === 0, `${bad.length} ${JSON.stringify(bad.slice(0, 3))}`);
      // by the hour
      const near = h => g(`(() => { __hr(${h}); return 1; })()`).then(async () => { const out = [];
        for (let i = 0; i < Math.min(4, rows.length); i++) { const k = Math.floor(i * rows.length / 4);
          await g(`(() => { const r = __rows[${k}], w = ctx.town.debug.world(r.x + r.ux * r.len / 2 + r.nx * (r.pave - 0.3), r.z + r.uz * r.len / 2 + r.nz * (r.pave - 0.3)), f = ctx.foot.pos; f.set(w.x, 0.05, w.z); ctx.foot.obj.position.copy(f); __pp().forEach(p => p.avOn = null); return 1; })()`);
          await t.frames(8); out.push(await g(`__pp().filter(p => p.vis && Math.hypot(p.x - ctx.foot.pos.x, p.z - ctx.foot.pos.z) < 40).length`)); }
        return out; });
      const five = await near(17.5), night = await near(4);
      t.check(`${town}: half past five — people by every row; four in the morning — hardly anyone`, five.every(n => n >= 4) && night.reduce((a, b) => a + b, 0) * 6 < five.reduce((a, b) => a + b, 0), `17:30 ${five} · 4:00 ${night}`);
      await near(17.5);
      const out = await g(`(() => { const E = __pp().filter(p => !p.av.at), by = [...new Set(E.map(p => p.blk))].map(r => { const P = E.filter(p => p.blk === r); return P.filter(p => { p.avOn = null; return __av.wanted(p); }).length / P.length; }); return { all: +(E.filter(p => __av.wanted(p)).length / E.length).toFixed(2), worst: +Math.min(...by).toFixed(2) }; })()`);
      t.check(`${town}: at half past five most of the people with an errand are out, on every row (a front FOR LEASE keeps nobody home)`, out.all > 0.75 && out.worst > 0.4, JSON.stringify(out));
      if (town === "midwood") {
        const kids = await near(12), kn = await g(`__pp().filter(p => p.vis && p.look === "kid" && p.av.at).length`); await near(16); const k2 = await g(`__pp().filter(p => p.vis && p.look === "kid" && p.av.at).length`);
        t.check("the school kids: none at noon, out at four", kn === 0 && k2 > 0, `${kn} → ${k2} (${kids})`);
      }
    }
    // a house bought / claimed: the street doesn't start over (it did: every figure baked again, every walker somewhere else — ci/polish-home)
    const rf = await g(`(() => { const P = [...window.__crowd.peds], a = P.filter(p => p.home).length, id = (P.find(p => p.home) || { home: {} }).home.id; const G = window.__crowd.group, off = id ? ctx.homes.claim(x => x === id ? "test" : null) : () => {}; ctx.homes.refresh(); const Q = window.__crowd.peds; off();
      return { same: window.__crowd.group === G, walkers: P.filter(p => !p.home).every(p => Q.includes(p)), gone: !Q.some(p => p.home && p.home.id === id), left: P.length - Q.length, porch: a }; })()`);
    t.check("a home changes hands: only its own porch empties, everybody else on the street stays where they are", rf.same && rf.walkers && rf.gone && rf.left > 0 && rf.left < 6, JSON.stringify(rf));
    // the clock alone: one person, the same second twice; steps no longer than she walks
    const pure = await g(`(() => { const P = __pp(), a = {}, b = {}; let same = true, jump = 0; for (const p of P.slice(0, 60)) { for (let k = 0; k < 40; k++) { const T = 1000 + k * 7.31; __av.avenueAt(p, T, a); __av.avenueAt(p, T, b); if (a.x !== b.x || a.z !== b.z) same = false; __av.avenueAt(p, T + 0.1, b); if (a.act !== "in" && b.act !== "in") jump = Math.max(jump, Math.hypot(a.x - b.x, a.z - b.z)); } } return { same, jump: +jump.toFixed(2) }; })()`);
    // (…and everybody's every way ends where it begins: one that began at the row's far corner came back in the other lane, 1.1 m aside, once a lap)
    const seam = await g(`(() => { let n = 0, worst = 0; const a = {}, b = {}; for (const p of __pp()) for (const T of [p.av.trip, ...(p.av.ways || []).map(w => w.trip)]) { __av.tripAt(T, 0, a); __av.tripAt(T, T.len - 1e-6, b); n++; worst = Math.max(worst, Math.hypot(a.a - b.a, a.n - b.n)); } return { n, worst }; })()`);
    t.check("everybody's way ends where it begins", seam.n > 40 && seam.worst < 0.02, `${seam.n} ways, at most ${seam.worst.toFixed(2)} m apart`);
    t.check("where they are is the clock alone, and nobody jumps", pure.same && pure.jump < 0.3, JSON.stringify(pure));
    // a line
    const line = await g(`(() => { const D = { a: 20, n: -4, f: { state: "open" } }, r = __rows[0], T = __pp().map(p => p.av).find(a => a.trip.riders); if (!T) return null; const L = __av.AV.line, o = {}, at = [];
      for (let i = 0; i < T.trip.riders; i++) { __av.tripAt(T.trip, 5000 + i * L.step, o); if (o.act === "wait") at.push(o.a); } at.sort((a, b) => a - b); return { riders: T.trip.riders, waiting: at.length, gaps: at.slice(1).map((a, i) => +(a - at[i]).toFixed(2)) }; })()`);
    t.check("the line at a food shop: 3 or 4 waiting, one place apart", !!line && line.waiting >= 3 && line.gaps.every(x => Math.abs(x - 0.85) < 0.02), JSON.stringify(line));
    // nobody pops in or out in front of her (while the hour goes round from five to nine): every frame, and "in front of her" = the spot was
    // in the last picture AND is in this one (somebody who stepped out behind her back is simply there when the lens comes round: `swept` counts them)
    await g(`(() => { window.__pops = []; window.__swept = 0; window.__changes = 0; const V = new ctx.THREE.Vector3(), M = new ctx.THREE.Matrix4(); let F = null;
      window.__watch = () => { const F1 = new ctx.THREE.Frustum().setFromProjectionMatrix(M.multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse));
        for (const p of __pp()) { if (p.wv != null && p.wv !== p.vis) { __changes++; const o = __av.avenueAt(p, ctx.time, {}), c = ctx.camera.position, d = Math.hypot(p.x - c.x, p.z - c.z);
          if (o.n > p.blk.glass + 0.9 && d < 70 && F1.containsPoint(V.set(p.x, 1, p.z))) { if (F && F.containsPoint(V)) __pops.push([p.type, p.vis, +o.n.toFixed(1), +d.toFixed(0)]); else __swept++; } } p.wv = p.vis; } F = F1; }; return 1; })()`);
    for (let i = 0; i < 360; i++) { await g(`(${i} % 6 || __hr(17 + ${i} / 6 * 0.07), __watch(), 1)`); await t.frames(1); }
    const seen = await g(`({ changes: __changes, swept: __swept })`);
    // somebody who comes back into sight stands where the clock has them, from the first frame — not where they went out of sight a while
    // ago (nobody moves the hidden: for a frame or two they stood there, in the middle of the picture for all anybody knew; ci/polish-home)
    const stale = { n: 0, worst: 0, hid: 0 };
    await g(`(() => { __hr(17.5); const r = [...new Set(__pp().map(p => p.blk))].sort((a, b) => b.len - a.len)[0], w = ctx.town.debug.world(r.x + r.ux * 2 + r.nx * r.pave * 0.6, r.z + r.uz * 2 + r.nz * r.pave * 0.6), f = ctx.foot.pos; f.set(w.x, 0.05, w.z); return 1; })()`); await t.frames(90);
    // (ten looks, and on — up to forty — until eight have come back into sight: who happens to be round her varies, 6 one time)
    for (let k = 0; k < 10 || (k < 40 && stale.n < 8); k++) {
      await g(`(() => { window.__hid = __pp().filter(p => p.vis && !p.wasNear && !p.stunt); for (const p of __hid) { p.vis = false; p.x += 15; } return __hid.length; })()`).then(n => { stale.hid += n; }); await t.frames(1);
      const r = await g(`(() => { const D = __hid.filter(p => p.vis).map(p => { const o = __av.avenueAt(p, ctx.time, {}), w = ctx.town.debug.world(o.x, o.z); return Math.hypot(p.x - w.x, p.z - w.z); }); return { n: D.length, worst: Math.max(0, ...D) }; })()`);
      stale.n += r.n; stale.worst = Math.max(stale.worst, r.worst); await t.frames(8);
    }
    t.check("whoever comes back into sight stands where they are now, not where they were last seen", stale.n >= 8 && stale.worst < 1, `${stale.n} of ${stale.hid} people, at most ${stale.worst.toFixed(1)} m off`);
    t.check("(people do come and go meanwhile)", seen.changes >= 5, JSON.stringify(seen));
    const pops = await g(`__pops`);
    t.check("nobody appears or vanishes in front of her", pops.length === 0, `${pops.length} ${JSON.stringify(pops.slice(0, 4))}`);
    // Friday afternoon, Shabbos
    const share = await t.L(`[[10, 5], [12, 5], [15.5, 5], [17, 2]].map(([h, d]) => +__av.shareAt(h, d).toFixed(2))`);
    t.check("Friday: busy in the morning, empty by half past three", share[0] > 0.9 && share[2] < 0.15 && share[3] > 0.9, share.join(" "));
    await g(`(ctx.seasons.debug.date("2026-11-21T11:00"), 1)`); await t.frames(20);
    t.check("Shabbos: nobody's shopping", await g(`(__pp().forEach(p => p.avOn = null), 1)`) && (await t.frames(8), await g(`__pp().filter(p => p.vis).length`)) === 0);
  },
};
