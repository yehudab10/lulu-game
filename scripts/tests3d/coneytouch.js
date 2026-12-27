// 👆 CONEY ISLAND BY FINGER (ci/coney), one whole trip on a phone — upright here, sideways in `coneytouchwide`: the ✋ at Kings Hwy, the
// train car (stand up, sit, doze), off at the last stop, walking with the stick, an order at the stand, a bench, a shell, the Q
// home. Real touches only; the test itself just sets her down near the next thing and looks. Every button: on the screen, on
// top, ≥ 40 px; nothing covers it.
function make(wide) {
  return {
    name: wide ? "coneytouchwide" : "coneytouch", hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
    query: "&enable=town,useit,foot,homes,atmos,cars,coney,coneypark,interiors,perks",
    save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, D = `__lulu3d.ctx.coney.debug`, cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const rect = js => t.L(`(() => { const e = ${js}; if (!e) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, w: b.width, h: b.height, top: !!h && (e === h || e.contains(h) || h.contains(e) && h !== document.body), in: b.x >= -1 && b.y >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, txt: e.textContent.trim().slice(0, 40) }; })()`);
      const tapAt = async (what, js) => {
        const r = await rect(js); const ok = !!r && r.w >= 40 && r.h >= 40 && r.top && r.in;
        t.check(`${what}: a button a finger can hit`, ok, JSON.stringify(r)); if (!r) return false;
        await finger("touchStart", [[r.x, r.y]]); await t.frames(3); await finger("touchEnd", []); await t.frames(3); return true;
      };
      const HAND = `document.querySelector("#tx_foot_hand")`, USE = `document.querySelector("#tx_intTalk")`;
      const opt = async re => { const js = `[...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent) && getComputedStyle(b).visibility === "visible")`;
        for (let i = 0; i < 4 && !await t.L(`!!(${js})`); i++) { const r = await rect(`document.querySelector("#dialog .box")`); if (r) { await finger("touchStart", [[r.x, r.y]]); await finger("touchEnd", []); } await t.frames(12); }
        await t.page.waitForTimeout(340);      // (a tap in the first 0.3 s is no answer: core/dialog.js)
        return tapAt("the choice " + re, js); };
      const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      const put = (x, z, h = 0) => g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true }), true)`);
      await g(`(window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }), true)`);
      if (!await t.until(`window.__up === true && __lulu3d.state === "footRun"`, "on foot in Midwood", 120000)) return;
      await finger("touchStart", [[wide ? 420 : 30, wide ? 150 : 300]]); await finger("touchEnd", []); await t.frames(20);
      await g(`(() => { const S = ctx.useit.debug.station; S.ensure(); const s = S.ST.list.find(q => q.name === "KINGS HWY"), F = ctx.foot.debug.F; F.pos.set(s.door.x + 0.6, 0, s.door.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
      // (the timetable runs on by itself: a train can pull out between the jump and the look — then the next one, as a player waits)
      for (let n = 0; n < 6 && !/CONEY/.test(await label()); n++) {
        await t.L(`import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station, s = S.ST.list.find(q => q.name === "KINGS HWY"); for (let i = 0; i < 900; i++) { if (S.trains().some(tr => tr.cfg.local && !S.nextStop(tr, s) && [0.2, 4, 7].every(a => { const r = m.railAt(tr, m.railNow() + a, {}); return r.on && r.dwell && Math.abs(r.z - s.zc) < 1; }))) return i; m.railSkip(1); } })`);
        await t.frames(3);
      }
      const lq = await label(); t.check("the ✋ is the Q to Coney Island", /CONEY/.test(lq), lq); await tapAt("the Q at Kings Hwy", HAND);
      if (!await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && !document.querySelector("#coneyCard.on")`, "in the train", 60000)) return;
      await t.frames(30); await t.shot("car");
      await tapAt("stand up", USE); t.check("she stands", await t.until(`${D}.CAR.rt.data.up === true`, "up", 6000));
      await t.frames(8); await tapAt("sit down again", USE); t.check("she sits", await t.until(`${D}.CAR.rt.data.up === false`, "sat", 6000));
      await t.until(`${D}.CAR.rt.data.t > 9.5`, "dozing is offered", 30000); await tapAt("close your eyes", USE); t.check("she dozes", await g(`ctx.coney.debug.CAR.rt.data.doze === 1`));
      if (!await t.until(`__lulu3d.ctx.coney.in() && __lulu3d.state === "footRun" && !${D}.Q.to`, "the last stop", 120000)) return;
      await t.frames(30);
      // the stick: up = toward the sea
      const z0 = await g(`ctx.coney.toLocal(0, ctx.foot.pos.z).z`), b = await rect(`document.querySelector("#stickBase")`) || { x: 80, y: (wide ? 390 : 844) - 110 };
      await finger("touchStart", [[b.x, b.y]]); await t.frames(2); await finger("touchMove", [[b.x, b.y - 45]]); await t.frames(60); await finger("touchEnd", []);
      const z1 = await g(`ctx.coney.toLocal(0, ctx.foot.pos.z).z`); t.check("the stick walks her down Stillwell to the sea", z1 > z0 + 2, `${z0.toFixed(1)} → ${z1.toFixed(1)}`); await t.shot("walk");
      if (!await t.until(`${D}.stand.who`, "Frieda is in", 60000)) return;
      await put(21, 72.4, Math.PI); await t.frames(10); await tapAt("order", HAND); await t.until(`__lulu3d.ctx.dialogOpen`, "her menu", 8000); await t.frames(20); await opt(/square knish/i);
      t.check("a knish in her hand", await t.until(`${D}.food.kind === "knish"`, "the knish", 20000)); await t.shot("knish");
      for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { const r = await rect(`document.querySelector("#dialog .box")`); if (r) { await finger("touchStart", [[r.x, r.y]]); await finger("touchEnd", []); } await t.frames(10); }
      const s = await g(`(() => { const S = ctx.coney.debug.shore.SEATS[4], p = ctx.coney.toLocal(S.x, S.z); return p; })()`);
      await put(s.x, s.z + 0.8, Math.PI); await t.frames(8); await tapAt("a bench", HAND); t.check("she sits on it", await t.until(`!!__lulu3d.ctx.useit.sitting`, "sat on the bench", 6000)); await t.frames(20);
      await finger("touchStart", [[b.x, b.y]]); await t.frames(2); await finger("touchMove", [[b.x, b.y - 45]]); await t.until(`!__lulu3d.ctx.useit.sitting && __lulu3d.ctx.foot.phase === "walk"`, "up again", 8000); await finger("touchEnd", []);
      const q = await g(`ctx.coney.debug.shellAt(4)`); await put(q.x, q.z, 0); await t.frames(8); await tapAt("a shell", HAND); t.check("the shell is hers", await g(`ctx.coney.debug.save.got.includes(4)`));
      await put(1, -10, Math.PI); await t.frames(8); t.check("the Q home is offered", /HOME/.test(await label()), await label()); await tapAt("the Q home", HAND);
      if (!await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.to === "home" && ${D}.CAR.rt.data.t > 9.5`, "in the train home", 90000)) return;
      await tapAt("doze home", USE);
      t.check("she's back at Kings Hwy, on foot", await t.until(`__lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "footRun" && !${D}.Q.to`, "home", 120000));
      t.check("nothing threw", !(await g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`)), await g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`));
    },
  };
}
module.exports = make(false);
module.exports.make = make;
