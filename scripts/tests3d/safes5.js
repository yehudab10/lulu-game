// 🍳 THE LOUD WAY TO OPEN A SAFE (golden rule 14 — the world says no, not the game; features/homes/safes.js › bash,
// safes-data.js BASH). Holding the frying pan at a safe she found, in a safe house of Lakewood:
//   · without the pan the safe's card has no bash; with it, the ✋ says so and the card offers "🍳 Bash it open — LOUD"
//   · the bash: three BONGs the whole house hears (house.js › bang — everyone awake looks up, the nearest grown-up comes
//     to see), a STRIKE at their door today, and it opens — the SAME cash (120–320) and the same day count as the code;
//     the money is hers only once she's out of the door
//   · seen before it gives → it stops: no open, no cash (the strike stays)
//   · no day wall (ci/limits): far past the day's safes it still opens, with a thin take
//   · a guest can't: the first BONG and a grown-up at home catches her — the visit is a break-in from there
module.exports = {
  name: "safes5",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone,houseitems`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, X = `ctx.homes.debug.safes`, C = `ctx.homes.debug.VISIT.cur`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), ctx.homes.debug.scene("ordinary"), ctx.homes.debug.hour(12), ${X}.SF.force.noCap = true, ${X}.SF.force.kind = "keypad", true)`);
    const enter = async (key, mode = "sneak") => {
      const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
      await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`); await t.frames(4);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, ${JSON.stringify(mode)}, "door")`);
      return t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000);
    };
    const leave = async () => { await g(`(() => { const c = ${C}; c.V.exit = "door"; c.rt.leave(); return true; })()`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back outside", 60000); };
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; r.check = null; } c.V.spotted = false; return true; })()`);
    const act = async id => { await g(`(() => { const c = ${C}; const h = c.rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; c.rt.use(h); return true; })()`); };
    const label = id => g(`(() => { const h = ${C}.rt.hots.find(x => x.id === ${JSON.stringify(id)}); return h ? String(typeof h.label === "function" ? h.label() : h.label) : null; })()`);
    const card = `(() => { const e = document.querySelector(".safe-card .sd"); return !!e && e.offsetParent !== null; })()`;
    const closeCard = async () => { await t.L(`(() => { const b = [...document.querySelectorAll("#screenCard .menu button")].find(b => /Leave it/.test(b.textContent)); if (b) b.click(); return true; })()`); await t.until(`!(${card})`, "the card closes", 5000); };
    const find = async () => { await calm(); await act("safe_peek"); return t.until(`!!__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.obj`, "the safe shows", 8000); };
    const pan = async () => {
      // (the real way: grab the frying pan off the stove; a house whose stove has none → held as if she had)
      if (await g(`!!${C}.rt.hots.find(x => x.id === "grab_pan")`)) { await calm(); await act("grab_pan"); await t.frames(6); }
      if (!(await g(`${C}.V.held === "pan"`))) await g(`(${C}.V.held = "pan", true)`);
      return g(`${C}.V.held === "pan"`);
    };
    const sus = key => g(`((${X}.S.h[${JSON.stringify(key)}] || {}).sus || {}).n | 0`);
    const safeKeys = await g(`(() => { const B = ctx.homes.debug.byId; return ctx.homes.homes().filter(h => h.status === null && ${X}.safeOf(B(h.key))).map(h => h.key); })()`);
    if (!t.check(`Lakewood has houses with a safe (${safeKeys.length})`, safeKeys.length >= 4)) return;

    // ── 1. the bash: loud, a strike, the same cash ──
    await g(`(ctx.homes.debug.force.noCatch = true, true)`);
    const k1 = safeKeys[0];
    if (!await enter(k1)) return;
    await calm(); await t.frames(10);
    if (!t.check("found the safe", await find())) return;
    await act("safe_peek");
    if (await t.until(card, "the safe's card", 5000)) {
      t.check("no pan in her hands → no bash on the card", !(await t.L(`!!document.querySelector("#screenCard .sd-bash")`)));
      await closeCard();
    }
    t.check("she has the frying pan", await pan());
    t.check("…and the safe's ✋ says she could BASH it", /BASH/.test(await label("safe_peek") || ""), await label("safe_peek"));
    const s0 = await sus(k1), day0 = await g(`${X}.dayCount()`), c0 = await g(`ctx.G.coins`);
    await calm();
    await act("safe_peek");
    if (!await t.until(`!!document.querySelector("#screenCard .sd-bash")`, "the bash button", 5000)) { t.check("the card offers 🍳 Bash it open", false); return; }
    await t.shot("bash-card");
    // (who's home, awake: they'll hear it)
    const awake = await g(`${C}.V.res.filter(r => !r.friendly && !r.sleep && !(r.stun > 0) && r.K && !r.K.animal).length`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__forced = []; m.on("homes:forced", d => window.__forced.push(d)); return true; })`);
    await t.L(`document.querySelector("#screenCard .sd-bash").click()`);
    // the first BONG: the house hears it
    await t.until(`__lulu3d.ctx.homes.debug.safes.SF.log.some(e => e.ev === "bash" && e.start)`, "the bash starts", 5000);
    await t.frames(16);
    const heard = await g(`(() => { const R = ${C}.V.res.filter(r => !r.friendly && !(r.stun > 0) && r.K && !r.K.animal); return { n: R.length, looked: R.filter(r => r.meter > 0.2 || r.check).length, coming: R.filter(r => r.check).length }; })()`);
    t.check(`🔊 everyone awake hears the BONG (${heard.looked}/${heard.n} look up) and a grown-up comes to see (${heard.coming})`, heard.n === 0 || (heard.looked >= Math.min(awake, heard.n) && heard.coming >= (await g(`${C}.V.res.some(r => r.K && r.K.adult && !r.friendly && !(r.stun > 0))`) ? 1 : 0)), JSON.stringify({ heard, awake }));
    t.check("…and it opens (crooked: bashed)", await t.until(`__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.open`, "bashed open", 8000) && await g(`!!${C}.V.safe.bashed`));
    await t.frames(30); await t.shot("bash-open");
    const cash = await g(`${C}.V.safe.cash`);
    t.check(`the same cash as the code (120–320: ${cash}), not paid yet`, cash >= 120 && cash <= 320 && (await g(`ctx.G.coins`)) === c0);
    t.check(`a strike at their door today (${s0} → ${await sus(k1)})`, (await sus(k1)) === s0 + 1);
    const fd = await t.L(`window.__forced`);
    t.check("🔓 the hook: one \"homes:forced\" — the safe, by pan, how loud, who heard, the cash", fd.length === 1 && fd[0].what === "safe" && fd[0].how === "pan" && fd[0].loud === 3 && fd[0].ok === true && fd[0].cash === cash && Array.isArray(fd[0].heard) && fd[0].heard.length >= 1, JSON.stringify(fd));
    await leave(); await t.frames(10);
    t.check("out of the door → the cash is hers, once; one more safe today (the same count as the code)", (await g(`ctx.G.coins`)) === c0 + cash && (await g(`${X}.dayCount()`)) === day0 + 1, JSON.stringify({ c0, cash, now: await g(`ctx.G.coins`) }));

    // ── 2. seen before it gives → it stops: nothing opens ──
    const k2 = safeKeys[1];
    if (await enter(k2)) {
      await calm(); await t.frames(10);
      if (await find()) {
        await pan(); await calm();
        const s2 = await sus(k2);
        await act("safe_peek");
        if (await t.until(`!!document.querySelector("#screenCard .sd-bash")`, "the bash button", 5000)) {
          await t.L(`document.querySelector("#screenCard .sd-bash").click()`);
          await t.until(`__lulu3d.ctx.homes.debug.safes.SF.log.some(e => e.ev === "bash" && e.start && e.key === ${JSON.stringify(k2)})`, "the bash starts", 5000);
          await t.frames(4);
          await g(`(${C}.V.spotted = true, true)`);
          await t.until(`__lulu3d.ctx.homes.debug.safes.SF.log.some(e => e.ev === "bash" && e.ok === false && e.key === ${JSON.stringify(k2)})`, "the bash stops", 6000);
          t.check("👀 seen mid-bash → it stops: not open, no cash (the strike stays)", !(await g(`${C}.V.safe.open`)) && !(await g(`${C}.V.safe.cash`)) && (await sus(k2)) === s2 + 1);
        } else t.check("the card offers 🍳 Bash it open (2nd house)", false);
      }
      await g(`(${C}.V.spotted = false, true)`);
      await leave(); await t.frames(10);
    }

    // ── 3. no day wall: the town notices instead ──
    const k3 = safeKeys[2];
    await g(`(${X}.SF.force.noCap = false, true)`);
    const saved = await g(`JSON.stringify(${X}.S.day)`);
    if (await enter(k3)) {
      await calm(); await t.frames(10);
      if (await find()) {
        await pan();
        await g(`(${X}.dayCount(), ${X}.S.day.n = 99, ${C}.V.spotted = false, ${C}.V.res.forEach(r => { r.stun = 60; }), window.__nc3 = ctx.homes.debug.force.noCatch, ctx.homes.debug.force.noCatch = true, true)`);   // (nobody to come and see: this step is about the take)
        const ok = await t.L(`(async () => { const c = __lulu3d.ctx.homes.debug.VISIT.cur; return __lulu3d.ctx.homes.debug.safes.bash(c.rt, c.V.safe); })()`);
        // (ci/limits: no wall — past the town's patience it still opens, but the families moved their cash: a thin take)
        const st3 = await g(`({ ok: ${JSON.stringify(ok)}, open: ${C}.V.safe.open, cash: ${C}.V.safe.cash, thin: ${C}.V.safe.thin, full: ${X}.cashOf(${C}.V.safe.home), spotted: !!${C}.V.spotted, log: ${X}.SF.log.slice(-3) })`);
        await g(`(ctx.homes.debug.force.noCatch = window.__nc3, true)`);
        t.check("the 100th safe of a day → it still opens (no \"tomorrow\"), but the take is thin (the town noticed)", ok === true && st3.open && st3.thin && st3.cash < st3.full, JSON.stringify(st3));
      }
      await leave(); await t.frames(10);
    }
    await g(`(Object.assign(${X}.S.day, JSON.parse(${JSON.stringify(saved)})), ${X}.SF.force.noCap = true, true)`);

    // ── 4. a guest can't: the first BONG, and she's caught ──
    const k4 = safeKeys[3];
    // (the safe in sight: she found it on an earlier visit — it shows as she comes in)
    await g(`(${X}.S.h[${JSON.stringify(k4)}] = Object.assign(${X}.S.h[${JSON.stringify(k4)}] || {}, { seen: 1 }), ${X}.SF.force.pan = true, true)`);
    if (await enter(k4, "guest")) {
      await t.frames(10);
      const st0 = await g(`({ obj: !!${C}.V.safe.obj, mode: ${C}.V.mode, adult: ${C}.V.res.some(r => r.K && r.K.adult && !r.sleep && !(r.stun > 0)) })`);
      if (st0.obj && st0.adult && st0.mode === "guest") {
        const ok = await t.L(`(async () => { const c = __lulu3d.ctx.homes.debug.VISIT.cur; return __lulu3d.ctx.homes.debug.safes.bash(c.rt, c.V.safe); })()`);
        const st = await g(`({ open: ${C}.V.safe.open, mode: ${C}.V.mode, caught: ${X}.SF.log.some(e => e.ev === "caughtGuest" && e.key === ${JSON.stringify(k4)}) })`);
        t.check("🍳 a guest bashing their safe → caught at the first BONG: no safe, the visit is a break-in", ok === false && !st.open && st.caught && st.mode === "sneak", JSON.stringify(st));
      } else t.check("a guest visit with the safe in sight and a grown-up home", false, JSON.stringify(st0));
      await leave(); await t.frames(10);
    }
    await g(`(${X}.SF.force.pan = false, ctx.homes.debug.force.noCatch = true, true)`);
    await g(`(${X}.SF.force.kind = null, ${X}.SF.force.noCap = false, true)`);
  },
};
