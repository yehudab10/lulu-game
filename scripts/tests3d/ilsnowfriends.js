// 👯❄️ TWO FRIENDS, ONE FLAKE (features/ilstreet): two pages, the local relay, the real calendar (nothing forced but the date). A friend joins on a
// snow day in Jerusalem: the same moment of the same story on both screens, the white stone, the tram standing at the same spot, they see each other in it.
const F = require("../lib/doorfriends.js"), S = F.S, PORT = 34000 + ((process.pid + 11) % 20000);
const Q = `&enable=${S.ENABLE},multiplayer&randomCalls=0&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "ilsnowfriends", viewport: { width: 640, height: 360 }, hasTouch: true, query: Q, save2d: Object.assign({}, F.SAVE, { selectedSkin: "pink", mpName: "Kugel Kid" }), save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const N = "ctx.ilstreet.debug.snow", both = [A, B];
    for (const P of both) { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot in Jerusalem`, 150000)) return; await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.il.IL.force = { day: 2, hour: 12 }, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.ilstreet.debug.life.LF.t = 9999, true)`); }
    const h = await F.host(t, A); if (!h) return; if (!await F.join(B, h)) return; await B.until(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.foot.phase === "walk"`, "B: beside her in Jerusalem", 40000);
    t.check("both clocks are the world's", await A.until(`ctx.mp.worldSky.on()`, "A synced", 60000) && await B.until(`ctx.mp.worldSky.on()`, "B synced", 60000));
    // one moment, chosen once and told to both: the story's third minute of snow
    const T0 = await A.game(`ctx.worldClock.now() / 1000 - 330`); await A.game(`(${N}.SN.force = ${T0}, true)`); await A.until(`${N}.SN.wasTram`, "A: the tram has stopped", 60000); await A.frames(200); await B.game(`(${N}.SN.force = ${T0}, true)`);     // (B comes into it later: her trams stand where A's do)
    const put = (P, x) => P.game(`(() => { const o = ctx.town.debug.PL.ORIGIN, G = ctx.foot.debug.F; G.pos.set(o.x + ${x}, 0, o.z - 34); G.lulu.obj.position.copy(G.pos); if (G.vel) G.vel.set(0, 0, 0); return true; })()`); await put(A, 8.6); await put(B, 6.4);
    for (const P of both) await P.until(`ctx.atmos.snowCover > 0.8 && ${N}.SN.wasTram`, `${P.label}: white, and the tram has stopped`, 90000);
    await A.frames(30); await B.frames(30);
    const see = P => P.game(`(() => { const f = ${N}.flake(), w = ctx.region.weather(); return { phase: f && f.phase, t: f && f.t, kind: w.kind, cover: w.cover, sky: ctx.atmos.weather, trams: ctx.town.debug.S.T.trains.map(q => (q.obj.visible ? Math.round(q.z) : "away")), board: ${N}.SN.board.visible }; })()`), [a, b] = await Promise.all([see(A), see(B)]);
    t.check(`the same second of the same snow (${a.t.toFixed(1)} s / ${b.t.toFixed(1)} s)`, a.phase === "snow" && b.phase === "snow" && Math.abs(a.t - b.t) < 3 && a.kind === b.kind && a.sky === "snow" && b.sky === "snow" && Math.abs(a.cover - b.cover) < 0.05, JSON.stringify([a, b]));
    t.check(`CANCELLED on both, the trams at the same spots (${a.trams} / ${b.trams})`, a.board && b.board && a.trams.length === b.trams.length && a.trams.every((z, i) => z === b.trams[i]), JSON.stringify([a.trams, b.trams]));
    const ids = [await A.game(`ctx.party.uid`), await B.game(`ctx.party.uid`)], sees = id => `(() => { const r = ctx.party.remoteCar(${JSON.stringify(id)}); return !!(r && r.shown && r.foot); })()`;
    t.check("they see each other in it", await A.until(sees(ids[1]), "A sees B", 60000) && await B.until(sees(ids[0]), "B sees A", 60000)); await t.shot("both");
    await A.game(`(ctx.party.leave(false), true)`); await A.frames(60); t.check("A leaves the group: it's still snowing", await A.game(`ctx.atmos.weather === "snow" && ctx.town.id === "jerusalem"`), await A.game(`JSON.stringify([ctx.atmos.weather, ctx.state])`));
  }),
};
