// 🌍 THE WORLD REACTS, played (features/react, ci/react, roadmap 61; the owner 2026-12-06: "more open world possibilities based
// on dialogue and based on drinks and drugs … with ethics also … we need more immersion"):
//   • the switch off / Dina's mode → nothing at all (no situation, no stance, no line)
//   • a situation ARRIVES AS A PERSON on the street (one line + ✋ TALK — no pop-up), "Not now" works and it doesn't nag
//   • a choice changes a fact, and the consequence beat comes a PLAYED day later; the end state shows in the world
//     (a person's line + a waiting offer that is a thing — never coins)
//   • a 📱 text ("… wants a word") answered from 💬 Messages; 🤝 Who knows you grows a line per group
//   • stances in the wired talks: Sal's haggle, Big Schlomo, the traffic stop's outcome is the same every time
//   • 18+ rows: nothing with ?adult=0 · a phone upright + sideways with the dialog inside the screen
module.exports = {
  name: "react",
  viewport: { width: 1280, height: 720 },
  query: "&enable=react,town,life,foot,interiors,phone,connect,perks,cityhall,dealers,law,places,usables,shops,storefronts&react=1",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const D = `ctx.react.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.opts.length) return d.opts;
        if (!d.open) { await t.frames(6); if (!(await dlg()).open && k > 3) return []; continue; }
        await t.tap(0); await t.frames(4);
      }
      return [];
    };
    const pickOpt = async re => {
      const opts = await toChoice();
      const i = opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, opts };
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`);
      await t.frames(4);
      return { ok: true, opts };
    };
    const talkOut = async (max = 30) => { for (let k = 0; k < max; k++) { const d = await dlg(); if (!d.open) { await t.frames(4); if (!(await dlg()).open) return; continue; } if (d.opts.length) return; await t.frames(6); await t.tap(0); await t.frames(3); } };
    const fresh = () => g(`(${D}.reset(), ${D}.K.lastOffer = -1e9, true)`);

    // ▶ into Midwood on foot
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug.weather("clear"), ctx.atmos && ctx.atmos.debug.time("day"), ctx.atmos && ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); return true; })`);
    await fresh();
    t.check("ctx.react is up: 18 situations, a cast, 5 facts", await g(`!!ctx.react && ctx.react.ROWS.length >= 14 && Object.keys(ctx.react.CAST).length >= 12 && ctx.react.FACTS.length === 5`));

    // ════ off = nothing ════
    await step("off", async () => {
      await g(`(${D}.on(false), true)`);
      const a = await g(`${D}.check(true)`), s = await g(`ctx.react.stances("sal").length`), w = await g(`ctx.react.seen().length`);
      t.check("switch off: no situation, no stance, no line", !a && s === 0 && w === 0);
      await g(`(${D}.on(true), true)`);
      await g(`(window.__m = L3.ctx.G.mode, L3.ctx.G.mode = "dina", true)`);
      t.check("Dina's mode: nothing", !(await g(`${D}.check(true)`)) && (await g(`ctx.react.stances("sal").length`)) === 0);
      await g(`(L3.ctx.G.mode = window.__m, true)`);
    });

    // ════ a person walks up: one line + ✋ TALK; "Not now"; no nagging ════
    let first = "";
    await step("street", async () => {
      await fresh();
      first = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      const w = await g(`ctx.react.waiting`);
      t.check(`a situation arrives on the street as a person (${first})`, !!first && w && w.ch === "street");
      const spot = await g(`ctx.foot.spots().some(s => s.short === "TALK" && /TALK TO/.test(typeof s.label === "function" ? s.label() : s.label))`);
      t.check("…a ✋ TALK on them, no pop-up of its own (no screen, no dialog yet)", spot && !(await g(`ctx.dialogOpen`)) && !(await t.L(`!document.getElementById("screen").classList.contains("hidden")`)));
      t.check("…only one waits at a time", !(await g(`${D}.check(true)`)));
      await t.frames(6); await t.shot("react-street-walkup");
      await g(`(${D}.K.wait.spot.act(), true)`);
      const opts = await toChoice();
      t.check(`✋ → the person asks, with "Not now" always there (${opts.length} choices)`, opts.length >= 3 && /Not now/.test(opts[opts.length - 1]));
      await t.shot("react-street-ask");
      for (const [vw, vh, nm] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
        await t.page.setViewportSize({ width: vw, height: vh }); await t.frames(10);
        const fit = await t.L(`(() => { const d = document.querySelector("#dialog .box"); if (!d) return false; const b = d.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1 && [...document.querySelectorAll("#dialog .opt")].every(o => o.scrollWidth <= o.clientWidth + 3); })()`);
        t.check(`…the question fits a phone ${nm} (nothing cut off)`, fit);
        await t.shot("react-ask-" + nm);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await pickOpt(/Not now/); await talkOut();
      const seen = await g(`!!${D}.S.seen[${JSON.stringify(first)}] && !ctx.react.waiting`);
      t.check(`"Not now": it goes away and rests`, seen);
      const again = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`…and doesn't nag: the next one isn't "${first}" (${again || "nothing"})`, again !== first);
      if (again) await g(`(${D}.expire("walked"), true)`);
      t.check("walking away = not now too (nothing waiting after)", !(await g(`ctx.react.waiting`)));
    });

    // ════ a choice changes a fact → the consequence a played day later → the world shows it ════
    await step("chain", async () => {
      await fresh();
      const c0 = await coins();
      const t0 = await g(`ctx.react.facts("street").trusted + ctx.react.facts("street").generous`);
      await g(`(${D}.offer("wallet"), ${D}.K.wait.spot.act(), true)`);
      const r = await pickOpt(/Grossman/); await talkOut();
      const t1 = await g(`ctx.react.facts("street").trusted + ctx.react.facts("street").generous`);
      t.check(`returning the wallet: the block's view of her moves (${t0} → ${t1})`, r.ok && t1 > t0, JSON.stringify(r.opts));
      t.check("…the consequence isn't there the same day", !(await g(`ctx.react.ROWS.find(r => r.id === "walletNext").when(${D}.view())`)));
      await g(`${D}.days(1)`);
      t.check("…a played day later it is", await g(`ctx.react.ROWS.find(r => r.id === "walletNext").when(${D}.view())`));
      const got = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`…and it comes to her (${got})`, got === "walletNext");
      await g(`(${D}.K.wait.spot.act(), true)`);
      await pickOpt(/Glad/); await talkOut();
      t.check("the thread ends: \"slice\" (Grossman's on Moti's wall)", (await g(`ctx.react.end("wallet")`)) === "slice");
      // the world shows it: Moti says so and the slice is on Grossman (a waiting offer — a thing, not coins)
      await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("title"); } }), true)`);
      if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the pizza shop", 90000)) {
        await t.until(`(() => { const d = __lulu3d.ctx.connect.debug; return (d.last && d.last.id === "reactMotiSlice") || __interiors.room.t > 9; })()`, "Moti's line", 60000);
        const L = await g(`ctx.connect.debug.last && ctx.connect.debug.last.id === "reactMotiSlice" ? ctx.connect.debug.last.line : ""`);
        t.check(`🍕 Moti: "${L.slice(0, 60)}"`, /Grossman/.test(L));
        const o = await g(`ctx.connect.offer`);
        t.check("…the slice waits for her on Grossman's account", !!o && o.where === "shopsPizza" && o.kind === "waive");
        await t.frames(8); await t.shot("react-world-moti");
        await g(`(window.__interiors.force.escape = false, ctx.dialogOpen = false, window.__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "back out", 30000);
      }
      t.check("💰 no coin was paid out by a situation", (await t.L(`(window.__coin || []).filter(e => /react/.test(e.why || "")).length`)) === 0 && (await coins()) <= c0);
    });

    // ════ a 📱 text: "… wants a word", answered from Messages ════
    await step("text", async () => {
      if (await g(`L3.state`) !== "footRun") {
        await g(`(ctx.foot.start("droveOff"), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 30000);
      }
      await fresh();
      await g(`(${D}.FORCE.rung = 3, true)`);
      const id = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`a Macher: the mayor texts (${id}) — a 📱 text, not a pop-up`, id === "mayorAsk" && (await g(`ctx.react.waiting.ch`)) === "text");
      await g(`(ctx.phone.openPhone("messages", { pin: "react" }), true)`);
      await t.frames(20);
      const btn = await t.L(`!!document.getElementById("rxAnswer")`);
      t.check("💬 Messages: \"The mayor wants a word\" with a Talk button + Not now", btn && await t.L(`!!document.getElementById("rxLater")`));
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); await t.shot("react-text-upright");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(4);
      await g(`${D}.answerText()`);
      await t.frames(30);
      const r = await pickOpt(/Consider it done/); await talkOut();
      t.check("answered: she said yes to the mayor", r.ok && (await g(`ctx.react.flag("mayor")`)) === "yes", JSON.stringify(r.opts));
      t.check("…the hall now sees her as crooked (a deed the mayor saw)", (await g(`ctx.react.level("crooked", "mayor")`)) >= 1);
      await g(`(${D}.FORCE.rung = null, true)`);
    });

    // ════ 🤝 Who knows you: one line per group ════
    await step("who knows you", async () => {
      await g(`(ctx.react.did("test", { generous: 3 }, ["feldman"], "street"), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
      await g(`(ctx.phone.openPhone("messages", { pin: "connect" }), true)`);
      await t.frames(20);
      const r = await t.L(`(() => { const rows = [...document.querySelectorAll(".rx-row")]; return { n: rows.length, txt: rows.map(e => e.textContent).join(" | "), fit: rows.every(e => { const b = e.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1; }) }; })()`);
      t.check(`🤝 Who knows you: how each group sees her (${r.txt.slice(0, 90)})`, r.n >= 1 && r.fit && /block/i.test(r.txt), JSON.stringify(r));
      await t.shot("react-who-knows-upright");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); await t.shot("react-who-knows-sideways");
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    });

    // ════ stances in the wired talks ════
    await step("stances", async () => {
      await fresh();
      await g(`(${D}.FORCE.state = "tipsy", true)`);
      // Sal's haggle: the stances are extra lines on his menu
      await g(`(window.__h = ctx.dealers.haggle("shabbatino"), true)`);
      const opts = await toChoice();
      t.check(`🏎️ Sal's haggle offers her stances (${opts.filter(o => /nice|really think|who I am|Lean/.test(o)).join(" · ")})`, opts.some(o => /really think/.test(o)) && opts.some(o => /nice about it/.test(o)), JSON.stringify(opts));
      await t.shot("react-sal-stances");
      await pickOpt(/really think/); await talkOut(8);
      const opts2 = await toChoice();
      t.check("…a stance is used once a haggle", !opts2.some(o => /really think/.test(o)), JSON.stringify(opts2));
      for (let k = 0; k < 4 && (await dlg()).open; k++) { const o = await toChoice(); if (!o.length) break; await pickOpt(/Leave|Walk/); await talkOut(); }
      await t.frames(10);
      t.check("…she walks out of Sal's (the haggle ends)", !(await g(`ctx.dialogOpen`)));
      // Big Schlomo
      await g(`(ctx.interiors.bar.enter({ exit: () => { L3.setState("title"); } }), true)`);
      if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "bar"`, "in the bar", 90000)) {
        await t.frames(30);
        await t.L(`(() => { const rt = window.__interiors.room; const h = rt.hots.find(x => x.id === "bouncer"); h.action(rt, h); return true; })()`);
        const o = await toChoice();
        t.check(`🕴️ Big Schlomo: a stance menu (${o.length - 1} ways to play him) + Not now`, o.length >= 3 && /Not now/.test(o[o.length - 1]), JSON.stringify(o));
        await t.shot("react-schlomo");
        await pickOpt(/Not now/); await talkOut();
        // the bar's own situation: drunk → Sol cuts her off (a person in the room, ✋)
        await g(`(${D}.FORCE.state = "drunk", ${D}.K.lastOffer = -1e9, true)`);
        const s = await g(`(r => r ? r.id : "")(${D}.check(true))`);
        t.check(`🍸 drunk at the bar: Sol comes over (${s}) — a ✋ on him, his line in a bubble`, s === "solCut" && (await g(`window.__interiors.room.hots[0].id === "react"`)));
        await t.frames(8); await t.shot("react-sol-cutoff");
        await g(`(${D}.expire("left"), true)`);
        await g(`(window.__interiors.force.escape = false, ctx.dialogOpen = false, window.__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, "back out", 30000);
      }
      // the traffic stop: the same facts → the same answer
      await g(`(${D}.FORCE.rung = 4, true)`);
      const a = await g(`JSON.stringify(ctx.react.stop("rank"))`), b = await g(`JSON.stringify(ctx.react.stop("rank"))`);
      t.check("🚓 the traffic stop: pulling rank lands the same way every time (no dice)", a === b && /lines/.test(a));
      t.check("…and it's on the officer's menu for a Macher", await g(`ctx.react.stances("trafficCop", { only: ["rank", "truth"] }).some(s => s.id === "rank")`));
      await g(`(${D}.FORCE.rung = null, ${D}.FORCE.state = null, true)`);
    });

    // ════ ?adult=0: no 18+ row ════
    await step("adult off", async () => {
      if (!await t.boot(module.exports.query + "&adult=0")) return;
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000);
      await g(`(${D}.reset(), ${D}.FORCE.state = "drunk", true)`);
      const ids = await g(`ctx.react.ROWS.filter(r => r.adult).map(r => r.id).filter(id => ${D}.offer(id) && (${D}.expire("x"), true))`);
      t.check("ctx.adult off: no 18+ situation can even be picked", (await g(`${D}.R.eligible(ctx.react.ROWS, { F: ${D}.view(), now: Date.now(), S: ${D}.S, chan: { street: true, room: "bar", text: true }, adult: L3.ctx.adult, town: "midwood" }).filter(r => r.adult).length`)) === 0, JSON.stringify(ids));
    });
  },
};
