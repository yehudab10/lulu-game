// 🛍️ THE NEW CLOTHES IN THE SHOPS (ci/outfits): the racks' chips (a finger, L1 / R1), what's new first, a whole outfit tried on and bought together at an honest price, what others would be sent meanwhile,
// her own clothes back on every way out, the closet's named looks: on a phone held upright (320 and 390), sideways, and a computer.
module.exports = {
  name: "outfitsshop", viewport: { width: 390, height: 844 }, query: "&enable=foot,interiors,shops,clothes,decor,garage&newlulu=1",
  save2d: { totalCoins: 5000 }, save3d: { f: { meta: { tutorialDone: true }, clothes: { owned: ["mj_jeans", "lk_blouse", "mw_tennis"], wear: {}, saved: [{ top: "lk_blouse", skirt: "mw_tennis" }] } } },
  async run(t) {
    const g = t.game, coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), rt = `__interiors.room`;
    const run = code => g(`(() => { const rt = ${rt}, D = ctx.clothes.debug.shop, P = id => ctx.clothes.pieces.find(p => p.id === id), o = rt.lulu.obj.position; rt.use({ id: "test", x: o.x, z: o.z + 1, action: () => { ${code}; } }); return true; })()`);
    const idle = what => t.until(`!__lulu3d.ctx.dialogOpen && !${rt}.busy && !${rt}.mode`, what, 20000), card = () => t.until(`__lulu3d.H.screenOpen() && !!document.querySelector("#screenCard .sp")`, "the card", 15000);
    const shows = `[...document.querySelectorAll("#screenCard .dp-opt")].filter(b => b.style.display !== "none").map(b => b.dataset.opt)`, sent = () => g(`ctx.clothes.decode(ctx.clothes.encode(ctx.clothes.shown()))`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "starts", 60000)) return;
    const enter = async id => { await g(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), ctx.clothes.enterAs("${id}", { exit: () => L3.setState("playing") }), true)`); const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors && ${rt} && ${rt}.ready`, "inside " + id, 60000); await t.frames(12); return ok; };
    if (!await enter("midwood")) return;
    // ── the racks ──
    const racks = await g(`${rt}.hots.filter(h => ["rackA", "rackB", "table", "mannequin"].includes(h.id)).map(h => h.label)`); t.check("three racks and the whole outfits", racks.length === 4 && racks.some(l => /Whole outfits \(8\)/.test(l)), racks.join(" | "));
    const open = id => g(`(${rt}.use(${rt}.hots.find(h => h.id === "${id}")), true)`);
    await open("rackB"); if (!await card()) return; await t.frames(10);
    // (a phone: seven at a time and More ›, so she is seen above the card; round again to the first page. On a big screen all of them, no More)
    const vis = `[...document.querySelectorAll("#screenCard .dp-opt")].filter(b => b.offsetParent).map(b => b.dataset.opt)`, p1 = await t.L(vis), seen = new Set(p1); let pg = 0; for (; pg < 4; pg++) { await t.L(`document.querySelector("#screenCard .dp-more").click()`); await t.frames(4); const q = await t.L(vis); if (q[0] === p1[0]) break; q.forEach(x => seen.add(x)); }
    t.check("a phone: seven at a time, More › goes on to the rest and round again, the first of a page under her thumb", p1.length === 7 && pg === 2 && seen.size === 15 && await t.L(`document.querySelector("#screenCard .dp-opt.focus").dataset.opt`) === p1[0], JSON.stringify([p1.length, pg, seen.size]));
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(10); t.check("a big screen: the whole rack, no More", (await t.L(vis)).length === 15 && await t.L(`!document.querySelector("#screenCard .dp-more").offsetParent`)); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
    const all = await t.L(shows), chips = await t.L(`[...document.querySelectorAll("[data-spf]")].map(b => b.dataset.spf)`);
    t.check("a rack: chips for what hangs there, the new things first", chips.join() === "all,new,pants,skirts,shoes" && /^mj_/.test(all[0]) && all.length === 15, chips.join() + " · " + all.join());
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1280, 720]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      const q = await t.L(`(() => { const c = document.querySelector("#screenCard").getBoundingClientRect(), f = [...document.querySelectorAll("[data-spf]")], r = f.map(b => b.getBoundingClientRect()), m = [...document.querySelectorAll("#screenCard .menu .btn")].filter(b => b.style.display !== "none").map(b => b.getBoundingClientRect()); return { card: [c.left, c.top, c.right, c.bottom].map(Math.round), chipH: Math.min(...r.map(b => b.height)), chipIn: r[0].left >= c.left && r[0].top >= c.top && r[0].bottom <= c.bottom, menu: m.every(b => b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 && b.top >= 0), over: document.documentElement.scrollWidth - innerWidth, big: (() => { const e = document.querySelector("#screenCard .dp-opt.focus").getBoundingClientRect(); return e.width; })() }; })()`);
      t.check(`${w} × ${h}: the card is on the screen, the chips and the buttons in reach`, q.card[0] >= 0 && q.card[2] <= w && q.card[3] <= h + 1 && q.chipH >= 24 && q.chipIn && q.menu && q.over <= 0 && q.big > 60, JSON.stringify(q)); await t.shot(`rack-${w}`);
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
    await t.L(`document.querySelector('[data-spf="pants"]').click()`); await t.frames(4); const pants = await t.L(shows); t.check("👖 Pants: only those, the first one under her thumb", pants.join() === "mj_jeans,mj_wide,mj_trousers,mj_overalls,mj_joggers" && await t.L(`document.querySelector("#screenCard .dp-opt.focus").dataset.opt`) === "mj_jeans", pants.join());
    await t.tap(5); await t.frames(4); const r1 = await t.L(shows); t.check("R1 on a controller: the next chip", r1.length === 6 && r1.includes("mj_kilt"), r1.join()); await t.tap(4); await t.frames(4); await t.tap(4); await t.frames(4); t.check("…L1: back past it", (await t.L(shows)).every(id => /^mj_/.test(id)), "");
    await t.click(/^Done/); await idle("put away");
    // ── a whole outfit: she owns the jeans ──
    await open("mannequin"); if (!await card()) return; await t.frames(8);
    const W0 = await coins(), price = await t.L(`document.querySelector('#screenCard [data-opt="bagel"] em').textContent`), parts = await g(`["mj_tee", "mj_hightops", "mj_cap"].reduce((s, id) => s + ctx.clothes.pieces.find(p => p.id === id).price, 0)`);
    t.check("🥯 the whole outfit costs what she doesn't have yet of it, not a coin more", +price.replace(/\D/g, "") === parts, `${price} · ${parts}`); await t.shot("looks");
    await t.L(`document.querySelector('#screenCard [data-opt="bagel"]').click()`); await t.frames(3); await t.L(`(() => { const b = document.querySelector('#screenCard .btn[data-spbtn="try"]'); if (b) b.click(); })()`);
    if (!await t.until(`__lulu3d.ctx.dialogOpen`, "in front of the mirror", 25000)) return; await t.frames(60);
    const on = await g(`${rt}.lulu.obj.userData.doll.look.parts.map(p => p[0])`); t.check("all of it is on her: the tee, the jeans, the high-tops, the cap", ["tee", "jeans", "hightops", "ballcap"].every(s => on.includes(s)), on.join());
    let s = await sent(); t.check("…others are sent that, and nothing is saved or paid", s.top === "mj_tee" && s.skirt === "mj_jeans" && s.acc === "mj_cap" && await coins() === W0 && await g(`JSON.stringify(ctx.clothes.current()) === "{}"`), JSON.stringify(s)); await t.shot("tryon");
    t.check("…alone in the shop nobody asks her to step out", !(await t.L(`[...document.querySelectorAll("#dialog button")].some(b => /Step out/.test(b.textContent))`)));
    await t.click(/Take it off/); await idle("off again"); s = await sent(); t.check("taken off: her own again, on her and for the others", Object.keys(s).length === 0 && (await g(`${rt}.lulu.obj.userData.doll.look.parts.map(p => p[0])`)).includes("aline"), JSON.stringify(s));
    await run(`return D.buyAtCounter(rt, D.looksOf("midwood").find(l => l.id === "bagel").pieces.map(P), true)`); if (!await t.until(`__lulu3d.ctx.dialogOpen`, "put it on now?", 25000)) return; await t.frames(60);
    t.check("bought together: the coins go down once, by that price; all of it is hers", await coins() === W0 - parts && await g(`["mj_tee", "mj_jeans", "mj_hightops", "mj_cap"].every(ctx.clothes.owns)`), `${W0} → ${await coins()}`);
    await t.click(/Put it on/); await idle("dressed"); t.check("…and on", await g(`ctx.clothes.current().top === "mj_tee" && ctx.clothes.current().skirt === "mj_jeans"`));
    // a skirt under a dress can't be seen: trying one takes the dress off; a coat never hides what she tries
    const wo = await g(`(() => { const W = ctx.clothes.debug.shop.withOn, P = id => ctx.clothes.pieces.find(p => p.id === id); return [W({ top: "mj_teedress" }, [P("mj_kilt")]), W({ outer: "lk_coat", top: "lk_blouse" }, [P("mj_tee")]), W({ outer: "mj_denimjacket", acc: "mj_cap" }, [P("mj_tee")])]; })()`);
    t.check("trying a kilt on takes a dress off, a closed coat never hides what she tries, a jacket stays", !wo[0].top && wo[0].skirt === "mj_kilt" && !wo[1].outer && wo[2].outer === "mj_denimjacket", JSON.stringify(wo));
    // too dear: nothing is bought, not half of it
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 700); return true; })`); const W1 = await coins();
    await run(`return D.buyAtCounter(rt, D.looksOf("midwood").find(l => l.id === "office").pieces.map(P), false)`); await idle("no sale"); t.check("700 coins and an outfit for more: no sale, and not half of it either", await coins() === W1 && await g(`!["mj_ribtee", "mj_trousers", "mj_blazer"].some(ctx.clothes.owns)`), `${W1} → ${await coins()}`);
    // she walks out in the middle of it
    await run(`return D.tryOn(rt, P("mj_hoodie"))`); await t.until(`__lulu3d.ctx.dialogOpen`, "trying the hoodie", 25000); await g(`(${rt}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 30000); s = await sent(); t.check("out of the door in the middle of trying on: she leaves in her own", s.top === "mj_tee" && await g(`ctx.clothes.current().top === "mj_tee"`), JSON.stringify(s));
    // ── the closet ──
    await g(`(ctx.decor && ctx.decor.enter && (ctx.foot.active || ctx.foot.start("parked", { noIntro: true }), true))`); await t.until(`__lulu3d.ctx.interiors.luluHome && (__lulu3d.ctx.interiors.luluHome.warm && __lulu3d.ctx.interiors.luluHome.warm(), __lulu3d.ctx.interiors.luluHome.ready())`, "home warmed", 60000); await g(`(ctx.interiors.luluHome.enter({ exit: () => L3.setState("playing") }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && ${rt} && ${rt}.ready && ${rt}.def.id === "luluHome"`, "home", 60000)) return; await t.frames(10);
    await run(`return ctx.clothes.debug.closet.openCloset(rt)`); if (!await card()) return; await t.frames(20); await t.shot("closet0");
    const cl = await t.L(`({ saved: JSON.stringify(__lulu3d.ctx.clothes.debug.S), chips: [...document.querySelectorAll("[data-spf]")].map(b => b.dataset.spf), name: (document.querySelector('#screenCard [data-opt="look0"] b') || {}).textContent, opts: [...document.querySelectorAll('#screenCard .dp-opt')].map(b => b.dataset.opt) })`); t.check("the closet: her looks and a chip a kind; an old save's look has its old name", cl.chips[1] === "saved" && cl.chips.includes("pants") && cl.name === "Look 1", JSON.stringify(cl));
    await t.L(`document.querySelector('[data-opt="mw_tennis"]').click()`); await t.frames(3); await t.click(/Save look/); await t.frames(3); const nm = await g(`ctx.clothes.debug.S.saved.map(q => q.nm)`); t.check("a look saved now has a name of its own", nm.length === 2 && !!nm[1], JSON.stringify(nm)); await t.shot("closet");
    await t.click(/^Done/); await idle("closed"); await run(`return ctx.clothes.debug.closet.openCloset(rt)`); await card(); await t.frames(15);
    await t.L(`__lulu3d.H.setFocus(document.querySelector('[data-opt="look0"]'))`); await t.frames(6); t.check("moving onto a look shows it on her", (await g(`${rt}.lulu.obj.userData.doll.look.parts.map(p => p[0])`)).includes("tennis"));
    await t.click(/✏️|Name/); await t.frames(4); const n2 = await g(`ctx.clothes.debug.S.saved[0].nm`), shown = await t.L(`document.querySelector('[data-opt="look0"] b').textContent`); t.check("✏️ gives it a name", !!n2 && shown === n2, n2 + " · " + shown);
    await t.L(`document.querySelector('[data-opt="look0"]').click()`); await idle("dressed at the closet"); t.check("one tap wears it", await g(`ctx.clothes.current().skirt === "mw_tennis" && ctx.clothes.current().top === "lk_blouse"`), JSON.stringify(await g(`ctx.clothes.current()`)));
    await run(`return ctx.clothes.debug.closet.openCloset(rt)`); await card(); await t.frames(15); await t.L(`__lulu3d.H.setFocus(document.querySelector('[data-opt="look1"]'))`); await t.frames(5); await t.click(/Forget/); await t.frames(30); t.check("🗑️ forgets one", await g(`ctx.clothes.debug.S.saved.length`) === 1); await t.click(/^Done/);
  },
};
