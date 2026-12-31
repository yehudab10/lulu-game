// 🐈🛥️ HER PET ON THE YACHT (the owner, on an iPad: "my pet cat isn't on the yacht, but it did show up when I went inside"): outdoors a pet stood at
// height 0 wherever she was, so on a ship it stood in the sea under the deck. She walks aboard with a cat, over the plank, up to every deck, into the
// cabin and out, down again and home: it stands ON each deck, never in the pool or past a rail, and is with her everywhere. Then a rocket-quick dog,
// the ball that stays aboard, the wheel out at sea, the red steps' kind of floor, the pier's rail; and what it costs a frame.
// Pieces: YP_ONLY=walk,dog,sea,plain · pictures: --shots
const pet = (sp, look) => ({ list: [{ id: "p1", sp, look, name: 3, mood: 80, wear: {}, tricks: [], learn: { reps: 0, day: "" }, day: "", pets: 0, plays: 0 }], active: "p1", seq: 1, bag: {}, own: ["ball"], ima: "", v: 1 });
module.exports = {
  name: "yachtpet", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors,yacht,highlife,pets,animals",
  save2d: { totalCoins: 260000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true }, pets: pet("cat", "tabby") } },
  async run(t) {
    const g = t.game, Y = "ctx.yacht.debug", W = "ctx.pets.world.W", shots = process.argv.includes("--shots"), only = process.env.YP_ONLY, part = p => !only || only.split(",").includes(p);
    const her = () => g(`${Y}.her()`), cat = () => g(`(() => { const c = ${W}.comp; if (!c) return null; const v = c.group.getWorldPosition(c.group.position.clone()); return { u: +(v.x - ${Y}.WX).toFixed(2), v: +(v.z - ${Y}.WZ).toFixed(2), y: +v.y.toFixed(2), seen: c.group.visible && c.group.parent === ctx.scene, d: +Math.hypot(c.x - ctx.foot.pos.x, c.z - ctx.foot.pos.z).toFixed(2) }; })()`);
    const go = async (u, v, what, near = 0.45, max = 260) => { let p = null; for (let i = 0; i < max; i++) { p = await her(); if (!p) break; const a = u - p.u, b = v - p.v, l = Math.hypot(a, b); if (l < near) { await t.stick(0, 0); await t.frames(3); return her(); } const k = l < 1.4 ? 0.5 : 1; await g(`(ctx.cam.free.yaw = Math.PI / 2, true)`); await t.stick(b / l * k, -a / l * k); await t.frames(2); } await t.stick(0, 0); t.check(what, false, JSON.stringify({ u, v, p })); return null; };
    /** It is beside her, on the deck at height y (metres), within a few seconds. */
    const beside = async (what, y) => { await t.stick(0, 0); const ok = await t.until(`(() => { const L = __lulu3d.ctx, c = L.pets.world.W.comp, f = L.foot.pos; return !!c && c.group.visible && c.group.parent === L.scene && Math.abs(c.y - ${y}) < 0.12 && Math.hypot(c.x - f.x, c.z - f.z) < 2.6; })()`, what, 9000); t.check(what, ok, ok ? "" : JSON.stringify({ cat: await cat(), her: await her() })); return ok; };
    /** Every frame from here on: is it standing on something, at that height (to half a metre: it hops down off a stair's side in three frames), seen? → what() reads and clears it. */
    const watch = () => g(`(async () => { const D = await import("./js/features/yacht/decks.js"), S = window.__w = { n: 0, bad: [], hid: 0, far: 0, off: false }; const f = () => { if (S.off || window.__w !== S) return; requestAnimationFrame(f); const L = ctx, c = ${W}.comp, B = ${Y}.B, F = L.foot; if (!c || !B.R || L.state !== "footRun" || B.away || !F.pos) return; S.n++; if (!c.group.visible || c.group.parent !== L.scene) S.hid++; const u = c.x - ${Y}.WX, v = c.z - ${Y}.WZ, hu = F.pos.x - ${Y}.WX; if (hu < -5) return; const y = c.group.position.y, h = u < -9 ? 0 : D.floorAt(B.R, u, v, y + 0.3); if (u > -5.9 && (h == null || Math.abs(h - y) > 0.55 || !D.ok(B.R, u, v, h))) { if (S.bad.length < 6) S.bad.push([+u.toFixed(2), +v.toFixed(2), +y.toFixed(2), h, +hu.toFixed(1)]); S.badN = (S.badN || 0) + 1; } S.far = Math.max(S.far, Math.hypot(c.x - F.pos.x, c.z - F.pos.z)); }; f(); return true; })()`);
    const what = async (name, far = 9) => { const s = await g(`(s => (s.off = true, { n: s.n, bad: s.bad, badN: s.badN || 0, hid: s.hid, far: +s.far.toFixed(1), g: ctx.pets.world.ground && ctx.pets.world.ground() }))(window.__w)`); t.check(`${name}: on a deck in every frame (never in the sea, the pool, a rail, a stair)`, s.n > 20 && !s.badN, JSON.stringify(s)); t.check(`${name}: never gone, never far`, !s.hid && s.far < far, JSON.stringify(s)); return s; };
    /** A picture of the two of them, from the side. */
    const see = async n => { if (!shots) return; const c = await cat(), p = await her(), l = Math.hypot(p.u - c.u, p.v - c.v) || 1, k = (c.u - p.u) > 0 ? 1 : -1, u = (c.u * 2 + p.u) / 3, v = (c.v * 2 + p.v) / 3, y = p.y + 0.6, from = [u + (p.v - c.v) / l * 3.3 * k, p.y + 1.7, v - (p.u - c.u) / l * 3.3 * k]; await g(`(window.__cin = [${JSON.stringify(from)}, [${u}, ${y}, ${v}], 50], true)`); await t.frames(8); await t.shot(n); await g(`(window.__cin = null, true)`); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), ${Y}.FORCE.holy = false, true)`);
    await g(`(window.__go = null, ctx.coney.go("pier").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && __lulu3d.${Y}.B.ship && __lulu3d.ctx.foot.phase === "walk"`, "on the pier, a ship at the berth", 60000)) return;
    await g(`(ctx.foot.addFrame(() => window.__cin ? { from: window.__v(window.__cin[0]), look: window.__v(window.__cin[1]), fov: window.__cin[2], rate: 60 } : null), window.__v = a => { const v = ctx.camera.position.clone(); v.set(${Y}.WX + a[0], a[1], ${Y}.WZ + a[2]); return v; }, true)`);
    if (part("walk")) {
      await g(`(${Y}.put(-13, 1.5, 0, Math.PI / 2), true)`); await t.frames(10); if (!await beside("on the pier the cat is by her", 0.08)) t.check("(the cat)", false, JSON.stringify(await cat()));
      await watch(); await go(-9.4, 0, "to the plank"); await go(-6, 0, "up the plank"); if (shots) await t.shot("plank"); await go(1.6, 0, "down to the platform"); await beside("over the plank, on the stern platform", 0.6); await what("over the plank");
      await watch(); await go(1.9, 5.2, "to the stern stairs"); await go(7.4, 5.2, "up to the main deck"); await beside("up the stern stairs, on the main deck", 2.4); if (shots) await t.shot("main"); await go(11, 5.3, "past the sunbeds"); await go(11.6, 2.4, "to the pool"); await go(15.0, 2.0, "along it"); await go(15.0, -1.8, "round it"); await beside("round the pool", 2.4); await what("the main deck");
      await see("cat-main");
      await watch(); await go(14.6, 3.85, "to the stairs"); await go(21.0, 3.85, "up to the second deck"); await beside("up the stairs, on the second deck", 5.2); await what("the second deck");
      await see("cat-upper");
      await watch(); await go(20.9, -3.85, "across it"); await go(27.6, -3.85, "up to the wheel's deck"); await go(31.0, -0.6, "to the wheel"); await beside("up by the wheel", 8); await what("the wheel's deck");
      await see("cat-wheel");
      // petting it up there: she goes down to it, on the deck
      await g(`(ctx.pets.world.doPet(ctx.pets.world.activeRaw()), true)`); await t.frames(20); t.check("✋ she strokes it up there, both at the deck's height", await g(`ctx.foot.obj.position.y > 7.8 && ${W}.comp.y > 7.8`), JSON.stringify([await g(`ctx.foot.obj.position.y`), await cat()])); if (shots) await t.shot("stroke"); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "up again", 6000); await t.frames(6);
      // …and all the way down again
      await watch(); await go(27.4, -3.85, "to the stair"); await go(20.9, -3.85, "down"); await beside("down on the second deck", 5.2); await go(20.8, 3.85, "to the other stair"); await go(14.4, 3.85, "down to the main deck"); await beside("down on the main deck", 2.4); await what("down the stairs");
      // the side deck to the bow: 0.9 m wide
      await g(`(${Y}.put(19, -5.7, 2.4, Math.PI / 2), true)`); await t.frames(12); await beside("put on the side deck", 2.4); await watch(); await go(60, -4.4, "along the side to the bow", 0.8, 500); await beside("on the bow", 2.4); await what("along the side to the bow"); await see("cat-bow");
      // the cabin
      await g(`(${Y}.put(18.6, 0, 2.4, Math.PI / 2), true)`); await t.frames(20); await t.tap(0);
      if (await t.until(`__lulu3d.${Y}.HERE.rt && __lulu3d.${Y}.HERE.rt.ready && __lulu3d.ctx.state === "interior"`, "inside", 20000)) { await t.frames(20); t.check("inside it's with her", await g(`${W}.where === "room" && ${W}.comp.group.visible`)); await g(`(${Y}.HERE.rt.leave(), true)`); await t.until(`__lulu3d.ctx.state === "footRun"`, "out again", 20000); await t.frames(3); await watch(); await t.frames(30); await what("the first second out of the cabin", 5); await beside("out of the cabin with her", 2.4); if (shots) await t.shot("out"); }
      // and home over the plank
      await g(`(${Y}.put(1.2, 0, 0.6, -Math.PI / 2), true)`); await t.frames(12); await beside("on the platform", 0.6); await watch(); await go(-12, 0, "back over the plank"); await beside("on the pier again", 0.08); await what("home over the plank");
      // the pier's rail: she stands at it, the cat stays on the boards
      await go(-7.2, 9, "to the pier's rail"); await t.stick(1, 0); await t.frames(6); await t.stick(0, 0); await t.frames(60); { const c = await cat(); t.check("at the pier's rail it stays on the boards", c.u < -6.2 && c.u > -17.8 && Math.abs(c.y - 0.08) < 0.03, JSON.stringify(c)); }
    }
    if (part("dog")) {
      await g(`(ctx.pets.adopt("dog", { look: "goofy", free: true }), ctx.pets.setActive && ctx.pets.setActive(ctx.pets.mine().slice(-1)[0].id), true)`); await g(`(${Y}.put(10.6, -4.6, 2.4, -Math.PI / 2), true)`);
      if (await t.until(`__lulu3d.ctx.pets.world.W.comp && __lulu3d.ctx.pets.world.W.comp.sp === "dog"`, "the dog comes along", 6000)) {
        await t.frames(10); await beside("a dog, too", 2.4); await watch(); await g(`(ctx.foot.debug.F.h = 0.2, ctx.foot.debug.F.lulu.obj.rotation.y = -Math.PI / 2, ctx.pets.world.throwBall(ctx.pets.world.activeRaw()), true)`); await t.until(`!__lulu3d.${W}.fetch`, "it brings the ball back", 30000); await what("the ball on deck");
        // she runs: all the way up, and it keeps up
        await g(`(${Y}.put(12, 3.85, 2.4, Math.PI / 2), true)`); await t.frames(20); await watch(); await go(21.0, 3.85, "up"); await go(20.9, -3.85, "over"); await go(27.6, -3.85, "up"); await beside("the dog's up there with her", 8); await what("the dog, running"); await see("dog-wheel");
      }
      t.check("a parrot still rides her shoulder up here", await g(`(async () => { ctx.pets.adopt("parrot", { free: true }); const p = ctx.pets.mine().find(q => q.species === "parrot"); if (ctx.pets.setActive) ctx.pets.setActive(p.id); return !!p; })()`));
    }
    if (part("sea")) {
      await g(`(ctx.pets.setActive && ctx.pets.setActive("p1"), Object.assign(${Y}.S, { own: 0, name: "Gefilte Ship", paid: 240000, day: 1 }), ${Y}.refresh(), true)`); await t.frames(4); await g(`(${Y}.put(31.6, 0, 8, Math.PI / 2), true)`); await t.frames(20);
      const at = () => g(`(() => { const c = ${W}.comp, v = c.group.getWorldPosition(c.group.position.clone()); ${Y}.B.ship.updateWorldMatrix(true, false); ${Y}.B.ship.worldToLocal(v); return { u: +v.x.toFixed(2), v: +v.z.toFixed(2), y: +v.y.toFixed(2), vis: c.group.visible, wire: ctx.pets.wireNow() }; })()`);
      if (await g(`${Y}.cast()`)) { await t.frames(20); let p = await at(); t.check("she casts off: it sits by the wheel", Math.abs(p.y - 8) < 0.1 && p.u > 31 && p.u < 33.4 && p.vis, JSON.stringify(p)); await g(`(${Y}.SL.auto = true, true)`); await t.until(`__lulu3d.${Y}.SL.phase === "sail" && __lulu3d.${Y}.SL.pt > 6`, "out at sea", 40000); p = await at(); t.check("out at sea it sits there still", Math.abs(p.y - 8) < 0.1 && p.u > 31 && p.u < 33.4 && p.wire && p.wire[2] === 0, JSON.stringify(p)); if (shots) await t.shot("sea");
        await g(`(${Y}.SL.phase = "home", ${Y}.SL.pt = 0, true)`); await t.until(`!__lulu3d.${Y}.SL.on && __lulu3d.ctx.foot.phase === "walk"`, "home", 40000); await t.frames(10); await beside("back at the berth it's by her on the wheel's deck", 8); }
      else t.check("she casts off", false);
    }
    if (part("plain")) {
      // a plain raised floor (the red steps, the bank's porch, the rocket's yard are these): four steps of 0.3 m on the boardwalk
      await g(`(async () => { await ctx.coney.go("boardwalk"); return true; })()`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on the boardwalk", 30000);
      const p0 = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`); await g(`(window.__un = ctx.foot.addFloor((x, z) => { const a = x - ${p0.x} - 2, b = Math.abs(z - ${p0.z}); return a < 0 || b > 3 || a > 8 ? 0 : Math.min(4, Math.floor(a / 0.8) + 1) * 0.3; }), true)`);
      for (let i = 0; i < 90 && (await g(`ctx.foot.pos.x - ${p0.x}`)) < 6.4; i++) { await g(`(ctx.cam.free.yaw = Math.PI / 2, true)`); await t.stick(0, -0.8); await t.frames(3); } await beside("up a flight of steps it stands on them", 1.2);
      await g(`(window.__un(), true)`); await t.frames(20); t.check("…and on the ground when they're gone", await g(`Math.abs(${W}.comp.y) < 0.1`), JSON.stringify(await cat()));
      await g(`(${Y}.put(12, 3, 2.4, 0), true)`); await t.frames(10); const N = 20000, turn = n => g(`(() => { const c = ${W}.comp, P = ctx.pets.world, h = P.herNow(); for (let i = 0; i < ${n}; i++) { P.look(h, 0.016); c.x += (i % 2 ? 1 : -1) * 0.01; P.reach(c, h.x + 1, h.z + 1); P.path(c); P.settle(c); } return true; })()`);
      await turn(2000); const T0 = process.hrtime.bigint(); await turn(N); const ms = Number(process.hrtime.bigint() - T0) / 1e6 / N;          // (Node's clock: the page's own is the test's)
      console.log(`    ground a frame, on the ship: ${ms.toFixed(4)} ms`); t.check("it costs nothing one could notice (≤ 0.15 ms a frame here, software machine)", ms <= 0.15, ms);
    }
    t.check("nothing threw", !(await g(`${Y}.err() || ctx.coney.debug.C.err`)), await g(`${Y}.err() || ctx.coney.debug.C.err`));
  },
};
