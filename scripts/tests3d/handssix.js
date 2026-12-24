// 🙌 SIX LULUS ROUND ONE COUCH, ON LOW (features/hands): one page and five more players who are only a line to the LOCAL relay each. All six corners are taken by six, all five are drawn with their hands
// on it: and what it costs: draw calls and triangles of the street alone, with the couch, with everybody; our own work per frame; it still ends once.
const { startRelay, hostPage, setWallCap } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
const PORT = 24000 + (process.pid % 20000), URL = `ws://127.0.0.1:${PORT}`;
module.exports = {
  name: "handssix", fast: "real", viewport: { width: 390, height: 844 }, query: K.Q(`&mpurl=${encodeURIComponent(URL)}`), save2d: K.SAVE("Kugel Kid"), save3d: K.SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT), P = hostPage(t), g = t.game, line = []; P.label = "A"; setWallCap(2 * 60000); let beat = null;
    try {
      await K.town(P); const cost = async () => { await t.frames(20); return g(`(() => { const r = ctx.renderer, a = r.info.autoReset; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = a; return o; })()`); };
      await K.force(P, "couch", 6, 1, 90); await K.stand(P, -0.4, -7.2); await K.up(P); await t.frames(30); await g(`(${H}.pilot(0), 1)`); const id = await g(`[...${H}.THINGS.keys()][0]`), h = `ctx.hands.get("${id}")`; await g(`${h}.join(0)`); await t.frames(30);
      const alone = await cost(), at = await g(`(() => { const T = ${h}._T, O = ctx.town.plan.ORIGIN; return { key: T.key, room: ctx.mp.roomPath(), zone: ctx.town.id, w: T.grips.map(r => { const q = T.pose, c = Math.cos(q.h), s = Math.sin(q.h); return [q.x + r.x * c + r.z * s - O.x, q.z - r.x * s + r.z * c - O.z, q.h + r.h].map(v => +v.toFixed(2)); }) }; })()`);
      for (let i = 1; i <= 5; i++) { const ws = new WebSocket(`${URL}/room/${encodeURIComponent(at.room)}`), o = { ws, i, w: 0 }; line.push(o); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); ws.send(JSON.stringify({ t: "j", v: 1, room: at.room, name: "Rider", sk: i % 2 ? "blue" : "pink" })); }
      const say = () => { for (const o of line) { o.w += 0.05; o.ws.send(JSON.stringify({ t: "s", d: { m: 1, x: 220, di: 1000, sp: 0, vk: "car", sid: "handssix" + o.i, w: [at.zone, ...at.w[o.i]], mh: [at.key, "aaaa" + o.i, o.i, Math.round(o.w * 10), 6] } })); } }; say(); beat = setInterval(say, 250);
      const six = await P.until(`${h}.n === 6 && ${h}.figures().length === 5`, "six at it, five drawn beside her", 60000); await t.frames(40); const all = await cost(), acts = await g(`${h}.figures().map(f => f[1].acting)`); t.check("six corners, all with their hands on it", six && acts.every(a => a === "hands"), JSON.stringify(acts)); await t.shot("six");
      const ms = await t.L(`import("./js/core/ctx.js").then(m => { const f = m.hooks.tick.filter(f => f.__prio === -20 && /live\\(\\)/.test(String(f))); if (f.length !== 1) return 99; const t0 = performance.now(); for (let k = 0; k < 200; k++) f[0](1 / 60); return +((performance.now() - t0) / 200).toFixed(3); })`); 
      t.log && t.log(JSON.stringify({ alone, all, ms })); t.check(`what five more Lulus cost: ${all.calls - alone.calls} draws, ${Math.round((all.tris - alone.tris) / 1000)}k triangles (the street with her and the couch: ${alone.calls}, ${Math.round(alone.tris / 1000)}k)`, all.calls - alone.calls <= 90, JSON.stringify({ alone, all })); t.check(`our own work: ${ms} ms a frame with six at it`, ms < 1.5);
      const tr = await g(`(() => { const M = [...${H}.MO.up.values()][0]; let c = 0, n = 0; if (M) M.B.group.traverse(o => { if (o.isMesh) { c++; const G = o.geometry; n += (G.index ? G.index.count : G.attributes.position.count) / 3; } }); return M ? { c, n: Math.round(n) } : null; })()`); if (tr) t.check(`the couch, the ramp and the truck: ${tr.c} draws, ${tr.n} triangles`, tr.c <= 8 && tr.n < 6000);
    } finally { clearInterval(beat); for (const o of line) try { o.ws.close(); } catch (e) { /* gone */ } relay.kill(); }
  },
};
