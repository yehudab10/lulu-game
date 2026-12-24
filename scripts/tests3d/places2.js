// 📍 WHAT EACH PLACE IS GOOD FOR (features/goodfor + small hooks in pins / perks; ci/places2 — the owner 2026-12-04:
// "Places should have more usefulness … why he'd ever buy a house"):
//   • the 📱 🗺️ Map: every place with a real use has one plain "what you get here" line under its row — the ones this
//     branch added are walked into and USED here (the boost / heart / thing is really on after), the others name a use
//     another feature's own test covers (perks, shops3, fuel, carcare, dealers); a phone held upright fits the card
//   • the boosts say where they came from (the strip's label, 📱 › ✨ Boosts)
//   • 🏥 a check-up (hearts to full, 15, once a real day, no charge when fine) · 🚓 the Neighbourhood Watch (🕶️, once a day,
//     not while wanted) · 🏦 a safe-deposit box (rent once, a 2nd stash) · 🏛️ a parking permit (her cars in that town are
//     never towed for a day) · 🎳 a finished game → 😎 (once a day) · 🎓 the coffee room → ☕ (once a day) · 🅿️ a rest
//     area → 💤 a power nap (once a day)
//   • 🏘️ a home in a town = the locals' price at that town's tills (5 %, ≤ 20 a buy) — and not elsewhere
//   • nothing here ever PAYS a coin
module.exports = {
  name: "places2",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,foot,town,interiors,airport,realestate,decor,law,houseitems,cars,garage,phone,homes,perks,heist,cityhall,yeshiva,places,exits,shops,lanes,fuel,carcare",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "tushla_nu"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    const room = `window.__interiors.room`;
    const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const talk = async (code, label, pickRe = null, max = 80) => {
      for (let i = 0; i < max; i++) {
        if (await g(code)) return true;
        const o = await opts();
        if (o.length) {
          const k = pickRe ? o.findIndex(x => pickRe.test(x)) : -1;
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k >= 0 ? k : o.length - 1}].click()`);
          await t.frames(3); continue;
        }
        await t.tap(0); await t.frames(3);
      }
      t.check(label, false, "never reached: " + code + " · " + (await dialog()).slice(0, 140));
      return false;
    };
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const at = id => g(`(() => { const r = ${room}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false;
      const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32); if (r.vel) r.vel.set(0, 0, 0);
      o.rotation.y = Math.atan2(h.x - o.position.x, h.z - o.position.z); return true; })()`);
    const near = () => g(`(${room} && ${room}.near) ? ${room}.near.id : null`);
    const label = id => g(`(() => { const h = ${room}.hots.find(h => h.id === ${JSON.stringify(id)}); return h ? (typeof h.label === "function" ? h.label() : h.label) : null; })()`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    /** Walk into interior `id` (from the road), → true when it's up. */
    const enter = async id => {
      await playing();
      await g(`(window.__exited = 0, ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => { window.__exited++; L3.setState("playing"); } }))`);
      return t.until(`${room} && ${room}.ready && ${room}.def.id === ${JSON.stringify(id)}`, "in " + id, 60000);
    };
    const leave = async () => { await closeAll(); await g(`(${room} && ${room}.leave(), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "back out", 20000); };
    /** Stand at my ✋, check it's the one she gets, press it. */
    const use = async (id, what) => {
      t.check(`${what}: the ✋ is in the room`, !!(await label(id)), JSON.stringify(await g(`${room}.hots.map(h => h.id)`)));
      await at(id); await t.frames(4);
      t.check(`${what}: standing there, it's the ✋ she gets (free floor, not on another one)`, await near() === id, String(await near()));
      await t.tap(0); await t.frames(3);
    };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    await playing();
    await g(`(ctx.law.hold(99999), ctx.traffic.clear(), ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), ctx.perks.debug.reset(), ctx.goodfor.debug.reset(), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); return true; })`);

    // ── the Map's lines ──
    await step("lines", async () => {
      const L = await g(`ctx.pins.list().map(p => ({ id: p.id, good: ctx.pins.goodOf(p) }))`);
      const by = Object.fromEntries(L.map(p => [p.id, p.good]));
      const want = ["home:ima", "midwood:makolet", "lakewood:pizza", "midwood:bakery", "midwood:hospital", "lakewood:precinct", "midwood:cityhall", "lakewood:bank", "midwood:realty", "hw:rest:0", "hw:jfk"];
      const miss = want.filter(id => !by[id]);
      t.check(`the places with a use have their line (${want.length})`, !miss.length, "missing: " + miss.join(", "));
      t.check("the shul has none (nothing holy is a perk)", !by["midwood:shul"] && !by["lakewood:shul"]);
      t.check("a shop's line says today's special", /today: .+ −\d+%/.test(by["midwood:makolet"] || ""), by["midwood:makolet"]);
      const long = L.filter(p => p.good && p.good.replace(/ · today: .*$/, "").length > 90);
      t.check("every line is short (≤ 90 letters)", !long.length, JSON.stringify(long));
      // each line names a use that's checked: here (this branch's) or by the feature's own test (named)
      const COVER = [[/:(hospital|precinct|cityhall|bank)$|^hw:rest:|^midwood:lanes$|^campus$|:realty$|^mine:/, "places2"], [/^home:ima$|^hw:jfk$/, "perks"], [/^jfk:hotel$/, "perks (stay)"],
        [/:(makolet|pizza|bakery|van|dealer|bling|clothes)$/, "shops3 / shops / clothes"], [/^hw:fuel:|^hw:charge:|:charger$/, "fuel"], [/^carcare:/, "carcare"], [/^hw:(mazelati|tushla)$/, "dealers"], [/:coach$/, "coach"], [/:chopper$/, "chopper"]];
      const orphan = L.filter(p => p.good && !COVER.some(([re]) => re.test(p.id))).map(p => p.id);
      t.check(`every line names a use some test fires (${L.filter(p => p.good).length} lines)`, !orphan.length, orphan.join(", "));
    });

    await step("phone", async () => {
      await g(`(ctx.phone.openPhone("lapmap"), true)`); await t.frames(8);
      await t.L(`(document.querySelector('#lpApp [data-pcat=""]') || {}).click && document.querySelector('#lpApp [data-pcat=""]').click()`); await t.frames(4);
      const fit = await t.L(`(() => { const W = innerWidth, out = [], gs = [...document.querySelectorAll("#lpApp .pin-good")];
        for (const e of gs) { const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) out.push(e.textContent.slice(0, 30)); }
        const app = document.querySelector("#lpApp"); return { n: gs.length, out, over: app ? app.scrollWidth - app.clientWidth : -1 }; })()`);
      t.check(`📱 upright (390×844): the lines show under the rows (${fit.n}) and fit (nothing past the edge, no sideways scroll)`, fit.n >= 8 && !fit.out.length && fit.over <= 1, JSON.stringify(fit));
      await t.L(`(() => { const e = document.querySelector('#lpApp [data-pin="midwood:hospital"]') || document.querySelector("#lpApp .pin-good"); e && e.scrollIntoView({ block: "center" }); return true; })()`);
      await t.frames(4);
      await t.shot("map-lines");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    await step("from", async () => {
      await g(`ctx.perks.give("fed", { from: "bakery", quiet: true })`); await t.frames(40);
      const s = await t.L(`(document.querySelector(".perk-strip") || {}).title || ""`);
      t.check("✨ the strip says where a boost came from", /Fed — from the bakery/.test(s), s);
      const row = await g(`(() => { const p = ctx.phone && ctx.phone.debug; return ctx.perks.list().map(b => b.from); })()`);
      t.check("…(the boost keeps it)", row.includes("bakery"), JSON.stringify(row));
      await g(`ctx.perks.clear("fed")`);
    });

    await step("lanes", async () => {
      const over = () => t.L(`import("./js/core/ctx.js").then(m => { m.emit("lanes:over", { total: 120, best: 120, first200: false, frames: 10 }); return true; })`);
      await over();
      t.check("🎳 a finished game → 😎 Charm (from the lanes)", await g(`ctx.perks.has("charm") && ctx.perks.list().find(b => b.id === "charm").from === "the lanes"`));
      await g(`ctx.perks.clear("charm")`); await over();
      t.check("…once a real day", !(await g(`ctx.perks.has("charm")`)));
    });

    await step("nap", async () => {
      await playing();
      await g(`(ctx.car.speed = 0, true)`);
      // the real thing where the build has a rest area in reach; else the same tick with the lot's flag set for a moment
      let ok = false;
      const RSs = await g(`ctx.exits && ctx.exits.debug && ctx.exits.debug.restAhead ? ctx.exits.debug.restAhead(500) : null`);
      if (typeof RSs === "number") {
        await g(`(() => { const LY = ctx.exits.debug.LY; ctx.car.s = ${RSs} + (LY.LOT0 + LY.LOT1) / 2; ctx.car.d = (LY.LOT_D0 + LY.LOT_D1) / 2; ctx.car.speed = 0; return true; })()`);
        for (let k = 0; k < 20 && !ok; k++) { await t.frames(10); ok = await g(`(ctx.car.speed = 0, !!ctx.exits.inside)`); }   // (no check: a build may have none in reach)
      }
      if (ok) {
        await g(`(ctx.car.speed = 0, ctx.goodfor.debug.napTick(6), true)`);
      } else await g(`(() => { const RS = ctx.exits.debug.RS, was = RS.inside; RS.inside = { name: { short: "test rest area" } }; ctx.goodfor.debug.napTick(6); RS.inside = was; return true; })()`);
      t.check(`🅿️ the car stopped in a rest area → 💤 a power nap → 😴 Rested${ok ? "" : " (lot flag set by the test)"}`, await g(`ctx.perks.has("rested") && /^the /.test(ctx.perks.list().find(b => b.id === "rested").from)`), JSON.stringify(await g(`ctx.perks.list()`)));
      await g(`ctx.perks.clear("rested")`);
      await g(`(() => { const RS = ctx.exits.debug.RS, was = RS.inside; RS.inside = RS.inside || { name: { short: "x" } }; ctx.goodfor.debug.napTick(6); RS.inside = was; return true; })()`);
      t.check("…once a real day", !(await g(`ctx.perks.has("rested")`)));
      await g(`(ctx.car.s = 2000, ctx.car.d = 5.25, true)`); await t.frames(10);
    });

    await step("hospital", async () => {
      if (!await enter("hospital")) return;
      await g(`(ctx.G.hearts = 1, true)`);
      const c0 = await coins();
      await use("gf:checkup", "🏥 the check-up");
      await talk(`ctx.G.hearts === ctx.G.maxHearts`, "the check-up gives every heart back", /Yes/);
      await closeAll();
      t.check("🩺 a check-up: hearts to full for 15", await g(`ctx.G.hearts === ctx.G.maxHearts`) && c0 - await coins() === 15, `${c0 - await coins()}`);
      await t.shot("hospital-checkup");
      await g(`(ctx.G.hearts = 1, true)`);
      const c1 = await coins();
      await at("gf:checkup"); await t.frames(3); await t.tap(0); await t.frames(10); await closeAll();
      t.check("…once a real day (no heart, no charge)", await g(`ctx.G.hearts`) === 1 && await coins() === c1);
      await g(`(ctx.G.hearts = ctx.G.maxHearts, true)`);
      await leave();
    });

    await step("precinct", async () => {
      if (!await enter("police")) return;
      await use("gf:watch", "🚓 the Neighbourhood Watch");
      await talk(`ctx.perks.has("lowkey")`, "signing the sheet makes her low profile");
      await closeAll();
      t.check("📋 the Neighbourhood Watch → 🕶️ Low profile (from the precinct), free", await g(`ctx.perks.list().find(b => b.id === "lowkey").from === "the precinct"`));
      await g(`ctx.perks.clear("lowkey")`);
      await at("gf:watch"); await t.frames(3); await t.tap(0); await t.frames(10); await closeAll();
      t.check("…once a real day", !(await g(`ctx.perks.has("lowkey")`)));
      await g(`(delete ctx.perks.debug.S.day["gf:watch"], ctx.law.addWarrant(["JAYWALKING"]), true)`);
      await at("gf:watch"); await t.frames(3); await t.tap(0); await t.frames(10); await closeAll();
      t.check("…and not while she's wanted", !(await g(`ctx.perks.has("lowkey")`)));
      await g(`(ctx.law.clearHeat(""), true)`);
      await leave();
    });

    await step("bank", async () => {
      if (!await enter("bank")) return;
      const c0 = await coins();
      await use("gf:box", "🏦 the safe-deposit box");
      await talk(`!!ctx.goodfor.box`, "renting a box", /Rent/);
      await closeAll();
      t.check("🔐 a safe-deposit box: 40, once, then it's hers", !!(await g(`ctx.goodfor.box`)) && c0 - await coins() === 40);
      const item = await g(`Object.keys(ctx.houseitems.debug.ITEMS)[0]`);
      await g(`(ctx.houseitems.debug.clear(), ctx.houseitems.add(${JSON.stringify(item)}, "test", false), true)`);
      t.check("…a second stash: bag → box → bag", await g(`ctx.goodfor.debug.boxPut(0)`) && await g(`ctx.houseitems.bag.length`) === 0 && await g(`ctx.goodfor.box.length`) === 1
        && await g(`ctx.goodfor.debug.boxTake(0)`) && await g(`ctx.houseitems.bag.length`) === 1);
      await g(`(ctx.goodfor.debug.S.box = Array.from({ length: 6 }, () => ({ id: ${JSON.stringify(item)} })), true)`);
      t.check("…6 slots", !(await g(`ctx.goodfor.debug.boxPut(0)`)));
      await g(`(ctx.goodfor.debug.S.box = [], ctx.houseitems.debug.clear(), true)`);
      const c1 = await coins();
      await at("gf:box"); await t.frames(3); await t.tap(0); await t.frames(6); await closeAll();
      t.check("…never rented twice", await coins() === c1);
      await leave();
    });

    // ── Lakewood: a home → the locals' price; city hall's permit; the yeshiva's coffee ──
    let home = null;
    await step("locals", async () => {
      await playing();
      const buy = p => t.L(`import("./js/features/garage/buy.js").then(m => m.buyExtra("test", "x", ${p}))`);
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.listings().length > 0`, "in Lakewood with listings", 30000)) return;
      let c0 = await coins(); await buy(100);
      t.check("no home here: the full price", c0 - await coins() === 100);
      home = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return r.id; return null; })()`);
      t.check("she buys a home in Lakewood", !!home);
      if (!home) return;
      c0 = await coins(); await buy(100);
      t.check("🏘️ a home in town: the locals' price — 5% off", c0 - await coins() === 95, String(c0 - await coins()));
      c0 = await coins(); await buy(1000);
      t.check("…at most 20 off a buy", c0 - await coins() === 980, String(c0 - await coins()));
      t.check("the realtor's line + her home's pin say so", /locals/.test(await g(`ctx.perks.homeLine()`)) && /locals/.test(await g(`ctx.pins.goodOf("mine:" + ${JSON.stringify(home)})`)));
      t.check("ctx.perks.localTown() → lakewood", await g(`ctx.perks.localTown()`) === "lakewood");
    });

    await step("cityhall", async () => {
      if (!home) return;
      await g(`(ctx.cityhall.debug.force.closed = 2, true)`);
      if (!await enter("cityhall")) return;
      const c0 = await coins();
      await at("win_permits"); await t.frames(4); await t.tap(0);
      await talk(`ctx.goodfor.permitted("lakewood")`, "the PERMITS window sells a parking permit", /parking permit|Yes/);
      await closeAll();
      t.check("🅿️ a residents' parking permit for Lakewood: 20 less 5% locals' price", await g(`ctx.goodfor.permitted("lakewood")`) && c0 - await coins() === 19, String(c0 - await coins()));
      await t.shot("cityhall-permit");
      await leave();
      const r = await g(`(() => { const D = ctx.cars.debug, S = D.SAVE; S.cars.tushla_nu = { kind: "left", legal: false, day: 0, town: "lakewood", lx: 400, lz: 400, h: 0 }; D.towTick(9999); return S.cars.tushla_nu.kind; })()`);
      t.check("…a car left badly in Lakewood, far from her home: not towed while the permit lasts", r === "left", r);
      const r2 = await g(`(() => { const D = ctx.cars.debug, S = D.SAVE; ctx.goodfor.debug.S.permit.lakewood = Date.now() - 1; S.cars.tushla_nu = { kind: "left", legal: false, day: 0, town: "lakewood", lx: 400, lz: 400, h: 0 }; D.towTick(9999); return S.cars.tushla_nu.kind; })()`);
      t.check("…and towed once it's run out", r2 === "impound", r2);
      await g(`(ctx.cityhall.debug.force.closed = null, true)`);
    });

    await step("yeshiva", async () => {
      if (!(await g(`ctx.town.active && ctx.town.id === "lakewood" && !!ctx.yeshiva`))) { t.check("(not in Lakewood)", false); return; }
      await g(`(ctx.yeshiva.debug.force.kind = "weekday", true)`);
      if (!await enter("yeshiva")) return;
      t.check("🎓 the coffee room's ✋ says there's a free cup", /free cup/.test(await label("coffee")), await label("coffee"));
      await at("coffee"); await t.frames(3); await t.tap(0);
      await talk(`ctx.perks.has("coffee")`, "the coffee room's cup → coffee");
      await closeAll();
      t.check("☕ a free cup → Coffee (from the coffee room), no coins", await g(`ctx.perks.list().find(b => b.id === "coffee").from`) === "the yeshiva's coffee room");
      await g(`ctx.perks.clear("coffee")`);
      await at("coffee"); await t.frames(3); await t.tap(0); await t.frames(10); await closeAll();
      t.check("…once a real day", !(await g(`ctx.perks.has("coffee")`)));
      await g(`(ctx.yeshiva.debug.force.kind = null, true)`);
      await leave();
    });

    await step("coins", async () => {
      const paid = await g(`window.__coin.filter(e => e.n > 0).map(e => e.why)`);
      t.check("nothing here paid a single coin", !paid.length, JSON.stringify(paid));
    });
  },
};
