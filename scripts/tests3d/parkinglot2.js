// 🅿️ ci/parkinglot2 — the Parking Challenge, stage 2:
//   • town: a course on Midwood's empty municipal lot (E 8th St, the town's `parkLot`): the kerb, bollards, the booth,
//     the attendant + the START box on an asphalt pad; pulling into the box starts level 1 IN TOWN (the "parking" state
//     plays there), the autopilot parks it, driving out onto E 8th St ends the run; leaving the town drops the course.
//   • refael: 🔑 valet for Uncle Refael — his trade-in car at the kerb by his lot (Coney Island Ave) → ✋ PARK IT → she
//     drives it to the municipal lot's VALET bay → stop in it → paid (earn's helpers), back on foot; 4 a day.
//   • friends: a friend's run on the course (her d.x.pk) — the START box waits for her turn, the group's best on the
//     booth's board, the level's parked cars drawn on my screen; mine published while I park.
// Parts: PARKINGLOT2_PART=town,refael,friends (default: all; friends runs before refael — the valet leaves her out of her own car).
const S = `__lulu3d.ctx.parking._debug`;
const PARTS = (process.env.PARKINGLOT2_PART || "town,refael,friends").split(",");
module.exports = {
  name: "parkinglot2",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,world,foot,earn,shops,homes,parking,law",
  save2d: { totalCoins: 1500, ownedSkins: ["pink", "purple"], selectedSkin: "purple", parkingUnlocked: true, cruiseUnlocked: true },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    const drive = async () => { if (await g(`ctx.state`) === "footRun") { await g(`(ctx.foot.end("test"), true)`); await t.frames(4); } if (await g(`ctx.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const foot = async () => { await drive(); await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const label = () => g(`(() => { const o = ctx.foot.debug.interactables(); return o && o.label; })()`);

    t.check("Midwood's municipal lot has a 🅿️ course (the town's parkLot)", await t.until(`__lulu3d.ctx.parking.debug.courses().some(c => c.town === "midwood")`, "town course", 20000));
    const course = () => g(`ctx.parking.debug.courses().find(c => c.town === "midwood")`);

    if (PARTS.includes("town")) await step("town", async () => {
      const c = await course();
      const sp = await g(`(() => { const s = ctx.town.spot("parkLot"); return { x: s.x, z: s.z, w: s.w, d: s.d }; })()`);
      t.check("…on the lot (its START box within the 26 × 20 m lot)", Math.hypot(c.x - sp.x, c.z - sp.z) < 16, JSON.stringify({ c, sp }));
      t.check("…built once, into the scene (asphalt, kerb, booth, sign)", await g(`ctx.scene.children.filter(o => o.name === "ParkingCourseTown").length`) === 1);
      // drive to it: the car placed on E 8th St outside, then into the box
      await drive();
      await g(`ctx.parking.debug.toBox(ctx.parking.debug.CO.townCourseNow())`);
      await t.frames(4);
      t.check("the attendant stands by the box", await t.until(`__lulu3d.ctx.parking.debug.courses().some(c => c.town && c.attendant)`, "attendant", 8000));
      await t.shot("town-box");
      if (!await t.until(`__lulu3d.state === "parking" && ${S}.phase === "drive"`, "stop in the START box → level 1 in town", 20000)) return;
      t.check("level 1 starts IN TOWN (still in Midwood, her own car)", await g(`ctx.town.active && ctx.town.id === "midwood" && ctx.parking._debug.level === 1 && !!ctx.parking._debug.c.town`));
      t.check("…the level is set out on the lot (two parked cars round the bay)", await g(`ctx.parking._debug.L.parked.length >= 2`));
      await t.shot("town-level1");
      const c0 = await coins();
      await g(`ctx.parking.debug.autopark(true)`);
      const ok = await t.until(`${S}.level >= 2 || (${S}.phase === "result" && ${S}.stars > 0)`, "the autopilot parks level 1 on the town lot", 90000);
      await g(`ctx.parking.debug.autopark(false)`);
      t.check("level 1 parked on the town lot: stars + coins", ok && (await coins()) > c0, `${c0} → ${await coins()}`);
      t.check("…still in Midwood (the town didn't throw her out)", await g(`ctx.town.active && ctx.town.id === "midwood"`));
      // out onto E 8th St → the run ends
      await t.until(`${S}.phase === "box" || ${S}.phase === "drive" || ${S}.phase === "setup"`, "between levels", 30000);
      await g(`ctx.parking.debug.place(0, 24, 0)`);
      await t.until(`!__lulu3d.ctx.parking.active`, "driving out ends it", 10000);
      t.check("driving out onto E 8th St ends the run (plain driving, still in town)", !(await g(`ctx.parking.active`)) && await g(`ctx.state`) === "playing" && await g(`ctx.town.active`));
    });

    if (PARTS.includes("friends")) await step("friends", async () => {
      const FR = `ctx.parking.friends`;
      await drive();
      // a pretend friend on the town course, level 4, 9 stars, best 6
      const key = (await course()).key;
      await g(`${FR}.debug.fake({ uid: "f1", name: "Shira", pk: [${JSON.stringify(key)}, 4, 9, 2, 6, 1] })`);
      await t.frames(30);
      t.check("a friend's run on the course: her level's parked cars drawn on my screen", await g(`${FR}.debug.ghostCars()`) >= 2);
      await g(`ctx.parking.debug.toBox(ctx.parking.debug.CO.townCourseNow())`);
      await t.frames(40);
      t.check("…the START box waits for her turn (no run starts)", !(await g(`ctx.parking.active`)) && /turn/i.test(await t.L(`document.querySelector(".prompt") ? document.querySelector(".prompt").textContent : ""`)), await t.L(`document.querySelector(".prompt") ? document.querySelector(".prompt").textContent : ""`));
      t.check("…the group's best: Shira, level 6", /Shira/.test(await g(`${FR}.bestLine()`) || ""), await g(`${FR}.bestLine()`));
      await g(`${FR}.debug.fake(null)`);
      await t.frames(30);
      t.check("she's done: the ghost cars go", (await g(`${FR}.debug.ghostCars()`)) === 0);
      await g(`ctx.parking.debug.toBox(ctx.parking.debug.CO.townCourseNow())`);
      t.check("…and my turn starts", await t.until(`__lulu3d.state === "parking"`, "my turn", 20000));
      t.check("…mine is published (d.x.pk: the course, my level)", JSON.stringify(await g(`${FR}.mine()`)).includes(key));
      await g(`ctx.parking.debug.endRun("quit")`);
    });
    if (PARTS.includes("refael")) await step("refael", async () => {
      const R = `ctx.parking.refael`;
      await foot();
      await g(`(${R}.debug.reset(), true)`);
      const k = await g(`${R}.kerb()`);
      t.check("Uncle Refael's trade-in waits at his kerb (Midwood)", !!k, JSON.stringify(k));
      if (!k) return;
      await at(k.x + 3, k.z + 3); await t.frames(4);
      await t.until(`!!__lulu3d.${R}.car`, "the trade-in car (she walks up to his lot)", 8000);
      const car = await g(`${R}.car`);
      await g(`(ctx.seasons.debug.date("2026-11-21T12:00"), true)`); await t.frames(60);
      const shut = !(await g(`${R}.car`));
      await g(`(ctx.seasons.debug.date("2026-11-16T12:00"), true)`); await t.until(`!!__lulu3d.${R}.car`, "the trade-in is back on a weekday", 8000);
      t.check("…and on Shabbos there's none: his showroom is shut", shut);
      await at(car.x + 1.0, car.z + 1.0); await t.frames(4);
      t.check("…✋ PARK IT FOR UNCLE REFAEL", /UNCLE REFAEL/.test(await label() || ""), await label());
      t.check("she takes the keys", await g(`${R}.takeKeys()`));
      await t.until(`__lulu3d.state === "playing"`, "driving the trade-in", 8000);
      t.check("…driving his car (not wanted, no hotwire)", (await g(`ctx.state`)) === "playing" && !(await g(`ctx.law && ctx.law.wanted > 0`)));
      await t.frames(3);
      t.check("…one chip: to the municipal lot", await t.L(`[...document.querySelectorAll(".earn-chip")].some(e => /municipal lot/i.test(e.textContent))`));
      const bay = await g(`${R}.bay()`);
      t.check("…the VALET bay is on the municipal lot", !!bay, JSON.stringify(bay));
      const c0 = await coins();
      await g(`(ctx.car.place(${bay.x}, ${bay.z}, ${bay.h}), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.until(`!__lulu3d.${R}.job`, "parked in the bay", 8000);
      const got = (await coins()) - c0;
      t.check(`parked neatly in the bay: paid (+${got})`, got >= (await g(`${R}.debug.PAY[0]`)), `${c0} → ${await coins()}`);
      await t.until(`__lulu3d.state === "footRun"`, "back on foot", 8000);
      t.check("…back on her feet", (await g(`ctx.state`)) === "footRun");
      t.check(`…${await g(`${R}.debug.CAP`) - 1} left today`, (await g(`${R}.left()`)) === (await g(`${R}.debug.CAP`)) - 1);
      await g(`(${R}.debug.L().n = ${R}.debug.CAP, true)`);
      t.check("past the full-tip ones: no wall — trade-ins still come back, the tip a little smaller (ci/limits: 0.8)", (await g(`${R}.debug.mult()`)) === 0.8 && (await g(`${R}.left()`)) === 0);
    });

  },
};
