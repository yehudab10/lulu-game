// 🍽️ WHAT THERE IS (features/dinner): the front + its door on Ben Yehuda, a whole dinner by finger (plates that empty, a bill that adds up, coins only
// ever go down), Shabbos, no money → dishes, walking out mid-meal; a hurried press doesn't answer a question (core/dialog.js › fresh). SHOT=1 → pictures.
const path = require("path"), os = require("os");
module.exports = {
  name: "dinner", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,abroad,jerusalem,interiors,perks,pins,atmos&abroad=il&town=jerusalem",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room", D = "ctx.dinner.debug"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 60000)) return; await t.frames(20);
    const spot = () => g(`(() => { const s = ctx.foot.spots().map(q => q.label && (typeof q.label === "function" ? q.label() : q.label)).filter(x => /WHAT THERE IS/.test(x || "")); return s[0] || ""; })()`);
    await g(`(() => { const F = ctx.foot.debug.F, o = ${D}.W.out; F.pos.set(o.x, 0, o.z); ${D}.D.force.shut = true; ${D}.D.force.day = 1; return true; })()`); await t.frames(10);
    await g(`(ctx.dinner.enter(), true)`); await t.frames(10); t.check("Shabbos: the door stays shut", await g(`__lulu3d.state === "footRun"`));
    const coins = () => g(`JSON.parse(localStorage.luluSaveV2 || "{}") && ctx.G && (window.__w = window.__w || null, 1)`).then(() => g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`));
    const enter = async () => { await g(`(${D}.D.force.shut = false, ${D}.D.fast = 4, ctx.dinner.enter(), true)`); const ok = await t.until(`${R} && ${R}.ready && ${R}.def.id === "whatThereIs"`, "inside", 60000); await t.frames(15); return ok; };
    if (!await enter()) return;
    const st = () => g(`(() => { const d = ${R} && ${R}.data; return d && d.food ? { dl: ctx.dialogOpen, c: d.course | 0, b: d.bites | 0, s: d.shot, seat: !!d.C, bite: !!d.bite, main: d.food.k("t:main"), egg: d.food.k("t:eggplant"), owe: d.owe, plates: d.food.plates.count, food: d.food.blobs.count, vis: ${R}.lulu.obj.visible } : { out: true }; })()`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`), click = k => t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")][${k}])`);
    const log = { eggs: [], mains: [] };
    /** Play on until stop(state); rows = what she answers. */
    const play = async (rows, stop, max = 420) => { let s; for (let i = 0; i < max; i++) { s = await st(); if (s.out || stop(s)) return s; if (s.c === 1) log.eggs.push(s.egg); if (s.c === 2) log.mains.push(s.main);
      if (s.dl) { const o = await opts(), k = o.findIndex(x => rows.some(r => r.test(x))); if (o.length) { await click(k < 0 ? 0 : k); await t.frames(3); } else await t.tap(0); } else if (s.c && !s.bite && s.s === "seat") await t.tap(0); else await t.frames(5); } return s; };
    const c0 = await coins(); await g(`(${R}.busy = true, ${D}.dinner(${R}, "window").finally(() => { if (${R}) ${R}.busy = false; }), true)`);
    let s = await play([/What is there/], q => q.c === 1 && q.b === 1); t.check("salads on the table, nobody ordered them", s.plates >= 9 && s.food > 60, JSON.stringify(s)); if (process.env.SHOT) await t.page.screenshot({ type: "jpeg", path: path.join(os.tmpdir(), "dinner1.jpg") });
    s = await play([/Savta made/], q => q.c === 2 && q.main < 0.5); t.check("the eggplant went down, to nothing, and came back full", log.eggs.some(x => x > 0.4 && x < 0.6) && log.eggs.includes(0) && log.eggs[log.eggs.length - 1] === 1, log.eggs.join());
    t.check("dinner gets smaller with every bite", log.mains.length > 2 && log.mains.every((x, i) => !i || x <= log.mains[i - 1]), log.mains.map(x => x.toFixed(2)).join());
    s = await play([/bill/], q => q.s === "bill"); t.check("the bill, and what it comes to", s.owe === 25, JSON.stringify(s));
    s = await play([/SMILE/], q => q.owe === 24); t.check("she argues about the smile: 24", s.owe === 24 && await coins() === c0);
    s = await play([/something for/], q => !q.seat); t.check("paid, with a tip; up on her feet, in the picture", await coins() === c0 - 29 && s.vis && !s.owe, `${c0} → ${await coins()}`);
    t.check("fed, and he'll remember", await g(`ctx.perks.has("fed") && ${D}.S.tips === 1 && ${D}.S.n === 1`));
    // broke
    await t.frames(30); await g(`import("/3d/js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 3); return true; })`); await g(`(${R}.busy = true, ${D}.dinner(${R}, "kitchen").finally(() => { if (${R}) ${R}.busy = false; }), true)`);
    s = await play([/bill/, /I'm full/], q => q.b > 3 && !q.seat); t.check("three coins: she washes dishes and owes nothing", await coins() === 3 && await g(`${D}.S.washed === 1`) && !s.owe, JSON.stringify(s));
    // out of the door, he's in it
    await t.frames(30); await g(`(${R}.data.owe = 24, ${R}.leave(), true)`); s = await play([], () => false, 60); t.check("walking out on the bill: dishes, then the street", await coins() === 3 && await g(`${D}.S.washed === 2`));
    if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on Ben Yehuda", 30000)) t.check("in front of the door", await g(`(() => { const p = ctx.foot.pos, o = ${D}.W.out; return Math.hypot(p.x - o.x, p.z - o.z) < 1.5; })()`));
    // a press that hurries the words is not an answer
    const q = await g(`import("/3d/js/core/dialog.js").then(async m => { let got = null; const p = m.choose("Nissim", "Nu?", ["Jerusalem", "Not yet"]).then(i => { got = i; }); const P = { interact: true }; for (let i = 0; i < 400 && !document.querySelector("#dialog .opt"); i++) m.dialogUpdate(0.02, {}); for (let i = 0; i < 60; i++) m.dialogUpdate(0.02, {}); m.closeDialog && m.closeDialog(); await Promise.resolve(); let g2 = null; m.choose("Nissim", "Nu?", ["Jerusalem", "Not yet"]).then(i => { g2 = i; }); m.dialogUpdate(0.06, {}); m.dialogUpdate(0.06, {}); m.dialogUpdate(0.01, P); await Promise.resolve(); const early = g2; for (let i = 0; i < 20; i++) m.dialogUpdate(0.02, {}); m.dialogUpdate(0.01, P); await Promise.resolve(); await Promise.resolve(); return { early, late: g2 }; })`);
    t.check("a press just as the last letter lands doesn't answer; the next one does", q.early == null && q.late === 0, JSON.stringify(q));
  },
};
