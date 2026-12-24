// 🧆 THE FALAFEL WAR on Yaffo (features/ilstreet: roadmap 109, ci/il-street), played: the two stands stand there with their brothers ·
// a shift with a FINGER (drag to catch, tap a tub), one with a CONTROLLER, a customer with the KEYBOARD — through the real ✋ and the real
// dialog · what he pays is what the rules say · a secret read while his back is turned, sold, found out: both brothers cross the tracks,
// the coins go back, she's banned, their mother mends it · the signs swapped at night past the flashlight · "more salt" and the peace ·
// her own stand on Agrippas · shut on Shabbos and at night · in and out of town five times, nothing left behind · not in Dina's mode.
module.exports = {
  name: "ilfalafel", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,homes,atmos,ilstreet&abroad=il&town=jerusalem&randomCalls=0",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, D = "ctx.ilstreet.debug", step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) return;
    const world = (day, hour, sky) => g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("${sky}"), ctx.atmos.debug.freeze(true), ctx.il.IL.force = { day: ${day}, hour: ${hour} }, ctx.law && ctx.law.hold && ctx.law.hold(1800), 1)`);
    await world(2, 13, "noon"); await g(`(${D}.reset(), ${D}.WAR.R = () => 0.99, 1)`); await t.frames(20);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const put = (lx, lz, h = 1.57) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz}; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; return 1; })()`);
    const at = async id => { const [x, z] = { s: [9.6, 50], r: [-9.6, 53.8], m: [-116.6, -150] }[id]; await put(x, z); await t.until(`!!__lulu3d.ctx.ilstreet.debug.WAR.ppl.${id}`, `${id} is there`, 20000); await t.frames(6); };
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.dataset.label)`);
    const said = [];
    /** Through whatever is being said: the first choice matching one of `res`; stops when nobody's talking (or \`until\`). */
    async function hear(res = [], until = "false", max = 400) {
      let quiet = 0;
      for (let i = 0; i < max && quiet < 8; i++) {
        if (await g(until)) return true;
        if (!await g(`ctx.dialogOpen`)) { quiet++; await t.frames(4); continue; } quiet = 0;
        const o = await opts();
        if (o.length) { said.push(o.join(" | ")); let k = -1; for (const r of res) { k = o.findIndex(x => r.test(x)); if (k >= 0) break; } if (k < 0) k = o.length - 1; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); }
        else await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`);
        await t.frames(2);
      }
      return false;
    }
    async function press(id, res, until) { await at(id); const l = await label(); await t.key("e"); await t.frames(3); await hear(res, until); return l; }
    const S = `${D}.SH.on`, on = () => g(`!!${S}`);
    /** What a player's eyes see: where the next ball comes down, which tub is next, how far to the edge (screen pixels of the counter). */
    const see = () => g(`(() => { const D = ${D}, s = D.SH.on; if (!s) return null; const A = s.air.filter(a => !a.miss && !a.done)[0], T = ["tahini", "salad", "pickle", "cabbage", "harissa", "chips"], nx = s.ph === "fill" ? s.order.want.find(q => !s.got.tops[q]) : null, tr = nx ? -0.98 + T.indexOf(nx) * 0.43 : 1.72, goal = A ? A.to : s.ph === "fill" ? tr : null;
      const S0 = ctx.town.debug.PL.ORIGIN, Z = s.id === "s" ? { x: 13.45, z: 50.2, n: -1, r: 1 } : { x: -13.45, z: 53.4, n: 1, r: -1 }, px = r => { const v = ctx.camera.position.clone().set(S0.x + Z.x + 1.16 * Z.n, 1.24, S0.z + Z.z + r * Z.r).project(ctx.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
      return { ph: s.ph, k: s.k, n: s.n, r: s.r, goal, t: s.t, beat: s.ph === "duel" ? (s.t - 1.5) / 0.46 : null, hit: s.d ? Object.keys(s.d.p).length : 0, at: goal == null ? null : px(goal), spoon: s.spoon }; })()`);
    async function hands(kind, maxCust = 99) {
      let down = false;
      for (let i = 0; i < 2600 && await on(); i++) {
        const q = await see(); if (!q) break; if (q.k >= 2 && maxCust > 9) { if (kind === "finger" && down) await t.page.mouse.up(); await t.stick(0); await g(`(${D}.SH.auto = {}, 1)`); await t.until(`!__lulu3d.ctx.ilstreet.debug.SH.on`, "the rest of the line", 200000); await g(`(${D}.SH.auto = null, 1)`); return; } if (q.k >= maxCust) { await t.stick(0); await t.tap(1); break; }
        if (q.ph === "duel") { const f = Math.abs(q.beat - Math.round(q.beat)); if (q.beat > -0.2 && Math.round(q.beat) >= q.hit && f < 0.22) { if (kind === "finger") { await t.page.mouse.click(195, 500); } else if (kind === "pad") await t.tap(0); else await t.key("e"); } await t.frames(1); continue; }
        if (q.goal == null) { if (kind === "pad") await t.stick(0); if (kind === "finger" && down) { await t.page.mouse.up(); down = false; } await t.frames(3); continue; }
        if (kind === "finger") {
          if (q.ph === "balls") { if (!down) { await t.page.mouse.move(q.at[0], q.at[1] + 60); await t.page.mouse.down(); down = true; } else await t.page.mouse.move(q.at[0], q.at[1] + 60); await t.frames(2); }
          else { if (down) { await t.page.mouse.up(); down = false; await t.frames(2); } await t.page.mouse.click(q.at[0], q.at[1] + 6); await t.frames(16); }
        } else {
          const d = q.goal - q.r;
          if (Math.abs(d) > 0.1) { const v = Math.sign(d) * (Math.abs(d) > 0.5 ? 1 : 0.55); if (kind === "pad") await t.stick(v); else { const k = d > 0 ? "ArrowRight" : "ArrowLeft"; await t.page.keyboard.down(k); await t.frames(Math.max(1, Math.round(Math.abs(d) * 7))); await t.page.keyboard.up(k); } await t.frames(1); }
          else { if (kind === "pad") await t.stick(0); await t.frames(3); if (q.ph === "fill" && q.spoon <= 0) { if (kind === "pad") await t.tap(0); else await t.key("e"); await t.frames(8); } else await t.frames(1); }
        }
      }
      if (down) await t.page.mouse.up(); await t.stick(0);
    }

    await step("the stands", async () => {
      await at("s"); const a = await label(); t.check(`Shmulik is at his fryer, his ✋: "${a}"`, /FALAFEL/.test(a)); await at("r"); const b = await label(); t.check(`Rafi is across the tracks: "${b}"`, /OTHER/.test(b));
      t.check("both boards hang", await g(`!!${D}.SD.boards.s && !!${D}.SD.boards.r`));
    });
    await step("a shift with a finger", async () => {
      const c0 = await coins(); await press("s", [/counter/], `!!${S}`); t.check("behind the counter", await on()); await t.frames(30); await t.shot("finger-upright");
      await hands("finger"); await hear(); const L = await g(`({ pay: (${D}.WAR.last || {}).pay, q: (${D}.WAR.last || {}).q, n: (${D}.WAR.last || { list: [] }).list.length })`), c1 = await coins();
      t.check(`one finger did it: ${L.n} served, ${(L.q * 100).toFixed(0)} % right, +${L.pay}`, L.n >= 6 && L.q > 0.8 && L.pay > 40); t.check("the wallet has exactly his pay", c1 - c0 === L.pay, `${c0} → ${c1}`);
    });
    await step("a shift with a controller", async () => {
      await press("r", [/counter/], `!!${S}`); await hands("pad"); await hear(); const L = await g(`({ q: ${D}.WAR.last.q, id: ${D}.WAR.last.id, n: ${D}.FW.n, tale: ${D}.FW.tale })`); t.check(`the stick and ✕: ${(L.q * 100).toFixed(0)} % right at Rafi's`, L.id === "r" && L.q > 0.8); t.check("each of them has told her something", L.tale.s === 1 && L.tale.r === 1);
    });
    await step("the keyboard, and leaving early", async () => {
      await t.page.setViewportSize({ width: 844, height: 390 }); await press("s", [/counter/], `!!${S}`); await hands("key", 1); await t.frames(4); t.check("○ takes her apron off", !await on()); await hear();
      const l = await g(`${D}.SH.last`); t.check("arrows + E served the first customer; she can walk off", l && l.list.length >= 1 && l.list[0].s > 0.8, JSON.stringify(l && l.list[0])); await t.until(`__lulu3d.ctx.foot.phase === "walk" || !__lulu3d.ctx.ilstreet.debug.SH.on`, "on her feet", 6000); t.check("nothing of the counter stays on the screen", await t.L(`!document.querySelector("#ffTop, #ffBub, #ffDuel, #ffHint, #ffBar")`));
    });
    // (from here on the test's own hands do the counter: ${D}.SH.auto plays through the same input path)
    const work = async (id, res = []) => { await press(id, [...res, /counter/], `!!${S}`); await t.until(`!__lulu3d.ctx.ilstreet.debug.SH.on`, "the shift ends", 200000); await hear([/take a look/, ...res]); };
    await step("a secret", async () => {
      await g(`(${D}.SH.auto = { peek: 1 }, 1)`); await work("s"); t.check("Shmulik wants to know what's in the notebook; she says yes", await g(`${D}.FW.spy && ${D}.FW.spy.on === "r"`)); await work("r"); t.check("read while his back was turned", await g(`!!${D}.FW.spy && ${D}.FW.spy.got === 1`));
      const c0 = await coins(); await press("s", [/notebook/], "false"); const c1 = await coins(); t.check(`an envelope: +${c1 - c0}`, c1 - c0 === 45 && await g(`${D}.FW.dirty === 45`));
    });
    await step("found out", async () => {
      await g(`(${D}.FW.spy = { for: "s", on: "r", got: 1, told: 0 }, ${D}.WAR.R = () => 0, 1)`); const c0 = await coins(); await press("r", [/spy on you/], "false"); await t.frames(60); await hear(); const c1 = await coins(), f = await g(`({ ban: ${D}.FW.ban, dirty: ${D}.FW.dirty })`);
      t.check(`it comes out: both of them, every coin back (${c0} → ${c1})`, f.ban.s && f.ban.r && f.dirty === 0 && c1 === c0 + 45 - 90); await press("s", [], "false"); t.check("banned: no job, no falafel", !await on() && !await g(`ctx.dialogOpen`));
      const c2 = await coins(); await press("m", [/flowers/], "false"); t.check("flowers for their mother: she talks to them", (await coins()) === c2 - 40 && !await g(`${D}.FW.ban.s || ${D}.FW.ban.r`)); await g(`(${D}.WAR.R = () => 0.99, 1)`);
    });
    await step("the signs at night", async () => {
      await world(2, 23.5, "night"); await g(`(${D}.FW.swap = { for: "r", st: "go", has: null }, 1)`); await put(10.9, 50); await t.until(`!!__lulu3d.ctx.ilstreet.debug.NG.p`, "the man with the flashlight walks his round", 20000); const l = await label(); t.check(`the stands are shut; "${l}"`, /SIGN DOWN/.test(l) && !await g(`!!${D}.WAR.ppl.s`));
      await g(`(${D}.NG.force = true, 1)`); await t.page.keyboard.down("e"); await t.until(`__lulu3d.ctx.ilstreet.debug.WAR.seen === 1`, "his light on her while she holds: seen", 12000); await t.page.keyboard.up("e"); await t.frames(60); await hear(); await g(`(${D}.NG.force = false, 1)`);
      for (const [x, z, what] of [[10.9, 50, "has"], [-10.9, 53.4, "hung"], [10.9, 50, "st"]]) { await put(x, z); await t.frames(12); await t.page.keyboard.down("e"); await t.until(what === "st" ? `__lulu3d.ctx.ilstreet.debug.FW.swap.st === "done"` : `!!__lulu3d.ctx.ilstreet.debug.FW.swap.${what} && !__lulu3d.ctx.ilstreet.debug.WAR.busy`, `held ✋ → ${what}`, 16000); await t.page.keyboard.up("e"); await t.frames(8); }
      await world(3, 10, "noon"); await t.frames(20); t.check("in the morning his board hangs over the other one's head", await g(`${D}.SD.boards.s.userData.kind === "r" && ${D}.SD.boards.r.userData.kind === "s"`)); const c0 = await coins(), l0 = await g(`${D}.FW.lead`); await press("r", [/Later/], "false"); t.check("Rafi's envelope, and the street leans his way", (await coins()) === c0 + 100 && await g(`${D}.FW.lead`) < l0 - 2);
    });
    await step("more salt", async () => {
      await g(`(${D}.FW.tale = { s: 2, r: 2 }, ${D}.FW.click = 1, ${D}.FW.heat = 0, 1)`); await press("m", [/more salt/], "false"); await press("s", [/to go/], "false"); await press("r", [/to go/], "false"); t.check("one from each in the bag", await g(`${D}.FW.bring.s && ${D}.FW.bring.r`));
      await press("m", [/walk with you/], `!!${D}.WAR.scene`); await t.until(`__lulu3d.ctx.dialogOpen`, "the three of them on Yaffo", 20000); await t.frames(10); await t.shot("peace"); await hear([], `!!${D}.FW.peace`); await t.frames(40); await hear(); t.check("nineteen years, over", await g(`!!${D}.FW.peace`)); await t.frames(60); t.check("she can walk", await g(`ctx.foot.phase === "walk" && ctx.state === "footRun"`));
    });
    await step("her own stand", async () => {
      await g(`(${D}.FW.n.s = 4, 1)`); const c0 = await coins(); if (c0 < 900) await t.L(`import("./js/core/save.js").then(m => m.wallet.add(900))`); const c1 = await coins(); await press("m", [/shutter/, /Buy it/], "false"); t.check("the old shutter on Agrippas is hers", await g(`${D}.FW.own === "o"`) && (await coins()) === c1 - 650);
      await press("m", [/MY stand/, /9 portions/, /^.{0,4}13 /], `!!${S}`); t.check("she opens", await on()); await t.frames(20); await t.shot("own"); await t.until(`!__lulu3d.ctx.ilstreet.debug.SH.on`, "a day at her own stand", 200000); const c2 = await coins(); await hear(); t.check(`the box: ${c1 - 650} → ${await coins()}`, (await coins()) > c1 - 650 && c2 > 0);
    });
    await step("shut", async () => {
      await world(6, 11, "noon"); await put(9.6, 50); await t.frames(30); t.check("Shabbos: nobody at either stand, no ✋", !await g(`!!${D}.WAR.ppl.s || !!${D}.WAR.ppl.r`) && !/TALK|FALAFEL|SIGN/.test(await label())); await world(2, 13, "noon");
    });
    await step("in and out", async () => {
      // (the fast clock draws one frame in six and only what's in view: everything in the scene is drawn once before the renderer's own count is read)
      const n = async () => g(`(() => { const all = []; ctx.scene.traverse(o => { if (o.frustumCulled) { all.push(o); o.frustumCulled = false; } }); ctx.renderer.render(ctx.scene, ctx.camera); for (const o of all) o.frustumCulled = true; return { g: ctx.renderer.info.memory.geometries, t: ctx.renderer.info.memory.textures, k: ctx.scene.children.length }; })()`); const go = async () => { await g(`(ctx.foot.end("test"), ctx.town.leave("reset"), 1)`); await t.frames(12); await g(`(ctx.jerusalem.go(), 1)`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.jerusalem.active && __lulu3d.state === "footRun"`, "back in town", 60000); await put(9.6, 50); await t.frames(70); };
      await go(); await go(); const a = await n(); for (let i = 0; i < 3; i++) await go(); const b = await n(); t.check(`five times in and out: geometries ${a.g} → ${b.g}, textures ${a.t} → ${b.t}, in the scene ${a.k} → ${b.k}`, b.g <= a.g + 20 && b.t <= a.t + 3 && b.k <= a.k + 3);
    });
    t.check("no error on the way", !t.errors.filter(e => /ilstreet|IlFalafel|jerusalem/i.test(e)).length, t.errors.slice(0, 2).join(" | ").slice(0, 300));
  },
};
