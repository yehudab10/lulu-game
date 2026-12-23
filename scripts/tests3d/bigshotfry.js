// 🍟 A WHOLE RESTAURANT FOR ONE FRENCH FRY (features/bigshot/fry.js — ci/bigshot, roadmap 99, landing 2), played on a phone held upright:
//   the end of the pizza shop's line → "Do you know who I am?" ("No.") · a price, a haggle · everybody outside, at the window · the man on his break ·
//   Chef Anshel · the lid, two bites · nu? · the way out — and the shop is a shop again · waiting in the line is free · too poor: the end of the line is there
const B = require("../lib/bigshot.js");
module.exports = {
  name: "bigshotfry", viewport: { width: 390, height: 844 }, hasTouch: true, query: B.query + ",shops,usables", save2d: B.save2d, save3d: B.save3d,
  async run(t) {
    const H = B.tools(t), g = H.g, D = B.D, sc = `${D}.FRY.sc`, coins = () => g(`L3.wallet.coins`), R = `__interiors.room`;
    t.check("▶ PLAY → in the world", await H.play()); await g(`(ctx.atmos.debug.time("night"), 1)`); await g(`${D}.hire("berish")`);
    await g(`(() => { const b = ctx.town.spot("pizza"), f = ctx.foot.pos; f.set(b.x + b.nx * 3, 0.02, b.z + b.nz * 3); ctx.foot.obj.position.copy(f); return 1; })()`); await t.frames(6);
    await g(`(ctx.shops.debug.rooms.enterShop("pizza"), 1)`); t.check("the pizza shop", await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "pizza", 30000)); await t.frames(20);
    const start = async () => { await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "bigshotLine"); r.lulu.obj.position.set(h.x, 0, h.z); return 1; })()`); await t.frames(3); const ok = await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "bigshotLine"); if (r.busy || (h.enabled && !h.enabled())) return false; r.use(h); return true; })()`); await t.frames(3); return ok; };
    const say = re => H.answer(re, sc), out = async () => { for (let i = 0; i < 60 && await g(`!!${sc}`); i++) { await t.tap(0); await t.frames(8); } await t.frames(20); return !(await g(`!!${sc}`)); };

    // ── the honest way: the line ──
    const c0 = await coins(); t.check("✋ the end of the line", await start()); await say(/I'll wait/); t.check("she waits: it's free, it's long, and it's remembered", await out() && (await coins()) === c0 && await g(`${D}.LOG.some(l => l.ev === "waited")`));

    // ── "Do you know who I am?" ──
    await start(); await say(/know who/); t.check("…nobody does; the man behind the counter knows her car", await say(/whole place/)); await say(/\?$/);
    t.check("he comes down when she asks", await say(/Let them watch/)); await t.frames(4); t.check("700 for the evening", (await coins()) === c0 - 700, String(c0 - await coins()));
    t.check("she tells them herself: slices to go", await say(/Slices to go/)); await t.frames(30); await t.shot("out"); await say(/Fifty/);
    for (let i = 0; i < 40 && !(await g(`!!(${sc} && ${sc}.sat)`)); i++) { await t.tap(0); await t.frames(8); } await t.frames(24); await t.shot("table");
    const st = await g(`(() => { const s = ${sc}, r = ${R}; return { out: s.out.length, behind: s.out.every(id => r.byId[id].p.obj.position.z > 3.6 || s.men.has(id)), window: s.W.visible, table: s.G.visible, man: s.man, face: r.byId.win0.p.obj.position.z }; })()`);
    t.check("a white table, and eight people at the glass", st.out === 8 && st.behind && st.window && st.table && st.man === "go", JSON.stringify(st));
    const inPic = await g(`(() => { const c = ${R}.set.camera; c.updateMatrixWorld(); const at = (o, y) => { const v = c.position.clone().set(o.x, y, o.z).project(c); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1; }; return [at(${R}.lulu.obj.position, 1.1), ${sc}.out.filter(id => at(${R}.byId[id].p.obj.position, 1.4)).length]; })()`);
    t.check("…her and at least three of them in the picture", inPic[0] && inPic[1] >= 3, inPic.join());
    t.check("Chef Anshel, from Paris, New Jersey", await say(/What else/)); t.check("one potato, one way, one fry", await say(/ONE way/));
    for (let i = 0; i < 40 && (await g(`${sc}.shot`)) !== "window"; i++) { await t.tap(0); await t.frames(8); } await t.frames(20); t.check("the news goes down the window", await g(`${sc}.shot === "window" && !${R}.lulu.obj.visible`));
    for (let i = 0; i < 60 && !(await g(`!!${R}.mode`)); i++) { await t.tap(0); await t.frames(8); } t.check("dinner is served, under a silver lid", await g(`!!${R}.mode && ${sc}.lid.visible && /Lift/.test(${R}.mode.prompt())`));
    await t.tap(0); await t.frames(40); t.check("✋ the lid is off: one fry", await g(`!${sc}.lid.visible && ${sc}.fry.scale.z === 1`)); await t.shot("fry"); await t.tap(0); await t.frames(56); t.check("✋ a bite: half a fry", await g(`${sc}.fry.scale.z < 0.6`)); await t.frames(44); await t.tap(0); await t.frames(60);
    t.check("nu? it's a little cold", await say(/cold/)); const c1 = await coins(); t.check("the way out: pizza for the whole window", await say(/whole window/)); t.check("…120, and it ends", await out() && (await coins()) === c1 - 120);
    const after = await g(`(() => { const r = ${R}; return { people: r.people.map(p => p.id).filter(x => !/bigshot/.test(x)).join(), home: ["line0", "line1", "line2"].every(id => Math.hypot(r.byId[id].p.obj.position.x - r.byId[id].home.x, r.byId[id].p.obj.position.z - r.byId[id].home.z) < 0.05), cam: !r.camFn && !r.luluPose && !r.busy, vis: r.lulu.obj.visible, extra: r.set.scene.children.length }; })()`);
    t.check("a pizza shop again: the line in its line, she's on her feet, nothing left behind", after.people === "server,line0,line1,line2,eater" && after.home && after.cam && after.vis, JSON.stringify(after)); await t.shot("after");
    t.check("the town heard", await g(`!!ctx.talk.has("bigshotFryPizza")`));

    // ── again: he knows what she pays; and she can change her mind at every door ──
    await start(); await say(/know who/); await say(/whole place/); t.check("the second evening costs more", await t.until(`/1,130/.test(document.querySelector("#dialog").innerText)`, "the price", 20000)); const c2 = await coins(); await say(/get in line/); t.check("‹ and no is no", await out() && (await coins()) === c2);
    await g(`(L3.wallet.spend(L3.wallet.coins - 300), 1)`); await start(); await say(/know who/); await say(/whole place/); await say(/Done/); t.check("300 in her pocket: the end of the line is over there", await out() && (await coins()) === 300);
    await g(`(${D}.FORCE.holy = true, 1)`); t.check("not on Shabbos", !(await start())); await g(`(${D}.FORCE.holy = false, 1)`);
    // (she leaves in the middle: nothing hangs, nothing follows her out)
    await g(`(L3.wallet.add(5000), 1)`); await start(); await say(/know who/); await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, ${R}.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(20); t.check("she walks out in the middle: it's over", await g(`!${sc}`));
  },
};
