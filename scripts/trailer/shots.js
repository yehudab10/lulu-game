// 🎬 THE SHOTS, as data. A shot = { dur (s), open? (rig.open's options), setup(s): puts the game where it has to be, sets the camera + the events }.
// Camera: T.cam = T.path([{ t, p: [x, y, z], l: [x, y, z], f }], origin) — meters, measured from origin() { x, y, z, h }; s.tall = the upright film
// (its own framing, never a crop). Events: s.at(seconds, "code in the game").
const H = {
  at: (s, t, code) => s.g(`(T.at.push({ t: ${t}, fn: () => { ${code} } }), true)`),
  upd: (s, code) => s.g(`(T.upd.push((t, dt) => { ${code} }), true)`),
  cam: (s, keys, at = "null", look = "null") => s.g(`(T.org = ${at}, T.lookAt = ${look}, T.cam = T.path(${JSON.stringify(keys)}, T.org, T.lookAt), true)`),
  sky: (s, time, weather = "clear", k = 0) => s.g(`(ctx.atmos.debug.weather("${weather}", ${k}, true), ctx.atmos.debug.time(${JSON.stringify(time)}), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`).then(() => s.frames(90)),
  run: s => s.g(`(L3.startRun({ mode: "cruise", quick: true }), true)`),
  async town(s, id = "midwood") {
    await H.run(s); await s.frames(4); await s.g(`(ctx.town.load("${id}"), true)`); await s.until(`ctx.town.loaded("${id}")`, id + " models");
    await s.g(`(ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }), true)`); await s.until(`ctx.town.active && !ctx.town.transitioning`, "into " + id);
  },
  /** Somebody at the wheel: the lane at d, v m/s (its own hands are the game's controls). */
  auto: (s, v, d = 1.75) => s.L(`import("./js/core/ctx.js").then(m => { const Z = window.__cr = window.__cr || { hook: 0 }; Object.assign(Z, { v: ${v}, d: ${d} }); if (!Z.hook) { Z.hook = 1; m.hook("controls", ctl => { const x = m.ctx, c = x.car; if (Z.v == null || x.state !== "playing") return; const n = x.world.road.nearest(c.pos.x, c.pos.z, c.s, {}), w = Math.atan2(Math.sin(n.h - c.h), Math.cos(n.h - c.h)), e = w + Math.max(-0.35, Math.min(0.35, (n.d - Z.d) * 0.06)); ctl.steer = Math.max(-1, Math.min(1, -e * 2.6)); ctl.throttle = c.vF < Z.v ? 0.9 : 0; ctl.brake = c.vF > Z.v + 2 ? 0.6 : 0; if (Z.fn) Z.fn(ctl, x); }, 90); } return true; })`),
  /** The car on the highway at lap metre m, already rolling. */
  road: (s, m, v = 0, d = 1.75) => s.g(`(() => { const p = ctx.world.road.point(${m}, ${d}, {}), c = ctx.car; if (L3.state !== "playing") L3.setState("playing"); c.place(p.x, p.z, p.h); c.s = ${m}; c.d = ${d}; c.vx = Math.sin(p.h) * ${v}; c.vz = Math.cos(p.h) * ${v}; c.vF = ${v}; ctx.world.prebuild(${m}); ctx.cam.snap(); ctx.G.invT = 9999; ctx.G.hearts = 3; return true; })()`),
  /** Her day starts at home: on the walk by the porch, the pink car in the driveway, Ima in the doorway. line = which of Ima's late lines (world/depart.js). */
  async home(s, { time = "night", weather = "clear", k = 0, line = 3 } = {}) {
    await s.g(`(ctx.houseHours && (ctx.houseHours.HH.force = "late"), ctx.atmos.debug.weather("${weather}", ${k}, true), ctx.atmos.debug.time(${JSON.stringify(time)}), ctx.atmos.debug.freeze(true), true)`);
    await s.g(`(() => { const r = Math.random; Math.random = () => ${(line + 0.5) / 4}; try { L3.startRun({ mode: "cruise" }); } finally { window.__r0 = r; } return true; })()`);
    await s.L(`import("./js/features/world/home.js").then(m => { window.__talk = a => a === m.home.people.ima.obj; const M = m.home.group.getObjectByName("HomeCarMarker"); if (M) M.scale.setScalar(0); return 1; })`);
    await s.until(`ctx.foot.active`, "home start"); await s.g(`(Math.random = window.__r0, ctx.houseHours.HH.force = "late", ctx.atmos.debug.weather("${weather}", ${k}, true), ctx.atmos.debug.time(${JSON.stringify(time)}), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
  },
  /** A quiet street in the snow: a little wind (the rides' own), and her steps when steps > 0 (s between two). */
  winter: (s, steps = 0) => s.L(`Promise.all([import("./js/features/coneypark/kit.js"), import("./js/features/life/sounds.js")]).then(([K, S]) => { let n = 0.1; __T.upd.push((t, dt) => { K.rush(0.32 + 0.12 * Math.sin(t * 1.7), 300 + 60 * Math.sin(t * 0.9)); if (${steps} && (n -= dt) <= 0) { n += ${steps}; const p = __lulu3d.ctx.foot.obj.position; S.play("lifeStepSnow", { x: p.x, y: 0.1, z: p.z }, { vol: 1 }); } }); return Object.keys(K).join(); })`),
  /** (the nudge over her parked car is for a player who looks for it) */
  noMarker: s => s.L(`import("./js/features/world/home.js").then(m => { m.home.group.traverse(o => { if (o.name === "HomeCarMarker") o.scale.setScalar(0); }); __T.upd.push(() => { const M = m.home.group.getObjectByName("HomeCarMarker"); if (M) M.scale.setScalar(0); }); Object.defineProperty(m.home.people.ima.obj, "visible", { get: () => true, set() { } }); return 1; })`),
  gold: s => s.g(`(() => { const c = ctx.carcare.cond("pink"); c.gold = 1; c.rub = 0; return 1; })()`),
  /** Where Ima stands and which way she looks. */
  ima: s => H.noMarker(s).then(() => s.L(`import("./js/features/world/home.js").then(m => { const o = m.home.people.ima.obj; return { x: o.position.x, y: o.position.y, z: o.position.z, h: o.rotation.y, her: __lulu3d.ctx.foot.obj.position, car: __lulu3d.ctx.foot.parkedCar && { x: __lulu3d.ctx.foot.parkedCar.x, z: __lulu3d.ctx.foot.parkedCar.z, h: __lulu3d.ctx.foot.parkedCar.h } }; })`)),
  fix: o => `(() => { const o = ${JSON.stringify({ x: o.x, y: 0, z: o.z, h: o.h })}; return () => o; })()`,
  /** The coins on this stretch are hers already: none in front of the lens. */
  noCoins: s => H.upd(s, `if (!(T.cn = (T.cn || 0) - 1 > 0 ? T.cn - 1 : 0)) { T.cn = 10; for (const c of ctx.world.activeChunks()) for (const k of c.coins || []) k.taken = true; }`),
  /** On the highway at lap metre m, two cruisers behind her. */
  async pursuit(s, m, v = 29, net = false, gap = [[13, 1.75], [22, 5.2]]) {
    await s.g(`(ctx.roadevents && (ctx.roadevents.auto = false), true)`);      // (no cow, no train: the police are enough)
    await H.run(s); await H.sky(s, "noon"); await s.g(`(ctx.law.hold(0), ctx.traffic.config && (ctx.traffic.config.enabled = false), ctx.traffic.clear(), true)`);
    await H.road(s, m - 150, v); await H.auto(s, v); await s.g(`(ctx.law.startChase("SPEEDING", { heat: 2 }), true)`); if (net) { for (let i = 0; i < 40 && !(await s.g(`!!ctx.heist.gear.fireNet(null, {})`)); i++) await s.frames(3); await s.frames(190); await H.road(s, m - 150, v); } await s.frames(150);
    const line = `(() => { const U = ctx.law._dbg.L.units.filter(u => u.car), G = ${JSON.stringify(gap)}; U.forEach((u, i) => { const [b, d] = G[i % G.length], p = ctx.world.road.point(ctx.car.s - b, d, {}); u.car.x = p.x; u.car.z = p.z; u.car.h = p.h; u.car.s = ctx.car.s - b; u.car.d = d; u.car.speed = ${v}; }); return U.length; })()`;
    console.log("    cruisers", await s.g(line)); await s.frames(6); await s.g(line); await H.noCoins(s); await H.upd(s, `const c = ctx.law._dbg.L.chase; if (c) c.bust = 0;`);      // (they stay behind her as long as the shot runs)
  },
  /** Behind a truck in slow traffic; at t = at LIFT, held for hold s; a long row of roofs ahead. car = the traffic's m/s, v = hers in the air. */
  async lift(s, time = "noon", { m = 5200, slow = 11, v = 24, at = 0.5, hold = 3.6, gap = 12.5, cops = false } = {}) {
    await H.run(s); await H.noCow(s); await H.sky(s, time); await s.g(`(ctx.roadevents && (ctx.roadevents.auto = false), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await s.css("#banterBubbles,#re-bubbles{display:none!important}");
    await H.road(s, m, slow); await H.auto(s, slow); await s.frames(60); await H.noCoins(s);
    const row = [["truck", 0], ["sedan", 9], ["van", 17], ["sedan", 25], ["truck", 34], ["van", 44], ["sedan", 52], ["sedan", 60], ["truck", 70], ["van", 80], ["sedan", 88]].map(([k, d]) => [k, gap + d, 1.75]).concat([["van", 5], ["sedan", 13], ["truck", 23], ["sedan", 33], ["sedan", 41], ["van", 50], ["truck", 60], ["sedan", 71], ["sedan", 80]].map(([k, d]) => [k, gap + d, 5.2]));
    await s.g(`(() => { const T = ctx.traffic, c = ctx.car; for (const o of T.cars.slice()) T.remove(o); for (const [k, d, l] of ${JSON.stringify(row)}) { const o = T.add(${cops} && k === "sedan" ? "cop" : k, c.s + d, l, 1, ${slow}, {}); o.laneCooldown = 999; } return 1; })()`);
    await H.at(s, at, `T.lift = 1; window.__cr.v = 60`); await H.at(s, at + hold, `T.lift = 0`); await s.L(`import("./js/input.js").then(m => { __T.input = m.input; return 1; })`); await s.g(`(window.__cr.fn = () => { T.input.boost = !!T.lift; }, 1)`);
    await H.upd(s, `const J = ctx.play.jump; T.jy = (T.jy || 0) + ((J.air ? J.y : 0) - (T.jy || 0)) * Math.min(1, dt * 6); if (J.air) { const sp = Math.hypot(J.vx, J.vz) || 1, k = J.y > 3.3 ? Math.min(1, dt * 1.8) : 0, v = sp + (${v} - sp) * k, n = ctx.world.road.nearest(ctx.car.pos.x, ctx.car.pos.z, ctx.car.s, {}), h = n.h + Math.max(-0.12, Math.min(0.12, (n.d - 1.75) * 0.05)); J.vx = Math.sin(h) * v; J.vz = Math.cos(h) * v; ctx.car.h += Math.atan2(Math.sin(h - ctx.car.h), Math.cos(h - ctx.car.h)) * Math.min(1, dt * 5); }`);
  },
  /** In court, a banana's worth of bank robbery; nobody speaks until a shot says so. T.who("judge" | "guest"), T.bub = the court's own bubble. */
  async court(s) {
    await H.run(s); await s.frames(10); await s.L(`Promise.all([import("./js/features/law/service.js"), import("./js/features/law/data.js"), import("./js/features/law/ui.js")]).then(([V, D, U]) => { V.FORCE.guest = "bubbe"; V.FORCE.quietCourt = true; D.COURT_GALLERY_GUESTS.find(g => g.p === "bubbe").lines = [""]; __T.bub = U.bubble; return 1; })`);
    await s.g(`(L3.setState("lawCourt", { charges: ["BANK HEIST (WITH A BANANA)"], lawyer: null }), 1)`); await s.until(`ctx.state === "lawCourt" && ctx.view && ctx.view.scene`, "court"); await s.frames(150); await s.css("#dialog,.dialog,.law-cap,.law-caption,#lawCap{display:none!important}");
    console.log("    people", await s.g(`(() => { const S = ctx.view.scene, near = (x, z) => { let b = null, d = 0.6; for (const o of S.children) { const q = Math.hypot(o.position.x - x, o.position.z - z); if (q < d && o.children.length) { d = q; b = o; } } return b; }; T.who = k => k === "judge" ? near(0, -6.6) : near(-2.2, 2.95); return [!!T.who("judge"), !!T.who("guest"), S.children.length]; })()`));
  },
  /** A whole column of cruisers behind her, two abreast. */
  async cops(s, { m, v, time, heat = 4, tight = 1, rain = 0, van = false }) {
    await H.pursuit(s, m, v); if (van) { await s.g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`); await s.frames(6); await s.g(`(ctx.foot.drive({ key: "town_minivan", colors: null, vtype: "car", drivable: true, x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h, handling: { top: 1, acc: 1, grip: 0.92, brake: 0.95 } }), 1)`); await s.frames(20); console.log('    van', await s.g(`[ctx.state, !!ctx.foot.shellObj]`)); await H.road(s, m, v); } await H.sky(s, time, rain ? "rain" : "clear", rain); await s.css("#banterBubbles{display:none!important}"); await s.g(`(ctx.law.hold(0), 1)`); await H.road(s, m, v);
    const G = [[10, 1.75], [13.5, 5.2], [18, 1.75], [22, 5.2], [26.5, 1.75], [31, 5.2], [36, 1.75], [41, 5.2]].map(([b, d]) => [b * tight, d]);
    await s.g(`(() => { const L = ctx.law._dbg.L, D = ctx.law._dbg; for (let i = 0; i < 12 && L.units.filter(u => u.car).length < 8; i++) D.spawnPatrol({ fast: true, oncoming: false, mode: "chase" }); return L.units.length; })()`).then(n => console.log("    units", n)); await s.frames(8);
    await H.upd(s, `const U = ctx.law._dbg.L.units.filter(u => u.car), G = ${JSON.stringify(G)}; ctx.G.invT = 9999; U.forEach((u, i) => { const [b, d] = G[i % G.length], w = Math.sin(t * 1.3 + i * 2.1) * ${v > 20 ? 0.5 : 0.05}, p = ctx.world.road.point(ctx.car.s - b - w * 2, d + w * 0.5, {}); u.car.free = true; u.car.x = p.x; u.car.z = p.z; u.car.h = p.h; u.car.s = ctx.car.s - b; u.car.d = d; u.car.speed = ${v}; u.car.obj.position.set(p.x, 0, p.z); u.car.obj.rotation.y = p.h; });`); await s.frames(2);
  },
  /** (Big Shprintza, a cow of the game's, likes to stand in this road) */
  noCow: s => s.L(`import("./js/features/animals/loose.js").then(m => { m.LS.force = { kind: "herd" }; return 1; })`),
  /** An empty curb: nobody parked within r m of (x, z), so the lens can stand there. */
  curb: (s, x, z, r = 16) => s.L(`Promise.all([import("./js/features/town/parked.js"), import("./js/features/town/kit.js"), import("./js/features/town/plan.js")]).then(([P, K, L]) => { let n = 0; const q = L.toLocal(${x}, ${z}, {}); for (const pc of P.PK.T.pcars) if (!pc.gone && Math.hypot(pc.x - q.x, pc.z - q.z) < ${r}) { pc.gone = true; for (const c of pc.cols) c.off = true; K.hideTagged(pc.tag, true); if (pc.live) pc.live.obj.visible = false; n++; } return n; })`).then(n => console.log("    moved cars", n)),
  /** 25 miles an hour, alone. */
  async slow(s, m, none = true, d = 1.75) {
    await H.run(s); await H.noCow(s); await H.sky(s, "noon"); await s.g(`(ctx.roadevents && (ctx.roadevents.auto = false), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await s.css("#banterBubbles,#re-bubbles{display:none!important}");
    await H.road(s, m - 11, 11, d); await H.auto(s, 11, d); if (none) await H.noCoins(s); await s.frames(30); await H.road(s, m, 11, d); await s.frames(2);
  },
  /** …the lens and what it looks at go up with her: k of her height. */
  UP: k => `() => ({ x: ctx.car.pos.x, y: (T.jy || 0) * ${k}, z: ctx.car.pos.z, h: ctx.car.h })`,
  CAR: `() => ({ x: ctx.car.pos.x, y: 0, z: ctx.car.pos.z, h: ctx.car.h })`,
  HELM: `() => { const q = ctx.foot.obj.position; return { x: q.x, y: 0, z: q.z, h: ctx.yacht.debug.B.ship.rotation.y }; }`,
  HER: `() => { const o = ctx.foot.obj; return { x: o.position.x, y: o.position.y, z: o.position.z, h: o.rotation.y }; }`,
  /** Answer a question the way a thumb does: lines are tapped through until a button matches, pressed until it is gone. */
  async say(s, re, n = 60) {
    const has = () => s.L(`!!__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`), first = () => s.L(`(document.querySelector("#dialog button") || {}).textContent || ""`);
    for (let i = 0; i < n; i++) {
      if (await has()) { const was = await first(); for (let k = 0; k < 14 && await has() && (await first()) === was; k++) { await s.L(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return 1; })()`); await s.frames(8); } return true; }
      if (!(await s.L(`!!document.querySelector("#dialog button")`))) await H.tap(s, 0); await s.frames(8);
    }
    console.log("    never asked:", String(re), await s.L(`document.getElementById("dialog") && document.getElementById("dialog").innerText.slice(0, 200)`)); return false;
  },
  async tap(s, b) { await s.L(`(__btn(${b}, 1), 1)`); await s.frames(2); await s.L(`(__btn(${b}, 0), 1)`); await s.frames(2); },
  room: s => s.until(`ctx.state === "interior" && window.__interiors && window.__interiors.room && window.__interiors.room.ready`, "in the room"),
  async mh(s, x, z, h = 0) { await H.run(s); await s.g(`(ctx.G.tutorial = false, window.__go = null, ctx.manhattan.debug.go({ x: ${x}, z: ${z}, h: ${h} }, 0).then(v => window.__go = !!v), true)`); await s.until(`window.__go === true`, "Manhattan"); await H.foot(s); },
  async foot(s) { await s.g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await s.until(`ctx.foot.active && ctx.foot.phase === "walk"`, "on foot"); },
  async coney(s, spot = "boardwalk", month = 6) {
    await H.run(s); await s.g(`(Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: ${month} }), ctx.yacht && (ctx.yacht.debug.FORCE.holy = false), window.__go = null, ctx.coney.go("${spot}").then(v => window.__go = v), true)`);
    await s.until(`window.__go != null`, "Coney Island"); await s.frames(20);
  },
};

// (the slow game plays in a small 4:3 window cut from the middle of the take: the same lens in both shapes)
const PANE = (s, f) => s.tall ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 1920 / 810) * 180 / Math.PI : f;
// (the last picture of the slow game and the first of the BOOM: the same lens, the same truck)
const SLOWCAM = s => [{ t: 0, p: [0, 2.1, -7.2], l: [0, 1.3, 6], f: PANE(s, 50) }];

const SHOTS = {
  // the hook: she flies, the captain covers his eyes
  chopper: {
    dur: 4.4, open: { len: 8 },
    async setup(s) {
      await H.town(s); await H.foot(s); await H.sky(s, "golden");
      await s.g(`(ctx.chopper.debug.C.force.shut = false, ctx.chopper.debug.C.force.storm = false, true)`); await s.until(`!!ctx.chopper.site()`, "Hoch Air");
      await s.g(`(() => { const T0 = ctx.chopper.site(), w = T0.w(-4.4, 0, 9.2), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`); await s.frames(10);
      await s.g(`(ctx.chopper.book("round"), true)`); await s.until(`ctx.chopper.debug.R.on`, "booked");
      await s.g(`(() => { const F = ctx.foot.debug.F, R = ctx.chopper.debug.R; for (let i = 0; i < 3000 && R.on && R.on.phase !== "fly"; i++) { ctx.time += 1 / 30; F.script.update(1 / 30, {}); } const r = R.on; for (const k of ["ask", "take", "traffic", "jfk", "bus", "home", "up"]) r.said.add(k); r.s = r.path.len * 0.16; r.ft = r.path.tAt(r.s); r.view = 0; r.viewT = 99; r.snap = true; return R.on.phase; })()`);
      await s.frames(60);
      await H.cam(s, s.tall ? [{ t: 0, p: [-2.2, 1.5, 7.9], l: [-0.2, 1.8, 0], f: 48 }, { t: 4.4, p: [-1.8, 1.5, 6.9], l: [-0.15, 1.75, 0], f: 48 }]
        : [{ t: 0, p: [-1.9, 1.55, 5.7], l: [0.1, 1.62, 0], f: 38 }, { t: 4.4, p: [-1.35, 1.5, 4.7], l: [0.05, 1.62, 0], f: 38 }],
        `() => { const o = ctx.chopper.debug.R.on.heli.obj; return { x: o.position.x, y: o.position.y, z: o.position.z, h: o.rotation.y }; }`);
    },
  },
  // the night before: Ima at the door ("Nothing good happens after midnight.": the first half of her own line, world/depart.js)
  // (only the first half of it: H.home's own bubble is hushed, this one is put up instead)
  home: { dur: 5, zoom: 0.35, zoomTall: 0.3, open: { f: { worldHome: { starts: 5, drives: 3, wayHint: 1 } } }, async setup(s) {
    await H.home(s); const I = await H.ima(s); await s.g(`(window.__talk = null, 1)`); await s.frames(150); await s.L(`import("./js/features/world/home.js").then(m => { __T.ima = m.home.people.ima.obj; return 1; })`); await H.at(s, 0.55, `window.__talk = () => true; ctx.foot.bubble(T.ima, "Nothing good happens after midnight.", 5, { y: 2.0, own: true }); T.ima2 = 1`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-1.7, 1.7, 6.6], l: [0.85, 1.7, 0], f: 50 }, { t: 5, p: [-1.5, 1.65, 5.9], l: [0.85, 1.75, 0], f: 50 }] : [{ t: 0, p: [-1.9, 1.7, 5.5], l: [0.35, 1.45, 0], f: 42 }, { t: 5, p: [-1.5, 1.65, 4.5], l: [0.3, 1.5, 0], f: 42 }], H.fix(I));
  } },
  // …and off she goes
  drive: { dur: 4.4, open: { f: { worldHome: { starts: 5, drives: 3, wayHint: 1 } } }, async setup(s) {
    await H.home(s); const I = await H.ima(s); await s.frames(20);
    await s.g(`(() => { const c = ctx.foot.parkedCar, F = ctx.foot.debug.F, x = c.x + Math.cos(c.h) * 1.7, z = c.z - Math.sin(c.h) * 1.7; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return 1; })()`); await s.frames(4); console.log("    in:", await s.g(`ctx.foot.debug.getIn()`));
    await s.until(`/worldPullOut|playing/.test(ctx.state)`, "in the car"); await s.g(`(window.__talk = null, ctx.G.invT = 999, 1)`); console.log("   ", await s.g(`JSON.stringify([ctx.state, ctx.car.pos, ctx.car.h])`));
    await H.at(s, 0.35, `__btn(7, 1)`); await H.at(s, 1.75, `__pad.axes[0] = 0.8`); await H.at(s, 2.9, `__pad.axes[0] = 0.1`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-5.0, 0.9, 13], l: [0.4, 1.6, 0], f: 46 }, { t: 4, p: [-3.4, 1.3, 13.4], l: [0, 1.2, 0], f: 52 }] : [{ t: 0, p: [-3.6, 0.8, 12.2], l: [1.6, 1.3, 0], f: 42 }, { t: 4, p: [-2.6, 1.1, 12.8], l: [0.4, 1.0, 0], f: 48 }], H.fix(I), H.CAR);
  } },
  // the yacht that's too big, from the beach
  // …into the rain
  rain: { dur: 1.8, async setup(s) {
    await H.run(s); await H.sky(s, "night", "rain", 0.9); await s.g(`(ctx.traffic.config && (ctx.traffic.config.enabled = false), ctx.traffic.clear(), true)`); await s.css("#banterBubbles{display:none!important}"); await H.road(s, 3150, 20); await H.auto(s, 21); await s.frames(70);
    await H.cam(s, s.tall ? [{ t: 0, p: [-1.8, 0.8, 7.4], l: [0.1, 1.2, 0], f: 50 }, { t: 1.8, p: [-2.4, 0.9, 5.8], l: [0.1, 1.1, 0], f: 50 }] : [{ t: 0, p: [-3.0, 0.7, 6.6], l: [0.5, 1.0, 0], f: 42 }, { t: 1.8, p: [-3.6, 0.8, 4.8], l: [0.4, 1.0, 0], f: 42 }], H.CAR);
  } },
  // the yacht that's too big: hers, off Coney Island
  yacht: { dur: 3.2, async setup(s) {
    await s.g(`(Object.assign(ctx.yacht.debug.S, { own: 2, name: "Oy Vessel", day: 1 }), true)`); await H.coney(s, "pier"); await H.sky(s, "sunset"); await s.until(`ctx.yacht.debug.B.ship`, "the ship");
    await s.g(`(ctx.yacht.debug.put(32.1, 0, 8, Math.PI / 2), true)`); await s.frames(2); await s.g(`(ctx.yacht.debug.cast(), true)`); await s.until(`ctx.yacht.debug.SL.phase === "sail"`, "casts off"); await s.L(`(__pad.axes[1] = -1, 1)`); await s.frames(90);
    console.log("   ", await s.g(`JSON.stringify([ctx.yacht.debug.SL.K.x, ctx.yacht.debug.B.ship.rotation.y])`));
    await H.cam(s, s.tall ? [{ t: 0, p: [130, 2.4, 13], l: [100, 9, 0], f: 58 }, { t: 3, p: [142, 34, 22], l: [70, 6, -2], f: 58, e: "io" }] : [{ t: 0, p: [127, 2.6, 19], l: [92, 6, 0], f: 46 }, { t: 3, p: [118, 24, 62], l: [26, 1, -4], f: 50, e: "io" }], H.HELM);
  } },
  // four minutes later: a pink car, and what's behind it
  chase: { dur: 3.2, async setup(s) {      // past the cruisers, up to her
    await H.pursuit(s, s.tall ? 6750 : 5010, 31, false, [[9.5, 1.75], [18, 5.2]]);
    await H.cam(s, s.tall ? [{ t: 0, p: [3.9, 1.2, -17.5], l: [-0.6, 1.0, -8.5], f: 58 }, { t: 1.1, p: [4.6, 1.1, -6], l: [-0.4, 1.0, -6], f: 60 }, { t: 2.1, p: [3.6, 1.2, 5.4], l: [0, 1.15, -0.8], f: 56 }, { t: 3.2, p: [2.7, 1.2, 6.9], l: [0, 1.2, -1.2], f: 52 }] : [{ t: 0, p: [3.5, 1.0, -15], l: [-0.6, 0.9, -8.5], f: 50 }, { t: 1.1, p: [3.7, 0.9, -5], l: [-0.4, 0.9, -5.5], f: 48 }, { t: 2.1, p: [3.5, 0.95, 3.4], l: [0, 0.95, -1.4], f: 46 }, { t: 3.2, p: [3.0, 1.0, 4.9], l: [0, 1.0, -1.6], f: 44 }], H.CAR);
  } },
  // the same chase as she sees it: the game with its stars and its buttons
  play: { dur: 3.6, open: { save2: { totalCoins: 212 } }, async setup(s) {
    await s.css(`#hud{display:block!important}#hud .chip,#notify{display:initial}`); await H.pursuit(s, s.tall ? 5172 : 5150); if (s.tall) await s.css("#hud{transform:translateY(98px)}#hud .speedo{display:none!important}"); await s.g(`(T.cam = null, 1)`);
  } },
  // a net ("A NET?! Who am I, a FISH?!": hers, heist/gear.js)
  net: { dur: 3.2, async setup(s) {
    await H.pursuit(s, 6900, 29, true); if (s.tall) await s.css("#banterBubbles{transform:translateY(120px)}");      /* (upright her line is docked at the very top, where a phone's own bar is) */
    
    await H.at(s, 0.1, `ctx.heist.gear.fireNet(null, { sure: true })`); await H.at(s, 0.2, `window.__r1 = Math.random; Math.random = () => 0.05`); await H.at(s, 2.2, `Math.random = window.__r1`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-2.4, 1.7, 7.4], l: [0.1, 1.5, 0], f: 50 }, { t: 3.2, p: [-1.7, 1.5, 6.4], l: [0.05, 1.45, 0], f: 50 }] : [{ t: 0, p: [-3.0, 1.5, 6.4], l: [0.2, 1.3, -2], f: 44 }, { t: 5, p: [-1.8, 1.2, 5.0], l: [0.2, 1.0, 0], f: 44 }], H.CAR);
  } },
  // the coaster, hands up
  coaster: {
    dur: 3.2,
    async setup(s) {
      await H.coney(s, "coaster", 11); await H.sky(s, "sunset"); await s.until(`(ctx.coney.attraction("coaster") || {}).ready`, "the coaster");
      await s.L(`import("./js/features/coneypark/coaster.js").then(m => (m.ride(0), 1))`); await s.until(`ctx.coneypark.debug.coaster.S.ride && ctx.coneypark.debug.coaster.S.ride.phase === "ride"`, "she sits");
      const M = await s.g(`(T0 => ({ tTop: T0.tTop, tDrop: T0.tDrop, tLow: T0.tLow }))(ctx.coneypark.debug.coaster.track())`); console.log(JSON.stringify(M));
      await s.g(`(ctx.coneypark.debug.coaster.S.ride.view = 1, true)`); await s.page.keyboard.down("Space"); await s.until(`ctx.coneypark.debug.coaster.S.ride.rt >= ${M.tDrop - 0.7}`, "the top");
    },
  },
  // one french fry
  fry: { dur: 3.9, async setup(s) {
    await H.town(s); await H.foot(s); await H.sky(s, "night"); await s.g(`(ctx.bigshot.debug.FORCE.holy = false, ctx.bigshot.debug.reset(), (() => { const b = ctx.town.spot("pizza"), f = ctx.foot.pos; f.set(b.x + b.nx * 3, 0.02, b.z + b.nz * 3); ctx.foot.obj.position.copy(f); })(), true)`); await s.frames(6);
    await s.g(`(ctx.shops.debug.rooms.enterShop("pizza"), 1)`); await H.room(s); await s.frames(10);
    await s.g(`(() => { const r = window.__interiors.room, h = r.hots.find(h => h.id === "bigshotLine"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`);
    for (const re of [/know who/, /whole place/, /\?$/, /Let them watch/, /Slices to go/, /Fifty/, /What else/, /ONE way/]) await H.say(s, re);
    for (let i = 0; i < 120 && !(await s.g(`!!window.__interiors.room.mode`)); i++) { await H.tap(s, 0); await s.frames(8); }
    await H.at(s, 1.5, `__btn(0, 1)`); await H.at(s, 1.65, `__btn(0, 0)`); console.log("   ", await s.g(`JSON.stringify([window.__interiors.room.lulu.obj.position, window.__interiors.room.lulu.obj.rotation.y, window.__interiors.room.set.camera.position])`));
    await H.cam(s, s.tall ? [{ t: 0, p: [-0.72, 1.45, -1.75], l: [-0.75, 1.16, 0.7], f: 46 }, { t: 3.9, p: [-0.72, 1.42, -1.35], l: [-0.75, 1.14, 0.7], f: 46 }] : [{ t: 0, p: [-0.68, 1.4, -1.75], l: [-0.75, 1.13, 0.9], f: 36 }, { t: 4, p: [-0.7, 1.4, -1.3], l: [-0.75, 1.08, 0.9], f: 36 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
  } },
  // the gala: a cake with somebody's name on it
  gala: { dur: 3.2, async setup(s) {
    await H.run(s); await s.frames(8); await s.g(`(ctx.gala.debug.F.holy = false, true)`); await H.foot(s);
    await s.g(`(__seed(5), ctx.gala.book({ cause: "socks", hall: "crown", food: "gold", band: "all", ice: "huge" }), ctx.gala.cur.greeted = true, ctx.interiors.galaHall.enter({ exit: () => 0, door: "galaHall", from: "foot" }), 1)`); await s.until(`ctx.gala.debug.NG.rt && ctx.gala.debug.NG.rt.data.ga`, "in");
    await s.g(`(ctx.gala.debug.NG.force.seated = true, 1)`);
    const seat = await s.g(`(() => { const G = ctx.gala.cur, R = ctx.gala.debug.R; for (let s = 1; s < 9000; s++) { const r = R.dice(s), seat = [0,0,0,1,1,1,2,2,2,3,3,3].map(t => [t, r()]).sort((a, b) => a[1] - b[1]).map(a => a[0]), V = R.verdict(R.judge(G.ids, seat, G.feuds, G.likes)); if (V.kind === "brawl" && !V.scene && V.spark.t >= 2) return seat; }      /* (the far tables: the stage is behind the brawl) */ return null; })()`);
    const tap = () => s.L(`(() => { if (!__lulu3d.ctx.dialogOpen) return 0; const o = document.querySelectorAll("#dialog .opt"); if (o.length) o[0].click(); else document.getElementById("dialog").click(); return 1; })()`);
    const till = async (c, n = 400) => { for (let i = 0; i < n; i++) { if (await s.g(`(() => { try { return !!(${c}); } catch (e) { return false; } })()`)) return true; await tap(); await s.frames(5); } console.log("    never:", c); return false; };
    await s.g(`(ctx.gala.cur.seat.splice(0, 12, ...${JSON.stringify(seat)}), 1)`); await till(`document.querySelector("#gaChart.on")`, 60);
    await s.L(`(() => { const b = [...document.querySelectorAll("#gaChart button")].find(b => /come in/.test(b.textContent)); if (b) b.click(); return b && b.textContent; })()`).then(x => console.log("    chart:", x));
    await till(`ctx.gala.debug.NG.rt.data.ga.phase && !document.querySelector("#gaChart.on")`, 60); await s.g(`(ctx.gala.debug.NG.fast = true, ctx.gala.debug.NG.force.speech = ["them", "me", "me"], ctx.gala.debug.Night.speech(ctx.gala.debug.NG.rt, ctx.gala.debug.NG.rt.data.ga), 1)`);
    await s.L(`import("./js/features/gala/auction.js").then(A => { window.__bang = setInterval(() => A.debugPress("sold"), 300); return 1; })`);
    await till(`ctx.gala.debug.NG.rt.data.ga.fight && ctx.gala.debug.NG.rt.data.ga.fight.D`, 600); await s.g(`(ctx.gala.debug.NG.fast = false, clearInterval(window.__bang), 1)`);
    for (let i = 0; i < 700 && !(await s.g(`!!ctx.gala.debug.NG.rt.data.ga.fight.D.on`)); i += 1) { await s.frames(2); } console.log("    fight at", await s.g(`JSON.stringify((D => [D.t, D.x, D.z])(ctx.gala.debug.NG.rt.data.ga.fight.D))`)); await s.g(`(ctx.gala.debug.NG.fast = false, clearInterval(window.__bang), 1)`);
    await s.g(`(() => { const o = ctx.gala.debug.NG.rt.lulu.obj; o.position.set(-1.15, 0, 0.7); o.rotation.y = Math.PI - 0.35; return 1; })()`); await H.upd(s, `const o = ctx.gala.debug.NG.rt.lulu.obj; o.position.set(-1.15, 0, 0.7); o.rotation.y = Math.PI - 0.35;`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-0.4, 1.4, -3.0], l: [-0.62, 1.3, 2], f: 50 }, { t: 3.2, p: [-0.5, 1.4, -2.3], l: [-0.66, 1.32, 2], f: 50 }] : [{ t: 0, p: [0.2, 1.5, -2.2], l: [0.3, 1.35, 4], f: 50 }, { t: 6, p: [-0.3, 1.45, -1.1], l: [-0.1, 1.35, 4], f: 50 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
    console.log(await s.g(`JSON.stringify([ctx.gala.debug.NG.rt.data.ga.phase, Object.keys(ctx.gala.debug.NG.rt.data.ga.fight.D), ctx.gala.debug.err()])`));
  } },
  // Times Square-ish, snow
  square: { dur: 3.2, async setup(s) {
    await H.mh(s, -73, 222); await H.sky(s, "night", "snow", 1);
    await s.L(`import("./js/features/timessq/hustlers.js").then(m => { for (const h of m.HUST.list) if (h.id === "shmutz") Object.defineProperty(h.suit.obj, "visible", { get: () => false, set() { } }); return m.HUST.list.length; })`).then(n => console.log("    suits", n)); await s.frames(60);
    await s.g(`(() => { const o = ctx.manhattan.origin, F = ctx.foot.debug.F; F.pos.x = o.x - 100; F.pos.z = o.z + 246; F.h = 0.15; F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); F.lulu.obj.rotation.y = 0.15; return 1; })()`); await s.frames(20);
    await H.cam(s, s.tall ? [{ t: 0, p: [-100.6, 1.5, 242.6], l: [-99.9, 2.3, 250], f: 62 }, { t: 3.2, p: [-97, 9, 230], l: [-92, 17, 330], f: 72 }] : [{ t: 0, p: [-98.9, 1.4, 242.9], l: [-99.6, 2.2, 250], f: 54 }, { t: 3.2, p: [-96, 11, 227], l: [-90, 14, 330], f: 62 }], `() => ({ x: ctx.manhattan.origin.x, y: 0, z: ctx.manhattan.origin.z, h: 0 })`);
  } },
  // Broadway
  stage: { dur: 2, show: ["kvetch", 222], async setup(s) {
    const [show, at] = this.show;
    await H.run(s); await s.frames(10); await s.g(`(ctx.broadway.debug.at("${show}", ${at - 5}), true)`); await H.foot(s); await s.g(`(window.__w = 0, ctx.interiors.schmaltz.warm().then(() => window.__w = 1), true)`); await s.until(`window.__w`, "warm"); await s.until(`ctx.broadway.debug.score("${show}")`, "the songs' words");
    await s.g(`(ctx.broadway.debug.Room.R.mishap = null, ctx.broadway.enter(), true)`); await s.until(`ctx.state === "interior" && ctx.broadway.debug.B`, "inside"); await s.g(`(ctx.broadway.ticket("front"), ctx.broadway.debug.Room.sit(ctx.broadway.debug.Room.R.rt), true)`); await s.until(`ctx.broadway.debug.Room.R.rt.data.seatS`, "seated"); await s.css("#bwActs,#bwCap,#bwPlay{display:none!important}"); await s.frames(30);
    await s.g(`(ctx.broadway.debug.B.up = { on: true, hits: 0, going: true }, true)`); console.log("    call", await s.g(`JSON.stringify(ctx.broadway.debug.B.st.S.call)`));
    for (let k = 40; k >= 0; k--) { await s.g(`(ctx.broadway.debug.at("${show}", ${at} - ${k} * 0.1), true)`); await s.frames(2); }
    await H.upd(s, `ctx.broadway.debug.at("${show}", ${at} + t);`);
    console.log(await s.g(`JSON.stringify([ctx.broadway.debug.B.id, ctx.broadway.debug.B.mishap, ctx.broadway.now(), ctx.broadway.debug.err()])`), await s.g(`JSON.stringify(ctx.broadway.debug.Room.R.rt.set.camera.position)`));
  } },
  // the bunker
  // the bunker ("It's a hole. I bought a hole. …It's MY hole.": hers, features/bunker)
  bunker: { dur: 3.2, async setup(s) {
    await H.run(s); await s.frames(6); await s.g(`(() => { const D = ctx.bunker.debug; D.F.holy = false; Object.assign(D.SV, { own: "new", plot: 4, drip: false, pf: "", parts: ["scope", "kugel", "cellar", "cinema", "lane", "bowling", "bowl"] }); D.Room.dress({ show: false, n: 4 }); ctx.interiors.bunker.enter({ exit() {} }); return true; })()`);
    await H.room(s); await s.frames(100); const put = `(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(-1.6, 0, -0.9); o.rotation.y = 2.75; r.vel.set(0, 0, 0); return 1; })()`; await s.g(put); await H.upd(s, put + ";");
    await H.at(s, 0.35, `window.__interiors.room.bubble("It's a hole. I bought a hole. …It's MY hole.", window.__interiors.room.lulu.obj, 3.2)`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-1.0, 1.4, -4.4], l: [-1.9, 1.3, 0], f: 52 }, { t: 4, p: [-1.0, 1.4, -4.0], l: [-1.9, 1.35, 0], f: 52 }] : [{ t: 0, p: [-0.6, 1.4, -4.4], l: [-2.4, 1.15, 2], f: 46 }, { t: 4, p: [-0.6, 1.4, -3.9], l: [-2.3, 1.2, 2], f: 46 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
  } },
  // the farm: everybody wants what she's holding
  // the farm: everybody wants what she's holding
  farm: { dur: 1.8, async setup(s) {
    await H.run(s); await H.sky(s, "golden"); await H.road(s, 4650, 0, 5); await s.frames(60); await H.foot(s); await s.until(`ctx.farm.debug.live && ctx.farm.debug.live.L && ctx.farm.debug.live.L.spot`, "the farm"); await s.frames(30);
    const at = (x, z) => s.g(`(() => { const sp = ctx.farm.debug.live.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`);
    await at(-6.6, 9.4); await s.frames(10); await s.g(`(ctx.farm.debug.live.takeFeed(), 1)`); await s.frames(45); await at(-28, -6); await s.frames(130);
    await H.cam(s, s.tall ? [{ t: 0, p: [-30.4, 1.2, -10.4], l: [-28, 1.05, -6], f: 52 }, { t: 4, p: [-29.0, 1.1, -10.6], l: [-28, 1.05, -6], f: 52 }] : [{ t: 0, p: [-31.4, 1.0, -9.6], l: [-28, 0.95, -6], f: 48 }, { t: 4, p: [-29.6, 1.0, -10.2], l: [-28, 0.95, -6], f: 48 }], `(() => { const sp = ctx.farm.debug.live.L.spot, a = ctx.farm.debug.local(sp, 0, 0, {}), b = ctx.farm.debug.local(sp, 0, 1, {}); const o = { x: a.x, y: 0, z: a.z, h: Math.atan2(b.x - a.x, b.z - a.z) }; return () => o; })()`);
  } },
  // 🛸 the Tushla Luftmensch (features/roadster): behind a truck in traffic, LIFT, over the roofs
  fly: { dur: 3.4, open: { save2: { ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft" } }, async setup(s) {
    await H.lift(s, "golden", { m: 9880, at: 0.2 }); await H.cam(s, s.tall ? [{ t: 0, p: [2.0, 1.2, -8.0], l: [0.2, 1.9, 3], f: 58 }, { t: 1.0, p: [2.8, 1.8, -8.2], l: [0.1, 0.9, 1], f: 60 }, { t: 2.1, p: [5.4, 3.2, -5.6], l: [0, -0.2, 0.4], f: 62 }, { t: 3.4, p: [5.4, 2.4, 5.2], l: [0, 0.2, -0.6], f: 60 }] : [{ t: 0, p: [2.6, 1.0, -6.2], l: [0.2, 1.5, 4], f: 50 }, { t: 1.0, p: [3.2, 1.2, -6.4], l: [0.2, 1.2, 4], f: 52 }, { t: 2.1, p: [5.2, 2.6, -4.2], l: [0, 0, 3], f: 54 }, { t: 3.4, p: [5.4, 2.0, 4.6], l: [0, 0.4, 0], f: 50 }], H.UP(0.85), H.UP(0.95));
  } },
  // …the same at noon by the Big Pickle: the picture that breaks the slow game open (its first second = the pink car's last: slowTruck)
  boom: { dur: 4.6, open: { save2: { ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft" } }, async setup(s) {
    await H.lift(s, "noon", { m: 5195, at: 0.04 }); await H.cam(s, SLOWCAM(s).concat(s.tall ? [{ t: 0.4, p: [0.6, 1.9, -7.6], l: [0.1, 1.4, 5], f: 80 }, { t: 1.0, p: [2.4, 1.8, -8.0], l: [0.1, 0.9, 1.5], f: 64 }, { t: 2.0, p: [5.4, 3.2, -5.8], l: [0, -0.2, 0.6], f: 63 }, { t: 3.2, p: [6.0, 2.6, 3.8], l: [0, 0.1, -0.4], f: 62 }, { t: 4.6, p: [1.6, 1.9, 7.4], l: [0, 0.6, -2], f: 58 }] : [{ t: 0.9, p: [3.0, 1.4, -6.8], l: [0.2, 1.1, 4], f: 54 }, { t: 2.0, p: [5.6, 2.6, -4.6], l: [0, 0, 4], f: 56 }, { t: 3.2, p: [5.8, 2.2, 3.4], l: [0, 0.2, 0.4], f: 52 }, { t: 4.6, p: [1.4, 1.6, 6.4], l: [0, 0.6, -2], f: 48 }]), H.UP(0.85), H.UP(0.95));
  } },
  // 😴 THE SLOW GAME: 25 miles an hour, nothing happens. An empty road…
  slow1: { dur: 3, async setup(s) { await H.slow(s, 5010); await H.cam(s, [{ t: 0, p: [0, 2.1, -7.2], l: [0, 1.3, 6], f: PANE(s, 50) }], H.CAR); } },
  // …a pickle goes by, nobody says anything
  slow2: { dur: 4.4, async setup(s) { await H.slow(s, 5221); await H.cam(s, [{ t: 0, p: [10.5, 1.6, 0.8], l: [0, 2.7, 0.8], f: PANE(s, 44) }], H.CAR); } },
  // …one coin
  slow3: { dur: 3, async setup(s) {
    await H.slow(s, 4877, false, 2.1); await H.upd(s, `for (const c of ctx.world.activeChunks()) for (const k of c.coins || []) if (!(Math.abs(k.s - 4898) < 1 && k.d > 1)) k.taken = true;`);
    await H.cam(s, [{ t: 0, p: [3.4, 1.1, 9.5], l: [0, 1.0, 0], f: PANE(s, 36) }], H.CAR);
  } },
  // …a truck
  slow4: { dur: 2.4, async setup(s) {
    await H.slow(s, 5195 - 11 * 2.4 + 0.6); await s.g(`(() => { const o = ctx.traffic.add("truck", ctx.car.s + 12.5, 1.75, 1, 11, {}); o.laneCooldown = 999; T.truck = o; return 1; })()`); await H.upd(s, `T.truck.s = ctx.car.s + 12.5; T.truck.speed = T.truck.want = T.truck.base = 11;`); await H.cam(s, SLOWCAM(s), H.CAR);
  } },
  // 🏦 the bank job: "This is a stick-up… of RUGELACH!" (heist/job.js): out she comes, confetti, a bag in each hand
  bank: { dur: 3.4, async setup(s) {
    await H.town(s, "lakewood"); await H.sky(s, s.night ? "night" : "noon"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await s.g(`(() => { const sp = ctx.town.spot("bank"), c = ctx.car, x = sp.x + sp.nx * 12.5 + sp.ux * 1, z = sp.z + sp.nz * 12.5 + sp.uz * 1, h = Math.atan2(sp.ux, sp.uz); c.place(x, z, h); c.vx = c.vz = 0; const n = ctx.world.road.nearest(x, z, c.s, {}); c.s = n.s; c.d = n.d; ctx.cam.snap(); const D = ctx.heist.debug; D.bypass(true); ctx.heist.planHeist("lakewood", "classic"); D.bypass(false); return 1; })()`);
    await s.until(`ctx.state === "heistJob"`, "pulls up"); { const b = await s.g(`(sp => [sp.x + sp.nx * 7, sp.z + sp.nz * 7])(ctx.town.spot("bank"))`); await H.curb(s, b[0], b[1], 20); } await s.frames(243);
    await H.cam(s, s.tall ? [{ t: 0, p: [1.6, 1.2, 8.6], l: [0, 2.0, 0], f: 50 }, { t: 0.9, p: [1.7, 1.2, 9.6], l: [-0.6, 1.6, 1.4], f: 52 }, { t: 2.2, p: [2.0, 1.4, 16.4], l: [-1.4, 1.4, 8], f: 54 }, { t: 3.4, p: [2.0, 1.4, 16.8], l: [-1.5, 1.4, 9], f: 54 }] : [{ t: 0, p: [2.2, 1.1, 7.6], l: [0, 1.7, 0], f: 42 }, { t: 0.9, p: [2.3, 1.1, 8.6], l: [-0.3, 1.4, 1.4], f: 43 }, { t: 2.2, p: [2.8, 1.3, 15.4], l: [-1.0, 1.2, 8], f: 44 }, { t: 3.4, p: [2.8, 1.3, 15.8], l: [-1.2, 1.2, 9], f: 44 }],
      `(() => { const d = ctx.town.spot("bank"); return () => ({ x: d.x, y: 0, z: d.z, h: Math.atan2(d.nx, d.nz) }); })()`);
  } },
  // 🛋️ the couch, with the man still on it (evil/couch.js)
  couch: { dur: 3.4, async setup(s) {
    await H.town(s); await H.foot(s); await H.sky(s, "noon"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.evil.debug.EV && ctx.evil.debug.EV.force && (ctx.evil.debug.EV.force.night = false), 1)`);
    const L = "ctx.evil.debug.scenes.loans"; await s.g(`(${L}.ready(), 1)`); console.log("    task", await s.g(`JSON.stringify(ctx.evil.debug.S.task)`));
    await s.g(`(() => { const q = ${L}.route(ctx.evil.debug.S.task.home), F = ctx.foot.debug.F, x = q.x0 - q.ux * 3 + q.nx, z = q.z0 - q.uz * 3 + q.nz; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return 1; })()`);
    await s.until(`${L}.C.set`, "the couch"); { const b = await s.g(`(p => [p.x0 + p.nx * 4, p.z0 + p.nz * 4])(${L}.C.set.p)`); await H.curb(s, b[0], b[1], 32); await s.g(`(() => { const c = ctx.foot.parkedCar; return c ? [c.x, c.z] : 0; })()`).then(c => console.log('    hers', c, b)); } await s.frames(20); await s.g(`(${L}.C.force.stick = q => Math.max(-1, Math.min(1, -(q.a * 1.7 + q.v * 0.7))), T.rt = Object.assign({}, ${L}.C.set.p), ${L}.start())`); await s.frames(75);
    await H.cam(s, s.tall ? [{ t: 0, p: [3.1, 1.6, 5.0], l: [0, 1.15, 0.25], f: 52 }, { t: 3.4, p: [3.4, 1.55, 4.6], l: [0, 1.15, 0.25], f: 52 }] : [{ t: 0, p: [3.0, 1.35, 3.6], l: [0, 1.0, 0], f: 54 }, { t: 3.4, p: [3.2, 1.3, 3.0], l: [0, 1.0, 0], f: 54 }],
      `(() => { const q = T.rt, L = ${L}, side = Math.sign(q.nx * q.uz - q.nz * q.ux) || 1; let last = null; return () => { const g = L.C.set && L.C.set.g; if (g) last = { x: g.position.x, y: 0, z: g.position.z, h: Math.atan2(q.ux, q.uz) }; return last; }; })()`);
    console.log("    side", await s.g(`T.rt.nx * T.rt.uz - T.rt.nz * T.rt.ux`));
  } },
  // 🎹 the piano on its rope (ruckus/toys.js): she lets go (from over the parked car)
  piano: { dur: 4, open: { query: "&ruckus=1" }, async setup(s) {
    await H.town(s); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), 1)`); await H.foot(s); await H.sky(s, "noon"); const D = "ctx.ruckus.debug", Y = D + ".toys";
    await s.until(`${D}.peds().length > 20 && ${D}.things.length > 0`, "people"); await s.g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", ${D}.CM.due = 1e9, ${Y}.TY.force.back = false, 1)`);
    const go = `(() => { const D = ${D}, o = ${Y}.PI.o || D.things.find(o => o.kind === "piano"), c = ${Y}.ropeAt(o), f = ctx.foot.debug.F; f.pos.x = c.x + o.n.x * 0.5; f.pos.z = c.z + o.n.z * 0.5; f.vel.set(0, 0, 0); f.lulu.obj.position.set(f.pos.x, 0, f.pos.z); for (const q of D.peds()) if (q !== window.__p && q.x != null && Math.hypot(q.x - o.x, q.z - o.z) < 14) { q.x += 300; if (q.dogPos) q.dogPos.x += 300; q.holdT = 99; q.chatT = 99; } return JSON.stringify([o.x, o.z, o.n, o.u, o.st]); })()`;
    await s.g(`(() => { const D = ${D}, f = ctx.foot.debug.F, p = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).find(p => p.kind === "walker" && D.never(p) !== "child"); window.__p = p; return !!p; })()`); console.log("    piano", await s.g(go)); await s.frames(20); await s.g(go);
    await s.g(`(() => { const o = ${Y}.PI.o, p = window.__p; p.x = o.x; p.z = o.z; p.h = Math.atan2(o.n.x, o.n.z); p.holdT = 60; p.chatT = 60; const f = ctx.foot.debug.F; f.h = Math.atan2(o.x - f.pos.x, o.z - f.pos.z); f.lulu.obj.rotation.y = f.h; return 1; })()`); await s.frames(12);
    await H.at(s, 0.76, `T.dropped = ${Y}.drop(); if (!T.dropped) console.error("[film] no drop")`);
    await H.cam(s, s.tall ? [{ t: 0, p: [0.6, 3.6, 9.4], l: [-0.35, 2.7, 0], f: 56 }, { t: 1.4, p: [0.6, 3.6, 9.2], l: [-0.35, 2.5, 0], f: 56 }, { t: 2.2, p: [0.5, 3.4, 8.2], l: [-0.35, 1.7, 0], f: 54 }, { t: 4, p: [0.4, 3.3, 7.6], l: [-0.35, 1.4, 0], f: 50 }] : [{ t: 0, p: [1.8, 3.5, 8.8], l: [1.0, 2.5, 0], f: 48 }, { t: 1.4, p: [1.8, 3.5, 8.6], l: [1.0, 2.3, 0], f: 48 }, { t: 2.2, p: [1.6, 3.3, 7.6], l: [0.8, 1.3, 0], f: 44 }, { t: 4, p: [1.4, 3.2, 7.0], l: [0.7, 1.0, 0], f: 42 }],
      `(() => { const o = ${Y}.PI.o; return () => ({ x: o.x, y: 0, z: o.z, h: Math.atan2(o.n.x, o.n.z) }); })()`);
  } },
  // 🚓 everybody behind her, at sunset, flat out
  pursuit: { dur: 3.4, async setup(s) {
    await H.cops(s, { m: 5600, v: 31, time: "sunset", heat: 4, tight: 0.72 });
    await H.cam(s, s.tall ? [{ t: 0, p: [-3.0, 1.3, 12], l: [-0.1, 1.7, -3], f: 42 }, { t: 3.4, p: [-1.2, 5.2, 14], l: [-0.3, 1.4, -5], f: 46 }] : [{ t: 0, p: [-5.6, 1.1, 12], l: [-0.6, 1.4, -4], f: 27 }, { t: 3.4, p: [-1.8, 4.6, 13], l: [-1.0, 1.2, -6], f: 34 }], H.CAR);
  } },
  // 😴 …and the same at 25 miles an hour, lights on, nobody in a hurry
  convoy: { dur: 4.6, async setup(s) {
    await H.cops(s, { m: 5010, v: 11, time: "noon", heat: 4, tight: 0.75 });
    await H.cam(s, [{ t: 0, p: [-7.2, 2.3, 11], l: [1.0, 0.9, -9], f: PANE(s, 36) }], H.CAR);
  } },
  // ══ THE GAME NOBODY ASKED FOR: the same world, at night, with a straight face ══
  // rain, sirens, eight cruisers
  nchase: { dur: 3.4, async setup(s) {
    await H.cops(s, { m: 5600, v: 31, time: "night", heat: 4, tight: 0.72, rain: 0.9 });
    await H.cam(s, s.tall ? [{ t: 0, p: [2.4, 1.4, 11.5], l: [0.1, 1.5, -4], f: 40 }, { t: 3.4, p: [-1.6, 2.4, 12.5], l: [-0.2, 1.4, -4], f: 40 }] : [{ t: 0, p: [3.2, 1.3, 11], l: [-0.6, 1.3, -4], f: 30 }, { t: 3.4, p: [-2.2, 2.4, 12], l: [-0.4, 1.2, -4], f: 30 }], H.CAR);
  } },
  // the bank, at night
  nbank: { dur: 3.4, async setup(s) { s.night = true; await SHOTS.bank.setup(s); } },
  // court: the judge… and Bubbe, from the gallery ("She didn't EAT today! Mercy!": law/data.js)
  judge: { dur: 3, zoom: 0.4, zoomTall: 0.35, async setup(s) {
    await H.court(s); await H.at(s, 0.25, `T.bub("judge", T.who("judge"), "A case like THIS in MY court?!", { who: "JUDGE", y: 2.3, sec: 6 })`);
    await H.cam(s, s.tall ? [{ t: 0, p: [0.6, 1.9, -1.2], l: [0, 2.75, -6.6], f: 44 }, { t: 3, p: [0.5, 2.0, -2.0], l: [0, 2.8, -6.6], f: 42 }] : [{ t: 0, p: [0.9, 2.0, -1.4], l: [0, 2.9, -6.6], f: 38 }, { t: 3, p: [0.7, 2.1, -2.2], l: [0, 2.9, -6.6], f: 36 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
  } },
  bubbe: { dur: 3, zoom: 0.4, zoomTall: 0.35, async setup(s) {
    await H.court(s); if (s.tall) await s.css(".law-bubble{width:210px!important;max-width:210px!important;margin-left:-86px!important}"); await H.at(s, 0.35, `T.bub("guest", T.who("guest"), "She didn't EAT today! Mercy!", { who: "BUBBE", y: 2.5, sec: 6 })`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-1.7, 1.6, -0.9], l: [-2.55, 1.85, 2.95], f: 48 }, { t: 3, p: [-1.7, 1.6, -0.6], l: [-2.55, 1.85, 2.95], f: 48 }] : [{ t: 0, p: [-1.2, 1.6, -0.5], l: [-1.9, 1.6, 2.95], f: 40 }, { t: 3, p: [-1.3, 1.6, -0.1], l: [-1.9, 1.6, 2.95], f: 40 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
  } },
  // the family's shop: Don Zalman behind the herring
  don: { dur: 4, zoom: 0.4, zoomTall: 0.35, async setup(s) {
    const M = "ctx.careers.debug.mafia"; await H.town(s); await H.foot(s); await H.sky(s, "night"); await s.until(`ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed)`, "the family's front");
    await s.g(`(() => { const f = ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed), F = ctx.foot.debug.F; F.pos.set(f.door.x + (f.nx || 0) * 1.4, 0.05, f.door.z + (f.nz || 0) * 1.4); ${M}.enter(f); return 1; })()`); await H.room(s); await s.frames(60);
    console.log("    don", await s.g(`(() => { const r = window.__interiors.room, o = r.byId.owner; T.don = o; T.donO = o.obj || (o.p && o.p.obj) || (o.person && o.person.obj); T.say1 = r.bubble.bind(r); r.bubble = () => null; if (r.data.lines) r.data.lines.length = 0; const L = r.lulu.obj; return JSON.stringify([Object.keys(o).slice(0, 20), T.donO && T.donO.position]); })()`)); const put = `const r = window.__interiors.room, o = r.lulu.obj; o.position.set(-0.75, 0, 0.9); o.rotation.y = 0.35; r.vel.set(0, 0, 0);`; await s.g(`(() => { ${put} return 1; })()`); await H.upd(s, put); await s.frames(150);
    await H.at(s, 1.35, `T.say1("The herring's fresh. Everything else, we don't discuss.", T.donO, 5)`);
    await H.cam(s, s.tall ? [{ t: 0, p: [0.5, 1.4, -1.9], l: [0, 2.2, 3], f: 50 }, { t: 4, p: [0.4, 1.45, -1.5], l: [0, 2.25, 3], f: 49 }] : [{ t: 0, p: [0.6, 1.4, -1.0], l: [0, 1.75, 3], f: 42 }, { t: 4, p: [0.45, 1.45, -0.4], l: [0, 1.75, 3], f: 40 }], `() => ({ x: 0, y: 0, z: 0, h: 0 })`);
  } },
  // the pickle shop is closed, and says why
  closed: { dur: 3.6, zoom: 0.4, zoomTall: 0.35, async setup(s) {
    await s.L(`import("./js/features/storefronts/data.js").then(m => { for (const k in m) for (const o of [m[k], ...(m[k] && typeof m[k] === "object" ? Object.values(m[k]) : [])]) if (o && o["PICKLE PARADISE"]) o["PICKLE PARADISE"].hours = "0 3-4"; return 1; })`);
    await H.town(s); await H.foot(s); await H.sky(s, "night"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), 1)`);
    console.log("    front", await s.g(`(() => { const f = ctx.storefronts.fronts().find(x => /PICKLE PARADISE/.test(x.name)), F = ctx.foot.debug.F; T.front = f; const q = { x: f.door.x + f.nx * 1.0, z: f.door.z + f.nz * 1.0, h: Math.atan2(-f.nx, -f.nz) }; T.me = q; F.pos.set(q.x, 0, q.z); F.h = q.h; F.lulu.obj.position.set(q.x, 0, q.z); F.lulu.obj.rotation.y = q.h; return JSON.stringify([ctx.storefronts.stateOf(f), f.w]); })()`)); await H.curb(s, "__T.me.x", "__T.me.z", 16); await s.frames(60);
    await H.at(s, 0.35, `ctx.foot.person.act("reach", 0.8); ctx.doors && ctx.doors.rattle(T.front.door.x, T.front.door.z)`); await H.at(s, 0.9, `window.__talk = () => true; ctx.foot.bubble(ctx.foot.obj, '"CLOSED — even pickles keep Shabbos"', 5, { y: 2.0, own: true })`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-0.9, 1.4, 6.8], l: [0.3, 2.3, 0], f: 52 }, { t: 3.6, p: [-0.8, 1.4, 6.0], l: [0.3, 2.2, 0], f: 52 }] : [{ t: 0, p: [-1.6, 1.3, 5.6], l: [0.9, 1.95, 0], f: 46 }, { t: 3.6, p: [-1.4, 1.3, 4.9], l: [0.8, 1.95, 0], f: 46 }], `(() => { const f = T.front; return () => ({ x: f.door.x, y: 0, z: f.door.z, h: Math.atan2(f.nx, f.nz) }); })()`);
  } },
  // the getaway, in Ima's minivan
  nvan: { dur: 3.4, async setup(s) {
    await H.cops(s, { m: 9300, v: 24, time: "night", heat: 4, tight: 0.72, van: true });
    await H.cam(s, s.tall ? [{ t: 0, p: [3.4, 1.2, 9.5], l: [0, 1.6, -3], f: 46 }, { t: 3.4, p: [2.2, 1.6, 10.5], l: [0, 1.6, -3], f: 46 }] : [{ t: 0, p: [4.6, 1.0, 8], l: [-0.8, 1.3, -3], f: 38 }, { t: 3.4, p: [3.0, 1.4, 9.5], l: [-0.6, 1.3, -3], f: 38 }], H.CAR);
  } },
  // pickles, at speed
  pickles: { dur: 3.2, open: { query: "&ruckus=1" }, async setup(s) {
    await H.town(s); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), 1)`); await H.foot(s); await H.sky(s, "golden"); const D = "ctx.ruckus.debug", Y = D + ".toys";
    await s.until(`${D}.peds().length > 20 && ${D}.things.length > 0`, "people"); await s.g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", ${D}.CM.due = 1e9, ${Y}.TY.force.back = false, 1)`);
    await s.g(`(() => { const D = ${D}; D.R.dukes = 0; D.R.boom = null; const f = ctx.foot.debug.F, o = D.things.find(o => o.kind === "piano"), q = { x: o.x + o.u.x * 9 + o.n.x * 0.6, z: o.z + o.u.z * 9 + o.n.z * 0.6, h: Math.atan2(o.u.x, o.u.z), side: Math.sign(o.n.x * o.u.z - o.n.z * o.u.x) }; T.me = q; f.pos.x = q.x; f.pos.z = q.z; f.lulu.obj.position.set(q.x, 0, q.z); f.vel.set(0, 0, 0); f.lulu.obj.rotation.y = q.h; f.h = q.h; const sx = Math.sin(q.h), sz = Math.cos(q.h); for (const p of D.peds()) if (D.never(p) === "child" && Math.hypot(p.x - q.x, p.z - q.z) < 90) { p.x += 500; p.holdT = 99; p.chatT = 99; }
      const L = D.offers(q.x, q.z, 400).map(o => o.p).filter(p => p.kind === "walker"), p = L.find(w => w.colors && ((w.colors.top >> 16) & 255) < 90 && w.look !== "mail") || L[0]; L.filter(w => w !== p).forEach(w => { if (Math.hypot(w.x - q.x, w.z - q.z) < 25) { w.x += 300; w.holdT = 99; w.chatT = 99; } }); p.x = q.x + sx * 6; p.z = q.z + sz * 6; p.h = q.h + Math.PI; p.holdT = 30; p.chatT = 30; p.rkNature = "back"; window.__p = p; ctx.houseitems.debug.clear(); ctx.houseitems.add("sling", null, false); D.input.itemHeld = false; return 1; })()`); await H.curb(s, "__T.me.x", "__T.me.z", 26); await s.frames(20); console.log("    him", await s.g(`JSON.stringify([window.__p.colors, window.__p.look, Object.keys(window.__p).slice(0, 40)])`));
    await H.at(s, 0.1, `${D}.R.force.held = true; dispatchEvent(new KeyboardEvent("keydown", { code: "KeyG", key: "g" }))`); await H.at(s, 1.1, `${D}.R.force.held = false; dispatchEvent(new KeyboardEvent("keyup", { code: "KeyG", key: "g" }))`);
    const k = await s.g(`T.me.side`); console.log("    side", k);
    await H.cam(s, s.tall ? [{ t: 0, p: [k * 0.72, 1.75, -3.4], l: [k * 0.05, 1.4, 5], f: 50 }, { t: 1.4, p: [k * 0.72, 1.75, -3.1], l: [k * 0.05, 1.4, 5], f: 49 }, { t: 3.2, p: [k * 0.9, 1.7, -2.2], l: [0, 1.3, 6], f: 46 }] : [{ t: 0, p: [k * 1.25, 1.6, -2.8], l: [k * 0.1, 1.2, 4.5], f: 42 }, { t: 1.4, p: [k * 1.25, 1.6, -2.5], l: [k * 0.1, 1.2, 4.5], f: 41 }, { t: 3.2, p: [k * 1.4, 1.5, -1.6], l: [0, 1.1, 6], f: 38 }],
      `() => ({ x: T.me.x, y: 0, z: T.me.z, h: T.me.h })`);
  } },
  // the whole car, in gold
  gold: { dur: 1.8, async setup(s) {
    await H.run(s); await H.sky(s, "golden"); await s.g(`(() => { const c = ctx.carcare.cond("pink"); c.gold = 1; c.rub = 0; if (ctx.carcare.debug && ctx.carcare.debug.refresh) ctx.carcare.debug.refresh(); return Object.keys(ctx.carcare.debug || {}); })()`).then(k => console.log("   ", String(k)));
    await s.css("#banterBubbles{display:none!important}"); await H.road(s, 9880, 22); await H.auto(s, 22); await H.noCoins(s); await s.frames(60);
    await H.cam(s, s.tall ? [{ t: 0, p: [-5.0, 0.7, 7.4], l: [0, 2.0, 0], f: 58 }, { t: 1.8, p: [-5.4, 0.8, 4.4], l: [0, 2.0, 0], f: 58 }] : [{ t: 0, p: [-5.5, 0.7, 6], l: [0, 0.8, 0], f: 42 }, { t: 4, p: [-5.2, 1.2, -1], l: [0, 0.8, 0.6], f: 42 }], H.CAR);
  } },
  // the yacht at sea, and its horn
  // …and its horn
  horn: { dur: 3, async setup(s) {
    await SHOTS.yacht.setup(s);
    // Coney's own gulls, having a rest on the rail; up they go
    await s.g(`(() => { const q = ctx.foot.obj.position, o = ctx.coney.origin, L = ctx.coney.debug.gulls.list; L.forEach((b, i) => { b.circ = false; const p = { x: q.x - o.x - 4.4 + i * 0.62 + (i % 3) * 0.1, y: RAILY, z: q.z - o.z - RAILZ, h: (i % 2 ? 0.4 : -0.5) + i }; b.home = p; b.from = p; b.to = p; b.u = 1; Object.assign(b, p); }); return L.length; })()`.replace("RAILY", 9.02).replace("RAILZ", 4.1));
    await H.upd(s, `for (const b of ctx.coney.debug.gulls.list) if (!T.up) { b.from = b.to = b.home; b.u = 1; }`);
    await H.at(s, 0.12, `ctx.yacht.debug.horn(); (ctx.yacht.debug.PP.list.captain.p || {}).act && ctx.yacht.debug.PP.list.captain.p.act("panic", 1.8)`);
    await H.at(s, 0.3, `T.up = 1; for (const b of ctx.coney.debug.gulls.list) { const a = b.i * 1.7, r = 9 + b.i % 5; b.from = b.home; b.to = { x: b.x + Math.sin(a) * r, y: 13 + b.i % 5, z: b.z - 3 + Math.cos(a) * 5, h: a }; b.u = 0; }`);
    await H.cam(s, s.tall ? [{ t: 0, p: [1.5, 9.9, 2.3], l: [0.25, 9.1, -0.2], f: 50 }, { t: 3, p: [1.3, 9.8, 2.0], l: [0.25, 9.15, -0.2], f: 50 }] : [{ t: 0, p: [1.15, 9.8, 1.95], l: [0.05, 9.2, -0.1], f: 46 }, { t: 3, p: [1.0, 9.7, 1.6], l: [0.05, 9.25, -0.1], f: 46 }], H.HELM);
  } },
  // the Q over the bridge
  qtrain: { dur: 1.8, async setup(s) {
    await H.run(s); await H.sky(s, "golden"); await s.g(`(ctx.qtrain.debug.board("manhattan", "look"), true)`); await s.until(`ctx.qtrain.debug.CAR.rt && ctx.qtrain.debug.CAR.rt.data.riders`, "in the car"); await s.frames(30); await s.g(`(() => { const rt = ctx.qtrain.debug.CAR.rt; rt.data.lines.length = 0; T.say1 = rt.bubble.bind(rt); rt.bubble = () => null; rt.data.t = 0.33 * 36; return 1; })()`); await s.frames(125);
    await H.at(s, 0.02, `T.say1("We're on the BRIDGE! Everybody look! Why is nobody looking?", ctx.qtrain.debug.CAR.rt.lulu.obj, 3)`);
    console.log(await s.g(`JSON.stringify([ctx.qtrain.debug.CAR.rt.set.camera.position, ctx.qtrain.debug.CAR.rt.lulu.obj.position, ctx.qtrain.debug.CAR.rt.bounds])`));
  } },
  // home again: snow, everything she came back with, and Ima in the doorway
  back: { dur: 5.2, open: { f: { worldHome: { starts: 5, drives: 3, wayHint: 1 } } }, async setup(s) {
    await H.gold(s); await H.home(s, { time: 0.95, weather: "snow", k: 1 }); const I = await H.ima(s); await s.g(`(window.__talk = null, ctx.jewels.give("h4"), ctx.jewels.putOn("h4"), true)`); await s.g(`(() => { for (const id of ["mw_camel"]) { const D = ctx.clothes; if (D.debug.wear.addOwned) D.debug.wear.addOwned(id); D.wear(Object.assign({}, D.current(), { outer: id })); } return JSON.stringify(ctx.clothes.current()); })()`).then(x => console.log("    wears", x));
    await s.L(`import("./js/features/world/home.js").then(m => { const p = m.home.people.ima; __T.upd.push(() => { p.action = null; }); if (p.act) p.act = () => 0; return Object.keys(p).join(); })`).then(k => console.log('    ima', k)); await s.frames(160); await H.winter(s); await H.at(s, 3.3, `ctx.foot.person.act("shrug", 1.6)`);
    await H.cam(s, s.tall ? [{ t: 0, p: [0.72, 1.92, -1.2], l: [-0.4, 1.22, 3.4], f: 55 }, { t: 2.2, p: [0.7, 1.88, -0.95], l: [-0.35, 1.25, 3.4], f: 54 }, { t: 5.2, p: [0.62, 1.75, 0.5], l: [0.25, 1.3, 3.2], f: 46 }] : [{ t: 0, p: [1.1, 1.9, -0.75], l: [-0.9, 1.15, 3.4], f: 50 }, { t: 6, p: [0.7, 1.7, 0.7], l: [-0.35, 1.25, 3.4], f: 44 }], H.fix(I));
  } },
  // …and Ima, who isn't worried
  ima: { dur: 2.8, zoom: 0.35, zoomTall: 0.3, open: { f: { worldHome: { starts: 5, drives: 3, wayHint: 1 } } }, async setup(s) {
    await H.home(s, { time: 0.95, weather: "snow", k: 1 }); const I = await H.ima(s); await s.g(`(window.__talk = null, true)`); await s.frames(160); await H.winter(s);
    await s.L(`import("./js/features/world/home.js").then(m => { __T.ima = m.home.people.ima.obj; return 1; })`); await H.at(s, 0.3, `window.__talk = () => true; ctx.foot.bubble(T.ima, "I'm not worried. I'm just asking.", 4, { y: 2.0, own: true })`);
    await H.cam(s, s.tall ? [{ t: 0, p: [-0.95, 1.55, 3.1], l: [0.02, 1.88, 0], f: 46 }, { t: 2.8, p: [-0.8, 1.55, 2.75], l: [0.02, 1.9, 0], f: 45 }] : [{ t: 0, p: [-0.8, 1.6, 2.7], l: [0.22, 1.8, 0], f: 33 }, { t: 2.8, p: [-0.7, 1.6, 2.4], l: [0.18, 1.82, 0], f: 32 }], H.fix(I));
  } },
  // …from the street: the house in the snow, a gold car in the driveway, and her
  home2: { dur: 2.6, open: { f: { worldHome: { starts: 5, drives: 3, wayHint: 1 } } }, async setup(s) {
    await H.gold(s); await H.home(s, { time: 0.95, weather: "snow", k: 1 }); const I = await H.ima(s); await s.g(`(window.__talk = null, ctx.jewels.give("h4"), ctx.jewels.putOn("h4"), true)`); await s.frames(150);
    const w = [I.x + 0.3 * Math.cos(I.h) + Math.sin(I.h) * 8.6, I.z - 0.3 * Math.sin(I.h) + Math.cos(I.h) * 8.6], v = [-Math.sin(I.h) * 1.7, -Math.cos(I.h) * 1.7];
    await s.g(`(() => { const L = ctx.foot.debug.F.lulu; let k = 0; return ctx.foot.script({ noPickups: true, update(dt) { k += T.on ? dt : 0; L.obj.position.set(${w[0]} + ${v[0]} * k, 0.03, ${w[1]} + ${v[1]} * k); L.obj.rotation.y = ${I.h + Math.PI}; L.update(dt, { walk: 1.7 }); return true; } }); })()`); await s.frames(8); await H.winter(s, 0.42);
    await H.cam(s, s.tall ? [{ t: 0, p: [-3.0, 1.7, 18.8], l: [-3.1, 3.3, 0], f: 67 }, { t: 2.6, p: [-2.95, 1.7, 18.2], l: [-3.05, 3.2, 0], f: 67 }] : [{ t: 0, p: [-3.2, 1.3, 15.2], l: [-3.1, 2.0, 0], f: 46 }, { t: 2.6, p: [-2.9, 1.3, 14.2], l: [-2.9, 2.0, 0], f: 46 }], H.fix(I));
  } },
  // the last picture: away, into the evening
  away: { dur: 6.2, async setup(s) {
    await H.run(s); await H.sky(s, "sunset"); await s.g(`(ctx.traffic.config && (ctx.traffic.config.enabled = false), ctx.traffic.clear(), true)`); await s.css("#banterBubbles,#re-bubbles{display:none!important}"); await H.road(s, 7690, 20); await H.auto(s, 20); await s.frames(60);
    await H.cam(s, s.tall ? [{ t: 0, p: [0.4, 2.0, -8.5], l: [0, 2.2, 10], f: 58 }, { t: 6, p: [1.6, 7, -15], l: [0, 8.5, 20], f: 62 }] : [{ t: 0, p: [0.6, 1.8, -7], l: [0, 1.7, 10], f: 48 }, { t: 6, p: [2.2, 6.5, -15], l: [0, 6.6, 20], f: 50 }], H.CAR);
  } },
  // (no picture: the sound a text makes, journey/phone.js › text)
  msg: { dur: 1.2, async setup(s) { await H.run(s); await s.L(`import("./js/features/journey/sfx.js").then(m => { __T.at.push({ t: 0.05, fn: () => (m.chime || m.sfx.chime)(988, 1319) }); return 1; })`); } },
};
module.exports = SHOTS;
Object.defineProperty(module.exports, "H", { enumerable: false, value: H });
