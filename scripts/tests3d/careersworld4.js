// 💼 CAREERS OUT IN THE WORLD, part 4 (ci/careers-world): PLAYED, NOT PICKED —
//   • THE ACADEMY'S PARKING COURSE (academy.js): the academy is booked at the desk (the role's `examPlay: "course"`), the
//     Parking Challenge's START box on the municipal lot takes her for it (parking's addRoadTest: no unlock, no coins),
//     Sergeant Brisket stands by the booth; one bay parked = the exam on her record (the badge waits at the desk); a crash =
//     not this time (tomorrow); the car's self-park doesn't count
//   • THE RADAR HOUR (radar.js): an Officer's radar corner — the speed trailer on the walk, the radar gun in her hand, three
//     cars at their own speeds; the stop's car + driver stay hidden until a SPEEDER is clocked, he pulls over at the kerb
//     just past her, and the stop's talk follows (a stance pick); clocking Bubbe = "bad"; nothing shown pays by itself
// --shots: Brisket at the lot; the trailer reading a car; the speeder pulled over.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,parking,dmv,cameras,cityhall";
module.exports = {
  name: "careersworld4",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, AC = `ctx.careers.debug.academy`, RD = `ctx.careers.debug.radar`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    const onFoot = async () => {
      if (await g(`ctx.state`) === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await g(`ctx.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const at = (x, z, h = null) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; ${h != null ? `F.h = ${h}; F.camYaw = ${h}; F.lulu.obj.rotation.y = ${h};` : ""} return true; })()`);
    const emit = (ev, d) => g(`(L3.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true)`);
    await onFoot();

    await step("the academy's parking course", async () => {
      t.check("👮 the academy is PLAYED: the cop's row books the course", await g(`${D}.ROLES.cop.examPlay === "course" && !!${D}.ROLES.cop.examLines.course`));
      t.check("🅿️ parking takes other road tests (addRoadTest)", await g(`typeof ctx.parking.addRoadTest === "function"`));
      // the desk booked it (what EXAMS.course.book leaves behind: today's key)
      await g(`(() => { const s = ${D}.S(); delete s.exams.academy; s.tries.academyCourse = ${D}.R.dayKeyOf(Date.now()); return true; })()`);
      t.check("📝 booked for today", await g(`${AC}.booked()`));
      const lot = await g(`(() => { const s = ctx.town.spot("parkLot"); return s && { x: s.x, z: s.z }; })()`);
      if (!lot) { t.check("Midwood has its municipal lot", false); return; }
      await at(lot.x, lot.z);
      const b = await t.until(`!!__lulu3d.ctx.careers.debug.academy.AC.brisket`, "Sergeant Brisket at the lot", 25000);
      t.check("👮 Sergeant Brisket stands by the booth while her course is booked", b);
      if (b) {
        const bp = await g(`(() => { const o = ${AC}.AC.brisket.obj.position; return { x: o.x, z: o.z }; })()`);
        await at(bp.x - 6, bp.z - 5, Math.atan2(6, 5)); await t.frames(30);
        await shots("academy-brisket");
      }
      // the car's self-park doesn't count
      await emit("parking:result", { ok: true, auto: true, stars: 1, level: 1, coins: 0, mode: "challenge" });
      t.check("🤖 the self-park doesn't count: still booked", await g(`${AC}.booked() && !${D}.S().exams.academy`));
      // a crash: not this time
      await emit("parking:result", { ok: false, stars: 0, level: 1, coins: 0, mode: "challenge" });
      const f = await g(`({ booked: ${AC}.booked(), ex: !!${D}.S().exams.academy, said: ${AC}.AC.said, tried: ${D}.S().tries.academy === ${D}.R.dayKeyOf(Date.now()) })`);
      t.check("💥 a crash: not this time (no exam, today's try used)", !f.booked && !f.ex && f.tried && /tomorrow/i.test(f.said), JSON.stringify(f));
      // booked again (the next day) → one bay parked = passed
      const c0 = await g(`L3.wallet.coins`);
      await g(`(() => { const s = ${D}.S(); s.tries.academyCourse = ${D}.R.dayKeyOf(Date.now()); return true; })()`);
      await emit("parking:result", { ok: true, stars: 2, level: 1, coins: 0, mode: "challenge" });
      const p = await g(`({ booked: ${AC}.booked(), ex: ${D}.S().exams.academy, said: ${AC}.AC.said })`);
      t.check("🅿️ one bay parked: the academy passed, the badge waits at the desk", !p.booked && !!p.ex && /badge/i.test(p.said), JSON.stringify(p));
      t.check("💰 the course itself pays nothing", (await g(`L3.wallet.coins`)) === c0);
      await t.frames(20);
      await g(`(${AC}.AC.said = "", ${AC}.drop(), true)`);
    });

    const radar = async (force, want) => {
      await g(`(() => { ${D}.end("walked"); if (!${C}.has("cop")) ${D}.hire("cop"); const rec = ${D}.S().roles.cop; rec.rank = 2; ${D}.ledger().by = {}; return ${D}.start("cop", 4242); })()`);
      await t.frames(4);
      if (await g(`${C}.onShift()`) !== "cop") { t.check("on shift for the radar", false); return null; }
      await g(`(() => { const s = ${D}.S().shift; s.calls = [{ id: "radar", pick: 777, stance: "kind" }]; s.i = 0; s.res = []; ${D}.K.tgt = null; ${D}.K.away = false; ${D}.K.force.radar = ${JSON.stringify(force)}; ${D}.K.force.pick = "well"; return true; })()`);
      const tg = await g(`(() => { const t = ${D}.target(); return t && { x: t.x, z: t.z }; })()`);
      await at(tg.x + 6, tg.z + 4);
      await t.until(`!!(__lulu3d.ctx.careers.debug.scene.SC.cur && __lulu3d.ctx.careers.debug.scene.SC.cur.settled)`, "the corner is staged", 20000);
      await t.frames(20);
      const hid = await g(`(() => { const s = ${D}.scene.SC.cur, sh = ${D}.S().shift; return { has: !!s, key: s && s.key, want: sh.seed + ":" + sh.i + ":" + sh.leg, hide: s && s.hide, vis: s && s.p.obj.visible, props: s && s.props && s.props.visible, c: sh.calls[0] }; })()`);
      const hidden = hid.has && !hid.vis && !hid.props;
      if (!hidden) console.log("   hidden?", JSON.stringify(hid));
      const aim = await g(`(() => { const a = ${D}.aim(); return a && { x: a.x, z: a.z }; })()`);
      if (!aim) { t.check("a radar spot", false); return null; }
      // stand at the spot, facing up the street the cars come from
      const hd = await g(`(() => { const n = ctx.world.road.nearest(${aim.x}, ${aim.z}, ctx.car.s, {}); const p = ctx.world.road.point(n.s, n.d, {}); return (Math.sign(n.d) || 1) > 0 ? p.h + Math.PI * 0.75 : p.h - Math.PI * 0.25; })()`);
      await at(aim.x, aim.z, hd);
      const started = await t.until(`!!__lulu3d.ctx.careers.debug.radar.RD.on`, "the radar's up", 12000);
      return { hidden, started };
    };

    await step("the radar hour: a speeder pulled over", async () => {
      const r = await radar("speeder");
      if (!r) return;
      t.check("🙈 the stop's car + driver are out of sight until a speeder is clocked", r.hidden);
      t.check("📡 at the corner the radar comes up (the trailer, the gun)", r.started && await g(`!!${RD}.RD.trailer && !!ctx.foot.person.obj.getObjectByName("CareerRadar")`));
      const reading = await t.until(`!!(__lulu3d.ctx.careers.debug.radar.RD.on && __lulu3d.ctx.careers.debug.radar.RD.on.car && __lulu3d.ctx.careers.debug.radar.RD.on.car.reading)`, "a car on the board", 30000);
      t.check("🚗 a car comes down the street and the board reads it", reading, await g(`JSON.stringify(${RD}.RD.on && ${RD}.RD.on.cars)`));
      if (reading) { await g(`(() => { const F = ctx.foot.debug.F, o = ${RD}.RD.trailer.position, h = Math.atan2(o.x - F.pos.x, o.z - F.pos.z) + 0.5; F.camYaw = h; return true; })()`); await t.frames(8); await shots("radar-board"); }
      const pulled = await t.until(`!!__lulu3d.ctx.careers.debug.S().shift && __lulu3d.ctx.careers.debug.S().shift.calls[0].played === 1`, "the speeder pulled over", 45000);
      t.check("🚨 the speeder is clocked and pulls over", pulled, JSON.stringify(await g(`${RD}.RD.stats`)));
      const sc = await g(`(() => { const s = ${D}.scene.SC.cur; return s && s.car && { vis: s.p.obj.visible && s.props.visible, x: s.car.position.x, z: s.car.position.z }; })()`);
      t.check("🚗 …his car + the driver are at the kerb now (the stop's own staging)", !!sc && sc.vis, JSON.stringify(sc));
      t.check("🧹 the trailer + the gun are put away", await g(`!${RD}.RD.trailer && !ctx.foot.person.obj.getObjectByName("CareerRadar")`));
      if (sc) {
        const lc = await g(`(() => { const n = ctx.world.road.nearest(${sc.x}, ${sc.z}, ctx.car.s, {}); return { d: Math.abs(n.d), park: (n.street && n.street.parkLane && n.street.park) || 4.7 }; })()`);
        t.check("🚗 …in the parking lane", Math.abs(lc.d - lc.park) < 0.9, JSON.stringify(lc));
        // (the picture: she's walked up behind his car, on the walk — the driver out at his door, the hazards on)
        await g(`(() => { const a = ${D}.aim(), F = ctx.foot.debug.F; const dx = ${sc.x} - a.x, dz = ${sc.z} - a.z, m = Math.hypot(dx, dz) || 1; F.pos.set(a.x - dx / m * 3.5, 0.05, a.z - dz / m * 3.5); F.phase = "walk"; const h = Math.atan2(dx, dz); F.h = h; F.lulu.obj.rotation.y = h; ${D}.K.away = true; return true; })()`);
        await t.frames(20); await shots("radar-pulled");
        await g(`(${D}.K.away = false, true)`);
      }
      const aim = await g(`(() => { const a = ${D}.aim(); return a && { x: a.x, z: a.z }; })()`);
      if (aim) await at(aim.x, aim.z);
      const done = await t.until(`(__lulu3d.ctx.careers.debug.S().shift || {}).i === 1 || !__lulu3d.ctx.careers.debug.S().shift`, "the stop's talk", 15000);
      const res = await g(`(${D}.S().shift || {}).res`);
      t.check("🗣️ walking up: the stop's talk, her pick counts (well)", done && JSON.stringify(res) === JSON.stringify(["well"]), JSON.stringify(res));
    });

    await step("the radar hour: clocking Bubbe", async () => {
      const r = await radar("bubbe");
      if (!r || !r.started) { t.check("the radar's up again", false); return; }
      const done = await t.until(`(__lulu3d.ctx.careers.debug.S().shift || {}).i === 1`, "the call ends", 45000);
      const res = await g(`(${D}.S().shift || {}).res`);
      t.check("👵 she clocked Bubbe at under the limit: a \"bad\" call, no stop", done && JSON.stringify(res) === JSON.stringify(["bad"]) && !(await g(`${D}.S().shift.calls[0].played`)), JSON.stringify(res));
      await g(`(${D}.end("walked"), ${D}.K.force.radar = null, ${D}.K.force.pick = null, true)`);
    });
  },
};
