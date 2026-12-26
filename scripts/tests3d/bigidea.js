// 📐 THE BIG IDEA, played (features/bigidea — ci/bigidea, roadmap 88, step 1): ideas that need no building.
//   • 📱 › My stuff › The big idea → Have a new idea → the sentence, who's for it, who's against it, a price, DO IT
//   • tap a word → cards → the sentence is still a sentence; 🎲 gives another; by a controller only, too
//   • a nobody freezes the rents: she pays, the fights come, she answers each of the four ways; it ends
//   • the mayor uses the town's money (never her coins); a big spender opens a shop that pays back slowly
//   • the town's numbers move, second effects come by themselves; nothing runs while she has nothing going
//   • ?bigidea=0 and Dina's mode: nothing · --shots: the screen upright, sideways, on a TV
const Q = "&enable=town,foot,homes,phone,clothes,cityhall,careers,power,react,bigidea";
module.exports = {
  name: "bigidea",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S";
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const text = () => g(`(document.querySelector(".bi-card") || {}).innerText || ""`);
    const tap = sel => g(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`);
    const shots = async (name, sizes = [[390, 844], [844, 390], [1920, 1080]]) => {
      for (const [w, h] of sizes) { await t.page.setViewportSize({ width: w, height: h }); await g(`(document.body.classList.toggle("tv", ${w} > 1500), true)`); await t.frames(8); await t.shot(`${name}-${w}x${h}`); }
      await g(`(document.body.classList.remove("tv"), true)`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("nothing to open on the title", await g(`ctx.bigidea.open()`) === false);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);

    // ── the phone's one row → the sentence ──
    await g(`(ctx.phone.openPhone("mine", { pin: "bigidea" }), true)`); await t.frames(10);
    t.check("📱 My stuff has the row; one button", await g(`!!document.querySelector("#biNew")`), (await g(`(document.querySelector("#lpApp") || {}).innerText`) || "").slice(0, 200));
    await t.shot("phone-row");
    await tap("#biNew"); await t.frames(8);
    t.check("a whole sentence is there, with a price and DO IT; the game waits", await g(`!!document.querySelector(".bi-say") && !!document.querySelector("#biGo") && ctx.paused === true`), await text());
    { const c = await coins(); for (let k = 0; k < 8; k++) { await t.tap(0); await t.frames(3); }
      t.check("pressing on and on as it opens (the end of a talk) starts nothing and costs nothing", await coins() === c && await g(`ctx.bigidea.going().length === 0`));
      await g(`(ctx.bigidea.debug.SC.close(), ctx.bigidea.open(), true)`); await t.frames(5); }
    t.check("somebody for it and somebody against it, with a line each", await g(`document.querySelectorAll(".bi-side.yes .bi-v").length >= 1 && document.querySelectorAll(".bi-side.no .bi-v").length >= 1`));

    // ── words and cards ──
    const say = () => g(`document.querySelector(".bi-say").textContent`);
    let same = true;
    for (const slot of ["do", "what", "where", "how"]) {
      await tap("#biW_" + slot); await t.frames(3);
      const n = await g(`document.querySelectorAll(".bi-c").length`); if (!(n >= 1 && n <= 6)) same = false;
      if (slot === "do" || slot === "how") await shots("cards-" + slot, [[390, 844], [844, 390]]);
      await g(`(() => { const L = [...document.querySelectorAll(".bi-c:not(.cur)")]; (L[0] || document.querySelector(".bi-c")).click(); return true; })()`); await t.frames(3);
      if (!/^I'm going to .+\.$/.test(await say())) same = false;
    }
    t.check("tap a word → up to six cards → still a sentence, all four words", same, await say());
    const s0 = await say(); await tap("#biDice"); await t.frames(3);
    t.check("🎲 another idea altogether", (await say()) !== s0);

    // ── a nobody freezes the rents ──
    const set = (d, w, p, h, opts = {}) => g(`(${B}.SC.V.idea = { v: 1, seed: 77, do: "${d}", what: "${w}", where: "${p}", how: "${h}", opts: ${JSON.stringify(opts)} }, ${B}.SC.V.slot = "biX", ${B}.SC.V.fixed = "midwood", true)`);
    const show = async () => { await g(`(document.querySelector("#biW_do").click(), true)`); await t.frames(2); await tap("#biBack"); await t.frames(3); };
    await set("freeze", "rents", "midwood", "own"); await show();
    t.check("freeze the rents in Midwood with her own money", /freeze the rents in Midwood and I'll pay the difference myself/.test(await say()), await say());
    await shots("sentence");
    const c0 = await coins(), price = await g(`ctx.bigidea.ideas.price(${B}.SC.V.idea, ${E}.world("midwood")).hers`);
    await tap("#biGo"); await t.frames(5);
    t.check(`DO IT: ${price} coins, once`, price > 0 && (await coins()) === c0 - price && await g(`${S}.runs.length === 1 && ${S}.runs[0].st === "on"`), String(c0 - await coins()));
    await tap("#biOk"); await t.frames(5);
    t.check("back in the game, not paused", await g(`!ctx.paused && !document.querySelector(".screen:not(.hidden) .bi-card")`));

    // ── they fight; she answers ──
    await g(`(${S}.runs[0].fights = [ { who: "landlords", name: "Mendel Brick", k: "lawsuit", at: 1, left: 5, push: 4, on: 0 }, { who: "kids", name: "Ezzy", k: "chalk", at: 1, left: 2, push: 1, on: 0 } ], ${S}.runs[0].up = 60, ${S}.runs[0].t = 0.2, true)`);
    await t.until(`__lulu3d.ctx.bigidea.debug.E.needsHer() === 2`, "the first answers come while she plays", 20000);
    t.check("Ima texts her that somebody's fighting it", /start/.test(await g(`${S}.runs[0].told || ""`)));
    t.check("the fights came by themselves, on the game's own time", await g(`${S}.runs[0].b === 1`));
    await g(`(ctx.phone.openPhone("mine", { pin: "bigidea" }), true)`); await t.frames(8);
    t.check("the 📱 row says people are fighting it", /fighting it/.test(await g(`document.querySelector("#lpApp").innerText`) || ""));
    await tap("[data-run]"); await t.frames(8);
    t.check("each one shows a face, what they did and ways to answer", await g(`document.querySelectorAll(".bi-ways").length === 2 && document.querySelectorAll(".bi-a").length >= 6`), await text());
    await shots("fights");
    await g(`(${E}.FORCE.roll = 0.999, true)`); await tap("#biA_landlords_lean"); await t.frames(4);
    t.check("leaning on him goes wrong: he says so, and he pushes harder", await g(`${S}.runs[0].fights[0].push > 4 && ${S}.runs[0].fights[0].left > 4 && document.querySelector(".bi-b").innerText.length > 20`), await text());
    await shots("answered", [[390, 844]]);
    const c1 = await coins(); await g(`(${E}.FORCE.roll = 0, true)`); await tap("#biA_landlords_pay"); await t.frames(4);
    t.check("paying him works: coins gone, he's done", (await coins()) < c1 && await g(`${S}.runs[0].fights[0].left === 0`));
    await tap("#biA_kids_change"); await t.frames(4);
    t.check("halfway: one word of the sentence changes and it's still legal", await g(`ctx.bigidea.ideas.check(${S}.runs[0].idea) === "" && ${S}.runs[0].fights[1].left === 0`), await g(`document.querySelector(".bi-say").textContent`));
    await tap("#biOk"); await t.frames(4);
    await g(`(${S}.runs[0].t = 0.1, true)`); await t.until(`__lulu3d.ctx.bigidea.debug.S.runs[0].st === "stands"`, "nobody fights it any more: it stands", 20000);

    t.check("the paper prints it and the street talks about it", /RENTS/.test(await g(`${B}.TIES.headline(${S}.runs[0])`)) && await g(`(() => { for (let k = 0; k < 20; k++) if (${B}.TIES.streetLine().length > 10) return true; return false; })()`), await g(`${B}.TIES.headline(${S}.runs[0])`));

    t.check("the kids can't be paid or leaned on; her row works out the same run", await g(`(() => { const r = ${S}.runs[0], x = ctx.bigidea.ideas.replay(${E}.rowOf(r)); return !document.querySelector("#biA_kids_pay, #biA_kids_lean") && !!x && x.id === r.id; })()`));

    // ── the town remembers ──
    const m0 = await coins();
    await g(`(${E}.calmBeat(), ${E}.calmBeat(), true)`);
    t.check("the rents move down, and it costs her every morning and evening", await g(`ctx.bigidea.town("midwood").rents < 0`) && (await coins()) < m0, JSON.stringify(await g(`ctx.bigidea.town("midwood")`)));

    // ── the mayor ──
    await g(`(${E}.FORCE.world = { mayor: "midwood", rung: 2 }, ctx.bigidea.open({ how: "town" }), true)`); await t.frames(6);
    await set("fund", "grocery", "mw_j", "town"); await show();
    t.check("the mayor funds a grocery with the town's money", /fund a grocery store on Avenue J with the town's money\.$/.test(await say()), await say());
    const m1 = await coins(), p1 = await g(`${E}.purse("midwood")`); await tap("#biGo"); await t.frames(4);
    t.check("the town's purse pays, not hers", (await coins()) === m1 && await g(`${E}.purse("midwood")`) < p1);
    await tap("#biOk"); await t.frames(3);
    await g(`(${E}.FORCE.world = null, true)`);

    // ── a shop of hers ──
    await g(`(ctx.bigidea.open(), true)`); await t.frames(5); await set("open", "pickleshop", "mw_m", "own"); await show(); await tap("#biGo"); await t.frames(3); await tap("#biOk"); await t.frames(3);
    await g(`(() => { const r = ${S}.runs[0]; r.paid = 2400; r.fights.forEach(f => f.left = 0); r.b = 9; r.up = 90; ${E}.beatRun(r); return true; })()`);
    const m2 = await coins(), was = await g(`${S}.till || 0`); await g(`(${E}.calmBeat(), true)`);
    t.check("her shop stands and pays back slowly", await g(`${S}.runs.some(r => r.st === "stands" && r.idea.do === "open")`) && await g(`${S}.till`) > was && await g(`${S}.till`) - was < 30, String(await coins() - m2));

    // ── with features/works there (a stand-in): it raises the ride; its own box is the money ──
    await g(`(ctx.__w = ctx.works, ctx.__log = [], Object.defineProperty(ctx, "works", { configurable: true, writable: true, value: { on: true, lots: t => t === "coney" ? [{ id: "coney:extra", town: "coney", kinds: ["ride"], free: !ctx.__log.length }] : [], raise: (i, l, o) => { ctx.__log.push([i.what, l, o.paid]); return l; }, paper: () => {}, remove: id => ctx.__log.push(["gone", id]), down: id => ctx.__log.push(["gone", id]), lose: () => {}, waiting: () => false } }), true)`);
    const ride = `{ v: 1, seed: 9, do: "build", what: "slowride", where: "coney:extra", how: "backers", opts: {} }`;
    t.check("a ride can be built where there's a lot for it, a tower can't, paint can't", await g(`${E}.why(${ride}) === "" && ${E}.can({ do: "build", what: "tower", where: "coney:extra" }) === false && ${E}.can({ do: "paint", what: "bench", where: "mw_j" }) === false`), await g(`${E}.why(${ride})`));
    const c4 = await coins(), n4 = await g(`${S}.runs.length`);
    await g(`(() => { const w = ctx.works, r = w.raise; w.raise = () => null; const x = ${E}.begin(${ride}); w.raise = r; return x === null; })()`);
    t.check("the lot goes in the same second: every coin back, nothing started", (await coins()) === c4 && await g(`${S}.runs.length`) === n4);
    const m3 = await g(`(() => { const r = ${E}.begin(${ride}); return r && r.site === "coney:extra" && ctx.__log[0][2] === r.paid && r.paid > 0; })()`);
    t.check("she pays, features/works raises it for what she paid; the lot is taken", m3 && await g(`${E}.why(Object.assign(${ride}, { what: "spinner" })) !== ""`));
    await g(`(${E}.stop(${S}.runs[0]), ctx.works = ctx.__w, true)`);
    t.check("called off: it comes down", await g(`ctx.__log.some(x => x[0] === "gone")`));

    // ── only a controller ──
    await g(`(ctx.bigidea.open(), true)`); await t.frames(5);
    const pad = async b => { await t.tap(b); await t.frames(3); };
    for (let k = 0; k < 9 && !await g(`!!document.querySelector(".bi-w.focus")`); k++) await pad(12);
    t.check("the stick finds a word", await g(`!!document.querySelector(".bi-w.focus")`), await g(`(document.querySelector(".bi-card .focus") || {}).id`));
    await pad(1);
    t.check("○ closes it and the game goes on", await g(`!ctx.paused`));

    // ── not a coin on her: no idea she could start, and still a card to say so (the game stood still behind none) ──
    await t.L(`import("./js/core/save.js").then(m => (m.wallet.spend(m.wallet.coins), true))`);
    const poor = []; for (let k = 0; k < 6; k++) { await g(`(ctx.bigidea.open(), true)`); await t.frames(3); poor.push(await g(`!!ctx.bigidea.debug.SC.V.idea && !document.getElementById("screen").classList.contains("hidden")`)); await pad(1); poor.push(await g(`!ctx.paused`)); }
    t.check("with no coins the card still opens, six times out of six, and closes", poor.every(Boolean), poor.join(" "));

    // ── the title screen from under it (the app put away, the pause menu over the card): shut, not open for good ──
    await g(`(ctx.bigidea.open(), true)`); await t.frames(3); const wasUp = await g(`ctx.bigidea.debug.SC.V.open`); await g(`(L3.setState("title"), true)`); await t.frames(4);
    t.check("the title screen from under it: it isn't open any more", wasUp && !(await g(`ctx.bigidea.debug.SC.V.open`)));

    // ── off ──
    t.check("Dina's mode: nothing", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.bigidea.on || ctx.bigidea.open(); ctx.G.mode = m; return r; })()`) === false);
  },
};
