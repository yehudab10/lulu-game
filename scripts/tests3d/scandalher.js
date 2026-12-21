// 📰 HER OWN SCANDAL (features/scandal — ci/scandal, roadmap 67 slice 4): what being in the paper costs her, and the way back.
//   • power's door: a story about her → the street trusts her less (react), her heat is read by the world:
//     her shop's ORDERS pay a thinner margin while it runs (playershops › orders.js asks ctx.scandal.shoppers; the goods'
//     cost always comes back), the co-op BOARD reads the Shmooze (highlife › penthouse.js story's heat)
//   • she runs a company (corporate's CEO rung): its books + its ticker feel it
//   • THE WAY BACK, in 📱 (the 📰 row): 🎙️ say sorry on KVETCH (the way back starts today: it fades faster) · 🎁 make it right
//     (a sink × the story's size: it cools more; react generous) · or time
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,power,cityhall,corporate,stocks,scandal,community,connect,highlife,playershops";
module.exports = {
  name: "scandalher",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SHOTS = process.argv.includes("--shots");
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SC = `ctx.scandal`, SD = `ctx.scandal.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(${SD}.reset(), ${SD}.FORCE.holy = false, ctx.power.debug.reset(), true)`);

    let board0 = 0;
    await step("before", async () => {
      t.check("nothing about her: heat 0, her shop's customers don't mind", (await g(`${SC}.herHeat()`)) === 0 && (await g(`${SC}.shoppers()`)) === 1);
      board0 = await t.L(`import("./js/features/highlife/penthouse.js").then(m => m.story("lease").heat)`);
    });

    let id = "";
    await step("she's in the paper", async () => {
      const tr0 = await g(`ctx.react.level("trusted", "street")`);
      id = await g(`ctx.power.scandal({ size: 2, head: "LOCAL MACHER'S PARKING PERMIT SIGNED BY HER OWN CAT" }).id`);
      await g(`(${SD}.tick(), true)`);
      const h = await g(`${SC}.herHeat()`), k = await g(`${SC}.shoppers()`);
      t.check(`🔥 her heat ${h.toFixed(2)} → her shop's orders keep ${Math.round(k * 100)} % of the margin`, h > 0.5 && k < 1 && k >= 0.6);
      const b1 = await t.L(`import("./js/features/highlife/penthouse.js").then(m => m.story("lease").heat)`);
      t.check(`🏢 the co-op board reads the Shmooze (its heat ${board0} → ${b1.toFixed(2)})`, b1 > board0);
      t.check("🗣️ the street trusts her less (a deed about her, Yenta saw it)", await g(`ctx.react.debug.S.deeds.some(d => d.k === "scandal:her")`) && (await g(`ctx.react.level("trusted", "street")`)) <= tr0);
      t.check("📱 the 📰 row: you're in the paper", await g(`ctx.phone.where().notices.includes("scandal")`));
      await g(`(ctx.phone.openPhone("messages", { pin: "scandal" }), true)`); await t.frames(30);
      const txt = await t.L(`document.body.textContent`);
      t.check("📱 …with the way back: say sorry on KVETCH, make it right", /say sorry/.test(txt) && /Make it right/.test(txt));
      if (SHOTS) for (const [w, hh] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: hh }); await t.frames(20); await t.shot(`way-${w}x${hh}`); }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(10);
    });

    await step("the way back", async () => {
      const R = `${SD}.R`, s = `${SC}.stories().find(x => x.id === ${JSON.stringify(id)})`;
      const plain = await g(`(() => { const x = Object.assign({}, ${s}); return ${R}.heat(x, ${SD}.S.played + 2); })()`);
      const said = await g(`${SC}.way(${JSON.stringify(id)}, "sorry")`);
      t.check(`🎙️ sorry on KVETCH: "${said.slice(0, 50)}…"`, /DR\. FEH/.test(said));
      const sorry = await g(`${R}.heat(${s}, ${SD}.S.played + 2)`);
      t.check(`🎙️ …it fades faster (in 2 days ${plain.toFixed(2)} → ${sorry.toFixed(2)})`, sorry < plain);
      t.check("🎙️ once: saying it again changes nothing", /up to the town/.test(await g(`${SC}.way(${JSON.stringify(id)}, "sorry")`)));
      const c0 = await coins();
      const am = await g(`${SC}.way(${JSON.stringify(id)}, "amends")`);
      t.check(`🎁 make it right: ${c0 - (await coins())} to the Kugel Fund (a sink)`, c0 - (await coins()) === 120 && /Kugel Fund/.test(am));
      const amend = await g(`${R}.heat(${s}, ${SD}.S.played + 2)`);
      t.check(`🎁 …it cools more (${sorry.toFixed(2)} → ${amend.toFixed(2)}); react generous`, amend < sorry && await g(`ctx.react.debug.S.deeds.some(d => d.k === "scandal:amends")`));
      await g(`(${SD}.S.played += 6, true)`);
      t.check("🌅 days later: cold again — the board and her customers forget", (await g(`${SC}.herHeat()`)) === 0 && (await g(`${SC}.shoppers()`)) === 1);
    });

    await step("careers' own scandals", async () => {
      await g(`(ctx.power.scandal(), L3.emit("careers:scandal", { kind: "badArrest", role: "cop", town: "midwood" }), true)`);
      t.check("👮 careers:scandal after power's door → that story gets careers' headline (one story, not two)", await g(`(() => { const L = ${SC}.stories().filter(s => s.who === "lulu"); const last = L[L.length - 1]; return /SUSPICIOUSLY CALM/.test(last.head) && last.src === "careers:badArrest" && !/SUSPICIOUSLY CALM/.test((L[L.length - 2] || {}).head || ""); })()`));
      const n0 = await g(`${SC}.stories().filter(s => s.who === "lulu").length`);
      await g(`(L3.emit("careers:scandal", { kind: "bench", role: "judge", town: "midwood" }), ctx.power.scandal(), true)`);
      await t.frames(4);
      t.check("⚖️ careers:scandal before power's door → power's story carries it (still one)", (await g(`${SC}.stories().filter(s => s.who === "lulu").length`)) === n0 + 1 && await g(`${SC}.stories().some(s => /RUGELACH/.test(s.head) && s.src === "careers:bench")`));
    });

    await step("her company", async () => {
      await g(`(() => { const D = ctx.careers.debug; D.hire("corp"); D.S().roles.corp.rank = 5; ctx.corp.debug.SAVE.job = "aba"; return true; })()`);
      const j = await g(`ctx.corp.job()`);
      const rep0 = await g(`ctx.corp.books("aba").rep`), ev0 = await g(`((ctx.stocks.debug.S.ev || {}).STICKR || []).length`);
      await g(`(ctx.power.scandal({ size: 2 }), ${SD}.tick(), true)`);
      t.check(`🏢 she runs Gold Star (${j && j.title}): its books feel her story (rep ${rep0} → ${await g(`ctx.corp.books("aba").rep`)})`, !!j && j.rung >= 4 && (await g(`ctx.corp.books("aba").rep`)) < rep0);
      t.check("📈 …and its ticker moves on the news", !(await g(`ctx.stocks.on`)) || (await g(`((ctx.stocks.debug.S.ev || {}).STICKR || []).length`)) > ev0);
    });
  },
};
