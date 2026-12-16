// 🚲 LOOKPASS5 #9 (ci/lookpass5-townmove) — THE TOWN'S E-BIKES RIDE, THEY DON'T JUMP. Midwood's delivery e-bikes
// (homes/crowd.js) are watched for 25 s of town time: at a corner or a street's end a bike steers round (main: it was put
// on the new lane at once — up to ~5 m sideways in one frame — and swung ~55° in a frame). Each time a bike moves, its
// speed over that step must be a bike's (≤ 1.6 × its own + 2 m/s, no teleport) and it turns ≤ 25° per 1/30 s.
module.exports = {
  name: "lookpass5townmove",
  query: "&enable=town,foot,homes",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
    await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 10000)) return;
    await g(`(ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/homes/crowd.js")]).then(([m, M]) => { const C = M.C; window.__bk = { on: false, last: new Map(), worstV: 0, worstH: 0, n: 0, turns: 0, at: null };
      m.hook("prerender", () => { const R = window.__bk; if (!R.on || !C.on) return; const f = m.ctx.frames;
        for (const p of C.peds) { if (p.kind !== "bike" || !p.out) continue; const L = R.last.get(p);
          // (a far bike steps every 3rd frame with the time saved up: its own clock p.t says how long each step was)
          if (L && (p.x !== L.x || p.z !== L.z) && p.t > L.t + 1e-4) { const st = p.t - L.t, n = Math.max(1, st * 30), d = Math.hypot(p.x - L.x, p.z - L.z), v = d / st;
            let dh = p.h - L.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; const hr = Math.abs(dh) / n * 180 / Math.PI;
            if (d < 20) { const lim = 1.6 * (p.base || 8) + 2, over = v / lim; if (over > R.worstV) { R.worstV = over; R.at = { v: +v.toFixed(1), lim: +lim.toFixed(1), d: +d.toFixed(2), n: +n.toFixed(1) }; } R.worstH = Math.max(R.worstH, hr); R.n++; if (Math.abs(dh) > 0.5) R.turns++; }
            R.last.set(p, { x: p.x, z: p.z, h: p.h, f, t: p.t }); }
          else if (!L) R.last.set(p, { x: p.x, z: p.z, h: p.h, f, t: p.t }); } }); })`);
    await t.L(`(window.__bk.on = true)`);
    await t.frames(750);
    const R = await t.L(`(window.__bk.on = false, { worstV: window.__bk.worstV, worstH: window.__bk.worstH, n: window.__bk.n, at: window.__bk.at, bikes: [...window.__bk.last.keys()].length })`);
    console.log("   · bikes", JSON.stringify(R));
    t.check(`e-bikes were watched (${R.bikes} bikes, ${R.n} steps)`, R.bikes >= 1 && R.n > 100);
    t.check(`no bike jumps — every step at a bike's speed (worst ${R.worstV.toFixed(2)} × the limit${R.at ? ": " + JSON.stringify(R.at) : ""})`, R.worstV <= 1);
    t.check(`…and they turn ≤ 25° per 1/30 s (worst ${R.worstH.toFixed(1)}°)`, R.worstH <= 25);
  },
};
