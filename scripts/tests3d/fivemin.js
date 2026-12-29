// Story Mode (features/fivemin, 3d/storymode.html): a page of its own beside the game. Chapter 1 played to its end with a controller, a reload in the middle, somebody who does nothing,
// somebody who drives past, and the switch off (nothing in the regular game knows about it). `FIVE=play|reload|idle|past` runs one part.
const DRIVE = `(() => { const L3 = window.__lulu3d, ctx = L3.ctx, P = window.__pad; if (window.__drv) return; window.__drv = { on: false, d: -1.9, v: 27, stopAt: null, steer: null };
  const p = {}, wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, cl = (x, a) => Math.max(-a, Math.min(a, x));
  const loop = () => { const D = window.__drv, c = ctx.car; if (D.on && L3.state === "playing") { const n = ctx.world.highway.nearest(c.pos.x, c.pos.z, c.s, {}); const h = ctx.world.highway.at(n.s - 9, p).h + Math.PI - cl((n.d - D.d) * 0.05, 0.4); P.axes[0] = cl(wrap(c.h - h) * 3.2, 1);
      let v = D.v; if (D.mirel) D.stopAt = ctx.five.stage.world.ms + D.mirel; if (D.stopAt != null) { const g = n.s - D.stopAt; v = g < 0.5 ? 0 : Math.min(D.v, Math.sqrt(2 * 7 * g)); } const e = v - c.vF; __btn(7, v > 0.4 && e > 0 ? Math.min(1, 0.25 + e * 0.3) : 0); __btn(6, e < -1 || v === 0 && c.vF > 0.3 ? Math.min(1, -e * 0.25 + 0.2) : 0); }
    requestAnimationFrame(loop); }; loop(); })()`;
