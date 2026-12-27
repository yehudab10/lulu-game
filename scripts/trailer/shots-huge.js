// 🎬 The new stories, for the two HUGE films (2026-12-24): the bank played inside, the feds, Seconds, Dr. Lulu, the boss who won't wake up, the hitwoman who can't,
// the night watch, Tunkel's, one inch a night, many hands, the Nudnik, window 2. Each is reached by the game's own test (bytest.js); by() = the game goes on alone from
// there, on() = the test keeps playing while we film. Same shape as shots.js.
const BT = require("./bytest.js"), SHOTS = require("./shots-big.js"), { by, two, mv, quiet, bare, push, LIFT, HERS, ZERO } = SHOTS.K;
/** The test goes on playing under our camera (or the game's own: cam = none). */
const on = (file, label, dur, cam, { env = {}, more = {}, after, n, lead } = {}) => ({ dur, get open() { Object.assign(process.env, env); return BT.openOf(file, more); }, async setup(s) { await BT.on(s, file, label, { env, n, lead }); await quiet(s); if (after) await after(s); await cam(s); } });
/** …from the first frame where the game says so. */
const when = (file, code, dur, cam, { env = {}, more = {}, after } = {}) => ({ dur, get open() { Object.assign(process.env, env); return BT.openOf(file, more); }, async setup(s) { await BT.driven(s, file, code, { env }); await quiet(s); if (after) await after(s); await cam(s); } });
/** The same with the game's own box left in the picture (a joke is in it). */
const said = (file, label, dur, env = {}, more = {}) => ({ dur, get open() { Object.assign(process.env, env); return BT.openOf(file, more); }, async setup(s) { await BT.until(s, file, label, { env }); await LIFT(s); } });
const game = async s => { await s.g(`(T.cam = null, 1)`); }, HG = part => ({ env: { HUNGRY_SHOTS: "1", HUNGRY_PART: part } }), noon = `(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), 1)`;
const LATE = { env: { LATE_SHOTS: "1" } };
/** The launch: close to the pad, or from far off when it is over its own cloud. */
const LIFTOFF = far => ({ dur: 5, get open() { return Object.assign(BT.openOf("spacelaunch"), { quality: "high" }); }, async setup(s) {
    const C = "ctx.space.debug.clock", R = "ctx.space.debug.Site.siteDebug.R"; await s.g(`(L3.startRun({ mode: "cruise", quick: true, s: 10200 }), ctx.G.invT = 1e9, ${C}.force.rest = false, ${C}.force.end = "go", ${C}.force.t = 900000 - 400, ctx.traffic.config.enabled = false, ctx.traffic.clear(), 1)`); await s.frames(10); await s.g(`(() => { const S0 = 10245, p = ctx.world.highway.point(S0, -5.2, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = S0; ctx.car.d = -5.2; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return 1; })()`); await s.until(`!!${R}.S`, "the site"); await s.frames(10);
    await s.g(`(${C}.force.t = 900000 - 30, 1)`); await s.g(`(() => { const p = ctx.space.frame().w(-3, 0, 52); ctx.foot.start("parked", { at: { x: p.x, z: p.z }, noIntro: true }); return 1; })()`); await s.until(`ctx.state === "footRun"`, "on foot"); await s.frames(30); await bare(s);
    await s.g(`(${C}.force.t = 900000 - 0.8, 1)`); await s.frames(20); console.log("    launch", await s.g(`(() => { const o = ${R}.ship.obj, q = ${R}.f.w(o.position.x, 0, o.position.z), f = ctx.foot.obj.position; T.fb = { x: f.x, y: 0, z: f.z, h: Math.atan2(q.x - f.x, q.z - f.z) }; ctx.foot.obj.rotation.y = T.fb.h; const F = ctx.foot.debug.F; F.h = T.fb.h; T.ld = Math.hypot(q.x - f.x, q.z - f.z); return JSON.stringify([o.position, T.ld]); })()`));
    await SHOTS.K.H.upd(s, `ctx.space.debug.clock.force.t = 900000 - 0.4 + ${far ? 9 : 0} + Math.max(0, t) * 2.2; T.ly = ctx.space.debug.Site.siteDebug.R.ship.obj.position.y;`);
    await s.g(`(() => { ctx.foot.obj.visible = false; const o = ${R}.ship.obj, q = ${R}.f.w(o.position.x, 0, o.position.z), f = T.fb, d = Math.hypot(f.x - q.x, f.z - q.z), A = ${far ? 0 : +(process.env.LA || 288)} * Math.PI / 180, u0 = (f.x - q.x) / d, v0 = (f.z - q.z) / d, ux = u0 * Math.cos(A) + v0 * Math.sin(A), uz = v0 * Math.cos(A) - u0 * Math.sin(A), D = ${far ? 150 : +(process.env.LD || 70) + (s.tall ? 6 : 0)}; const p0 = [q.x + ux * D + uz * 10, 1.4, q.z + uz * D - ux * 10]; T.cam = t => { const e = Math.min(1, t / 5), y = Math.max(0, (T.ly || 3) - 3); return { p: [p0[0] - ux * e * 5, 1.4 + e * 0.8, p0[2] - uz * e * 5], l: [q.x, ${s.tall ? 15 : 13} + y * 0.95, q.z], f: ${far ? (s.tall ? 34 : 24) : s.tall ? 44 : 34}, r: 0 }; }; return 1; })()`); } });
