// 🏪 The street fills up (features/storefronts/more-shops.js + room-wares.js):
//   • every row is whole: a sign, a person, three lines, her one thing with three endings, hours, a door joke, its own wares
//   • Midwood has them all, each once; the fronts features claim / lease are where they were; some fronts still say COMING SOON
//   • walked into: the shop's own piece stands on the floor (and can't be walked through), the ✋s are in reach, a child
//     shopkeeper can be seen over the counter, and the room costs what a one-joke shop always cost
module.exports = {
  name: "moreshops",
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,seasons,shops",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/storefronts/data.js"), import("./js/features/storefronts/more-shops.js"), import("./js/features/storefronts/room-wares.js"), import("./js/features/storefronts/hours.js")]).then(([d, m, w, h]) => { window.__D = { SHOPS: d.SHOPS, MORE: m.MORE, WARES: w.WARES, parse: h.parse }; return 1; })`);
    const rows = await t.L(`Object.entries(__D.MORE).filter(([id, r]) => !(r.sign && r.sign.length === 2 && r.who && r.who.name && r.hi.length >= 3 && r.act && r.act.label && r.act.lines.length >= 3 && __D.parse(r.hours).length && r.shut && __D.WARES[r.sig] && ["avej", "avem", "cia", "kh"].includes(r.list))).map(x => x[0])`);
    t.check("every new shop's row is whole, with wares of its own", rows.length === 0, rows.join(", "));
    const lines = await t.L(`(() => { const all = Object.values(__D.SHOPS).flatMap(r => [...(r.hi || []), ...((r.act && r.act.lines) || [])]); return all.length - new Set(all).size; })()`);
    t.check("no line is said in two shops", lines === 0, String(lines));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time(ctx.daytime.clockFor(12.2)), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), 1)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood models", 90000);
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length > 0`, "in midwood", 60000)) return;
    const st = await g(`(() => { const F = ctx.storefronts.fronts(), by = {}; for (const f of F) by[f.st.state] = (by[f.st.state] || 0) + 1; const has = F.filter(f => f.st.shop).map(f => f.st.shop), M = Object.keys(__D.MORE); return { by, missing: M.filter(x => !has.includes(x)), twice: has.filter((x, i) => has.indexOf(x) !== i) }; })()`);
    t.check("Midwood has every one of them, once", st.missing.length === 0 && st.twice.length === 0, JSON.stringify(st));
    t.check("some fronts are still papered, most aren't", st.by.soon >= 8 && st.by.soon <= 24, JSON.stringify(st.by));
    await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
    const bad = [];
    for (const id of ["SIT DOWN YOU LOOK TIRED", "TWO CHAIRS BARBER", "FROZEN IN TIME YOGURT", "CARPET DIEM", "THE NOSH PIT"]) {
      const q = JSON.stringify(id);
      const ok = await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.st.shop === ${q}); if (!f) return false; const n = Math.hypot(f.nx, f.nz), p = ctx.foot.pos; p.set(f.door.x + f.nx / n, 0.05, f.door.z + f.nz / n); ctx.foot.obj.position.copy(p); ctx.storefronts.enter(f); return true; })()`);
      if (!ok || !await t.until(`__lulu3d.state === "interior"`, `into ${id}`, 20000)) { bad.push(id + ": no way in"); continue; }
      await t.frames(12);
      const r = await t.L(`(() => { const R = __interiors.room, o = R.byId.owner, sig = R.cols.find(c => c.id === "sig"), B = R.bounds; let draws = 0, tris = 0; R.set.scene.traverse(x => { if (x.isMesh && x.visible) { draws++; const q = x.geometry; tris += (q.index ? q.index.count : q.attributes.position.count) / 3 * (x.count || 1); } });
        const open = h => { for (let a = 0; a < 24; a++) for (const d of [0.3, 0.7, 1.1]) { const x = h.x + Math.cos(a * 0.262) * d, z = h.z + Math.sin(a * 0.262) * d; if (x > B.x0 + 0.3 && x < B.x1 - 0.3 && z > B.z0 + 0.3 && z < B.z1 - 0.3 && !R.cols.some(c => x > c.x0 - 0.35 && x < c.x1 + 0.35 && z > c.z0 - 0.35 && z < c.z1 + 0.35)) return true; } return false; };
        return { sig: !!sig, head: +(o.p.obj.position.y).toFixed(2), kid: __interiors.room.def && o.p.key, reach: R.hots.every(open), draws, tris: Math.round(tris), hots: R.hots.map(h => h.id) }; })()`);
      if (!r.sig || !r.reach || r.tris > 40000) bad.push(id + " " + JSON.stringify(r));
      if (/YOGURT|NOSH/.test(id) && r.head < 0.3) bad.push(id + ": the child is behind the counter");
      console.log("   " + id, JSON.stringify(r));
      await t.L(`(__interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "back out", 20000); await t.frames(3);
    }
    t.check("walked into five: its own piece on the floor, both ✋ in reach, the child on a crate", bad.length === 0, bad.join(" | "));
  },
};
