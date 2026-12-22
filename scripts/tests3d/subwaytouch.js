// 👆 THE STATION AND THE CAR BY FINGER (ci/subway), on a phone — upright here, sideways in `subwaytouchwide`: GO IN, the stick through the
// turnstile (the card taps), up the stairs, GET ON, the outside button and back. Real touches; every button on the screen, on top, ≥ 40 px.
const trip = require("../lib/subway.js");
function make(wide) {
  return {
    name: wide ? "subwaytouchwide" : "subwaytouch", hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
    query: "&enable=town,useit,foot,homes,atmos,cars,qtrain,interiors,subway",
    save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, q = trip(t), D = `__lulu3d.ctx.subway.debug`, cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const rect = js => t.L(`(() => { const e = ${js}; if (!e) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, w: b.width, h: b.height, top: !!h && (e === h || e.contains(h) || h.contains(e) && h !== document.body), in: b.x >= -1 && b.y >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, txt: e.textContent.trim().slice(0, 40) }; })()`);
      const tapAt = async (what, js) => {
        const r = await rect(js); t.check(`${what}: a button a finger can hit`, !!r && r.w >= 40 && r.h >= 40 && r.top && r.in, JSON.stringify(r)); if (!r) return false;
        await finger("touchStart", [[r.x, r.y]]); await t.frames(3); await finger("touchEnd", []); await t.frames(3); return true;
      };
      const HAND = `document.querySelector("#tx_foot_hand")`, USE = `document.querySelector("#tx_intTalk")`;
      if (!await q.midwood()) return;
      await finger("touchStart", [[wide ? 420 : 30, wide ? 150 : 300]]); await finger("touchEnd", []); await t.frames(20);
      await g(`(ctx.subway.debug.S3.card = true, ctx.subway.debug.station.DBG.cop = null, true)`);
      await q.gap("KINGS HWY"); await q.station("KINGS HWY"); await t.frames(6); t.check("✋ GO IN", /GO IN/.test(await q.label()), await q.label()); await tapAt("go in", HAND);
      const H = `${D}.station.HERE.rt`; if (!await t.until(`${H} && ${H}.ready && __lulu3d.state === "interior"`, "in the hall", 60000)) return;
      await t.frames(30); await t.shot("hall");
      // the stick, straight at the middle turnstile
      await g(`(() => { const o = ctx.subway.debug.station.HERE.rt.lulu.obj; o.position.set(-0.6, 0, 1.6); o.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; return true; })()`); await t.frames(4);
      const b = await rect(`document.querySelector("#stickBase")`) || { x: 80, y: (wide ? 390 : 844) - 110 };
      await finger("touchStart", [[b.x, b.y]]); await t.frames(2); await finger("touchMove", [[b.x, b.y - 46]]); await t.frames(30); await finger("touchEnd", []);
      t.check("she walks through, the card taps by itself", await t.until(`${H}.data.in === true`, "in", 15000));
      await g(`(() => { const o = ctx.subway.debug.station.HERE.rt.lulu.obj; o.position.set(2.4, 0, -3.3); return true; })()`); await t.frames(6);
      if (!await g(`!!ctx.subway.debug.UP.rt`)) await tapAt("up the stairs", USE);
      if (!await t.until(`${D}.UP.rt && ${D}.UP.rt.ready`, "up on the platform", 40000)) return;
      await t.frames(16); await t.shot("platform"); await q.train("KINGS HWY", 1); await t.frames(8); await tapAt("get on", USE);
      if (!await q.car()) return t.check("car", false, await q.err());
      await q.at(0.15); await t.frames(10); await t.shot("car"); await tapAt("the outside button", `document.querySelector("#tx_subwayLook")`); t.check("the train from outside", await t.until(`${D}.RIDING.rt.data.win.out === true`, "outside", 6000)); await t.shot("outside");
      await tapAt("…and inside again", `document.querySelector("#tx_subwayLook")`); t.check("inside", await t.until(`${D}.RIDING.rt.data.win.out === false`, "inside", 6000));
      await q.at(0.97); t.check("off at Avenue M", await q.street()); t.check("nothing threw", !(await q.err()), await q.err());
    },
  };
}
module.exports = make(false); module.exports.make = make;