const B = {
  // ── the slow game ──
  boss: on("bossnap", "shake", 4.4, s => push(s, s.tall ? 0.7 : 0.1, s.tall ? 1.3 : 0.5, 4.4, s.tall ? -0.05 : 0)),
  // (our hand on the clay: the chin comes down, further than anybody asked, and springs back)
  drface: by("drlulu", "chair", 4, s => push(s, s.tall ? 0.1 : 0.12, s.tall ? 0.24 : 0.36, 4), { after: async s => { await SHOTS.K.H.upd(s, `const S = window.__interiors.room.data.clay, k = t < 0.4 ? 0 : t < 1.9 ? (t - 0.4) / 1.5 : t < 2.05 ? 1 - (t - 1.9) / 0.15 * 1.5 : -0.5 * Math.cos((t - 2.05) * 16) * Math.exp(-(t - 2.05) * 2.6), e = k > 0 ? k * k * (3 - 2 * k) : k; S.f[1] = -1.0 * e; S.f[0] = 0.8 * Math.max(0, -e)`); } }),
  kugel: by("kugel", "served", 3.6, s => push(s, 0.05, 0.5, 3.6, 0, s.tall ? 0 : 0.1), { env: { KUGEL_PART: "dinner" } }),
  dishes: on("kugel", "wash", 3.4, s => push(s, s.tall ? 0 : 0.18, s.tall ? 0.02 : 0.2, 3.4, 0, s.tall ? 0 : -0.1), { env: { KUGEL_PART: "cellar" } }),
  inch: when("oneinch", `ctx.oneinch.debug.Inside.I.st && ctx.oneinch.debug.Inside.I.st.x > 0.02`, 3.6, game),
  flip: when("handskinds", `(h => h && h.p > 0.8)(ctx.hands.debug.THINGS.values().next().value)`, 5.2, s => push(s, s.tall ? 0.2 : 1.6, s.tall ? 0.5 : 2.2, 5.2, 0, s.tall ? -0.9 : -0.4), { env: { HK: "flipped" }, after: async s => { await s.g(noon); await bare(s); } }),
  // (which line lies under the glass is ours to choose: it is one of the page's own)
  print2: { dur: 3.4, get open() { process.env.INSURE_SHOTS = "1"; return BT.openOf("insure"); }, async setup(s) { await BT.until(s, "insure", "insure-page1-up"); await s.L(`import("/3d/js/features/insure/window2.js").then(W => { const st = W.PP.mode, L = st.d.lines, i = Math.min(4, L.length - 1); L[i][1] = "Kugel is not a safety device."; L[i - 2] && (L[i - 2][1] = "A goose is not a witness."); st.to = i - 2; window.__p2 = { st, i }; return 1; })`); await s.frames(40); await bare(s); await SHOTS.K.H.upd(s, `__p2.st.to = t < 1.0 ? __p2.i - 2 : __p2.i`); await push(s, s.tall ? 0.05 : 0.02, s.tall ? 0.1 : 0.12, 3.4, 0, s.tall ? 0 : -0.05); } },
  // ── the game nobody asked for ──
  bkwalk: { dur: 3.6, get open() { return BT.openOf("bankplay"); }, async setup(s) { await BT.driven(s, "bankplay", `ctx.heist.debug.play.p && ctx.heist.debug.play.p.t > 0.4`, { hold: true }); await quiet(s);
    console.log("    bank", await s.g(`(() => { const r = window.__interiors.room, h = r.hots.find(h => h.id === "vault" || h.id === "jDial"), o = r.lulu.obj.position; T.v = { x: h.x, z: h.z }; T.o = { x: o.x, z: o.z }; return JSON.stringify([o, h.x, h.z, r.bounds]); })()`));
    const k = s.tall ? 66 : 54; await s.g(`(() => { const a = T.o, b = T.v, d = Math.hypot(b.x - a.x, b.z - a.z), u = [(b.x - a.x) / d, (b.z - a.z) / d], o = window.__interiors.room.lulu.obj; o.rotation.y = Math.atan2(u[0], u[1]); T.cam = t => { const e = Math.min(1, t / 3.6), q = e * e * (3 - 2 * e), m = -2.0 + q * 1.5, sd = 0.55; return { p: [a.x + u[0] * m + u[1] * sd, 1.95, a.z + u[1] * m - u[0] * sd], l: [b.x, 1.5, b.z], f: ${k}, r: 0 }; }; return 1; })()`); } },
  bkdial: when("bankplay", `ctx.heist.debug.play.p && ctx.heist.debug.play.p.act === "dial" && ctx.heist.debug.play.p.dial.found >= 1`, 4, game),
  bkopen: when("bankplay", `ctx.heist.debug.play.p && ctx.heist.debug.play.p.act === "pull" && ctx.heist.debug.play.p.door.pull > 0.5`, 5, game),
  // (they follow her down the street, side by side; she is behind our camera)
  fedsmen: by("feds", "walkup", 3.6, s => two(s, mv(3.6, { p: [0.9, 0.75, 8.6], l: [0, 1.3, 0], f: 34 }, { p: [0.5, 0.8, 8.2], l: [0, 1.4, 2], f: 40 }), mv(3.6, { p: [0.6, 0.75, 9.2], l: [0, 1.5, 0], f: 40 }, { p: [0.4, 0.8, 8.8], l: [0, 1.6, 2], f: 48 }), `() => T.fb`), { env: { FEDS_PART: "visit" }, after: async s => {
    await bare(s); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), 1)`);
    await s.g(`(() => { const O = ctx.feds.debug.office, k = O.G.kerb, A = O.A, F = ctx.foot.debug.F, f = F.pos, h = k.h, c = Math.cos(h), n = Math.sin(h), sd = Math.sign((f.x - k.x) * c - (f.z - k.z) * n) || 1, b = T.fb = { x: k.x + c * 2.5 * sd - n * 1.5, y: 0, z: k.z - n * 2.5 * sd - c * 1.5, h }; A.trail.length = 0; A.sayT = 99; A.t = 0; A.two.forEach((m, i) => { m.x = b.x + c * (i ? -0.5 : 0.5); m.z = b.z - n * (i ? -0.5 : 0.5); m.p.obj.rotation.y = h; }); F.pos.set(b.x + n * 11.6, F.pos.y, b.z + c * 11.6); F.lulu.obj.position.set(F.pos.x, F.pos.y, F.pos.z); return 1; })()`); await s.frames(6); await SHOTS.K.H.upd(s, `for (const m of ctx.feds.debug.office.A.two || []) { m.p.obj.visible = true; m.p.obj.traverse(o => { o.frustumCulled = false; }); }`); } }),
  hitphoto: said("vanishroom", "print", 3.4),
  corn: by("gone", "corn", 4, s => two(s, mv(3.4, { p: [1.3, 1.7, 4.0], l: [0, 1.3, 0], f: 48 }, { p: [0.7, 1.7, 3.2], l: [0, 1.35, 0], f: 46 }), mv(3.4, { p: [0.9, 1.7, 4.4], l: [0, 1.5, 0], f: 56 }, { p: [0.5, 1.7, 3.6], l: [0, 1.5, 0], f: 54 }), `(() => { const o = ctx.gone.debug.V.up["tlv-corn"].folk[0].p.obj, q = { x: o.position.x, y: 0, z: o.position.z, h: o.rotation.y }; return () => q; })()`), { after: async s => { await s.g(noon); await bare(s); await s.g(`(() => { const o = ctx.gone.debug.V.up["tlv-corn"].folk[0].p, F = ctx.foot.debug.F, h = o.obj.rotation.y, x = o.obj.position.x + Math.sin(h) * 1.2 - Math.cos(h) * 2.2, z = o.obj.position.z + Math.cos(h) * 1.2 + Math.sin(h) * 2.2; F.pos.set(x, F.pos.y, z); F.lulu.obj.position.set(x, F.pos.y, z); F.h = Math.atan2(o.obj.position.x - x, o.obj.position.z - z); F.lulu.obj.rotation.y = F.h; T.wv = o; return 1; })()`); await SHOTS.K.H.upd(s, `if (!T.w0 && t > 1.2) { T.w0 = 1; T.wv.act && T.wv.act("wave"); }`); await s.frames(20); } }),
  // she is late: the string in her hand (nobody is in that car, and it shows), the mustache, and the evening in her honor, where she bids on her own things
  latepull: on("lateways", /late-pull/, 3.2, s => push(s, s.tall ? -3.4 : 0, s.tall ? -3 : 0.4, 3.2, 0, s.tall ? -0.5 : 0), { ...LATE, after: bare, lead: 20 }),
  latecoat: by("lateways", /late-coat/, 3.2, s => push(s, s.tall ? 0.1 : 0.2, s.tall ? 0.7 : 1.1, 3.2, 0.05), { ...LATE, after: bare }),
  latehand: on("latelulu", /late-bid/, 4.2, game, { ...LATE, after: bare }),
  latehall: by("latelulu", /late-hall/, 3.2, s => push(s, 0, 1.4, 3.2), { ...LATE, after: bare }),
  lateflam: by("lateways", /late-flamingo/, 3.2, game, { ...LATE, after: bare }),
  board: by("nudnikcaught", "payoff-sideways", 2.4, s => push(s, s.tall ? 3.5 : 1.5, s.tall ? 4.6 : 3.2, 2.4), { after: bare }),
  hgtable: by("hungryshots", /hg-table00/, 3.6, s => push(s, 0, 4.2, 3.6), HG("table")),
  hgsoup: by("hungryshots", /hg-soup05/, 3.6, game, HG("soup")),
  hgpoint: by("hungryshots", /hg-point05/, 3.6, game, HG("point")),
  hgcarry: on("hungryshots", /hg-carry06/, 4, game, HG("carry")),
  hgforks: by("hungryshots", /hg-forks05/, 3.6, s => push(s, s.tall ? 0.1 : 0.4, s.tall ? 0.5 : 0.9, 3.6, 0, s.tall ? -0.3 : 0), HG("forks")),
  hgduck: { dur: 3.4, get open() { Object.assign(process.env, HG("truth").env); return BT.openOf("hungryshots"); }, async setup(s) { await BT.until(s, "hungryshots", /hg-truth04/); await quiet(s); await push(s, 0.1, 0.5, 3.4); } },
  hgcake: by("hungryshots", /hg-truth26/, 4, game, HG("truth")),
  // ── 2026-12-27: the rocket, the moon, the games ──
  // (our camera stands in the grass; the clock of the launch is the game's own, set to the second)
  launch: LIFTOFF(false),
  launch2: LIFTOFF(true),
  // Earth out of the window
  capsule: by("moonplayer", /m_coast$/, 5, game, { env: { MOON_SHOTS: "/tmp" }, after: bare }),
  capsule2: by("moonplayer", /m_burn$/, 5, game, { env: { MOON_SHOTS: "/tmp" }, after: bare }),
  // lunch on the moon
  picnic: by("moonplayer", /lunch2$/, 6, s => s.g(`(() => { const c = ctx.camera, p = c.position.clone(), d = p.clone(), f = c.fov; c.getWorldDirection(d); T.cam = t => { const k = -t * 0.12; return { p: [p.x + d.x * k, p.y + d.y * k, p.z + d.z * k], l: [p.x + d.x * 9, p.y + d.y * 9 + ${s.tall ? 0.3 : 1.5}, p.z + d.z * 9], f: f * ${s.tall ? 1 : 1.3}, r: 0 }; }; return 1; })()`), { env: { MOON_SHOTS: "/tmp" }, after: bare }),
  shoot: by("ball", "meter", 3, s => two(s, mv(3, { p: [-1.5, 1.2, -3.0], l: [0.2, 2.1, 4], f: 50 }, { p: [-1.3, 1.2, -2.6], l: [0.2, 2.2, 4], f: 48 }), mv(3, { p: [-0.9, 1.2, -3.4], l: [0.1, 2.4, 4], f: 58 }, { p: [-0.8, 1.2, -3.0], l: [0.1, 2.5, 4], f: 56 })), { after: async s => { await bare(s); await SHOTS.K.H.upd(s, `const G = ctx.ball.debug.G; if (!T.let && G.sh && t > 0.02) { T.let = 1; G.force.e = 0; for (const o of [window, document]) o.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyE", key: "e", bubbles: true })); }`); console.log("    ball", await s.g(`JSON.stringify(Object.fromEntries(Object.entries(ctx.ball.debug.G.sh).filter(([k, v]) => typeof v !== "object")))`)); } }),
  playpiano: on("piano", "free", 5, s => two(s, mv(5, { p: [2.5, 1.5, 0.9], l: [0, 1.0, 0.25], f: 42 }, { p: [2.0, 1.45, 1.1], l: [0, 1.05, 0.2], f: 40 }), mv(5, { p: [2.8, 1.5, 1.0], l: [0, 1.15, 0.25], f: 50 }, { p: [2.3, 1.45, 1.2], l: [0, 1.15, 0.2], f: 48 })), { after: bare }),
  pong: on("pingpong", "rally", 4, game, { after: bare }),
  toytrain: on("railway", "running", 5, s => s.tall ? game(s) : push(s, 0.55, 0.7, 5, 0.05, -0.32), { after: bare, lead: 20 }),
};
for (const k in B) Object.defineProperty(SHOTS, k, { enumerable: true, configurable: true, value: B[k] });
module.exports = SHOTS;
