// 🏓👯 TWO AT ONE TABLE (features/pingpong/net.js). Two real pages on the local relay, in the same room (the bar, with a table put into it on both): one plays whoever
// hangs around it, the other sees that game; she walks up and has the next one: he stands aside, both start at 0 : 0; a rally over the relay; one misses, both
// boards say the same; to the end, both know who won; one walks away and the other has him back.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 24000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,interiors,usables,places&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}&shabbosDate=2026-11-16T15:00`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`, G = `(ctx.pingpong.play && ctx.pingpong.play.PLAY.now)`, TB = `__interiors.room.data.tables[0]`;
module.exports = {
  name: "pingpongpair", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); let B = null; const A = hostPage(t);
    try {
      B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); await B.until(`ctx.state === "title"`, "the title", 90000); const all = [A, B], both = f => Promise.all(all.map(f));
      await both(async P => { await P.game(`(ctx.state === "title" && L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(OUT, "her run", 60000); await P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`); });
      await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      await B.game(`(ctx.party.join("${code}", { with: "${ua}" }), 1)`); await B.until(`ctx.party.connected && ctx.party.players.length === 2 && ctx.party.activity.k === "roam"`, "in the group", 40000); await sleep(1500);
      await both(P => P.game(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.town.active) ctx.town.leave("reset"); ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }); L3.setState("playing"); ctx.foot.start("droveOff", { noIntro: true }); return 1; })()`)); await both(P => P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 30000));
      await both(P => P.game(`(() => { const sp = ctx.town.spot("luluHome"), F = ctx.foot.debug.F; F.pos.set(sp.x, 0, sp.z); F.lulu.obj.position.copy(F.pos); return 1; })()`)); await sleep(400);
      for (const P of all) { await P.game(`(ctx.interiors.bar.enter({ exit: () => { L3.setState("playing"); } }), 1)`); await P.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.hots.length > 2`, "inside", 60000); await P.game(`(ctx.pingpong.add(__interiors.room, { id: "t", x: 0, z: 1.2, ry: 0, foe: "synergy" }), __interiors.room.lulu.obj.position.set(${P === A ? 0 : 2.6}, 0, 3.4), 1)`); }
      await both(P => P.until(`(ctx.together.mates() || []).length === 1`, "sees her", 20000));
      // a bot on each side: on time, unless it's told to miss
      await both(P => P.game(`(window.__miss = 0, setInterval(() => { const g = ${G}; if (!g || !g.M || g.over) return; const M = g.M, S = M.shot; if (M.phase === "serve" && M.server === g.side && g.wait <= 0.1) g.swing({ aim: 0.2, power: 0.4 }, g.t); else if (S && S.by !== g.side && S.end === "in" && !window.__miss && g.t >= S.tc - 0.03 && window.__s !== S) { window.__s = S; g.swing({ aim: Math.random() - 0.5, power: 0.4 }, g.t); } }, 8), 1)`));
      await A.game(`(${TB}.hot.action(__interiors.room), 1)`); await A.until(`!!${G}`, "A at the table", 20000); t.check("the friend sees her game against him", await B.until(`${TB}.game && ${TB}.game.fed && ${TB}.game.M.n > 1`, "B: a game to watch", 30000)); t.check("…and can have the next one", await B.game(`/Play Kugel Kid/.test(${TB}.game.label())`), await B.game(`${TB}.game.label()`));
      await B.game(`(${TB}.hot.action(__interiors.room), 1)`); await B.until(`!!${G}`, "B at the table", 20000); await both(P => P.until(`${G}.vs && ${G}.mid > 0`, P.label + ": against each other", 40000)); const m = await both(P => P.game(`[${G}.mid, ${G}.side, ${G}.M.score.join()]`)); t.check("one match, two ends", m[0][0] === m[1][0] && m[0][1] !== m[1][1], JSON.stringify(m));
      await both(P => P.until(`${G}.M.rally >= 6`, P.label + ": a rally of six over the relay", 60000)); await sleep(1500); t.check("he stands aside", (await both(P => P.game(`Math.abs(${TB}.npc.p.obj.position.x - ${TB}.D.x) > 0.9`))).every(Boolean)); const sc = () => both(P => P.game(`${G}.M.score.join()`));
      // one of them misses: both boards
      const s0 = (await A.game(`${G}.M.score`)); await B.game(`(window.__miss = 1, 1)`); await both(P => P.until(`${G}.M.score[${m[0][1]}] > ${s0[m[0][1]]}`, P.label + ": the point", 40000)); await sleep(700); let s = await sc(); t.check("one misses: both boards say the same", s[0] === s[1], s.join(" | "));
      // to the end
      await both(P => P.L(`import("./js/core/ctx.js").then(q => q.on("pingpong:over", e => window.__ov = e))`)); await both(P => P.until(`!!window.__ov`, P.label + ": over", 120000)); const e = await both(P => P.game(`[window.__ov.won, window.__ov.score.join(), !!window.__ov.pal]`)); t.check("to the end: one won, the other knows it, the same score", e[0][0] === true && e[1][0] === false && e[0][1] === e[1][1] && e.every(x => x[2]), JSON.stringify(e)); await B.game(`(window.__miss = 0, 1)`);
      t.check("…and another by itself", (await both(P => P.until(`${G}.mid === ${m[0][0] + 1} && !${G}.over`, P.label + ": rematch", 30000))).every(Boolean));
      await B.game(`(__interiors.room.mode.update = () => true, 1)`); t.check("one walks away: he picks up the paddle again", await A.until(`!${G}.vs && ${G}.side === 0 && ${G}.who(1) === "npc"`, "A against him", 30000) && await B.until(`!${G}`, "B away", 10000));
    } catch (e) { t.check("pingpongpair threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
