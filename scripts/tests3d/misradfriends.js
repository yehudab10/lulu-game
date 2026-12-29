// 👯 THE SAME OFFICE, TWO PLAYERS (features/misrad, ci/il-office): two pages, the local relay. A friend joins, both go into City Hall: the same people in the same chairs
// and the same tea; they see each other; each has a place of her own in the line, one's turn takes nothing from the other, and both get out.
const F = require("../lib/doorfriends.js"), S = F.S, PORT = 34000 + ((process.pid + 7) % 20000);
const Q = `&enable=${S.ENABLE},guys,misrad&randomCalls=0&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "misradfriends", viewport: { width: 640, height: 360 }, hasTouch: true, query: Q, save2d: Object.assign({}, F.SAVE, { selectedSkin: "pink", mpName: "Kugel Kid" }), save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const O = "ctx.misrad.debug.OX.office", both = [A, B];
    for (const P of both) { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.state === "footRun" && ctx.foot.phase === "walk"`, `${P.label}: on foot in Jerusalem`, 150000)) return; await P.game(S.CALM); await P.game(`(ctx.il.IL.force = { day: 1, hour: 11 }, ctx.misrad.debug.reset(), ctx.interiors.misrad.warm(), true)`); }
    const go = async P => { await P.game(`(() => { const s = ctx.town.spot("iriya"), G = ctx.foot.debug.F; G.pos.set(s.x + s.nx * 1.5, 0, s.z); G.lulu.obj.position.copy(G.pos); ctx.misrad.enter(); return true; })()`); return P.until(`${O} && ${O}.rt.ready`, `${P.label}: inside`, 60000); };
    if (!await go(A)) return; await A.game(`(${O}.hold = 1, true)`); const h = await F.host(t, A); if (!h) return; if (!await F.join(B, h)) return; await B.frames(60);
    if (!await B.until(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.state === "footRun" && ctx.foot.phase === "walk"`, "B: at City Hall's door", 40000)) { console.log(JSON.stringify(await B.game(F.PL))); return; } await B.game(`(ctx.il.IL.force = { day: 1, hour: 11 }, true)`); if (!await go(B)) return; await A.game(`(${O}.hold = 0, true)`);
    const seen = P => P.game(`(() => { const o = ${O}; return { seats: Object.entries(o.q).map(([k, q]) => k + "@" + q.seat.x + "," + q.seat.z).sort().join(" "), tea: JSON.stringify(o.tea), order: o.line.order.join(","), key: o.rt.shareKey }; })()`), slot = P => P.game(`${O}.rt.seedKey`);
    // (the people of a room change every ten minutes of the world's clock: if A came in before such a moment and B after it, A goes out and in again)
    if (await slot(A) !== await slot(B)) { await A.game(`(${O}.rt.leave(), true)`); if (!await A.until(`ctx.state === "footRun"`, "A: out, ten minutes are over", 30000) || !await go(A)) return; }
    const a = await seen(A), b = await seen(B);
    t.check("the same people in the same chairs, the same line, the same tea", a.seats === b.seats && a.tea === b.tea && a.order === b.order && !!a.key, JSON.stringify([a, b]));
    t.check("they see each other in there", await A.until(`ctx.together.mates().length > 0`, "A sees B", 25000) && await B.until(`ctx.together.mates().length > 0`, "B sees A", 25000));
    await A.game(`(ctx.misrad.debug.OX.cut = false, ${O}.line.join(), true)`); t.check("A is in the line; B isn't, until she asks", await A.game(`${O}.line.in`) && !await B.game(`${O}.line.in`)); await B.game(`(ctx.misrad.debug.OX.cut = false, ${O}.line.join(), true)`);
    await A.game(`(ctx.misrad.debug.OX.speed = 8, true)`); await A.until(`${O}.win.st === "hers"`, "A's turn", 60000); t.check("A's turn is A's: B still has people ahead of her", await B.game(`${O}.line.in && ${O}.win.st !== "hers" && ${O}.line.ahead() >= 1`)); t.check("with a friend there the window waits longer", await A.game(`${O}.win.t0 > 15`));
    await A.game(`(${O}.rt.leave(), true)`); t.check("A walks out", await A.until(`ctx.state === "footRun"`, "A: out", 30000)); await B.game(`(ctx.misrad.debug.OX.speed = 8, true)`); t.check("B's line goes on without her", await B.until(`${O}.win.st === "hers"`, "B's turn", 60000)); await B.game(`(${O}.rt.leave(), true)`); t.check("B walks out", await B.until(`ctx.state === "footRun"`, "B: out", 30000));
  }),
};
