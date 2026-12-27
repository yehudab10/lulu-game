// 🤸 What the ROLL button is FOR (ci/roll — the owner: "make the roll button more useful… it doesn't really have any
// purpose"), played through the fake controller:
//   • 🏈 ROLL TACKLE: rolling into a pickpocket on the run tackles him (his coins come back), from out of grabbing reach
//   • 💦 a roll through a puddle is a big splash; a roll past pigeons sends them up (the world reads her speed)
//   • 🤫 in a stranger's house (sneak): □ = a quiet roll — the view cone doesn't catch her mid-roll, someone right beside
//     her still does, a cooldown stops spam, the keyboard's C rolls too, a 🤸 ROLL touch button only while sneaking
//   • 🙅‍♀️ a cop on her tail LUNGES when he's close (a tell: he plants his feet; the chase box says ROLL) — a roll inside
//     his lunge: he sprawls (stars), the chase goes on; a roll that was already running before his lunge doesn't count;
//     standing still she's still caught (the chase stays losable)

module.exports = {
  name: "roll",
  viewport: { width: 1280, height: 720 },
  query: `&enable=moves,foot,law,underworld,homes,town,interiors,life,atmos`,
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, M = `ctx.moves`, U = `ctx.underworld.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; for (const n of ["foot:dodge", "foot:lunge", "homes:roll", "law:arrest", "moves:move"]) m.on(n, e => __ev.push(n + ":" + JSON.stringify(e || {}).slice(0, 120))); })`);
    const evs = re => t.L(`window.__ev.filter(e => ${re}.test(e))`);
    const face = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(${x} - F.pos.x, ${z} - F.pos.z); return true; })()`);
    const footInfo = () => g(`${M}.debug.foot()`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${U}.UW.nextT = 1e9, true)`);
    t.check("the moves are on (the roll exists)", await g(`${M}.on === true && typeof ctx.foot.rollInto === "function"`));

    // ── 🏈 a roll into a pickpocket on the run tackles him ──
    await step("tackle", async () => {
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return;
      await g(`(ctx.foot.debug.F.t = 99, true)`);
      const w0 = await coins();
      await g(`ctx.underworld.spawn("pickpocket")`);
      if (!await t.until(`!!__lulu3d.ctx.underworld.debug.E && !!__lulu3d.ctx.underworld.debug.E.p`, "a pickpocket strolls up", 20000)) return;
      await g(`(() => { const E = ${U}.E, F = ctx.foot.pos; E.x = F.x + 0.6; E.z = F.z + 0.4; return true; })()`);
      if (!await t.until(`__lulu3d.ctx.underworld.debug.E && __lulu3d.ctx.underworld.debug.E.phase === "run"`, "the bump-and-lift", 10000)) return;
      const stolen = await g(`${U}.E.stolen`);
      // she's 2.3 m behind him (out of his ✋ grab-on-contact reach), he's tired (slower), facing him: □
      await g(`(() => { const E = ${U}.E, F = ctx.foot.debug.F; E.runT = 8; { const m = ctx.world.road.nearest(E.x, E.z, ctx.car.s, {}), far = ctx.world.road.point(m.s + E.dir * 14, m.d, {}); E.x = far.x; E.z = far.z; }          // (well past her own parked car: beside it the same button rightly vaults it)
        const n = ctx.world.road.nearest(E.x, E.z, ctx.car.s, {}); const p = ctx.world.road.point(n.s - E.dir * 2.3, n.d, {});
        F.pos.set(p.x, 0.05, p.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
      const d0 = await g(`(() => { const E = ${U}.E, F = ctx.foot.pos; return +Math.hypot(E.x - F.x, E.z - F.z).toFixed(2); })()`);
      await g(`(() => { const E = ${U}.E; const F = ctx.foot.debug.F; F.vel.set(0, 0, 0); const n = ctx.world.road.nearest(E.x, E.z, ctx.car.s, {}), q = ctx.world.road.point(n.s + E.dir * 1.2, n.d, {}); F.lulu.obj.rotation.y = Math.atan2(q.x - F.pos.x, q.z - F.pos.z); return true; })()`);
      await t.tap(2);
      t.check("□ behind a fleeing pickpocket → a roll", (await footInfo()).kind === "roll", JSON.stringify(await footInfo()));
      await t.frames(3);
      await t.shot("tackle-roll");
      await t.until(`!__lulu3d.ctx.underworld.debug.E || __lulu3d.ctx.underworld.debug.E.phase !== "run"`, "the roll reaches him", 3000);
      const E = await g(`${U}.E && { phase: ${U}.E.phase }`);
      const fi = await footInfo();
      t.check("🏈 ROLL TACKLE: rolled into him from out of reach → tackled", d0 > 1.5 && E && E.phase === "tackled" && fi.tackles === 1, JSON.stringify({ d0, E, fi }));
      await t.frames(4);
      await t.shot("tackle-down");
      const w2 = await coins();
      t.check("…his coins come back, as a ✋ TACKLE would (+ the usual 4)", w2 === w0 + 4, `${w0} → ${w2} (stolen ${stolen})`);
      t.check("…the style combo calls it", (await evs(/moves:move.*"tackle"/)).length === 1);
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on && __lulu3d.ctx.foot.phase === "walk"`, "the roll ends", 5000);
      // a roll with nobody there tackles nothing (and a roll near nobody at all is just a roll)
      await t.frames(30);
      await t.tap(2);
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on && __lulu3d.ctx.foot.phase === "walk"`, "another roll ends", 5000);
      t.check("…a roll with no crook near tackles nothing", (await footInfo()).tackles === 1);
    });

    // ── into Lakewood: a puddle, pigeons, a house ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), true)`);
    await t.frames(4);
    await g(`ctx.town.load("lakewood")`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000)) return;
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in town", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    const standAt = (x, z) => g(`(() => { if (window.__qa) window.__qa.cutF = ctx.frames + 4; const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.lulu.obj.position.copy(F.pos); F.vel.set(0, 0, 0); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);

    await step("puddle", async () => {
      await g(`(ctx.atmos.debug.weather("rain", 1, true), ctx.life.debug.rain(1), true)`);
      await t.frames(30);
      const pd = await g(`ctx.life.debug.puddle("walk") || ctx.life.debug.puddle("")`);
      if (!t.check("a puddle in the street after rain", !!pd, JSON.stringify(pd))) return;
      // 2 m short of it, facing it: roll through
      await standAt(pd.x - Math.sin(pd.h) * 2, pd.z - Math.cos(pd.h) * 2);
      await face(pd.x, pd.z);
      await t.frames(6);
      const s0 = await g(`ctx.life.info().splashes`);
      await t.tap(2);
      await t.frames(3);
      await t.shot("puddle-roll");
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on && __lulu3d.ctx.foot.phase === "walk"`, "the roll ends", 5000);
      const s1 = await g(`ctx.life.info().splashes`), fi = await footInfo();
      t.check("💦 a roll through a puddle: the big splash", s1 > s0 && fi.splashes >= 1, `${s0} → ${s1} ${JSON.stringify(fi)}`);
      await g(`(ctx.life.debug.rain(0), ctx.atmos.debug.weather("clear"), true)`);
    });

    await step("pigeons", async () => {
      const fl = await g(`ctx.life.debug.flock("ground")`);
      if (!fl) { t.check("(no ground flock near — skipped)", true); return; }
      const sc0 = await g(`ctx.life.debug.PG.scattered`);
      await standAt(fl.x - 3.2, fl.z);
      await face(fl.x, fl.z);
      await t.frames(4);
      await t.tap(2);
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on && __lulu3d.ctx.foot.phase === "walk"`, "the roll ends", 5000);
      await t.frames(4);
      t.check("🐦 a roll at the pigeons sends them up (she moves at the roll's speed)", (await g(`ctx.life.debug.PG.scattered`)) > sc0, `${sc0} → ${await g(`ctx.life.debug.PG.scattered`)}`);
    });

    // ── 🤫 a quiet roll in a stranger's house ──
    await step("house", async () => {
      const R = `ctx.homes.debug.room()`;
      const key = await g(`(ctx.homes.homes().find(h => h.status === null && h.cast.filter(k => ["bubbe", "dad", "mom", "boy", "girl"].includes(k)).length >= 1) || {}).key`);
      const K = JSON.stringify(key);
      const h = await g(`ctx.homes.household(${K})`);
      await standAt(h.ap.x, h.ap.z);
      await t.frames(4);
      // (an ordinary afternoon, and nobody turns her into a guest: on a Friday night the Shabbos table "sets a place for her"
      //  when she's seen — stage.js CATCH — and the rest of this step would be a guest visit with no sneaking to roll in)
      await g(`(ctx.homes.debug.scene("ordinary"), ctx.homes.debug.force.noCatch = true, ctx.homes.enter(${K}, "sneak", "door"))`);
      if (!await t.until(`__lulu3d.state === "interior" && ${R.replace("ctx", "__lulu3d.ctx")} && ${R.replace("ctx", "__lulu3d.ctx")}.res.length > 0`, "inside the house", 60000)) return;
      await t.frames(20);
      const vis = () => t.L(`(() => { const b = document.getElementById("tx_homesRoll"); return !!b && getComputedStyle(b).display !== "none"; })()`);
      // a phone, upright and sideways: the room's touch buttons (✋ · 🚪 · 🤫 · 🤸 …) all on screen, none on another, none on the stick
      const fit = () => t.L(`(() => { const W = innerWidth, H = innerHeight, bs = [...document.querySelectorAll("#touchExtra button, #stickBase")].filter(e => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 4).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, l: r.left, t: r.top, r: r.right, b: r.bottom }; });
        const off = bs.filter(a => a.l < -1 || a.t < -1 || a.r > W + 1 || a.b > H + 1).map(a => a.id), over = [];
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j]; if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2) over.push(a.id + "×" + b.id); }
        return { n: bs.length, ids: bs.map(a => a.id), off, over }; })()`);
      for (const [w, h, lbl] of [[390, 844, "upright"], [844, 390, "sideways"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
        await t.frames(6);
        const f = await fit();
        t.check(`phone ${lbl}: the 🤸 ROLL button shows while sneaking, every room button on screen, none overlapping`, (await vis()) && f.ids.includes("tx_homesRoll") && !f.off.length && !f.over.length, JSON.stringify(f));
        await t.shot(`house-phone-${lbl}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await t.L(`(() => { const e = new Event("gamepadconnected"); e.gamepad = window.__pad; window.dispatchEvent(e); return 0; })()`);
      await t.frames(4);
      const who = (await g(`${R}.res.find(r => ["bubbe", "dad", "mom", "boy", "girl"].includes(r.kind) && !r.sleep && !r.friendly)`)) || (await g(`${R}.res[0]`));
      const W = JSON.stringify(who.kind);
      // freeze him where he stands (no routine walking off mid-test)
      const pin = `(() => { const c = ctx.homes.debug.VISIT.cur, r = c.V.res.find(q => q.kind === ${W}); r.meter = 0; r.state = "routine"; r.cool = 99; r.sleep = false;
        // (a household that notices her can decide she is company — stage.js toGuest(): V.mode = "guest", and a guest cannot sneak-roll (house.js canRoll). The test's house is a listed one (forSale scene) and does exactly that while she stands in his look for 40 frames: back to a sneak visit before each step)
        if (c.V.mode === "guest") { c.V.mode = "sneak"; c.mode = "sneak"; c.V.converted = null; for (const q of c.V.res) q.friendly = false; } return true; })()`;
      await g(pin);
      // in his cone, 2.2 m in front, standing: the meter fills
      await g(`(ctx.homes.debug.near(${W}, 2.2), ctx.homes.debug.VISIT.cur.V.crouch = false, true)`);
      await t.frames(6);
      const stood = await g(`${R}.res.find(r => r.kind === ${W}).meter`);
      t.check(`standing in ${who.kind}'s look: the meter rises`, stood > 0, String(stood));
      // the same spot, rolling sideways across his look: nothing
      await g(pin);
      // (no stick: she rolls the way she faces — across his line of sight, not into him)
      // (a clear spot 2.2 m from him with a clear 2.5 m lane across his look; he turns to face her)
      const placed = await g(`(() => { const c = ctx.homes.debug.VISIT.cur, rt = c.rt, r = c.V.res.find(q => q.kind === ${W}), o = rt.lulu.obj, q = r.p.obj.position, B = rt.bounds;
        const free = (x, z) => x > B.x0 + 0.5 && x < B.x1 - 0.5 && z > B.z0 + 0.5 && z < B.z1 - 0.5 && !rt.cols.some(k => k.on && x > k.x0 - 0.45 && x < k.x1 + 0.45 && z > k.z0 - 0.45 && z < k.z1 + 0.45)
          && !c.V.res.some(k => k !== r && Math.hypot(k.p.obj.position.x - x, k.p.obj.position.z - z) < 2.6);
        for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = q.x + Math.sin(a) * 2.2, z = q.z + Math.cos(a) * 2.2;
          if (!free(x, z)) continue;
          for (const sd of [1, -1]) { const px = Math.cos(a) * sd, pz = -Math.sin(a) * sd; let ok = true;
            for (let k = 0.5; k <= 2.5 && ok; k += 0.5) ok = free(x + px * k, z + pz * k);
            if (!ok) continue;
            o.position.set(x, o.position.y, z); o.rotation.y = Math.atan2(px, pz); rt.vel.x = rt.vel.z = 0; r.p.obj.rotation.y = a; return { a: +a.toFixed(2), d: 2.2 }; } }
        return null; })()`);
      if (!t.check("(a clear spot in his look to roll across)", !!placed)) return;
      await t.tap(2);
      const r1 = await g(`${R}.roll`);
      t.check("□ while sneaking → a quiet roll", !!r1, JSON.stringify(r1));
      // every frame of the roll: his meter (he's looking right at where she is)
      let mid = 0, shot = false;
      for (let k = 0; k < 30 && await g(`!!${R}.roll`); k++) {
        mid = Math.max(mid, await g(`${R}.res.find(r => r.kind === ${W}).meter`));
        if (!shot && k === 2) { shot = true; await t.shot("house-roll"); }
        await t.frames(1);
      }
      t.check("…mid-roll his look doesn't catch her (the meter stays 0 the whole roll)", mid === 0, String(mid));
      const ev = await evs(/homes:roll/);
      t.check("…unseen", ev.length === 1 && /"seen":false/.test(ev[0]), ev.join(" | "));
      // straight away again: the cooldown
      await t.tap(2);
      t.check("…and not again straight away (a cooldown)", !(await g(`${R}.roll`)) && (await g(`${R}.rollCool`)) > 0, JSON.stringify(await g(`({ roll: ${R}.roll, cool: ${R}.rollCool })`)));
      await t.frames(40);
      // right beside him: he notices, roll or not
      await g(pin);
      await g(`ctx.homes.debug.near(${W}, 0.7)`);
      await t.key("c");                   // (the keyboard's C rolls in a house too)
      t.check("the keyboard's C rolls too", !!(await g(`${R}.roll`)));
      await t.frames(2);
      const close = await g(`${R}.res.find(r => r.kind === ${W}).meter`);
      await t.until(`!__lulu3d.ctx.homes.debug.room().roll`, "the second roll ends", 3000);
      t.check("…right beside him he notices anyway", close > 0 && (await evs(/homes:roll/)).some(e => /"seen":true/.test(e)), String(close));
      await g(`(() => { const c = ctx.homes.debug.VISIT.cur; c.V.exit = "door"; c.rt.leave(); return true; })()`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back outside", 30000);
      await g(`(ctx.homes.debug.scene(null), ctx.homes.debug.force.noCatch = false, true)`);
      await t.frames(6);
    });

    // ── 🙅‍♀️ the cop's lunge ──
    await step("lunge", async () => {
      const F = `ctx.foot.debug.F`;
      const chase = () => g(`${F} && ${F}.chase && { lg: ${F}.chase.lg || 0, dist: +(${F}.chase.dist || 0).toFixed(2), again: +(${F}.chase.again || 0).toFixed(2) }`);
      const LG = () => t.L(`import("./js/features/foot/lunge.js").then(m => Object.assign({}, m.LG))`);
      // (the pictures: the camera behind her, looking at him, a little from above)
      const look = () => g(`(() => { const F = ${F}; if (!F || !F.chase || !ctx.cam.free) return false; const o = F.chase.p.obj.position; ctx.cam.free.yaw = Math.atan2(o.x - F.pos.x, o.z - F.pos.z) + 0.5; ctx.cam.free.pitch = 0.35; return true; })()`);
      const wind0 = await t.L(`import("./js/features/foot/lunge.js").then(m => { const w = m.LUNGE.wind; m.LUNGE.wind = 3; return w; })`);   // (held for the picture)
      await g(`(ctx.foot.debug.F.chaseCool = 0, true)`);
      await g(`(() => { const p = ctx.foot.pos; return ctx.foot.startChase({ x: p.x + 5, z: p.z + 1 }); })()`);
      if (!await t.until(`!!__lulu3d.ctx.foot.debug.F.chase`, "a cop on her tail", 10000)) return;
      // she stands: he closes in and LUNGES — the tell
      if (!await t.until(`__lulu3d.ctx.foot.debug.F.chase && __lulu3d.ctx.foot.debug.F.chase.lg === 1`, "he winds up to grab", 8000)) return;
      await t.frames(8);
      const tell = await t.L(`(document.querySelector(".foot-chase") || {}).textContent || ""`);
      t.check("the tell: the chase box says ROLL while he winds up (+ he leans back)", /grabbing.*ROLL/i.test(tell) && (await g(`${F}.chase.p.obj.rotation.x`)) < -0.2, tell);
      await look(); await t.frames(2);
      await t.shot("lunge-tell");
      await t.L(`import("./js/features/foot/lunge.js").then(m => { m.LUNGE.wind = ${wind0}; })`);
      await face(...(await g(`(() => { const o = ${F}.chase.p.obj.position, p = ctx.foot.pos; return [p.x + (p.x - o.x), p.z + (p.z - o.z) + 3]; })()`)));
      await t.tap(2);
      if (!await t.until(`__lulu3d.ctx.foot.debug.F.chase && __lulu3d.ctx.foot.debug.F.chase.lg === 3`, "a roll in his lunge: he sprawls", 4000)) {
        t.check("…(where it went)", false, JSON.stringify({ ch: await chase(), lg: await LG(), st: await g(`L3.state`) }));
        return;
      }
      await t.frames(6);
      await look(); await t.frames(2);
      await t.shot("cop-sprawl");
      const s = await g(`({ st: L3.state, stars: !!${F}.chase.p.obj.getObjectByName("lungeStars"), x: +${F}.chase.p.obj.rotation.x.toFixed(2), q: ${M}.save.q.dodge || 0 })`);
      t.check("🙅‍♀️ DODGED: he's face-down with stars, she's still free", s.st === "footRun" && s.stars && s.x > 1 && s.q >= 1, JSON.stringify(s));
      t.check("…the style combo calls it", (await evs(/moves:move.*"dodge"/)).length >= 1);
      t.check("…and the chase box says he's down", /down/i.test(await t.L(`(document.querySelector(".foot-chase") || {}).textContent || ""`)));
      await t.frames(20);
      t.check("…still down a beat later (her gap)", (await chase()).lg === 3, JSON.stringify(await chase()));
      await t.until(`__lulu3d.ctx.foot.debug.F.chase && __lulu3d.ctx.foot.debug.F.chase.lg === 0`, "he gets up", 6000);
      const up = await chase();
      t.check("…up again, and he won't fall for it again for a while", up && up.again > 3 && !(await g(`!!${F}.chase.p.obj.getObjectByName("lungeStars")`)), JSON.stringify(up));

      // roll-spam: a roll that's already running when he winds up doesn't count
      await g(`(${F}.chase.again = 99, true)`);      // (held off until her roll is going)
      const lg0 = await LG();
      await face(...(await g(`(() => { const o = ${F}.chase.p.obj.position, p = ctx.foot.pos; return [p.x + (p.x - o.x), p.z + (p.z - o.z)]; })()`)));
      await t.tap(2);
      // (he's put right behind her mid-roll: he winds up while her roll is already going)
      await g(`(() => { const o = ${F}.chase.p.obj.position, p = ctx.foot.pos, h = ${F}.lulu.obj.rotation.y; o.x = p.x - Math.sin(h) * 1.8; o.z = p.z - Math.cos(h) * 1.8; ${F}.chase.again = 0; ${F}.chase.lgCool = 0; return true; })()`);
      await t.until(`__lulu3d.ctx.foot.debug.F.chase && __lulu3d.ctx.foot.debug.F.chase.lg >= 1`, "he lunges mid-roll", 3000);
      await t.until(`(() => { const F = __lulu3d.ctx.foot.debug.F; return !F || !F.chase || F.chase.lg >= 3 || __lulu3d.state !== "footRun"; })()`, "his lunge ends", 3000);
      const lg1 = await LG(), c1 = await chase();
      t.check("a roll that started BEFORE his lunge doesn't trip him", lg1.dodged === lg0.dodged, JSON.stringify({ lg0, lg1, c1 }));

      // standing still: caught (the chase stays losable)
      await g(`(() => { const F = ${F}; if (F && F.chase) { F.chase.again = 0; F.chase.lgCool = 0; } return true; })()`);
      await t.until(`(() => { const F = __lulu3d.ctx.foot.debug.F; return __lulu3d.state !== "footRun" || !F || !F.chase; })()`, "standing still, he catches her", 15000);
      const arrested = (await evs(/law:arrest/)).length > 0 || /arrest/i.test(await g(`L3.state`)), lg2 = await LG();
      t.check("…standing still she's caught all the same (by the lunge or the old touch)", arrested, JSON.stringify({ lg2, st: await g(`L3.state`) }));
    });
  },
};
