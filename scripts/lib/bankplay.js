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
    async foot() { if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff", { line: "" }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 15000); } },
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
/** 🕹️ A PLAYER WHO ONLY HAS THE STICK AND THE BUTTONS (test bankwalk): it walks round what stands in the way, stops when the ✋ it wants is the one
 *  on the screen, drives with the pedals. Nothing is moved for her. `await go(kind, …)` → { ok, why, t (s of game time) }. */
module.exports.walker = async t => {
  await t.L(`(() => {
    const ctx = __lulu3d.ctx, A = __pad.axes, W = window.__walk = { job: null, log: [] };
    const stick = (dx, dz, h, m = 1) => { const l = Math.hypot(dx, dz) || 1, fx = Math.sin(h), fz = Math.cos(h); dx /= l; dz /= l; A[0] = (dx * -fz + dz * fx) * m; A[1] = -(dx * fx + dz * fz) * m; }, still = () => { A[0] = A[1] = 0; };
    const free = (r, x, z, pad) => { const B = r.bounds; if (x < B.x0 + 0.05 || x > B.x1 - 0.05 || z < B.z0 + 0.05 || z > B.z1 - 0.05) return false; for (const c of r.cols) if (c.on && x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad) return false; for (const q of r.people) if (q.collide && Math.hypot(q.p.obj.position.x - x, q.p.obj.position.z - z) < q.r + pad) return false; return true; };
    const S = 0.25, path = (r, gx, gz, near) => {
      const L = r.lulu.obj.position, k = (x, z) => Math.round(x / S) + "," + Math.round(z / S), Q = [[Math.round(L.x / S), Math.round(L.z / S)]], from = new Map([[k(L.x, L.z), null]]);
      for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], x = a * S, z = b * S; if (Math.hypot(x - gx, z - gz) <= near) { const out = []; let c = a + "," + b; while (c) { const [u, v] = c.split(",").map(Number); out.unshift([u * S, v * S]); c = from.get(c); } return out; }
        for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (a + u) + "," + (b + v); if (!from.has(n) && free(r, (a + u) * S, (b + v) * S, 0.36)) { from.set(n, a + "," + b); Q.push([a + u, b + v]); } } }
      return null; };
    const room = () => window.__interiors && __interiors.room, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const end = (ok, why = "") => { const j = W.job; if (!j) return; still(); __btn(6, 0); __btn(7, 0); j.res = { ok, why, t: +(ctx.time - j.t0).toFixed(1) }; W.job = null; };
    const step = () => {
      const j = W.job; if (!j) return; if (ctx.time - j.t0 > j.max) return end(false, "too long: " + JSON.stringify(j.last || "")); const r = room();
      if (j.k === "hot" || j.k === "spot") {
        if (!r || ctx.state !== "interior") return j.k === "spot" && j.out ? end(true) : end(false, "not in the room"); if (r.busy || ctx.dialogOpen || r.mode) { still(); return; } const L = r.lulu.obj.position;
        if (j.k === "hot" && r.near && r.near.id === j.id) { still(); return end(true); }
        const h = j.k === "hot" ? r.hots.find(q => q.id === j.id && (!q.enabled || q.enabled(r))) : j; if (!h) return end(false, "no such ✋ now");
        const who = h.track && r.byId[h.who] ? r.byId[h.who].p.obj.position : h, d = Math.hypot(who.x - L.x, who.z - L.z);
        if (j.k === "spot" && d < (j.near || 0.35)) return end(true);
        if (!j.p || ctx.time - j.at > 0.8) { j.at = ctx.time; j.p = path(r, who.x, who.z, j.k === "hot" ? Math.min(0.7, h.r * 0.6) : 0.3) || (j.k === "hot" ? path(r, who.x, who.z, h.r * 0.95) : null); if (!j.p) { j.miss = (j.miss || 0) + 1; if (j.miss > 6) return end(false, "no way there"); return; } }
        while (j.p.length > 1 && Math.hypot(j.p[0][0] - L.x, j.p[0][1] - L.z) < 0.35) j.p.shift(); const g = j.p.length > 1 ? j.p[Math.min(1, j.p.length - 1)] : [who.x, who.z]; j.last = [r.near && r.near.id, +L.x.toFixed(1), +L.z.toFixed(1)]; stick(g[0] - L.x, g[1] - L.z, ctx.cam.free.yaw, j.m || 0.85); return;
      }
      if (j.k === "foot") {
        if (ctx.state !== "footRun") return j.until === ctx.state ? end(true) : end(false, "state " + ctx.state); const P = ctx.foot.pos, dx = j.x - P.x, dz = j.z - P.z, d = Math.hypot(dx, dz); if (ctx.foot.phase !== "walk" || ctx.dialogOpen) { still(); return; } if (d < j.near) return end(true); j.last = [+d.toFixed(1)];
        if (!j.p0 || ctx.time - j.pt > 0.6) { if (j.p0 && Math.hypot(P.x - j.p0[0], P.z - j.p0[1]) < 0.5) { j.side = (j.side || 1) * -1.35; j.veer = ctx.time + 0.9 + Math.abs(j.side) * 0.25; } j.p0 = [P.x, P.z]; j.pt = ctx.time; }
        const v = j.veer > ctx.time ? Math.sign(j.side) * 1.45 : 0, a = Math.atan2(dx, dz) + v; stick(Math.sin(a), Math.cos(a), ctx.foot.frameYaw, 1); return;
      }
      if (j.k === "drive") {
        if (ctx.state !== "playing") return j.until === ctx.state ? end(true) : end(false, "state " + ctx.state); const c = ctx.car, at = j.pts[0], dx = at[0] - c.pos.x, dz = at[1] - c.pos.z, d = Math.hypot(dx, dz), last = j.pts.length === 1; j.last = [j.pts.length, +d.toFixed(0), +c.speed.toFixed(1)];
        if (d < (last && j.stop ? 5 : 9)) { if (!last) { j.pts.shift(); return; } if (!j.stop) return end(true); A[0] = 0; __btn(7, 0); __btn(6, 1); if (c.speed < 0.5) return end(true); return; }
        const e = wrap(Math.atan2(dx, dz) - c.h); A[0] = Math.max(-1, Math.min(1, -e * 2.2)); const v = Math.min(j.v || 11, last && j.stop ? Math.max(3, d * 0.55) : 99, Math.abs(e) > 0.6 ? 5 : 99); __btn(7, c.speed < v ? 0.7 : 0); __btn(6, c.speed > v + 1.5 ? 0.6 : 0); return;
      }
      if (j.k === "dial") {           // (a first-timer: turns one way, listens; it glows → slow; it clunks → on with the next)
        if (!r) return end(false, "no room"); if (!r.mode || r.mode.id !== "bankDial") { still(); return j.seen ? end(true) : undefined; } j.seen = 1; const glow = r.data.fit.halo.material.opacity, hot = r.data.fit.halo.material.color.r < 0.6; if (glow > (j.g || 0) + 0.02) j.up = ctx.time; A[1] = 0;
        if (hot && glow > 0.2) { A[0] = 0; return; } A[0] = glow > 0.12 ? 0.3 : 0.75; return;
      }
      if (j.k === "pull") { if (!r) return end(false, "no room"); if (!r.mode || r.mode.id !== "bankPull") { __btn(0, 0); return j.seen ? end(true) : undefined; } j.seen = 1; const w = r.mode.prompt(); __btn(0, /pull/.test(w) ? 1 : 0); return; }
    };
    setInterval(() => { try { step(); } catch (e) { end(false, String(e)); } }, 15);
  })()`);
  return async (k, o = {}, max = 40) => { await t.L(`(window.__walk.cur = window.__walk.job = Object.assign({ k: ${JSON.stringify(k)}, t0: __lulu3d.ctx.time, max: ${max} }, ${JSON.stringify(o)}), true)`); for (let i = 0; i < 400; i++) { await t.frames(12); const r = await t.L(`window.__walk.cur.res || null`); if (r) { await t.frames(3); return r; } } return { ok: false, why: "the clock stood still" }; };
};
