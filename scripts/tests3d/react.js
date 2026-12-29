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
    const fresh = () => g(`(${D}.reset(), ${D}.K.lastOffer = -1e9, ${D}.K.streetT = -1e6, true)`);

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

    // ════ PLAYED FOR REAL: a normal foot run in Midwood, the picker by its own rules (only the gap is shortened) ════
    await step("for real", async () => {
      // (first thing after she gets out of her car in Midwood, as a player does)
      await fresh();
      await t.frames(30);
      await g(`(${D}.WU.drop(), true)`);
      // (the fast clock: as if she'd already played the minutes the gap asks — nothing placed, nothing forced)
      await g(`(${D}.K.runPlay = 1e4, ${D}.K.lastOffer = ${D}.K.play - ctx.react.debug.TUNE.gap, true)`);
      const came = await t.until(`!!__lulu3d.ctx.react.waiting && __lulu3d.ctx.react.waiting.ch === "street"`, "the picker offers a street situation", 30000);
      t.check(`the town comes to her by its own rules (${await g(`(ctx.react.waiting || {}).id`)})`, came);
      await t.until(`(() => { const f = __lulu3d.ctx.react.debug.fig(); return f && f.state === "here"; })()`, "she walks up", 15000);
      const f = await g(`${D}.fig()`);
      const name = await g(`ctx.react.person(${D}.fig().id).name`);
      t.check(`🚶 ${name} herself: ${f && f.d} m from Lulu (≤ 6), on screen, facing her (${f && f.facing})`, f && f.d <= 6 && f.onScreen && f.facing > 0.7, JSON.stringify(f));
      const lbl = await g(`(() => { const s = ${D}.K.wait.spot; return typeof s.label === "function" ? s.label() : s.label; })()`);
      t.check(`…the ✋ on her carries her name (${lbl})`, lbl.includes(name.toUpperCase()) && await g(`(() => { const s = ${D}.K.wait.spot.pos(), o = ${D}.WU.W.fig.obj.position; return !!s && Math.hypot(s.x - o.x, s.z - o.z) < 0.01; })()`));
      await t.frames(6);
      t.check("…and the prompt on screen is hers (TALK TO …, not the car's GET BACK IN)", await t.L(`document.body.innerText.includes("TALK TO ") && !document.body.innerText.includes("GET BACK IN")`));
      t.check("…her line in a bubble", await t.L(`[...document.querySelectorAll(".fbub")].some(e => !e.classList.contains("calm-off") && e.textContent.length > 4)`));
      await t.shot("react-real-walkup");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(16); await t.shot("react-real-walkup-upright");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(16); await t.shot("react-real-walkup-sideways");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await g(`(${D}.K.wait.spot.act(), true)`);
      const nn = await pickOpt(/Not now/); await talkOut();
      const gone = await t.until(`!__lulu3d.ctx.react.debug.WU.W.fig`, "she walks off", 15000);
      const spotGone = await g(`!ctx.foot.spots().some(s => s.pos && s.pos() && /TALK TO/.test(String(typeof s.label === "function" ? s.label() : s.label || "")))`);
      t.check("…\"Not now\": she walks off and the ✋ is gone", nn.ok && gone && spotGone, JSON.stringify({ nn, gone, spotGone, w: await g(`ctx.react.waiting`), f: await g(`${D}.fig()`) }));
      t.check("…and the next one waits its gap (no nag)", !(await g(`${D}.check(false)`)));
      await g(`(${D}.K.runPlay = 0, true)`);
      t.check(`how often: ≥ ${await g(`ctx.react.debug.TUNE.gap`)} s of play between approaches, ≤ ${await g(`ctx.react.debug.TUNE.perDay`)} a played day, never the same person twice in a row`,
        (await g(`ctx.react.debug.TUNE.gap`)) >= 480 && (await g(`ctx.react.debug.TUNE.perDay`)) <= 5 && (await g(`${D}.S.lastWho`)) === (await g(`ctx.react.CAST[${D}.S.lastWho] ? ${D}.S.lastWho : ""`)));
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
      await t.until(`(() => { const f = __lulu3d.ctx.react.debug.fig(); return f && f.state === "here"; })()`, "she walks up", 15000);
      const f = await g(`${D}.fig()`);
      t.check(`🚶 the person HERSELF walked up: ${f && f.id}, ${f && f.d} m away, on screen, facing her (${f && f.facing})`, f && f.d <= 6 && f.onScreen && f.facing > 0.7 && f.inScene, JSON.stringify(f));
      const sp = await g(`(() => { const s = ${D}.K.wait.spot.pos(), o = ${D}.WU.W.fig.obj.position; return !!s && Math.hypot(s.x - o.x, s.z - o.z) < 0.01; })()`);
      t.check("…the ✋ is on HER (not on empty ground)", sp);
      const bub = await t.L(`[...document.querySelectorAll(".fbub")].some(e => !e.classList.contains("calm-off") && e.textContent.length > 4)`);
      t.check("…her line in a bubble over her head", bub);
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
      t.check("…and she walks off (a few steps, then gone)", await t.until(`!__lulu3d.ctx.react.debug.WU.W.fig`, "she walks off", 15000));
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
      await g(`(${D}.WU.drop(), ${D}.S.lastWho = "", true)`);
      const got = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`…and it comes to her (${got})`, got === "walletNext");
      await g(`(${D}.K.wait.spot.act(), true)`);
      await pickOpt(/Glad/); await talkOut();
      t.check("the thread ends: \"slice\" (Grossman's on Shloimy's wall)", (await g(`ctx.react.end("wallet")`)) === "slice");
      // the world shows it: Shloimy says so and the slice is on Grossman (a waiting offer — a thing, not coins)
      await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("title"); } }), true)`);
      if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the pizza shop", 90000)) {
        await t.until(`(() => { const d = __lulu3d.ctx.connect.debug; return (d.last && d.last.id === "reactMotiSlice") || __interiors.room.t > 9; })()`, "Shloimy's line", 60000);
        const L = await g(`ctx.connect.debug.last && ctx.connect.debug.last.id === "reactMotiSlice" ? ctx.connect.debug.last.line : ""`);
        t.check(`🍕 Shloimy: "${L.slice(0, 60)}"`, /Grossman/.test(L));
        const kn = await g(`(ctx.connect.known().find(k => k.who === "pizza") || {}).at`);
        t.check(`…Who knows you places him at his own shop, by its name ("${kn}")`, kn === "Slice of Sinai");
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
      // (QA #3: the thread sat under its key — "react:mayor"; a thread shows who it's from)
      const thr = await g(`ctx.phone.inbox.threads().map(x => x.k + " → " + x.title)`);
      t.check("…and its thread in 💬 Messages is titled with the sender's name, never the thread's key", thr.some(x => /^react:mayor → /.test(x)) && thr.every(x => { const ti = x.split(" → ")[1]; return ti && !/^[a-z0-9_-]+:/.test(ti) && !/^[a-z0-9_-]+$/.test(ti); }), JSON.stringify(thr));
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
      // (with friends in her group the happenings rest; what people think of her is hers to read all the same)
      const pt = await g(`(() => { const P = ctx.party, d = Object.getOwnPropertyDescriptor(P, "active"); Object.defineProperty(P, "active", { configurable: true, get: () => true }); try { return { on: ctx.react.on, n: ctx.react.seen().length, txt: ctx.react.seenHtml(), ask: ctx.react.ask("feldman", "none") }; } finally { if (d) Object.defineProperty(P, "active", d); else delete P.active; } })()`);
      t.check("🤝 …in a group with friends the page still says it", !pt.on && pt.n >= 1 && /block/i.test(pt.txt) && pt.ask === null, JSON.stringify(pt));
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
        const far = await g(`(r => r ? r.id : "")(${D}.check(true))`);
        t.check(`…from the door, Sol doesn't call out to her yet (${far || "nothing"}) — she has to SEE him`, far !== "solCut");
        // she walks up to the bar (where she'd stand to talk to Sol)
        await t.L(`(() => { const rt = window.__interiors.room, sp = rt.spots.solTalk || rt.spots.bartender, so = rt.byId.bartender.p.obj.position; rt.lulu.obj.position.x = sp.x; rt.lulu.obj.position.z = sp.z; rt.lulu.obj.rotation.y = Math.atan2(so.x - sp.x, so.z - sp.z); return true; })()`);
        await t.frames(40);
        const s = await g(`(r => r ? r.id : "")(${D}.check(true))`);
        t.check(`🍸 drunk at the bar: Sol comes over (${s}) — a ✋ on him, his line in a bubble`, s === "solCut" && (await g(`window.__interiors.room.hots[0].id === "react"`)));
        await t.frames(8);
        const solIn = await t.L(`(() => { const rt = window.__interiors.room, o = rt.byId.bartender.p.obj, v = o.getWorldPosition(new o.position.constructor()); v.y += 1.4; v.project(rt.set.camera); return Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1; })()`);
        t.check("…Sol is in the frame when his line shows", solIn);
        await t.shot("react-sol-cutoff");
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

    // ════ LANDINGS 4–6: gossip · the group chat · hush · favours · call-ins · secrets · the corner · the marks ════
    const onFoot = async () => {
      if (await g(`L3.state`) !== "footRun") {
        await g(`(ctx.foot.start("droveOff"), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000);
      }
    };
    const answer = async re => { await g(`${D}.answerText()`); await t.frames(30); const r = await pickOpt(re); await talkOut(); return r; };
    await step("gossip + chat", async () => {
      await onFoot(); await fresh();
      await g(`(ctx.react.did("wallet:keep", { crooked: 2 }, ["yanky"], "street"), true)`);
      const k0 = await g(`ctx.react.whoKnows(0).length`);
      await g(`${D}.days(3)`);
      const k3 = await g(`ctx.react.whoKnows(0)`);
      t.check(`👀 a deed is known by who SAW it, then travels along the relations (${k0} on the day → ${k3.length} three played days later: ${k3.join(", ")})`, k0 >= 1 && k3.length > k0 && k3.includes("mayor"));
      const chat = await g(`ctx.react.chat().map(m => m.text)`);
      t.check(`🥯 the group chat tells it in each teller's voice (${chat.length}: "${chat[0]}")`, chat.length >= 2 && chat.some(x => /kept a wallet/.test(x)));
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
      await g(`(ctx.phone.openPhone("messages", { pin: "reactChat" }), true)`); await t.frames(20);
      const r = await t.L(`(() => { const rows = [...document.querySelectorAll(".rx-chat")]; return { n: rows.length, mute: !!document.getElementById("rxMute"), fit: rows.every(e => { const b = e.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1; }) }; })()`);
      t.check(`…in 📱 Messages, read-only (${r.n} posts), fits the phone, with a Mute`, r.n >= 2 && r.mute && r.fit, JSON.stringify(r));
      await t.shot("react-chat-upright");
      await t.L(`document.getElementById("rxMute").click()`); await t.frames(4);
      t.check("…muted: it goes away (a way back sits in Who knows you)", (await g(`${D}.S.mute`)) === true && (await g(`ctx.react.seenHtml()`)).includes("rx-unmute"));
      await g(`(${D}.S.mute = false, ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    });
    await step("hush", async () => {
      await onFoot(); await fresh();
      await g(`(ctx.react.did("copAsks:pay", { crooked: 2 }, ["knish"], "law"), true)`);
      const id = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`🤐 one greedy witness → he texts that he SAW it (${id}), a 📱 text not a pop-up`, id === "hushAsk" && (await g(`ctx.react.waiting.ch`)) === "text");
      const c0 = await coins();
      const r = await answer(/For your trouble/);
      await g(`${D}.days(4)`);
      t.check(`…"for your trouble" (a sink: ${c0} → ${await coins()}) and the story stops with him`, r.ok && (await coins()) === c0 - 30 && (await g(`ctx.react.whoKnows(0).length`)) === 1, JSON.stringify(r.opts));
    });
    await step("favours", async () => {
      await onFoot(); await fresh();
      await g(`(${D}.owe("feldman", 1), true)`);
      const c0 = await coins();
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
      await g(`(ctx.phone.openPhone("messages", { pin: "connect" }), true)`); await t.frames(20);
      const L = await t.L(`(() => ({ txt: document.querySelector(".rx-ledger") ? document.querySelector(".rx-seen").textContent : "", asks: [...document.querySelectorAll(".rx-ask")].map(b => b.textContent) }))()`);
      t.check(`🤝 the ledger in Who knows you: who owes her + Ask (${L.asks.join(" · ")})`, /Birnbaum owes you one/.test(L.txt) && L.asks.some(a => /kugel/.test(a)), JSON.stringify(L));
      await t.shot("react-ledger-upright");
      await t.L(`[...document.querySelectorAll(".rx-ask")].find(b => /kugel/.test(b.textContent)).click()`); await t.frames(6);
      t.check(`…asked: a plate of kugel (🍽️ fed), the debt spent, no coins out (${c0} → ${await coins()})`, (await g(`!!(ctx.perks.has("fed"))`)) && (await g(`ctx.react.ledger().theyOwe.length`)) === 0 && (await coins()) === c0);
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      // in a talk: Sal owes her one → "Call in a favour" on his stance menu → connect's ONE waiting offer opens his haggle low
      await g(`(${D}.owe("sal", 1), ctx.connect.debug.reset(), window.__t = ctx.react.talk("sal", { ask: "Well?" }), true)`);
      const o = await toChoice();
      t.check(`…in a talk: "Call in a favour" first on Sal's menu (${o[0]})`, /Call in a favor/.test(o[0] || ""), JSON.stringify(o));
      await pickOpt(/Call in a favor/); await talkOut();
      t.check("…and it's a waiting offer (he starts below the price on the car) — a price, never coins", (await g(`(ctx.connect.offer || {}).kind`)) === "open" && (await g(`ctx.react.favours("sal").length`)) === 0);
      await g(`(ctx.connect.debug.reset(), true)`);
    });
    await step("call-in", async () => {
      await onFoot(); await fresh();
      await g(`(${D}.owe("knish", -1), ${D}.days(2), true)`);
      const id = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`📞 she owes Officer Knish; two played days on he calls it in (${id})`, id === "callIn");
      const c0 = await coins();
      const r = await answer(/Not this time/);
      t.check(`…"not this time" costs: his favours close, trust drops, the precinct hears (coins ${c0} → ${await coins()})`, r.ok && (await g(`ctx.react.cold("knish")`)) && (await g(`${D}.S.deeds.slice(-1)[0].loud`)) === true && (await coins()) === c0, JSON.stringify(r.opts));
    });
    await step("secrets", async () => {
      await onFoot(); await fresh();
      const L0 = await g(`ctx.react.lines().map(l => l.line)`);
      t.check(`🤫 on foot she can OVERHEAR one ("${(L0[0] || "").slice(0, 70)}…")`, /to someone else/.test(L0[0] || ""));
      await g(`ctx.react.learn("roses")`);
      const id = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`…the one who'd want it (Mrs. Birnbaum — Grossman's feud) asks (${id})`, id === "secretAsk" && (await g(`${D}.S.wait.who`)) === "feldman");
      const r = await answer(/Go warn/);
      t.check("…she warns Mr. Grossman instead: he owes her one (an alibi)", r.ok && (await g(`ctx.react.favours("grossman").map(f => f.id).join()`)) === "alibi", JSON.stringify(r.opts));
    });
    await step("corner + marks", async () => {
      await onFoot(); await fresh();
      await g(`(${D}.offer("argue"), true)`);
      t.check("🗯️ two of the cast arguing on the corner: they call her over (a ✋, no pop-up)", (await g(`(ctx.react.waiting || {}).id`)) === "argue");
      await g(`(${D}.run("argue"), true)`);
      const r = await pickOpt(/Side with Mrs. Birnbaum/); await talkOut();
      t.check("…she sides with Mrs. Birnbaum: Birnbaum owes her one, Grossman turns up as a RIVAL where she goes", r.ok && (await g(`ctx.react.ledger().theyOwe.some(x => x[0] === "feldman")`)) && (await g(`ctx.react.lines().some(l => l.rival === "grossman")`)), JSON.stringify(r.opts));
      await g(`(${D}.S.ends.knish = "done", ${D}.marksNow(), true)`);
      t.check(`🧥 the world keeps the marks: after she reported him, ${await g(`ctx.react.person("knish").name`)} (${await g(`ctx.react.person("knish").at`)}); ${await g(`ctx.react.person("pomerantz").name`)}`,
        (await g(`ctx.react.person("knish").name`)) === "Mr. Knish" && /Sergeant/.test(await g(`ctx.react.person("pomerantz").name`)));
      await g(`(${D}.reset(), true)`);
      // landing 2: a power deal of hers exposed in the paper → a LOUD deed: the whole block knows by the next played day
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("power:deal", { kind: "x", phase: "exposed" }), true))`);
      await g(`${D}.days(1)`);
      t.check("🎩 a deal of hers in the paper: the Shmooze saw it and the whole block knows the next day", (await g(`ctx.react.whoKnows(0).includes("feldman") && ${D}.S.deeds[0].k === "powerExposed"`)) === true);
      await g(`(${D}.reset(), true)`);
    });

    // ════ no template bugs in any line she reads ════
    await step("wording", async () => {
      await fresh();
      await g(`(${D}.owe("feldman", 1), ${D}.owe("knish", -1), ${D}.owe("moti", 1), ctx.react.did("wallet:keep", { crooked: 2 }, ["yanky"], "street"), ${D}.days(3), true)`);
      await g(`(ctx.connect.debug.reset(), ctx.react.ask("moti", "slice"), true)`);
      const txt = await g(`[ctx.react.seenHtml(), ctx.react.chat().map(m => m.text).join(" | "), ctx.connect.waitingLine(), ctx.react.lines().map(l => l.line).join(" | ")].join(" | ")`);
      const w = await g(`ctx.connect.waitingLine()`);
      t.check(`a waiting offer reads as a sentence with the real place + person ("${w}")`, /waiting for you at Slice of Sinai/.test(w) && /Shloimy/.test(w));
      const bad = ["at behind", "at at", "undefined", "null", "[object", "NaN", "<b></b>", "· now: ."].filter(x => txt.includes(x));
      t.check(`no ledger / chat / street / waiting line has a template bug (${bad.join(", ") || "none"})`, bad.length === 0, txt.slice(0, 400));
      await g(`(ctx.connect.debug.reset(), ${D}.reset(), true)`);
    });

    // ════ the iPhone app: the 18+ rows follow substances there (buzz's `app` gate — open since 2026-12-07, the owner) ════
    await step("18+ rows in the app", async () => {
      const web = await g(`${D}.adultOk()`);
      await t.L(`(window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }, true)`);
      const app = await g(`({ ok: ${D}.adultOk(), adult: !!ctx.adult, buzz: !!(ctx.buzz && ctx.buzz.live && ctx.buzz.live()) })`);
      const BZ = `import("./js/features/buzz/data.js")`;
      const open = await t.L(`${BZ}.then(m => m.SWITCH.app)`);
      await t.L(`${BZ}.then(m => (m.SWITCH.app = false, true))`);
      const shut = await g(`${D}.adultOk()`);
      await t.L(`${BZ}.then(m => (m.SWITCH.app = true, true))`);
      await t.L(`(delete window.Capacitor, true)`);
      t.check("on the web the 18+ rows are on; inside the app they follow substances there (the gate is open; shut it → no 18+ row)", web === true && app.adult === true && open === true && app.ok === app.buzz && shut === false, JSON.stringify({ web, app, open, shut }));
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
