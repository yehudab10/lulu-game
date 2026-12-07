// 3D smoke: features/phonestore — 📱 KUMQUAT, THE PHONE STORE (roadmap 59 (a), ci/phonestore):
//  1. RULES (pure): the Mini is always hers, a trade-in is a discount (never more than the price, never coins), no going
//     down for money, what each model can do (cumulative), a broken save repaired
//  2. THE FRONT: Midwood's Kings Hwy bank front reads KUMQUAT, is claimed (its ✋ is ours), the lit windows + logo stand,
//     the store is a place on the Map; closed hours → the door rattles, she stays outside
//  3. INSIDE: ✋ → the room (the Mavens + a shopper, the phones table / Dovi / the demo table), the phones card (4 drawn
//     phones), a buy with the trade-in: the coins go down by exactly the price, too few coins → nothing changes, never < 0;
//     a case at the Maven Bar
//  4. HER PHONE: the handset shows the model + the case; the 📱 Map draws the speed cameras (7) + a cop car near her
//     (7 Pro); Find My Car (Pro Max) puts her parked car on the Map
//  5. 📡 THE REMOTE (landing 2): the rules (a lock per thing, a better phone traces slower, a miss fills the trace); on a 7
//     Max by a junction box: the app lists it, the ring is drawn, four taps in the green → tamper's dark block (from her
//     phone, no coins); a too-cheap phone → 🔒; traced at a 2nd box → the repair bill + that box on its cooldown
//  6. THE SWITCH: off → the claim + the windows go, the front is as it was
const Q = "&enable=town,world,foot,storefronts,interiors,phone,pins,cameras,law,cars,shops,garage,journey,cityhall,tamper,phonestore&phonestore=1&tamper=1";
module.exports = {
  name: "phonestore",
  viewport: { width: 1280, height: 720 },
  query: Q,
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = c => t.game(c);
    const st = () => t.L(`__lulu3d.state`);
    const D = `ctx.phonestore.debug`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);

    // ════ 1. the rules, pure ════
    await step("rules", async () => {
      const r = await t.L(`import("./js/features/phonestore/rules.js").then(R => {
        const s = R.blank(), out = {};
        out.fresh = s.model === "mini" && s.owned.includes("mini");
        out.p7 = R.priceFor(s, "k7");
        R.take(s, "k7", out.p7);
        out.tr = R.tradeIn(s, "k7pro"); out.pPro = R.priceFor(s, "k7pro");
        out.can7 = R.abilities(s);
        R.take(s, "k7pro", out.pPro);
        out.after = s.owned.slice().sort().join(",");
        out.lower = R.whyNot(s, "k7");
        out.canPro = R.abilities(s);
        const bad = R.sane({ model: "nope", owned: ["k7max", "junk"], case: "glitter", cases: [] });
        out.sane = bad.model === "k7max" && bad.owned.includes("mini") && bad.case === "none";
        out.capped = R.tradeIn({ model: "k7max", owned: ["mini", "k7max"] }, "k7max") === 0;
        return out;
      })`);
      t.check("rules: a new player has the Mini (her phone today)", r.fresh);
      t.check("rules: the Kumquat 7 costs its price", r.p7 === 300, String(r.p7));
      t.check("rules: the phone in her hand is a trade-in DISCOUNT (30 % of 300 off the 7 Pro)", r.tr === 90 && r.pPro === 710, JSON.stringify(r));
      t.check("rules: the 7 sees cameras, not cops; the 7 Pro sees both", r.can7.cams && !r.can7.cops && r.canPro.cams && r.canPro.cops && !r.canPro.car, JSON.stringify(r));
      t.check("rules: the traded-in phone goes, the Mini always stays", r.after === "k7pro,mini", r.after);
      t.check("rules: no going down for money", r.lower === "lower", r.lower);
      t.check("rules: a broken save is repaired (the Mini back, a case she doesn't have off)", r.sane);
      t.check("rules: no trade-in toward the phone she already has", r.capped);
    });

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await setDate("2026-11-24T12:00");              // a Tuesday at noon: open
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    }
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood" && __lulu3d.ctx.storefronts.fronts().length > 0`, "into Midwood", 30000)) return;
    const onFoot = async () => {
      if (await st() !== "footRun" || !await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) {
        if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      }
    };
    await onFoot();
    await g(`(ctx.law.hold(9999), ctx.traffic && ctx.traffic.config && (ctx.traffic.config.enabled = false), true)`);
    await t.until(`!!${D.replace("ctx.", "__lulu3d.ctx.")}.FS.f`, "the front is claimed", 8000);

    // ════ 2. the front ════
    let front = null;
    await step("front", async () => {
      front = await g(`(() => { const f = ${D}.frontHere(); return f ? { id: f.id, name: f.name, named: f.st.named, lines: f.st.lines, state: ctx.storefronts.stateOf(f.id), door: f.door, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz } : null; })()`);
      t.check("front: Kings Hwy's bank front is the phone store", !!front && front.named === "KINGS HWY SAVINGS BANK", JSON.stringify(front));
      t.check("front: its sign says KUMQUAT", !!front && front.lines && front.lines[0] === "KUMQUAT", JSON.stringify(front && front.lines));
      t.check("front: claimed — its ✋ is the phone store's", !!front && front.state === "claimed", front && front.state);
      t.check("front: the lit windows + the logo stand (one mesh)", await g(`!!(${D}.FS.mesh && ${D}.FS.mesh.parent)`));
      t.check("front: Kumquat is a place on the Map", await g(`!!ctx.pins.get("phonestore:kumquat")`));
      // a look from across the street
      if (front) {
        await g(`(() => { const F = ctx.foot.debug.F, f = ${JSON.stringify(front)}; F.pos.set(f.door.x + f.nx * 9, 0.05, f.door.z + f.nz * 9); F.phase = "walk"; if (ctx.foot.face) ctx.foot.face(Math.atan2(-f.nx, -f.nz)); return true; })()`);
        await t.frames(30);
        await t.shot("front");
      }
      // closed hours: the door rattles, she stays out
      await g(`(${D}.FS.force = null, true)`);
      await setDate("2026-11-24T08:00");
      t.check("front: closed at 8 am — she doesn't go in", await g(`${D}.enter(${D}.frontHere())`) === true && await st() === "footRun");
      await setDate("2026-11-24T12:00");
    });

    // ════ 3. inside ════
    await step("inside", async () => {
      if (!front) return;
      await g(`(() => { const F = ctx.foot.debug.F, f = ${JSON.stringify(front)}; F.pos.set(f.door.x + f.nx * 1.2, 0.05, f.door.z + f.nz * 1.2); return true; })()`);
      await t.frames(3);
      t.check("inside: ✋ walks her in", await g(`!!${D}.enter(${D}.frontHere())`));
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "phonestore"`, "inside Kumquat", 60000)) return;
      await t.frames(50);
      const r = await t.L(`({ people: __interiors.room.people.map(p => p.id), hots: __interiors.room.hots.map(h => h.id), phones: Object.keys(__interiors.room.data.phones || {}) })`);
      t.check("inside: two Mavens + a shopper", r.people.length >= 3, JSON.stringify(r.people));
      t.check("inside: the phones table, Dovi, the demo table + the door", ["phones", "maven", "demo", "door"].every(h => r.hots.includes(h)), JSON.stringify(r.hots));
      t.check("inside: one phone on a stand per model", r.phones.length === 4, JSON.stringify(r.phones));
      await t.shot("room");
      // the phones card
      await g(`(${D}.phonesCard(window.__interiors.room), true)`);
      await t.frames(8);
      const card = await t.L(`(() => { const c = document.querySelector(".shops-card"); return c ? { tiles: c.querySelectorAll(".dp-opt").length, svgs: c.querySelectorAll(".dp-opt .pst-ph svg").length, title: (c.querySelector(".dp-title") || {}).textContent } : null; })()`);
      t.check("card: the four phones, each a drawn phone", !!card && card.tiles === 4 && card.svgs === 4, JSON.stringify(card));
      await t.frames(10);
      await t.shot("card");
      const c0 = await coins();
      const b1 = await g(`ctx.phonestore.buy("k7")`);
      const c1 = await coins();
      t.check("buy: the Kumquat 7 — 300 coins, exactly", b1.ok && b1.paid === 300 && c0 - c1 === 300, JSON.stringify({ b1, c0, c1 }));
      t.check("buy: it's in her hand, and it sees cameras", await g(`ctx.phonestore.model().id === "k7" && ctx.phonestore.can("cams") && !ctx.phonestore.can("cops")`));
      // too few coins: nothing changes
      await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(Math.max(0, Math.round(m.wallet.coins) - 500)); return true; })`);
      const c2 = await coins();
      const b2 = await g(`ctx.phonestore.buy("k7pro")`);
      t.check("buy: 500 coins for a 710 phone — refused, nothing taken", !b2.ok && await coins() === c2 && await g(`ctx.phonestore.model().id === "k7"`), JSON.stringify({ b2, c2 }));
      await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(300); return true; })`);
      const c3 = await coins();
      const b3 = await g(`ctx.phonestore.buy("k7pro")`);
      const c4 = await coins();
      t.check("buy: the 7 Pro with the 7 traded in — 800 less 90", b3.ok && b3.paid === 710 && b3.off === 90 && c3 - c4 === 710 && c4 >= 0, JSON.stringify({ b3, c3, c4 }));
      t.check("buy: the 7 went in as the trade-in, the Mini stays hers", await g(`ctx.phonestore.owned().sort().join(",")`) === "k7pro,mini");
      t.check("buy: a lower phone isn't for sale to her", (await g(`ctx.phonestore.buy("k7")`)).why === "lower");
      await t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(), true))`);
      await t.frames(6);
      // a case
      const c5 = await coins();
      const cs = await g(`ctx.phonestore.case("kumquat")`);
      t.check("case: Kumquat Orange, 25 coins, on her phone", cs.ok && c5 - await coins() === 25 && await g(`ctx.phonestore.caseHex()`) === "#FF8A3D", JSON.stringify(cs));
      t.check("case: putting a case she has back on is free", (await g(`(ctx.phonestore.case("none"), ctx.phonestore.case("kumquat"))`)).paid === 0);
      await g(`(window.__interiors.room.leave(), true)`);
      for (let i = 0; i < 20 && await st() !== "footRun"; i++) await t.tap(0);
      t.check("inside: she walks back out", await t.until(`__lulu3d.state === "footRun"`, "back out", 30000));
      await t.frames(10);
      const out = await g(`({ town: ctx.town.active && ctx.town.id, d: Math.round(Math.hypot(ctx.foot.pos.x - ${front.door.x}, ctx.foot.pos.z - ${front.door.z})) })`);
      t.check("inside: …onto Kings Hwy, by the door", out.town === "midwood" && out.d < 12, JSON.stringify(out));
    });

    // ════ 4. her phone ════
    await step("phone", async () => {
      await onFoot();
      // a parked speed trap 60 m from her (the 7 Pro sees it on the Map)
      // (pushed and opened in one go: the phone pauses the game, so the law's own loop never sees the stand-in)
      await g(`(() => { const p = ctx.foot.pos; ctx.law._dbg.L.traps.push({ x: p.x + 40, z: p.z + 40, h: 0.5, s: 0, gone: false, __pst: true }); ctx.phone.openPhone("lapmap"); return true; })()`);
      await t.frames(12);
      const ph = await t.L(`(() => { const c = document.querySelector(".card.lphone"); return c ? { model: c.dataset.pmodel, cls: c.className } : null; })()`);
      t.check("phone: the handset is her 7 Pro (its frame + notch)", !!ph && ph.model === "k7pro" && /pst-m/.test(ph.cls) && /pst-f-island/.test(ph.cls), JSON.stringify(ph));
      t.check("phone: …in its Kumquat Orange case", !!ph && /pst-case/.test(ph.cls), ph && ph.cls);
      const fx = await g(`({ cams: ${D}.FX.drawn.cams, cops: ${D}.FX.drawn.cops, inTown: ctx.cameras.cams.filter(c => c.town === "midwood").length })`);
      t.check("phone: the Map shows Midwood's speed cameras", fx.inTown === 0 || fx.cams === fx.inTown, JSON.stringify(fx));
      t.check("phone: the Map shows the cop car near her", fx.cops >= 1, JSON.stringify(fx));
      await t.shot("map");
      await g(`(() => { const T = ctx.law._dbg.L.traps; for (let i = T.length - 1; i >= 0; i--) if (T[i].__pst) T.splice(i, 1); ctx.phone.closePhone(); return true; })()`);
      // Find My Car (the Pro Max): her parked cars as places on the Map
      await g(`(() => { const S = ${D}.SV; if (!S.owned.includes("k7max")) S.owned.push("k7max"); S.model = "k7max"; return true; })()`);
      const fm = await g(`(() => { const ids = ${D}.syncCars(); const parked = (ctx.cars && ctx.cars.list ? ctx.cars.list() : []).filter(c => c.town && c.lx != null); return { ids, parked: parked.length, pins: ids.filter(id => !!ctx.pins.get(id)).length }; })()`);
      t.check("phone: Find My Car — every parked car is a place on her Map", fm.ids.length === fm.parked && fm.pins === fm.ids.length, JSON.stringify(fm));
      await g(`(() => { const S = ${D}.SV; S.owned = S.owned.filter(x => x !== "k7max"); S.model = "k7pro"; ${D}.syncCars(); return true; })()`);
    });

    // ════ 5. 📡 the Remote ════
    await step("remote", async () => {
      const r = await t.L(`import("./js/features/phonestore/rules.js").then(R => {
        const o = {}, s = R.blank();
        o.mini = R.hackWhy(s, "lens") === "tier"; s.model = "k7"; o.k7lens = R.hackWhy(s, "lens") === ""; o.k7box = R.hackWhy(s, "box") === "tier";
        o.forBox = R.phoneFor("box").id;
        const a = R.game("lens", 1, () => 0.5), b = R.game("lens", 3, () => 0.5), x = R.game("box", 3, () => 0.5);
        o.securer = b.traceSec > a.traceSec && b.slice > a.slice; o.harder = x.need > a.need && x.spin > a.spin;
        a.a = (a.gap + a.slice + 0.05) % 1; o.miss = R.tap(a) === "miss" && a.trace > 0.2;
        const c = R.game("lens", 1, () => 0.5); for (let i = 0; i < c.need; i++) { c.a = (c.gap + 0.01) % 1; R.tap(c); } o.win = c.done === "win";
        const d = R.game("lens", 1, () => 0.5); R.tick(d, d.traceSec + 0.1); o.traced = d.done === "traced";
        return o; })`);
      t.check("remote rules: a lock per thing (the Mini can't, a 7 does cameras, a box needs the Max)", r.mini && r.k7lens && r.k7box && r.forBox === "k7max", JSON.stringify(r));
      t.check("remote rules: a better phone traces slower (security), a box is harder than a camera", r.securer && r.harder, JSON.stringify(r));
      t.check("remote rules: a miss fills the trace, taps in the green get in, time runs out = traced", r.miss && r.win && r.traced, JSON.stringify(r));
      await onFoot();
      await t.until(`__lulu3d.ctx.tamper.sites().some(s => s.kind === "box")`, "boxes stand", 8000);
      const boxes = await g(`ctx.tamper.sites().filter(s => s.kind === "box").map(s => s.id)`);
      const standBy = id => g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(id)}); const F = ctx.foot.debug.F, x = s.stand.x, z = s.stand.z;
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); return true; })()`);
      await standBy(boxes[0]);
      await g(`(${D}.SV.model = "k7pro", true)`);
      const lock = await g(`ctx.phonestore.remote.targets().find(x => x.id === ${JSON.stringify(boxes[0])})`);
      t.check("remote: on a 7 Pro the junction box is 🔒 (needs the Max)", !!lock && lock.why === "tier", JSON.stringify(lock));
      await g(`(() => { const S = ${D}.SV; if (!S.owned.includes("k7max")) S.owned.push("k7max"); S.model = "k7max"; return true; })()`);
      const c0 = await coins();
      await g(`(ctx.phone.openPhone("kqremote"), true)`);
      await t.frames(6);
      const row = await t.L(`(() => { const b = [...document.querySelectorAll("#lpApp [data-i]")]; return b.map(x => x.textContent); })()`);
      t.check("remote: the 📡 app lists the junction box near her", row.some(x => /Junction box/.test(x)), JSON.stringify(row));
      await t.L(`(() => { const b = [...document.querySelectorAll("#lpApp [data-i]")].find(x => /Junction box/.test(x.textContent) && !x.getAttribute("aria-disabled")); b && b.click(); return !!b; })()`);
      await t.frames(6);
      t.check("remote: the ring is drawn (a kumquat, the green, the trace bar)", await t.L(`!!document.querySelector("#lpApp .pst-rm-ring .g") && !!document.querySelector("#lpApp .pst-rm-trace")`));
      await t.shot("remote");
      const won = await t.L(`(() => { const D = __lulu3d.ctx.phonestore.debug, b = () => document.querySelector("#pstTap"); let n = 0; while (D.HK.g && n++ < 10) { D.HK.g.trace = 0; D.HK.g.a = (D.HK.g.gap + 0.01) % 1; b().click(); } return { left: !!D.HK.g, res: D.HK.res, log: D.HK.log.slice(-1)[0] }; })()`);
      await t.frames(4);
      const fl = await g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(boxes[0])}); const f = ctx.tamper.flag("dark", s.x, s.z); return f && { id: f.id, via: f.via, seen: f.seen, mine: f.mine }; })()`);
      t.check("remote: four taps in the green → the block goes dark, from her phone (nobody saw)", !won.left && !!fl && fl.via === "phone" && !fl.seen, JSON.stringify({ won, fl }));
      t.check("remote: …and the app says so", /Lights out/.test(await t.L(`document.querySelector("#lpApp") ? document.querySelector("#lpApp").textContent : ""`)));
      t.check("remote: it never pays (coins unchanged)", await coins() === c0, `${c0} → ${await coins()}`);
      await g(`(ctx.phone.closePhone(), true)`);
      // traced at another box: the bill, the cooldown, no flag
      if (boxes[1]) {
        await standBy(boxes[1]);
        const tr = await g(`(() => { const D = ${D}, g = D.begin(${JSON.stringify(boxes[1])}); if (typeof g !== "object") return { g }; D.R.tick(g, g.traceSec + 1); const res = D.settle(); const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(boxes[1])});
          return { res, flag: !!ctx.tamper.flag("dark", s.x, s.z), check: ctx.tamper.check(${JSON.stringify(boxes[1])}, { via: "phone" }), bill: ctx.tamper.debug.TM.log.some(l => l.ev === "bill" && l.kind === "box") }; })()`);
        t.check("remote: traced → City Hall's bill, that box on its cooldown, no dark block", /Traced/.test(tr.res) && !tr.flag && tr.check === "cool" && tr.bill, JSON.stringify(tr));
      }
      await g(`(() => { ctx.tamper.endAll(); const S = ${D}.SV; S.owned = S.owned.filter(x => x !== "k7max"); S.model = "k7pro"; return true; })()`);
    });

    // ════ 6. the switch ════
    await step("switch", async () => {
      await g(`(ctx.phonestore.on_(false), true)`);
      await t.frames(50);
      t.check("switch off: the windows + the claim go", await g(`!${D}.FS.f && !${D}.FS.mesh && ctx.storefronts.stateOf(${JSON.stringify(front ? front.id : "")}) !== "claimed"`));
      t.check("switch off: her phone is just a phone again", await g(`ctx.phonestore.caseHex() === null && !ctx.phonestore.can("cams")`));
      await g(`(ctx.phonestore.on_(true), true)`);
    });
  },
};
