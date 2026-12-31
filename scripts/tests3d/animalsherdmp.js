// 🐑🐑 TWO PLAYERS, ONE HERD (roadmap 89; golden rule 11) — two pages against the LOCAL relay (never production), both in Midwood:
//   the same six at the same places · A walks the sheep, B the hens: each animal goes where the player nearest it drives it, on BOTH screens ·
//   whoever is up the ramp is up on both, all six get in, both are thanked, nobody is paid · B leaves Mrs. Ganz on guard → she stands there on A's
//   screen too (one note the room keeps), and is gone when B calls her.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 29000 + (process.pid % 20000), Q = `&enable=multiplayer,foot,town,world,homes,storefronts,pets,farm,animals&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, S = `ctx.mp._debug`, LS = `ctx.animals.debug.LS`;
const SAVE3D = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } }, SAVE = n => ({ totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n, cruiseUnlocked: true });
// (walks round behind the farthest of `mine` and pushes it at the gate, like a person would)
const HERDER = mine => `(() => { const F = ctx.foot.debug.F, mine = ${JSON.stringify(mine)}; ctx.animals.debug.eachTick = dt => { const G = ${LS}.G; if (!G) return; const rest = G.mem.filter(m => !m.up && !m.ramp && mine.includes(m.sp)); if (!rest.length) return;
  const q = m => Math.hypot(m.x - G.gate.x, m.z - G.gate.z), m = rest.reduce((a, b) => (q(b) > q(a) ? b : a)), d = q(m) || 1, ux = (m.x - G.gate.x) / d, uz = (m.z - G.gate.z) / d, dx = m.x + ux * 2.2 - F.pos.x, dz = m.z + uz * 2.2 - F.pos.z, l = Math.hypot(dx, dz), v = l > 9 ? 9 : 3.2;
  if (l > 0.1) { F.pos.x += dx / l * Math.min(l, v * dt); F.pos.z += dz / l * Math.min(l, v * dt); F.lulu.obj.rotation.y = Math.atan2(-ux, -uz); } }; return true; })()`;
