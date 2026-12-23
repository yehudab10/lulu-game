// 🚇 The subway played with a finger (ci/polish-away, step 15): the hall's signs name the stop the train really stops at next; tapping in
// leaves the lens behind her (it used to swing round to the turnstile and stand in front of her face); the platform's roof has an underside.
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwayfinger", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,useit,foot,homes,atmos,cars,law,qtrain,manhattan,timessq,interiors,pins,subway",
  save2d: { totalCoins: 100 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), H = `ctx.subway.debug.station.HERE`;
    if (!await q.midwood()) return;
    await q.time("day"); await q.station("AVENUE J"); await q.gap("AVENUE J");
    await g(`(ctx.subway.debug.hall(ctx.useit.debug.station.ST.list.find(s => s.name === "AVENUE J")), true)`); if (!await q.hall()) return;
    const ways = await g(`${H}.v.ways.filter(Boolean).map(w => w.sign + " / " + w.sub)`);
    t.check("the stairs name the next stop first, then the rest", ways.some(w => /^BROADWAY \/ then TIMES/.test(w)) && ways.some(w => /^AVENUE M \/ then/.test(w)), JSON.stringify(ways));
    await t.frames(30);
    await g(`(() => { const r = ${H}.rt; r.entry = null; r.lulu.obj.position.set(-0.6, 0, 0.55); r.lulu.obj.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; ctx.cam.snap(); return true; })()`); await t.frames(10);
    await g(`(${H}.rt.hots.find(h => /Tap in/.test(typeof h.label === "function" ? h.label() : h.label)), true)`);
    await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`); await t.until(`document.getElementById("tx_intTalk").offsetWidth > 0`, "a button for a finger", 9000); await t.frames(3);
    const b = await t.L(`(() => { const e = document.getElementById("tx_intTalk"), q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; })()`);
    { const c = await t.page.context().newCDPSession(t.page), T = (type, touchPoints) => c.send("Input.dispatchTouchEvent", { type, touchPoints }); await T("touchStart", [{ x: b[0], y: b[1] }]); await t.frames(3); await T("touchEnd", []); }
    if (!await t.until(`${H.replace("ctx", "__lulu3d.ctx")}.rt.data.in === true`, "through the turnstile", 20000)) return; await t.frames(20);
    const c = await g(`(() => { const r = ${H}.rt, o = r.lulu.obj.position, c = r.set.camera.position; return { yaw: ctx.cam.free.yaw, her: +o.z.toFixed(2), lens: +c.z.toFixed(2) }; })()`);
    t.check("tapped in: the lens is still behind her", Math.cos(c.yaw) < -0.7 && c.lens > c.her + 1, JSON.stringify(c));
    // the platform, looking up under the roof
    await g(`(ctx.subway.debug.station.up(${H}.rt, 1), true)`);
    if (!await t.until(`__lulu3d.ctx.subway.debug.UP.rt && __lulu3d.ctx.subway.debug.UP.rt.ready && __lulu3d.state === "interior"`, "on the platform", 60000)) return;
    await t.frames(20);
    const px = await t.L(`import("three").then(T => { const c = __lulu3d.ctx, rt = c.subway.debug.UP.rt, rr = c.renderer, tg = new T.WebGLRenderTarget(120, 260), buf = new Uint8Array(120 * 30 * 4), old = rr.getRenderTarget(); rr.setRenderTarget(tg); rr.render(rt.set.scene, rt.set.camera); rr.readRenderTargetPixels(tg, 0, 225, 120, 30, buf); rr.setRenderTarget(old); tg.dispose(); let s = 0; for (let i = 0; i < buf.length; i += 4) s += buf[i] + buf[i + 1] + buf[i + 2]; return s / (buf.length / 4 * 3); })`);
    t.check("the roof over her isn't a black hole", px > 45, String(px));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
