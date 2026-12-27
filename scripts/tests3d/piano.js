// 🎹 THE PIANO, played (features/piano, ci/playable-in). The loft's upright by a finger, a keyboard and a controller; the sheet; a tune that waits, then one that
// doesn't; every way out; Shabbos. Then a musical family's house: she sneaked in and plays: somebody comes, listens to the end, and only then wonders; a guest who
// played there is asked for it again. `--shots`: pictures. PIANO=loft|house: one half.
const R = `window.__interiors.room`, G = `ctx.piano.play.PLAY.now`, ONLY = process.env.PIANO;
module.exports = {
  name: "piano", viewport: { width: 844, height: 390 }, query: `&enable=usables,homes,town,law,foot,atmos,interiors,seasons,memory,wallst,highlife,perks,manhattan`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, HOME = `{ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }`;
    const bot = `(window.__pb = setInterval(() => { const G = ctx.piano.play && ${G}; if (!G || !G.run || G.ended) return; const R = G.run; if (R.due && R.going && (R.held || (R.t - R.due.t) * R.S.spb > -0.03)) { const k = R.due.n - (G.side ? 48 : 60); G.down(k); G.up(k); } }, 8), true)`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    if (ONLY !== "house") {
      t.check("nothing of it is loaded with the game", await g(`!!ctx.piano && ctx.piano.play === null`));
      await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active`, "on foot", 20000);
      await g(`ctx.interiors.wallstResLoft.enter(${HOME})`); if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "wallstResLoft"`, "in the loft", 60000)) return;
      await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "phPiano"); r.lulu.obj.position.set(h.x, 0, h.z); r.lulu.obj.rotation.y = 0; window.__c0 = r.cols.filter(c => c.on).length; return true; })()`); await t.frames(4);
      t.check("✋ at the piano says so", await g(`/Play the piano/.test(document.querySelector("#prompt, .prompt") && document.querySelector("#prompt, .prompt").textContent || "") || ${R}.near && ${R}.near.id === "phPiano"`)); await t.tap(0);
      if (!await t.until(`__lulu3d.${G} && document.getElementById("pianoKeys")`, "she sits down, the keys are there", 20000)) return; await t.frames(40);
      const seat = () => g(`(() => { const o = ${R}.lulu.obj; return [Math.hypot(o.position.x + 5.4, o.position.z - 2.68) < 0.1, Math.abs(Math.atan2(Math.sin(o.rotation.y), Math.cos(o.rotation.y))) < 0.1, !!${R}.luluPose.sit]; })()`); t.check("on the bench, facing the keys", (await seat()).every(Boolean), JSON.stringify(await seat()));
      const n = () => g(`ctx.piano.play.synth.STATS.n`), n0 = await n();
      // fingers: two at once, a slide
      const at = k => t.L(`__lulu3d.ctx.piano.play.keys.spotOf(${k})`); const a = await at(0), b = await at(4);
      await t.page.mouse.move(a.x, a.y); await t.page.mouse.down(); await t.frames(2); t.check("a finger on a key: it sounds and stays down", await n() === n0 + 1 && await g(`${G}.press.has(0)`)); await t.page.mouse.move(b.x, b.y, { steps: 6 }); await t.frames(2); t.check("sliding along plays the ones on the way", await n() >= n0 + 3 && await g(`${G}.press.has(4) && !${G}.press.has(0)`)); await t.page.mouse.up(); await t.frames(2); t.check("lifted: up", await g(`${G}.press.size === 0`));
      const bl = await at(1); await t.page.mouse.click(bl.x, bl.y); await t.frames(2); t.check("the black keys too", await g(`[...${G}.ear.L].pop()[0] === 61`));
      // the computer's keys are the piano's: M is no map, P no phone
      await t.page.keyboard.press("KeyD"); await t.page.keyboard.press("KeyM"); await t.page.keyboard.press("KeyP"); await t.frames(4); t.check("letters play, and open nothing", await g(`[...${G}.ear.L].slice(-2).map(x => x[0]).join() === "64,75" && L3.state === "interior" && !!${R}.mode`));
      t.check("the strip says her keys", await t.L(`/tunes/.test(document.querySelector("#pianoTop small").textContent)`)); await t.shot("free");
      // a new tune waits
      await t.page.keyboard.press("ArrowRight"); await t.frames(3); t.check("→ turns the sheet to the first tune", await g(`${G}.i === 0 && ${G}.run.wait`) && await t.L(`document.querySelector("#pianoTop b").textContent === "One Sock"`)); await t.frames(120); t.check("…it begins when she does", await g(`!${G}.run.going`));
      await t.page.keyboard.press("KeyD"); await t.frames(90); t.check("a new tune waits for her", await g(`${G}.run.going && ${G}.run.held && ${G}.run.i === 1 && ${G}.run.missed === 0`)); await g(bot); if (!await t.until(`__lulu3d.${G}.ended`, "to the end", 90000)) return;
      t.check("she knows it now: one star, and next time it won't wait", await g(`ctx.piano.S.known.sock === 1 && ctx.piano.S.best.sock === 1`)); await t.until(`!__lulu3d.${G}.ended`, "the sheet again", 20000);
      await g(`(window.__ev = [], ctx.on ? 0 : 0, true)`); await t.L(`import("./js/core/ctx.js").then(m => m.on("piano:played", e => window.__ev.push(e)))`);
      t.check("…in time now", await g(`!${G}.run.wait`)); await t.page.keyboard.press("KeyD"); await t.until(`__lulu3d.${G}.ended`, "in time", 60000); const e = await g(`window.__ev[0]`); t.check("on the beat: three stars, kept", e && e.stars === 3 && await g(`ctx.piano.S.best.sock === 3`), JSON.stringify(e)); await t.shot("won"); await g(`(clearInterval(window.__pb), true)`);
      t.check("it pays nothing", await g(`ctx.piano.S.n === 2`) && !(await t.L(`/\\+\\d+ *(coin|💰)/.test(document.body.innerText)`)));
      // a controller
      await t.stick(-1); await t.frames(3); await t.stick(0); await t.frames(4); await t.tap(14); t.check("a controller: the stick turns the sheet, the d-pad and the buttons are notes", await g(`${G}.i === -1 && [...${G}.ear.L].pop()[0] === 60`)); await t.hold(5); await t.tap(13); await t.hold(5, 0); await t.tap(3); t.check("…R1 is the next octave, △ is B; none of them leaves or ducks", await g(`[...${G}.ear.L].slice(-2).map(x => x[0]).join() === "74,71"`));
      // out: ○, then the button on the glass, both ways up
      const out = async how => { t.check(how + ": up again where she stood, the furniture solid, no keys on the screen", await t.until(`!${R}.mode && !document.body.classList.contains("piano-play")`, how, 20000) && await g(`${R}.cols.filter(c => c.on).length === window.__c0 && !${R}.camFn && !${G}`)); await t.frames(20); t.check("…and she can walk", await (async () => { const p = await g(`[${R}.lulu.obj.position.x, ${R}.lulu.obj.position.z]`); for (const [x, y] of [[0, 1], [1, 0], [-1, 0]]) { await t.stick(x, y); await t.frames(24); await t.stick(0, 0); if (await g(`Math.hypot(${R}.lulu.obj.position.x - ${p[0]}, ${R}.lulu.obj.position.z - ${p[1]}) > 0.3`)) return true; } return false; })()); };
      await t.tap(1); await out("○");
      for (const [nm, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await g(`(${R}.hots.find(h => h.id === "phPiano").action(${R}), true)`); await t.until(`__lulu3d.${G}`, "again", 20000); await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`); await t.frames(20);
        const q = await t.L(`(() => { const s = id => { const e = document.querySelector(id); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.right, r.bottom]; }, up = s("#tx_intUp"), k = s("#pianoKeys"), top = s("#pianoTop"), ph = s("#phoneBtn"); const hit = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; return { up, k, top, clear: !!up && !!k && !!top && !hit(up, k) && !hit(up, top) && !hit(top, ph) && !hit(up, ph) && [up, top].every(r => r[0] >= 0 && r[1] >= 0 && r[2] <= innerWidth && r[3] <= innerHeight) && document.querySelector("#pianoTop b").textContent.length > 3 && document.querySelector("#pianoTop small").scrollWidth <= document.querySelector("#pianoTop small").clientWidth + 1, key: k && (k[2] - k[0]) / 10 }; })()`);
        t.check(`${nm}: GET UP, the sheet and the keys are apart and on the screen; a key is ${q.key} px wide`, q.clear && q.key >= 38, JSON.stringify(q)); await t.shot("touch-" + nm);
        await t.page.mouse.click((q.up[0] + q.up[2]) / 2, (q.up[1] + q.up[3]) / 2); await out(`the button (${nm})`);
      }
      await g(`(ctx.seasons.debug && ctx.seasons.debug.force ? ctx.seasons.debug.force({ shabbos: true }) : 0, window.__day = ctx.seasons.day, ctx.seasons.day = () => ({ shabbos: true, yomtov: false }), ${R}.hots.find(h => h.id === "phPiano").action(${R}), true)`); await t.frames(20); t.check("Shabbos: it rests", await g(`!${G} && ${R}.bubbles.list.length > 0`)); await g(`(ctx.seasons.day = window.__day, true)`);
      // taken out of the room in the middle of it: nothing of it stays behind
      await g(`(${R}.hots.find(h => h.id === "phPiano").action(${R}), true)`); await t.until(`__lulu3d.${G}`, "once more", 20000); await g(`(L3.setState("footRun", { resume: "interior" }), true)`); await t.frames(12); t.check("taken away in the middle of a song: the keys go with it", await g(`!${G} && !document.body.classList.contains("piano-play")`) && await t.L(`!document.getElementById("pianoTop")`));
    }
    if (ONLY === "loft") return;
    // ── a house ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.load("lakewood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood", 90000)) return; await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in town", 60000);
    await g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000); await g(`(ctx.homes.debug.stopCrowd(), true)`);
    const hs = await g(`ctx.homes.homes().filter(h => h.status === null).map(h => ({ k: h.key, w: ctx.homes.who(h.key), c: h.cast }))`), mus = hs.filter(h => h.w && h.w.musical && h.c.includes("bubbe")); t.check(`musical families live here (${hs.filter(h => h.w && h.w.musical).length} of ${hs.length} doors)`, mus.length > 2);
    const V = `ctx.homes.debug.VISIT.cur`, go = async (key, mode) => {
      const h = await g(`ctx.homes.household("${key}")`); await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`); await t.frames(4); await g(`ctx.homes.enter("${key}", "${mode}", "door")`);
      if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.${V} && __lulu3d.${V}.rt.ready`, "inside", 60000)) return false; await t.frames(20); return g(`(() => { const r = ${V}.rt, u = r.data.usables && r.data.usables.find(u => u.what === "piano"); if (!u) return false; r.lulu.obj.position.set(u.x, 0, u.z); window.__u = u; return ${V}.V.res.some(q => !q.K.animal && q.kind !== "baby" && !q.sleep); })()`);
    };
    const leave = async () => { await g(`(() => { ${V}.V.exit = "door"; ${V}.rt.leave(); return true; })()`); await t.until(`__lulu3d.state === "footRun"`, "outside", 60000); await t.frames(10); };
    let key = null; for (const h of mus.slice(0, 5)) { if (await go(h.k, "sneak")) { key = h.k; break; } await leave(); } t.check("a musical family's house has a piano, and somebody is home", !!key); if (!key) return;
    await g(`(ctx.piano.S.known.ode = 1, ${V}.rt.use(window.__u.hot), true)`); await t.until(`__lulu3d.${G}`, "she sits down in a stranger's living room", 20000); await g(`(${G}.set(1), true)`); await t.frames(5);
    await g(`(() => { const V = ${V}.V, L = ${V}.rt.lulu.obj.position, r = V.res.find(q => !q.K.animal && q.kind !== "baby" && !q.sleep); window.__r = r; window.__ch = 0; const B = ${V}.rt.bounds; const o = r.p.obj.position; o.x = Math.max(B.x0 + 0.6, Math.min(B.x1 - 0.6, L.x + (L.x > (B.x0 + B.x1) / 2 ? -2.6 : 2.6))); o.z = 0; r.p.obj.rotation.y = Math.atan2(L.x - o.x, L.z - o.z); return true; })()`);
    await g(`(${G}.down(4), ${G}.up(4), true)`); await g(bot); if (!await t.until(`__lulu3d.${G} && __lulu3d.${G}.listen.woke`, "the house hears the first notes", 20000)) return;
    t.check("…and whoever sees her stands there and listens", await t.until(`(() => { const G = __lulu3d.${G}; return G && G.listen.charmed.size > 0 && window.__r.fx === "fooled" && window.__r.state !== "alarm"; })()`, "charmed", 40000)); await t.shot("house");
    if (await t.until(`!__lulu3d.${G} || __lulu3d.${G}.ended`, "to the end of the tune", 60000)) { t.check("nobody shouted before it was over", await g(`${G} && ${G}.ended.st === 3 && window.__r.state !== "alarm"`)); t.check("…then he remembers himself", await t.until(`window.__r.state === "alarm" || window.__r.meter > 0.4 || !__lulu3d.${G}`, "who ARE you", 30000)); }
    await g(`(clearInterval(window.__pb), true)`); if (await g(`!!${G}`)) { await t.tap(1); await t.until(`!__lulu3d.${G}`, "up", 20000); } t.check("she isn't left crouching by a button that was a note", await g(`!${V} || !${V}.V.crouch`));
    await g(`(L3.setState("footRun", { resume: "interior" }), true)`); await t.frames(20);
    // a guest: they remember
    await g(`(ctx.piano.S.who["${key}"] = { t: "waltz", g: 3, d: 1 }, true)`); if (await go(key, "guest")) t.check("a guest who played there: they ask for it again", await t.until(`window.__interiors.room.bubbles.list.length && /Minivan Waltz/.test(JSON.stringify(window.__interiors.room.bubbles.list.map(b => b.text || b.said || "")))`, "asked", 15000));
  },
};
