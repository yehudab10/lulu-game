// 🎰 Resorts Whirled (features/casino — roadmap 48): the casino by JFK, the 18+ switch, the slot machines.
//   • the maths: every machine has a REAL house edge (its exact return < 1, > 0.85)
//   • the building stands on JFK's west island (beside the lot, clear of the roads), with its colliders in the chunk
//   • the door: ✋ GO INTO RESORTS WHIRLED → the casino floor (one shared room)
//   • a spin: the bet leaves the wallet BEFORE the reels show anything; the win is settled in the save at once and paid
//     when the reels stop; never below 0 (a bet she can't cover does nothing); the joke "responsible gaming" notice
//     once she's lost over 80 % of what she walked in with — inside the card
//   • reload mid-spin → the outcome stands (paid as the page goes, or by the next boot from the save)
//   • an older save code restored on this device can't un-lose a bet (the ledger)
//   • the 18+ switch off (?adult=0 — what the iPhone app gets): closed for renovations, no way in, no 📍 pin;
//     Dina's mode: no building at all
module.exports = {
  name: "casino",
  viewport: { width: 1280, height: 720 },
  query: "&enable=airport,foot,atmos",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug`;
    // ── the maths ──
    const odds = await t.L(`Promise.all([import("./js/features/casino/odds.js"), import("./js/features/casino/data.js")]).then(([O, Dd]) => Object.entries(Dd.MACHINES).map(([k, m]) => [k, +O.rtp(m).rtp.toFixed(4)]))`);
    t.check(`every machine keeps a real house edge: ${odds.map(([k, r]) => `${k} ${(r * 100).toFixed(1)} %`).join(" · ")}`, odds.length >= 3 && odds.every(([, r]) => r < 1 && r > 0.85));
    t.check("the 18+ switch is on on the web", await g(`ctx.adult === true`));

    const toAirport = async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return false;
      if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return false;
      const E = await g(`ctx.airport.planned.s`);
      await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      await t.frames(10);
      await g(`ctx.airport.debug.buildNow()`);
      if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return false;
      // (her car in the lot's aisle in front of the casino, then out on foot)
      await g(`(() => { const p = ctx.airport.debug.world(-126, 110), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return false;
      await g(`${D}.tick()`);
      return t.until(`!!${"__lulu3d.ctx.casino.debug"}.building.B.at`, "the casino stands on the landside", 20000);
    };
    if (!await toAirport()) return;
    const site = await g(`(() => { const B = ${D}.building.B, q = ctx.airport.debug.local(B.at.x, B.at.z); const n = B.chunk ? B.cols.filter(c => B.chunk.colliders.includes(c)).length : 0; return { f: +q.f.toFixed(1), r: +q.r.toFixed(1), cols: n, inScene: !!(B.group && B.group.parent) }; })()`);
    t.check(`the building stands on JFK's west island (f ${site.f}, r ${site.r}), drawn, with its ${site.cols} colliders in the chunk`, site.inScene && Math.abs(site.f + 126) < 1 && Math.abs(site.r - 135) < 1 && site.cols > 40, JSON.stringify(site));
    // (clear of the airport's roads: the canopy's front edge stays out of the lot's aisle, r 110 ± 1.85)
    const front = await g(`(() => { const d = ${D}.doorAt(), q = ctx.airport.debug.local(d.x, d.z); return +q.r.toFixed(1); })()`);
    t.check(`its door + canopy are clear of the lot's aisle (the door at r ${front})`, front > 114 && front < 121);
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    const door = await g(`${D}.doorAt()`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x + door.nx * 2.2}, 0.05, ${door.z + door.nz * 2.2}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(-${door.nx}, -${door.nz}); ctx.cam.snap(); return true; })()`);
    await t.frames(8);
    const l = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    t.check(`✋ at the door: ${l}`, /RESORTS WHIRLED/.test(l));
    t.check("📍 the casino is on the Map", await g(`!!(ctx.pins && ctx.pins.get && ctx.pins.get("jfk:casino"))`));
    // (one of the canopy's gold pillars stands in the lens's way here: it opens along the line of sight, she is never behind it)
    t.check("the canopy's pillars open between the lens and her", await g(`(() => { let n = 0, ok = 0; ctx.scene.traverse(o => { if (o.name === "casinoPillar") { n++; if (o.material.customProgramCacheKey && /see/i.test(String(o.material.customProgramCacheKey()) + String(o.material.onBeforeCompile))) ok++; } }); return n === 2 && ok === 2; })()`));
    await t.shot("outside");
    // (a step back for the picture: the whole front from the aisle — then back to the door)
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x + door.nx * 40}, 0.05, ${door.z + door.nz * 40}); ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(-${door.nx}, -${door.nz}); if (ctx.cam.free && ctx.cam.free.recentre) ctx.cam.free.recentre(ctx.foot.obj.rotation.y); ctx.cam.snap(); return true; })()`);
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(150);          // (the "✈ JFK International" banner has gone: no text over the sign)
    await t.L(`(document.querySelector(".hud-top").style.visibility = "hidden", true)`);      // (the picture only: the trip bar sat on the roof)
    await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(13)), ctx.atmos.debug.freeze(true), true)`); await t.frames(12);
    await g(`(ctx.cam.free && (ctx.cam.free.pitch = -0.2, ctx.cam.free.idle = 0), ctx.foot.obj.visible = false, ctx.cam.snap(), true)`); await t.frames(4);
    await t.shot("building");
    await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(22)), true)`);
    await t.until(`__lulu3d.ctx.atmos.night > 0.9`, "night falls", 20000);
    await g(`(ctx.cam.free && (ctx.cam.free.pitch = -0.2, ctx.cam.free.idle = 0), ctx.foot.obj.visible = false, ctx.cam.snap(), true)`); await t.frames(4);
    await t.shot("building-night");
    await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(13)), ctx.atmos.debug.freeze(false), ctx.foot.obj.visible = true, true)`);
    await t.L(`(document.querySelector(".hud-top").style.visibility = "", true)`);
    await t.page.setViewportSize({ width: 1280, height: 720 });
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x + door.nx * 2.2}, 0.05, ${door.z + door.nz * 2.2}); ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    await t.frames(8);
    await t.tap(0);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    await t.frames(20);
    t.check("one shared room (together/rooms.js SHARED.casino)", await t.L(`import("./js/features/together/rooms.js").then(m => typeof m.SHARED.casino === "function")`));
    await t.shot("floor");
    // the casino's money shot: the whole floor from the door, on a phone held sideways and upright
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(12); await t.shot("floor-door-phone");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(12); await t.shot("floor-door-up");
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    // (the floor is alive: the cabinets' lamps, three regulars at the machines, Malky walking the aisles)
    const m0 = await g(`(() => { const F = ${D}.floor.F; return { lamps: F.lamps ? F.lamps.count : 0, regs: F.regs.length, x: F.waitress.p.obj.position.x, z: F.waitress.p.obj.position.z }; })()`);
    await t.frames(60);
    const m1 = await g(`(() => { const o = ${D}.floor.F.waitress.p.obj.position; return { x: o.x, z: o.z }; })()`);
    t.check(`the floor is alive: ${m0.lamps} cabinet lamps, ${m0.regs} regulars, Malky walking (moved ${Math.hypot(m1.x - m0.x, m1.z - m0.z).toFixed(1)} m)`, m0.lamps === 12 && m0.regs === 3 && Math.hypot(m1.x - m0.x, m1.z - m0.z) > 0.5, JSON.stringify([m0, m1]));

    // ── a winning spin: 🥒🥒🥒 on Pickle Payout pays 20 × the bet ──
    const sit = async id => {
      await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "slots_${id}"); h.action(r, h); return true; })()`);
      return t.until(`!!document.querySelector("#screenCard .cz") && !document.getElementById("screen").classList.contains("hidden") && !!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur`, `at the ${id} machine`, 20000);
    };
    if (!await sit("pickle")) return;
    await g(`(${D}.slots.SL.cur.bet = 5, ${D}.slots.paint(), true)`);
    const c0 = await coins();
    await g(`(${D}.slots.SL.force = [0, 0, 0], true)`);
    await t.L(`document.querySelector("#czSpin").click()`);
    await t.frames(2);
    const mid = await t.L(`(() => { const S = JSON.parse(localStorage.getItem("lulu3dSave")).f.casino, two = JSON.parse(localStorage.getItem("luluSaveV2")); return { pending: S.pending, saved: two.totalCoins, rolling: !!__lulu3d.ctx.casino.debug.slots.SL.cur.r, onMachine: !!__interiors.room.set.scene.getObjectByName("casino_slotScreen") }; })()`);
    t.check(`the reels spin ON the machine; the bet left the wallet BEFORE they stopped (saved ${mid.saved} = ${c0} − 5; the win waits in the save: ${mid.pending})`, mid.saved === c0 - 5 && mid.pending === 100 && mid.rolling && mid.onMachine, JSON.stringify(mid));
    if (!await t.until(`!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur.r`, "the reels stop", 20000)) return;
    await t.frames(4);
    const c1 = await coins();
    t.check(`the reels stopped: 🥒🥒🥒 × 20 → +100 (${c0} → ${c1})`, c1 === c0 - 5 + 100, String(c1));
    t.check("…and the save holds nothing pending", await g(`${D}.S.pending === 0`));
    await t.shot("slots-win");
    // ── a losing spin ──
    await g(`(${D}.slots.SL.force = [6, 6, 6], true)`);
    await t.L(`document.querySelector("#czSpin").click()`);
    await t.until(`!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur.r`, "the reels stop (a loss)", 20000);
    t.check("a loss: the bet is gone, nothing back", await coins() === c1 - 5);
    // ── never below 0: a bet she can't cover does nothing ──
    await g(`(${D}.slots.SL.force = null, true)`);
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 30); m.flushShared(); })`);
    await g(`(${D}.slots.SL.cur.bet = 50, ${D}.slots.paint(), true)`);
    const none = await g(`${D}.slots.doSpin()`);
    t.check(`a 50 bet with 30 coins: no spin, nothing taken (${await coins()})`, none === null && await coins() === 30);
    // ── the joke "responsible gaming" notice: lost over 80 % of what she walked in with → once, inside the card ──
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(70); m.flushShared(); })`);      // (100)
    await g(`(() => { const V = ${D}.V; V.walkIn = 50; V.lost = 0; V.warned = false; ${D}.slots.SL.cur.bet = 25; ${D}.slots.SL.force = [6, 6, 6]; return true; })()`);
    await g(`${D}.slots.doSpin()`); await t.until(`!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur.r`, "spin", 20000);
    const w1 = await t.L(`(document.querySelector(".cz-slip") || {}).textContent || ""`);
    t.check("lost 25 of 50 (50 %): no notice yet", w1 === "");
    await g(`${D}.slots.doSpin()`); await t.until(`!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur.r`, "spin", 20000);
    const w2 = await t.L(`(document.querySelector(".cz-slip") || {}).textContent || ""`);
    t.check(`lost 50 of 50: the machine prints the joke notice on a paper slip — "${w2.slice(0, 60)}…"`, /RESPONSIBLE|DEPARTMENT|TIP/.test(w2));
    // (the phone picture: an iPhone held sideways)
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(10);
    await t.shot("slots-phone");
    const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`the slot strip is slim and at the bottom on a phone held sideways (844 × 390: ${fit.top}…${fit.bottom})`, fit.top >= 300 && fit.bottom <= 390 && fit.w <= 844, JSON.stringify(fit));
    // (the same at 390 × 844 — a phone held upright)
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    await t.shot("slots-up");
    const fitU = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`upright (390 × 844): the strip sits at the bottom and fits (${fitU.top}…${fitU.bottom}, ${fitU.w} wide)`, fitU.top >= 600 && fitU.bottom <= 844 && fitU.w <= 390, JSON.stringify(fitU));
    await t.page.setViewportSize({ width: 1280, height: 720 });
    // ── reload mid-spin: the outcome stands ──
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(500 - m.wallet.coins); m.flushShared(); })`);      // (500)
    await g(`(${D}.slots.SL.cur.bet = 10, ${D}.slots.SL.force = [0, 0, 0], true)`);
    await g(`${D}.slots.doSpin()`);
    await t.frames(1);
    const seq0 = await g(`${D}.S.seq`);
    if (!await t.boot()) return;
    const back = await g(`({ held: ${D}.BOOT.held, pending: ${D}.S.pending, seq: ${D}.S.seq })`);
    const c2 = await coins();
    t.check(`reloaded mid-spin: the outcome stands, the win is paid (500 − 10 + 200 = ${c2}${back.held ? ", held at boot" : ", on the way out"}), nothing re-rolled`, back.pending === 0 && c2 === 690 && back.seq === seq0, JSON.stringify(back));
    // ── an older save code can't un-lose a bet (this device's ledger) ──
    const code = await t.L(`import("./js/features/meta/screens.js").then(m => m.saveToCode())`);
    if (!await toAirport()) return;
    await g(`ctx.casino.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "back in the casino", 60000)) return;
    if (!await sit("minivan")) return;
    await g(`(${D}.slots.SL.cur.bet = 100, ${D}.slots.SL.force = [6, 6, 6], true)`);
    for (let i = 0; i < 3; i++) { await g(`${D}.slots.doSpin()`); await t.until(`!${"__lulu3d.ctx.casino.debug"}.slots.SL.cur.r`, "spin", 20000); }
    const lost = await coins();
    t.check(`three 100 bets lost (${c2} → ${lost})`, lost === c2 - 300);
    await t.L(`import("./js/features/meta/screens.js").then(m => { m.applySave(JSON.parse(decodeURIComponent(escape(atob(${JSON.stringify(code)}.slice(6)))))); })`);
    await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "reloaded with the old code", 120000);
    const after = await coins();
    t.check(`the old code restored, but the 300 lost since still count (${after} = ${lost})`, after === lost, `restored ${await g(`${D}.BOOT.restored`)}`);

    // ── the 18+ switch off (?adult=0 — the iPhone app until an 18+ build is approved) ──
    if (!await t.boot(module.exports.query + "&adult=0")) return;
    t.check("?adult=0: ctx.adult is off", await g(`ctx.adult === false`));
    t.check("…no casino on the Map", await g(`!(ctx.pins && ctx.pins.get && ctx.pins.get("jfk:casino"))`));
    if (!await toAirport()) return;
    t.check("…the building still stands, CLOSED FOR RENOVATIONS", await g(`${D}.building.B.closed.visible === true`));
    await g(`ctx.foot.start("droveOff")`);
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000);
    const d2 = await g(`${D}.doorAt()`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${d2.x + d2.nx * 2.2}, 0.05, ${d2.z + d2.nz * 2.2}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    await t.frames(8);
    const l2 = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    t.check(`…✋ at the door only says so: ${l2}`, /renovations/i.test(l2) && !/GO INTO/.test(l2));
    t.check("…and there's no way in", await g(`ctx.casino.enter() === false`));
    await t.shot("closed");
    // ── Dina's mode: no casino at all ──
    await g(`(ctx.G.mode = "dina", ${D}.tick(), true)`);
    t.check("Dina's mode: no building", await g(`!(${D}.building.B.group && ${D}.building.B.group.parent)`));
    await g(`(ctx.G.mode = "cruise", true)`);
  },
};
