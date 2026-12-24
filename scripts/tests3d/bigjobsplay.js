// 💼 ONE BIG JOB FROM THE FIRST WORD TO THE PAY, IN ONE GO (features/bigjobs, ci/bigjobs): the piano. Mrs. Perlstein comes up to her on Avenue J, she says yes,
// walks to her car, drives out of Midwood, down the real highway to Lakewood's exit, ties the piano down, tows it round to Midwood, and takes it up
// four flights and out of the window. Nothing is jumped: a bot at the wheel (the self-driving Tushla's own follower on the coach's line, 66 mph on the
// highway out, 58 with the piano, 28 in town), her walking speed on foot, and every line stays up as long as it takes to read. → the minutes, step by step (rules.js › MINUTES is held to it).
module.exports = {
  name: "bigjobsplay", viewport: { width: 480, height: 300 }, query: "&enable=town,foot,interiors,bigjobs,lulu,pins,phone,law,cars,fuel,homes", minutes: 12,
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!process.env.BJ_PLAY) { console.log("    (a stopwatch run of about twelve minutes through live traffic: only when asked, BJ_PLAY=1)"); return; }
    const g = t.game, W = "__lulu3d.", D = "ctx.bigjobs.debug", J = "ctx.bigjobs.job";
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(${D}.F.holy = false, ctx.town.load("midwood"), ctx.town.load("lakewood"), true)`); await t.until(`${W}ctx.town.loaded("midwood") && ${W}ctx.town.loaded("lakewood")`, "both towns", 90000);
    await g(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.home.exitS, speed: 0 }), true)`); await t.until(`${W}ctx.town.active && !${W}ctx.town.transitioning`, "in midwood", 60000); await g(`(ctx.town.debug.place("Avenue J", 60, 4.4, 0, 1), true)`); await t.frames(10);
    await t.L(`(${install})()`); await g(`(ctx.foot.start("parked", { noIntro: true }), ${D}.days(2), ${D}.A.force = true, ${D}.ST.auto = 0.8, true)`); const T0 = await g(`ctx.time`), marks = []; let last = T0;
    const mark = async n => { const now = await g(`ctx.time`); marks.push(`${n} ${((now - last) / 60).toFixed(1)}`); console.log(`    … ${n}: ${((now - last) / 60).toFixed(2)} min`); last = now; };
    const till = async (w, n, ms) => { const say = process.env.BJ_LOG && setInterval(() => bot("where").then(x => console.log("      " + n + " " + JSON.stringify(x))).catch(() => 0), 15000); try { return await till_(w, n, ms); } finally { clearInterval(say); } };
    const till_ = async (w, n, ms) => { if (await t.until(`(() => { const B = window.__play; if (B.err) return true; try { return !!(${w}); } catch (e) { return false; } })()`, n, ms) && !await t.L(`window.__play.err`)) return true; t.check(n, false, JSON.stringify(await t.L(`window.__play.where()`))); throw new Error(n); };
    const bot = (what, ...a) => t.L(`window.__play.${what}(${a.map(x => JSON.stringify(x)).join()})`), pos = id => `(() => { const s = ${W}ctx.foot.spots().find(s => s.id === ${JSON.stringify(id)}); return s && s.pos(); })()`, hand = async (id, n) => { await t.L(`window.__play.walkTo(() => ${pos(id)}, 1.0)`); await till(`!window.__play.walk`, "walks to " + n, 60000); await g(`(ctx.foot.spots().find(s => s.id === ${JSON.stringify(id)}).act(), true)`); await t.frames(6); await till(`!${W}ctx.dialogOpen && !${W}${D}.A.busy`, n, 90000); };
    const car = async () => { await t.L(`window.__play.walkTo(() => { const c = ${W}ctx.foot.parkedCar; return c; }, 2.6)`); await till(`!window.__play.walk`, "to the car", 90000); await g(`ctx.foot.debug.getIn()`); await till(`${W}ctx.state === "playing" && !${W}ctx.foot.active`, "at the wheel", 30000); }, out = async () => { await g(`ctx.foot.exitCar()`); await till(`${W}ctx.state === "footRun" && ${W}ctx.foot.phase === "walk"`, "out of the car", 30000); };

    await till(`${W}${D}.A.a && ${W}${D}.A.said`, "somebody calls her", 60000); await till(`(() => { const p = ${pos("ask")}, m = ${W}ctx.foot.pos; return p && Math.hypot(p.x - m.x, p.z - m.z) < 2.7; })()`, "she's here", 30000); await hand("ask", "the first word to yes"); t.check("she said yes to Mrs. Perlstein", await g(`${J} && ${J}.step`) === "go"); await mark("the asking");
    await car(); await bot("drive", "midwood", "lakewood", "from"); await till(`!window.__play.route && ${W}ctx.town.active && ${W}ctx.town.id === "lakewood"`, "to Lakewood by road", 900000); await mark("to Lakewood"); await out();
    await t.L(`window.__play.walkTo(() => { const T = ${W}${D}.TOW; return T.g ? { x: T.x, z: T.z } : null; }, 9)`); await till(`!window.__play.walk && ${W}${J}.step === "load"`, "Yossel and the trailer", 60000); for (let i = 0; i < 4; i++) await hand("ring" + i, "strap " + (i + 1)); t.check("four straps", await g(`${J}.tied.every(Boolean)`)); await hand("yossel", "hitch it up"); if (await g(`${J}.step`) !== "tow") t.check("her car is near enough to hitch", false, JSON.stringify(await bot("where"))); await mark("tying it down");
    await car(); await bot("drive", "lakewood", "midwood", "door"); await till(`!window.__play.route && ${W}ctx.town.active && ${W}ctx.town.id === "midwood"`, "the piano to Midwood by road", 900000); const tune = await g(`${J}.tune`), said = await g(`${J}.said | 0`).then(n => n.toString(2).replace(/0/g, "").length), notes = await g(`${D}.TOW.i`); await mark("the tow"); t.check("it played the whole way, and the tuning is mostly still there", notes > 60 && tune > 0.6 && tune <= 1, `${notes} notes, tuning ${tune.toFixed(2)}, ${await g(`${J}.tied.filter(Boolean).length`)} straps`); t.check("the road isn't empty: four things on the way out, a new line now and then on the way back, one from whoever's waiting", await g(`${J}.o`) === 4 && said >= 5 && await g(`${J}.wrote`) === 1, `${said} lines`); await out();
    await t.L(`window.__play.walkTo(() => ${pos("stairs")}, 1.0)`); await till(`!window.__play.walk && ${pos("stairs")}`, "to her door", 60000); await g(`(ctx.foot.spots().find(s => s.id === "stairs").act(), true)`); await till(`${W}${D}.ST.rt && ${W}${D}.ST.rt.data.bj`, "on the stairs", 60000); await till(`${W}ctx.bigjobs.done.length === 1`, "five floors, and paid", 900000); await mark("the stairs"); await till(`!${W}${D}.ST.rt && ${W}ctx.state === "footRun"`, "out on Avenue M again", 60000);
    const r = await g(`ctx.bigjobs.done[0]`), mins = (await g(`ctx.time`) - T0) / 60, R = await t.L(`import("./js/features/bigjobs/rules.js").then(m => m.MINUTES.piano)`), km = await t.L(`window.__play.m / 1000`); console.log(`    ${marks.join(" · ")} = ${mins.toFixed(1)} min, ${km.toFixed(1)} km`);
    t.check(`played well, paid well: ${r.n} for ${mins.toFixed(1)} min`, r.id === "piano" && r.n > 1200, JSON.stringify(r)); t.check(`the money table's minutes are the played ones (${R})`, Math.abs(mins - R) < 2.5, mins.toFixed(1)); t.check("nothing threw", !await g(`${D}.err()`), await g(`${D}.err()`));
  },
};

