// 🛥️ THE YACHT, played (ci/yacht step 1): she walks from the pier over the plank to every deck with the stick (nothing lets her fall off, nothing
// lets her through a wall), talks to the people on it, goes inside and comes out where she went in, buys it at Mr. Knotkin's table by its own
// questions, the name is painted, the week's bill has its lines, the crew leaves when it isn't paid, the harbor tows it, paying brings it back,
// and he takes it back for less. Pieces: YT_ONLY=walk,buy,bills
module.exports = {
  name: "yacht", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors,yacht,highlife,perks,phone",
  save2d: { totalCoins: 260000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, Y = "ctx.yacht.debug", D = `__lulu3d.${Y}`, shots = process.argv.includes("--shots"), only = process.env.YT_ONLY, part = p => !only || only.split(",").includes(p);
    const coins = () => g(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`), her = () => g(`${Y}.her()`), label = () => g(`(() => { const s = ctx.foot.debug.interactables(); return s ? String(s.label) : ""; })()`);
    const go = async (u, v, what, near = 0.45, max = 260) => {
      let p = null; for (let i = 0; i < max; i++) { p = await her(); if (!p) break; const a = u - p.u, b = v - p.v, l = Math.hypot(a, b); if (l < near) { await t.stick(0, 0); await t.frames(3); return her(); } const k = l < 1.4 ? 0.5 : 1; await g(`(ctx.cam.free.yaw = Math.PI / 2, true)`); await t.stick(b / l * k, -a / l * k); await t.frames(2); }
      await t.stick(0, 0); t.check(what, false, JSON.stringify({ u, v, p })); return null;
    };
    const opt = async (re, what) => { for (let i = 0; i < 16 && await g(`ctx.dialogOpen && ![...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent)`); i++) { await t.tap(0); await t.frames(8); } if (!await t.until(`[...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent)) && __lulu3d.ctx.dialogOpen`, what || "asked " + re, 20000)) return false; for (let i = 0; i < 10 && await g(`ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`); i++) { await t.click(re); await t.frames(5); } return true; };
    const talkOut = async (n = 14) => { for (let i = 0; i < n && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), ${Y}.FORCE.holy = false, true)`);
    await g(`(window.__go = null, ctx.coney.go("pier").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && ${D}.B.ship && __lulu3d.ctx.foot.phase === "walk"`, "on the pier, a ship at the berth", 60000)) return;
    const err = () => g(`${Y}.err() || ctx.coney.debug.C.err`);
    if (part("walk")) {
      await g(`(${Y}.put(-13, 1.5, 0, Math.PI / 2), true)`); await t.frames(6);
      let p = await go(-9.4, 0, "to the plank"); p = p && await go(-6, 0, "up the plank, over the rail"); t.check("over the pier's rail", p && p.y > 1.1, JSON.stringify(p)); p = await go(1.6, 0, "down to the platform"); t.check("she's aboard", p && await g(`ctx.yacht.aboard`) && Math.abs(p.y - 0.6) < 0.1, JSON.stringify(p));
      await go(1.9, 5.2, "to the stern stairs"); p = await go(7.4, 5.2, "up to the main deck"); t.check("the main deck", p && Math.abs(p.y - 2.4) < 0.1, JSON.stringify(p));
      // the rail holds her: ten steps into it
      await t.stick(1, 0); await t.frames(30); await t.stick(0, 0); p = await her(); t.check("the rail keeps her aboard", p.v < 6.4 && Math.abs(p.y - 2.4) < 0.15, JSON.stringify(p));
      await go(14.6, 3.85, "to the stairs"); p = await go(21.0, 3.85, "up to the second deck"); t.check("the second deck", p && Math.abs(p.y - 5.2) < 0.1, JSON.stringify(p)); await go(20.9, -3.85, "across it"); p = await go(27.6, -3.85, "up to the wheel's deck"); t.check("the top", p && Math.abs(p.y - 8) < 0.1, JSON.stringify(p));
      p = await go(31.8, -1.8, "to the captain"); t.check("✋ the captain", /CAPTAIN FISHBEIN/.test(await label()), await label()); await t.tap(0); t.check("he talks", await t.until(`__lulu3d.ctx.dialogOpen`, "a line", 5000)); await talkOut();
      // jumping at the rail doesn't put her in the sea
      await go(29.8, -3.7, "to the rail"); await t.stick(-1, 0); for (let i = 0; i < 4; i++) { await t.tap(1); await t.frames(14); } await t.stick(0, 0); await t.frames(20); p = await her(); t.check("a jump at the rail: still aboard", p.v > -4.5 && Math.abs(p.y - 8) < 0.2, JSON.stringify(p));
      // the side deck to the bow
      await g(`(${Y}.put(19, -5.7, 2.4, Math.PI / 2), true)`); await t.frames(4); p = await go(60, -4.4, "along the side to the bow", 0.8, 500); t.check("the foredeck", p && Math.abs(p.y - 2.4) < 0.1, JSON.stringify(p)); await go(62.6, -2.6, "to the anchor"); t.check("✋ the anchor", /ANCHOR/.test(await label()), await label());
      // inside and out
      await g(`(${Y}.put(18.6, 0, 2.4, Math.PI / 2), true)`); await t.frames(6); t.check("✋ go inside", /GO INSIDE/.test(await label()), await label()); await t.tap(0);
      if (await t.until(`${D}.HERE.rt && ${D}.HERE.rt.ready && __lulu3d.ctx.state === "interior"`, "inside", 20000)) { await t.frames(20); await g(`(${Y}.HERE.rt.leave(), true)`); await t.until(`__lulu3d.ctx.state === "footRun"`, "out again", 20000); await t.frames(16); p = await her(); t.check("out on the deck she came from", p && Math.abs(p.y - 2.4) < 0.1 && p.u > 18 && p.u < 21, JSON.stringify(p)); }
      // the pool (feet only)
      await g(`(${Y}.put(11.9, -1.9, 2.4, 0), true)`); await t.frames(6); t.check("✋ feet in the pool", /FEET IN THE POOL/i.test(await label()), await label()); await t.tap(0); t.check("she sits on its edge", await t.until(`__lulu3d.ctx.useit.sitting`, "sits", 6000)); await t.frames(50); if (shots) await t.shot("pool"); t.check("at the deck's height", await g(`ctx.foot.obj.position.y > 2.2`), await g(`ctx.foot.obj.position.y`)); await t.stick(0, 1); await t.until(`!__lulu3d.ctx.useit.sitting`, "gets up", 8000); await t.stick(0, 0); await t.frames(6); p = await her(); t.check("…and stands on the deck", p && Math.abs(p.y - 2.4) < 0.1, JSON.stringify(p));
      // and home: back down the plank
      await g(`(${Y}.put(1.2, 0, 0.6, -Math.PI / 2), true)`); await t.frames(4); p = await go(-10, 0, "back over the plank"); t.check("on the pier again", p && p.y < 0.15 && !(await g(`ctx.yacht.aboard`)), JSON.stringify(p));
    }
    if (part("buy")) {
      const K = await g(`({ x: -58.6, z: 122 })`); await g(`(${Y}.put(${K.x} + 48, ${K.z} - 172, 0, Math.PI / 2), true)`); await t.frames(8); t.check("✋ Mr. Knotkin", /KNOTKIN/.test(await label()), await label()); if (shots) await t.shot("knotkin");
      const c0 = await coins(); await t.tap(0); await t.frames(20); if (shots) await t.shot("menu"); await opt(/anything smaller/i, "a duck"); t.check("the duck is hers for 4", await t.until(`${D}.S.duck === 1`, "duck", 9000) && (await coins()) === c0 - 4);
      await opt(/Buy it/i, "buy it"); await t.frames(10); await opt(/I need it/, "he asks twice");
      if (await t.until(`document.querySelector("#ynStern")`, "the name card", 9000)) {
        await t.frames(6); if (shots) await t.shot("name"); await t.L(`(() => { const i = document.querySelector("#ynIn"); i.value = "shit"; i.dispatchEvent(new Event("input")); document.querySelector("#ynUse").click(); return true; })()`); await t.frames(4); t.check("the filter says no to a rude name", await g(`${Y}.S.own == null && document.querySelector("#ynWhy").textContent.length > 4`), await g(`document.querySelector("#ynWhy") && document.querySelector("#ynWhy").textContent`));
        await t.L(`(() => { const i = document.querySelector("#ynIn"); i.value = "Gefilte Ship"; i.dispatchEvent(new Event("input")); return true; })()`); await t.click(/Buy it/i);
        t.check("it's hers, by that name", await t.until(`${D}.S.own === 0 && ${D}.S.name === "Gefilte Ship"`, "bought", 9000)); t.check("it cost what he said", (await coins()) === c0 - 4 - 240000, `${c0} → ${await coins()}`);
        await t.frames(8); await talkOut(3); await t.frames(40); if (shots) await t.shot("painted"); await t.until(`${D}.B.who && ${D}.B.who.kind === "mine" && __lulu3d.ctx.foot.phase === "walk"`, "the scene ends", 20000); await t.frames(10);
        await t.until(`${D}.PP.list.motty && ${D}.PP.list.motty.p && ${D}.PP.list.shifra.p`, "the crew is aboard", 9000);
      }
    } else await g(`(Object.assign(${Y}.S, { own: 0, name: "Gefilte Ship", paid: 240000, day: 1 }), ctx.emit && 0, ${Y}.refresh(), true)`);
    if (part("bills")) {
      const HL = "ctx.highlife.debug"; await g(`(${Y}.S.nights = 0, ${HL}.S.owing = 0, true)`); await g(`(() => { ${Y}.newDay(1000); ${Y}.S.nights = 0; for (let i = 1; i <= 7; i++) ${Y}.newDay(1000 + i); ${Y}.S.trips = 2; return true; })()`);
      const L1 = await g(`${Y}.KEEPER.lines()`); t.check("a week on the bill: the dock, the crew, two trips", L1.length === 3 && /7 nights/.test(L1[0][0]) && L1[0][1] === 2100 && L1[1][1] === 1750 && L1[2][1] === 360, JSON.stringify(L1));
      await g(`(${HL}.coins(100000), ${HL}.bill(), true)`); t.check("Mr. Zeitlin pays it when she can", await g(`${Y}.S.nights === 0 && ctx.highlife.owing === 0 && ${HL}.purse() === 100000 - 4210`), await g(`${HL}.purse()`));
      const wk = () => g(`(() => { ${Y}.S.nights = 7; ${HL}.coins(5); ${HL}.bill(); return { gone: ${Y}.S.crewGone, towed: ${Y}.S.towed, own: ${Y}.S.own, behind: ctx.highlife.behind }; })()`);
      let w = await wk(); t.check("one week behind: a letter only", !w.gone && !w.towed && w.own === 0, JSON.stringify(w)); w = await wk(); t.check("two: the crew leaves with the towels", w.gone && !w.towed, JSON.stringify(w)); await t.frames(12); t.check("nobody's on deck", await g(`!${Y}.PP.list.motty && !${Y}.PP.list.captain`));
      w = await wk(); t.check("three: the harbor tows it", w.towed && w.own === 0, JSON.stringify(w)); await t.frames(40); t.check("an empty berth", await g(`!${Y}.B.ship && ${Y}.B.who.kind === "none"`)); if (shots) { await g(`(${Y}.put(-13, 4, 0, 1.2), true)`); await t.frames(20); await t.shot("towed"); }
      await g(`(${HL}.coins(200000), ctx.highlife.payUp(), true)`); await t.frames(40); t.check("paid: it's back, and so are they", await g(`!${Y}.S.towed && !${Y}.S.crewGone && !!${Y}.B.ship`)); const lt = await g(`${Y}.LOG.filter(l => l.ev === "letter").map(l => l.from)`); t.check("everybody wrote", lt.length === 4, JSON.stringify(lt));
      // four weeks: the auction squares what she owes, never below nothing
      for (let i = 0; i < 4; i++) await wk(); await t.frames(40); t.check("a fourth week: sold at auction, the debt is off it", await g(`${Y}.S.own === null && ctx.highlife.owing === 0 && ctx.highlife.behind === 0`), await g(`JSON.stringify({ o: ctx.highlife.owing, b: ctx.highlife.behind })`)); t.check("somebody else's ship lies there", await g(`${Y}.B.who.kind === "broker"`));
      await g(`(${HL}.coins(300000), ${Y}.buy(0, "Oy Vessel"), true)`); const a = await g(`${HL}.purse()`); const back = await g(`${Y}.letGo()`); t.check("he takes it back for less", back === 144000 && (await g(`${HL}.purse()`)) === a + back, back);
    }
    // the title screen with the name card up: the question ends with it (it never came back, and Mr. Knotkin was "busy" until the page was loaded again)
    await g(`(window.__nm = "waiting", ${D}.nameCard(1, 5).then(v => { window.__nm = v; }), true)`); if (await t.until(`document.querySelector("#ynStern")`, "the name card again", 9000)) { await t.frames(6); await g(`(L3.setState("title"), true)`); await t.frames(10); t.check("the title screen with his card up: no name, and it's over", await g(`window.__nm === null && !document.querySelector("#ynStern")`), await g(`window.__nm`)); }
    t.check("nothing threw", !(await err()), await err());
  },
};
