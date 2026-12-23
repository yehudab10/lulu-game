// 💹 GELT STREET — THE STREET (features/wallst street.js + outside.js, ci/wallst landing 2): on ci/tunnel's Manhattan.
//   • on manhattan:built the five lots get their buildings (claimed for "wallst"), the plaza its Stubborn Goat, the kerbs
//     their carts; colliders into the town; the doors are ✋ spots walked into while open, shut on Shabbos (the door says so)
//   • the carts sell for coins (a sink: a knish takes 4, gives 🍽️ Fed, never coins back); too few coins → nothing taken
//   • the people by the hour: a full street at the open, the lunch line at the knish cart, nearly nobody at night, nobody on
//     Shabbos; positions are a pure function of the shared clock (the same time → the same place)
//   • the look budget at Gelt St × Broke St; pictures (WS_SHOTS=1 [WS_UPRIGHT=1]): 3d/docs/qa/wallst-street-*.png
const path = require("path");
const SHOTS = !!process.env.WS_SHOTS, UPRIGHT = !!process.env.WS_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "wallststreet",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter" + (SHOTS ? ",horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shot = async name => { if (!SHOTS) return; await t.frames(40); await t.page.screenshot({ path: path.join(QA, `wallst-street-${name}-${tag}.png`) }); };
    const W = `ctx.wallst.debug`, O = `ctx.wallst.debug.out.OUT`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    // (ci/tunnel's ground — the town itself — lands on its own; until it's here there's no street to stand on: skipped, said so)
    if (!await g(`!!(ctx.manhattan && ctx.manhattan.debug && ctx.manhattan.debug.go)`)) { console.log("  SKIP: ci/tunnel's ground (ctx.manhattan.debug.go) isn't on this branch yet"); t.check("skipped until ci/tunnel's ground is here", true); return; }
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${W}.MKT.force.hour = 10.5, ${W}.MKT.force.shut = false, true)`);
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    await t.frames(30);
    await step("built", async () => {
      const B = await g(`(() => { const S = ${O}.S; return S ? { doors: S.doors.map(d => d.id), carts: S.carts.map(c => c.kind), goat: !!S.goat, tris: S.tris, cols: S.cols.length, owners: ctx.manhattan.plots().filter(p => p.owner === "wallst").map(p => p.id) } : null; })()`);
      t.check("the five lots have their buildings, claimed for wallst", !!B && ["exchange", "brokerage", "fund", "regulator", "bank"].every(k => B.doors.includes(k) && B.owners.includes(k)), JSON.stringify(B));
      t.check("Kugel Green has the Stubborn Goat; the kerbs have carts (knish, coffee, shine, the Shmooze)", B && B.goat && ["knish", "coffee", "shine", "news"].every(k => B.carts.includes(k)), JSON.stringify(B));
      t.check(`the whole street is cheap (${B && B.tris} triangles, ≤ 40 k)`, B && B.tris <= 40000, JSON.stringify(B));
    });
    // ── the people by the hour ──
    await step("people", async () => {
      const at = h => g(`(() => { const b = ctx.wallst.bell(${h}), n = ${W}.STREET.walkers().map(w => ${W}.walkerAt(w, 1000, b)).filter(Boolean).length; return n; })()`);
      const N = { open: await at(10.5), pre: await at(8), lunch: await at(12.5), after: await at(18), night: await at(23) };
      t.check("the street by the hour: full at the open, fewer at lunch / the rush, nearly empty at night", N.open >= 40 && N.night === 0 && N.pre < N.open && N.lunch < N.open && N.after < N.lunch, JSON.stringify(N));
      const same = await g(`(() => { const b = ctx.wallst.bell(10.5), w = ${W}.STREET.walkers()[3]; return JSON.stringify(${W}.walkerAt(w, 1234.5, b)) === JSON.stringify(${W}.walkerAt(w, 1234.5, b)); })()`);
      t.check("a pure function of the shared clock (the same moment → the same place)", same);
      const dir = await g(`(() => { const b8 = ctx.wallst.bell(8), b18 = ctx.wallst.bell(18), out = { morning: [], evening: [] };
        for (const w of ${W}.STREET.walkers().filter(w => w.lane === 0)) { const m = ${W}.walkerAt(w, 500, b8), m2 = ${W}.walkerAt(w, 500.5, b8), e = ${W}.walkerAt(w, 500, b18), e2 = ${W}.walkerAt(w, 500.5, b18);
          if (m && m2 && Math.abs(m2.x - m.x) < 5) out.morning.push(Math.sign(m2.x - m.x)); if (e && e2 && Math.abs(e2.x - e.x) < 5) out.evening.push(Math.sign(e2.x - e.x)); } return out; })()`);
      t.check("the morning rush heads in from the tunnel side (east); after the close they head back out (west)", dir.morning.length >= 2 && dir.evening.length >= 2 && dir.morning.every(v => v > 0) && dir.evening.every(v => v < 0), JSON.stringify(dir));
      await g(`(${W}.MKT.force.shut = true, true)`);
      t.check("Shabbos: nobody on Gelt Street's crowd", await at(10.5) === 0);
      await g(`(${W}.MKT.force.shut = false, true)`);
      await t.frames(20);
      // (ci/polish-away: only who can be SEEN is drawn. So: from the street's west end nearly everybody, and never fewer than
      //  the walkers standing inside the picture; from up in Times Square-ish, 300 m off, nobody)
      const seen = async (x, z, h) => { await g(`(() => { const p = ctx.manhattan.toWorld(${x}, ${z}); ctx.car.place(p.x, p.z, ${h}); ctx.car.vx = ctx.car.vz = 0; ctx.cam.snap(); return true; })()`); await t.frames(20);
        return t.L(`import("three").then(THREE => { const ctx = __lulu3d.ctx, W = ctx.wallst.debug, R = W.out.OUT.rigs.sets, b = ctx.wallst.bell(10.5), t = (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) ? ctx.worldClock.now() / 1000 : ctx.time;
          const v = new THREE.Vector3(); let inView = 0; for (const w of W.STREET.walkers()) { const p = W.walkerAt(w, t, b); if (!p) continue; const q = ctx.manhattan.toWorld(p.x, p.z); v.set(q.x, 1, q.z); if (v.distanceTo(ctx.camera.position) > 160) continue; v.project(ctx.camera); if (Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1) inView++; }
          return { drawn: Object.values(R).reduce((a, X) => a + (X.n || 0) + (X.nMid || 0), 0), inView }; })`); };
      const X = await g(`(() => { const x = ${W}.STREET.walkers().map(w => ${W}.walkerAt(w, 1000, ctx.wallst.bell(10.5))).filter(Boolean); return { x0: Math.min(...x.map(p => p.x)), z: x.reduce((a, p) => a + p.z, 0) / x.length }; })()`);
      const on = await seen(X.x0 - 6, X.z, Math.PI / 2), up = await seen(-78, 300, 0);
      t.check("…and they're drawn: from the street's end, everybody in the picture", on.inView >= 15 && on.drawn >= on.inView, JSON.stringify({ on, X }));
      t.check("…and not behind her back: none from Times Square-ish", up.drawn === 0, JSON.stringify(up));
      await seen(66, -100, Math.PI / 2);
      const pass = await g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      t.check(`Gelt St × Broke St: the look budget (≤ 420 draws, ≤ 900 k triangles)`, pass.calls <= 420 && pass.tris <= 900000, JSON.stringify(pass));
      console.log("  LOOK", JSON.stringify(pass));
      await shot("gelt");
    });
    // ── on foot: a cart, a door ──
    await step("foot", async () => {
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      const put = (x, z, h) => g(`(() => { const p = ctx.manhattan.toWorld(${x}, ${z}), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; return true; })()`);
      const c = await g(`(() => { const c = ${O}.S.carts.find(k => k.kind === "knish"); return { x: c.x + c.fx * 1.3, z: c.z + c.fz * 1.3, h: Math.atan2(-c.fx, -c.fz) }; })()`);
      await put(c.x, c.z, c.h); await t.frames(20);
      await shot("cart");
      const c0 = await coins();
      await g(`(window.__buy = ${W}.out.buyAt(${O}.S.carts.find(k => k.kind === "knish")), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen && document.querySelectorAll("#dialog .opt").length > 0`, "the cart asks", 10000);
      await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /knish/i.test(b.textContent)); b.click(); b.click(); return true; })()`);
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const c1 = await coins();
      t.check("a knish: 4 coins and 🍽️ Fed (a sink — never coins back)", c0 - c1 === 4 && await g(`!!(ctx.perks && ctx.perks.has && ctx.perks.has("fed"))`), JSON.stringify({ c0, c1 }));
      t.check("the Shmooze's market page reads the board (and says it's not advice)", /not advice/i.test(await g(`${W}.paperLine()`)));
      const D = await g(`(() => { const d = ${O}.S.doors.find(d => d.id === "exchange"); return { x: d.x, z: d.z, h: Math.atan2(-d.fx, -d.fz) }; })()`);
      await put(D.x, D.z, D.h); await t.frames(10);
      await shot("exchange-door");
      await g(`(${W}.MKT.force.shut = true, true)`);
      await g(`(${W}.out.OUT.S && ctx.foot.debug && true, (() => { const sp = ctx.foot.debug.spots ? ctx.foot.debug.spots : null; return true; })())`);
      t.check("Shabbos: the exchange's door is shut (no walk-in)", await g(`!ctx.wallst.doorsOpen()`));
      await g(`(${W}.MKT.force.shut = false, true)`);
      t.check("open: walked in through the exchange's door", await g(`(ctx.wallst.enter("exchange", null), true)`) && await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "wallstExchange"`, "inside", 60000));
    });
    t.check("no street errors", await g(`!${O}.err`), String(await g(`${O}.err`)));
  },
};