module.exports = {
  name: "animalsherdmp", fast: "real", viewport: { width: 480, height: 300 }, query: Q, save2d: SAVE("Sheep Walker"), save3d: SAVE3D,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); let B = null;
    try {
      const A = hostPage(t); A.label = "A";
      B = await guestPage(t, "B", SAVE("Hen Walker"), Q, { width: 480, height: 300 }, SAVE3D);
      const town = async P => {
        await P.until(`!!__lulu3d && ["title", "playing", "footRun"].includes(__lulu3d.state)`, "boots", 60000); await P.game(`L3.startRun({ mode: "cruise", quick: true })`); await P.until(`["playing", "footRun"].includes(ctx.state) && ${S}.connected`, "online", 60000);
        await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.town.load("midwood"), true)`); await P.until(`ctx.town.loaded("midwood")`, "Midwood loads", 120000);
        await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await P.until(`ctx.town.active && ctx.town.id === "midwood"`, "in Midwood", 60000);
        await P.game(`(ctx.state !== "footRun" && ctx.foot.start("parked", { noIntro: true }), true)`); await P.until(`ctx.foot.phase === "walk" && ctx.animals.debug.PAPER.posters().length > 4`, "on foot", 60000);
        await P.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.animals.debug.ST.force = { key: "none", name: "Latke", i: 999 }, ${LS}.force = { key: "midwood:mp1", kind: "herd", seed: 11 }, true)`);
      };
      await Promise.all([town(A), town(B)]);
      const lay = P => P.game(`ctx.animals.layFor(${LS}.force)`), a = await lay(A), b = await lay(B); if (!t.check("the wagon stands at the same kerb on both screens", !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < 0.1, JSON.stringify([a && a.x, b && b.x]))) return;
      const put = (P, i, k) => P.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${a.at[i][0]} - ${Math.sin(a.h) * 6} + ${k}, 0, ${a.at[i][1]} - ${Math.cos(a.h) * 6}); return true; })()`); await put(A, 1, 0); await put(B, 4, 2);
      if (!await A.until(`!!${LS}.G`, "A: they're out", 30000) || !await B.until(`!!${LS}.G`, "B: they're out", 30000)) return;
      await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B on the street", 60000); await B.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "B sees A", 60000);
      const pos = P => P.game(`${LS}.G ? ${LS}.G.mem.map(m => [+m.x.toFixed(1), +m.z.toFixed(1), !!m.up]) : null`);
      await A.game(HERDER(["sheep"])); await B.game(HERDER(["chicken"]));
      // (where they were at one and the same moment: both pages write it down as they go. Asked one after the other, a slow page's answer came from half a second later, and a sheep runs 3.7 m in a second)
      const was = (P, at) => P.game(`(() => { const L = window.__herd; let b = null; for (const q of L) if (!b || Math.abs(q[0] - ${at}) < Math.abs(b[0] - ${at})) b = q; return b && b[1]; })()`);
      for (const P of [A, B]) await P.game(`(() => { const L = window.__herd = [], f = () => { const G = ${LS}.G; if (G) { L.push([Date.now(), G.mem.map(m => [+m.x.toFixed(1), +m.z.toFixed(1), !!m.up])]); if (L.length > 400) L.shift(); } requestAnimationFrame(f); }; f(); return true; })()`);
      let worst = 0, n = 0, moved = 0, who = { a: 0, b: 0 }; const p0 = await pos(A);
      for (let i = 0; i < 14; i++) {
        await Promise.all([A.frames(12), B.frames(12)]); const at = Date.now() - 60, [x, y] = await Promise.all([was(A, at), was(B, at)]); if (!x || !y) break;
        const off = x.map((q, k) => (q[2] || y[k][2] ? 0 : Math.hypot(q[0] - y[k][0], q[1] - y[k][1]))).sort((p, q) => p - q); worst = Math.max(worst, off[4]); n++; moved = Math.max(moved, ...x.map((q, k) => Math.hypot(q[0] - p0[k][0], q[1] - p0[k][1])));
        who.a = Math.max(who.a, await A.game(`${LS}.G ? ${LS}.G.mem.filter(m => m.have).length : 0`)); who.b = Math.max(who.b, await B.game(`${LS}.G ? ${LS}.G.mem.filter(m => m.have).length : 0`));
      }
      t.check("both of them are moving animals at the same time", who.a > 0 && who.b > 0, JSON.stringify(who));
      t.check("the same herd on both screens while they run (5 of 6 within 3 m, every look)", n > 3 && worst < 3 && moved > 1, `worst ${worst.toFixed(2)} m over ${n} looks, moved ${moved.toFixed(1)} m`);
      const full = `(${LS}.mask.get("midwood:mp1") | 0) === 63`; await Promise.all([A.until(full, "A: all six are up in the wagon", 120000), B.until(full, "B: all six are up in the wagon", 120000)]);
      await Promise.all([A.frames(60), B.frames(60)]); const th = P => P.game(`({ thanks: ctx.animals.debug.S.thanks | 0, helped: ${LS}.log.filter(l => l.ev === "aboard" && l.mine).length })`), [ta, tb] = [await th(A), await th(B)];
      t.check("both walked some in, and Zalmen thanks both, once each", ta.helped > 0 && tb.helped > 0 && ta.thanks === 1 && tb.thanks === 1 && ta.helped + tb.helped >= 6, JSON.stringify([ta, tb]));
      // ── Mrs. Ganz on guard ──
      await B.game(`(delete ctx.animals.debug.eachTick, ctx.animals.take("Mrs. Ganz", "yankel"), true)`); await A.game(`(delete ctx.animals.debug.eachTick, true)`); await A.until(`ctx.pets.netDebug().pups.some(p => p.sp === "goose")`, "A sees a goose with B", 60000);
      const what = await B.game(`ctx.animals.guard()`); await B.frames(30); t.check("B leaves her on guard", !!what, JSON.stringify(await B.game(`({ p: ctx.animals.post(), key: ctx.animals.debug.GS.key, at: ctx.animals.debug.GS.noteAt, on: ctx.mp.memoryOn && ctx.mp.memoryOn(), conn: ctx.mp.connected, town: ctx.town.id, st: ctx.town.stores.length })`))); const at = await B.game(`(() => { const F = ctx.foot.debug.F; return { x: F.pos.x, z: F.pos.z }; })()`); await A.game(`(() => { const F = ctx.foot.debug.F; F.pos.set(${at.x} + 6, 0, ${at.z}); return true; })()`);
      if (await A.until(`[...ctx.animals.debug.GS.others.values()].some(o => o.body)`, "left on guard, she stands there on A's screen", 90000)) {
        await B.until(`!!ctx.animals.debug.GS.body`, "and on B's", 20000); const [qa, qb] = [await A.game(`(() => { const o = [...ctx.animals.debug.GS.others.values()][0].body; return [o.x, o.z]; })()`), await B.game(`[ctx.animals.debug.GS.body.x, ctx.animals.debug.GS.body.z]`)];
        t.check("in the same place", Math.hypot(qa[0] - qb[0], qa[1] - qb[1]) < 0.3, JSON.stringify([qa, qb])); await B.game(`ctx.animals.call()`); await A.until(`!ctx.animals.debug.GS.others.size`, "called back: gone from her post on A's screen", 90000);
      }
    } finally { if (B) { t.check("B: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* gone */ } } relay.kill(); }
  },
};
