// 🚪 ci/doors, round 2 — THE DOORS SHE HAS TO EARN FIRST, in the towns: her family's house (Midwood), a house she bought
// (+ the same house rented out, + a listed one she's shown round), a player shop she leases (+ the FOR LEASE front beside
// it), all four corporate offices (Gold Star + the Kugelman Building's three floors), City Hall, the simcha hall. Each is set up through its
// feature's own ctx / debug helpers, then the sweep's check: in, out by the room's own exit → on foot at that door, the
// same town, unstuck quiet (runner: scripts/lib/doorsweep.js).
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-owned",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0",
  save2d: { totalCoins: 200000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, T = { done: 0, wrong: 0, miss: [] };
    /** Stand `off` m out from a door, take its ✋ spots matching rx, sweep them. */
    const door = async (what, at, rx, opts = {}) => {
      if (!at) { T.miss.push(`${what}: no such place`); return; }
      await S.standAt(t, at.x + (at.nx || 0) * (opts.off || 0.5), at.z + (at.nz || 0) * (opts.off || 0.5), -(at.nx || 0), -(at.nz || 0), opts.frames || 40);
      const doors = (await S.spotsHere(t, rx, opts.r || 6)).slice(0, 1);
      if (!doors.length) { T.miss.push(`${what}: no ✋ (${JSON.stringify(await S.spotsHere(t, /./, 6))})`); return; }
      const R = await S.sweep(t, Object.assign({ world: what, doors, near: 3.5 }, opts));
      T.done += R.done.length; T.wrong += R.wrong.length;
      if (R.unreached.length) T.miss.push(...R.unreached);
      if (opts.room && R.done.length) t.check(`${what}: that door led into ${opts.room}`, R.done.some(d => d.endsWith(`[${opts.room}]`)), R.done.join());
    };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
    await g(S.CALM);
    await g(`ctx.onegame.home({ via: "test" })`);        // (home: Ima's house stands on its Midwood lot)
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000)) return;
    await g(S.CALM); await t.frames(60);

    // ── her family's house (Ima's): the porch door ──
    await door("Ima's house", await g(`ctx.decor.debug.spotAt("door")`), /GO INSIDE|HOME/, { room: "luluHome" });

    // ── real estate: a listed house (the viewing), the same house bought, the same house rented out ──
    await t.until(`__lulu3d.ctx.realestate.listings().length > 0`, "listings in Midwood", 20000);
    // (a house, with a front door of its own: a flat in the Parkway Arms may be listed first, and its door is the building's. Tests apartments*)
    const rec = await g(`(() => { for (const r of ctx.realestate.listings()) if (!r.apt && ctx.realestate.debug.buyNow(r.id)) return { id: r.id, x: r.ap.x, z: r.ap.z, nx: r.nx, nz: r.nz, address: r.address }; return null; })()`);
    t.check(`she buys a house (${rec && rec.address})`, !!rec);
    await door("her own house", rec, /MY HOUSE|YOUR HOUSE/, { room: "realestateHouse" });
    if (rec) {
      const tn = await g(`(() => { const x = ctx.realestate.findTenant(${JSON.stringify(rec.id)}); return x ? x.name : null; })()`);
      await door(`her house, rented out (${tn})`, rec, /MY HOUSE|YOUR HOUSE|HOUSE/, { room: "realestateHouse" });
    }

    // ── a player shop she leases ──
    const shop = await g(`(() => { const P = ctx.playershops, f = P.leasable()[0]; if (!f) return null; P.debug.open(f, "kugel", { how: "lease", deposit: 300 }); P.debug.syncClaims(); return { id: f.id, x: f.ap.x, z: f.ap.z, nx: f.nx, nz: f.nz }; })()`);
    await door("her leased shop", shop, /YOUR SHOP/, { room: "playershop" });

    // ── the four corporate offices ──
    await g(`(ctx.corp.debug.CF.force.shut = false, ctx.corp.debug.ST.force.hour = 11, ctx.corp.debug.claimTick(), ctx.corp.debug.claimTower(), true)`);
    const front = async f => g(`(() => { const f = ctx.corp.debug.${f}(); if (!f) return null; const n = Math.hypot(f.nx || 0, f.nz || 0) || 1; return { x: f.door.x, z: f.door.z, nx: (f.nx || 0) / n, nz: (f.nz || 0) / n }; })()`);
    await door("corporate: Gold Star", await front("frontHere"), /GOLD STAR|STAR/i, { room: "corpOffice" });
    for (let i = 0; i < 3; i++) await door(`corporate: the Kugelman Building, row ${i}`, await front("towerHere"), /KUGELMAN/, { room: "corpOffice", prep: `(ctx.corp.debug.CF.force.floor = ${i}, true)` });

    // ── City Hall ──
    await door("City Hall", await g(`(() => { const p = ctx.town.spot("cityhall"); return p ? { x: p.x, z: p.z, nx: p.nx, nz: p.nz } : null; })()`), /HALL|MAYOR/i, { room: "cityhall" });

    // ── the simcha hall (features/purpose: only on the week's simcha, dressed for it) ──
    await g(`(() => { const D = ctx.purpose.debug.SIMCHA; D.S.force = D.thisWeek(new Date(2026, 11, 6, 12)); for (const id of ["lk_blouse", "lk_navy", "lk_tights", "lk_shoes", "lk_pearls"]) ctx.clothes.give(id); ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy", tights: "lk_tights", shoes: "lk_shoes", acc: "lk_pearls" }, "closet"); return true; })()`);
    await door("the simcha hall", await g(`(() => { const p = ctx.town.spot("simchaHall"); return p ? { x: p.x, z: p.z, nx: p.nx, nz: p.nz } : null; })()`), /SIMCHA|HALL|BALLROOM|VORT|MITZVAH/i, { room: "purposeSimcha" });

    console.log(`  · not reached: ${T.miss.join("\n      ") || "nothing"}`);
    t.check(`every door she had to earn was gone through (${T.done} right, ${T.wrong} wrong)`, T.miss.length === 0, T.miss.join(" | ").slice(0, 900));
  },
};
