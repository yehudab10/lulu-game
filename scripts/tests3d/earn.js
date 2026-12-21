// 💰 ci/earn — more ways to earn, never more buttons. Stage 1: one-time FIRSTS (a first visit to a place, a first
// time doing a thing — each pays once for good, capped per real day), Ima's list pays more (+ a 🌟 good-day bonus at
// dinner: no wreck / arrest / ticket / ER / camera flash), the neighbours' favours pay more (homes' DAY_CAP).
module.exports = {
  name: "earn",
  query: "&enable=world,foot,day,earn,homes,town",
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
    t.check(`…at most ${SM.day} of them a real day (${smallN} paid)`, smallN * SM.pay <= SM.day && smallN === Math.floor(SM.day / SM.pay));
    t.check("…and the capped ones aren't marked as had", await g(`!ctx.earn.firsts().some(f => f.key === "use:prop11")`));
    c0 = await coins();

    // the daily cap: past it a first isn't recorded (it pays another day)
    await g(`(ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP - 10, true)`);
    await emit("interior:enter", { id: "hospital" }); await t.frames(2);
    t.check(`past today's cap (${D.CAP}): no coins…`, (await coins()) === c0);
    t.check("…and not marked as had", await g(`!ctx.earn.firsts().some(f => /hospital/.test(f.key))`));
    await g(`(ctx.earn.debug.E.d = "1999-1-1", true)`);
    await emit("interior:enter", { id: "hospital" }); await t.frames(2);
    t.check("a new day: it pays", (await coins()) - c0 === D.PLACE);
    t.check("today's ledger", (await g(`ctx.earn.today().paid`)) === D.PLACE);

    // 📝 Ima's list + the 🌟 good day; 🏡 the neighbours' favours
    const P = await g(`ctx.day.PAY`);
    t.check(`Ima's list: ${P.item} an item, ${P.home} at dinner, a good day +${P.good}`, P.item === 25 && P.home === 60 && P.good === 100);
    t.check("a good day so far", !(await g(`ctx.day.debug.DAY.bad`)));
    await emit("law:bust", { outcome: "free" }); await t.frames(1);
    t.check("let off with a warning: still a good day", !(await g(`ctx.day.debug.DAY.bad`)));
    await emit("law:bust", { outcome: "ticket" }); await t.frames(1);
    t.check("a ticket spoils it (no good-day bonus tonight)", (await g(`ctx.day.debug.DAY.bad`)) === "ticket");
    t.check("🏡 the neighbours' favours: full pay up to 120 a real day, then small change (tail 40)", (await g(`ctx.homes.jobs().cap`)) === 120 && (await g(`ctx.homes.jobs().tail`)) === 40);
    {   // ci/limits: no wall — 60 favours in one day keep paying something, less and less; the day stays under cap + tail (rule 5)
      const r = await g(`(() => { const out = []; for (let i = 0; i < 60; i++) out.push(ctx.homes.pay("groceries")); return { out, coins: ctx.homes.jobs().coins }; })()`);
      t.check(`…60 favours in a day: ${r.out.slice(0, 12).join(", ")}, … = ${r.coins} (≤ 160), the late ones nearly nothing`, r.coins <= 160 && r.out[0] > 0 && r.out[2] < r.out[0] && r.out.slice(40).reduce((a, b) => a + b, 0) <= 3, JSON.stringify(r));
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
