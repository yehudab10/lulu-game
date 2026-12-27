// 🕯️ THE STORES ARE SHUT ON SHABBOS + YOM TOV — the bank, the realtor, Uncle Refael's lots, Bling Bay, the clothes shop, like the pizza shop (features/shops/kit.js › hours):
//   the door says so and she stays outside · the map says so · open again on a weekday · whoever is inside when it comes in finishes and walks out ·
//   round the back at night stays as it was · nothing that falls due needs the counter: the bank takes a payment by itself, 📱 pays it, the ATM gives her her money.
const S = require("../lib/doorsweep.js");
const WEEKDAY = "2026-11-18T12:00", SHABBOS = "2026-11-21T12:00", YOMTOV = "2026-09-12T12:00";
const DOORS = [["bank", "SAVINGS", "bank"], ["realty", "REALTY", "realty"], ["clothes", "ADORE", "clothesShop"], ["dealer", "REFAEL'S —", null], ["bling", "BLING BAY", null]];
module.exports = {
  name: "shabbosshut", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=world,town,dmv,cityhall,life,atmos,seasons,storefronts,foot,homes,interiors,places,shops,lanes,careers,clothes,garage,realestate,bank,heist,law,phone,pins,together,useit,cars",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, coins = () => g(`L3.wallet.coins`), setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`).then(() => t.frames(20));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await S.waitFor(t, `L3.state === "playing" || L3.state === "footRun"`, 900)) return void t.check("a run", false);
    await g(`(ctx.G.tutorial = false, ctx.G.invT = 1e6, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(1e6), true)`); if (!t.check("on foot in Midwood", await S.intoTown(t, "midwood"))) return;
    const at = async key => { const p = await g(`(s => ({ x: s.x + s.nx * 1.3, z: s.z + s.nz * 1.3, nx: s.nx, nz: s.nz }))(ctx.town.spot("${key}"))`); await S.standAt(t, p.x, p.z, -p.nx, -p.nz, 16); };
    const spot = rx => g(`(() => { for (const s of ctx.foot.spots()) { try { const a = s.pos ? s.pos() : s, F = ctx.foot.debug.F; if (!a || Math.hypot(a.x - F.pos.x, a.z - F.pos.z) > 6) continue; const l = String(typeof s.label === "function" ? s.label() : s.label); if (l.includes(${JSON.stringify(rx)})) { window.__sp = s; return l; } } catch (e) { /* */ } } return ""; })()`);
    const sub = key => g(`(ctx.pins.get("midwood:${key}") || {}).sub`), closeUp = async () => { await t.L(`import("./js/features/shops/card.js").then(m => (m.cardOpen() && m.closeCard(true), true))`); await t.frames(6); };
    for (const [day, iso] of [["Shabbos", SHABBOS], ["Yom Tov", YOMTOV]]) {
      await setDate(iso); t.check(`it's ${day}`, await g(`(d => !!(d.shabbos || d.yomtov))(ctx.seasons.day())`));
      for (const [key, name] of DOORS) {
        await at(key); const l = await spot(name); await g(`(window.__sp && __sp.act(), true)`); await t.frames(20);
        t.check(`${day}, ${key}: shut, and she stays outside`, /CLOSED/.test(l) && await g(`ctx.state`) === "footRun" && !await t.L(`!!document.querySelector(".shops-card")`), l); t.check(`…and the map says so`, /closed/.test(await sub(key)), await sub(key)); await g(`(window.__sp = null, true)`); await closeUp();
      }
      await at("dealer"); await t.frames(30); t.check(`${day}: Uncle Refael is home, his cars just stand there`, await g(`!ctx.shops.debug.dealer.D.refael`) && !await spot("💰"));
    }
    // the shopfronts features have taken over: the bowling alley, a job's own shop. The door says so in words, and she stays outside
    const FRONTS = [["LANES", "lanes"], ["SHMOOZE", "storefront"], ["SHPILKIS", "storefront"]], front = async rx => { const f = await g(`(() => { const C = ctx.storefronts.debug.F.claims; for (const f of ctx.storefronts.fronts()) { const c = C.get(f.id); if (c && String(c.label).includes("${rx}")) return { x: f.door.x + f.nx * 1.2, z: f.door.z + f.nz * 1.2, nx: f.nx, nz: f.nz, l: c.label }; } return null; })()`); if (f) await S.standAt(t, f.x, f.z, -f.nx, -f.nz, 30); return f; };
    for (const [rx] of FRONTS) { const f = await front(rx); await spot(rx); await g(`(window.__sp && __sp.act(), true)`); await t.frames(20); t.check(`Yom Tov, ${rx}: shut, in words, and she stays outside`, f && typeof f.l === "string" && /CLOSED/.test(f.l) && !/=>/.test(f.l) && await g(`ctx.state`) === "footRun", f && f.l); await g(`(window.__sp = null, true)`); }
    await setDate(WEEKDAY);
    for (const [key, name, room] of DOORS) {
      await at(key); const l = await spot(name); await g(`(window.__sp && __sp.act(), true)`);
      const ok = room ? await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${room}"`, 900) : await t.until(`!!document.querySelector(".shops-card")`, "its card", 15000);
      t.check(`Wednesday, ${key}: open`, ok && !/CLOSED/.test(l) && !/closed/.test(await sub(key)), l); await g(`(window.__sp = null, true)`);
      if (room) { await g(`(__interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 600); await t.frames(10); } else await closeUp();
    }
    for (const [rx, room] of FRONTS) { const f = await front(rx); await spot(rx); await g(`(window.__sp && __sp.act(), true)`); t.check(`Wednesday, ${rx}: open`, f && !/CLOSED/.test(f.l) && await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${room}"`, 900), f && f.l); await g(`(window.__sp = null, __interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 600); await t.frames(10); }
    // somebody inside when it comes in: she finishes, and walks out
    await at("bank"); await spot("SAVINGS"); await g(`(__sp.act(), true)`); await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready`, 900); await setDate(SHABBOS); await t.frames(60);
    t.check("Shabbos comes in while she's at the bank: she's still there", await g(`L3.state === "interior" && !__interiors.room.leaving`)); await g(`(() => { const r = __interiors.room, h = r.hots.find(q => q.id === "lolly"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await S.clearDialog(t); await t.until(`!(__interiors.room && __interiors.room.busy)`, "the lollipop", 20000);
    t.check("…what she's in the middle of still works", await g(`!!__interiors.room && !__interiors.room.busy`)); await g(`(__interiors.room.leave(), true)`); t.check("…and the door lets her out", await S.waitFor(t, `L3.state === "footRun"`, 600));
    t.check("round the back at night is its own business", await (async () => { await g(`(ctx.heist.debug.enterBank({ night: true }), true)`); const ok = await S.waitFor(t, `L3.state === "interior"`, 600); await S.waitFor(t, `__interiors.room && __interiors.room.ready`, 600); await g(`(__interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 600); return ok; })());
    // money: hers is reachable, and nothing that falls due waits for the counter
    await g(`(ctx.bank.debug.reset(), ctx.bank.openAccount(), ctx.bank.deposit(1000), true)`); const c0 = await coins(); await g(`ctx.bank.withdraw(100)`); t.check("Shabbos: the ATM gives her her money", await coins() === c0 + 100, `${c0} → ${await coins()}`);
