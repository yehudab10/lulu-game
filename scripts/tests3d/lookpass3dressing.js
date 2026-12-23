// 🔎 lookpass3 — THE INSIDES, DRESSED (ci/lookpass3-dressing):
//   (5) a house's windows show the street by the hour (one instanced pane over the kit's glass — white / black before);
//   (8) the pizza shop + bakery: a cornice, a stocked high shelf, a framed street window by the door;
//   (9) the bakery is its own room: a real bread rack, bistro sets, a coffee station (a coin a cup) for the soda fridge;
//  (10) the walk-in shop: its display table carries the shop's wares (not five dark blocks), its window has a frame, its
//       sign's lettering fits the board;
//  (11) City Hall's open front door looks out on the street, not on nothing.
// Draw calls are counted for the bakery + the walk-in shop (the budget: a handful of batched meshes more, never per prop).
const { make, W } = require("../lib/sweepplaces.js");

module.exports = {
  name: "lookpass3dressing",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const S = make(t), g = t.game;
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready${id ? ` && __interiors.room.def.id === ${JSON.stringify(id)}` : ""}`, `inside ${id || "a room"}`, 60000);
    const out = async () => { if (await g(`!!(window.__interiors && __interiors.room)`)) { await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 30000); } await S.onFoot(); await W.reset(t); };
    const calls = () => g(`(() => { const r = ctx.renderer, rt = __interiors.room; r.info.autoReset = false; r.info.reset(); r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
    const named = re => g(`(() => { const o = []; __interiors.room.set.scene.traverse(m => { if (m.isMesh && ${re}.test(m.name)) o.push(m.name + (m.isInstancedMesh ? "×" + m.count : "")); }); return o; })()`);
    await W.install(t);
    if (!await S.start()) return;

    // ── (5) a house's windows ──
    if (!await S.town("midwood")) return;
    await S.onFoot(); await t.frames(20);
    const k = await g(`(() => { const H = ctx.homes.homes(), F = ctx.foot.debug.F; let best = -1, bd = 1e9; H.forEach((h, i) => { const d = h.door || h; if (d.x == null) return; const dd = Math.hypot(d.x - F.pos.x, d.z - F.pos.z); if (dd > 25 && dd < bd) { bd = dd; best = i; } }); return best; })()`);
    if (await g(`ctx.homes.enter(${k}, "guest", "door")`) && await inRoom("home")) {
      await t.frames(20);
      // (the back wall's windows; since 2026-12-23 the wall she came in through has some of its own, and the street shows through the open door: the same draw)
      const w = await g(`(() => { const r = __interiors.room, V = r.data.V; const ims = []; r.set.scene.traverse(m => { if (m.name === "WindowView") ims.push(m); }); const im = ims[0], zs = []; if (im) for (let i = 0; i < im.count; i++) zs.push(+im.instanceMatrix.array[i * 16 + 14].toFixed(3)); return { windows: V.windows.length, draws: ims.length, back: zs.filter(z => z < 0).length, front: zs.filter(z => z > 0).length, map: !!(im && im.material.map) }; })()`);
      t.check(`(5) a house's ${w.windows} back windows each show the street (${w.back} painted panes there, ${w.front} in the front wall + its door, one draw)`, w.windows > 0 && w.back === w.windows && w.front >= 1 && w.draws === 1 && w.map, JSON.stringify(w));
      await out();
    }

    // ── (8) + (9) the bakery vs the pizza shop (Midwood) ──
    const doors = await S.findDoors();
    for (const [name, id] of [["pizza", "shopsPizza"], ["bakery", "shopsBakery"]]) {
      const d = doors.find(d => d.name === name);
      if (!d || await S.enter(d, "midwood-" + name) !== true) { t.check(`into the ${name}`, false); continue; }
      await t.frames(30);
      const m = await named(`/^Dress_|^WindowView/`);
      const u = await g(`__interiors.room.data.usables.map(u => u.id)`);
      const c = await calls();
      console.log(`   · ${name}: ${c.calls} draw calls, ${c.tris} triangles · ${m.join(", ")}`);
      t.check(`(8) the ${name}: a cornice, a high shelf of stock, a framed street window`, m.includes("Dress_cornice") && m.filter(x => /^Dress_highShelf/.test(x)).length === 3 && m.includes("Dress_streetWinFrame"), m.join(","));
      if (name === "pizza") t.check(`the pizza shop keeps its soda fridge, no coffee urn (${u.join(",")})`, u.includes("fridge") && !u.includes("coffee"));
      else {
        t.check(`(9) the bakery: a bread rack of loaves + a coffee station, three bistro sets — not the pizza shop's fridge (${u.join(",")})`, m.includes("Dress_breadRack") && m.includes("Dress_coffee") && m.filter(x => /^Dress_bistro/.test(x)).length === 3 && u.includes("coffee") && !u.includes("fridge"), m.join(","));
        // a coffee is a coin (counted at the wallet: other coins come and go in the background)
        await t.L(`import("./js/core/save.js").then(m => { const w = m.wallet; window.__spent = []; if (!w.__spy) { const f = w.spend.bind(w); w.spend = n => { window.__spent.push(n); return f(n); }; w.__spy = f; } return true; })`);
        await g(`(() => { const u = __interiors.room.data.usables.find(u => u.id === "coffee"); if (u) ctx.usables.use(__interiors.room, u); return true; })()`); await t.frames(10);
        const spent = await t.L(`window.__spent.slice()`);
        await t.L(`import("./js/core/save.js").then(m => { const w = m.wallet; if (w.__spy) { w.spend = w.__spy; delete w.__spy; } return true; })`);
        t.check(`(9) a coffee from the urn costs one coin (spent ${JSON.stringify(spent)})`, spent.length === 1 && spent[0] === 1);
        t.check(`(9) the bakery's draw calls stay sane (${c.calls}; 148 before — ≤ 156)`, c.calls <= 156, JSON.stringify(c));
      }
      await out();
    }

    // ── (10) the walk-in shop ──
    const f = await g(`(() => { const L = ctx.storefronts.fronts(); const f = L.find(f => f.state === "open"); if (!f) return null; const d = f.door || f; const F = ctx.foot.debug.F; F.pos.set(d.x, 0.05, d.z); F.vel.set(0, 0, 0); return f.name || f.id; })()`);
    if (f) {
      await t.frames(10);
      await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.state === "open"); return ctx.storefronts.enter(f); })()`);
      if (await inRoom()) {
        await t.frames(30);
        const m = await named(`/^Dress_/`);
        const c = await calls();
        console.log(`   · walk-in shop «${f}»: ${c.calls} draw calls, ${c.tris} triangles · ${m.join(", ")}`);
        t.check(`(10) the walk-in shop «${f}»: its display table carries modelled wares`, m.includes("Dress_display"), m.join(","));
        // (the budget is for the picture a shop opens on NOW — the settled view into the whole room, lookpass5 #4 — which has the
        //  wall clock + both stock walls in it: 49 with the clock as 4 draws; the old door view saw 41–43 of the same room)
        t.check(`(10) …its draw calls stay sane (${c.calls}; 49 on the whole-room picture — ≤ 52)`, c.calls <= 52, JSON.stringify(c));
        await out();
      }
    }

    // ── (11) City Hall (Lakewood) ──
    if (!await S.town("lakewood")) return;
    await S.onFoot();
    const ch = (await S.findDoors()).find(d => d.name === "cityhall");
    if (ch && await S.enter(ch, "lakewood-cityhall") === true) {
      await t.frames(20);
      const s = await g(`(() => { const r = __interiors.room; let o = null; r.set.scene.traverse(m => { if (m.name === "DoorStreet") o = m; }); const d = r.spots.door; return o ? { dx: +Math.abs(o.position.x - d.x).toFixed(2), beyond: +(o.position.z - r.bounds.z1).toFixed(2), map: !!o.material.map } : null; })()`);
      t.check(`(11) City Hall's open front door looks out on the street (${JSON.stringify(s)})`, !!s && s.dx < 0.01 && s.beyond > 0.5 && s.map);
      await out();
    }
  },
};
