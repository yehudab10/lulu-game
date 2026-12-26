// 💰 ci/earn — more ways to earn, never more buttons. Stage 1: one-time FIRSTS (a first visit to a place, a first
// time doing a thing — each pays once for good, capped per real day),
// the neighbours' favours pay more (homes' DAY_CAP).
module.exports = {
  name: "earn",
  query: "&enable=world,foot,earn,homes,town",
  viewport: { width: 1280, height: 720 },
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = t.game;
    const coins = () => g(`L3.wallet.coins`);
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => { m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}); return true; })`);
    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "in the world", 60000)) return;
    t.check("ctx.earn is there", await g(`!!ctx.earn && typeof ctx.earn.firsts === "function"`));
    const D = await g(`({ PLACE: ctx.earn.debug.PLACE, CAP: ctx.earn.debug.DAY_CAP, fare: ctx.earn.debug.FIRSTS.hustleFares.pay })`);

    // 📍 a first visit pays once
    let c0 = await coins();
    await emit("interior:enter", { id: "bank" }); await t.frames(2);
    t.check(`📍 first time in the bank: +${D.PLACE}`, (await coins()) - c0 === D.PLACE, `${c0} → ${await coins()}`);
    // (ci/polish4: the toast waits for a room's name plaque — here there is none, so it shows ~0.7 s later)
    t.check("…a gold toast says so (no pop-up)", !!(await t.until(`[...document.querySelectorAll(".toast, .lt-toast, [class*=toast]")].some(e => /First time here/.test(e.textContent))`, "the first-time toast", 30000)) && !(await g(`ctx.dialogOpen`)));
    c0 = await coins();
    await emit("interior:enter", { id: "bank" }); await t.frames(2);
    t.check("…the second time: nothing", (await coins()) === c0);
    await emit("interior:enter", { id: "storefront" }); await t.frames(2);
    t.check("the shared storefront room itself pays nothing (each shop pays through storefronts:enter)", (await coins()) === c0);
    await emit("storefronts:enter", { id: "midwood:3", shop: "knish", town: "midwood" }); await t.frames(2);
    t.check(`a shop: +${D.PLACE}, once`, (await coins()) - c0 === D.PLACE);
    c0 = await coins();
    await emit("storefronts:enter", { id: "midwood:3", shop: "knish", town: "midwood" }); await t.frames(2);
    t.check("…not twice", (await coins()) === c0);

    // ⭐ a first time doing a thing
    await emit("stat", { id: "hustleFares", n: 1 }); await t.frames(2);
    t.check(`⭐ the first taxi fare: +${D.fare}`, (await coins()) - c0 === D.fare);
    c0 = await coins();
    await emit("stat", { id: "hustleFares", n: 1 }); await t.frames(2);
    t.check("…the second fare: no first-time coins", (await coins()) === c0);
    await emit("stat", { id: "crashes", n: 1 }); await t.frames(2);
    t.check("a stat that isn't a first pays nothing", (await coins()) === c0);

    // 🪑 a small first from another feature (ctx.earn.first — ci/useit, ci/safes): once, SMALL_FIRST, ≤ SMALL_DAY a day
    const SM = await g(`(() => import("./js/features/earn/data.js").then(m => ({ pay: m.SMALL_FIRST, day: m.SMALL_DAY })))()`);
    t.check(`🪑 ctx.earn.first("bench") → +${SM.pay}`, (await g(`ctx.earn.first("bench", "Your first sit on a bench")`)) === SM.pay && (await coins()) - c0 === SM.pay);
    t.check("…not twice", (await g(`ctx.earn.first("bench", "Your first sit on a bench")`)) === 0);
    t.check("…a bad id pays nothing", (await g(`ctx.earn.first("<b>x</b>", "x")`)) === 0);
    let smallN = 1;
    for (let k = 0; k < 12; k++) if (await g(`ctx.earn.first("prop${k}", "A prop")`)) smallN++;
    t.check(`…no day cap any more (ci/limits): all 13 paid, once each (${smallN})`, smallN === 13);
    t.check("…and each is marked as had (never again)", await g(`ctx.earn.firsts().some(f => f.key === "use:prop11")`) && !(await g(`ctx.earn.first("prop11", "A prop")`)));
    // (somebody in her passenger seat — a cab fare, the car salesman on a test drive — is no hitchhiker)
    { const stat = id => t.L(`import("./js/core/ctx.js").then(m => { m.emit("stat", { id: "${id}", n: 1 }); return 1; })`), had = () => g(`ctx.earn.firsts().some(f => f.key === "do:passengers")`), a0 = await coins(); await stat("passengers"); await t.frames(3); const a1 = await coins(), h1 = await had(); await stat("hitchhikers"); await t.frames(3); const a2 = await coins(); await stat("hitchhikers"); await t.frames(3);
      t.check("a rider isn't \"your first hitchhiker\"; a real one is, once", !h1 && a1 === a0 && a2 === a1 + 50 && await had() && await coins() === a2, `${a0} → ${a1} → ${a2} → ${await coins()}`); }
    c0 = await coins();

    // no day cap (ci/limits): even past the old 300 of firsts a day, a new place pays — once ever
    await g(`(ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP - 10, true)`);
    await emit("interior:enter", { id: "hospital" }); await t.frames(2);
    t.check("past the old day cap: a new place still pays (once ever)", (await coins()) - c0 === D.PLACE);
    t.check("today's ledger counts it", (await g(`ctx.earn.today().paid`)) === (await g(`ctx.earn.debug.DAY_CAP`)) - 10 + D.PLACE);

    // 🏡 the neighbours' favours
    t.check("🏡 the neighbours' favours: full pay up to 300 a real day (ci/paywell), then small change (earn's gentle slope, unit 75)", (await g(`ctx.homes.jobs().cap`)) === 300 && (await g(`ctx.homes.jobs().unit`)) === 75);
    {   // ci/limits + golden rule 14 › More never makes less: 60 favours in one day — every one still pays (≥ 1), less and less, gently
      const r = await g(`(() => { const out = []; for (let i = 0; i < 60; i++) out.push(ctx.homes.pay("groceries")); return { out, coins: ctx.homes.jobs().coins }; })()`);
      t.check(`…60 favours in a day: ${r.out.slice(0, 12).join(", ")}, … = ${r.coins} (≤ 240): each pays ≥ 1, the late ones small change`, r.coins <= 240 && r.out.every(x => x >= 1) && r.out[2] < r.out[0] && r.out.slice(40).every(x => x <= 2) && r.out.every((x, i) => !i || x <= r.out[i - 1]), JSON.stringify(r));
    }

    // Dina's mode: nothing
    await g(`(ctx.earn.debug.E.d = "1999-1-1", ctx.G.mode = "dina", true)`);
    c0 = await coins();
    await emit("interior:enter", { id: "school" }); await t.frames(2);
    t.check("Dina's mode keeps its own economy (no firsts)", (await coins()) === c0 && (await g(`!ctx.earn.firsts().some(f => /school/.test(f.key))`)));
    await g(`(ctx.G.mode = "cruise", true)`);
    t.check("no coins ever below zero", (await coins()) >= 0);
  },
};
