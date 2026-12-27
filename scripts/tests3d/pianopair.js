// 🎹👯 TWO AT ONE PIANO (features/piano/net.js). Two real pages on the local relay, in the same room (the bar, with a piano put into it on both): one plays, the
// other hears it from across the room, in the same rhythm; she sits down beside her: two places on the bench, the melody's end and the low end; one turns the
// sheet for both; the first right note counts both in; each plays her half to the end; one gets up and the other goes on alone.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 23000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,interiors,usables,places&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}&shabbosDate=2026-11-16T15:00`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`, G = `(ctx.piano.play && ctx.piano.play.PLAY.now)`;
module.exports = {
  name: "pianopair", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); let B = null; const A = hostPage(t);
    try {
      B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); await B.until(`ctx.state === "title"`, "the title", 90000); const all = [A, B], both = f => Promise.all(all.map(f));
      await both(async P => { await P.game(`(ctx.state === "title" && L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(OUT, "her run", 60000); await P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`); });
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), ub = await B.game(`ctx.party.uid`);
      await B.game(`(ctx.party.join("${code}", { with: "${ua}" }), 1)`); await B.until(`ctx.party.connected && ctx.party.players.length === 2 && ctx.party.activity.k === "roam"`, "in the group", 40000); await sleep(1500);
      await both(P => P.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.town.active) ctx.town.leave("reset"); ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }); L3.setState("playing"); ctx.foot.start("droveOff", { noIntro: true }); return 1; })()`));
      await both(P => P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 30000));
      await both(P => P.game(`(() => { const sp = ctx.town.spot("luluHome"), F = ctx.foot.debug.F; F.pos.set(sp.x, 0, sp.z); F.lulu.obj.position.copy(F.pos); return 1; })()`)); await sleep(400);
      for (const P of all) { await P.game(`(ctx.interiors.bar.enter({ exit: () => { L3.setState("playing"); } }), 1)`); await P.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.hots.length > 2`, "inside", 60000); await P.game(`(window.__p = ctx.piano.add(__interiors.room, { id: "t", seat: { x: 0, z: 1.5, ry: 0 }, cols: [] }), __interiors.room.lulu.obj.position.set(${P === A ? 0 : 2.5}, 0, 2.5), 1)`); }
      await both(P => P.until(`(ctx.together.mates() || []).length === 1`, "sees her", 20000));
      // one plays, the other hears
      await A.game(`(window.__p.open(), 1)`); await A.until(`!!${G}`, "A at the piano", 20000); await B.until(`!!ctx.piano.play && ctx.piano.play.net.others().length === 1`, "B: somebody is at the piano", 20000);
      const tl = `(window.__hd = [], (() => { const N = ctx.piano.play.net.N, s0 = N.press.set.bind(N.press); N.press.set = (m, at) => { window.__hd.push([m, at]); return s0(m, at); }; })(), 1)`; await B.game(tl); await B.game(`(window.__y0 = ctx.piano.play.synth.STATS.n, 1)`);
      await A.game(`(async () => { for (const k of [0, 4, 7, 12]) { ${G}.down(k); await new Promise(r => setTimeout(r, 300)); ${G}.up(k); } })() && 1`); await B.until(`window.__hd.length >= 4`, "B hears four notes", 15000); const hd = await B.game(`window.__hd.slice(0, 4)`), gaps = hd.slice(1).map((x, i) => x[1] - hd[i][1]);
      t.check("the friend hears the same four notes", hd.map(x => x[0]).join() === "60,64,67,72" && await B.game(`ctx.piano.play.synth.STATS.n - window.__y0 === 4`), JSON.stringify(hd.map(x => x[0]))); t.check("…in her rhythm (about 300 ms apart), once", gaps.every(d => d > 180 && d < 520), gaps.map(Math.round).join());
      // side by side
      await B.game(`(window.__p.open(), 1)`); await B.until(`!!${G}`, "B at the piano", 20000); await both(P => P.until(`${G}.mate`, P.label + ": two on the bench", 20000)); await sleep(1500);
      const s = await both(P => P.game(`[${G}.side, +__interiors.room.lulu.obj.position.x.toFixed(2), +ctx.together.mates()[0].x.toFixed(2)]`)); t.check("two places on the bench, one at each end, on both screens", s[0][0] !== s[1][0] && Math.abs(s[0][1] - s[1][1]) > 0.6 && Math.abs(s[0][2] - s[1][1]) < 0.15 && Math.abs(s[1][2] - s[0][1]) < 0.15, JSON.stringify(s));
      // one sheet, two halves
      await A.game(`(${G}.set(1), 1)`); t.check("one turns the sheet for both", await B.until(`${G}.run && ${G}.run.S.T.id === "ode"`, "B: the same tune", 10000)); const parts = await both(P => P.game(`${G}.run.part`)); t.check("…one has the melody, the other the left hand", parts.slice().sort().join() === "hi,low", parts.join());
      await both(P => P.game(`(window.__pb = setInterval(() => { const g = ${G}; if (!g || !g.run || g.ended) return; const R = g.run; if (R.due && (R.t - R.due.t) * R.S.spb > -0.03 && R.going) { const k = R.due.n - (g.side ? 48 : 60); g.down(k); g.up(k); } }, 8), 1)`));
      await A.game(`(() => { const g = ${G}, k = g.run.due.n - (g.side ? 48 : 60); g.down(k); g.up(k); return 1; })()`); const cnt = await both(P => P.until(`${G}.run.going`, P.label + ": counted in", 12000)); t.check("the first right note counts both in", cnt.every(Boolean));
      const T0 = await both(P => P.game(`[${G}.start, ctx.party.clock(), ${G}.run.t * ${G}.run.S.spb * 1000]`)); t.check("…to the same moment on the group's clock", Math.abs(T0[0][0] - T0[1][0]) < 2 && T0.every(x => Math.abs(x[1] - x[0] - x[2]) < 200), JSON.stringify(T0.map(x => x.map(Math.round))));
      await both(P => P.until(`${G}.ended`, P.label + ": to the end", 60000)); const e = await both(P => P.game(`[${G}.ended.st, ${G}.ended.text, ctx.piano.S.duets]`)); t.check("both to the end, together, well", e.every(x => x[0] >= 2 && x[1] === "Together!" && x[2] === 1), JSON.stringify(e));
      await both(P => P.game(`(clearInterval(window.__pb), 1)`)); await t.shot("two");
      await B.game(`(__interiors.room.mode.update = () => true, 1)`); t.check("one gets up: the other has the bench to herself", await A.until(`!${G}.mate && ${G}.side === 0`, "A alone", 20000) && await B.until(`!${G} && !__interiors.room.mode`, "B up", 10000));
    } catch (e) { t.check("pianopair threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
