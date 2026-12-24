// 📄 The other ways an apartment on paper can go (roadmap 111 · 11, ci/il-sea), with the real Window 4 and the real favors: somebody's name at Kobi's
// door, the seventh floor on nobody's paper and on a real one, and the day the booth is empty and there's a note.
module.exports = {
  name: "onpaperpaths", viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos,telaviv,onpaper,ilhotel,interiors,phone,guys,misrad&abroad=il&town=telaviv",
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.onpaper.debug", W = "__lulu3d.ctx.onpaper.debug", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const at = async (x, z, h) => { await g(`(() => { const w = ${D}.SITE.world(${x}, 0, ${z}), F = ctx.foot.debug.F, h = ${D}.SITE.heading(${h}); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = h; F.h = h; ctx.cam.free.yaw = h; return true; })()`); await t.frames(8); };
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`), day = n => g(`(${D}.G.force.day = "d${n}", true)`);
    // answer the dialogs: click(re) when that choice is up, ✕ through plain lines
    const until = async (re, what) => { for (let i = 0; i < 40; i++) { const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => getComputedStyle(b).visibility === "visible").map(b => b.textContent)`); if (await g(`ctx.dialogOpen`) && o.some(x => re.test(x))) { await t.frames(16); await t.click(re); await t.frames(6); return true; } if (await g(`ctx.dialogOpen`) && !o.length) await t.tap(0); await t.frames(10); } t.check("the choice: " + what, false); return false; };
    const clear = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen || ${D}.G.busy`); i++) { if (await g(`ctx.dialogOpen`) && !(await t.L(`document.querySelectorAll("#dialog .opt").length`))) await t.tap(0); await t.frames(10); } };
    const right = async win => { const x = await t.L(`import("./js/features/onpaper/data.js").then(m => { const p = __lulu3d.${D}.S.p, X = m.EXCUSES[p.asked[p.asked.length - 1]]; return X.o[${win} ? X.a : (X.a + 1) % 3]; })`); return new RegExp("^" + x.slice(0, 14).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.onpaper.here() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "in Tel Aviv, the lot is there", 120000)) return;
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), ${D}.G.force.shut = false, ${D}.G.force.day = "d1", true)`);
    const fresh = async (js, n) => { await g(`(() => { ${D}.S.p = null; const p = ${D}.hole(); p.seed = "test:3"; p.kind = "solid"; p.goneAt = 99; p.price = 3000; p.mine = true; p.day = ""; ${js}; ${D}.rebuild(); return true; })()`); await day(n); await at(6.4, 12, Math.PI); };
    const st = x => g(`${D}.S.p.${x}`);
    // a name
    await fresh("p.f = 1; p.paid = 900", 1); await t.tap(0); await until(/How is it going/, "Kobi, nobody owes her"); await clear();
    await g(`(ctx.guys.met("nissim"), ctx.guys.owe("nissim"), true)`); await t.tap(0); await until(/I know somebody/, "a favor is a choice now"); await until(/Nissim/, "Nissim sent me"); for (let i = 0; i < 20 && !(await g(`${D}.SITE.SITE.rise > 0`)); i++) { await t.tap(0); await t.frames(8); } await t.shot("favor"); await t.frames(120); await clear();
    t.check("he opens for Nissim: a floor and no argument", await st("f") === 2 && await st("asked.length") === 0); t.check("Nissim is owed now", await g(`!ctx.guys.owes("nissim") && !!ctx.guys.debug.S.g.nissim.debt`));
    // the seventh floor, nobody asked
    const last = "p.f = 5; p.paid = 2400"; await fresh(last, 2); await g(`(${D}.G.force.u = 0, true)`); let c0 = await coins(); await t.tap(0); await until(/seventh floor/, "the seventh floor"); await until(/seventh floor/, "yes"); await t.until(`${W}.S.p.extra`, "said", 6000); await t.frames(50); await t.shot("down"); await clear();
    t.check("no paper: it comes down, a fine", await st("extra") === "down" && await coins() === c0 - 480 - 540, String(await coins() - c0)); t.check("the building under it still stands", await g(`${D}.S.p.f === 5 && !!${D}.SITE.SITE.g`));
    await fresh(last, 3); await t.tap(0); await until(/seventh floor/, "again"); await until(/Not today|No|‹/, "no"); await clear(); t.check("he tells her there's a paper for that: it's on Window 4's list", await g(`!!ctx.misrad.debug.S.wants.building`));
    // …and with a real permit, at the same dice
    await g(`ctx.misrad.papers.give("building")`); await fresh(last, 4); c0 = await coins(); await t.tap(0); await until(/seventh floor/, "with the paper"); await until(/real permit/, "a real permit"); await t.frames(20); await clear(); t.check("a real permit: it stays up", await st("extra") === "up" && await coins() === c0 - 480, String(await coins() - c0));
    // the envelope: the hollow column, and he pays her not to have heard it
    await fresh("p.f = 1; p.paid = 900; p.fault = 'in'; " + `${D}.G.knock = null`, 5); const bad = await g(`${D}.R.hollow(${D}.S.p)`), col = await g(`${D}.SITE.AT.cols[${bad}][0]`); await at(col, 6.5, Math.PI); await t.tap(0); t.check("TONK", await t.until(`(${W}.G.knock || { got: {} }).got[${bad}] === "tonk"`, "the hollow one", 4000)); await t.frames(20); c0 = await coins(); const hp = await g(`${D}.R.hushPay(${D}.S.p)`);
    await t.tap(0); await until(new RegExp(hp.toLocaleString("en-US") + " 💰"), "the envelope"); await t.frames(20); await t.shot("envelope"); await clear(); t.check(`the envelope: +${hp} now, a flaw in the wall for later`, await coins() === c0 + hp && await st("hush") === hp && await st("flaws.length") === 1 && await st("fixed") === 0, JSON.stringify([await coins() - c0, await g(`JSON.stringify(${D}.S.p.flaws)`)]));
    t.check("the dentist pays less for it than for a fixed one", await g(`(() => { const p = ${D}.S.p, w = ${D}.R.worth(p, { found: 1 }); return w < ${D}.R.worth(Object.assign({}, p, { flaws: [] }), { found: 0 }); })()`));
    // five minutes
    await fresh("p.f = 2; p.paid = 1000; p.goneAt = 2; p.bank = true", 5); await t.tap(0); await until(/next floor/i, "the floor that isn't coming"); await t.until(`${W}.S.p.gone`, "gone", 6000); await clear(); await t.frames(20); t.check("the booth is empty", await g(`!${D}.SITE.SITE.folk.kobi`)); await t.shot("gone");
    await at(8.6, 9.6, Math.PI); t.check("the note's ✋", /NOTE/.test(await label()), await label()); c0 = await coins(); await t.tap(0); for (let i = 0; i < 40 && await g(`!!(${D}.S.p && ${D}.S.p.gone && ${D}.S.p.mine)`); i++) { const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => getComputedStyle(b).visibility === "visible").length`); if (o) await t.click(/./); else await t.tap(0); await t.frames(12); } await clear();
    const got = await coins() - c0; t.check("the bank's paper pays most of it back, never all", got > 500 && got < 1000, String(got)); t.check("a new hole for next time", await g(`!${D}.S.p || !${D}.S.p.mine`));
    t.check("nothing threw", !(await g(`${D}.G.err`)), await g(`${D}.G.err`));
  },
};
