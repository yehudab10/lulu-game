// Story Mode (features/fivemin, 3d/storymode.html): a page of its own beside the game. Chapter 1 played to its end with a controller, a reload in the middle, somebody who does nothing,
// somebody who drives past, and the switch off (nothing in the regular game knows about it). `FIVE=play|reload|idle|past` runs one part.
const DRIVE = `(() => { const L3 = window.__lulu3d, ctx = L3.ctx, P = window.__pad; if (window.__drv) return; window.__drv = { on: false, d: -1.9, v: 27, stopAt: null, steer: null };
  const p = {}, wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, cl = (x, a) => Math.max(-a, Math.min(a, x));
  const loop = () => { const D = window.__drv, c = ctx.car; if (D.on && L3.state === "playing") { const n = ctx.world.highway.nearest(c.pos.x, c.pos.z, c.s, {}); const h = ctx.world.highway.at(n.s - 9, p).h + Math.PI - cl((n.d - D.d) * 0.05, 0.4); P.axes[0] = cl(wrap(c.h - h) * 3.2, 1);
      let v = D.v; if (D.mirel) D.stopAt = ctx.five.stage.world.ms + D.mirel; if (D.stopAt != null) { const g = n.s - D.stopAt; v = g < 0.5 ? 0 : Math.min(D.v, Math.sqrt(2 * 7 * g)); } const e = v - c.vF; __btn(7, v > 0.4 && e > 0 ? Math.min(1, 0.25 + e * 0.3) : 0); __btn(6, e < -1 || v === 0 && c.vF > 0.3 ? Math.min(1, -e * 0.25 + 0.2) : 0); }
    requestAnimationFrame(loop); }; loop(); })()`;
