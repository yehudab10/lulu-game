// 💼 CAREERS — THE PICTURES (ci/careers): what a player sees in stage 1, on an upright and a sideways phone
// (→ smoke-shots/3d-careerspics-*.png with --shots; the looked-at ones are copied to 3d/docs/qa/careers-*.png).
// PICS_PART=<step,…> runs some of the steps.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,life,storefronts,pins,seasons,moves,farm,pets";
module.exports = {
  name: "careerspics",
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const ONLY = (process.env.PICS_PART || "").split(",").filter(Boolean);
    const step = async (name, fn) => { if (ONLY.length && !ONLY.includes(name)) return; try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`;
    const shots = async (name, settle = 14) => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle);
        await t.shot(`${name}-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const st = () => g(`ctx.state`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const waitOpts = async () => { for (let i = 0; i < 120; i++) { const o = await opts(); if (o.length) return o; if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return []; };
    const pickOpt = async re => { const o = await waitOpts(); const k = o.findIndex(x => re.test(x)); if (k < 0) { t.check(`an option like ${re}`, false, JSON.stringify(o)); return ""; } await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(3); return o[k]; };
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const enter = async (kind, id) => {
      await onFoot();
      await g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(kind)}); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.civic.enter(${JSON.stringify(kind)})`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, `inside the ${kind}`, 60000);
    };
    const leave = async () => {
      await closeAll();
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const desk = hot => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(hot)}); if (!h) return false; rt.use(h); return true; })()`);
    module.exports.helpers = { g, shots, opts, waitOpts, pickOpt, closeAll, onFoot, enter, leave, desk };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);

    await step("desk", async () => {
      if (!await enter("precinct", "police")) return;
      await t.frames(40);
      await desk("desk"); await waitOpts();
      await shots("desk-ask");
      await pickOpt(/Join the force/);
      await pickOpt(/Take the test/);
      await waitOpts();
      await shots("exam");
      await closeAll();
      await g(`(${D}.hire("cop"), true)`);
    });
    await step("shift", async () => {
      if (!await g(`${C}.has("cop")`)) await g(`(${D}.hire("cop"), true)`);
      if (await st() !== "interior") { if (!await enter("precinct", "police")) return; }
      await desk("desk"); await pickOpt(/My shift/); await pickOpt(/Start my shift/); await closeAll();
      await leave(); await onFoot(); await t.frames(40);
      await shots("street");
      if (process.env.PICS_CALL) await g(`(() => { const s = ${D}.S().shift; s.calls[0].id = ${JSON.stringify(process.env.PICS_CALL)}; ${D}.K.tgt = null; return true; })()`);
      const tg = await g(`${D}.target()`);
      // a few steps short of the door, looking at it
      await g(`(() => { const F = ctx.foot.debug.F, t = ${D}.target(); const dx = F.pos.x - t.x, dz = F.pos.z - t.z, m = Math.hypot(dx, dz) || 1; F.pos.set(t.x + dx / m * 7, 0.05, t.z + dz / m * 7); F.phase = "walk"; const h = Math.atan2(-dx, -dz); F.h = h; F.lulu.obj.rotation.y = h; return true; })()`);
      await t.until(`!!(__lulu3d.ctx.careers.debug.scene.SC.cur && __lulu3d.ctx.careers.debug.scene.SC.cur.phase === "wait")`, "the caller is out", 20000);
      console.log("    scene: " + JSON.stringify(await g(`(() => { const d = ${D}.scene.SC, s = ${D}.S().shift, t = ${D}.target(); return { ready: d.ready, loading: d.loading, cur: d.cur && { phase: d.cur.phase, x: d.cur.p.obj.position.x, z: d.cur.p.obj.position.z, P: d.cur.P }, shift: s && { i: s.i, leg: s.leg, id: s.calls[s.i].id }, t, foot: { x: ctx.foot.pos.x, z: ctx.foot.pos.z, st: ctx.state, town: ctx.town.active }, stats: d.stats }; })()`)));
      await t.frames(90);
      await shots("call-near");
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${tg.x}, 0.05, ${tg.z}); return true; })()`);
      await waitOpts(); await t.frames(20);
      await shots("call-ask");
      await pickOpt(/^(?!Not now)/); await t.frames(30);
      await shots("call-answer");
      await closeAll();
    });
    // every call of both roles, staged: the caller + the trouble at the door (upright; PICS_WIDE=1 adds sideways)
    await step("gallery", async () => {
      await onFoot();
      const one = async (role, id) => {
        if (await g(`${C}.onShift()`) !== role) { await g(`(${D}.end("walked"), ${D}.hire(${JSON.stringify(role)}), ${D}.ledger().by = {}, ${D}.start(${JSON.stringify(role)}, 7), true)`); await t.frames(10); }
        if (await g(`${C}.onShift()`) !== role) { t.check(`gallery: on shift as ${role}`, false, await g(`${D}.blocked(${JSON.stringify(role)})`)); return; }
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.x += 30; return true; })()`); await t.frames(3);
        await g(`(() => { const s = ${D}.S().shift; s.i = 0; s.leg = 0; s.res = []; s.back = false; s.t = 500; s.calls[0].id = ${JSON.stringify(id)}; if (${JSON.stringify(id)} === "stop") s.calls[0].stance = "donation"; ${D}.K.tgt = null; ${D}.K.away = false; ${D}.scene.clearAll(); return true; })()`);
        await t.frames(4);
        await g(`(() => { const F = ctx.foot.debug.F, t = ${D}.target(); F.pos.set(t.x + 9, 0.05, t.z + 6); F.phase = "walk"; return true; })()`);
        if (!await t.until(`!!(__lulu3d.ctx.careers.debug.scene.SC.cur && __lulu3d.ctx.careers.debug.scene.SC.cur.phase === "wait")`, `${id}: the caller is out`, 20000)) return;
        await t.frames(30);
        const tg = await g(`${D}.aim()`);
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${tg.x}, 0.05, ${tg.z}); if (ctx.G) ctx.G.hint = null; return true; })()`);
        await waitOpts(); await t.frames(50);
        if (process.env.PICS_DBG) console.log("    dbg: " + JSON.stringify(await t.L(`import("./js/core/portrait.js").then(m => { const c = __lulu3d.ctx.world.activeChunks(); const cs = c.flatMap(k => [...(k.colliders || [])]); const sc = __lulu3d.ctx.careers.debug.scene.SC.cur; const o = sc.p.obj.position; return { PS: m.PS, n: cs.length, kinds: [...new Set(cs.map(x => x.kind))], near: cs.filter(x => Math.hypot(x.x - o.x, x.z - o.z) < 4).slice(0, 6), face: !!document.querySelector("#dialog .dlg-face"), who: document.querySelector("#dialog .who, #dialog [class*=who]") && document.querySelector("#dialog .who, #dialog [class*=who]").innerHTML.slice(0, 200) }; })`)).slice(0, 1800));
        await t.shot(`g-${role}-${id}-ask-390x844`);
        // (whoever speaks has a face in the box: a boy was a balloon, a bubbe a bun)
        const skin = await t.L(`(() => { const c = document.querySelector("#dialog.open canvas"); if (!c) return -1; const w = c.width, h = c.height, d = c.getContext("2d").getImageData(w * 0.25 | 0, h * 0.25 | 0, w * 0.5 | 0, h * 0.5 | 0).data; let n = 0, m = 0; for (let i = 0; i < d.length; i += 4) { m++; const r = d[i], q = d[i + 1], b = d[i + 2]; if (r > 70 && r > q * 1.12 && q > b * 1.02 && q > r * 0.5) n++; } return +(n / m).toFixed(2); })()`);
        if (/lostkid|bubbe/.test(id)) t.check(`${id}: a face in the talk box (${skin} of its middle is skin)`, skin > 0.2);
        if (process.env.PICS_WIDE) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(14); await t.shot(`g-${role}-${id}-ask-844x390`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); }
        const want = process.env.PICS_Q || "well";
        const o = await opts();
        await g(`(${D}.K.force.pick = null, true)`);
        // (the "well" line of this call, by its text)
        const txt = await g(`(() => { const r = ${D}.ROLES[${JSON.stringify(role)}], d = r.calls.find(c => c.id === ${JSON.stringify(id)}), n = d.stances ? d.stances.donation : d; const x = n.opts.find(o => o.q === ${JSON.stringify(want)}) || n.opts[0]; return x.t.replace(/^[^A-Za-z"]+/, "").slice(0, 14); })()`);
        const k = o.findIndex(x => x.includes(txt));
        await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${Math.max(0, k)}].click()`);
        await t.frames(36);
        await t.shot(`g-${role}-${id}-answer-390x844`);
        if (process.env.PICS_WIDE) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(14); await t.shot(`g-${role}-${id}-answer-844x390`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); }
        await closeAll(); await t.frames(30);
        if (id === "lostkid") {
          // she walks him down the block: the camera comes in behind the two of them
          await t.stick(0, -1); await t.frames(150); await t.shot(`g-${role}-${id}-walk-390x844`);
          await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(30); await t.shot(`g-${role}-${id}-walk-844x390`); await t.page.setViewportSize({ width: 390, height: 844 });
          await t.stick(0, 0); await t.frames(10);
        }
      };
      const LIST = (process.env.PICS_CALLS || "cop:porch,cop:noise,cop:lostkid,cop:stop,nurse:faint,nurse:bubbe,nurse:domino,nurse:bumped,nurse:thumb").split(",");
      for (const x of LIST) { const [role, id] = x.split(":"); await one(role, id); }
      await g(`(${D}.end("walked"), true)`);
    });
    await step("phone", async () => {
      if (!await g(`${C}.has("cop")`)) await g(`(${D}.hire("cop"), true)`);
      await onFoot();
      await g(`(ctx.phone.openPhone("jobs"), true)`); await t.frames(30);
      await shots("phone");
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
    });
  },
};
