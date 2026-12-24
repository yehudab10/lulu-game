// 🕹️ A WHOLE BANK JOB WITH THE STICK AND THE BUTTONS ONLY (features/heist): she drives up, gets out, walks in, talks, turns the dial, pulls the
// door, carries two bags out, walks to her car and drives off. Nothing is teleported once the run stands in the street; every ✋ is walked to and has to
// be the one the screen offers. Says how long each part took. BW_WIDE=0 = the phone upright (default: wide).
const lib = require("../lib/bankplay.js");
const LN = 10.8;          // m from the bank's door to the middle of the lane across the street (the way out of town: Main St, west)
const UP = process.env.BW_WIDE === "0";
module.exports = {
  name: "bankwalk", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, query: "&enable=town,law,heist,foot,interiors",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, B = lib(t), V = `ctx.heist.debug.play`, p = `${V}.p`, until = (c, l, ms = 60000) => t.until(`(ctx => ${c})(__lulu3d.ctx)`, l, ms), now = () => g(`ctx.time`), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), T = [];
    await B.run(); await B.town("lakewood"); await g(`(ctx.law.hold(999), ${V}.K.know = {}, ${V}.PL.force = { guest: "" }, true)`);
    const go = await lib.walker(t), sp = await g(`(s => ({ x: s.x, z: s.z, nx: s.nx, nz: s.nz, ux: s.ux, uz: s.uz }))(ctx.town.spot("bank"))`), at = (n, u = 0) => [sp.x + sp.nx * n + sp.ux * u, sp.z + sp.nz * n + sp.uz * u];
    const part = async (l, f) => { const t0 = await now(), ok = await f(), s = (await now()) - t0; T.push([l, Math.round(s)]); return ok; }, need = (l, r) => { t.check(`${l} (${r.t} s)`, r.ok, r.why); return r.ok; };
    const hot = async (id, l, max) => { const r = await go("hot", { id }, max); if (!need(l, r)) return false; await t.tap(0); return true; };
    // the start: in the street, 45 m up from the bank, on the right side of the road
    await g(`(() => { const c = ctx.car, h = Math.atan2(${-sp.ux}, ${-sp.uz}); c.place(${at(LN, 45)[0]}, ${at(LN, 45)[1]}, h); c.vx = c.vz = 0; const n = ctx.world.road.nearest(c.pos.x, c.pos.z, c.s, {}); c.s = n.s; c.d = n.d; ctx.cam.snap(); return true; })()`);
    const t0 = await now();
    // ── a visit: look around, decide ──
    if (!await part("drive up, a look around", async () => {
      if (!need("she drives up and stops out front", await go("drive", { pts: [at(LN, 20), at(LN, 0)], stop: true }))) return false;
      await g(`(ctx.foot.start("droveOff", { line: "" }), true)`); await until(`ctx.foot.phase === "walk"`, "out of the car", 15000);
      if (!need("across the sidewalk and in at the door", await go("foot", { x: at(-3)[0], z: at(-3)[1], near: 0.2, until: "interior" }))) return false; await until(`window.__interiors.room && window.__interiors.room.ready`, "in", 30000);
      if (!await hot("founder", "👀 to the founder")) return false; await B.talk(); if (!await hot("guard", "👂 to the guard")) return false; await B.talk(); if (!await hot("vault", "🔍 to the vault")) return false; const s = await B.talk(/Do it now/); return s.some(x => /Do it now/.test(x));
    })) return;
    await until(`!!${p}`, "it's on"); await t.frames(110);
    // ── the room ──
    if (!await part("the people", async () => {
      if (!await hot("jBalloon", "🎈 to the balloon")) return false; await until(`!!${p}.balloon`, "she has it", 6000); if (!await hot("jCam", "🎈 under the camera")) return false; await until(`${p}.camera`, "the camera sees a balloon", 9000);
      if (!await hot("jTeller", "💬 to the teller")) return false; await B.talk(/very long question/); const id = await g(`window.__interiors.room.hots.filter(h => h.id.startsWith("j_line0") && h.enabled(window.__interiors.room))[0].id`); if (!await hot(id, "🙂 to the lady in line")) return false; await B.talk(); return true;
    })) return;
    if (!await part("the dial", async () => { if (!await hot("jDial", "🔓 to the dial")) return false; return need("the dial, by ear (turn, it glows, stop)", await go("dial", {}, 90)); })) return;
    if (!await part("the door", async () => { const r = await go("pull", {}, 60); return need("💪 the door, only when the words say pull", r) && await until(`${p}.open`, "open", 5000); })) return;
    await t.frames(80); const s1 = await B.see(); console.log("   ", JSON.stringify(s1));
    if (!await part("two bags", async () => { for (const n of [1, 2]) { if (!await hot("jTake", `💰 bag ${n}`)) return false; await until(`${p}.bags === ${n}`, `bag ${n}`, 6000); await t.frames(10); } return true; })) return;
    const down = await g(`(() => { const r = window.__interiors.room, c = r.set.camera.position, L = r.lulu.obj.position; return Math.atan2(c.y - (L.y + 1.1), Math.hypot(c.x - L.x, c.z - L.z)) * 180 / Math.PI; })()`); t.check(`🎥 with a bag at the vault the camera looks along the room, not down on her hair (${down.toFixed(0)}°)`, down < 42); await t.shot("bag-" + (UP ? "up" : "wide"));
    if (!await part("out of the door", async () => need("out of the front door, walking", await go("spot", { x: -7.4, z: 2.8, out: true, near: 0.1, m: 0.8 }, 60)) && await until(`ctx.state === "footRun"`, "the street", 20000))) return;
    const j = await g(`ctx.heist.job && { ph: ctx.heist.job.phase, st: ctx.heist.job.stars0, eye: 0 }`); t.check("nobody the wiser", !!j && j.ph === "quiet", JSON.stringify(j));
    const c0 = await coins(), tOut = await now();
    if (!await part("to the car and away", async () => {
      await until(`ctx.foot.phase === "walk"`, "on her feet", 9000); const c = await g(`ctx.foot.parkedCar`); if (!need("to her car", await go("foot", { x: c.x, z: c.z, near: 2.3 }))) return false; const lab = await g(`(s => s && s.ent ? s.kind : "")(ctx.foot.debug.interactables())`); t.check(`✋ at the car is the car (${lab})`, !!lab); await t.tap(0); await until(`ctx.state === "playing"`, "in the car", 15000);
      return need("she drives off", await go("drive", { pts: [at(LN, -30), at(LN, -80), at(LN, -130), at(LN, -200)], v: 14 }, 60));
    })) return;
    await until(`!ctx.heist.job`, "far enough", 9000); console.log("    paid after", Math.round(await g(`ctx.time`) - tOut), "s on the street"); t.check("💰 paid", await coins() > c0 + 1500);
    const all = Math.round((await now()) - t0); console.log("   ⏱️ ", T.map(x => x.join(" ")).join(" s · "), "s · all", all, "s (nobody reading, nobody lost)"); t.check(`⏱️ the whole job, without a pause for thought: ${all} s`, all > 60 && all < 300);
  },
};
