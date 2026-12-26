// 🏎️ The two car lots as PLACES (ci/polish-road): the show cars are a few draws each (and wear the configurator's paint); Sal
// comes out to meet her and speaks about what she drove up in; the doors slide, there's something inside; the test drive goes to
// the Lookout and back (a scratch costs, a clean one earns a patience, keeping the car gets it reported).
const D = `__lulu3d.ctx.dealers`;
module.exports = {
  name: "dealerslot",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,law,banter,rides,hustle",
  save2d: { totalCoins: 50000, ownedSkins: ["pink", "ninja"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const pick = re => t.L(`(async () => { const m = await import("./js/core/dialog.js"); for (let i = 0; i < 14; i++) { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (b) { const s = b.textContent; b.click(); b.click(); return s; } m.dialogFastForward(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } return null; })()`);
    const put = (brand, x, z) => g(`(() => { const E = ctx.dealers.debug, sp = ${brand === "sal" ? "E.D.at" : "E.ev.E.at"}, c = Math.cos(sp.rot), s = Math.sin(sp.rot), F = ctx.foot.debug.F; F.pos.set(sp.x + (${x}) * c + (${z}) * s, 0.05, sp.z - (${x}) * s + (${z}) * c); F.phase = "walk"; F.vel.set(0, 0, 0); F.face = sp.rot + Math.PI; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    const bubbles = () => t.L(`(window.__say || []).map(x => x[0] + ": " + x[1])`);
    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "driving")) return;
    await t.L(`import("./js/core/ctx.js").then(m => { const B = m.ctx.banter, was = B && B.bubble; window.__say = []; if (was) B.bubble = function (text, target, o) { __say.push([(o && o.who) || "", text]); return was.apply(this, arguments); }; window.__ev = []; for (const n of ["dealers:drive"]) m.on(n, e => __ev.push(e)); return true; })`);
    const at = (s, d = 1.75) => g(`(() => { const s = 16000 + ${s}, p = ctx.world.road.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);

    await step("cars", async () => {
      await at(740);
      await t.until(`${D}.debug.D.cars.length === 4 && ${D}.debug.ev.E.cars.length === 4`, "the show cars", 30000);
      const n = await g(`(() => { let most = 0; for (const c of ctx.dealers.debug.D.cars.concat(ctx.dealers.debug.ev.E.cars)) { let k = 0; c.obj.traverse(o => { if (o.isMesh) k++; }); most = Math.max(most, k); } return most; })()`);
      t.check("a show car is a few draws (it was ~50)", n > 0 && n <= 6, `${n} meshes`);
    });

    await step("sal", async () => {
      await at(800, 14);
      const z0 = await g(`ctx.dealers.debug.sal.salAt().z`);
      await t.frames(20);
      t.check("what she came in is noted: her pink one", await g(`ctx.dealers.debug.sal.cameAs({ key: "pink", ride: null, dirt: 0, dents: 0, t: ctx.time })`) === "pink");
      const as = await g(`["bus", "icecream", "cop", "someones"].map(r => ctx.dealers.debug.sal.cameAs({ key: "pink", ride: r, t: ctx.time })).concat([ctx.dealers.debug.sal.cameAs({ key: "tushla_oy", t: ctx.time }), ctx.dealers.debug.sal.cameAs({ key: "geltspyder", t: ctx.time }), ctx.dealers.debug.sal.cameAs({ key: "ninja", dirt: 0.8, t: ctx.time }), ctx.dealers.debug.sal.cameAs({ key: "ninja", t: ctx.time - 999 })])`);
      t.check("…a bus, the ice-cream truck, a police car, somebody's, a Tushla, one of his, a filthy one, on foot", as.join() === "bus,icecream,cop,borrowed,tushla,ours,dirty,walk", as.join());
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
      await put("sal", 0, 12.5);
      await t.until(`(window.__say || []).some(x => /Sal/.test(x[0]))`, "Sal says something", 12000);
      const z1 = await g(`ctx.dealers.debug.sal.salAt().z`);
      t.check("Sal comes out to her (off the door)", z1 - z0 > 2, `${z0.toFixed(1)} → ${z1.toFixed(1)}`);
      const said = (await bubbles()).join(" | ");
      t.check("…and talks about her pink car, in a bubble (no dialog)", /plastic|respect the pink/.test(said) && !await g(`ctx.dialogOpen`), said);
      await t.shot("sal-meets");
      await put("sal", 9.5, 8.4); await t.frames(260);
      t.check("by a car on show he has a word about it", /other side is coming|quickly so it/.test((await bubbles()).join(" ")), (await bubbles()).slice(-2).join(" | "));
      await t.shot("sal-car");
    });

    await step("inside", async () => {
      await put("sal", 0, -1.6); await t.frames(30);
      const k = await g(`ctx.dealers.debug.D.k`);
      t.check("the glass doors slide apart for her", k > 0.8, `open ${k.toFixed(2)}`);
      const w = await g(`(() => { const sp = ctx.dealers.debug.D.at, c = Math.cos(sp.rot), s = Math.sin(sp.rot); return ctx.foot.debug.F ? { rot: sp.rot } : null; })()`);
      // she walks in on her own feet: the stick held toward the engine
      await g(`(ctx.cam.free && (ctx.cam.free.yaw = ctx.dealers.debug.D.at.rot + Math.PI), true)`);
      const zin = async () => g(`(() => { const sp = ctx.dealers.debug.D.at, p = ctx.foot.pos, c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = p.x - sp.x, dz = p.z - sp.z; return { x: +(dx * c - dz * s).toFixed(2), z: +(dx * s + dz * c).toFixed(2) }; })()`);
      await t.stick(0, -1); await t.frames(50); await t.stick(0, 0); const q = await zin();
      t.check("the doorway lets her through, the glass beside it doesn't", q.z < -3.6 && q.z > -8.2, JSON.stringify(q) + JSON.stringify(w));
      await t.frames(40); await t.shot("inside");
      await put("sal", 7.2, -11.3); await t.frames(8);
      t.check("✋ the espresso", /ESPRESSO/.test(await t.L(`(document.querySelector(".prompt") || {}).textContent || ""`)), await t.L(`(document.querySelector(".prompt") || {}).textContent || ""`));
      await t.shot("espresso");
      await put("sal", 0, -7.4); await t.frames(8);
      t.check("✋ the engine", /REV/.test(await t.L(`(document.querySelector(".prompt") || {}).textContent || ""`)));
      const lens = () => g(`(() => { const sp = ctx.dealers.debug.D.at, p = ctx.camera.position, c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = p.x - sp.x, dz = p.z - sp.z; return { x: +(dx * c - dz * s).toFixed(1), y: +p.y.toFixed(1), z: +(dx * s + dz * c).toFixed(1) }; })()`);
      const inRoom = q => q.z < -3.2 && q.z > -14.9 && Math.abs(q.x) < 12.8 && q.y < 6;
      let L = await lens(); t.check("in the showroom the lens is in there with her", inRoom(L), JSON.stringify(L));
      await t.shot("engine");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(20);
      await put("sal", 0, -7.4); await t.frames(30); L = await lens(); t.check("…on an upright phone too", inRoom(L), JSON.stringify(L)); await t.shot("engine-up");
      await put("sal", 7.2, -11.3); await t.frames(30); L = await lens(); t.check("…and at the espresso bar", inRoom(L), JSON.stringify(L)); await t.shot("espresso-up");
      await put("ev", 3.6, -6.2); await t.frames(30); await t.shot("tushla-up");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(10); await put("ev", 3.6, -6.2); await t.frames(20); await t.shot("tushla-in");
    });

    const goal = `ctx.dealers.debug.drive.T.goal`;
    await step("drive", async () => {
      await put("sal", -3.2, 8.6); await t.frames(6);
      const c0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
      // (she came on foot: his place hasn't had its "pulling in" scene this drive, and it must not play as she drives OFF)
      await t.L(`import("./js/features/world/places.js").then(m => (m.forgetVisits(), window.__visits = 0, import("./js/core/ctx.js"))).then(m => (m.on("world:visit", () => { window.__visits++; }), true))`);
      t.check("🔑 she's off in the Gelt Spyder", await g(`ctx.dealers.debug.drive.startDrive("sal", "geltspyder", ctx.dealers.debug.D.at, id => { window.__talk = id; })`));
      await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.car.skinKey === "geltspyder"`, "at the wheel", 8000);
      await t.frames(20);
      t.check("Sal is in the seat beside her", await g(`(() => { let k = 0; ctx.car.obj.traverse(o => { if (o.name === "SalSeat") k++; }); return k === 1; })()`));
      t.check("the line says where to: the Lookout", /Lookout/.test(await t.L(`(document.querySelector("#objLine") || document.body).textContent`)));
      await t.shot("drive-start");
      t.check("nothing else starts meanwhile (one activity at a time)", await g(`ctx.engaged()`) === "dealerdrive", String(await g(`ctx.engaged()`)));
      await t.frames(30); t.check("she is driving: no arrival scene on his forecourt", await t.L(`window.__visits`) === 0 && await g(`ctx.state`) === "playing", await g(`ctx.state`));
      await g(`(ctx.emit ? 0 : 0, true)`);
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("crash", { impact: 9, kind: "test" }); return true; })`);
      await g(`(() => { const s = ${goal} - 300, p = ctx.world.road.point(s, 5.25, {}); ctx.traffic.clear(); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = Math.sin(p.h) * 24; ctx.car.vz = Math.cos(p.h) * 24; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      await t.frames(40); await t.shot("drive-near");
      await g(`(() => { const s = ${goal}, p = ctx.world.road.point(s, 12, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 12; ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      await t.until(`document.querySelectorAll("#dialog").length && __lulu3d.ctx.dialogOpen`, "Sal asks, at the view", 8000);
      await t.shot("drive-there");
      t.check("stopped at the Lookout: he asks", !!await pick(/Take me back/));
      for (let i = 0; i < 20 && await g(`ctx.dealers.debug.drive.T.on`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(4); }
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.car.skinKey === "pink"`, "back on the lot in her own shoes", 9000);
      await t.frames(20);
      const c1 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), near = await g(`(() => { const sp = ctx.dealers.debug.D.spots[0], p = ctx.foot.pos; return Math.min(...ctx.dealers.debug.D.spots.map(sp => Math.hypot(sp.x - p.x, sp.z - p.z))); })()`);
      t.check("…back at Mazelati, one scratch paid (100; a coin off the road on the way is hers)", near < 40 && c0 - c1 <= 100 && c0 - c1 > 80, `${near.toFixed(0)} m from the showroom, ${c0} → ${c1}`);
      t.check("Sal is out of the car and on his feet again", await g(`(() => { let k = 0; ctx.car.obj.traverse(o => { if (o.name === "SalSeat") k++; }); return k === 0 && ctx.dealers.debug.D.sal && ctx.dealers.debug.D.sal.obj.visible; })()`));
      await t.shot("drive-back");
    });

    await step("kept", async () => {
      await t.L(`import("./js/core/ctx.js").then(m => { const L = m.ctx.law; window.__call = null; if (L && L.callIn) L.callIn = (c, o) => { window.__call = [c, o && o.msg]; return true; }; return true; })`);
      await put("ev", 0, 2.4); await t.frames(6);
      t.check("the Tushla goes on the same drive (no salesman: the car talks)", await g(`ctx.dealers.debug.ev.config.testDrive("tushla_shh")`));
      await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.car.skinKey === "tushla_shh"`, "at the wheel of it", 8000);
      t.check("nobody beside her", await g(`!ctx.dealers.debug.drive.T.sal`));
      await g(`(() => { const T = ctx.dealers.debug.drive.T, s = T.goal + 760, p = ctx.world.road.point(s, 5.25, {}); ctx.traffic.clear(); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = Math.sin(p.h) * 9; ctx.car.vz = Math.cos(p.h) * 9; ctx.world.prebuild(s); T.past = 24; return true; })()`);
      await t.until(`!!window.__call`, "reported stolen", 8000);
      const call = await t.L(`window.__call`);
      t.check("kept past the Lookout: it's called in as stolen", call && /GRAND THEFT/.test(call[0]), JSON.stringify(call));
      await g(`(ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.until(`!__lulu3d.ctx.dealers.debug.drive.T.on`, "she stops: it's over", 12000);
      await t.until(`__lulu3d.ctx.car.skinKey === "pink"`, "her own car again", 6000);
      t.check("her own car again, nothing owned by it", !(await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}")`)).ownedSkins.includes("tushla_shh"));
    });
  },
};
