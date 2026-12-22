// 👆 THE Q TO MANHATTAN BY FINGER (ci/qtrain), there and back on a phone — upright here, sideways in `qtraintouchwide`: ✋ at Avenue J, the
// car (stand up, sit, doze), up the stairs, a walk with the stick, ✋ home, down the stairs. Real touches; every button on the screen, on
// top, ≥ 40 px.
const trip = require("../lib/qtrip.js");
function make(wide) {
  return {
    name: wide ? "qtraintouchwide" : "qtraintouch", hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
    query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors",
    save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, q = trip(t), D = q.D, cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const rect = js => t.L(`(() => { const e = ${js}; if (!e) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, w: b.width, h: b.height, top: !!h && (e === h || e.contains(h) || h.contains(e) && h !== document.body), in: b.x >= -1 && b.y >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, txt: e.textContent.trim().slice(0, 40) }; })()`);
      const tapAt = async (what, js) => {
        const r = await rect(js); t.check(`${what}: a button a finger can hit`, !!r && r.w >= 40 && r.h >= 40 && r.top && r.in, JSON.stringify(r)); if (!r) return false;
        await finger("touchStart", [[r.x, r.y]]); await t.frames(3); await finger("touchEnd", []); await t.frames(3); return true;
      };
      const HAND = `document.querySelector("#tx_foot_hand")`, USE = `document.querySelector("#tx_intTalk")`;
      if (!await q.midwood()) return;
      await finger("touchStart", [[wide ? 420 : 30, wide ? 150 : 300]]); await finger("touchEnd", []); await t.frames(20);
      await q.station("AVENUE J"); await q.train("AVENUE J", 1);
      t.check("the ✋ is the Q to Manhattan", /MANHATTAN/.test(await q.label()), await q.label()); await tapAt("the Q at Avenue J", HAND);
      if (!await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && !document.querySelector("#qCard.on")`, "in the train", 60000)) return;
      await t.frames(20); await t.shot("car");
      await tapAt("stand up", USE); t.check("she stands", await t.until(`${D}.CAR.rt.data.up === true`, "up", 6000));
      await t.frames(8); await tapAt("sit down again", USE); t.check("she sits", await t.until(`${D}.CAR.rt.data.up === false`, "sat", 6000));
      await t.until(`${D}.CAR.rt.data.t > 9.5`, "dozing is offered", 30000); await tapAt("close your eyes", USE); t.check("she dozes", await g(`ctx.qtrain.debug.CAR.rt.data.doze === 1`));
      if (!await q.there()) return; await t.frames(20);
      const z0 = (await q.at()).z, b = await rect(`document.querySelector("#stickBase")`) || { x: 80, y: (wide ? 390 : 844) - 110 };
      await finger("touchStart", [[b.x, b.y]]); await t.frames(2); await finger("touchMove", [[b.x + 12, b.y - 45]]); await t.frames(50); await finger("touchEnd", []);
      const z1 = (await q.at()).z; t.check("the stick walks her down Broadway", z1 < z0 - 2, `${z0} → ${z1}`); await t.shot("walk");
      await g(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(-73.4, -56); F.pos.set(w.x, 0, w.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(8);
      t.check("the Q home is offered", /HOME/.test(await q.label()), await q.label()); await tapAt("the Q home", HAND);
      if (!await q.car("home", "in the train home")) return; await t.until(`${D}.CAR.rt.data.t > 9.5`, "dozing", 60000); await tapAt("doze home", USE);
      t.check("she's back at Avenue J, on foot", await q.home()); t.check("nothing threw", !(await q.err()), await q.err());
    },
  };
}
module.exports = make(false); module.exports.make = make;
