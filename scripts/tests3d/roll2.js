// 🤸 ci/roll2 — a roll worth pressing (the owner: "Rolling still doesn't seem to have a great use case most of the
// time"). Played through the fake controller, on foot on the highway:
//   • the roll button names what it'll do — only when it's TRUE: nothing near → a plain ROLL (no chip); a car about to
//     clip her → "□ 🚗 DODGE" (the chip) / the touch button's label
//   • 🚗 DODGE: standing in a car's way = a lost heart; the same car, a roll in the last moment = a NEAR MISS, no heart lost
//   • 🛬 TUMBLE: coming down hard = a STUMBLE (her speed drops); the roll pressed in the air = no stumble, a TUMBLE
//   • ⚡ the chain: a roll → her run is a little faster for a moment, capped with ☕ at 1.25×
//   • no exploit: rolling / sliding over and over is never faster than running over 100 m

module.exports = {
  name: "roll2",
  viewport: { width: 1280, height: 720 },
  query: `&enable=moves,foot,law,perks`,
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, R = `ctx.roll.debug.R`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return;
    await g(`(ctx.foot.debug.F.t = 99, ctx.foot.debug.F.behindT = 1e9, true)`);
    // (what the ⚡ chain + the speed are the moment a move ends)
    await t.L(`import("./js/core/ctx.js").then(m => import("./js/features/foot/bounds.js").then(B => { m.on("moves:move", () => { window.__chain = { t: __lulu3d.ctx.roll.debug.R.chainT, mul: 0 }; }); m.hook("hud", () => { if (window.__chain && !window.__chain.mul && __lulu3d.ctx.foot.debug.F) window.__chain.mul = B.speedMul(__lulu3d.ctx.foot.debug.F); }); }))`);
    t.check("the roll feature is on", await g(`!!ctx.roll && ctx.moves.on === true`));
    // her spot: the middle of a lane, a bit up the road; facing along it
    const put = async (ds = 0) => (await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "she's on her feet", 8000), put1(ds));
    const put1 = (ds) => g(`(() => { const F = ctx.foot.debug.F, rd = ctx.world.road; const s = (window.__s0 = window.__s0 || F.s + 30) + ${ds}, d = 1.75;
      const p = rd.point(s, d, {}), q = rd.point(s + 5, d, {}); F.pos.set(p.x, 0.05, p.z); F.lulu.obj.position.copy(F.pos); F.vel.set(0, 0, 0);
      F.y = 0; F.vy = 0; F.air = false; F.landT = 0; F.lulu.obj.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); window.__fwd = [q.x - p.x, q.z - p.z];
      if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.atan2(q.x - p.x, q.z - p.z); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    const cue = () => t.L(`(() => { const c = document.getElementById("rollCue"); return c && !c.classList.contains("hidden") ? c.textContent : ""; })()`);
    const car = (back = 42, v = 20) => g(`(() => { const F = ctx.foot.debug.F; const n = ctx.world.road.nearest(F.pos.x, F.pos.z, F.s, {});
      const c = ctx.traffic.add("sedan", n.s - ${back}, n.d, 1, ${v}); c.data.footAttn = false; c.data.footHonk = true; window.__car = c; return !!c; })()`);
    const dropCar = () => g(`(window.__car && ctx.traffic.cars.includes(window.__car) && ctx.traffic.remove(window.__car), window.__car = null, true)`);

    // ── the label is only there when it's true ──
    await step("label", async () => {
      await put();
      await t.frames(6);
      t.check("nothing near → a plain ROLL: no chip, nothing lit", (await g(`ctx.roll.use`)) === null && (await cue()) === "", JSON.stringify({ use: await g(`ctx.roll.use`), cue: await cue() }));
    });

    // ── 🚗 DODGE: standing in a car's way costs a heart… ──
    await step("hit", async () => {
      await put(60); await t.frames(4);
      const h0 = await g(`ctx.G.hearts`);
      await car();
      await t.until(`__lulu3d.ctx.foot.phase === "knock" || __lulu3d.ctx.G.hearts !== ${h0}`, "the car clips her", 8000);
      const h1 = await g(`ctx.G.hearts`);
      t.check("standing in a car's way: clipped, a heart lost (today's rule)", h1 === h0 - 1, `${h0} → ${h1}`);
      await dropCar();
      await t.until(`__lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.G.invT <= 0`, "she's up again", 10000);
      await g(`(ctx.G.hearts = ${h0}, true)`);
    });

    // ── …and a roll in the last moment is a near miss ──
    await step("dodge", async () => {
      await put(100);
      await t.frames(4);
      const h0 = await g(`ctx.G.hearts`), n0 = await g(`${R}.n.carDodge || 0`);
      await car();
      if (!await t.until(`__lulu3d.ctx.roll.use === "carDodge"`, "DODGE lights up as the car closes in", 8000)) return;
      // (read and pressed in ONE go: the car is 0.7 s away and the game goes on between two of the test's commands; on a busy machine it had
      //  hit her before the □ came)
      const lit = await g(`(() => { const F = ctx.foot.debug.F, c = window.__car, q = document.getElementById("rollCue"), b = document.getElementById("tRoll");
        const r = { cue: q && !q.classList.contains("hidden") ? q.textContent : "", ttc: +((Math.hypot(c.x - F.pos.x, c.z - F.pos.z) - 2.6) / c.speed).toFixed(2), touch: !!b && b.classList.contains("lit") && /DODGE/.test(b.textContent) };
        __btn(2, 1); return r; })()`);
      await t.frames(2); await t.L(`__btn(2, 0)`); await t.frames(1);
      t.check("the chip names it: □ 🚗 DODGE (a pad)", /DODGE/.test(lit.cue) && /□|X|Y/.test(lit.cue), lit.cue);
      t.check("…in the last moment (under a second before it hits)", lit.ttc < 1.0 && lit.ttc > 0, String(lit.ttc));
      // the touch button says it too
      t.check("…the touch 🤸 button's label says DODGE + it's lit", lit.touch);
      t.check("□ → a roll", await g(`ctx.moves.debug.foot().on`));
      await t.frames(3);
      await t.shot("dodge-roll");
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on && __lulu3d.ctx.foot.phase === "walk"`, "the roll ends", 5000);
      await t.frames(30);
      const out = await g(`({ hearts: ctx.G.hearts, phase: ctx.foot.phase, n: ${R}.n.carDodge || 0, q: ctx.moves.save.q.carDodge || 0 })`);
      t.check("🚗 NEAR MISS: the car went right over where she was, no heart lost", out.hearts === h0 && out.phase === "walk" && out.n === n0 + 1 && out.q >= 1, JSON.stringify(out));
      await dropCar();
      await t.frames(6);
      t.check("…the chip goes out once the car's past", (await cue()) === "");
    });

    // ── 🛬 TUMBLE ──
    const drop = (h) => g(`(() => { const F = ctx.foot.debug.F, f = window.__fwd, l = Math.hypot(f[0], f[1]); F.y = ${h}; F.vy = 0; F.air = true; F.peak = ${h};
      F.vel.set(f[0] / l * 7, 0, f[1] / l * 7); return true; })()`);
    await step("stumble", async () => {
      await put(140); await t.frames(4);
      const s0 = await g(`${R}.stumbles`);
      await drop(5);
      await t.frames(3);
      t.check("coming down hard: the button says TUMBLE", (await g(`ctx.roll.use`)) === "tumble" && /TUMBLE/.test(await cue()), String(await cue()));
      await t.until(`!__lulu3d.ctx.foot.airborne`, "she lands", 5000);
      await t.frames(1);
      const st = await g(`({ n: ${R}.stumbles, v: +Math.hypot(ctx.foot.debug.F.vel.x, ctx.foot.debug.F.vel.z).toFixed(2) })`);
      t.check("no roll: a STUMBLE (her speed drops)", st.n === s0 + 1 && st.v < 4, JSON.stringify(st));
      await t.frames(30);
    });
    await step("tumble", async () => {
      await put(170); await t.frames(4);
      const s0 = await g(`${R}.stumbles`), n0 = await g(`${R}.n.tumble || 0`);
      await drop(5);
      await t.frames(3);
      await t.tap(2);                   // (pressed in the air: it rolls out of the landing)
      await t.until(`__lulu3d.ctx.moves.debug.foot().on`, "she rolls out of the landing", 5000);
      const v = await g(`ctx.moves.debug.FOOT && ctx.foot.debug.F.vel ? +Math.hypot(ctx.foot.debug.F.vel.x, ctx.foot.debug.F.vel.z).toFixed(2) : 0`);
      await t.shot("tumble");
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on`, "the tumble ends", 5000);
      const st = await g(`({ n: ${R}.stumbles, tumbles: ${R}.n.tumble || 0, chain: +window.__chain.t.toFixed(2) })`);
      t.check("🛬 TUMBLE: no stumble, she kept her speed rolling out", st.n === s0 && st.tumbles === n0 + 1 && v >= 6.5, JSON.stringify(Object.assign(st, { v })));
      // ⚡ the chain: right after a roll her run is faster — and with ☕ it never passes 1.25×
      const mul = await t.L(`+window.__chain.mul.toFixed(3)`);
      t.check("⚡ the chain: right after a roll she runs a little faster", st.chain > 0 && mul > 1.05 && mul <= 1.25, `${mul} (chain ${st.chain})`);
      if (await g(`!!(ctx.perks && ctx.perks.give)`)) {
        await g(`(ctx.perks.give("coffee", { quiet: true }), ${R}.chainT = 1, true)`);
        const mul2 = await t.L(`import("./js/features/foot/bounds.js").then(m => +m.speedMul(__lulu3d.ctx.foot.debug.F).toFixed(3))`);
        t.check("…☕ coffee + the chain: capped at 1.25×", mul2 <= 1.25 && mul2 >= 1.2, String(mul2));
        await g(`(ctx.perks.debug.S.on = {}, ${R}.chainT = 0, true)`);
      }
    });

    // ── 🌳 HIDE: a cop on her tail, a tree beside her — roll in behind it and he loses her ──
    const F_ = `ctx.foot.debug.F`;
    const chaseOn = async (back) => {
      await g(`(${F_}.chaseCool = 0, true)`);
      await g(`(() => { const p = ctx.foot.pos, f = window.__fwd, l = Math.hypot(f[0], f[1]); return !!ctx.foot.startChase({ x: p.x - f[0] / l * ${back}, z: p.z - f[1] / l * ${back} }); })()`);
      return t.until(`!!__lulu3d.ctx.foot.debug.F.chase`, "a cop on her tail", 10000);
    };
    const endChase = () => g(`(() => { const F = ${F_}; if (F.chase) { F.chase.giveUp = 0.01; } ctx.roll.endHide(); return true; })()`);
    // a tree 1.6 m ahead of her, right in line with him (the auto-aim goes round its side)
    const tree = () => g(`(() => { const F = ${F_}, f = window.__fwd, l = Math.hypot(f[0], f[1]); const ch = ctx.world.activeChunks().find(c => Math.abs(c.s0 + 100 - F.s) < 120) || ctx.world.activeChunks()[0];
      window.__tree = { x: F.pos.x + f[0] / l * 1.6, z: F.pos.z + f[1] / l * 1.6, r: 0.9, kind: "tree" }; ch.colliders.push(window.__tree); window.__treeCh = ch; return true; })()`);
    const untree = () => g(`(() => { const ch = window.__treeCh, i = ch ? ch.colliders.indexOf(window.__tree) : -1; if (i >= 0) ch.colliders.splice(i, 1); return true; })()`);
    await step("hide", async () => {
      // without hiding: he's still after her 4 s later
      await put(230); await t.frames(4);
      if (!await chaseOn(16)) return;
      await t.frames(20);
      const still = await g(`!!(${F_}.chase && !${F_}.chase.giveUp)`);
      t.check("no cover, no roll: the cop's still on her", still);
      await endChase();
      await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "he's gone", 6000);
      // a tree beside her: HIDE lights up
      await put(260); await t.frames(4);
      await tree();
      if (!await chaseOn(16)) return;
      if (!await t.until(`__lulu3d.ctx.roll.use === "hide"`, "HIDE lights up", 4000)) { await untree(); return; }
      t.check("the chip says □ 🌳 HIDE", /HIDE/.test(await cue()), await cue());
      await t.shot("hide-lit");
      await t.tap(2);
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on`, "the roll ends", 4000);
      const h = await g(`({ hide: !!${R}.hide, n: ${R}.n.hide || 0, d: +Math.hypot(${F_}.pos.x - __tree.x, ${F_}.pos.z - __tree.z).toFixed(2) })`);
      t.check("🌳 rolled in behind the tree: hidden", h.hide && h.n === 1, JSON.stringify(h));
      await t.frames(6);
      await t.shot("hide-search");
      const t0 = await g(`ctx.time`);
      await t.until(`!__lulu3d.ctx.foot.debug.F.chase || !!__lulu3d.ctx.foot.debug.F.chase.giveUp`, "he gives up", 8000);
      const gave = await g(`({ gone: !${F_}.chase || !!${F_}.chase.giveUp, dt: +(ctx.time - ${t0}).toFixed(2), st: L3.state })`);
      t.check("…he searches, then gives up within ~3 s (a chase that used to need 32 m of running)", gave.gone && gave.dt < 4 && gave.st === "footRun", JSON.stringify(gave));
      await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "he walks off", 6000);
      // spotted: hide again, then step out from behind it — he's back on her
      await put(290); await t.frames(4);
      await untree(); await tree();
      if (!await chaseOn(16)) return;
      await t.until(`__lulu3d.ctx.roll.use === "hide"`, "HIDE again", 4000);
      await t.tap(2);
      await t.until(`!__lulu3d.ctx.moves.debug.foot().on`, "the roll ends", 4000);
      await g(`(() => { const F = ${F_}, f = window.__fwd, l = Math.hypot(f[0], f[1]); F.pos.x -= f[1] / l * 4; F.pos.z += f[0] / l * 4; return true; })()`);
      await t.frames(4);
      t.check("…breaking cover: spotted, the chase is back on", !(await g(`!!${R}.hide`)) && (await g(`!!(${F_}.chase && !${F_}.chase.giveUp)`)));
      await endChase();
      await untree();
      await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "he's gone", 6000);
    });

    // ── no speed exploit: 100 m running vs rolling / sliding the whole way ──
    await step("exploit", async () => {
      const run = async (how) => {
        await put(330); await t.frames(4);
        await g(`(window.__p0 = [ctx.foot.debug.F.pos.x, ctx.foot.debug.F.pos.z], window.__t0 = ctx.time, true)`);
        await t.stick(0, -1);
        if (how !== "roll") await t.hold(5, 1);           // (RB: sprint — □ while sprinting = a SLIDE)
        let n = 0;
        for (let k = 0; k < 400; k++) {
          const d = await g(`Math.hypot(ctx.foot.debug.F.pos.x - __p0[0], ctx.foot.debug.F.pos.z - __p0[1])`);
          if (d >= 100) break;
          if (how !== "run") { await t.tap(2); n++; } else await t.frames(4);
        }
        const out = await g(`({ d: +Math.hypot(ctx.foot.debug.F.pos.x - __p0[0], ctx.foot.debug.F.pos.z - __p0[1]).toFixed(1), t: +(ctx.time - __t0).toFixed(2), moves: ctx.moves.debug.foot().n })`);
        await t.stick(0, 0); await t.hold(5, 0);
        await t.until(`!__lulu3d.ctx.moves.debug.foot().on`, "the last move ends", 3000);
        await t.frames(10);
        out.v = +(out.d / out.t).toFixed(2);
        return out;
      };
      const a = await run("run"), b = await run("slide"), c = await run("roll");
      t.check("100 m: sliding over and over is NOT faster than running", b.v <= a.v * 1.01, JSON.stringify({ run: a, slide: b }));
      t.check("100 m: rolling over and over is NOT faster than running", c.v <= a.v, JSON.stringify({ run: a, roll: c }));
    });
  },
};
