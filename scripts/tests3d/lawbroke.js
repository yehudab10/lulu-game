// 🚓 A law scene whose script BREAKS (a bug throws in the middle of it) still ends: court is postponed or its verdict runs its course, booking goes on to
// the cell, the cell lets her out still wanted, a sentence counts as served, an arrest still ends in jail, the walk-out still puts her outside. Broken on
// purpose at one point after another (law/scene.js › CRASH: the n-th check() throws). Nothing is paid before a verdict, nothing is ever paid out.
module.exports = {
  name: "lawbroke", viewport: { width: 844, height: 390 }, query: "&enable=law,foot,atmos,places&randomCalls=0",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, coins = () => t.L(`window.__law`), crash = n => t.L(`import("./js/features/law/scene.js").then(m => { m.CRASH.n = ${n}; return true; })`);
    const left = () => t.L(`import("./js/features/law/scene.js").then(m => m.CRASH.n)`), file = () => g(`ctx.law.warrants.length`), out = `["playing", "footRun"].includes(__lulu3d.state)`;
    const clean = () => t.L(`import("./js/features/law/rules.js").then(m => { m.clearWanted(); m.clearLockup(); return true; })`);
    await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), ctx.law.hold(99999), true)`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 30000)) return;
    // (only what moves while a law scene is on: driving about between them she picks coins up off the road)
    await t.L(`import("./js/core/ctx.js").then(m => { window.__law = 0; window.__bribe = 0; m.on("wallet", e => { if (/^law/.test(__lulu3d.state)) { window.__law += e.delta; if (window.__onBribe && __lulu3d.state === "lawCourt" && e.delta < 0) { window.__bribe = -e.delta; window.__onBribe(); } } }); return true; })`);
    let mine = 0;
    const go = async (state, data, n, label, end, ms = 60000) => {
      await clean(); await g(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), L3.state === "playing" || L3.setState("playing"), true)`); await t.frames(3);
      await crash(n); await g(`(L3.setState(${JSON.stringify(state)}, ${typeof data === "string" ? data : JSON.stringify(Object.assign({ sResume: 5200 }, data))}), true)`);
      const T = Date.now(); let st = ""; while (Date.now() - T < ms) { await t.frames(6); st = await g(`ctx.state`); if (await t.L(end)) break; await t.key("Enter"); }
      const broke = (await left()) === 0; await crash(0); if (broke) mine++;
      return { ok: await t.L(end), st: await g(`ctx.state`), broke };
    };
    // court: at point after point, up to the walk out
    for (const n of [1, 3, 5, 8, 12]) {
      const c0 = await coins(), r = await go("lawCourt", { charges: ["SPEEDING"] }, n, "court", out), f = await file(), c1 = await coins();
      t.check(`court breaks at point ${n}: she is out`, r.ok, JSON.stringify(r)); if (r.broke && f) t.check(`…postponed: nothing paid, still on file`, c1 === c0 && f === 1, `${c0} -> ${c1}, ${f}`); t.check("…no coins made", c1 <= c0, `${c0} -> ${c1}`);
    }
    // she bribes the jury (paid BEFORE the verdict) and right then it breaks: exactly that is hers again
    { await clean(); await crash(0); await g(`(ctx.foot && ctx.foot.active && ctx.foot.end("test"), L3.state === "playing" || L3.setState("playing"), true)`); await t.frames(3);
      await t.L(`import("./js/features/law/scene.js").then(m => { window.__bribe = 0; window.__onBribe = () => { m.CRASH.n = 1; }; return true; })`);
      await t.L(`import("./js/features/law/data.js").then(m => { const P = m.DEFENSE_POOL; window.__pool = P.slice(); P.splice(0, P.length, ...window.__pool.filter(o => o.bribe)); return P.length; })`);          // (three of the pool are drawn: only the bribe in it)
      const c0 = await coins();
      await g(`(L3.setState("lawCourt", { charges: ["SPEEDING"], sResume: 5200 }), true)`); let asked = false; const T = Date.now();
      while (Date.now() - T < 60000 && !await t.L(out)) { await t.frames(6);
        const at = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog.open .opt")]; const x = b.find(e => /Bribe/.test(e.textContent)); if (x && getComputedStyle(x).opacity === "1") { x.click(); return 1; } return b.length ? 2 : 0; })()`);
        if (at === 1) asked = true; else if (!at) await t.key("Enter"); }
      const paid = await t.L(`window.__bribe`), c1 = await coins(); await t.L(`import("./js/features/law/data.js").then(m => { window.__onBribe = null; m.DEFENSE_POOL.splice(0, m.DEFENSE_POOL.length, ...window.__pool); return true; })`); if (await left() === 0 && paid) mine++;
      t.check(`she bribed the jury (${paid}), then it broke: out, that sum is hers again, still on file`, asked && paid > 0 && await t.L(out) && c1 === c0 && await file() === 1, `${c0} -> ${c1}, asked ${asked}`); }
    // booked: a break on the way in goes on to the cell; back in the cell (a reload) it lets her out, still wanted
    const menu = `/BOOKED/.test((document.querySelector("#screenCard") || {}).textContent || "") && !document.querySelector("#screen").classList.contains("hidden")`;
    { const c0 = await coins(), r = await go("lawJail", { charges: ["SPEEDING"] }, 1, "jail", menu); t.check("booking breaks: on to the cell and its choices", r.ok && r.broke && r.st === "lawJail", JSON.stringify(r)); t.check("…nothing paid", await coins() === c0, `${c0} -> ${await coins()}`); }
    { const c0 = await coins(); await clean(); const r = await go("lawJail", { resume: { charges: ["SPEEDING"], bail: 60 }, serve: null }, 1, "cell", out); t.check("back in the cell after a reload, it breaks: out, still wanted", r.ok && r.broke && await file() === 1, JSON.stringify(r)); t.check("…nothing paid", await coins() === c0, `${c0} -> ${await coins()}`); }
    { const c0 = await coins(), r = await go("lawJail", { serve: { days: 29, total: 30 } }, 1, "serve", out, 90000); t.check("a sentence breaks: served, she is out, nobody after her", r.ok && await file() === 0, JSON.stringify(r)); t.check("…no fee twice, no coins made", await coins() <= c0); }
    for (const n of [1, 4]) { const r = await go("lawArrest", { charges: ["SPEEDING"] }, n, "arrest", `__lulu3d.state === "lawJail"`); t.check(`an arrest breaks at point ${n}: she is taken in all the same`, r.ok && r.broke, JSON.stringify(r)); }
    for (const n of [1, 3]) { const r = await go("lawExit", { kind: "police", dest: "foot", caption: "Out" }, n, "exit", out); t.check(`the walk-out breaks at point ${n}: she is outside`, r.ok, JSON.stringify(r)); }
    // pulled over: he lets her go. She's the cop: the stop is over. A hearing at 2B: it counts as sat through, back where she came from
    for (const n of [1, 3]) { const c0 = await coins(), r = await go("lawBust", `{ unit: null, reason: "SPEEDING", charges: ["SPEEDING"] }`, n, "bust", `["playing", "footRun", "lawJail"].includes(__lulu3d.state)`); t.check(`a traffic stop breaks at point ${n}: she is driving again, nothing on file`, r.ok && r.st === "playing" && (!r.broke || await file() === 0), JSON.stringify(r)); t.check("…no coins made", await coins() <= c0); }
    { const c0 = await coins(), r = await go("lawStop", `{ target: ctx.traffic.add("sedan", ctx.car.s + 20, 5.25, 1, 4) }`, 1, "stop", out); t.check("her own stop breaks: she is driving again", r.ok && r.broke, JSON.stringify(r)); t.check("…no coins made", await coins() <= c0); }
    { const r = await go("placesHearing", `{ id: "shloime", n: 0, back: () => { window.__hb = 1; L3.setState("playing"); return true; } }`, 2, "hearing", out); t.check("a hearing breaks: back where she came from", r.ok && r.broke && await t.L(`window.__hb === 1`), JSON.stringify(r)); }
    // "is anybody after her right now": a chase is, an old warrant isn't
    { await clean(); await g(`(L3.state === "playing" || L3.setState("playing"), true)`); await g(`(ctx.law.addWarrant("SPEEDING"), true)`); const a = await g(`[ctx.law.wanted, ctx.law.hunted]`); await g(`(ctx.law.hold(0), ctx.law.startChase("SPEEDING"), true)`); await t.frames(3);
      const b = await g(`ctx.law.hunted`); t.check("hunted: not for a warrant on file, yes in a chase", a[0] === 1 && a[1] === false && b === true, JSON.stringify([a, b])); await g(`(ctx.law.clearHeat("", { lowKey: false }), ctx.law.hold(99999), true)`); await clean(); }
    t.check(`the script really broke, over and over (${mine} times)`, mine >= 14);
    const E = t.errors.filter(e => !/scene's script broke/.test(e)); t.check("no other error", E.length === 0, E.slice(0, 3).join(" | ").slice(0, 400)); t.errors.length = 0;
    await clean(); await g(`(L3.state === "playing" || L3.setState("playing"), true)`);
  },
};
