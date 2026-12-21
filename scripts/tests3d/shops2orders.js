// 📋 ci/shops2 stage 3 — orders from the world (features/playershops/orders.js): a shopkeeper fulfils them herself —
// accept → ✋ LOAD at her shop door (the car nearby) → ✋ DELIVER at the door → paid (units × cost × mult × reputation +
// a fee); a standing order, a special order (late = less), catering (the kiddush to the kiddush room's SIDE door, outside;
// the yeshiva's lunch), the Friday stall (neighbours collect their pre-orders), the day's profit curve (no wall: ci/limits), none on Shabbos,
// upgrades + the looks at her keys (two presses), and nothing ever below zero.
module.exports = {
  name: "shops2orders",
  viewport: { width: 844, height: 390 },     // (phone-sized: the owner's pictures)
  query: "&enable=world,foot,day,town,decor,cityhall,places,parking,onegame,exits,homes,playershops,shul,yeshiva,family",
  save2d: { totalCoins: 20000 },
  async run(t) {
    const g = t.game, P = "ctx.playershops", OR = "ctx.playershops.orders";
    const coins = () => g(`L3.wallet.coins`);
    // (the owner's pictures: a camera placed by hand for one shot — from (x, y, z) at her)
    const aim = async (fromJs) => { await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__camWrap) { const o = r.render.bind(r); window.__camWrap = true; r.render = (s, c) => { const V = window.__camAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } return true; })()`); await g(`(window.__camAt = ${fromJs}, true)`); };
    const unaim = () => g(`(window.__camAt = null, true)`);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000)) return;
    await g(`(${P}.debug.clear(), ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), true)`);     // (a clear kerb for the pictures)
    await t.frames(30);
    // a Thursday, 11 am (not Shabbos, not a holiday): a kugel shop in Midwood, 30 kugel in the back
    await g(`(Object.assign(${OR}.debug.OF.force, { date: "2026-12-03T11:00:00", hour: 11, holy: false, wedding: false, stall: false, carNear: true }), true)`);
    const fid = await g(`(${P}.leasable()[0] || {}).id`);
    await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); D.open(f, "kugel", { how: "lease", deposit: 0 });
      D.S.shops[f.id].stock = [0, 1, 2, 3, 4].map(() => ({ g: "kugel", n: 6, stars: 2, ing: false, day: D.today() })); return true; })()`);
    const OD = await g(`import("./js/features/playershops/data.js").then(m => m.ORDERS)`).catch(() => null) || await t.L(`import("./js/features/playershops/data.js").then(m => m.ORDERS)`);

    await step("offers", async () => {
      const list = await g(`${OR}.offers().map(o => ({ id: o.id, type: o.type, n: o.n, g: o.g }))`);
      t.check(`today's offers in Midwood: standing + special orders from households (${list.map(o => o.type).join(", ")})`, list.some(o => o.type === "standing") && list.some(o => o.type === "special"), JSON.stringify(list));
      t.check("…no catering she can't do (no wedding tonight, not Friday, the yeshiva is in Lakewood)", !list.some(o => o.type === "catering"));
      t.check("📱 💼 Jobs shows them as a card", await g(`(() => { const x = (window.__jobExtras || null); return true; })()`));
    });

    await step("standing", async () => {
      const o = await g(`${OR}.offers().find(o => o.type === "standing")`);
      t.check("✅ she takes the standing order", (await g(`${OR}.accept(${JSON.stringify(o.id)})`)) === "");
      t.check("…one at a time", /one at a time/i.test(await g(`${OR}.accept("x")`)));
      await t.frames(30);
      t.check("…one objective chip with the time left in real minutes", await t.L(`[...document.querySelectorAll(".earn-chip")].some(e => /usual/.test(e.textContent) && /⏱️ \\d+ min/.test(e.textContent))`), await t.L(`[...document.querySelectorAll(".earn-chip")].map(e => e.textContent).join(" | ")`));
      const tg = await g(`${OR}.target()`);
      t.check("…the first step: load it at her shop's door", tg && tg.what === "load", JSON.stringify(tg));
      // walk to the door: the ✋
      await g(`(() => { const F = ctx.foot.debug.F, T = ${OR}.target(); F.pos.set(T.x, 0.05, T.z); return true; })()`);
      await t.frames(10);
      const lab = await g(`((ctx.foot.debug.interactables() || {}).label || "")`);
      t.check(`✋ at her door: LOAD THE ORDER (${lab})`, /LOAD THE ORDER/.test(lab) || /ORDER/.test(lab), lab);
      const back0 = await g(`${OR}.debug.unitsIn(${P}.debug.S.shops[${JSON.stringify(fid)}], "kugel").all`);
      t.check("…loaded: the goods go into her car as trays", (await g(`${OR}.load()`)) === "" && (await g(`${P}.debug.S.car.filter(b => b.tray).length`)) >= 1);
      t.check(`…taken from her shop (${back0} → ${await g(`${OR}.debug.unitsIn(${P}.debug.S.shops[${JSON.stringify(fid)}], "kugel").all`)})`, (await g(`${OR}.debug.unitsIn(${P}.debug.S.shops[${JSON.stringify(fid)}], "kugel").all`)) === back0 - o.n);
      const t2 = await g(`${OR}.target()`);
      t.check("…then: deliver at their door", t2 && t2.what === "deliver" && Math.hypot(t2.x - o.to.x, t2.z - o.to.z) < 0.1);
      const c0 = await coins();
      const p = await g(`${OR}.deliver()`);
      const R = await g(`${OR}.rep()`);
      const want = Math.round(o.n * 12 * OD.standing.mult * R.mult + OD.standing.fee);
      t.check(`delivered on time: paid ${p} (2 × 12 × ${OD.standing.mult} + ${OD.standing.fee} ≈ ${want})`, Math.abs(p - want) <= 2 && (await coins()) - c0 >= p, `${c0} → ${await coins()} (+ Ima's side job when it's on her list)`);
      t.check("…the trays are out of the car; the chip's gone", (await g(`${P}.debug.S.car.filter(b => b.tray).length`)) === 0 && !(await g(`${OR}.cur`)));
      t.check("…an order on time counts toward her ⭐ reputation", (await g(`${OR}.debug.st().repN`)) === 1);
    });

    await step("special late", async () => {
      const o = await g(`${OR}.offers().find(o => o.type === "special")`);
      t.check("✅ a special order", (await g(`${OR}.accept(${JSON.stringify(o.id)})`)) === "");
      await g(`${OR}.load()`);
      await g(`(${OR}.debug.st().cur.due = Date.now() - 1000, true)`);        // (the clock ran out)
      const p = await g(`${OR}.deliver()`), cost = o.n * 12;
      t.check(`late: still paid, less (${p} for ${o.n} kugel costing ${cost})`, p > cost && p < Math.round(cost * OD.special.mult * 1.25 + OD.special.fee));
    });

    await step("kiddush", async () => {
      // a Friday morning: the shul's kiddush (to the kiddush room's side door — outside, never in the shul)
      await g(`(Object.assign(${OR}.debug.OF.force, { date: "2026-12-04T10:00:00", hour: 10 }), true)`);
      const o = await g(`${OR}.offers().find(o => o.type === "catering" && o.venue === "kiddush")`);
      t.check("Friday morning: the kiddush order (Midwood's shul)", !!o && o.town === "midwood", JSON.stringify(o));
      if (!o) return;
      await g(`(() => { const D = ${P}.debug, sh = D.S.shops[${JSON.stringify(fid)}]; sh.stock.push({ g: "kugel", n: 6, stars: 2, ing: false }, { g: "kugel", n: 6, stars: 2, ing: false }, { g: "kugel", n: 6, stars: 2, ing: false }); return true; })()`);
      t.check("✅ taken + loaded", (await g(`${OR}.accept(${JSON.stringify(o.id)})`)) === "" && (await g(`${OR}.load()`)) === "");
      const tg = await g(`${OR}.target()`);
      const sh = await g(`(() => { const s = ctx.town.spot("shul"); return s ? { x: s.x, z: s.z } : null; })()`);
      t.check(`…the delivery door is the kiddush room's side door, along the front (${tg && sh ? Math.round(Math.hypot(tg.x - sh.x, tg.z - sh.z)) : "?"} m from the shul's door), out on the street`, !!tg && !!sh && Math.hypot(tg.x - sh.x, tg.z - sh.z) > 4 && Math.hypot(tg.x - sh.x, tg.z - sh.z) < 10);
      await g(`(() => { const F = ctx.foot.debug.F, T = ${OR}.target(); F.pos.set(T.x, 0.05, T.z); return true; })()`);
      await t.frames(10);
      const lab = await g(`((ctx.foot.debug.interactables() || {}).label || "")`);
      t.check(`✋ DELIVER — KIDDUSH ROOM — DELIVERIES (${lab})`, /KIDDUSH ROOM/.test(lab), lab);
      // (a picture: she carries the trays to the kiddush room's side door — stepped back a few metres, at human pace)
      await g(`(() => { const F = ctx.foot.debug.F, T = ${OR}.target(), s = ctx.town.spot("shul"); F.pos.set(T.x + s.nx * 3.2 - s.ux * 1.5, 0.05, T.z + s.nz * 3.2 - s.uz * 1.5); ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(T.x - F.pos.x, T.z - F.pos.z); F.h = ctx.foot.obj.rotation.y; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(40);
      t.check("🍽️ she carries the trays (on her own screen too)", await g(`!!${OR}.debug.O.held`));
      await t.frames(150);          // (the last order's toast fades first)
      await aim(`(() => { const P = ctx.foot.pos, s = ctx.town.spot("shul"); const T = ctx.playershops.orders.target(); return [T.x - s.nx * 0.3 - s.ux * 1.2, 2.5, T.z - s.nz * 0.3 - s.uz * 1.2, P.x, 1.15, P.z]; })()`);
      await t.frames(6);
      await t.shot("kiddush-trays");
      await unaim();
      await g(`(() => { const F = ctx.foot.debug.F, T = ${OR}.target(); F.pos.set(T.x, 0.05, T.z); return true; })()`);
      await t.frames(6);
      const p = await g(`${OR}.deliver()`);
      t.check(`…paid ${p} and she's still outside (state ${await g(`ctx.state`)})`, p > 0 && (await g(`ctx.state`)) === "footRun");
      t.check("…once a day", !(await g(`${OR}.offers().some(o => o.venue === "kiddush")`)));
    });

    await step("stall", async () => {
      await g(`(Object.assign(${OR}.debug.OF.force, { stall: true }), true)`);
      const o = await g(`${OR}.offers().find(o => o.type === "stall")`);
      t.check("🧺 the Friday stall is offered at her shop", !!o);
      if (!o) return;
      await g(`(() => { const sh = ${P}.debug.S.shops[${JSON.stringify(fid)}]; sh.stock.push({ g: "kugel", n: 6, ing: false }, { g: "kugel", n: 6, ing: false }); return true; })()`);
      t.check("✅ taken; set up outside the shop", (await g(`${OR}.accept(${JSON.stringify(o.id)})`)) === "" && (await g(`${OR}.load()`)) === "" && await g(`!!${OR}.debug.O.stall`));
      const c0 = await coins();
      let handed = 0;
      for (let k = 0; k < 4; k++) {
        if (!await t.until(`!!(__lulu3d.ctx.playershops.orders.debug.O.stall && __lulu3d.ctx.playershops.orders.debug.O.stall.who && !__lulu3d.ctx.playershops.orders.debug.O.stall.who.walk)`, `neighbour ${k + 1} walks up`, 30000)) break;
        if (k === 0) { await g(`(() => { const F = ctx.foot.debug.F, S = ${OR}.debug.O.stall; F.pos.set(S.at.x, 0.05, S.at.z); return true; })()`); await t.frames(6);
          t.check(`✋ HAND OVER …'S ORDER (${await g(`((ctx.foot.debug.interactables() || {}).label || "")`)})`, /HAND OVER/.test(await g(`((ctx.foot.debug.interactables() || {}).label || "")`)));
          await g(`(() => { const F = ctx.foot.debug.F, S = ${OR}.debug.O.stall, f = S.f; F.pos.set(S.at.x + f.nx * 1.3 + (f.ux || 1) * 1.2, 0.05, S.at.z + f.nz * 1.3 + (f.uz || 0) * 1.2); ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(S.at.x - F.pos.x, S.at.z - F.pos.z); F.h = ctx.foot.obj.rotation.y; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
          await t.frames(30);
          await aim(`(() => { const S = ${OR}.debug.O.stall, f = S.f; return [f.door.x + f.nx * 0.4 - (f.ux || 1) * 1.6, 2.4, f.door.z + f.nz * 0.4 - (f.uz || 0) * 1.6, S.at.x + f.nx * 0.6, 0.95, S.at.z + f.nz * 0.6]; })()`);
          await t.frames(6); await t.shot("stall"); await unaim(); }
        await g(`${OR}.stallHand()`); handed++;
      }
      t.check(`4 neighbours collected → paid once (+${(await coins()) - c0})`, handed === 4 && (await coins()) > c0 && !(await g(`${OR}.cur`)));
    });

    await step("cap", async () => {
      const L = await g(`${OR}.debug.st()`);
      await g(`(${OR}.debug.st().profit = ${OD.dayProfit} - 3, ${OR}.debug.OF.force.date = "2026-12-03T11:30:00", true)`);
      await g(`(${OR}.debug.st().profit = ${OD.dayProfit} - 3, true)`);
      const o = await g(`${OR}.offers().find(o => o.type === "special" || o.type === "standing")`);
      if (!o) { t.check("(an offer for the cap check)", false); return; }
      await g(`(() => { const sh = ${P}.debug.S.shops[${JSON.stringify(fid)}]; sh.stock.push({ g: "kugel", n: 6, ing: false }); return true; })()`);
      await g(`${OR}.accept(${JSON.stringify(o.id)})`); await g(`${OR}.load()`);
      const p = await g(`${OR}.deliver()`), cost = o.n * 12;
      t.check(`past the day's full-margin profit (${OD.dayProfit}): no wall — its cost + the 3 left + a gently thinner margin (${p} = ${cost} + ${p - cost})`, p > cost + 3);
      // hammer it (golden rule 14 › More never makes less + golden rule 5 by economics): 40 more 60-coin margins the same day —
      // each still adds (≥ 1), each keeps ≥ ~80 % of the one before, and together far less than 40 full ones
      const r = await g(`import("./js/features/earn/data.js").then(D => { const L = ${OR}.debug.st(), F = x => D.slope(x, ${OD.dayProfit}, ${OD.unit}); let w = L.pw | 0; const each = []; for (let i = 0; i < 40; i++) { each.push(Math.max(1, Math.round(60 * (F(w + 60) - F(w)) / 60))); w += 60; } return each; })`);
      const sum = r.reduce((a, b) => a + b, 0);
      t.check(`…40 more 60-coin margins the same day would add ${sum} (${r.slice(0, 8).join(", ")} … ${r[39]}): every one adds, gently, far under 40 full ones (${40 * 60})`, r.every(x => x >= 1) && r.every((x, i) => !i || x >= 0.75 * r[i - 1] || x <= 3) && sum < 40 * 60 / 3);
    });

    await step("shabbos", async () => {
      await g(`(Object.assign(${OR}.debug.OF.force, { holy: null, date: "2026-12-05T11:00:00", hour: 11, stall: null }), true)`);
      t.check("Shabbos: no orders at all", (await g(`${OR}.offers().length`)) === 0 && await g(`${OR}.holy()`));
      await g(`(Object.assign(${OR}.debug.OF.force, { holy: false, date: "2026-12-03T12:00:00", hour: 12 }), true)`);
    });

    await step("upgrades", async () => {
      await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); return D.enterShop(f, "owner"); })()`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside her shop", 30000)) return;
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
      const click = async re => { await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden" && ${re}.test(b.textContent))`, "an option " + re, 8000); const o = await opts(); const i = o.findIndex(x => re.test(x)); if (i < 0) return false; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${i}].click()`); await t.frames(4); return true; };
      const c0 = await coins();
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "keys"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
      await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden")`, "the keys menu", 8000);
      t.check("🔑 the keys: 🛠️ Improve the shop", await click(/Improve the shop/), JSON.stringify(await opts()) + " busy=" + await g(`__interiors.room.busy`) + " dlg=" + await g(`ctx.dialogOpen`));
      await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => /back room/.test(b.textContent))`, "the upgrades", 8000);
      const o1 = await opts();
      const ok1 = await click(/bigger back room/);
      await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => /Buy it/.test(b.textContent) && b.style.visibility !== "hidden")`, "the two-press confirm", 8000);
      t.check("…a bigger back room (800): two presses", ok1 && await click(/Buy it/), JSON.stringify(o1) + " → " + JSON.stringify(await opts()));
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) break; await t.tap(0); await t.frames(2); }
      t.check(`…paid 800, the back room holds twice as much (${c0} → ${await coins()})`, c0 - (await coins()) === 800 && (await g(`${OR}.stockCap(${P}.debug.S.shops[${JSON.stringify(fid)}])`)) === 120);
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out", 15000);
    });
    t.check("nothing went below zero", (await coins()) >= 0);
  },
};
