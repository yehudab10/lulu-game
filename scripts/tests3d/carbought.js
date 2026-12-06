// 🔑 A CAR BOUGHT AT A DEALER STANDS AT THE DEALER (ci/fixes6 — the owner, 2026-12-06: "I bought a tushla and the car kinda
// never came into my possession. I went back home even to imas home and nothing was there. It didn't show up in the highway
// next to the shop either"). features/dealers/deliver.js + features/cars' delivered():
//   Tushla's tablet, from 4 starting situations — her own car parked by the forecourt · a borrowed car · on foot with no
//   car (out of jail / off the coach) · her own car wrecked — → after the order a real car of hers stands on the forecourt
//   (features/cars: "dealer"), she ✋ gets in and drives it; the car she came in stays where it was; never a record "with"
//   her while no such car exists; the 📱 Map lists it; a reload finds it there; Mazelati the same; the repair step for
//   saves already hit (a non-selected car "with" her → home).
module.exports = {
  name: "carbought",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,law,foot,cars",
  save2d: { totalCoins: 300000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    if (!(await g(`!!(ctx.dealers && ctx.dealers.tablet && ctx.cars && ctx.cars.delivered)`))) { t.check("(no dealers / delivered on this build)", false); return; }
    await g(`L3.setState("title")`); await t.frames(10);
    await t.click(/PLAY/);
    await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "playing", 60000);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    const C = `ctx.dealers.debug.ev.config`;
    // to the highway just before Tushla (lap metre 800, across the highway), driving
    const toTushla = async () => {
      await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); ctx.foot.dropRide(); if (ctx.town && ctx.town.active) ctx.town.leave("reset"); L3.setState("playing");
        const s = 16000 + 800 - 60, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.car.obj.visible = true; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      return t.until(`__lulu3d.ctx.dealers.debug.ev.E.spots.some(s => Math.abs(s.s - 16800) < 1)`, "Tushla built", 30000);
    };
    const walkToTablet = async () => {
      await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
      await g(`(() => { const E = ctx.dealers.debug.ev.E, sp = E.spots.find(s => Math.abs(s.s - 16800) < 1); const F = ctx.foot.debug.F; const c = Math.cos(sp.rot), si = Math.sin(sp.rot); F.pos.set(sp.x + 0.9 * si, 0.05, sp.z + 0.9 * c); F.phase = "walk"; return true; })()`);
      await t.frames(6);
      return t.until(`__lulu3d.ctx.dealers.debug.ev.E.cars.length === 4 && !!__lulu3d.ctx.dealers.debug.ev.E.at`, "the showroom near", 8000);
    };
    const order = async id => {
      await g(`(ctx.dealers.tablet(${JSON.stringify(id)}), true)`); await t.frames(3);
      await g(`${C}.order()`);
      const r = await g(`${C}.order()`);
      await t.until(`!__lulu3d.ctx.dealers.debug.ev.config.CF.roll`, "the roll-out", 10000);
      await t.frames(8);
      return r;
    };
    const after = id => g(`(() => { const w = ctx.cars.where(${JSON.stringify(id)}), p = ctx.cars.props().find(p => p.key === ${JSON.stringify(id)}), sp = ctx.dealers.debug.ev.E.spots.find(s => Math.abs(s.s - 16800) < 1), me = ctx.foot.pos;
      return { where: w, prop: !!p, fromShop: p && sp ? +Math.hypot(p.x - sp.x, p.z - sp.z).toFixed(1) : null, fromHer: p && me ? +Math.hypot(p.x - me.x, p.z - me.z).toFixed(1) : null, sel: L3.save2d ? null : null, skin: ctx.car.skinKey,
        withs: ctx.cars.list().filter(c => c.kind === "with").map(c => c.key), list: ctx.cars.list().map(c => c.key + ":" + c.kind) }; })()`);
    const getInAndDrive = async (label, id) => {
      t.check(`${label}: ✋ GET IN the new car`, await g(`ctx.cars.getIn(${JSON.stringify(id)})`));
      const inIt = await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active && __lulu3d.ctx.car.skinKey === ${JSON.stringify(id)} && !__lulu3d.ctx.foot.vehicle`, "in the new car", 10000);
      await t.hold(7, 1); await t.frames(40); await t.hold(7, 0);
      const v = await g(`Math.hypot(ctx.car.vx, ctx.car.vz)`);
      t.check(`${label}: …she's in it and drives it`, inIt && v > 1, `speed ${v}`);
      t.check(`${label}: …now it's the one "with" her`, (await g(`ctx.cars.where(${JSON.stringify(id)}).kind`)) === "with");
    };
    const checkDelivered = async (label, id) => {
      const a = await after(id);
      t.check(`${label}: a real car of hers stands on Tushla's forecourt (features/cars: "dealer")`, a.where && a.where.kind === "dealer" && a.prop && a.fromShop < 40, JSON.stringify(a));
      t.check(`${label}: …never "with" her before she gets in (the owner's bug: with her, standing nowhere)`, !a.withs.includes(id), JSON.stringify(a));
      t.check(`${label}: …the 📱 Map lists it at Tushla's`, await g(`(() => { const c = ctx.cars.list().find(c => c.key === ${JSON.stringify(id)}); return !!c && /Tushla/.test(c.where); })()`));
      return a;
    };

    // ── 1. her own car parked by the forecourt ──
    t.check("1. at Tushla's", await toTushla());
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await walkToTablet();
    await t.frames(20);
    const r1 = await order("tushla_nu");
    t.check("1. ordered (two taps)", r1 && r1.ok, JSON.stringify(r1));
    await checkDelivered("1. own car parked", "tushla_nu");
    t.check("1. …her own car is still hers, parked where she left it (with her on foot)", (await g(`(() => { const c = ctx.foot.parkedCar; return !!c && c.key === "lulu" && ctx.car.skinKey === "pink"; })()`)));
    await t.shot("carbought-forecourt");
    await getInAndDrive("1", "tushla_nu");
    t.check("1. …the car she came in stays where it stood, listed", /left|dealer/.test(await g(`ctx.cars.where("pink").kind`)), JSON.stringify(await g(`ctx.cars.where("pink")`)));

    // ── 2. she came in a borrowed car ──
    await toTushla();
    await g(`(() => { const c = ctx.car; ctx.foot.drive({ vtype: "car", key: "sedan", colors: { Paint: "#2E7D32" }, x: c.pos.x, z: c.pos.z, h: c.h, how: "car" }); return true; })()`);
    await t.frames(10);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await walkToTablet();
    t.check("2. on foot beside a borrowed car", (await g(`(ctx.foot.parkedCar || {}).key`)) === "sedan");
    await order("tushla_oy");
    await checkDelivered("2. came in a borrowed car", "tushla_oy");
    await getInAndDrive("2", "tushla_oy");
    t.check("2. …the borrowed car stays on the street, an ordinary parked car", await g(`ctx.traffic.cars.some(c => /sedan/.test(c.kind) && !c.keep)`));

    // ── 3. on foot, no car at all (walked out of jail / off the coach) ──
    await toTushla();
    await g(`(ctx.foot.start("discharged", { noIntro: true }), true)`);
    await walkToTablet();
    t.check("3. on foot with no car", (await g(`ctx.foot.ownCar`)) === "gone" && !(await g(`ctx.foot.parkedCar`)));
    await order("tushla_shh");
    await checkDelivered("3. on foot, no car", "tushla_shh");
    await getInAndDrive("3", "tushla_shh");

    // ── 4. her own car wrecked ──
    await toTushla();
    await g(`(ctx.foot.start("carWreck", { noIntro: true }), true)`);
    await walkToTablet();
    t.check("4. her car is a wreck", (await g(`ctx.foot.ownCar`)) === "wrecked");
    await order("tushla_kugel");
    const a4 = await checkDelivered("4. own car wrecked", "tushla_kugel");
    t.check("4. …the forecourt slots don't stack (it isn't on top of another car of hers)", await g(`(() => { const ps = ctx.cars.props(); return ps.every(p => ps.every(q => q === p || Math.hypot(p.x - q.x, p.z - q.z) > 3)); })()`), JSON.stringify(a4));
    await getInAndDrive("4", "tushla_kugel");

    // ── 5. Mazelati: the same delivery (talk() → deliverBought at its forecourt) ──
    const m = await t.L(`Promise.all([import("./js/features/garage/buy.js"), import("./js/features/dealers/deliver.js")]).then(([B, D]) => { const ctx = __lulu3d.ctx;
      const s = 16800, p = ctx.world.road.point(s - 40, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s - 40; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s);
      return new Promise(res => setTimeout(() => { const sp = ctx.dealers.debug.D.spots.find(x => Math.abs(x.s - 16800) < 1); const r = B.buyCar("machatunim", { equip: !D.carsLive(), select: !D.carsLive() }); const w = r.ok ? D.deliverBought("machatunim", sp, "Mazelati of Monsey") : ""; res({ ok: r.ok, w, rec: ctx.cars.where("machatunim"), sel: ctx.car.skinKey, side: sp && sp.place && sp.place.side }); }, 1500)); })`);
    t.check("5. Mazelati: bought → it waits on Mazelati's forecourt, not \"with\" her", m.ok && m.w === "dealer" && m.rec && m.rec.kind === "dealer" && m.sel !== "machatunim", JSON.stringify(m));

    // ── 6. a reload: still there ──
    await t.L(`new Promise(r => setTimeout(r, 2500))`);          // (the saves are written a moment later: saveSoon)
    await t.boot();
    await t.frames(10);
    const re = await g(`(() => { ctx.cars.debug.migrate(); return { m: ctx.cars.where("machatunim"), kugel: ctx.cars.where("tushla_kugel") }; })()`);
    t.check("6. after a reload: the Mazelati still waits at the dealer", re.m && re.m.kind === "dealer", JSON.stringify(re));

    // ── 7. the repair step: a non-selected car recorded "with" her (the bug's leftovers) → home ──
    const rp = await g(`(() => { const S = ctx.cars.debug.SAVE, sel = ctx.car.skinKey, k = Object.keys(S.cars).find(x => x !== sel); S.cars[k] = { kind: "with" }; ctx.cars.debug.migrate(); return { k, sel, kind: ctx.cars.where(k).kind, selKind: ctx.cars.where(sel).kind }; })()`);
    t.check("7. repair: a car \"with\" her that isn't the one she's using → home (where the driveway shows it)", rp.kind === "home" && rp.k !== rp.sel, JSON.stringify(rp));
  },
};
