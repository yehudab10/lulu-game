// 🏦 the played bank job, for tests: get her into a bank, and do things there the way a player does (stand at the ✋, press it, pick a row).
module.exports = t => {
  const g = t.game, PLAY = `ctx.heist.debug.play`;
  const B = {
    see: () => g(`${PLAY}.see()`),
    async run() { await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing","footRun"].includes(__lulu3d.ctx.state)`, "a run", 90000); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(2), true)`); },
    async town(id) {
      if (await g(`ctx.town.active && ctx.town.id === "${id}"`)) return;
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("highway"), true)`); await t.frames(20); if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } }
      await g(`(ctx.town.load("${id}"), true)`); await t.until(`__lulu3d.ctx.town.loaded("${id}")`, id, 90000);
      await g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, "in " + id, 9000);
      await g(`(ctx.need, import("./js/features/heist/common.js").then(m => m.need(["heistRobber", "copPerson", "imaPerson", "heistProps"])), true)`);
    },
    /** her car on the street in front of the bank */
    car: (dist = 9) => g(`(() => { const sp = ctx.town.spot("bank"), c = ctx.car; c.place(sp.x + sp.nx * ${dist}, sp.z + sp.nz * ${dist}, Math.atan2(sp.ux, sp.uz)); c.vx = c.vz = 0; const n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}); c.s = n.s; c.d = n.d; ctx.cam.snap(); return true; })()`),
    async foot() { if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 15000); } },
    async inside(night = false) { await B.foot(); await g(`(() => { const sp = ctx.town.spot("bank"), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); return true; })()`); await t.frames(3); if (await g(`L3.state`) !== "interior") await g(`(ctx.heist.debug.enterBank({ night: ${night} }), true)`); return t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready`, "in the bank", 60000); },
    /** stand at a ✋ of the room and press it */
    use: id => g(`(() => { const r = window.__interiors.room, h = r.hots.find(h => h.id.startsWith("${id}") && (!h.enabled || h.enabled(r))); if (!h || r.busy) return h ? "busy" : "no " + "${id}"; const q = h.track && r.byId[h.who] ? r.byId[h.who].p.obj.position : h; const L = r.lulu.obj.position; const dx = L.x - q.x, dz = L.z - q.z, d = Math.hypot(dx, dz) || 1, k = h.track ? 1.1 : 0.05; L.x = q.x + (h.track ? (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01 ? dx / d : 0) * k : 0); L.z = q.z + (h.track ? (d > 0.01 ? dz / d : 1) * k : 0.01); r.collide(L, 0.32); r.use(h); return ""; })()`),
    go: (x, z) => g(`(() => { const L = window.__interiors.room.lulu.obj.position; L.x = ${x}; L.z = ${z}; return true; })()`),
    /** through an open dialogue: rows picked by the first pattern that fits; ends when nobody's talking */
    async talk(...res) {
      const seen = []; await t.frames(4);
      for (let i = 0; i < 90; i++) {
        const s = await t.L(`(() => { const d = document.querySelector("#dialog"); if (!__lulu3d.ctx.dialogOpen) return null; return { x: d.textContent, o: [...d.querySelectorAll(".opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) }; })()`);
        if (!s) { await t.frames(3); if (!await g(`ctx.dialogOpen`)) break; continue; }
        if (s.o.length) { const k = s.o.findIndex(o => res[0] && res[0].test(o)); if (k >= 0) { res.shift(); seen.push("> " + s.o[k]); await t.L(`document.querySelectorAll("#dialog .opt")[${k}].click()`); await t.frames(3); continue; } if (!res.length || i > 40) { seen.push("? " + s.o.join(" | ")); return seen; } }
        if (!seen.length || seen[seen.length - 1] !== s.x) seen.push(s.x); await t.tap(0);
      }
      return seen;
    },
    test: (dial, pull = "true") => g(`(() => { const r = window.__interiors.room; const p = ${PLAY}.p; r.dialTest = null; r.pullTest = ${pull}; r.dialBot = setInterval(() => { try { r.dialTest = ${dial} && ${PLAY}.p ? ${PLAY}.p.dial.combo[${PLAY}.p.dial.found] : null; } catch (e) { } }, 15); return true; })()`),
    state: () => g(`L3.state`),
  };
  return B;
};
