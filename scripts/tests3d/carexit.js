// 🚪 ci/exit-car — THERE IS ALWAYS A WAY OUT OF THE CAR (the owner, 2026-12-18: "the bail button or exit button when in a
// car can sometimes not be there — there should always be a way to exit a car"). features/foot/exit.js.
// At the wheel, in each situation, on touch AND keys AND the fake pad: the way out is ON SCREEN (the one touch button —
// displayed, inside the window, not covered by anything — or the bottom prompt / a held key the guide names) and using it
// really puts her on her feet:
//   stopped mid-lane (no kerb, no 1.3 s) · crawling (the car brakes first) · fast in her OWN car, not wanted (the dive) ·
//   fast with no dive to be had (it brakes, then out) · wanted + slow (the dive: the chase's rules) · a phone call on ·
//   a jacked car · the steamroller · the Parking Challenge mid-level (the run ends the pause menu's way, then out) ·
//   a passenger (a friend's car: NOT ours — openworld's 🚪 HOP OUT) · keys: hold E stopped / moving · a pad: hold △
//   stopped / moving, ✕ (the gas) mid-street does NOT get her out, the camera stays where it was.
module.exports = {
  name: "carexit",
  query: "&enable=foot,streets,law,roadevents,parking,exits",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  save2d: { totalCoins: 1500, ownedSkins: ["pink"], selectedSkin: "pink", parkingUnlocked: true },
  async run(t) {
    const g = c => t.game(c);
    const st = () => g(`ctx.state`);
    // the one button: displayed, on screen, the topmost thing at its middle (not just in the DOM)
    const btn = () => t.L(`(() => {
      const b = document.getElementById("tx_foot_exit");
      if (!b || b.style.display === "none") return { ok: false, why: "hidden" };
      for (let p = b; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.3) return { ok: false, why: "hidden by " + (p.id || p.className) }; }
      const r = b.getBoundingClientRect();
      if (r.width < 30 || r.height < 30 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return { ok: false, why: "off screen " + [r.left, r.top, r.width, r.height].map(Math.round) };
      const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!(e === b || b.contains(e))) return { ok: false, why: "covered by " + (e ? e.id || e.className : "nothing") };
      return { ok: true, label: b.textContent.trim(), x: Math.round(r.left), y: Math.round(r.top) };
    })()`);
    const press = async () => {
      await t.L(`document.getElementById("tx_foot_exit").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))`);
      await t.frames(2);
      await t.L(`document.getElementById("tx_foot_exit").dispatchEvent(new PointerEvent("pointerup", { bubbles: true }))`);
    };
    const touch = async () => { await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await g(`(ctx.applySettings(), true)`); await t.frames(2); };
    const prompt = () => t.L(`(document.querySelector("#slot-bottom .prompt") || {}).textContent || ""`);
    const outOk = async label => {
      const ok = await t.until(`__lulu3d.state === "footRun"`, label, 20000);
      if (ok) t.check(label, true, await g(`ctx.foot.debug.F.reason`));
      await t.until(`__lulu3d.ctx.foot.phase === "walk"`, `${label}: on her feet, walking`, 30000);
      return ok;
    };
    // back behind her own wheel, on the highway, d = 1.75 (a live lane, nowhere near the shoulder), at speed v (m/s)
    const drive = async (v = 0, d = 1.75) => {
      if (await g(`ctx.foot.active`)) {
        await g(`(() => { const p = ctx.foot.pos; ctx.foot.drive({ own: true, x: p.x, z: p.z, h: ctx.car.h }); return true; })()`);
        await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "back at the wheel", 20000);
      }
      await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 40, p = r.point(s, ${d}, {}); ctx.traffic.clear(); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d};
        ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; return true; })()`);
      await t.frames(3);
    };
    const keep = async v => { await g(`(() => { const c = ctx.car; c.vx = Math.sin(c.h) * ${v}; c.vz = Math.cos(c.h) * ${v}; return true; })()`); await t.frames(1); };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "the run starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    if (await st() === "footRun") { await drive(0); }

    // ══ touch ══
    await touch();
    // 1. stopped in the middle of a live lane: GET OUT at once (no kerb, no 1.3 s wait)
    await drive(0);
    let b = await btn();
    t.check("touch, stopped mid-lane: the 🚪 GET OUT button is on screen at once", b.ok && /GET OUT/.test(b.label), JSON.stringify(b));
    const home = b;
    await press();
    if (await outOk("touch, stopped mid-lane: GET OUT → she's out (droveOff)")) {
      t.check("…by the door, her car parked + drivable", await g(`ctx.foot.debug.F.reason === "droveOff" && ctx.foot.ownCar === "parked"`));
      t.check("…and the button is gone on foot", !(await btn()).ok);
    }
    // 2. crawling: the car brakes to a stop by itself, then she's out (her gas ignored meanwhile)
    await drive(2);
    b = await btn();
    t.check("touch, crawling (2 m/s): GET OUT shows", b.ok && /GET OUT/.test(b.label), JSON.stringify(b));
    await t.L(`document.getElementById("tGas") && document.getElementById("tGas").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))`);
    await press();
    await t.frames(1);
    t.check("…the car brakes for her first", await g(`ctx.foot.exitBraking || ctx.state === "footRun"`));
    await outOk("touch, crawling: braked to a stop, then out");
    await t.L(`document.getElementById("tGas") && document.getElementById("tGas").dispatchEvent(new PointerEvent("pointerup", { bubbles: true }))`);
    // 3. fast in her OWN car, nobody after her: BAIL — in the SAME place
    await drive(20);
    await keep(20);
    b = await btn();
    t.check("touch, 20 m/s in her own car, not wanted: 🤸 JUMP OUT shows", b.ok && /JUMP OUT/.test(b.label), JSON.stringify(b));
    t.check("…in the same place as GET OUT (one button, one place)", b.ok && home.ok && b.x === home.x && b.y === home.y, `${home.x},${home.y} → ${b.x},${b.y}`);
    await press();
    if (await outOk("touch, fast: BAIL → the dive")) t.check("…it was the dive (bailout)", await g(`ctx.foot.debug.F.reason === "bailout"`));
    // 4. fast with no dive to be had (streets' bail refused): GET OUT brakes the car to a stop, then out
    await drive(16);
    await g(`(window.__cb = ctx.streets.canBail, ctx.streets.canBail = () => false, true)`);
    await keep(16);
    b = await btn();
    t.check("touch, fast with no dive: GET OUT still shows", b.ok && /GET OUT/.test(b.label), JSON.stringify(b));
    await press();
    await outOk("touch, fast with no dive: braked, then out");
    await g(`(ctx.streets.canBail = window.__cb, true)`);
    // 5. wanted (a chase) and slow: the dive — the chase's own rules (a warrant), never a free walk-away
    await drive(1.2);
    if (await g(`!!(ctx.law && ctx.law.startChase)`)) {
      await g(`(ctx.law.hold(0), ctx.law.startChase("test", { heat: 2 }), true)`);
      await t.frames(3);
      b = await btn();
      t.check("touch, wanted + slow: the button shows JUMP OUT", b.ok && /JUMP OUT/.test(b.label), JSON.stringify(b) + " chasing=" + await g(`ctx.law.chasing`));
      await press();
      await outOk("touch, wanted: out (the dive)");
      await g(`(ctx.law.clearHeat && ctx.law.clearHeat(""), ctx.law.hold(99999), true)`);
    }
    // 6. a phone call at the wheel: still a way out
    await drive(0);
    if (await g(`!!(ctx.phone && ctx.phone.call)`)) {
      await g(`(ctx.phone.call({ from: "IMA", always: true, noTurn: true, lines: ["Where are you?"], talk: 30 }), true)`);
      await t.frames(4);
      b = await btn();
      t.check("touch, a call on: GET OUT shows", b.ok, JSON.stringify(b) + " busy=" + await g(`ctx.phone.busy()`));
      await press();
      await outOk("touch, a call on: out");
      await g(`(ctx.phone.busy() && ctx.phone.hangUp(true), true)`);
    }
    // 7. a passenger in a friend's car: NOT this button (openworld's 🚪 HOP OUT is the way out there)
    await drive(0);
    await g(`(ctx.openworld && (window.__rd = Object.getOwnPropertyDescriptor(ctx.openworld, "riding"), Object.defineProperty(ctx.openworld, "riding", { get: () => "friend", configurable: true })), true)`);
    await t.frames(2);
    t.check("a passenger: the driver's exit stays off (openworld's HOP OUT is hers)", !(await btn()).ok && await g(`ctx.foot.exitMode === null`));
    await g(`(ctx.openworld && window.__rd && Object.defineProperty(ctx.openworld, "riding", window.__rd), true)`);
    // 8. a jacked car: stopped → GET OUT, the car stays a jacked car left behind
    await drive(0);
    await g(`ctx.foot.start("parked")`);
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot for the jack", 30000);
    await g(`(() => { const F = ctx.foot.debug.F; ctx.traffic.cars.filter(c => !c.data.footStub).forEach(c => ctx.traffic.remove(c));
      const c = ctx.traffic.add("sedan", F.s + 12, 1.75, 1, 0); c.want = 0; c.base = 0;
      const p = ctx.world.road.point(c.s + 2.6, 1.75 - 1.8, {}); F.pos.set(p.x, 0, p.z); window.__jk = c; return true; })()`);
    await t.frames(3);
    if (await g(`ctx.streets.carjack(window.__jk)`) && await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.streets.jacking`, "jacked: driving it", 30000)) {
      await keep(0); await t.frames(4);
      b = await btn();
      t.check("a jacked car, stopped: GET OUT shows", b.ok && /GET OUT/.test(b.label) && await g(`!!ctx.streets.ride`), JSON.stringify(b));
      await press();
      await outOk("a jacked car: out");
    }
    // 9. the steamroller (it had no hop-off of its own)
    await drive(0);
    if (await g(`!!(ctx.roadevents && ctx.roadevents.commandeer)`)) {
      await g(`(ctx.roadevents.commandeer(), true)`);
      if (await t.until(`__lulu3d.ctx.roadevents.vehicle === "steamroller"`, "on the steamroller", 20000)) {
        await t.frames(3);
        b = await btn();
        t.check("the steamroller: GET OUT shows", b.ok && /GET OUT/.test(b.label), JSON.stringify(b));
        await press();
        await outOk("the steamroller: out");
        t.check("…and the roller is hers no more", await g(`ctx.roadevents.vehicle === null`));
      }
    }
    // 10. the Parking Challenge mid-level: the way out ends the run (the pause menu's way), then she's out on the lot
    await drive(0);
    await g(`ctx.exits && ctx.exits.debug && ctx.exits.debug.restAhead ? ctx.exits.debug.restAhead(320) : 0`);
    if (await g(`!!(ctx.parking && ctx.parking.debug && ctx.parking.quit)`) && await t.until(`__lulu3d.ctx.parking.debug.courses().length > 0`, "a parking course", 30000)) {
      await g(`ctx.parking.debug.toBox()`);
      if (await t.until(`__lulu3d.state === "parking" && __lulu3d.ctx.parking.phase === "drive"`, "a parking level", 30000)) {
        await t.frames(3);
        b = await btn();
        t.check("the Parking Challenge, mid-level: GET OUT shows", b.ok && /GET OUT/.test(b.label), JSON.stringify(b));
        await press();
        await outOk("the Parking Challenge: the run ends and she's out");
        t.check("…the run is over", await g(`!ctx.parking.active`));
      }
    }
    // the layouts: phone upright too
    await drive(0);
    await t.page.setViewportSize({ width: 390, height: 844 });
    await touch();
    b = await btn();
    t.check("phone upright: GET OUT on screen, not covered", b.ok, JSON.stringify(b));
    await t.shot("upright");
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(2);

    // ══ keys: HOLD E ══
    await t.page.keyboard.press("KeyH"); await t.frames(2);       // (a key press: the keyboard is the device now)
    await drive(0);
    await t.frames(55);
    const pk = await prompt();
    t.check("keys, stopped mid-lane: the prompt says hold E · Get out", /hold E/.test(pk) && /Get out/.test(pk), pk);
    t.check("…and the touch button is not shown to keys", !(await btn()).ok);
    await t.page.keyboard.down("KeyE"); await t.frames(20); await t.page.keyboard.up("KeyE");
    await outOk("keys, stopped: hold E → out");
    await drive(8);
    await keep(8);
    await t.page.keyboard.down("KeyE"); await t.frames(20); await t.page.keyboard.up("KeyE");
    if (await outOk("keys, 8 m/s: hold E → out")) t.check("…the dive", await g(`ctx.foot.debug.F.reason === "bailout"`));

    // ══ a pad: HOLD △ / Y (a tap is the camera; ✕ is the gas and does nothing to the door mid-street) ══
    await t.tap(5); await t.frames(2);
    await drive(0);
    await t.frames(55);
    const pp = await prompt();
    t.check("pad, stopped mid-lane: the prompt says hold Y · Get out", /hold Y/.test(pp) && /Get out/.test(pp), pp);
    await t.tap(0); await t.frames(4);
    t.check("pad: ✕ (the gas) mid-street doesn't get her out", await st() === "playing");
    await drive(0);
    const cam0 = await g(`ctx.cam ? ctx.cam.mode : 0`);
    await t.hold(3, 1); await t.frames(20); await t.hold(3, 0);
    if (await outOk("pad, stopped: hold △ → out")) t.check("…the camera is where it was (the hold isn't a camera change)", await g(`ctx.cam ? ctx.cam.mode : 0`) === cam0);
    await drive(18);
    await keep(18);
    await t.hold(3, 1); await t.frames(20); await t.hold(3, 0);
    if (await outOk("pad, 18 m/s: hold △ → out")) t.check("…the dive", await g(`ctx.foot.debug.F.reason === "bailout"`));
    t.check("the button guide names the way out", await t.L(`import("./js/core/screens.js").then(() => true)`) && await t.L(`import("./js/input.js").then(m => m.glyphSet("ps").bail === "hold △" && m.glyphSet("keyboard").bail === "hold E")`));
  },
};