await g(`(() => { const D = ctx.bank.debug, q = ctx.bank.quotes({ kind: "car", what: "gold", price: 1500 })[0]; ctx.bank.sign(q, { kind: "car", what: "gold", label: "Gold" }); D.days(7); return 1; })()`);
    const L = () => g(`(l => l && { due: l.due, missed: l.missed, owed: l.owed })(Object.values(ctx.bank.debug.S.book.loans)[0])`), a = await L(), b0 = await g(`ctx.bank.balance`); t.check("a payment is due, on Shabbos", a && a.due > 0, JSON.stringify(a));
    await g(`(ctx.bank.debug.days(8), true)`); const b = await L(), b1 = await g(`ctx.bank.balance`); t.check("…the bank takes it by itself: nothing missed because its door was shut", b.missed === 0 && b1 < b0, JSON.stringify([a, b, b0, b1]));
    await g(`(ctx.bank.debug.days(6), true)`); if (await g(`ctx.bank.due`) > 0) t.check("…or she pays it from the 📱", await g(`ctx.bank.payDue()`) > 0 && await g(`ctx.bank.due`) === 0);
    // 🕯️ City Hall's windows + the DMV: she may walk in, no window takes a coin or starts anything; on a weekday they do
    await g(`(ctx.interiors.cityhall && ctx.interiors.cityhall.warm && ctx.interiors.cityhall.warm(), __interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 400);
    for (const [day, iso, shut] of [["Shabbos", SHABBOS, true], ["Yom Tov", "2026-09-13T12:00", true], ["Wednesday", WEEKDAY, false]]) for (const [room, rx] of [["cityhall", "^win"], ["dmv", "^win1$"]]) {
      await setDate(iso); await g(`(ctx.interiors[${JSON.stringify(room)}].enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`);
      if (!await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready`, 900)) { t.check(`${day}: into ${room}`, false); continue; }
      const c0 = await coins(), had = await g(`(() => { const r = __interiors.room, h = r.hots.find(h => new RegExp(${JSON.stringify(rx)}).test(h.id) && (!h.enabled || h.enabled(r))); if (h) h.action(r, h); return h ? h.id : ""; })()`); await t.frames(20);
      const said = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`), opts = await t.L(`document.querySelectorAll("#dialog .opt").length`);
      t.check(`${day}, ${room}: the window ${shut ? "is shut, in words, and starts nothing" : "is open"}`, !!had && (shut ? new RegExp(day).test(said) && opts === 0 && await coins() === c0 : !!said && !/Shabbos|Yom Tov/.test(said)), JSON.stringify([had, opts, said.slice(0, 160)]));
      for (let k = 0; k < 8 && await g(`!!ctx.dialogOpen`); k++) { await t.tap(1); await t.frames(8); }
      await g(`(__interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 400);
    }
  },
};