// ── in the page: at the wheel, on foot, and reading ──
function install() {
  return Promise.all([import("./js/core/ctx.js"), import("./js/features/dealers/route.js"), import("./js/features/coach/path.js"), import("./js/features/bigjobs/data.js")]).then(([m, RT, CP, DT]) => {
    const ctx = m.ctx, B = window.__play = { route: null, walk: null, err: null, m: 0, read: 0, leg: "", held: [], passes: 0 },  PI = DT.PIANO; RT.NAV.OFF = 16; let HW = 0, lx = null, lz = 0;
    B.where = () => ({ err: B.err, leg: B.leg, pulled: B.pulled, state: ctx.state, town: ctx.town.id, dlg: !!ctx.dialogOpen, walk: !!B.walk, km: +(B.m / 1000).toFixed(2), car: { s: Math.round(ctx.car.s), d: +ctx.car.d.toFixed(1), v: +(ctx.car.vF || 0).toFixed(1) }, near: Math.abs(ctx.car.vF || 0) < 2 && B.route ? obs() : 0, route: B.route && { fail: B.route.fail, i: B.route.i, n: (B.route.pts || []).length, lat: +(B.route.lat || 0).toFixed(1) }, foot: ctx.foot.active && ctx.foot.phase, held: B.held.slice(-4), passes: B.passes, job: ctx.bigjobs.job });
    const obs = () => { const ob = RT.routeDebug.obstacles(), c = ctx.car, f = [Math.sin(c.h), Math.cos(c.h)], l = []; for (let i = 0; i < ob.length; i += 3) { const x = ob[i] - c.pos.x, z = ob[i + 1] - c.pos.z, a = x * f[0] + z * f[1], q = x * f[1] - z * f[0]; if (Math.abs(a) < 18 && Math.abs(q) < 9) l.push([+a.toFixed(1), +q.toFixed(1)]); } return l; };
    const make = pts => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); return { kind: "road", pts, cum, i: 0, along: 0, lat: 0, hold: 0, stops: 0, stuckT: 0 }; };
    B.walkTo = (f, stop) => { B.walk = { f, stop, t: 0 }; return 1; };
    B.drive = (from, to, end) => { HW = (end === "from" ? 66 : 58) / 2.237; const eA = ctx.town.highwayS, eB = ctx.town.exitOf(to, eA + 200), P = CP.build(from, eA, to, eB); if (!P) { B.err = "no way from " + from + " to " + to + " " + eA + " " + eB; return 0; } B.path = P; B.to = to; B.end = end; B.leg = "out"; B.leg = "pull"; B.route = pull(); return 1; };
    // (parked at the kerb: she pulls out into her lane first, then the streets take over)
    const pull = () => { const c = ctx.car, W = ctx.world.road, o = W.at(c.s, {}), dir = Math.cos(c.h - o.h) >= 0 ? 1 : -1, pts = [{ x: c.pos.x, z: c.pos.z, v: 3 }]; for (const [f, k] of [[7, 0.45], [14, 0], [20, 0], [26, 0]]) { const lane = dir * 1.75, q = W.point(c.s + dir * f, lane + (c.d - lane) * k, {}); pts.push({ x: q.x, z: q.z, v: 4 }); } B.pulled = { s: c.s, d: c.d, dir, st: ctx.town.street && ctx.town.street.name }; return make(pts); };
    const out = () => { const P = B.path, R = RT.buildTown(P.xs[0], P.xs[1], { townMph: 28 }); if (!R || R.fail) { B.err = "no street " + (R && R.fail); return R; } B.leg = "out"; return R; };
    const road = () => { const P = B.path, pts = []; for (let i = 1; i < P.n; i++) { const free = i > P.hw0 - 6 && i < P.hw1; pts.push({ x: P.xs[i * 2], z: P.xs[i * 2 + 1], v: i === P.tIdx ? 1.2 : free ? HW : Math.max(3, P.vs[i]) }); if (i > P.town0 + 14) break; } B.leg = "road"; return make(pts); };
    // (the highway: whichever of her two lanes is freer, looked at every second and a half — nobody sits behind a truck for five miles)
    const pass = (R, dt) => {
      const P = B.path, k0 = R.i; if (B.leg !== "road" || (B.look = (B.look || 0) - dt) > 0) return; B.look = 1.2; const n = i => i + 1 > P.hw0 + 4 && i + 1 < P.hw1 - 8; if (!n(k0) || !n(k0 + 3)) return;
      const c = ctx.car, f = [Math.sin(c.h), Math.cos(c.h)], lat = (R.off || 0), gap = [60, 60]; for (const o of ctx.traffic.cars) { const x = o.x - c.pos.x, z = o.z - c.pos.z, a = x * f[0] + z * f[1], l = x * f[1] - z * f[0] + lat; if (a < -20 || a > 60) continue; const q = Math.abs(l) < 1.8 ? 0 : Math.abs(l - 3.5) < 1.8 ? 1 : -1; if (q >= 0) gap[q] = Math.min(gap[q], a < 9 ? 0 : a); }
      const now = lat ? 1 : 0, to = gap[now] < 34 && gap[1 - now] > gap[now] + 14 ? 1 - now : now; if (to === now || ctx.time < (B.passT || 0) || ctx.car.vF < 8) return; B.passT = ctx.time + 5; R.off = to * 3.5; B.passes++;
      for (let i = k0 + 2; i < R.pts.length - 1; i++) { const p = R.pts[i], q = R.pts[i + 1]; if (!p.b) p.b = [p.x, p.z]; const qb = q.b || [q.x, q.z], L = Math.hypot(qb[0] - p.b[0], qb[1] - p.b[1]) || 1, on = n(i) ? R.off : 0; p.x = p.b[0] + (qb[1] - p.b[1]) / L * on; p.z = p.b[1] - (qb[0] - p.b[0]) / L * on; }
    };
    // (held up by something that won't move: what anybody at a wheel does — a bit over the line, round it, and back)
    const round = R => {
      const c = ctx.car, ob = RT.routeDebug.obstacles().slice(), f = [Math.sin(c.h), Math.cos(c.h)], near = []; for (let i = 0; i < ob.length; i += 3) { const x = ob[i] - c.pos.x, z = ob[i + 1] - c.pos.z, a = x * f[0] + z * f[1], l = x * f[1] - z * f[0]; if (a > 0 && a < 16 && Math.abs(l) < 9) near.push([+a.toFixed(1), +l.toFixed(1), ob[i + 2]]); }
      const side = (B.stuck & 1) ? 3.5 : -2.6, a0 = R.along; B.held.push({ leg: B.leg, km: +(B.m / 1000).toFixed(2), side, near }); R.stuckT = 0;
      for (let k = R.i + 1; k < R.pts.length - 1; k++) { const u = R.cum[k] - a0; if (u > 34) break; const p = R.pts[k], q = R.pts[k + 1], L = Math.hypot(q.x - p.x, q.z - p.z) || 1, w = Math.min(1, u / 5) * Math.min(1, (34 - u) / 9), ox = (q.z - p.z) / L, oz = -(q.x - p.x) / L; p.nx = p.x + ox * side * w; p.nz = p.z + oz * side * w; p.v = Math.min(p.v || 3, 4); }
      for (const p of R.pts) if (p.nx != null) { p.x = p.nx; p.z = p.nz; p.nx = null; }
    };
    m.hook("controls", (ctl, dt) => {
      if (!B.route || B.err) return; const R = B.route; pass(R, dt); if (B.back > 0) { B.back -= dt; Object.assign(ctl, { steer: 0, throttle: 0, brake: (ctx.car.vF || 0) > -2 ? 0.5 : 0, hold: false, handbrake: false }); if (B.back <= 0) { B.stuck = (B.stuck || 0) + 1; round(R); } return; }
      // (pinned, on the open road: she backs up a little and goes round, like anybody)
      if (B.leg === "road" && R.i > B.path.hw0 + 2 && R.i < B.path.hw1 && Math.abs(ctx.car.vF || 0) < 2.5) { if ((B.slow = (B.slow || 0) + dt) > 5) { B.slow = 0; B.back = 2.6; return; } } else B.slow = 0;
      const r = RT.follow(R, dt, { townMph: 28, cap: HW }); if (!r.done) { Object.assign(ctl, r); return; } Object.assign(ctl, { steer: 0, throttle: 0, brake: 1, handbrake: false });
      if (r.done === "off" || (r.done === "stuck" && (B.stuck = (B.stuck || 0) + 1) > 14)) { B.err = r.done + " on " + B.leg; return; } if (r.done === "stuck") { round(R); return; }
      if (B.leg === "pull") B.route = out(); else if (B.leg === "out") B.route = road(); else if (B.leg === "road") B.leg = "in"; else if (B.leg === "in") { B.route = null; B.leg = "there"; }
    }, -50);
    m.hook("prerender", dt => {
      try {
        dt = Math.min(0.1, dt || 0.033); if (ctx.state === "playing") { const p = ctx.car.pos; if (lx != null) B.m += Math.min(5, Math.hypot(p.x - lx, p.z - lz)); lx = p.x; lz = p.z; }
        // (the town's own streets take over once she's really in it)
        if (B.leg === "road" && ctx.town.active && ctx.town.id === B.to && !ctx.town.transitioning && B.route && B.route.i > B.path.tIdx) { const L = B.end === "from" ? PI.from.near : PI.door.local, w = ctx.town.plan.world(L[0], L[1]), R = RT.buildTown(w.x, w.z, { townMph: 28 }); if (R && !R.fail) { B.route = R; B.leg = "in"; } }
        const w = B.walk; if (!w || ctx.state !== "footRun" || ctx.dialogOpen) return; const q = w.f(); if (!q) { if ((w.t += dt) > 40) B.err = "nobody to walk to"; return; } const F = ctx.foot.debug.F, dx = q.x - F.pos.x, dz = q.z - F.pos.z, d = Math.hypot(dx, dz); if (d <= w.stop) { B.walk = null; return; } const s = Math.min(d, 3.4 * dt); F.pos.x += dx / d * s; F.pos.z += dz / d * s; F.h = Math.atan2(dx, dz); F.camYaw = F.h;
      } catch (e) { B.err = String(e && e.stack || e).slice(0, 400); }
    });
    // she reads: about fifteen letters a second, and a moment to choose (on the game's own clock, indoors too: a hook only runs outside)
    let was = ctx.time; const read = () => {
      requestAnimationFrame(read); const dt = Math.max(0, Math.min(0.5, ctx.time - was)); was = ctx.time;
      if (ctx.dialogOpen) { const el = document.getElementById("dialog"), o = el.querySelectorAll(".opt"), s = el.textContent; if (s !== B.txt && !(B.txt && s.startsWith(B.txt.slice(0, 12)))) { B.txt = s; B.read = 0; } B.read += dt; if (B.read > Math.max(1.4, s.length / 15) + (o.length ? 0.8 : 0)) { B.read = 0; B.txt = null; if (o.length) o[0].click(); else el.click(); } } else B.txt = null;
    };
    read(); return 1;
  });
}
