// 🌅 THE FIRST TEN MINUTES (ci/polish-connect part 6): what a brand-new player hears, where she is sent, and whether she can tell where
// that is. Upright, by thumb: a new save, ▶ PLAY, the first shift, the first drive, dinner. Every check here was red before its fix.
const DAY = ["lookout", "job", "go:lanes"];
module.exports = {
  name: "firstten", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,town,foot,homes,earn,talk,discover,market,coney,cinema,phone,day,react,connect,useit,pins,lanes,interiors,storefronts,openworld,unstuck,manhattan&firststart=1&randomCalls=0",
  save2d: null, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const seen = re => `[...document.querySelectorAll(".fbub")].some(e => { const r = e.getBoundingClientRect(); return ${re}.test(e.textContent) && !e.classList.contains("calm-off") && r.width > 20 && r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight; })`;
    await g(`(ctx.day.debug.DAY.day = -1, true)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos`, "on foot at home", 60000)) return;

    await step("first words", async () => {
      await t.frames(75);
      t.check("Ima's very first words are on the screen (her door is off its side, upright)", await t.L(seen("/car's all yours|QUIETLY/")), await t.L(`[...document.querySelectorAll(".fbub")].map(e => e.textContent.slice(0, 30) + " " + e.style.display).join(" / ")`));
    });

    // (a fixed list, whatever the date: a lake photo, a job, a new place)
    await g(`(() => { const D = ctx.day.debug.DAY; D.list = ${JSON.stringify(DAY)}; D.prog = {}; D.home = false; ctx.day.debug.S.active = true; return true; })()`);
    // (no goal line before Ima has read her list out: world/depart.js › firstStart, ci/polish-home)
    await t.until(`!(__lulu3d.ctx.firstStart && __lulu3d.ctx.firstStart("list"))`, "Ima has read out her list", 20000);
    const aim = () => t.L(`(() => { const e = document.querySelector("#objLine .obj-aim"); return e ? parseFloat(e.style.getPropertyValue("--aim")) : null; })()`);
    await step("which way", async () => {
      await t.frames(10);
      const a = await aim(), q = await g(`(() => { const T = ctx.day.debug.target(), m = ctx.foot.pos, e = ctx.camera.matrixWorld.elements; const s = Math.atan2(-e[8], -e[10]) - Math.atan2(T.x - m.x, T.z - m.z); return Math.atan2(Math.sin(s), Math.cos(s)) * 180 / Math.PI; })()`);
      t.check("the goal line has an arrow, and it points at the goal", a != null && Math.abs(((a - q + 540) % 360) - 180) < 12, `${a} vs ${q.toFixed(0)}`);
      await g(`(ctx.cam.free.recentre(ctx.cam.free.yaw != null ? ctx.cam.free.yaw + 1.6 : 1.6), true)`); await t.frames(45);
      const b = await aim();
      t.check("…and it turns with the picture", b != null && Math.abs(b - a) > 25, `${a} → ${b}`);
    });

    await step("her car first", async () => {
      await g(`(ctx.day.debug.DAY.prog = { job: 1, "go:lanes": 1 }, true)`); await t.frames(20);
      const tx = await t.L(`(document.querySelector(".day-chip") || {}).textContent || ""`), S = await g(`(() => { const c = ctx.foot.parkedCar, a = ctx.day.debug.S.at; return c && a ? Math.hypot(c.x - a.x, c.z - a.z) : 99; })()`);
      t.check("something out on the highway, she's on foot: her car first, not half a mile to the ramp", /your car/.test(tx) && S < 1, tx.slice(0, 90));
    });

    await step("get in", async () => {
      // beside the driver's door, turned to the car (a little toward the garage too)
      const l = await t.L(`import("./js/features/useit/places.js").then(async m => { const C = __lulu3d.ctx, F = C.foot.debug.F, c = C.foot.parkedCar, h = m.placesDebug.STAND.clone(); (await import("./js/features/world/home.js")).home.house.localToWorld(h); F.pos.set(h.x, 0.05, h.z); F.lulu.obj.position.copy(F.pos); const a = Math.atan2(c.x - h.x, c.z - h.z); window.__face = a; F.lulu.obj.rotation.y = a - 0.42; return true; })`);
      const lab = await g(`(() => { const F = ctx.foot.debug.F, out = []; for (const d of [0.42, 0.3, 0, -0.3]) { F.lulu.obj.rotation.y = window.__face - d; const o = ctx.foot.debug.interactables(); out.push(o && o.label); } return out; })()`);
      t.check("at her own car's door the ✋ says GET IN, not SHOOT A HOOP", l && lab.every(x => /GET IN/.test(x || "")), lab.join(" · "));
    });

    await step("the round", async () => {
      const r = await t.L(`import("./js/features/earn/shifts.js").then(m => { const C = __lulu3d.ctx, at = C.earnShifts.debug.signAt("bakery"); if (!m.goodRound) return { no: 1 };
        const all = C.homes.doors().filter(d => { const q = Math.hypot(d.ap.x - at.x, d.ap.z - at.z); return q >= 30 && q <= 220; }), max = m.ROUND.share * 190 * m.ROUND.pace / m.ROUND.detour; let worst = 0, same = 0;
        for (let i = 0; i < 300; i++) { const c = all.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), R = m.goodRound(c, 3, 190, at); worst = Math.max(worst, m.roundM(R, at)); if (new Set(R).size < 3) same++; }
        return { n: all.length, worst, max, same }; })`);
      t.check("three challahs: every round can be done on foot in the time (it could be 1,000 m of zigzag in 190 s)", !r.no && r.n > 10 && r.worst <= r.max * 1.05 && r.same === 0, JSON.stringify(r));
    });

    await step("a passer-by", async () => {
      const r = await t.L(`import("./js/features/homes/crowd.js").then(m => { const C = __lulu3d.ctx, X = m.C, was = X.peds, on = X.on, t0 = C.time, p = { out: true, kind: "walk", look: "woman", x: 0, z: 1.5, y: 0 }, T = { x: 0, y: 1.2, z: 0 }, ask = () => m.crowdCamBlock(T, 0, 0.1, 0.995, 8); const out = {};
        try { X.on = true; X.peds = [p]; const go = []; for (let i = 0; i < 12; i++) { C.time = t0 + i * 0.05; p.x = -0.4 + i * 0.07; go.push(ask()); } out.walk = go.filter(v => v != null).length; p.x = 0; ask(); C.time = t0 + 3; out.stay = ask(); } finally { X.peds = was; X.on = on; C.time = t0; } return out; })`);
      t.check("somebody walking past never pulls the lens in; somebody who stops in front of her does", r.walk === 0 && r.stay > 0 && r.stay < 1.6, JSON.stringify(r));
    });

    await step("no borrowing", async () => {
      await g(`(ctx.foot.debug.F.goal = "Find a car to “borrow”", true)`); await t.frames(4);
      const a = await t.L(`!!document.querySelector(".foot-goal")`); await g(`(ctx.foot.debug.F.goal = "", true)`); await t.frames(3);
      t.check("nobody tells her to borrow a car beside her own", !a);
    });

    await step("a neighbor's text", async () => {
      const w = await t.L(`import("./js/features/react/index.js").then(m => { const C = __lulu3d.ctx, P = C.react.person("feldman"), S = C.react.debug.S; m.learn("roses"); S.wait = { id: "secretAsk", ch: "text", at: Date.now(), who: "feldman", line: "Psst. Got a minute?" }; C.phone.text({ from: P.icon + " " + P.name, emoji: P.icon, color: P.color, msg: "Psst. Got a minute?", thread: "react:feldman", need: true, dur: 1 }); return P.name; })`);
      await g(`(ctx.phone.openPhone("messages"), true)`); await t.frames(20);
      const rows = await t.L(`[...document.querySelectorAll(".lp-thr")].map(e => e.textContent.replace(/\\s+/g, " ")).filter(s => /Got a minute/.test(s)).length`);
      await t.L(`(document.querySelector('.lp-thr[data-k="react:feldman"]') || { click() {} }).click()`); await t.frames(12);
      t.check(`${w}'s text is one row, and her answer is right under it`, rows === 1 && await t.L(`!!document.getElementById("rxAnswer") && !!document.querySelector(".lp-bub")`), `${rows} rows`);
      const lab = await t.L(`import("./js/features/react/situations/social.js").then(m => { const r = m.ROWS.find(x => x.id === "secretAsk"), F = { secret: () => ({ about: "grossman", short: "his prize roses are plastic" }) }; return r.choices.map(c => typeof c.label === "function" ? c.label(F) : c.label).join(" | "); })`);
      t.check("…and the answers say WHAT she knows and about whom", /roses are plastic/.test(lab) && /Go warn Mr\. Grossman/.test(lab), lab);
      await g(`(ctx.react.debug.S.wait = null, ctx.phone.closePhone(), true)`); await t.frames(20);
    });

    await step("pause and skip", async () => {
      const r = await t.L(`(() => { const a = document.getElementById("skipBtn"), b = document.getElementById("unstuckPause"); if (!a || !b) return null; const ca = a.className, cb = b.className; a.className = "show"; b.className = "round-btn on"; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); const hit = x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top; a.className = ca; b.className = cb; return { hit, w: x.width, h: y.height }; })()`);
      t.check("in a long scene ❚❚ stands under SKIP, not on it", !!r && r.w > 20 && r.h > 20 && !r.hit, JSON.stringify(r));
    });

    await step("dinner", async () => {
      await g(`(ctx.day.debug.DAY.prog = Object.fromEntries(${JSON.stringify(DAY)}.map(k => [k, 1])), ctx.day.debug.DAY.paid = [], true)`);
      const P = await g(`ctx.places.home.park`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${P.x} + 2.2, 0.05, ${P.z} + 2.2); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.day.debug.DAY.home`, "home for dinner", 20000)) return;
      const h = await t.L("new Date().getHours()"), late = h >= 21 || h < 6;
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos`, "up from the table", 20000); await t.frames(50);
      if (late) return t.check("(it is night here: she is let off)", !(await g(`ctx.pins.target()`)));
      t.check("up from dinner Ima sends her somewhere she's never been…", await t.L(seen("/You ate\\? Good/")), await t.L(`[...document.querySelectorAll(".fbub")].map(e => e.className + e.textContent).join(" / ")`));
      t.check("…and the way there is on the screen", !!(await g(`ctx.pins.target()`)));
    });

    await step("the lookout", async () => {
      await g(`(L3.setState("title"), true)`); await t.frames(10);
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000);
      await g(`(() => { const s = ctx.places.at("lookout").filter(x => x > ctx.car.s + 500)[0] - 200, p = ctx.world.road.point(s, 1.75, {}); ctx.G.invT = 999; ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.world.prebuild(s); ctx.cam.snap(); const D = ctx.day.debug; D.DAY.list = ["lookout"]; D.DAY.prog = {}; D.DAY.home = false; D.S.active = true; return true; })()`);
      t.check("the lake photo: the light stands over the lookout itself", await t.until(`(() => { const T = __lulu3d.ctx.day.debug.target(); return T && T.x != null && T.z != null && __lulu3d.ctx.day.debug.beacon(); })()`, "a light over it", 15000), JSON.stringify(await g(`ctx.day.debug.target()`)).slice(0, 160));
      await t.frames(10);
      t.check("…and the line's arrow follows the road there", Math.abs((await aim()) ?? 999) < 60, String(await aim()));
    });
  },
};
