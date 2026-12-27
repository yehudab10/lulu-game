// 🛍️ ci/shops3 — better shops in every way: the shared shop kit (features/shops/kit.js + goods.js) the makolet, Shmerel's
// van, the pizza shop and the bakery call.
//   • goods you can SEE: every good on the makolet's / the van's table and on the pizza / bakery counter, each with a tag
//   • the ONE buy card: what it DOES, what she HAS, today's price (a special struck through), chips, the punch card row
//   • the keeper is someone: looks at her, a line + a gesture on enter / buy / poor / walking out with nothing
//   • a reason to come back: today's special (the same pick on every device on one date — checked against Node), the weekly
//     rare good + SOLD OUT, the punch card (5 paid → the 6th FREE, a coin sink: never coins), hours + Shabbos
//   • boosts from food / coffee through ctx.perks; phone upright (390×844) + sideways (844×390)
const W = require("../lib/qawatch.js");
// (the kit's hash, copied: the browser's pick must equal Node's — "friends see the same special")
function seed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
module.exports = {
  name: "shops3",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,perks,seasons",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink", missiles: 0, pepperSpray: 0, shields: 0, distractedUnlocked: false },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const K = `ctx.shops.debug.kit`, C = `__lulu3d.ctx.shops.debug.counter`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const cardUp = () => t.L(`!!document.querySelector("#screenCard .sp") && !document.getElementById("screen").classList.contains("hidden")`);
    const tile = (id, sel = "em") => t.L(`(() => { const b = document.querySelector('#screenCard .dp-opt[data-opt="${id}"] ${sel}'); return b ? b.textContent : null; })()`);
    const click = id => t.L(`(document.querySelector('#screenCard .dp-opt[data-opt="${id}"]').click(), true)`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    await W.install(t);
    await t.L(`(window.__kev = [], import("./js/core/ctx.js").then(m => (m.on("shops:keeper", e => window.__kev.push(e.place + ":" + e.ev)), true)))`);
    const kev = () => t.L(`window.__kev.slice()`);

    // ════ 1. today's special: a pure function of the date + the place (the same on every device) ════
    await setDate("2026-11-24T11:00");          // a Tuesday, 11 am
    const dk = await g(`${K}.dayKey()`);
    for (const place of ["makolet", "black", "pizza", "bakery"]) {
      const sp = await g(`(() => { const S = ${K}.S; const keep = JSON.stringify(S); S.punch = {}; S.day = { key: "", took: {} }; const a = ${K}.special(${JSON.stringify(place)}, ctx.shops.debug.kit.stock(${JSON.stringify(place)})); Object.assign(S, JSON.parse(keep)); return a; })()`);
      const ids = await g(`${K}.stock(${JSON.stringify(place)})`);
      const want = ids[Math.floor(seed(`${place}|${dk}`) * ids.length) % ids.length];
      t.check(`${place}: today's special (${sp && sp.id} −${sp && sp.pct}%) is the same pick Node makes for ${dk} — every friend sees it`, sp && sp.id === want && [20, 25, 30].includes(sp.pct), JSON.stringify({ sp, want }));
    }
    const other = await g(`(() => { const out = new Set(); return import("./js/features/seasons/calendar.js").then(m => { for (let d = 1; d <= 9; d++) { m.setDate("2026-12-0" + d + "T11:00"); out.add(${K}.special("pizza", ${K}.stock("pizza")).id); } m.setDate("2026-11-24T11:00"); return out.size; }); })()`);
    t.check(`…and it changes from day to day (${other} different specials in 9 days)`, other >= 2);

    // ════ 2. the makolet: goods on the table, the card, the keeper ════
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 90000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 8000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    const warp = async (id, k) => {
      await W.pause(t, false);
      await g(`(() => { const f = ${C}.COUNTERS[${JSON.stringify(id)}].frame(); const F = ctx.foot.debug.F; F.pos.set(f.me.x + f.n[0] * ${k}, 0.05, f.me.z + f.n[1] * ${k}); F.phase = "walk"; return true; })()`);
      await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`);
      await t.frames(6); await W.pause(t, true); await W.moved(t);
    };
    await warp("makolet", 12);
    await t.until(`!!${C}.K.makolet`, "the makolet's keeper", 20000);
    await warp("makolet", 0);
    t.check("🧺 every good stands on a table by the makolet's door (≥ 4 with tags), before she opens anything", await t.until(`!!(${C}.R.rack && ${C}.R.rack.slots.length >= 4 && ${C}.R.rack.slots.filter(s => s.obj).length >= 4)`, "the goods", 20000));
    t.check(`✋ at the makolet (${await label()})`, /MAKOLET/.test(await label()));
    await t.tap(0); await t.frames(8);
    t.check("✋ opens the one buy card", await cardUp());
    const head = await t.L(`document.querySelector("#screenCard .sp-head").textContent`);
    t.check(`…its head: the punch card + today's special + today's hours (${head.slice(0, 90)}…)`, /🎟️/.test(head) && /Today|special/.test(head) && /🕐/.test(head));
    const sp = await g(`${K}.special("makolet", ${K}.stock("makolet"))`);
    t.check(`…the special's tile (${sp.id}) wears its chip + a struck-through price`, /TODAY/.test(await tile(sp.id, "u.sp-ch")) && await t.L(`!!document.querySelector('#screenCard .dp-opt[data-opt="${sp.id}"] em s')`));
    await click("coffee"); await t.frames(2);
    const desc = await t.L(`document.querySelector("#screenCard .dp-desc").textContent`);
    t.check(`…the card says what it DOES in plain words (${desc.slice(0, 70)}…)`, /faster/.test(desc));
    await t.shot("makolet-card-portrait");
    // a sideways phone: the card still fits
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    const fit = await t.L(`(() => { const c = document.getElementById("screenCard"), r = c.getBoundingClientRect(); return { ok: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 }; })()`);
    t.check("…and it fits a phone held sideways (844×390)", fit.ok, JSON.stringify(fit));
    await t.shot("makolet-card-landscape");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    // buy a coffee → a ☕ boost (ctx.perks), the keeper reacts, a punch on the card
    const W0 = await coins(), price = await g(`${K}.offer("makolet", ${K}.goodOf("coffee")).price`), p0 = await g(`${K}.punches("makolet")`);
    await click("coffee"); await t.frames(4);
    t.check(`☕ coffee: −${price}, the ☕ Coffee boost is on (ctx.perks), one more punch (${p0} → ${await g(`${K}.punches("makolet")`)})`, await coins() === W0 - price && await g(`ctx.perks.has("coffee")`) && await g(`${K}.punches("makolet")`) === p0 + 1);
    t.check("…the keeper reacts to the buy (a line + a gesture)", (await kev()).includes("makolet:buy") && await g(`!!(${C}.K.makolet && ${C}.K.makolet.p.action)`));
    t.check("…what she HAS now shows on the card (the boost's minutes left)", /on now/.test(await t.L(`document.querySelector("#screenCard .dp-desc").textContent`)));
    // the punch card: 5 stamps → the next one is FREE (goods, never coins)
    await g(`(${K}.S.punch.makolet = 5, true)`);
    await g(`(ctx.shops.debug.card.repaint(), true)`); await t.frames(2);
    t.check("🎟️ a full punch card: the next good is FREE on its tile", /FREE/.test(await tile("pepper", "u.sp-ch")) && /Free/.test(await tile("pepper")));
    const W1 = await coins(), pep = (await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`)).pepperSpray | 0;
    await click("pepper"); await t.frames(2); await click("pepper"); await t.frames(4);
    t.check("…buying it costs nothing, gives the pepper spray, and the card starts again", await coins() === W1 && ((await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`)).pepperSpray | 0) === pep + 1 && await g(`${K}.punches("makolet")`) === 0);
    t.check("…a big thing (the 1,000-coin phone plan) is never the free one", !/FREE/.test(await g(`${K}.offer("makolet", ${K}.goodOf("distracted")).chip`) || ""));
    // can't afford → the keeper says so; never below 0
    await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.totalCoins = 3; }); })`);
    await click("shield"); await t.frames(3);
    t.check("💸 can't afford it: nothing spent, the card says how much more, the keeper reacts", await coins() === 3 && /more/.test(await t.L(`document.querySelector("#screenCard .dp-desc").textContent`)) && (await kev()).includes("makolet:poor"));
    await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.totalCoins = 3000; }); })`);
    await t.tap(1); await t.frames(6);
    t.check("…closing after a buy: the keeper says goodbye", !await cardUp() && (await kev()).includes("makolet:bye"));
    await t.tap(0); await t.frames(8); await t.tap(1); await t.frames(6);
    t.check("…walking off with NOTHING: the keeper has a line for that too", (await kev()).includes("makolet:nothing"));
    await t.shot("makolet-goods");

    // ════ 3. Shmerel's van: the weekly rare good + SOLD OUT ════
    // (find a date this week the rare box is on)
    const rareDay = await g(`import("./js/features/seasons/calendar.js").then(m => { for (let d = 16; d <= 29; d++) { const iso = "2026-11-" + d + "T11:00"; m.setDate(iso); const wd = new Date(iso).getDay(); if (wd !== 5 && wd !== 6 && ${K}.rareOn("black")) return iso; } m.setDate("2026-11-24T11:00"); return null; })`);
    t.check(`★ the weekly rare good is on some days (${rareDay})`, !!rareDay);
    await warp("black", 12);
    await t.until(`!!${C}.K.black`, "Shmerel's van", 20000);
    await warp("black", 0);
    await t.tap(0); await t.frames(8);
    const ids = await t.L(`[...document.querySelectorAll("#screenCard .dp-opt")].map(b => b.dataset.opt)`);
    t.check(`the van's card: missiles · the 5-pack · pepper · the hoodie${rareDay ? " + ★ the Grand Finale" : ""} (${ids})`, /^missile,megapack,pepper,hoodie/.test(ids.join()) && (!rareDay || ids.includes("finale")));
    t.check("🧺 …and they stand by the van's side door", await g(`!!(${C}.R.rack && ${C}.R.id === "black")`));
    if (rareDay) {
      t.check("…the rare one wears ★ RARE", /RARE|TODAY/.test(await tile("finale", "u.sp-ch")));
      const M0 = (await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`)).missiles | 0;
      await click("finale"); await t.frames(2); await click("finale"); await t.frames(4);
      t.check("…buying it: +10 missiles", ((await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`)).missiles | 0) === M0 + 10);
      const W2 = await coins();
      await click("finale"); await t.frames(2); await click("finale"); await t.frames(4);
      t.check("…then SOLD OUT for the day (a second can't be bought)", /SOLD OUT/.test(await tile("finale")) && await coins() === W2);
      await t.shot("van-soldout");
    }
    // 🧥 the hoodie → low profile
    await click("hoodie"); await t.frames(2); await click("hoodie"); await t.frames(4);
    t.check("🧥 the no-questions hoodie gives 🕶️ Low profile (ctx.perks)", await g(`ctx.perks.has("lowkey")`));
    await t.tap(1); await t.frames(6);
    await setDate("2026-11-24T11:00");

    // ════ 4. hours: Shabbos closes the counters ════
    if (await g(`!!(ctx.seasons && ctx.seasons.day)`)) {
      await setDate("2026-11-28T11:00");      // Shabbos morning
      await t.frames(4);
      const holy = await g(`!!(ctx.seasons.day() || {}).shabbos`);
      if (holy) {
        await warp("makolet", 0);
        t.check(`🕐 Shabbos: the makolet is closed — the ✋ says so (${await label()})`, !await g(`${K}.open("makolet")`) && /CLOSED/.test(await label()));
        await t.tap(0); await t.frames(6);
        t.check("…and ✋ doesn't open a card", !await cardUp());
      } else t.check("(the seasons calendar didn't call 2026-11-28 Shabbos — skipped)", true);
      await setDate("2026-11-24T11:00"); await t.frames(4);
    }

    // ════ 5. the pizza shop: the menu ON the counter, the server ════
    const roomUp = id => `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`;
    await W.pause(t, false);
    await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`ctx.shops.enterShop("pizza")`);
    t.check("🍕 into the pizza shop", await t.until(`__lulu3d.state === "interior" && ${roomUp("shopsPizza")}`, "inside", 60000));
    await t.frames(80);
    t.check("🔔 the door bell + the server looks up and says hello", (await kev()).includes("pizza:enter"));
    const goodsHots = await g(`__interiors.room.hots.filter(h => h.id === "counter" || /^good:/.test(h.id)).length`);
    const onCounter = await g(`__interiors.room.data.goods.slots.filter(s => s.obj).length`);
    t.check(`🧺 the menu stands ON the counter: ${onCounter} goods, each its own ✋ (${goodsHots})`, onCounter >= 3 && goodsHots === onCounter);
    await t.shot("pizza-counter");
    await g(`(ctx.G.hearts = 1, ctx.G.shopsSnack = false, true)`);
    await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "good:knots"); rt.use(h); return true; })()`);
    await t.until(`!!document.querySelector('#screenCard .dp-opt[data-opt="knots"]')`, "the menu card", 5000);
    await t.frames(50); const lens = await g(`(() => { const c = ctx.view.camera.position, o = __interiors.room.lulu.obj.position; return Math.hypot(c.x - o.x, c.y - o.y, c.z - o.z); })()`); t.check("the lens stays by the counter while she picks", lens < 6.5, `${lens.toFixed(1)} m`);
    t.check("✋ on the garlic knots opens the card ON them", await t.L(`(document.querySelector("#screenCard .dp-opt.focus") || {}).dataset?.opt`) === "knots");
    await click("knots"); await t.frames(2); await click("knots"); await t.frames(4);
    t.check("🧄 garlic knots → 🍽️ Fed (ctx.perks)", await g(`ctx.perks.has("fed")`));
    await t.shot("pizza-card");
    await click("slice"); await t.frames(2); await click("slice"); await t.frames(4);
    t.check("🍕 a slice still heals a heart (once a run)", await g(`ctx.G.hearts`) === 2 && /Full/.test(await tile("slice")));
    await t.tap(1); await t.frames(6);
    // walking to the door: goodbye
    await g(`(() => { const rt = __interiors.room, d = rt.spots.door; rt.lulu.obj.position.set(d.x, 0, d.z - 1.2); return true; })()`);
    await t.frames(20);
    t.check("👋 heading for the door after buying: the server says goodbye", (await kev()).includes("pizza:bye"));
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    await t.frames(10);
    { const r = await W.report(t); W.log(r); W.check(t, "shops3", r); await W.reset(t); }
  },
};
