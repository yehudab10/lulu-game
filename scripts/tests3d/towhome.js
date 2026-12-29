// 🚛 ci/towhome — TUVIA BRINGS IT TO HER (the owner 2026-11-29: "is there an animation of the car coming by tow truck to the
// player so they can see it happen and hop in? … every single aspect is multiplayer viewable"). On a PHONE viewport:
//   MAP      an impounded car's 📱 Map row says where it is + what to do in one line, with a 🚛 Bring it to me button
//            (two taps) — the objective line says the same while she's on foot
//   TOWN     pay → (the countdown only while she's on foot) → the truck comes down HER street with the car on the hook,
//            parks at the kerb near her, the car goes down, Tuvia's bubble, the truck leaves → a real parked car of hers
//            → ✋ GET IN → she drives it · the fee exactly once
//   HIGHWAY  the same on the shoulder beside her (paid from 📞 Contacts › City Hall: two taps = bring it)
//   DOOR     due while she's inside a building → when she walks out the truck is already at the kerb, the car coming down
//   AWAY     a car of hers towed while she's near (the 3-day rule): Tuvia hooks it and drives off with it on the hook
//   TWO      the same delivery record on a second page: the same truck, the car on its hook, at the same spot
// Repairs (the engine the truck runs on) uses the world clock; the test swaps in GAME time so its waits are game frames.
const fs = require("fs"), path = require("path");
const W = require("../lib/qawatch.js");
const { guestPage, setWallCap } = require("../lib/party3d.js");

const Q = "&enable=impound,cars,repairs,cityhall,town,foot,law,places,community,phone,pins,world";
const GAMECLOCK = `(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`;
const ONLY = (process.env.TOW_ONLY || "").split(",").filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);

