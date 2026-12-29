// 📡 THE SERVER DID IT AND THE ANSWER GOT LOST: homes (server/homes.mjs itself, in the page), ideas' overtime + ground rent, the ballot's filing. The line here does what it is asked and
// then drops as often as told (window.__lose). Nothing for nothing, nothing paid twice, nothing out of reach for good.
const HTTP = "127.0.0.1:9";
module.exports = {
  name: "lostanswers", query: "&enable=town,foot,realestate,works,coney,careers,careersmayor,cityhall&civicnet=1&mpurl=" + encodeURIComponent("ws://" + HTTP),
  save2d: { totalCoins: 60000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, J = JSON.stringify, coins = () => g(`L3.wallet.coins`), SVR = "ctx.realestate.debug.SVR", OWN = id => g(`!!ctx.realestate.debug.S.owned[${J(id)}]`);
    await t.L(`fetch("/server/homes.mjs").then(r => r.text()).then(s => import(URL.createObjectURL(new Blob([s], { type: "text/javascript" })))).then(m => { const now = Date.now(), ctx = __lulu3d.ctx, off = window.__off = { n: 0 }; window.__lose = 0; window.__log = [];
      const DB = window.__store = m.memoryStore(), H = m.createHomes(DB, { clock: () => Date.now() + off.n, config: { claimGapMs: 0, sweepGapMs: 0 } });
      const I = window.__idea = { id: "iaaaaaaaa3", v: 1, n: "Kugel Kid", town: "coney", i: ["build", "coaster", "coney:extra3", "own", 7, { move: "coaster", theme: "tax", size: 0, speed: 1, safety: 1 }], w: [0, 0, 0, 0, 0], t: now - 1000, b: 0, a: [], c: [], s: [0, 0], yes: 0, no: 0, til: now + 2 * 864e5, mine: 1 };
      const C = window.__civ = { filed: false, asks: 0 };
      const ideas = (a, b) => a === "config" ? { v: 1, now: Date.now(), cfg: { holdDays: 14, keepDays: 4, rushMs: 25000 } } : a === "list" ? { now: Date.now(), list: [I] } : a === "hello" ? { ok: true, now: Date.now(), mine: [I], gone: [] } : a === "keep" ? (I.til - Date.now() > 4 * 864e5 ? { ok: false, why: "early", til: I.til } : (I.til += 14 * 864e5, { ok: true, til: I.til })) : a === "site" ? (I.s[0] ? { ok: false, why: "already" } : (I.s = [Date.now(), 0], { ok: true, row: I })) : { ok: true };
      const civic = a => a === "config" ? { v: 1, cfg: {} } : a.startsWith("state") ? { term: 7, stage: "filing", cands: [], maxAge: 0 } : a === "me" ? { ok: true, cand: C.filed ? "p1" : null } : a === "file" ? (C.asks++, C.filed ? { ok: false, why: "already" } : (C.filed = true, { ok: true, id: "p1", term: 7 })) : a === "unfile" ? (C.filed = false, { ok: true }) : { ok: true };
      const old = window.fetch; window.fetch = async (u, o) => { const p = String(u).split("${HTTP}")[1]; if (!p) return old(u, o); const [path, q] = p.split("?"), b = o && o.body ? JSON.parse(o.body) : null; let r;
        if (path.startsWith("/homes/")) r = await H.handle(path, o && o.method || "GET", b || Object.fromEntries(new URLSearchParams(q || "")), "1.1.1.1"); else r = { status: 200, body: path.startsWith("/ideas/") ? ideas(path.slice(7), b) : path.startsWith("/civic/") ? civic(path.slice(7)) : { off: 1 } };
        if (b) window.__log.push(path); if (b && window.__lose > 0 && /claim|keep|site|\\/file|appeal/.test(path)) { window.__lose--; throw new TypeError("the line dropped"); }
        return new Response(JSON.stringify(r.body), { status: r.status, headers: { "Content-Type": "application/json" } }); }; return true; })`);
    await g(`(L3.setState("playing"), ctx.town.load("lakewood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood", 90000)) return; await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.homes().length > 40`, "in Lakewood", 20000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); if (!await t.until(`__lulu3d.ctx.realestate.debug.SV.on`, "the registry is up", 30000)) return;
    const L = await g(`ctx.realestate.listings().slice(0, 3).map(r => r.id)`), hello = async () => { await g(`${SVR}.hello()`); await t.frames(5); }, there = id => t.L(`(window.__store.get(${J(id)}) || {}).owner || ""`), until0 = id => t.until(`!window.__store.get(${J(id)})`, "the server lets go of it", 20000);
    // ── homes: one answer lost ──
    let c0 = await coins(); await t.L(`(window.__lose = 1, true)`); let r = await g(`ctx.realestate.buyAt(${J(L[0])}, 900)`); await hello();
    t.check("🏠 one answer lost: bought, paid once, on the server", r === "" && await coins() === c0 - 900 && await OWN(L[0]) && !!await there(L[0]), J([r, c0, await coins()]));
    // …all of them lost, and she can't pay in the end: it isn't hers, not now and not later
    await t.L(`(window.__lose = 9, true)`); r = await g(`(() => { const p = ctx.realestate.buyAt(${J(L[1])}, 900), n = L3.wallet.coins; L3.wallet.spend(n); window.__n = n; return p; })()`); await t.L(`(window.__lose = 0, true)`); const had = await there(L[1]);
    await until0(L[1]); await hello(); await hello(); t.check("🏠 every answer lost and the coins gone meanwhile: no house for nothing, and it's for sale again", r === "coins" && !!had && !await OWN(L[1]) && !await there(L[1]), J([r, had, await OWN(L[1]), await there(L[1])])); await g(`(L3.wallet.add(window.__n), true)`);
    // …the page closed in the middle of signing: asked for, never paid
    await t.L(`(window.__lose = 9, true)`); await g(`${SVR}.claim(${J(L[1])})`); await t.L(`(window.__lose = 0, true)`); await g(`(ctx.realestate.debug.S.owned, true)`); const mid = await there(L[1]); await hello(); const during = await OWN(L[1]);
    await t.L(`(window.__pn = performance.now, performance.now = () => window.__pn.call(performance) + 70000, true)`); await hello(); await t.frames(20); await until0(L[1]); await t.L(`(performance.now = window.__pn, true)`); t.check("🏠 asked for and never paid (the page closed): it goes back, it doesn't come home", !!mid && !during && !await OWN(L[1]), J([mid, during, await OWN(L[1])]));
    // …sold and bought back while "I let it go" was still waiting
    await g(`(${SVR}.release(${J(L[0])}), delete ctx.realestate.debug.S.owned[${J(L[0])}], true)`); c0 = await coins(); r = await g(`ctx.realestate.buyAt(${J(L[0])}, 900)`); await t.frames(200); await hello(); t.check("🏠 let go and bought back at once: still hers", r === "" && await OWN(L[0]) && !!await there(L[0]) && await coins() === c0 - 900, J([r, await there(L[0])]));
    // …won in court, the answer lost: won
    await g(`(ctx.realestate.debug.S.owned[${J(L[0])}].seized = Date.now(), true)`); await t.L(`(() => { const h = window.__store.get(${J(L[0])}); h.seized = 0; window.__store.put(h); return true; })()`); c0 = await coins(); const v = await g(`ctx.realestate.debug.verdict(${J(L[0])})`); t.check("⚖️ she had won the house back already: it's hers", v.won && await OWN(L[0]) && await coins() === c0, J(v));
    // ── the ballot ──
    const N = "window.__CV"; await t.L(`import("./js/features/careers/civic.js").then(m => { window.__CV = m; return m.probe(); })`); await t.L(`(window.__lose = 1, true)`); const f = await g(`${N}.file("midwood", 1, null)`); t.check("🗳️ filed, the answer lost: she's on the ballot, once", f && f.ok && f.id === "p1", J(f));
    const f2 = await g(`${N}.file("midwood", 1, null)`); t.check("🗳️ on it already and never filed at home: that place is hers to pay for", f2 && f2.ok && f2.id === "p1", J(f2)); await g(`${N}.unfile("midwood")`); t.check("🗳️ no coins for the fee: off it again", !await t.L(`window.__civ.filed`));
    // ── ideas: overtime, the ground rent ──
    await t.L(`(() => { const D = __lulu3d.ctx.works.debug, n = Date.now(); D.D().lots["coney:extra3"] = { kind: "ride", r: { move: "coaster", theme: "tax", size: 0, speed: 1, safety: 1, seed: 7 }, id: "iaaaaaaaa3", t0: n - 1000, openAt: 0, mins: 9, paid: 2000, box: 0, beats: 0, coat: 0 }; return true; })()`); await t.L(`__lulu3d.ctx.works.debug.sync(true, "coney")`);
    const H = "ctx.works.debug.H", lot = `"coney:extra3"`, rent = await g(`${H}.rent(${lot})`), over = await g(`${H}.rushCost(${H}.shown(${lot}))`);
    c0 = await coins(); await t.L(`(window.__lose = 1, true)`); r = await g(`${H}.keep(${lot})`); t.check("🎢 the ground rent, the answer lost: two more weeks, paid once", r === "" && rent > 0 && await coins() === c0 - rent, J([r, rent, c0, await coins()]));
    c0 = await coins(); await t.L(`(window.__lose = 1, true)`); r = await g(`${H}.rush(${lot})`); t.check("🎢 overtime, the answer lost: the crew is at it, paid once", r === "" && over > 0 && await t.L(`!!window.__idea.s[0]`) && c0 - await coins() > 0 && c0 - await coins() <= over, J([r, over, c0, await coins()]));
    c0 = await coins(); r = await g(`${H}.rush(${lot})`); t.check("🎢 …asked for again: nothing more to pay", r === "off" && await coins() === c0, J([r, c0, await coins()]));
  },
};
