// The ground of the moon stepped by hand, for the tests (scripts/tests3d/moonground.js, moonprints.js): straight onto it, with nothing of the flight (moon/ground.js › drop).
const LIB = require("./ridelib.js");
module.exports = t => {
  if (!t.plain) { const c = t.check; t.plain = true; t.check = (what, ok, more) => c.call(t, what, ok, more && typeof more === "object" ? JSON.stringify(more).slice(0, 220) : more); }
  const g = t.game, K = LIB(t), on = K.on, M = `${on}.moon`;
  return Object.assign(K, {
    M, W: `${M}.W`, G: `${M}.G`,
    async land(at = null) {
      await K.go({ quick: true, to: "moon" }); await t.until(`(r => r && r.ready >= 2 && r.suit)(__lulu3d.ctx.space.debug.Orbit.debug.RD.on)`, "the ride is made", 240000);
      await g(`(async () => { const r = ${on}, m = await ctx.space.moon.load(), I = (await import("./js/input.js")).input, F = ctx.foot.debug.F, u = F.script.update; F.script.update = (dt, P) => (window.__go || RDoff() ? u.call(F.script, dt, P) : true); function RDoff() { return ctx.space.debug.Orbit.debug.RD.on !== r; } m.Ground.drop(r, ${JSON.stringify(at)}); window.__was = false;
        window.__walk = (sec, x, y, jump, each) => { const fn = each ? eval(each) : null; let out = null; for (let i = 0, n = Math.round(sec * 60); i < n; i++) { if (ctx.space.debug.Orbit.debug.RD.on !== r || r.phase !== "m_walk") break; const P = { moveX: x, moveY: y, jumpHeld: !!jump, jump: !!jump && !__was }; __was = !!jump; ctx.time += 1 / 60; window.__go = true; F.script.update(1 / 60, P); window.__go = false; r.lens.step(1 / 60); if (fn) out = fn(r, r.moon.W, out, i); } return out; }; return true; })()`);
    },
    /** sec of it at 60 a second: the stick (y −1 = away from the camera), the jump held or not; each = "(r, W, out, i) => out" */
    walk: (sec, x = 0, y = 0, jump = false, each = null) => g(`window.__walk(${sec}, ${x}, ${y}, ${jump}, ${JSON.stringify(each)})`),
    put: (x, z, yaw = 0) => g(`(() => { const m = ${M}; m.W.place(${x}, ${z}, ${yaw}); m.cam.h.set(${x}, m.W.y, ${z}); m.cam.yaw = m.cam.ty = ${yaw}; m.cam.p = m.cam.tp = 0.13; return true; })()`),
    /** One frame, honestly: the picture and the pass that draws the shadows before it (the renderer forgets that one) */
    cost: async () => { await t.frames(3); return g(`(() => { const s = ${M}.G.st.cast; ctx.repaint(); const i = ctx.renderer.info; return { calls: i.render.calls + s.calls, tris: i.render.triangles + s.tris, cast: [s.calls, s.tris], geo: i.memory.geometries, tex: i.memory.textures }; })()`); },
    /** The heaviest view the player can really turn her camera to: over many places, all round, every pitch the drag gives (also at the top of a held jump). Counted for all of them, drawn for the heaviest three. */
    async worst(places) {
      const L = []; for (const jump of [false, true]) for (const [x, z] of jump ? places.filter((_, i) => i % 3 === 0) : places) {
        await K.put(x, z, 0); await K.walk(0.1); if (jump) { await K.walk(0.7, 0, 0, true); await K.walk(2.35); }
        L.push(...await g(`(() => { const m = ${M}, F = ctx.foot.debug.F, G = m.G, land = G.obj.getObjectByName("Moon_ground").geometry, st = G.obj.getObjectByName("Moon_stones").children, out = [], c = m.cam; c.mix = 1; for (const p of [-0.42, 0, 0.13, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05]) for (let k = 0; k < 8; k++) { c.yaw = c.ty = k * Math.PI / 4 + 0.2; c.p = c.tp = p; c.idle = 0; c.room = 9; window.__go = true; F.script.update(1e-4, {}); window.__go = false; ${on}.lens.step(1e-4); ${on}.lens.put(ctx.camera); G.look({ camera: ctx.camera }); let n = (land.drawRange.count + G.obj.getObjectByName("Moon_near").geometry.index.count) / 3; for (const q of st) if (q.visible) n += q.count * q.geometry.index.count / 3; out.push({ n: Math.round(n), land: Math.round(land.drawRange.count / 3), x: ${x}, z: ${z}, jump: ${jump}, high: +(m.W.high || 0).toFixed(1), p, yaw: +c.yaw.toFixed(2) }); } return out; })()`));
      }
      L.sort((a, b) => b.n - a.n); const seen = []; for (const w of [L[0], L.find(q => q.p > 0.5), L.find(q => q.jump)]) { await K.put(w.x, w.z, 0); await K.walk(0.1); if (w.jump) { await K.walk(0.7, 0, 0, true); await K.walk(2.35); } await g(`(() => { const m = ${M}, c = m.cam; c.mix = 1; c.yaw = c.ty = ${w.yaw}; c.p = c.tp = ${w.p}; c.idle = 0; c.room = 9; return true; })()`); await K.walk(1 / 60); seen.push(Object.assign(w, await K.cost())); }
      const by = {}; for (const q of L) { const k = (q.jump ? "jump " : "") + q.p; by[k] = Math.max(by[k] || 0, q.n); } return { views: L.length, seen, by };
    },
    left: () => g(`(() => { const i = ctx.renderer.info; return { geo: i.memory.geometries, tex: i.memory.textures, prog: i.programs.length }; })()`),
    async off() { await g(`(ctx.space.debug.Orbit.debug.finish(${on}, "home"), true)`); await t.frames(4); await g(`(() => { ctx.space.debug.Orbit.debug.clear(); const p = ctx.space.frame().w(56, 0, -52); ctx.foot.pos.x = p.x; ctx.foot.pos.z = p.z; return true; })()`); await t.frames(4); },
  });
};