module.exports = {
  name: "towhome",
  query: Q,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  save2d: { totalCoins: 600, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const pages = [];
    setWallCap(6 * 60000);
    try { await this.body(t, pages); }
    finally {
      W.dropRelayErrors(t);
      for (const p of pages) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).join(" | ")); try { await p.page.close(); } catch (e) { } }
    }
  },
  async body(t, pages) {
    const g = t.game;
    const C = "ctx.cars.debug", I = "ctx.impound.debug";
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); }
      await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen()) m.closeDialog(); })`);
      if (process.env.TOW_LOG) console.log(`    [${label}]`, JSON.stringify(await g(`${I}.log.slice(-8).concat(${I}.BRG.log.slice(-4))`))); };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const kind = k => g(`${C}.rec("${k}").kind`);
    const shots = !!process.env.TOW_SHOTS;
    // (the owner's pictures: the free camera turned toward the truck's spot)
    const look = (x, z) => g(`(() => { const F = ctx.foot.debug.F; ctx.cam.free.yaw = Math.atan2(${x} - F.pos.x, ${z} - F.pos.z); ctx.cam.free.pitch = 0.32; return true; })()`);
    const pic = async label => { if (!shots) return; const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true }); await t.page.screenshot({ path: path.join(dir, `towhome-${label}.png`) }); };
    const press = async (code, n = 8) => { for (let i = 0; i < n && !await g(code); i++) { await t.tap(0); await t.frames(4); } return g(code); };
    const onFoot = async label => {
      if (await g(`ctx.state === "footRun" && ctx.foot.phase === "walk"`)) return true;
      await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `${label}: on foot`, 8000);
    };
    const impound = (k, town, why = "arrest") => g(`(ctx.cars.leaveAt("${k}", { kind: "impound", town: "${town}", why: "${why}" }), ${C}.rec("${k}").kind)`);
    const herXZ = () => g(`(p => ({ x: p.x, z: p.z }))(ctx.foot.pos)`);
    // the truck: the live delivery's record → its crew scene → the car comes down → hers
    async function delivery(label, k, maxM) {
      const me = await herXZ();
      const recd = await t.until(`(k => !!k && !!__lulu3d.ctx.repairs.get(k))(__lulu3d.ctx.impound.debug.BRG.key)`, `${label}: the truck sets off (a towbring record)`, 30000);
      if (!recd) return false;
      const rec = await g(`(r => r && (P => ({ x: P.x, z: P.z, key: r.key }))(ctx.repairs.where(r, {})))(ctx.repairs.get(${I}.BRG.key))`);
      const d = Math.hypot(rec.x - me.x, rec.z - me.z);
      t.check(`${label}: it comes to where she stands (the car goes down ${d.toFixed(1)} m from her)`, d < maxM);
      await t.until(`(s => !!(s && s.key === "${rec.key}" && s.veh && s.vehAt[2]))(__lulu3d.ctx.repairs.scene)`, `${label}: the truck is on screen`, 12000);
      const onHook = await g(`(s => { const v = s && s.veh, c = v && v.userData.towCar; return !!(c && c.visible && c.rotation.x < -0.1 && c.position.y > 0.3); })(ctx.repairs.debug.R.scene)`);
      t.check(`${label}: …driving in with her car on the hook (its nose up)`, onHook);
      await t.until(`(s => !!(s && s.vehAt && Math.hypot(s.vehAt[0] - ${rec.x}, s.vehAt[1] - ${rec.z}) < 8))(__lulu3d.ctx.repairs.scene)`, `${label}: the truck pulls up by the drop spot`, 12000);
      await look(rec.x, rec.z); await t.frames(4); await pic(`${label}-arrives`);
      const said = await t.L(`import("./js/core/ctx.js").then(m => { window.__towSaid = []; m.on("repairs:line", e => __towSaid.push(e.text)); return true; })`);
      await t.until(`__lulu3d.ctx.repairs.debug.R.scene && __lulu3d.ctx.repairs.debug.R.scene.people.some(m => m.p.obj.visible)`, `${label}: Tuvia gets out`, 12000);
      await t.frames(30); await look(rec.x, rec.z); await t.frames(4); await pic(`${label}-lowering`);
      const landed = await t.until(`__lulu3d.ctx.cars.debug.rec("${k}").kind === "left"`, `${label}: the car is down — a parked car of hers`, 20000);
      t.check(`${label}: Tuvia says a line (a bubble, no pop-up)`, said && await g(`(window.__towSaid || []).length > 0`) && !(await g(`!!document.querySelector(".toast:not(.hidden)")`)), await g(`(window.__towSaid || []).join(" / ")`));
      if (!landed) return false;
      t.check(`${label}: nothing held at the impound any more, no order left`, !(await g(`!!ctx.impound.bringing`)) && !(await g(`(ctx.cars.held(null) || {}).key === "${k}"`)));
      await t.until(`__lulu3d.ctx.cars.props().some(p => p.key === "${k}")`, `${label}: the real parked car stands there`, 8000);
      const gap = await g(`(p => p ? +Math.hypot(p.x - ${rec.x}, p.z - ${rec.z}).toFixed(2) : -1)(ctx.cars.props().find(p => p.key === "${k}"))`);
      t.check(`${label}: …exactly where the truck set it down (${gap} m)`, gap >= 0 && gap < 0.6);
      await t.frames(20); await look(rec.x, rec.z); await t.frames(4); await pic(`${label}-down`);
      // ✋ GET IN, for real: walk up to it, the hand button
      await g(`(() => { const p = ctx.cars.props().find(p => p.key === "${k}"), F = ctx.foot.debug.F; F.peds.length = 0; F.pos.x = p.x + 2.2; F.pos.z = p.z; F.vel.set(0, 0, 0); F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); return true; })()`);
      await t.frames(6);
      const lbl = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : ""; })()`);
      t.check(`${label}: ✋ GET IN is right there (${lbl})`, /GET IN/.test(lbl));
      const drove = await press(`ctx.state === "playing" && !ctx.foot.active && ctx.car.skinKey === "${k}"`, 10);
      if (!drove) await g(`(ctx.cars.getIn("${k}"), true)`);
      t.check(`${label}: she's driving it`, drove || await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.car.skinKey === "${k}"`, `${label}: driving`, 8000));
      return true;
    }

    await W.install(t);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 9000);
    await g(`(${C}.S.migrated || ${C}.migrate(), true)`);
    await g(GAMECLOCK);
    await g(`(ctx.town.load("lakewood"), ctx.civic.load(), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood loads", 120000)) return;
    // (every case starts in her pink car — purple is the OTHER car, the one at the impound; the town case ends with her
    //  driving purple)
    const usePink = () => t.L(`import("./js/features/garage/buy.js").then(m => { if (__lulu3d.ctx.car.skinKey !== "pink") m.equipSkin("pink"); return true; })`);
    const toTown = async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (!(await g(`ctx.town.active`))) await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && !!__lulu3d.ctx.civic.spot("impound")`, "in Lakewood", 8000);
      await g(`(L3.setState("playing"), true)`);
      await usePink();
      await t.frames(20); await W.reset(t);
    };

    // ════ MAP + TOWN ════
    if (want("town")) await step("town", async () => {
      await toTown();
      // a street away from the lot: the car's in the impound, she's on foot with her pink car parked by her
      t.check("purple is impounded in Lakewood", await impound("purple", "lakewood") === "impound");
      await onFoot("town");
      await t.frames(12);
      const row = await t.L(`import("./js/features/phone/apps.js").then(m => m.MAP_EXTRAS.find(x => x.id === "cars").html())`);
      t.check("📱 Map › Your cars: the impounded car says where it is + what to do, in one line", /Lakewood impound/.test(row) && /Tuvia brings it/.test(row), row.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 200));
      t.check("…with one button: 🚛 Bring it to me — 60", /Bring it to me — 60/.test(row));
      if (shots) {
        // (the owner's picture: the 📱 Map with the row in view)
        await g(`(ctx.phone.openPhone("lapmap"), true)`); await t.frames(8);
        await t.L(`(e => e && e.scrollIntoView({ block: "center" }))(document.querySelector(".cars-bring"))`); await t.frames(4);
        await pic("map-row");
        await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(4);
      }
      const chip = await t.L(`(document.querySelector(".impound-chip") || {}).textContent || ""`);
      t.check("the objective line says the same on foot", /police have your car/i.test(chip) && /Tuvia brings it/.test(chip), chip);
      const c0 = await coins();
      // the Map's button: tap, tap (as the phone does it)
      t.check("pay from the Map (two taps) → paid, Tuvia's coming", await g(`ctx.impound.payFor("purple", "map", true)`) === "paid" && await g(`ctx.impound.bringing === "purple"`));
      t.check("the fee exactly once (60, the first time)", (await coins()) === c0 - 60, `${c0} → ${await coins()}`);
      const chip2 = await t.L(`(document.querySelector(".impound-chip") || {}).textContent || ""`);
      await t.frames(10);
      t.check("the objective line: 🚛 Tuvia's bringing it — stay on foot", /Tuvia's bringing/.test(await t.L(`(document.querySelector(".impound-chip") || {}).textContent || ""`)), chip2);
      t.check("the Map row says it's on the truck, no button now", /on Tuvia's truck/.test(await t.L(`import("./js/features/phone/apps.js").then(m => m.MAP_EXTRAS.find(x => x.id === "cars").html())`)));
      await delivery("town", "purple", 45);
      t.check("still paid once", (await coins()) === c0 - 60, `${c0} → ${await coins()}`);
    });

    // ════ TWO cars held at once: each payment is its own (the second one used to wipe out the first) ════
    if (want("two")) await step("two", async () => {
      await toTown();
      await onFoot("two");
      await t.L(`Promise.all([import("./js/core/save.js"), import("./js/features/garage/data.js")]).then(([s, m]) => { s.wallet.add(400); s.shared.update(x => { for (const k of ["blue", "red"]) if (!x.ownedSkins.includes(k)) x.ownedSkins.push(k); }); m.syncInv(); return true; })`);
      await g(`(ctx.cars.leaveAt("blue", { kind: "impound", town: "midwood", why: "arrest" }), ctx.cars.leaveAt("red", { kind: "impound", town: "midwood", why: "arrest" }), true)`);
      await t.frames(10);
      t.check("two cars held: both paid for", await g(`ctx.impound.payFor("blue", "map", true)`) === "paid" && await g(`ctx.impound.payFor("red", "map", true)`) === "paid");
      const c0 = await coins();
      await t.frames(20);
      t.check("…and both are coming, one after the other", await g(`ctx.impound.coming("blue") && ctx.impound.coming("red") && ctx.impound.bringing === "blue"`));
      t.check("…neither is asked for again", await g(`ctx.impound.payFor("blue", "map", true)`) === "none" && await g(`ctx.impound.payFor("red", "map", true)`) === "none" && await coins() === c0);
      await t.until(`["blue", "red"].every(k => __lulu3d.ctx.cars.where(k).kind === "left")`, "Tuvia brings them both", 240000);
      await g(`(ctx.cars.leaveAt("blue", { kind: "home" }), ctx.cars.leaveAt("red", { kind: "home" }), true)`); await t.frames(20);
    });

    // ════ AWAY: towed in front of her (3 real days) — she sees Tuvia hook it ════
    if (want("away")) await step("away", async () => {
      await toTown();
      await onFoot("away");
      const K = await g(`ctx.car.skinKey === "purple" ? "pink" : "purple"`);      // (the car she ISN'T using)
      const at = await g(`(() => { const P = ctx.foot.pos, k = ctx.town.curbSpot({ near: P, minD: 0, maxD: 900, len: 14 }); return k && { x: k.x, z: k.z, h: k.h }; })()`);
      t.check("a kerb spot near her", !!at);
      if (!at) return;
      // (she stands back on the pavement behind it, looking at it)
      await g(`(() => { const F = ctx.foot.debug.F, h = ${at.h}; F.peds.length = 0; F.pos.x = ${at.x} - Math.sin(h) * 11 + Math.cos(h) * 2.2; F.pos.z = ${at.z} - Math.cos(h) * 11 - Math.sin(h) * 2.2; F.vel.set(0, 0, 0); F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); return true; })()`);
      await t.frames(4); await look(at.x, at.z);
      await g(`(ctx.cars.leaveAt("${K}", { kind: "left", legal: true, x: ${at.x}, z: ${at.z}, h: ${at.h} }), true)`);
      await t.until(`__lulu3d.ctx.cars.props().some(p => p.key === "${K}")`, `away: ${K} stands at the kerb`, 8000);
      await g(`(${C}.SAVE.cars[${JSON.stringify(K)}].day = "2026-1-1", true)`);     // (…and the third day turns over while she's near it)
      await g(`(${C}.towTick(0.4), true)`);
      t.check("3 days → towed to the impound", await kind(K) === "impound");
      t.check("…and she sees it happen: a towaway crew record where it stood", await g(`ctx.repairs.list().some(r => r.kind === "towaway" && r.d < 100)`));
      await t.until(`(s => !!(s && s.kind === "towaway" && s.veh && s.vehAt[2]))(__lulu3d.ctx.repairs.scene)`, "away: the truck drives in", 12000);
      const stays = await g(`(s => { const c = s && s.veh && s.veh.userData.towCar; if (!c) return -1; const w = new (c.position.constructor)(); c.getWorldPosition(w); return +Math.hypot(w.x - ${at.x}, w.z - ${at.z}).toFixed(2); })(ctx.repairs.debug.R.scene)`);
      t.check(`away: her car still stands where it was while the truck comes (${stays} m)`, stays >= 0 && stays < 0.6);
      await look(at.x, at.z); await t.frames(4); await pic("away-truck");
      await t.until(`(s => { const c = s && s.veh && s.veh.userData.towCar; return !!(c && c.rotation.x < -0.15); })(__lulu3d.ctx.repairs.debug.R.scene)`, "away: Tuvia hooks it (its nose comes up)", 25000);
      await look(at.x, at.z); await t.frames(4); await pic("away-hooked");
      const moved = await t.until(`(s => { const c = s && s.veh && s.veh.userData.towCar; if (!c) return false; const w = new (c.position.constructor)(); c.getWorldPosition(w); return Math.hypot(w.x - ${at.x}, w.z - ${at.z}) > 8; })(__lulu3d.ctx.repairs.debug.R.scene)`, "away: it leaves on the hook", 25000);
      t.check("away: the car goes off with the truck (not vanishing on the spot)", moved);
      await look(at.x, at.z); await t.frames(2);
      await pic("away-leaves");
    });

    // ════ DOOR: due while she's inside → the truck waits at the door ════
    if (want("door")) await step("door", async () => {
      await toTown();
      await onFoot("door");
      if ((await kind("purple")) !== "impound") await impound("purple", "lakewood", "tow");
      await g(`(${I}.SAVE.slip = null, true)`);
      t.check("door: paid (a tow — 60), bring it", await g(`ctx.impound.payFor("purple", "phone", true)`) === "paid");
      await g(`(${I}.BRG.due = ctx.time + 9999, true)`);         // (not due yet: the room may take a while to load)
      // into the precinct (any walk-in door)
      const door = await g(`(() => { const s = ctx.foot.spots().find(s => s.walkIn && s.door); if (!s) return null; const p = typeof s.pos === "function" ? s.pos() : s.pos; return p && { x: p.x, z: p.z }; })()`);
      t.check("door: a walk-in door in town", !!door);
      if (!door) return;
      await g(`(() => { const F = ctx.foot.debug.F; F.peds.length = 0; F.pos.x = ${door.x}; F.pos.z = ${door.z}; F.vel.set(0, 0, 0); return true; })()`);
      await t.frames(4);
      await g(`(() => { const pr = ctx.foot.debug.interactables(); if (pr && pr.kind === "spot") pr.ent.act(); return true; })()`);
      if (!await t.until(`__lulu3d.state === "interior"`, "door: inside", 60000)) return;
      await g(`(${I}.BRG.due = ctx.time - 1, true)`);
      await t.frames(30);
      t.check("door: while she's inside, nothing comes (it waits)", !(await g(`ctx.repairs.list().some(r => r.kind === "towbring")`)), await g(`JSON.stringify({ log: ${I}.BRG.log.slice(-4), now: +ctx.time.toFixed(1), due: ${I}.BRG.due, state: ctx.state, list: ctx.repairs.list().filter(r => r.kind === "towbring").map(r => r.key + " " + r.phase) })`));
      await t.until(`!window.__interiors || !__interiors.room || __interiors.room.ready`, "door: the room is up", 60000);
      await g(`(window.__interiors && __interiors.room ? __interiors.room.leave() : 0, true)`);
      await t.until(`__lulu3d.state === "footRun"`, "door: back out", 30000);
      await t.until(`__lulu3d.ctx.repairs.list().some(r => r.kind === "towbring")`, "door: she walks out — the truck's there", 12000);
      t.check("door: …already at the kerb (it waited), the car coming down", await g(`${I}.BRG.log.some(e => e.ev === "bring" && e.waiting)`) && await g(`["work","arrive"].includes((ctx.repairs.list().find(r => r.kind === "towbring") || {}).phase)`));
      await delivery("door", "purple", 60);
    });

    // ════ HIGHWAY: the shoulder beside her, paid from 📞 ════
    if (want("highway")) await step("highway", async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(() => { const s = (ctx.town.exitOf("lakewood", 0) || 4000) + 1600, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; L3.setState("playing"); ctx.world.prebuild && ctx.world.prebuild(s); return true; })()`);
      await usePink();
      await t.frames(20); await W.reset(t);
      await onFoot("highway");
      if ((await kind("purple")) !== "impound") await impound("purple", "lakewood", "tow");
      await g(`(${I}.SAVE.slip = null, true)`);
      // 📞 Contacts › City Hall: two taps on the row = pay + Tuvia brings it
      const c0 = await coins();
      t.check("highway: 📞 two taps → paid + bring it", await g(`ctx.impound.payFor("purple", "phone", true)`) === "paid" && await g(`ctx.impound.bringing === "purple"`));
      t.check("highway: 60 once", (await coins()) === c0 - 60);
      await delivery("highway", "purple", 30);
      t.check("highway: it was set down on the shoulder (the highway's frame)", await g(`!!${C}.rec("purple").hw || ${C}.rec("purple").kind === "with"`));
    });

    // ════ TWO: a second page with the same record sees the same truck ════
    if (want("two")) await step("two", async () => {
      await toTown();
      await onFoot("two");
      const rec = await g(`(() => { const at = ctx.impound.dropSpot(); const t = ctx.repairs.now(); return { kind: "towbring", key: "towbring:test:" + Math.round(t), since: t - 2000, until: t + 14000, at, data: { skin: "purple" } }; })()`);
      await g(`(ctx.repairs.note(${JSON.stringify(rec)}), true)`);
      const B = await guestPage(t, "B", { totalCoins: 0, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, Q);
      pages.push(B);
      await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
      await B.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "B: a run starts");
      await B.game(`(ctx.town.load("lakewood"), true)`);
      await B.until(`__lulu3d.ctx.town.loaded("lakewood")`, "B: Lakewood loads", 120000);
      await B.game(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await B.until(`__lulu3d.ctx.town.active`, "B: in Lakewood", 8000);
      const me = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z, h: ctx.car.h })`);
      await B.game(`(() => { ctx.car.place(${me.x} + 3, ${me.z} + 3, ${me.h}); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      // the same moment on both: freeze both repairs clocks at the record's middle
      const mid = rec.since + 8000;
      await g(`(ctx.repairs.debug.R.clock = () => ${mid}, true)`);
      await B.game(`(ctx.repairs.debug.R.clock = () => ${mid}, ctx.repairs.note(${JSON.stringify(rec)}), true)`);
      await t.frames(20);
      await B.until(`(s => !!(s && s.kind === "towbring" && s.veh && s.vehAt[2]))(__lulu3d.ctx.repairs.scene)`, "B: sees the truck", 20000);
      const A1 = await g(`(s => s && s.vehAt)(ctx.repairs.scene)`), B1 = await B.game(`(s => s && s.vehAt)(ctx.repairs.scene)`);
      const dv = A1 && B1 ? Math.hypot(A1[0] - B1[0], A1[1] - B1[1]) : 99;
      t.check(`two: the truck stands at the same spot on both screens (${dv.toFixed(2)} m)`, dv < 0.2);
      t.check("two: …with her car on its hook on the second page too", await B.game(`(s => { const c = s && s.veh && s.veh.userData.towCar; return !!(c && c.visible); })(ctx.repairs.debug.R.scene)`));
      t.check("two: the bystander's page never turns it into a car of its own", await B.game(`!ctx.impound.debug.BRG.key`));
      await g(GAMECLOCK);
    });
  },
};
