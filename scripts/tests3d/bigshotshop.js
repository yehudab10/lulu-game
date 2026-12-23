// 🏷️ BUYING THE PLACE THAT ANNOYED HER (features/bigshot/shop.js — ci/bigshot, roadmap 99, landing 3), played on a phone held upright, in LAMP LAMP LAMP:
//   he says something · "What did you say?" · it isn't for sale, how much was she thinking · she walks to the door twice, he comes down twice · a contract, a
//   rule on the wall · the next visits: what comes of the rule, of the contract, the zero · her sign outside · sold back it's a loss, always
const B = require("../lib/bigshot.js");
module.exports = {
  name: "bigshotshop", viewport: { width: 390, height: 844 }, hasTouch: true, query: B.query + ",shops,usables", save2d: B.save2d, save3d: B.save3d,
  async run(t) {
    const H = B.tools(t), g = H.g, D = B.D, R = `__interiors.room`, coins = () => g(`L3.wallet.coins`), ID = "LAMP LAMP LAMP", busy = `${R}.busy`;
    t.check("▶ PLAY → in the world", await H.play()); await g(`(ctx.atmos.debug.time("noon"), 1)`);
    const enter = async () => {
      await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.st && f.st.shop === "${ID}"), p = ctx.foot.pos; p.set(f.door.x + f.nx * 3, 0.02, f.door.z + f.nz * 3); ctx.foot.obj.position.copy(p); return 1; })()`); await t.frames(8);
      await g(`(() => { const F = ctx.storefronts.debug.F, f = F.list.find(f => f.st && f.st.shop === "${ID}"), r = ctx.storefronts.debug.row(f); r.hours = "0-6 0-24"; return ctx.storefronts.enter(f); })()`);
      const ok = await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "in the shop", 30000); await t.frames(10); return ok; };
    const leave = async () => { await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, ${R}.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10); };
    const owner = async () => { await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "owner"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await t.frames(4); }, label = () => g(`(() => { const h = ${R}.hots.find(h => h.id === "owner"); return typeof h.label === "function" ? h.label(${R}) : h.label; })()`);
    const say = re => H.answer(re, busy), over = async () => { for (let i = 0; i < 40 && await g(`!!(${busy}) || ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); } return !(await g(`!!(${busy})`)); };

    // ── the insult ──
    await g(`(${D}.FORCE.rude = false, 1)`); t.check("a shop like any other", await enter()); await t.frames(190); t.check("most days nobody is rude", !/he just said/.test(await label())); await leave();
    await g(`(${D}.FORCE.rude = true, 1)`); await enter(); t.check("today he says something", await t.until(`!!__lulu3d.ctx.bigshot.debug.S.grudge["${ID}"]`, "rude", 20000)); await t.frames(6); await t.shot("rude");
    t.check("✋ What did you say?", /he just said/.test(await label())); const c0 = await coins(); await owner(); await say(/who I am/); await say(/Never mind/); await over(); t.check("…never mind costs nothing, and he's still there tomorrow", (await coins()) === c0 && /about before/.test(await label()));

    // ── the haggle ──
    const p0 = await g(`${D}.asks("${ID}")`), w = await g(`${D}.worth("${ID}")`), max = await g(`${D}.tries("${ID}")`);
    await owner(); await say(/buying this store/); let left = 0; for (let i = 0; i < max; i++) { if (await say(/too much/)) left++; await t.frames(80); } await t.until(`[...document.querySelectorAll("#dialog button")].some(b => /Deal/.test(b.textContent))`, "a price", 20000); await t.shot("haggle");
    t.check(`it isn't for sale: ${p0} (worth ${w}); she turns to the door ${left} times and he comes down`, left === max && await say(/Deal/)); await t.frames(4); const paid = c0 - await coins();
    t.check("…she pays what he came down to", paid > 0 && Math.abs(paid - p0 * Math.pow(0.84, max)) < 25, String(paid));
    t.check("the contract: he stays as he is", await say(/Stay as you are/)); t.check("the rule: whoever's tired sits down", await say(/tired sits/)); await over(); await t.frames(20); await t.shot("mine");
    t.check("it's hers: the rule on the wall, a tired man in the chair", await g(`(() => { const o = ${D}.S.shops["${ID}"]; return !!o && o.rule === "chair" && o.deal === "rude" && !!${R}.data.rule && !!${R}.byId.tired && !${D}.S.grudge["${ID}"]; })()`));
    t.check("the town heard why", await g(`!!ctx.talk.has("bigshotBought")`)); await leave();
    t.check("her sign over the door", await t.until(`!!__lulu3d.ctx.bigshot.debug.SH.signs`, "the sign", 10000)); await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.st && f.st.shop === "${ID}"), p = ctx.foot.pos; p.set(f.door.x + f.nx * 5, 0.02, f.door.z + f.nz * 5); ctx.foot.obj.position.copy(p); window.__y = Math.atan2(-f.nx, -f.nz); return 1; })()`); await H.look(await g(`window.__y`), 0.1); await t.shot("sign");

    // ── what comes of it ──
    await enter(); t.check("the next visit: the man in the chair brought slippers", /bring|Lamp|Boss|Licht/i.test(await label())); await owner(); t.check("…his name is Yosef", await say(/his name/)); await over(); await owner(); await say(/How's my store/); await over(); await leave();
    await enter(); await owner(); t.check("the visit after: the lady with the hat", await say(/one insult/)); await over(); await leave();
    await enter(); await owner(); t.check("…and the books say zero: she frames it", await say(/Frame it/)); await over(); t.check("three chapters, told once, and never a coin from it", await g(`${D}.S.shops["${ID}"].ch === 3`) && (await coins()) === c0 - paid);
    const back = await g(`${D}.backFor("${ID}")`); await owner(); t.check("she sells it back to him, at a loss", await say(/Sell it back/)); await over(); t.check(`…${paid} in, ${back} out`, (await coins()) === c0 - paid + back && back < paid * 0.61 && await g(`!${D}.S.shops["${ID}"]`)); await leave(); await t.frames(40); t.check("the sign is gone", await g(`!${D}.SH.signs`));
    t.check("no way round ever pays: the cheapest she can get it for is more than he gives back", await g(`(() => { let ok = true; for (const id of ctx.storefronts.fronts().map(f => f.st && f.st.shop).filter(Boolean)) if (${D}.canBuy(id)) { const low = ${D}.worth(id) * 1.5 * Math.pow(0.84, 3); if (low * 0.6 >= low || low < 1500) ok = false; } return ok; })()`));
    t.check("the next one costs more: the avenue talks", (await g(`${D}.asks("${ID}")`)) > p0 * 1.15);
    t.check("some things aren't for sale to a girl in a mood", await g(`!${D}.canBuy("SHELF HELP SEFARIM") && !${D}.canBuy("THE NOSH PIT") && !${D}.canBuy("SIT DOWN YOU LOOK TIRED") && ${D}.canBuy("CARPET DIEM")`));

    // ── insulted; and the third way: he's right ──
    await enter(); await t.until(`!!__lulu3d.ctx.bigshot.debug.S.grudge["${ID}"]`, "rude again", 20000); await owner(); await say(/buying this store/); const m2 = await g(`${D}.tries("${ID}")`); for (let i = 0; i <= m2; i++) { await say(/too much/); await t.frames(30); } await over();
    t.check("once too often: it was never for sale. Until tomorrow", await g(`${D}.S.grudge["${ID}"].cold === ${D}.S.played`)); await owner(); await over(); t.check("…he's still insulted", await g(`!${D}.S.shops["${ID}"]`));
    await g(`(${D}.S.played++, 1)`); await owner(); t.check("…or she tells him he's right", await say(/You're right/)); await over(); t.check("nobody ever said that to him", await g(`!${D}.S.grudge["${ID}"]`));
  },
};