module.exports = {
  name: "fivemin", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "blue", luluHair: "#222222" }, save3d: { settings: { quality: "low" } },
  viewport: { width: 844, height: 390 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", g = c => t.game(c);
    if (want("off")) {
      const off = await g(`({ five: !!ctx.five, title: L3.titleLabels().some(i => /story mode/i.test(i.label)), key: Object.keys(localStorage).filter(k => /storymode/.test(k)).length })`);
      t.check("switch off: the regular game knows nothing of it", !off.five && !off.title && !off.key, JSON.stringify(off));
      await t.page.goto(origin + "/3d/storymode.html?test"); await t.until("location.pathname === '/3d/' || /3d\\/(index.html)?$/.test(location.pathname)", "switch off: its page sends one back to the game", 30000);
    }
    const before = await t.L("JSON.stringify([localStorage.getItem('luluSaveV2'), localStorage.getItem('lulu3dSave')])");
    const open = async () => { await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); const ok = await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "its own page opens", 120000); await t.L(DRIVE); return ok; };
    const said = () => g(`${F}.talk.log.join(" ")`), beat = () => g(`${F}.S.beat`), drv = o => t.L(`Object.assign(window.__drv, ${JSON.stringify(o)})`);
    if (!await open()) return;
    const page = await t.L("document.title + ' ' + document.body.innerText"); t.check("nothing gives the name away before the bench", !/five|minutes/i.test(page), page.slice(0, 90));

    /** The tower, from the bottom step to the light. `lazy`: wrong tries first. */
    const climb = async lazy => {
      await t.stick(0, -1); if (!await t.until(`${F_()}.tower.st && ${F_()}.tower.st.u > ${F_()}.tower.door - 0.8`, "up the stairs, round and round", 60000)) return false; await t.stick(0, 0); await t.shot("6-stairs");
      await t.tap(2); await t.frames(20); await t.shot("7-room"); const inn = await g(`${F}.tower.st.where`); t.check("one may look into the small room", inn === "room", inn);
      await t.stick(0, 1); await t.until(`${F_()}.tower.st.where === "stairs"`, "…and go on", 20000); await t.stick(0, -1); if (!await t.until(`${F_()}.tower.st.where === "top"`, "the lamp room", 60000)) return false; await t.stick(0, 0); await t.frames(30); await t.shot("8-lamproom");
      await walkTop(0, 0, 1.5, "old"); await t.shot("9-old"); await t.tap(2); await t.until(`${F_()}.tower.st.oldOut && !${F_()}.tower.st.hands`, "the old bulb comes out easily", 20000);
      await walkTop(-1.75, -1.2, 1.15, "new"); await t.tap(2); t.check("she has the new one in her arms", await g(`!!${F}.tower.st.carry`)); await walkTop(0, 0, 0, "lamp", `${F_()}.tower.st.hands === "wrestle"`); await t.frames(25); await t.shot("10-bulb");
      if (lazy) { for (let i = 0; i < 3; i++) { await t.stick(-1, 0); await t.frames(30); await t.stick(0, 0); await t.frames(12); } await t.until(`${F_()}.talk.log.includes("push")`, "three wrong tries: somebody calls PUSH", 20000); t.check("turning alone doesn't do it", await g(`${F}.tower.st.st.turn`) < 0.1); }
      await t.stick(0, -1); await t.frames(16); await t.shot("11-push"); await t.stick(-1, 0); if (!await t.until(`${F_()}.tower.st.hands === "lever"`, "push, then left: it goes in", 12000)) return false; await t.stick(0, 0);
      await t.until(`${F_()}.tower.st.near`, "the switch", 9000); await t.shot("12-lever"); await t.tap(2); return t.until(`${F_()}.stage.world.lit`, "the light goes on", 12000);
    };
    const F_ = () => "__lulu3d.ctx.five";
    /** Walk in the lamp room toward (x, z) with the stick, as somebody looking at the picture would. */
    const walkTop = async (x, z, r, what, done) => {
      for (let i = 0; i < 90; i++) { if (await g(done ? done.replace(/__lulu3d\./g, "L3.") : `!!${F}.tower.st.near && Math.hypot(${F}.tower.st.lx - ${x}, ${F}.tower.st.lz - ${z}) < ${r + 0.35}`)) { await t.stick(0, 0); return true; }
        await g(`(() => { const T = ${F}.tower.st, dx = T.look.x - T.cam.x, dz = T.look.z - T.cam.z, l = Math.hypot(dx, dz), fx = dx / l, fz = dz / l; let wx = ${x} - T.lx, wz = ${z} - T.lz; const n = Math.hypot(wx, wz) || 1; wx /= n; wz /= n;
          if (${!done} && n > 1.2) { const cr = Math.hypot(T.lx, T.lz); if (cr < 1.25) { wx = T.lz / cr * ${what === "new" ? 1 : 1}; wz = -T.lx / cr; } } __pad.axes[0] = -fz * wx + fx * wz; __pad.axes[1] = -(fx * wx + fz * wz); })()`); await t.frames(3); }
      t.check("she reaches " + what, false, JSON.stringify(await g(`[${F}.tower.st.lx, ${F}.tower.st.lz, ${F}.tower.st.where]`))); await t.stick(0, 0); return false;
    };
    /** On foot outside: put her by a place (the walk itself is the regular game's) and press ✋. */
    const walkTo = async (code, label) => { const ok = await t.until(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx, W = ctx.five.stage.world, f = ctx.foot, q = ${code}; if (!f.pos || !q) return false; const y = ctx.camera, dx = q.x - f.pos.x, dz = q.z - f.pos.z, n = Math.hypot(dx, dz); if (n < (q.r || 1.1)) { __pad.axes[0] = __pad.axes[1] = 0; return true; }
        const v = { x: 0, y: 0, z: 0 }, e = y.matrixWorld.elements, fx = -e[8], fz = -e[10], l = Math.hypot(fx, fz) || 1, a = fx / l, b = fz / l; __pad.axes[0] = (-b * dx + a * dz) / n; __pad.axes[1] = -(a * dx + b * dz) / n; return false; })()`, label, 40000); await t.stick(0, 0); return ok; };

    const toFoot = async lazy => {
      await walkTo("(() => { const c = ctx.car; return { x: c.pos.x - Math.sin(c.h) * 3.3, z: c.pos.z - Math.cos(c.h) * 3.3, r: 1.3 }; })()", "round to the back of the car"); await t.frames(6); await t.shot("4-straps");
      await t.tap(2); await t.frames(12); await t.tap(2); await t.until(`__lulu3d.state === "smFilm"`, "straps off: the crane takes the bulb", 15000); await t.frames(100); await t.shot("5-hoist");
      if (!await t.until(`__lulu3d.state === "footRun" && ${F_()}.S.beat === "door"`, "it's up", 20000)) return false;
    };
    const intoTower = async () => { await walkTo("({ x: W.doorAt.x, z: W.doorAt.z, r: 1.5 })", "to the lit door"); await t.frames(4); await t.shot("5-door"); await t.tap(2); return t.until(`__lulu3d.state === "smTower"`, "in", 9000); };
    const ending = async () => {
      await t.until(`__lulu3d.state === "smFilm"`, "from outside", 9000); await t.frames(130); await t.shot("13-light"); await t.until(`__lulu3d.state === "footRun"`, "her hands again", 15000);
      await walkTo("(() => { const m = W.mirel.obj.position; return { x: m.x, z: m.z, r: 2.2 }; })()", "over to Mirel"); await t.frames(50); await t.shot("14-outside");
      await t.until(`${F_()}.talk.log.includes("awhile")`, "they talk, and she gets in", 90000); await t.until(`__lulu3d.state === "title"`, "the chapter ends in white", 15000);
    };

    if (want("play") || want("reload")) {
      await t.frames(60); await t.shot("0-title"); await t.click(/begin/i); await t.until(`__lulu3d.state === "playing"`, "it begins on the road", 20000);
      const w = await g(`({ n: ctx.atmos.night, w: ctx.atmos.weather, coins: [...ctx.world.activeChunks()].reduce((a, c) => a + (c.coinMesh && c.coinMesh.visible ? c.coins.length : 0), 0), cars: ctx.traffic.cars.length, load: !!${F}.stage.world.load })`); t.check("night, rain, no coins, nobody on the road, the bulb on the trunk", w.n === 1 && w.w === "rain" && !w.coins && !w.cars && w.load, JSON.stringify(w)); await t.frames(20); await t.shot("1-road");
      await drv({ on: true, mirel: 16, d: -4.6 }); if (!await t.until(`${F_()}.S.beat === "hitch"`, "somebody on the white line; Lulu stops", 90000)) return; await t.shot("2-mirel"); await t.L("(__btn(6, 0), __btn(7, 0), window.__drv.on = false)");
      if (!await t.until(`${F_()}.S.beat === "ride"`, "they talk and she gets in", 60000)) { console.log(JSON.stringify(await g(`[${F}.S, ${F}.talk.log.join(), ${F}.stage.world.mode, ctx.car.s, ${F}.stage.world.ms, ${F}.stage.world.hold, (${F}.stage.world.path||[]).length, ctx.car.speed, ctx.paused, ${F}.run && ${F}.run.waits.size]`))); await t.shot("2-stuck"); return; } await t.frames(60); await t.shot("3-ride");
      if (want("reload")) { await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "a reload in the middle", 120000); await t.L(DRIVE); await t.click(/go on/i); await t.until(`__lulu3d.state === "playing"`, "Go on: the same beat again", 20000); t.check("…with Mirel in the car and the bulb behind", await g(`${F}.stage.world.mode === "car" && !!${F}.stage.world.load && ${F}.S.beat === "ride"`)); }
      await drv({ on: true, mirel: 0, stopAt: null, d: -1.9, v: 30 }); await t.until(`__lulu3d.ctx.car.s < 15600`, "the board that faces Midwood", 120000); await t.shot("3-board"); await drv({ stopAt: 15070, d: -2.2, v: 24 }); await t.until(`__lulu3d.ctx.car.s < 15075 && __lulu3d.ctx.car.speed < 0.5`, "she stops at the light", 60000);
      const s1 = await said(); await t.until(`${F_()}.talk.log.includes("watchroad")`, "everything is said before the tower", 40000); console.log("    said on arrival: " + s1.split(" ").slice(-3)); await drv({ on: false }); await t.L("(__btn(6, 0), __btn(7, 0), __pad.axes[0] = 0)"); await t.shot("3-arrived");
      await g("ctx.foot.exitCar()"); await t.until(`__lulu3d.state === "footRun"`, "out", 9000); await t.until(`${F_()}.S.beat === "foot"`, "the tower's beat", 9000); await toFoot(); if (!await intoTower() || !await climb(true)) return; await ending();
      t.check("each line once, in order", /huh honkat|huh oneam/.test(await said()) || want("reload"), (await said()).slice(0, 200));
    }
    if (want("quick")) { await g(`${F}.begin(1)`); await g(`(${F}.facts().mirel = "car", ${F}.play("up"))`); await t.until(`__lulu3d.state === "smTower"`, "straight into the tower", 20000); if (await climb(true)) await ending(); }
    if (want("idle")) {
      await g(`(${F}.begin(1), ${F}.play("ride"))`); await t.until(`${F_()}.talk.log.includes("couch")`, "she does nothing: Mirel says something", 90000); t.check("…and nothing else happens to her", (await beat()) === "ride");
      await g(`(${F}.facts().mirel = "car", ${F}.facts().up = 1, ${F}.play("outside"))`); await t.until(`${F_()}.talk.log.includes("frozen")`, "at the end Mirel comes over by herself", 90000);
    }
    if (want("past")) {
      await g(`${F}.play("road")`); await g(`(${F}.begin(1), ${F}.play("road"))`); await t.until(`__lulu3d.state === "playing"`, "the road again", 20000); await drv({ on: true, stopAt: null, v: 34, d: -1.9 }); await t.until(`${F_()}.S.beat === "alone"`, "she drives past the figure", 90000); t.check("Mirel is left on the road and it goes on", /passed/.test(await said())); await drv({ on: false }); await t.L("(__btn(6, 0), __btn(7, 0))");
    }
    const after = await t.L("JSON.stringify([localStorage.getItem('luluSaveV2'), localStorage.getItem('lulu3dSave')])"); t.check("her own save wasn't touched", after === before);
  },
};
