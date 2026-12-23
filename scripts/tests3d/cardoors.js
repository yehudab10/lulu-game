// 🚪 CAR DOORS (ci/cardoors; the owner 2026-12-04: "Anything that doesn't have animation should be added") — getting into
// and out of her convertible goes through its door (features/cardoors + foot's get-in / get-out), on the phone level:
//   OUT        stopped on the shoulder → ✋ get out: the door swings open, she steps out on a side that's clear (the
//              driver's; the passenger's when a car is coming down the driver's side), it shuts behind her; she's
//              walking as fast as before (≤ 0.75 s); nothing left open
//   IN         beside the car → ✋: she walks to the door, it opens, she steps in and sits (≤ 1 s), steering is hers at
//              once, the door shuts behind her on the car she drives; nothing left open
//   HURRY      the run button held: the 0.42 s hop (no slower than today), over the door
//   SKIP       a second ✋ mid-way puts her straight in the seat
//   BUDGET     a shut door costs nothing: the car's meshes + draw ranges are what they were before any door moved
//   SHARED     what other players get: her foot code says 8 (into / out of a car) while she goes through the door
//   LOW        no door (the quick hop)
module.exports = {
  name: "cardoors",
  viewport: { width: 960, height: 540 },
  query: "&enable=foot",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(ctx.law.hold(9999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    t.check("MEDIUM: the phone graphics level", await g(`ctx.gfx.tier`) === "medium", await g(`ctx.gfx.tier`));
    t.check("ctx.carDoors is there", await g(`!!ctx.carDoors && typeof ctx.carDoors.swing === "function"`));
    // a log of her foot code (what other players receive) + the seated events
    await t.L(`import("./js/core/ctx.js").then(m => { const W = window.__cd = { codes: new Set(), seated: [], getin: [] };
      m.hook("hud", () => { if (m.ctx.foot && m.ctx.foot.active) W.codes.add(m.ctx.foot.animCode); const F = m.ctx.foot && m.ctx.foot.debug.F; if (F && F.phase === "walk" && W.walkT == null) W.walkT = +F.t.toFixed(2); });
      m.on("foot:seated", e => W.seated.push(e)); m.on("foot:getin", e => W.getin.push(e)); })`);
    const park = async (d = 8.0) => {
      await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 40, p = r.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.cam.snap(); return true; })()`);
      await t.frames(20);
    };
    // the car's meshes + what each draws (a shut door must leave exactly this)
    const sig = obj => g(`(() => { const o = ${obj}; let n = 0, s = ""; const shown = m => { for (let x = m; x && x !== o.parent; x = x.parent) if (!x.visible) return false; return true; }; o.traverse(m => { if (m.isMesh && shown(m)) { n++; s += (m.geometry.userData.doorView ? "V" : "") + m.geometry.drawRange.count + ","; } }); return n + ":" + s.length + ":" + s.replace(/[^V]/g, "").length; })()`);

    // ── OUT ──
    await park(8.0);
    await g(`(window.__cd.codes.clear(), window.__cd.walkT = null, ctx.foot.start("droveOff"), true)`);
    const out0 = await g(`(() => { const F = ctx.foot.debug.F; return { door: !!F.getout, side: F.getout ? F.getout.side : 0 }; })()`);
    t.check("OUT: she gets out through a door", out0.door, JSON.stringify(out0));
    t.check("OUT: the driver's side (nothing coming)", out0.side === 1, String(out0.side));
    await t.frames(5);
        await t.frames(3);
    t.check("OUT: the door swings open", await g(`ctx.carDoors.angle(ctx.foot.debug.F.car.stub.obj, 1) > 0.5`), String(await g(`ctx.carDoors.angle(ctx.foot.debug.F.car.stub.obj, 1)`)));
    await t.shot("out-open");
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "she's walking", 6000);
    const walkAt = await g(`window.__cd.walkT`);      // (the step she began to walk: asked for afterwards, a busy machine had played three more)
    t.check("OUT: walking as fast as before (≤ 0.75 s)", walkAt > 0 && walkAt <= 0.75, String(walkAt));
    const stand = await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub, dx = F.pos.x - c.x, dz = F.pos.z - c.z, lx = dx * Math.cos(c.h) - dz * Math.sin(c.h);
      return { d: +Math.hypot(dx, dz).toFixed(2), lx: +lx.toFixed(2), why: ctx.unstuck.normal(F.pos.x, F.pos.z, "foot", { ignore: c }) }; })()`);
    t.check("OUT: she stands beside the car on the driver's side, on clear ground", stand.lx > 1.0 && stand.d < 2.2 && !stand.why, JSON.stringify(stand));
    await t.frames(25);
    t.check("OUT: the door shut behind her", await g(`!ctx.carDoors.open(ctx.foot.debug.F.car.stub.obj)`));
    t.check("OUT: …and the car draws as before (no door pieces, the whole body)", (await sig(`ctx.foot.debug.F.car.stub.obj`)).endsWith(":0") && await g(`(() => { let n = 0; ctx.foot.debug.F.car.stub.obj.traverse(o => { if (/^CarDoor_/.test(o.name) && o.visible) n++; }); return n === 0; })()`), await sig(`ctx.foot.debug.F.car.stub.obj`));
    t.check("SHARED: other players got 'into / out of a car' (8) while she stepped out", await t.L(`window.__cd.codes.has(8)`), JSON.stringify(await t.L(`[...window.__cd.codes]`)));

    // ── IN ──
    await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.2, 0.05, c.z - Math.sin(c.h) * 2.2); F.vel.set(0, 0, 0); return true; })()`);
    await t.frames(4);
    t.check("IN: ✋ offers her car", /GET BACK IN/.test(await g(`(ctx.foot.debug.interactables() || {}).label || ""`)));
    await g(`(window.__cd.codes.clear(), window.__cd.seated.length = 0, true)`);
    await t.tap(0);
    const gi = await g(`(() => { const G = ctx.foot.debug.F && ctx.foot.debug.F.getin; return G ? { door: !!G.door, hurry: G.hurry } : null; })()`);
    t.check("IN: through the door (not hurried)", gi && gi.door && !gi.hurry, JSON.stringify(gi));
    let maxK = 0;
    for (let i = 0; i < 12; i++) { await t.frames(2); maxK = Math.max(maxK, await g(`(() => { const F = ctx.foot.debug.F; return F && F.car ? ctx.carDoors.angle(F.car.stub.obj, 1) : 0; })()`)); if (await g(`L3.state === "playing"`)) break; }
    t.check("IN: the door swung open as she reached it", maxK > 0.6, maxK.toFixed(2));
    await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she's driving", 4000);
    const se = await t.L(`window.__cd.seated[0] || null`);
    t.check("IN: seated in about a second (≤ 1.0 s)", se && se.door && se.secs <= 1.0, JSON.stringify(se));
    t.check("SHARED: her foot code said 8 while she got in", await t.L(`window.__cd.codes.has(8)`), JSON.stringify(await t.L(`[...window.__cd.codes]`)));
    t.check("IN: the door of the car she drives is shutting behind her", await g(`ctx.carDoors.angle(ctx.car.model, 1) > 0.1 || ctx.carDoors.open(ctx.car.model)`), String(await g(`ctx.carDoors.angle(ctx.car.model, 1)`)));
    await t.shot("in-seated");
    // steering is hers at once
    await t.stick(-1, 0); await t.hold(7, 1);
    await t.frames(12);
    await t.hold(7, 0); await t.stick(0, 0);
    t.check("IN: she can drive the moment she's seated", await g(`ctx.car.speed > 0.5`), String(await g(`ctx.car.speed.toFixed(2)`)));
    await t.frames(20);
    t.check("IN: nothing left open", await g(`!ctx.carDoors.open(ctx.car.model) && ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));

    // ── HURRY (the run button held) ──
    await park(8.0);
    await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 6000);
    await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.2, 0.05, c.z - Math.sin(c.h) * 2.2); F.vel.set(0, 0, 0); return true; })()`);
    await t.frames(4);
    await g(`(window.__cd.seated.length = 0, true)`);
    await t.hold(5, 1);                 // (RB: the run button on a pad)
    await t.frames(2);
    await t.tap(0);
    await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she's in (hurried)", 4000);
    await t.hold(5, 0);
    const hs = await t.L(`window.__cd.seated[0] || null`);
    t.check("HURRY: the hop — no slower than today's 0.42 s", hs && hs.hurry && hs.secs <= 0.45, JSON.stringify(hs));

    // ── SKIP (a second ✋) ──
    await park(8.0);
    await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 6000);
    await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.2, 0.05, c.z - Math.sin(c.h) * 2.2); F.vel.set(0, 0, 0); return true; })()`);
    await t.frames(4);
    await g(`(window.__cd.seated.length = 0, true)`);
    await t.tap(0);
    await t.frames(2);
    await t.tap(0);
    await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she's in (skipped)", 4000);
    const ss = await t.L(`window.__cd.seated[0] || null`);
    t.check("SKIP: a second ✋ seats her at once", ss && !ss.hurry && ss.secs < 0.4, JSON.stringify(ss));
    await t.frames(20);
    t.check("SKIP: nothing left open", await g(`ctx.carDoors.debug.live.size === 0`));

    // ── OUT on the traffic side: a car coming down the driver's side → the passenger's door ──
    await park(5.6);
    await g(`(() => { ctx.traffic.config.enabled = true; const c = ctx.traffic.add("sedan", ctx.car.s - 25, 2.0, 1, 14, {}); c.speed = 14; return !!c; })()`).catch(e => String(e));
    const side2 = await g(`(() => { ctx.foot.start("droveOff"); const F = ctx.foot.debug.F; return F.getout ? F.getout.side : 0; })()`);
    t.check("OUT: a car coming on the driver's side → out of the passenger's door", side2 === -1, String(side2));
    await g(`(ctx.traffic.clear(), ctx.traffic.config.enabled = false, true)`);
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 6000);
    await t.frames(25);
    t.check("OUT (passenger side): nothing left open", await g(`ctx.carDoors.debug.live.size === 0`));

    // ── LOW: no door (the quick hop) ──
    const low = await g(`(() => { const T = ctx.gfx.tier, o = ctx.foot.debug.F.car.stub.obj; ctx.gfx.tier = "low"; const r = ctx.carDoors.has(o, 1); ctx.gfx.tier = T; return { low: r, back: ctx.carDoors.has(o, 1) }; })()`);
    t.check("LOW: no door to swing (the quick hop instead); MEDIUM: the door", low.low === false && low.back === true, JSON.stringify(low));

    // ── BORROW: a hard-top standing at the kerb (its road build has no door) — its full build stands in for the beat ──
    await g(`(async () => { const { ensureModels, fullOf } = await import("./js/models.js"); await ensureModels(["sedan"]); await ensureModels([fullOf("sedan")]); return true; })()`);
    await t.frames(10);
    const bc = await g(`(() => { const F = ctx.foot.debug.F, s = F.s + 12, T = ctx.traffic; T.config.enabled = true;
      const c = T.add("sedan", s, 8.0, 1, 0, { ai: (dt, cc) => { cc.speed = 0; }, noNearMiss: true }); T.config.enabled = false;
      const p = ctx.world.road.point(s, 8.0, {}); c.free = true; c.x = p.x; c.z = p.z; c.h = p.h; T.place(c, 0);
      F.pos.set(c.x + Math.cos(c.h) * 2.2, 0.05, c.z - Math.sin(c.h) * 2.2); F.vel.set(0, 0, 0);
      window.__bc = c; return { ok: !!c.obj, door: ctx.carDoors.has(c.obj, 1) }; })()`);
    t.check("BORROW: the sedan's road build has no door of its own", bc.ok && !bc.door, JSON.stringify(bc));
    await t.frames(4);
    await g(`(window.__cd.seated.length = 0, (() => { const c = window.__bc; ctx.foot.hopInto({ vtype: "car", key: "sedan", colors: null, x: c.x, z: c.z, h: c.h, how: "car" }, { before() { ctx.traffic.remove(c); } }); return true; })())`);
    const bg = await g(`(() => { const G = ctx.foot.debug.F && ctx.foot.debug.F.getin; return G ? { door: !!G.door, dressed: !!G.dressed } : null; })()`);
    t.check("BORROW: she goes in through a real door (its full build stands in)", bg && bg.door && bg.dressed, JSON.stringify(bg));
    let bk = 0;
    for (let i = 0; i < 12; i++) { await t.frames(2); bk = Math.max(bk, await g(`window.__bc && ctx.foot.active ? ctx.carDoors.angle(window.__bc.obj, 1) : 0`)); if (await g(`L3.state === "playing"`)) break; }
    t.check("BORROW: its door swung open", bk > 0.6, bk.toFixed(2));
    await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she's driving the sedan", 4000);
    const bs = await t.L(`window.__cd.seated[0] || null`);
    t.check("BORROW: seated in about a second", bs && bs.door && bs.secs <= 1.0, JSON.stringify(bs));
    t.check("BORROW: the road car went back as it was (no stand-in left on it)", await g(`!window.__bc.obj.getObjectByName("CarDoorsFull")`));
    t.check("BORROW: the sedan she drives shuts its door behind her", await g(`(() => { const o = ctx.foot.shellObj || null; return !o || ctx.carDoors.open(o) || ctx.carDoors.angle(o, 1) > 0; })()`));
    await t.frames(20);
    t.check("BORROW: nothing left open", await g(`ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));
    await park(8.0);
    await g(`(ctx.foot.start("droveOff"), true)`);
    t.check("BORROW: out of the sedan through its door too", await g(`!!(ctx.foot.debug.F.getout)`));
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 6000);
    await t.frames(25);
    t.check("BORROW: …its door shut and the parked sedan is its road build again", await g(`ctx.carDoors.debug.live.size === 0 && !ctx.foot.debug.F.car.stub.obj.getObjectByName("CarDoorsFull")`));

    // ── FARES (hustle/rider.js: cab fares, the crew): her passenger door opens for them, they step in, it shuts after;
    //    out the same way. The car must be hers and stopped (she's driving here, after the BORROW above: her own again) ──
    await g(`(ctx.foot.active ? ctx.foot.hopInto({ own: true, x: ctx.foot.debug.F.car.stub.x, z: ctx.foot.debug.F.car.stub.z, h: ctx.foot.debug.F.car.stub.h }) : 0, true)`);
    await t.until(`__lulu3d.state === "playing"`, "driving for the fares", 4000);
    await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, true)`);
    await t.frames(20);
    const fd = await t.L(`Promise.all([import("./js/features/hustle/rider.js"), import("three")]).then(([R, T]) => { const c = __lulu3d.ctx, o = new T.Group(); o.add(new T.Mesh(new T.BoxGeometry(0.4, 1.6, 0.3), new T.MeshBasicMaterial()));
      const h = c.car.h, x = c.car.pos.x - Math.cos(h) * 2.4, z = c.car.pos.z + Math.sin(h) * 2.4; o.position.set(x, 0, z);
      const P = window.__fare = { obj: o, update() {}, face() {} }; window.__R = R; R.boardRider(P, { dur: 1.0 }); return { has: c.carDoors.has(c.car.model, -1), x, z }; })`);
    t.check("FARES: her car has a passenger door (MEDIUM)", fd.has, JSON.stringify(fd));
    t.check("FARES: a fare getting in opens her passenger door", await t.until(`__lulu3d.ctx.carDoors.angle(__lulu3d.ctx.car.model, -1) > 0.6`, "the fare's door opens", 3000));
    await t.frames(40);
    t.check("FARES: …and it shuts after them", await g(`ctx.carDoors.angle(ctx.car.model, -1) === 0`), String(await g(`ctx.carDoors.angle(ctx.car.model, -1)`)));
    await t.L(`(() => { const c = __lulu3d.ctx, h = c.car.h; window.__R.unboardRider(window.__fare, c.car.pos.x - Math.cos(h) * 2.6, c.car.pos.z + Math.sin(h) * 2.6, { linger: 0.3 }); return true; })()`);
    t.check("FARES: getting out, the door swings open", await t.until(`__lulu3d.ctx.carDoors.angle(__lulu3d.ctx.car.model, -1) > 0.6`, "the fare's door opens to get out", 3000));
    await t.frames(40);
    t.check("FARES: …and shuts behind them, nothing left open", await g(`ctx.carDoors.angle(ctx.car.model, -1) === 0 && ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));
    await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again (fares)", 6000);

    // ── THE SIGN: a speech bubble over her head never covers the road sign at the top (ci/exitsign) — nudged down under it ──
    // (pinned to the world point that projects just under the sign: without the nudge its body would sit right on the sign)
    await t.L(`Promise.all([import("./js/features/foot/bubbles.js"), import("three"), import("./js/core/ctx.js")]).then(([m, T, C]) => { const c = __lulu3d.ctx, at = window.__bubAt = new T.Vector3();
      const pin = () => { const S = document.getElementById("tripLabel").getBoundingClientRect(), cam = c.camera; cam.updateMatrixWorld();
        const nx = ((S.left + S.right) / 2 / innerWidth) * 2 - 1, ny = -((S.bottom + 18) / innerHeight) * 2 + 1;
        const p = new T.Vector3(nx, ny, 0.5).unproject(cam), d = p.sub(cam.position).normalize(); at.copy(cam.position).add(d.multiplyScalar(12)); };
      pin(); C.hook("hud", pin, 1000); m.clearBubbles(); const b = m.bubble(at, "Pulled over. Time to find a BETTER ride.", 6, { y: 0 }); b.el.classList.remove("calm-off"); })`);
    await t.frames(8);
    const ov = await t.L(`(() => { const s = document.getElementById("tripLabel"), bs = [...document.querySelectorAll("#footBubbles .fbub")].filter(e => e.style.display !== "none" && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0);
      if (!s || !s.offsetParent || !bs.length) return { skip: true, sign: !!(s && s.offsetParent), n: bs.length };
      const S = s.getBoundingClientRect(); return { hit: bs.some(e => { const r = e.getBoundingClientRect(); return r.left < S.right && r.right > S.left && r.top < S.bottom && r.bottom > S.top; }), S: [S.left, S.top, S.right, S.bottom].map(Math.round), B: bs.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }) }; })()`);
    t.check("THE SIGN: a bubble high over her head sits under the road sign, never on it", !ov.hit && !ov.skip, JSON.stringify(ov));

    // ── PASSENGER: a friend's car (features/together's 🚗 RIDE WITH) — its passenger door opens for her and swings shut behind
    //    her (it's their car: it stays on the road as it is, never snapped shut); from the driver's side it's still the hop ──
    const fr = await t.L(`import("./js/models.js").then(async M => { await M.ensureModels(["luluCarLite"]); const c = __lulu3d.ctx, F = c.foot.debug.F;
      const r = c.world.road, s = c.car.s + 70, p = r.point(s, 4.0, {}); const o = M.cloneWithColors(M.models.luluCarLite, null); o.position.set(p.x, 0, p.z); o.rotation.y = p.h; c.scene.add(o);
      const lx = -2.2, lz = -1.6, x = p.x + lx * Math.cos(p.h) + lz * Math.sin(p.h), z = p.z - lx * Math.sin(p.h) + lz * Math.cos(p.h);
      F.pos.x = x; F.pos.z = z; F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0, z); window.__fr = { o, x: p.x, z: p.z, h: p.h }; return c.carDoors.has(o, -1); })`);
    t.check("PASSENGER: a friend's convertible has a passenger door (MEDIUM)", fr === true, String(fr));
    await t.frames(3);
    await g(`(window.__cd.seated.length = 0, window.__cd.getin.length = 0, (() => { const f = window.__fr; ctx.foot.hopInto({ own: true, x: f.x, z: f.z, h: f.h, seat: "passenger" }, { door: f.o }); return true; })())`);
    const pg = await g(`window.__cd.getin[0] || null`);
    t.check("PASSENGER: in through her friend's passenger door", !!pg && pg.door && pg.side === -1, JSON.stringify(pg));
    const pk = await t.until(`__lulu3d.ctx.carDoors.angle(window.__fr.o, -1) > 0.6`, "the passenger door swings open", 3000);
    t.check("PASSENGER: …it swung open", pk);
    await t.until(`window.__cd.seated.length > 0`, "seated", 4000);
    const ps = await g(`({ s: window.__cd.seated[0] || null, a: +ctx.carDoors.angle(window.__fr.o, -1).toFixed(2) })`);
    t.check("PASSENGER: seated in ≤ 1 s, and their door is still swinging shut (not snapped)", !!ps.s && ps.s.door && ps.s.secs <= 1.0 && ps.a > 0.05, JSON.stringify(ps));
    await t.frames(20);
    t.check("PASSENGER: …their door shut, nothing left open", await g(`ctx.carDoors.angle(window.__fr.o, -1) === 0 && ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));
    await g(`(ctx.scene.remove(window.__fr.o), true)`);

  },
};