module.exports = {
  name: "fivemin", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "blue", luluHair: "#222222" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } },
  viewport: { width: 844, height: 390 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", g = c => t.game(c);
    if (want("off")) {
      const off = await g(`({ five: !!ctx.five, title: L3.titleLabels().some(i => /story mode/i.test(i.label)), key: Object.keys(localStorage).filter(k => /storymode/.test(k)).length })`);
      t.check("switch off: the regular game knows nothing of it", !off.five && !off.title && !off.key, JSON.stringify(off));
      await t.page.goto(origin + "/3d/storymode.html?test"); await t.until("location.pathname === '/3d/' || /3d\\/(index.html)?$/.test(location.pathname)", "switch off: its page sends one back to the game", 30000);
    }
    let before = "";
    const open = async () => { await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); const ok = await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "its own page opens", 120000); await t.L(DRIVE); before = before || await t.L("JSON.stringify([localStorage.getItem('luluSaveV2'), localStorage.getItem('lulu3dSave')])"); return ok; };
    const said = () => g(`${F}.talk.log.join(" ")`), beat = () => g(`${F}.S.beat`), drv = o => t.L(`Object.assign(window.__drv, ${JSON.stringify(o)})`);
    if (!await open()) return;
    const page = await t.L("document.title + ' ' + document.body.innerText"); t.check("nothing gives the name away before the bench", !/five|minutes/i.test(page), page.slice(0, 90));

    /** Up the outside, the bulb, once round. `lazy`: wrong tries first, and nothing done about the first gust. */
    const TW = "__lulu3d.ctx.five.tower.st", climb = async lazy => {
      await t.frames(20); await t.shot("6-below");
      await t.L(`(() => { const L3 = window.__lulu3d, P = window.__pad; window.__rope = { on: true, lazy: ${!!lazy}, side: 1, at: 0 }; const loop = () => { const R = window.__rope, T = L3.ctx.five.tower.st; if (!R.on) return; if (T && T.phase === "rope") { const g = T.gust, near = T.vx < -0.25 && T.gap < 1.05;
          if (R.lazy && g && T.y < 13) { P.axes[0] = 0; } else if (g && near && !T.kick) { P.axes[0] = 0; __btn(0, 1); } else if (g) { __btn(0, 0); P.axes[0] = 1; } else { __btn(0, 0); if (T.intro > 0 || T.swing) P.axes[0] = 0; else if (T.winK > 0.5 && !L3.ctx.five.talk.log.includes("inthere")) P.axes[0] = 0; else if (T.t - R.at > 0.5) { R.at = T.t; R.side = -R.side; P.axes[0] = R.side; } else if (T.t - R.at > 0.3) P.axes[0] = 0; } } else { P.axes[0] = 0; __btn(0, 0); }
          requestAnimationFrame(loop); }; loop(); })()`);
      await t.until(`${TW}.y > 9.6`, "left, right: up she goes", 60000); await t.shot("7-rope"); t.check("a gull has sat down on the storm lamp", await g(`!!(${F}.tower.st.bird && ${F}.tower.st.bird.t >= 0)`)); await t.until(`${TW}.winK > 0.8`, "past a lit window", 60000); await t.shot("8-window"); await t.until(`${TW}.wave > 3`, "a wave over the road", 90000); await t.shot("9-wave");
      if (!await t.until(`${TW}.swing && ${TW}.swing.t > 3.2`, "out over the sea, and lightning", 90000)) { console.log(JSON.stringify(await g(`[${F}.tower.st.y, ${F}.tower.st.sx, ${F}.tower.st.vx, ${F}.tower.st.gap, ${F}.tower.st.gust, ${F}.tower.st.swing, ${F}.tower.st.winK, ${F}.tower.st.wave, ${F}.tower.st.pend, ${F}.tower.st.idle, ${F}.tower.st.did, ${F}.tower.st.kick, ${F}.talk.log.join(), __pad.axes[0], window.__rope]`))); return false; } await t.shot("10-flash"); const kicked = await g(`!!${F}.tower.st.did.kick`), T0 = await g(`${F}.tower.st.t`); t.check("she kicked off the wall", kicked);
      await t.until(`${TW}.phase !== "rope" || (${TW}.S.dark > 0.9 && ${TW}.y > 18.5)`, "then it is dark", 40000); { const e = await g(`[${F}.tower.st.S.dark, ${F}.tower.st.ember, !!${F}.tower.st.bird]`); t.check("only the wire glows, and it lives on her pulling; the gull is gone", e[0] > 0.9 && e[1] > 0.12 && !e[2], JSON.stringify(e)); } await t.shot("10-dark"); if (!await t.until(`${TW}.phase === "lamp"`, "up", 90000)) return false; await t.L("window.__rope.on = false, __pad.axes[0] = 0, __btn(0, 0)"); console.log("    on the rope: " + Math.round(await g(`${F}.tower.st.t`)) + " s (flash at " + Math.round(T0) + ")");
      await t.until(`${TW}.near`, "the old bulb", 9000); await t.frames(20); await t.tap(0); await t.until(`${TW}.hands === "wrestle"`, "comes out easily, the new one is in its place", 20000); await t.shot("11-bulb");
      if (lazy) { for (let i = 0; i < 3; i++) { await t.stick(-1, 0); await t.frames(30); await t.stick(0, 0); await t.frames(12); } await t.until(`__lulu3d.ctx.five.talk.log.includes("push")`, "three wrong tries: somebody calls PUSH", 20000); t.check("turning alone doesn't do it", await g(`${F}.tower.st.st.turn`) < 0.1); }
      await t.stick(0, -1); await t.frames(16); await t.stick(-1, 0); if (!await t.until(`${TW}.phase === "round"`, "push, then left: click", 20000)) return false; await t.stick(0, 0); await t.frames(50); await t.shot("12-sea"); const a0 = await g(`${F}.tower.st.a`); await t.frames(40); t.check("the light stands still until she pushes", Math.abs(await g(`${F}.tower.st.a`) - a0) < 0.001);
      await t.stick(-1, 0); await t.until(`${TW}.van && ${TW}.van.t > 1`, "in the light: the tree, and a minivan that starts", 60000); await t.shot("12-van"); await t.until(`${TW}.town > 11`, "Midwood comes on", 60000); await t.shot("13-town"); if (!await t.until(`${TW}.end === 1 && ${TW}.ht > 2.4`, "last of all, Mirel", 60000)) return false; await t.stick(0, 0); await t.shot("14-mirel"); return t.until(`${F_()}.stage.world.lit`, "the motor catches", 15000);
    };
    const F_ = () => "__lulu3d.ctx.five";
    /** On the stage: toward (x, z) with the stick, as she sees it, until `done`. */
    const walkStage = async (to, label, done) => { await t.L(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; const loop = () => { const T = ctx.five.tower.st; if (!T || (${done})) { __pad.axes[0] = __pad.axes[1] = 0; return; } const o = T.lulu.obj.position, m = ${to}; let fx = T.look.x - T.cam.x, fz = T.look.z - T.cam.z; const q = Math.hypot(fx, fz); fx /= q; fz /= q; const dx = m.x - o.x, dz = m.z - o.z, n = Math.hypot(dx, dz) || 1; __pad.axes[0] = (-fz * dx + fx * dz) / n; __pad.axes[1] = -(fx * dx + fz * dz) / n; requestAnimationFrame(loop); }; loop(); })()`); const ok = await t.until(`(() => { const T = ${TW}; return T && (${done}); })()`, label, 40000); await t.stick(0, 0); return ok; };
    const toFoot = async () => {
      await walkStage("({ x: 11, z: 27.6 })", "round to the back of the car", `T.near`); await t.frames(4); await t.shot("4-straps");
      for (let i = 0; i < 4 && await g(`${F}.tower.st.straps`) > 0; i++) { await t.tap(0); await t.frames(16); } await t.until(`${F_()}.talk.log.includes("okayokay")`, "where are the stairs?", 40000); await t.frames(6); await t.tap(0); return t.until(`${TW}.phase === "rope"`, "hooked on, and up", 15000);
    };
    const ending = async () => {
      await t.until(`${TW}.phase === "ground" && ${TW}.film < 3`, "from outside", 9000); await t.shot("15-light"); await t.until(`${TW}.film <= 0`, "her feet again", 15000); await t.frames(40); await t.shot("16-walk");
      await walkStage("T.S.mirel.obj.position", "over to Mirel", `T.mood !== "wait"`);
      await t.until(`${F_()}.talk.log.includes("never")`, "over to Mirel", 40000); await t.shot("17-talk");
      await t.until(`${F_()}.talk.log.includes("awhile")`, "they talk, and she gets in", 90000); await t.shot("18-car"); await t.until(`__lulu3d.state === "title"`, "the chapter ends in white", 15000);
    };

    if (want("play") || want("reload")) {
      await t.frames(60); await t.shot("0-title"); await t.click(/begin/i); await t.until(`__lulu3d.state === "playing"`, "it begins on the road", 20000);
      const w = await g(`({ n: ctx.atmos.night, w: ctx.atmos.weather, coins: [...ctx.world.activeChunks()].reduce((a, c) => a + (c.coinMesh && c.coinMesh.visible ? c.coins.length : 0), 0), cars: ctx.traffic.cars.length, load: !!${F}.stage.world.load })`); t.check("night, rain, no coins, nobody on the road, the bulb on the trunk", w.n === 1 && w.w === "rain" && !w.coins && !w.cars && w.load, JSON.stringify(w)); await t.frames(20); await t.shot("1-road");
      await drv({ on: true, mirel: 16, d: -4.6 }); if (!await t.until(`${F_()}.S.beat === "hitch"`, "somebody on the white line; Lulu stops", 90000)) return; await t.shot("2-mirel"); await t.L("(__btn(6, 0), __btn(7, 0), window.__drv.on = false)");
      if (!await t.until(`${F_()}.S.beat === "ride"`, "they talk and she gets in", 60000)) { console.log(JSON.stringify(await g(`[${F}.S, ${F}.talk.log.join(), ${F}.stage.world.mode, ctx.car.s, ${F}.stage.world.ms, ${F}.stage.world.hold, (${F}.stage.world.path||[]).length, ctx.car.speed, ctx.paused, ${F}.run && ${F}.run.waits.size]`))); await t.shot("2-stuck"); return; } await t.frames(60); await t.shot("3-ride");
      if (want("reload")) { await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "a reload in the middle", 120000); await t.L(DRIVE); await t.click(/go on/i); await t.until(`__lulu3d.state === "playing"`, "Go on: the same beat again", 20000); t.check("…with Mirel in the car and the bulb behind", await g(`${F}.stage.world.mode === "car" && !!${F}.stage.world.load && ${F}.S.beat === "ride"`)); }
      await drv({ on: true, mirel: 0, stopAt: null, d: -1.9, v: 30 }); await t.until(`__lulu3d.ctx.car.s < 15600`, "the board that faces Midwood", 120000); await t.shot("3-board"); await drv({ stopAt: 15070, d: -2.2, v: 24 }); await t.until(`__lulu3d.ctx.car.s < 15075 && __lulu3d.ctx.car.speed < 0.5`, "she stops at the light", 60000);
      const s1 = await said(); await t.until(`${F_()}.talk.log.includes("watchroad")`, "everything is said before the tower", 40000); console.log("    said on arrival: " + s1.split(" ").slice(-3)); await drv({ on: false }); await t.L("(__btn(6, 0), __btn(7, 0), __pad.axes[0] = 0)"); await t.shot("3-arrived");
      await t.until(`${TW}.phase === "yard"`, "out of the car", 9000); await t.frames(30); await t.shot("3-yard"); if (!await toFoot()) return; if (!await climb(true)) return; await ending();
      { const l = (await said()).split(" "), twice = l.filter((x, k) => l.indexOf(x) !== k), order = ["stairs", "rope", "hello", "push", "never", "home", "howlong"].map(x => l.indexOf(x)); t.check("no line twice, and in order", !twice.length && order.every((x, k) => x >= 0 && (!k || x > order[k - 1])), twice.length ? "twice: " + twice : l.join(" ")); }
    }
    // each part starts with nothing said and nothing played (they share one page)
    const fresh = () => g(`(${F}.talk.log.length = 0, ${F}.S.done.length = 0)`);
    if (want("quick")) { await fresh(); await g(`${F}.begin(1)`); await g(`(${F}.facts().mirel = "car", ${F}.play("foot"))`); await t.until(`__lulu3d.state === "smTower"`, "straight to the tower", 20000); await t.frames(30); await t.shot("3-yard"); if (await toFoot()) if (await climb(true)) await ending(); }
    if (want("idle")) {
      await fresh();
      await g(`(${F}.begin(1), ${F}.play("ride"))`); await t.until(`${F_()}.talk.log.includes("drivenow")`, "she does nothing: Mirel says something", 90000); t.check("…and nothing else happens to her", (await beat()) === "ride");
      await g(`(${F}.facts().mirel = "car", ${F}.facts().up = 1, ${F}.play("outside"))`); await t.until(`${F_()}.talk.log.includes("cold")`, "at the end Mirel comes over by herself", 90000);
    }
    if (want("alone")) {
      await fresh();
      // she drove past: up alone, does nothing at all with her hands on the rope and at the light, and finds her out on the road
      await g(`(${F}.begin(1), ${F}.facts().mirel = "passed", ${F}.play("climb"))`); await t.until(`${TW} && ${TW}.phase === "rope"`, "alone, up the rope", 20000); await t.until(`${TW}.phase === "lamp"`, "she does nothing: the wind takes her up", 180000);
      await t.until(`${TW}.near`, "the old bulb", 9000); await t.frames(20); await t.tap(0); await t.until(`${F_()}.talk.log.includes("push")`, "she does nothing: somebody calls", 60000); await t.stick(0, -1); await t.frames(16); await t.stick(-1, 0); await t.until(`${TW}.phase === "round"`, "click", 20000); await t.stick(0, 0);
      await t.until(`${F_()}.talk.log.includes("around")`, "she does nothing: somebody calls again", 60000); await t.stick(1, 0); await t.until(`${TW}.end === 1 && ${TW}.ht > 2.4`, "the other way round: the town, and Mirel out on the road", 90000); await t.stick(0, 0); await t.shot("20-road");
      await t.until(`${TW}.phase === "ground" && ${TW}.film <= 0`, "down", 30000); await walkStage("T.S.mirel.obj.position", "over to her", `T.mood !== "wait"`); await t.until(`${F_()}.talk.log.includes("sawyou")`, "I saw you", 30000); await t.shot("21-sawyou"); await t.until(`__lulu3d.state === "title"`, "to the end", 120000);
      await t.frames(60); await t.shot("22-end"); t.check("the chapter is written down as played", await g(`${F}.S.done.includes(1)`));
    }
    if (want("past")) {
      await fresh();
      await g(`${F}.play("road")`); await g(`(${F}.begin(1), ${F}.play("road"))`); await t.until(`__lulu3d.state === "playing"`, "the road again", 20000); await drv({ on: true, stopAt: null, v: 34, d: -1.9 }); await t.until(`${F_()}.S.beat === "alone"`, "she drives past the figure", 90000); t.check("Mirel is left on the road and it goes on", await g(`${F}.facts().mirel === "passed" && !${F}.talk.log.includes("okay")`)); await drv({ on: false }); await t.L("(__btn(6, 0), __btn(7, 0))");
    }
    const after = await t.L("JSON.stringify([localStorage.getItem('luluSaveV2'), localStorage.getItem('lulu3dSave')])"); t.check("her own save wasn't touched", after === before);
  },
};
