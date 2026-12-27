// 🐴🏀 H-O-R-S-E BY HAND (useit/horse.js + features/ball): with the ball engine on, YOUR SHOT walks her to the spot, she holds ✋ and lets go: in = the other one must
// match it, out = the other one sets. Walked off the shot (○) = still her turn, nothing sent. The other player is played by this test (the same events a page sends).
const { G, QUERY, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js"), HD = `ctx.useit.debug.horse`;
module.exports = Object.assign({
  name: "ballhorse", viewport: { width: 640, height: 360 }, query: QUERY,
  async run(t) {
    const g = t.game, { U, put, label, at, lakewood } = hands(hostPage(t), k => t.key(k)); if (!await lakewood() || !await at()) return;
    // a stand-in for the line: what she sends is kept, what the other one does is emitted
    await t.L(`import("./js/core/ctx.js").then(({ ctx, emit }) => { window.__sent = []; const mp = ctx.mp || (ctx.mp = {}); Object.defineProperty(mp, "connected", { value: true, configurable: true }); Object.defineProperty(mp, "event", { value: (k, d) => { window.__sent.push(Object.assign({ k }, d)); return true; }, configurable: true }); window.__in = d => emit("mp:event", { k: "horse", d: Object.assign({ u: "other", t: ctx.town.id }, d) }); return true; })`);
    await put(5.2, 1.5, 5.2, -0.3); await g(`(${HD}.HZ.open = { u: ${HD}.ME, mine: true, gid: "gx", until: ctx.time + 30, name: "Lulu" }, window.__in({ op: "join", gid: "gx", name: "Shprintza" }), true)`); await t.frames(4);
    t.check("the game's on, her shot first", (await label()) === "🏀 YOUR SHOT", String(await label()));
    const shot = async (e, cut) => { await t.key("e"); if (!await U(`${G}.sh && ${G}.sh.phase === "walk"`, "she walks to the spot, ball in hand", 8000)) return; await t.frames(60); const d = await g(`(() => { const s = ${G}.sh; const l = ctx.ball.debug.game.local(ctx.foot.pos.x, ctx.foot.pos.z, {}); return Math.hypot(l.x - s.at.x, l.z - s.at.z); })()`); if (cut) { const k = cut === "walk" ? "w" : "Backspace"; await t.page.keyboard.down(k); await U(`!${G}.sh`, "she walks off the shot", 8000); await t.page.keyboard.up(k); return d; } await g(`(${G}.force.e = ${e}, true)`); await t.key("e"); await U(`!${G}.sh`, "shot, landed", 20000); return d; };
    const st = () => g(`JSON.stringify([${HD}.HZ.g.phase, ${HD}.HZ.g.setter, ${HD}.HZ.g.letters, ${HD}.HZ.g.n])`), n = () => g(`window.__sent.filter(q => q.op === "shot").length`);
    await shot(0, true); t.check("○ before the shot: nothing sent, still her turn", await n() === 0 && await st() === `["set",0,[0,0],0]` && await U(`(p => p && p.label === "🏀 YOUR SHOT")(ctx.foot.debug.interactables())`, "her ✋ again", 5000), await st());
    await shot(0, "walk"); t.check("the stick walks her off it too (a finger has no other way out): nothing sent, still her turn", await n() === 0 && await st() === `["set",0,[0,0],0]` && await U(`(p => p && p.label === "🏀 YOUR SHOT")(ctx.foot.debug.interactables())`, "her ✋ again after walking off", 5000), await st());
    const d = await shot(0); t.check(`from the turn's spot (${d.toFixed(2)} m off), in the green: in, the other one must match it`, d < 0.3 && await n() === 1 && await st() === `["match",0,[0,0],1]`, await st());
    await g(`(window.__in({ op: "shot", gid: ${HD}.HZ.g.id, n: 1, made: false }), true)`); await t.frames(70); t.check("the other one misses: a letter, she sets from the next spot", await st() === `["set",0,[0,1],2]`, await st());
    await shot(-6); t.check("let go far too early: out, the other one sets now", await n() === 2 && await st() === `["set",1,[0,1],3]`, await st());
  },
}, SAVES);
