// 💼 CAREERS OUT IN THE WORLD, part 2 (ci/careers-world): THE TOWN KNOWS HER JOB + THE PEOPLE SHE WORKS WITH —
//   • holding a role, passers-by say so (react's street line, `when`: on a shift the work's lines, off it who she is now,
//     her rank's own line from Sergeant); no role → none of them; a street line is said by a passer-by (react's LOG)
//   • the precinct's Officer Knish does something BY THE HOUR (coffee + a mug in the morning, typing at the detectives'
//     desk, the WANTED board, talking to The Schmear, rounds by the door, asleep at night): at that spot, gesturing,
//     walking his beat; ✋ talks — a colleague's line with her rank when she's a cop
//   • the hospital's Nurse Faigy walks her rounds with a clipboard; ✋ her line
//   • none of it pays
// --shots: Knish's day (upright + sideways), Faigy's rounds.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,react,life";
module.exports = {
  name: "careersworld2",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, GR = `ctx.careers.debug.greet`, CO = `ctx.careers.debug.colleagues`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const enter = async (kind, id) => {
      await onFoot();
      await g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(kind)}); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.civic.enter(${JSON.stringify(kind)})`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, `inside the ${kind}`, 60000);
    };
    const leave = async () => {
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
      await g(`(window.__interiors.room.leave(), true)`);
      // (the precinct may play its comedic sneak-out on the way out: tap through it; a loaded machine is slow)
      for (let i = 0; i < 120 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    };
    const led0 = await g(`${D}.ledger().coins`);
    // (for a picture: Lulu a couple of metres from him, toward the middle of the room — the room's camera follows her)
    const nearHim = id => g(`(() => { const rt = window.__interiors.room, r = rt.byId[${JSON.stringify(id)}], o = r.p.obj.position, L = rt.lulu.obj.position; const dx = 0.6 - o.x, dz = 0.8 - o.z, m = Math.hypot(dx, dz) || 1; L.x = o.x + dx / m * 2.3; L.z = o.z + dz / m * 2.3; rt.lulu.obj.rotation.y = Math.atan2(o.x - L.x, o.z - L.z); return true; })()`);

    await step("the town knows her job", async () => {
      await onFoot();
      t.check("👋 no role: no job lines", (await g(`${GR}.greetNow().length`)) === 0);
      await g(`(() => { ${D}.hire("cop"); ${D}.S().roles.cop.rank = 3; return true; })()`);
      const off = await g(`${GR}.greetNow()`);
      t.check("👮 a cop off shift: the off-shift lines", off.includes("Evening, Officer Lulu.") && !off.includes("Go get 'em, Officer!"), JSON.stringify(off));
      t.check("👮 …and her rank's own line (Sergeant)", off.some(l => /Sergeant!/.test(l)));
      t.check("👮 …and they're in react's street lines", await g(`ctx.react.lines().some(l => l.line === "Evening, Officer Lulu.")`));
      await g(`(${D}.ledger().by = {}, ${D}.start("cop", 5), true)`);
      const on = await g(`${GR}.greetNow()`);
      t.check("👮 on a shift: the work's lines instead", on.includes("Go get 'em, Officer!") && !on.includes("Evening, Officer Lulu."), JSON.stringify(on));
      // a passer-by says one (react's street turn, brought forward)
      const n0 = await g(`ctx.react.debug.LOG.filter(e => e.ev === "line").length`);
      let said = false;
      for (let k = 0; k < 6 && !said; k++) {
        await g(`(() => { const K = ctx.react.debug.K; K.streetT = 1e6; K.wait = null; return true; })()`);
        await t.frames(80);
        said = await g(`ctx.react.debug.LOG.filter(e => e.ev === "line").length > ${n0}`);
      }
      const last = await g(`(ctx.react.debug.LOG.filter(e => e.ev === "line").pop() || {}).line || ""`);
      t.check("🗣️ a passer-by says a street line", said, last);
      await g(`(${D}.end("walked"), true)`);
    });

    await step("Officer Knish by the hour", async () => {
      await g(`(${CO}.CO.hour = 7, true)`);
      if (!await enter("precinct", "police")) return;
      await t.frames(30);
      const k = await g(`(() => { const rt = window.__interiors.room, r = rt.byId.knish; return r && { x: r.p.obj.position.x, z: r.p.obj.position.z, prop: ${CO}.CO.propKey, what: ${CO}.CO.cur && ${CO}.CO.cur.what }; })()`);
      t.check("👮 Officer Knish is in the precinct", !!k);
      if (!k) return;
      t.check("☕ 7 a.m.: coffee at the machine, mug in hand", k.what === "coffee" && k.prop === "mug" && Math.hypot(k.x + 1.15, k.z + 3.0) < 0.3, JSON.stringify(k));
      const a0 = await g(`${CO}.CO.stats.acts`);
      await t.frames(240);
      t.check("☕ …and he moves (gestures, not a post)", (await g(`${CO}.CO.stats.acts`)) > a0);
      await nearHim("knish"); await shots("knish-coffee");
      // ✋ the colleague's line, with her rank
      await g(`(() => { const rt = window.__interiors.room, h = rt.hots.find(x => x.id === "knish"); rt.use(h); return true; })()`);
      await t.frames(60);
      const txt = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
      t.check("💬 ✋ Knish: a colleague's line with her rank", /Morning, Sergeant/.test(txt), txt.slice(0, 200));
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(3); }
      for (const [h, what, name] of [[11, "desk", "knish-desk"], [16, "board", "knish-board"], [13, "cell", "knish-cell"], [23, "nap", "knish-nap"]]) {
        await g(`(${CO}.CO.hour = ${h}, true)`);
        await t.frames(20);
        const s = await g(`(() => { const r = window.__interiors.room.byId.knish; return { what: ${CO}.CO.cur.what, x: r.p.obj.position.x, z: r.p.obj.position.z, sit: !!r.pose.sit }; })()`);
        const sp = await g(`(() => { const c = ${CO}.CREW.police, s = c.spots[${CO}.CO.cur.at]; return s && { x: s.x, z: s.z }; })()`);
        t.check(`🕐 ${h}:00 → ${what}, at its spot`, s.what === what && sp && Math.hypot(s.x - sp.x, s.z - sp.z) < 0.3, JSON.stringify({ s, sp }));
        if (what === "desk" || what === "nap") t.check(`🪑 ${what}: he sits`, s.sit);
        await nearHim("knish"); await t.frames(40);
        await shots(name);
        // (the desks between the camera and her fade: their glowing monitors with them — one hung in the air on her back)
        if (name === "knish-cell") { const pod = await g(`(() => { const R = window.__interiors.room, by = n => { let m = null; R.root.parent.traverse(o => { if (o.name === n) m = o; }); return m; }, d = by("Dress_pod"), s = by("Dress_lit_Dress_pod"); return { desk: !!d && !!R.faded && R.faded.has(d), screen: !!s && R.faded.has(s) }; })()`);
          t.check("🖥️ the desk she stands behind fades, and its monitors go with it", pod.desk && pod.screen, JSON.stringify(pod)); }
      }
      await g(`(${CO}.CO.hour = 19, true)`);
      await t.frames(20);
      const p0 = await g(`(() => { const r = window.__interiors.room.byId.knish; return { x: r.p.obj.position.x, z: r.p.obj.position.z }; })()`);
      await t.frames(200);
      const p1 = await g(`(() => { const r = window.__interiors.room.byId.knish; return { x: r.p.obj.position.x, z: r.p.obj.position.z, what: ${CO}.CO.cur.what }; })()`);
      t.check("🚶 7 p.m.: rounds — he walks his beat", p1.what === "rounds" && Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.5, JSON.stringify({ p0, p1 }));
      await leave();
    });

    await step("Nurse Faigy", async () => {
      await g(`(${CO}.CO.hour = 8, true)`);
      if (!await enter("hospital", "hospital")) return;
      await t.frames(30);
      const f0 = await g(`(() => { const r = window.__interiors.room.byId.faigy; return r && { x: r.p.obj.position.x, z: r.p.obj.position.z }; })()`);
      t.check("🩺 Nurse Faigy is in the hospital", !!f0);
      if (!f0) return;
      await t.frames(200);
      const f1 = await g(`(() => { const r = window.__interiors.room.byId.faigy; return { x: r.p.obj.position.x, z: r.p.obj.position.z, prop: ${CO}.CO.propKey }; })()`);
      t.check("🩺 8 a.m.: rounds across the waiting room, a clipboard in hand", Math.hypot(f1.x - f0.x, f1.z - f0.z) > 0.5 && f1.prop === "clipboard", JSON.stringify({ f0, f1 }));
      await nearHim("faigy"); await shots("faigy-rounds");
      await g(`(() => { const rt = window.__interiors.room, h = rt.hots.find(x => x.id === "faigy"); rt.use(h); return true; })()`);
      await t.frames(60);
      const txt = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
      t.check("💬 ✋ Faigy: her line for the hour", /Rounds/.test(txt), txt.slice(0, 200));
      await leave();
    });
    t.check("💰 none of it paid (the career ledger is where it was)", (await g(`${D}.ledger().coins`)) === led0);
  },
};
