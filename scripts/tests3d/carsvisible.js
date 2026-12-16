// 🚗 MOVING CARS NEAR THE CAMERA ARE DRAWN (ci/fixes6 — the owner, 2026-12-06: "Some driving npc cars can be invisible for
// some reason. I notice this mainly in the city."). scripts/lib/carsprobe.js watches what the renderer really draws; over
// game time in Midwood and in Lakewood, at each graphics level (LOW / MEDIUM / HIGH), driving at noon and on foot at night,
// on a phone-sized page: zero moving cars within 80 m, in view and not behind a house, that aren't drawn.
const P = require("../lib/carsprobe.js");
const SECS = +(process.env.CARSVISIBLE_SECS || 30);
const PHASE = process.env.CARSVISIBLE_PHASE || "";            // (driving | foot — a quick repro of one half)
module.exports = {
  name: "carsvisible",
  viewport: { width: 844, height: 390 },          // (a phone held sideways)
  query: "&enable=world,foot,town,homes,atmos,openworld,streets",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const ONLY = (process.env.CARSVISIBLE_ONLY || "").split(",").filter(Boolean);       // (e.g. midwood,low — a quick repro)
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 99999, ctx.town.load("lakewood"), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood") && __lulu3d.ctx.town.loaded("midwood")`, "both towns' models", 180000);
    await P.install(t);
    const setTier = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "${q}"; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    // (every few seconds she's put at a kerb 15–45 m from a moving town car — the probe gets many cars to look at, from
    //  many angles; the cars themselves are never touched)
    const hop = () => g(`(() => { const T = ctx.town, cs = ctx.traffic.cars.filter(c => c.data && (c.data.town || c.data.owTown) && Math.abs(c.speed || 0) > 1); if (!cs.length) return 0;
      const c = cs[Math.floor(Math.random() * cs.length)], k = T.curbSpot({ near: { x: c.x, z: c.z }, minD: 15, maxD: 45, len: 6 }); if (!k) return 0;
      if (ctx.foot.active && ctx.foot.debug.F) { ctx.foot.debug.F.pos.set(k.x, 0.05, k.z); ctx.foot.debug.F.vel.set(0, 0, 0); }
      else { ctx.car.place(k.x, k.z, k.h); ctx.car.s = k.s; ctx.car.d = k.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; }
      ctx.cam.snap && ctx.cam.snap(); return cs.length; })()`);
    const runFor = async secs => { const t0 = await g(`ctx.time`); for (let s = 0; s < secs; s += 4) { await hop(); await t.until(`__lulu3d.ctx.time > ${t0 + Math.min(secs, s + 4)}`, `game time`, 600000); } };
    const into = async town => {
      await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); L3.setState("playing"); ctx.town.enter({ town: "${town}", exitS: ctx.town.exitOf("${town}", 0), speed: 0 }); return true; })()`);
      await t.until(`__lulu3d.ctx.town.id === "${town}" && __lulu3d.ctx.town.active`, `in ${town}`, 30000);
      // a street in the middle of town, the car still
      await g(`(() => { const T = ctx.town, fr = T.fronts || [], f = fr[Math.floor(fr.length / 2)]; const k = f && T.curbSpot({ near: { x: f.x, z: f.z }, minD: 0, maxD: 60, len: 6 }); if (k) { ctx.car.place(k.x, k.z, k.h); ctx.car.s = k.s; ctx.car.d = k.d; } ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap && ctx.cam.snap(); return !!k; })()`);
      await t.frames(30);
    };
    // the probe itself catches a car that isn't drawn: every town car's meshes moved to a layer the camera doesn't see
    // (nothing in the game touches layers) for a few seconds → it must report them; then back
    {
      await into(ONLY.find(x => /wood$/.test(x)) || "midwood");
      await g(`(window.__cvBlind = [], true)`);
      await P.reset(t);
      // (12 s of looks, up to 3 times — a sparse moment gave it 3 looks and nothing to catch (ci/redsweep8); the town cars
      //  that turned up since are hidden too each round. It still has to catch a hidden car to pass.)
      const caught = r => r && r.nBad > 0 && r.bad.some(b => b.why.some(w => /layer/.test(w)));
      let r = null;
      for (let round = 0; round < 3 && !caught(r); round++) {
        await g(`(ctx.traffic.cars.filter(c => c.data && c.data.town).forEach(c => c.obj.traverse(o => { if (o.isMesh && o.layers.mask !== (1 << 30)) { o.layers.set(30); window.__cvBlind.push(o); } })), true)`);
        await runFor(12);
        r = await P.report(t);
      }
      await g(`((window.__cvBlind || []).forEach(o => o.layers.set(0)), window.__cvBlind = null, true)`);
      t.check(`the probe catches moving cars that aren't drawn (a control: every town car hidden — ${r && r.nBad} caught in ${r && r.checks} looks)`, caught(r), JSON.stringify(r && { n: r.nBad, why: r.byWhy }).slice(0, 400));
    }
    // 🎯 THE BUG (LOW): a town minivan driving through the line between the camera and her. LOW draws its moving minivans
    // in the kerb cars' code-built build (town/cars.js › townLowCars), and that build's material was the kerb cars'
    // SEE-THROUGH one (core/seethrough.js: a parked car between the lens and her thins out) — so the van was cut away:
    // invisible. One van is held still in its lane, the lens put on one side of it looking at a point on the other,
    // the tube along that line, and two pictures compared at the van's spot: with the van and without it. With the
    // see-through material (the old build: a control) the two are the same; with the moving cars' material they differ.
    const fs = require("fs"), path = require("path");
    const crossing = async town => {
      const ok = await g(`(() => { const F = ctx.foot.debug.F, vs = ctx.traffic.cars.filter(c => c.kind === "town_van" && c.data && c.data.town && !c.data.town.hazard && !c.hit && Math.abs(c.speed || 0) > 1);
        if (!vs.length || !F) return false;
        const c = vs[0]; c.__ai = c.ai; c.ai = (dt, car) => { car.speed = 0; car.want = 0; }; window.__cvVan = c;
        F.pos.set(c.x + 6 * Math.cos(c.h), 0.05, c.z - 6 * Math.sin(c.h)); F.vel.set(0, 0, 0); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      if (!ok) { t.check(`${town} · low: a moving minivan to hold still for the crossing picture`, false); return; }
      await t.frames(18);
      const r = await t.L(`(async () => {
        const S = await import("./js/core/seethrough.js"), CS = await import("./js/features/town/carshape.js"), THREE = await import("three");
        const ctx = __lulu3d.ctx, c = window.__cvVan, cam = ctx.camera, R = ctx.renderer, im = ctx.scene.getObjectByName("townLowCars");
        if (!im || !(c.data.town && c.data.town.low)) return { err: "the van isn't drawn in LOW's build", low: !!(c.data.town && c.data.town.low), im: !!im };
        const u = new THREE.Vector3(Math.cos(c.h), 0, -Math.sin(c.h)), V = new THREE.Vector3(c.x, 0.9, c.z);
        const A = V.clone().addScaledVector(u, -3.4).setY(1.7), B = V.clone().addScaledVector(u, 3.4).setY(1.0);
        const pic = () => { cam.position.copy(A); cam.lookAt(B); cam.updateMatrixWorld(); S.SEE.set(A, B); __lulu3d.drawNow();
          const cv = R.domElement, w = cv.width, h = cv.height, c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const x2 = c2.getContext("2d"); x2.drawImage(cv, 0, 0); return { c2, x2, w, h }; };
        const box = p => { const s = V.clone().project(cam), r = Math.max(4, Math.round(p.h * 0.08)); return p.x2.getImageData(Math.round((s.x + 1) / 2 * p.w) - r, Math.round((1 - s.y) / 2 * p.h) - r, 2 * r, 2 * r).data; };
        const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 3; };
        const m0 = im.material, n0 = im.count;
        const run = mat => { im.material = mat; const p1 = pic(), a = box(p1), url = p1.c2.toDataURL("image/png"); im.count = 0; const b = box(pic()); im.count = n0; return { d: +diff(a, b).toFixed(1), url }; };
        try { const cut = run(CS.nearMaterial(false, false)), solid = run(CS.nearMaterial(false, true)); return { cut: cut.d, solid: solid.d, now: m0 === CS.nearMaterial(false, true) ? "solid" : "see-through", urls: [cut.url, solid.url] }; }
        finally { im.material = m0; im.count = n0; }
      })()`);
      await g(`(window.__cvVan && (window.__cvVan.ai = window.__cvVan.__ai), window.__cvVan = null, true)`);
      if (r && r.urls && process.argv.includes("--shots")) {
        const dir = path.join(__dirname, "..", "..", "smoke-shots"); fs.mkdirSync(dir, { recursive: true });
        r.urls.forEach((u, i) => fs.writeFileSync(path.join(dir, `3d-carsvisible-${town}-low-crossing-${i ? "fixed" : "old-seethrough"}.png`), Buffer.from(u.split(",")[1], "base64")));
      }
      const info = r ? JSON.stringify({ cut: r.cut, solid: r.solid, now: r.now, err: r.err, low: r.low, im: r.im }) : "no result";
      t.check(`${town} · low: a minivan driving between the lens and her is DRAWN (the picture changes ${r && r.solid} with it there; ${r && r.cut} with the old see-through build)`, r && !r.err && r.now === "solid" && r.solid > 12 && r.solid > 3 * r.cut, info);
    };
    let total = 0, checks = 0;
    for (const town of ["midwood", "lakewood"]) {
      if (ONLY.length && !ONLY.some(x => x === town) && ONLY.some(x => /wood$/.test(x))) continue;
      await into(town);
      for (const tier of ["low", "medium", "high"]) {
        if (ONLY.length && !ONLY.includes(tier) && ONLY.some(x => /^(low|medium|high)$/.test(x))) continue;
        t.check(`${town} · ${tier}: the graphics level`, (await setTier(tier)) === tier);
        // a MOVING car is never drawn with the see-through cut (core/seethrough.js thins a kerb car between the lens and
        // her; LOW's moving minivans + highway fleet are drawn in the kerb cars' build — they used its cut material, and
        // a van driving through that line vanished)
        await t.frames(12);
        const cut = await g(`(() => { const out = [], has = []; const see = o => [].concat(o.material).some(m => m && m.userData && m.userData.seeThrough);
          ctx.scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && /^(townLowCars|lowFleet)$/.test(o.name)) { has.push(o.name); if (see(o)) out.push(o.name); } });
          for (const c of ctx.traffic.cars) if (c.obj && !(c.data && c.data.footStub)) c.obj.traverse(o => { if (o.isMesh && see(o)) out.push(c.kind + ":" + o.name); });
          return { out: out.slice(0, 6), has: [...new Set(has)] }; })()`);
        t.check(`${town} · ${tier}: no moving car is drawn with the see-through cut${tier === "low" ? " (LOW's " + cut.has.join(" + ") + ")" : ""}`, cut.out.length === 0 && (tier !== "low" || cut.has.includes("townLowCars")), JSON.stringify(cut));
        // driving, at noon
        await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear")), ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`);
        let r;
        if (PHASE !== "foot") {
          await P.reset(t);
          await runFor(SECS);
          r = await P.report(t);
          if (tier === "low" && town === "midwood") await t.shot(`${town}-${tier}-driving`);
          t.check(`${town} · ${tier} · driving, noon: every moving car near the camera is drawn (${r.checks} looks)`, r && r.nBad === 0 && !r.err, JSON.stringify({ byWhy: r && r.byWhy, bad: r && r.bad.slice(0, 4), err: r && r.err }));
          total += r ? r.nBad : 0; checks += r ? r.checks : 0;
        }
        if (PHASE === "driving") continue;
        // on foot, at night
        await g(`(ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time("night"), ctx.foot.start("droveOff", { noIntro: true }), true)`);
        await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 8000);
        if (tier === "low") await crossing(town);
        await P.reset(t);
        await runFor(SECS);
        r = await P.report(t);
        if (tier === "low") await t.shot(`${town}-${tier}-foot-night`);
        t.check(`${town} · ${tier} · on foot, night: every moving car near the camera is drawn (${r.checks} looks)`, r && r.nBad === 0 && !r.err, JSON.stringify({ byWhy: r && r.byWhy, bad: r && r.bad.slice(0, 4), err: r && r.err }));
        total += r ? r.nBad : 0; checks += r ? r.checks : 0;
      }
    }
    t.check(`the probe really looked at moving cars (${checks} looks)`, checks > 50, String(checks));
  },
};
