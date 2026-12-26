// 🌍 World: the title is Lulu's live street (house, parked pink car, Dina on the porch,
// the sky on the device's clock), Cruise starts on foot at home → hop in → the street
// (scripts/tests3d/home.js has the details), quick starts stay instant, back to the title brings her
// home (she parks), pull-in places (Gas 'n' Go, the Lookout) work, holiday dressing
// on the house (mocked dates), the party turns it off, and performance numbers.
const VIEWS = [["desktop", 1280, 720], ["tv", 1920, 1080], ["phone-portrait", 390, 844], ["phone-landscape", 844, 390]];

async function perf(t, frames = 30) {
  return t.L(`new Promise(res => {
    const L3 = window.__lulu3d, r = L3.renderer, f0 = L3.frames, t0 = performance.now();
    let calls = 0, tris = 0, n = 0;
    const tick = () => {
      if (L3.frames > f0 + n) { n++; calls += r.info.render.calls; tris += r.info.render.triangles; }
      if (n >= ${frames}) return res({ ms: +((performance.now() - t0) / n).toFixed(1), calls: Math.round(calls / n), tris: Math.round(tris / n) });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })`);
}

module.exports = {
  name: "world",
  query: "&enable=world,atmos",
  viewport: { width: 1280, height: 720 },
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const state = () => g(`ctx.state`);
    await t.frames(10);

    // ── the title is the live home street ──
    const H0 = await g(`({ ready: ctx.places.home.ready, parked: ctx.places.home.parked(), phase: ctx.places.home.phase,
      cam: Math.hypot(ctx.camera.position.x - ctx.places.home.park.x, ctx.camera.position.z - ctx.places.home.park.z),
      driver: ctx.car.driver ? ctx.car.driver.visible : null, s: ctx.car.s })`);
    t.check("the home street is built", H0.ready);
    t.check("the pink car is parked in the driveway", H0.parked && H0.phase === "parked", JSON.stringify(H0));
    t.check("Lulu is out of the car on the title", H0.driver === false);
    t.check("the title camera is on the house", H0.cam < 40, `${H0.cam.toFixed(1)} m`);
    t.check("the title menu floats over it", await t.L(`!!document.querySelector("#screenCard .home")`));
    const A0 = await g(`ctx.atmos.info()`);
    t.check("the sky runs on the title (atmos: device clock)", A0.mode === "cruise" && A0.active, `${A0.mode} active=${A0.active}`);
    const lc = await g(`ctx.places.debug.localClock(new Date(2026, 10, 16, 22, 0))`);
    t.check("10 pm local maps to night", lc > 0.6 && lc < 0.83, lc.toFixed(3));
    for (const [name, w, h] of VIEWS) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(20);
      await t.shot("title-" + name);
    }
    await t.page.setViewportSize({ width: 1280, height: 720 });
    await g(`ctx.places.debug.clock(0.7)`);
    await t.frames(25);
    // (the drawn sky EASES to a newly pinned hour — a couple of seconds since the title's look follows the real hour — so wait for it)
    await t.until(`__lulu3d.ctx.atmos.info().night > 0.8 && __lulu3d.ctx.atmos.info().lights.windowGlow > 0.4`, "the title's night settles", 20000);
    const An = await g(`ctx.atmos.info()`);
    t.check("night on the title: windows glow", An.night > 0.8 && An.lights.windowGlow > 0.4, `night ${An.night.toFixed(2)} glow ${An.lights.windowGlow}`);
    await t.shot("title-night");
    await g(`ctx.places.debug.clock(0.18)`);
    await t.frames(20);
    const pTitle = await perf(t);
    t.check("title perf measured", pTitle.calls > 0, JSON.stringify(pTitle));
    await g(`(ctx.places.home && (window.__hg = [...ctx.scene.children].find(o => o.name === "WorldHome")), window.__hg.visible = false, true)`);
    await t.frames(4);
    const pBare = await perf(t, 15);
    await g(`(window.__hg.visible = true, true)`);
    console.log(`  PERF title (home street): ${JSON.stringify(pTitle)} · without the street: ${JSON.stringify(pBare)}`);

    const viaPhone = await g(`!!(ctx.phone && ctx.phone.addApp)`);
    if (!viaPhone) {
      t.check("family card opens from the 📒 drawer (no phone)", await t.click(/Family & places/));
      await t.frames(4);
      t.check("it lists the family", await t.L(`!!document.querySelector(".wmap") && /Bubbe/.test(document.querySelector(".wmap").textContent)`));
      await t.tap(1);
      await t.until(`__lulu3d.state === "title" && !document.querySelector(".wmap")`, "the card closes back to the title", 3000);
      await g(`__lulu3d.openView("home")`);
      await t.frames(3);
    } else t.check("no extra title row when the phone has the app", !(await t.titleItems()).some(s => /Family & places/.test(s)));

    // ── Cruise from the title: on foot at home (the 🏠 home test covers the walk in detail) → hop in → the street ──
    await g(`ctx.places.debug.clock(0.41)`);
    await t.frames(3);
    await t.click(/PLAY/);
    t.check("Cruise starts on foot at home", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.places.home.depart().live`, "home start", 4000));
    await t.frames(20);
    await t.shot("home-start");
    const hl = await t.L(`import("./js/input.js").then(m => { const c = __lulu3d.ctx, dev = d => { m.input.device = d; m.input.onDeviceChange(d); return String(c.G.hint || ""); }, was = m.input.device, r = [String(c.G.hint || ""), dev("touch"), dev(was)]; return r; })`);
    t.check("a finger instead of the controller: the help line about the stick and the button goes, and comes back with the controller", /hop in/.test(hl[0]) && !hl[1] && hl[2] === hl[0], JSON.stringify(hl));
    t.check("✋ GET IN → her car", await g(`ctx.foot.debug.getIn()`));
    if (!await t.until(`__lulu3d.state === "worldPullOut"`, "the driveway pull-out", 4000)) return;
    await t.hold(7, 1);
    for (let i = 0; i < 160 && (await state()) !== "playing"; i++) {
      const p = await g(`(() => { const rh = ctx.world.road.at(ctx.car.s).h; return { d: ctx.car.d, dh: Math.atan2(Math.sin(ctx.car.h - rh), Math.cos(ctx.car.h - rh)) }; })()`);
      await t.stick(p.d < 9.5 ? Math.max(-1, Math.min(1, p.dh * 2.5 - (p.d - 1.75) * 0.08)) : 0.9, 0);
      await t.frames(1);
    }
    await t.stick(0, 0);
    if (!await t.until(`__lulu3d.state === "playing"`, "out on the street → playing", 3000)) return;
    const R = await g(`({ d: ctx.car.d, v: ctx.car.speed, drv: ctx.car.driver.visible, mode: ctx.G.mode, clock: ctx.atmos.clock })`);
    t.check("she's on the road, rolling", Math.abs(R.d) < 9.5 && R.v > 3, JSON.stringify(R));
    t.check("Lulu is at the wheel", R.drv === true);
    t.check("the time of day carries into the drive", Math.abs(R.clock - 0.41) < 0.02, R.clock.toFixed(3));
    await t.hold(7, 0);
    await t.frames(6);
    await t.shot("depart-handoff");
    if (viaPhone) {
      // (🏡 Family & places — who lives where along the Story Trip + who she's visited — is a contact in 📞 Contacts while
      //  the Story Trip is on; with it hidden (onegame/switches.js) the contact is too: it's look-only, the trip's places
      //  aren't in the world, and the 🗺️ Map lists every real place. QA 2026-11-27, roadmap 39.)
      const story = await t.L(`import("./js/features/onegame/switches.js").then(m => !!m.ONEGAME.story)`);
      t.check("📱 the 📞 Contacts app is on the phone, no 🏡 Family app of its own", (await g(`ctx.phone.apps()`)).includes("community") && !(await g(`ctx.phone.apps()`)).includes("family"));
      await g(`ctx.phone.openPhone("community")`);
      await t.frames(4);
      const fam = await t.L(`!!document.querySelector('#lpApp [data-ct="family"]')`);
      if (story) {
        await t.click(/Family & places/);
        await t.frames(6);
        t.check("the family app lists who lives where", await t.L(`!!document.querySelector("#screenCard .wmap") && /Bubbe/.test(document.querySelector("#screenCard .wmap").textContent)`));
        await t.shot("family-app");
      } else t.check("the Story Trip is hidden → so is 🏡 Family & places (no contact)", !fam);
      await g(`ctx.phone.closePhone()`);
      await t.frames(4);
    }
    // busy Cruise perf (a stretch with traffic)
    await t.hold(7, 1);
    await t.frames(90);
    await t.hold(7, 0);
    const pCruise = await perf(t);
    console.log(`  PERF busy cruise: ${JSON.stringify(pCruise)}`);
    t.check("cruise perf measured", pCruise.calls > 0, JSON.stringify(pCruise));

    // ── back to the title: she drives home and backs into the driveway ──
    await g(`L3.setState("title")`);
    await t.frames(4);
    t.check("back on the title she drives home", (await g(`ctx.places.home.phase`)) === "arriving");
    await t.frames(40);
    await t.shot("homecoming");
    t.check("…and parks in the driveway", await t.until(`__lulu3d.ctx.places.home.phase === "parked" && __lulu3d.ctx.places.home.parked()`, "parked again", 15000));

    // ── quick starts stay instant ──
    await g(`L3.setState("title")`);
    await t.frames(3);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    t.check("opts.quick → the instant countdown", (await state()) === "intro");
    await t.until(`__lulu3d.state === "playing"`, "countdown → playing");
    await g(`L3.startRun({ mode: "cruise" })`);
    t.check("restart mid-run → the instant countdown", (await state()) === "intro");
    await t.until(`__lulu3d.state === "playing"`, "countdown → playing");

    // ── pull in: Gas 'n' Go ──
    const gasS = await g(`ctx.places.at("gas")[0]`);
    await g(`(() => { const p = ctx.world.road.point(${gasS} - 60, 1.75, {}); ctx.traffic.config.enabled = false; ctx.traffic.clear(); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${gasS} - 60; ctx.world.prebuild(ctx.car.s); ctx.G.boost = 0.2; ctx.G.invT = 99; })()`);
    await t.until(`__lulu3d.ctx.places.spots().some(s => s.id === "gas" && s.built)`, "the gas station is built", 8000);
    await t.frames(4);
    await t.shot("gas-approach");
    await g(`(() => { const p = ctx.world.road.point(${gasS} - 3, 12.2, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${gasS} - 3; })()`);
    t.check("stopping in the bay starts the visit", await t.until(`__lulu3d.state === "worldVisit"`, "worldVisit", 3000));
    await t.frames(30);
    await t.shot("gas-visit");
    if (!await t.until(`__lulu3d.state === "playing"`, "back to driving after the visit", 8000)) return;
    const gv = await g(`({ n: ctx.places.visits("gas"), boost: ctx.G.boost })`);
    t.check("the gas stop counts and fills the nitro", gv.n >= 1 && gv.boost > 0.95, JSON.stringify(gv));
    await t.frames(20);
    t.check("only once per run (no second visit while sitting there)", (await state()) !== "worldVisit");

    // ── pull in: the Lookout ──
    const lookS = await g(`ctx.places.at("lookout")[0]`);
    await g(`(() => { const p = ctx.world.road.point(${lookS} - 50, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${lookS} - 50; ctx.world.prebuild(ctx.car.s); })()`);
    await t.until(`__lulu3d.ctx.places.spots().some(s => s.id === "lookout" && s.built)`, "the lookout is built", 8000);
    await g(`(() => { const p = ctx.world.road.point(${lookS}, 12.0, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${lookS}; })()`);
    t.check("the lookout visit starts", await t.until(`__lulu3d.state === "worldVisit"`, "lookout visit", 3000));
    await t.frames(60);
    await t.shot("lookout");
    await t.until(`__lulu3d.state === "playing"`, "back on the road after the lookout", 8000);
    // …and round the end of its fence: neither the car nor she goes on over the lake or into the hills
    await t.L(`import("three").then(T => (window.__T3 = T, 1))`);
    const under = who => t.L(`(() => { const T = __T3, c = __lulu3d.ctx, p = ${who}, rc = new T.Raycaster(new T.Vector3(p.x, 60, p.z), new T.Vector3(0, -1, 0)), B = []; c.scene.traverse(o => { if (/^WorldLookout_body/.test(o.name) || /^WorldLookout_body/.test((o.parent && o.parent.name) || "")) B.push(o); }); if (!B.length) return "no lookout"; const h = rc.intersectObjects(B, false).filter(h => h.object.isMesh)[0]; if (!h) return ""; const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material; return m.name; })()`);
    const seen = new Set(), wet = [];
    for (const [ds, dir] of [[-26, -1.57], [26, -1.57], [-40, -1.2], [40, -1.95]]) {
      await g(`(() => { const p = ctx.world.road.point(${lookS} + ${ds}, 15, {}); ctx.car.place(p.x, p.z, p.h + ${dir}); ctx.car.s = ${lookS} + ${ds}; return 1; })()`);
      for (let k = 0; k < 16; k++) { await g(`(() => { const h = ctx.world.road.at(ctx.car.s).h + ${dir}; ctx.car.vx = Math.sin(h) * 16; ctx.car.vz = Math.cos(h) * 16; return 1; })()`); await t.frames(6); const u = await under("c.car.pos"); seen.add(u); if (k > 1 && /Water|Hill/.test(u)) wet.push(`${ds} ${u} d ${await g(`ctx.car.d.toFixed(1)`)}`); }
    }
    t.check("round the end of the Lookout's fence the car keeps off the lake and out of the hills", seen.size > 1 && !seen.has("no lookout") && !wet.length, `${[...seen].join("/")}; ${wet.slice(0, 5).join(", ")}`);
    await g(`(() => { const p = ctx.world.road.point(${lookS}, 3, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${lookS}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return 1; })()`); await t.frames(10);

    // ── a 🎉 party: the same fixed places for every friend (pulling in is personal) ──
    t.check("party: world is ON (not in the OFF set) and the places come in party mode", await t.L(`fetch("js/features/party/index.js").then(r => r.text()).then(s => { const m = /const OFF = new Set\\(\\[([^\\]]*)\\]/.exec(s); return !!m && !/"world"/.test(m[1]); })`)
      && await g(`(() => { const G = ctx.G, was = G.mode; G.mode = "party"; try { return ctx.places.at("gas").includes(1300) && ctx.places.at("lookout").includes(2400); } finally { G.mode = was; } })()`));

    // ── holiday dressing (mocked dates) ──
    for (const [hol, day, check] of [["chanukah", 3, "chanukah"], ["sukkot", 2, "sukkah"], ["purim", 1, null]]) {
      await t.boot(`&enable=world&holiday=${hol}&holidayDay=${day}`);
      await t.frames(30);
      const I = await g(`({ id: ctx.places.home.holiday(), decor: ctx.places.home.decor, extras: ctx.places.home.extras })`);
      t.check(`${hol}: the house is dressed`, I.id === hol && (check ? I.decor[check] === true : true) && (hol === "sukkot" || I.extras.length > 0), JSON.stringify(I));
      await t.shot("holiday-" + hol);
    }
    await t.boot(`&enable=world`);
    await t.frames(10);
    const I0 = await g(`({ decor: ctx.places.home.decor, extras: ctx.places.home.extras })`);
    t.check("no holiday → no dressing", !I0.decor.sukkah && !I0.decor.chanukah && I0.extras.length === 0, JSON.stringify(I0));
  },
};
