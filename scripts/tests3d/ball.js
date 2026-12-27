// 🏀 EVERY HOOP PLAYS (features/ball, ci/playable-out): the garage hoop at home and Lakewood's half-court, by real presses.
//   pick the ball up · it bounces in her hand while she walks · hold ✋, let go in the green = in; far too early = out · her own rebound without a press ·
//   a shot is flown, not decided (the rules' answer = the ball on screen) · 21 from the chalk to "21" · one-on-one is in ballone.js ·
//   Shabbos: no ball · nothing pays but firsts
const { G, D, QUERY, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js");
module.exports = Object.assign({
  name: "ball", viewport: { width: 844, height: 390 }, query: QUERY,
  async run(t) {
    const g = t.game, { U, put, label, shoot, at, lakewood } = hands(hostPage(t), k => t.key(k));
    if (!await lakewood() || !await at()) return;
    await t.frames(30); await t.shot("court");
    // ── pick it up ──
    await put(1.4, 4.4, 1.4, 3.2); await t.frames(6);
    t.check("at the ball: ✋ PICK UP THE BALL", (await label()) === "🏀 PICK UP THE BALL", String(await label()));
    await t.key("e"); await t.frames(4);
    t.check("she has it", await g(`ctx.ball.holding`));
    // ── it bounces beside her while she walks ──
    await t.page.keyboard.down("s"); const ys = []; const p0 = await g(`[ctx.foot.pos.x, ctx.foot.pos.z]`);
    for (let i = 0; i < 24; i++) { await t.frames(2); ys.push(await g(`${G}.T.ball.position.y`)); }
    await t.shot("dribble"); await t.page.keyboard.up("s"); const p1 = await g(`[ctx.foot.pos.x, ctx.foot.pos.z]`);
    t.check("it bounces from the ground to her hand while she walks", Math.min(...ys) < 0.3 && Math.max(...ys) > 0.7 && Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 0.6, JSON.stringify(ys.map(y => +y.toFixed(2))));
    // ── a shot by hand: the green goes in, far off it doesn't ──
        const a = await shoot(0, 5.6, 0), b = await shoot(2.5, 3.5, 0.6), c = await shoot(0, 5.6, -6);
    t.check("let go in the green: in, from the line and from the side; much too early: out", a.made && b.made && !c.made, JSON.stringify([a, b, c]));
    t.check("the ball on the screen does what the rules say (every screen flies the same one)", [a, b, c].every(q => q.rule === q.made));
    // the picture of a real, held press
    await put(-2.6, 4.6); await g(`(ctx.ball.holding || ctx.ball.debug.game.take(ctx.ball.debug.game.ME()), ${G}.force.e = null, true)`); await t.frames(8);
    await t.page.keyboard.down("e"); await U(`${G}.sh && ${G}.sh.t > 0.5`, "holding", 10000); await t.shot("meter"); await t.page.keyboard.up("e");
    await U(`${G}.sh && ${G}.sh.phase === "after" && ${G}.sh.t > 0.3`, "let go", 10000); await t.shot("air"); await U(`!${G}.sh`, "free", 15000);
    // ── her own rebound, no press ──
    await g(`(${G}.played = ctx.time, true)`); if (!await g(`ctx.ball.holding`)) { await g(`(ctx.ball.debug.game.loose(0, 1.6, 3.6, 0, 0, 0), true)`); await put(0, 3.8); await U(`ctx.ball.holding`, "a loose ball that comes to her is hers", 8000); }
    t.check("a loose ball that comes to her is hers", await g(`ctx.ball.holding`));
    // ── 21, from the chalk ──
    await g(`(ctx.ball.debug.game.letGo(), true)`); await t.frames(20); await put(-4.4, 7.6, -4.4, 6.8); await t.frames(6);
    t.check("at the chalk mark: PLAY 21", /PLAY 21/.test(await label() || ""), String(await label())); await t.key("e"); await t.frames(4);
    t.check("a game of 21 is on, its score on the line", await g(`${G}.g && ${G}.g.k === 21 && !!document.querySelector(".day-chip .ok")`));
    let n = 0; for (; n < 20 && await g(`!!(${G}.g && ${G}.g.w < 0)`); n++) { const ph = await g(`${G}.g.ph`); await shoot(ph ? 0.6 : 0, ph ? 1.6 : 5.7, 0); if (n === 5) await t.shot("21"); }
    t.check(`21 is won: 7 from the line + 7 put back = 14 shots (${n})`, n === 14 && await g(`${D}.S.best21 === 14`), String(n)); await t.frames(30); await t.shot("won21");
    // ── Shabbos ──
    await put(1.2, 6); await g(`(${D}.B.holy = true, true)`); await t.frames(10); t.check("Shabbos: the ball is put away, no ✋ for it", !/🏀/.test(await label() || "") && !await g(`${G}.T && ${G}.T.ball.visible`)); await g(`(${D}.B.holy = null, true)`);
  },
}, SAVES);
