// Story Mode at the wheel: WHATEVER HOLDS HER, THE CAR NEVER STANDS THERE FOR GOOD. A file of this kind plays drives of the story, puts something in the car's way (or the car somewhere bad) and keeps one and the same hand on the keys;
// counted is the longest time in which the car doesn't get 3 metres away from where it stood, as long as the story leaves her the pedals.
//   list(name, { ch, beats: [...], kinds: [...], hands: [...] })        sand(name, hands)   1.1, at the edge of the sand: a truck in 40 places and angles round the car
// kinds: "truck" across the way, 4.6 m ahead · "behind" the same, behind her · "wall" three metres wide · "box" something solid all round · "aside" off the road, nose away from it · "free" nothing at all
// hands: "gas", "brake", "left", "right" (the wheel only), "nothing", "hammering" (one key after the other)
// STAND_WHO=<hand,…>, STAND_KIND=<kind,…>, STAND_BEAT=<beat,…>: only these; STAND_ALL=1 prints every trial, not only the bad ones
const J = JSON.stringify, only = (e, l) => (process.env[e] ? process.env[e].split(",") : l);
/** Seconds the car may stand: something is pressed that should move it · the brake alone (12 s of the same hand, and it counts as a hand in her lap: lap.js) · nothing at all, or the wheel without the gas: what the scene waits before it drives by itself (30 s at the most, day.js), and then the same again */
const MAY = { gas: 16, hammering: 16, brake: 24, left: 42, right: 42, nothing: 42 };
const FACTS = { 1: {}, 2: {}, 3: {}, 4: { came: "late", crossed: "honked", cake: "four" }, 5: { came: "late", crossed: "honked", cake: "four", ticket: 1, missed: 3 }, 6: { came: "with", cake: "six", ticket: 1, earring: "bubbe", missed: 3, crossed: "honked", crate: 1, waited: "again" } };
const PAGE = `Promise.all(["core/ctx.js", "features/fivemin/lap.js", "features/fivemin/stage.js"].map(f => import("/3d/js/" + f))).then(([{ ctx, hook }, lap, st]) => {
  const ALL = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyE"], Z = window.__stand = { q: null, keys: {}, solid: [], trucks: [], t: 0, mine: 0, ctl: {} }, B = document.body.classList;
  const press = (k, on) => { if (!!Z.keys[k] === on) return; Z.keys[k] = on; dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code: k, key: k, bubbles: true })); };
  Z.hand = (who, n = 0) => { const on = { brake: ["ArrowDown"], gas: ["ArrowUp"], left: ["ArrowLeft"], right: ["ArrowRight"], nothing: [], hammering: [ALL[(n >> 3) % 5]] }[who]; for (const k of ALL) press(k, on.includes(k)); };
  /** The story leaves her the car: no picture of its own, no stop it has asked for. */
  Z.hers = () => { const tc = document.getElementById("touch"), c = Z.ctl; return !ctx.paused && ctx.state === "playing" && !B.contains("sm-film") && !B.contains("sm-nopedals") && !(tc && tc.style.opacity !== "" && +tc.style.opacity < 0.5) && !st.world.hold && !st.world.fades && !(c.hold && c.brake === 1 && !c.throttle && !c.steer); };
  /** Everything of ours is out of the way again. */
  Z.clear = () => { Z.q = null; for (const k of ALL) press(k, false); for (const q of Z.solid) q.off = true; Z.solid.length = 0; for (const o of Z.trucks) if (ctx.traffic && ctx.traffic.cars.includes(o)) ctx.traffic.remove(o); Z.trucks.length = 0; Object.assign(lap.state(), { t: 0, off: false, hand: null, up: 9 }); };
  const truck = (x, z, h) => { const c = ctx.car, o = ctx.traffic.add("truck", c.s, c.d + 40, 1, 0, { keep: true }); o.hit = true; o.hitT = 0; o.vx = o.vz = o.spinV = 0; o.x = x; o.z = z; o.h = h; o.obj.position.set(x, 0, z); o.obj.rotation.y = h; Z.trucks.push(o); };
  const post = (x, z) => { const ch = [...ctx.world.activeChunks()].filter(c => c.colliders).sort((a, b) => Math.abs(a.s0 + 100 - ctx.car.s) - Math.abs(b.s0 + 100 - ctx.car.s))[0], q = { x, z, r: 1.15, kind: "wall" }; ch.colliders.push(q); Z.solid.push(q); };
  Z.put = (kind, o = {}) => { const c = ctx.car, p = c.pos, at = (f, l) => [p.x + Math.sin(c.h) * f + Math.cos(c.h) * l, p.z + Math.cos(c.h) * f - Math.sin(c.h) * l]; c.vx = c.vz = c.vF = 0;
    if (kind === "truck") truck(...at(4.6, 0), c.h + 1.57); if (kind === "behind") truck(...at(-4.6, 0), c.h + 1.57); if (kind === "wall") for (const l of [-3.4, -1.7, 0, 1.7, 3.4]) post(...at(4.2, l)); if (kind === "box") for (let i = 0; i < 14; i++) post(...at(4.4 * Math.cos(i * 0.449), 4.4 * Math.sin(i * 0.449)));
    if (kind === "aside") { const [x, z] = at(0, -9); c.place(x, z, c.h - 1.5 * -1); c.vx = c.vz = c.vF = 0; if (ctx.cam) ctx.cam.snap(); }
    if (kind === "round") truck(p.x + Math.sin(c.h + o.at) * 4.6, p.z + Math.cos(c.h + o.at) * 4.6, c.h + o.turn); };
  Z.go = (who, o = {}) => { const p = ctx.car.pos; Z.q = { who, n: 0, t: 0, all: 0, stand: 0, most: 0, ax: p.x, az: p.z, wide: 0, most10: 0, bx: p.x, bz: p.z, x0: p.x, z0: p.z, far: 0, beat: ctx.five.S.beat, tr: {}, ...o }; };
  hook("tick", () => { if (Z.q && !ctx.paused) Z.hand(Z.q.who, Z.q.n++); }, 950);
  hook("controls", ctl => { Object.assign(Z.ctl, { throttle: ctl.throttle, brake: ctl.brake, hold: !!ctl.hold, steer: ctl.steer }); const q = Z.q; if (!q) return; const d = st.world.day && st.world.day.D.bank, k = [d && d.home ? (d.home.back ? "home.back" : d.home.free ? "home.free" : "home") : d && d.on ? "sand" : "", lap.given() ? "lap" : "hand", ctl.throttle > 0.05 ? "gas" : ctl.brake > 0.05 ? (ctl.hold ? "stop" : "rev") : "none"].join("/"); q.tr[k] = (q.tr[k] || 0) + 1 / 30; }, -1e6);
  hook("tick", dt => { Z.t += dt; if (ctx.paused) return; const own = Z.hers(); Z.mine = own ? Z.mine + dt : 0; const q = Z.q; if (!q) return; q.all += dt; if (!own) return; q.t += dt; const p = ctx.car.pos, far = Math.hypot(p.x - q.x0, p.z - q.z0); q.far = Math.max(q.far, far); if (Math.hypot(p.x - q.ax, p.z - q.az) >= 3) { q.ax = p.x; q.az = p.z; q.stand = 0; } else { q.stand += dt; if (q.stand > q.most) { q.most = q.stand; q.at = [p.x, p.z]; } } if (Math.hypot(p.x - q.bx, p.z - q.bz) >= 10) { q.bx = p.x; q.bz = p.z; q.wide = 0; } else q.most10 = Math.max(q.most10, q.wide += dt); }, 999);
  Z.ok = true; })`;
const say = (t, tag, q, bad) => { if (bad || process.env.STAND_ALL) console.log(`    ${bad ? "STOOD" : "row"} ${tag} | ${q.most.toFixed(0)} s (within ten metres ${q.most10.toFixed(0)}) of ${q.t.toFixed(0)} (${q.all.toFixed(0)}) | got ${q.far.toFixed(0)} m | ${Object.entries(q.tr).filter(e => e[1] > 1).map(e => e[0] + " " + e[1].toFixed(0)).join(", ")}${q.freed ? " | freed " + q.freed : ""}`); };
const base = (name, run) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1&open=7"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 170000)) return;
    await t.page.evaluate(PAGE); if (!await t.until("window.__stand && __stand.ok", "somebody sits down to play", 60000)) return; await run(t);
  },
});
const begin = (t, ch, beat) => t.game(`(ctx.five.open = ${ch}, Object.keys(ctx.five.facts()).forEach(k => delete ctx.five.facts()[k]), Object.assign(ctx.five.facts(), ${J(FACTS[ch])}), ctx.five.play(${J(beat)}), 0)`);
const first = (t, ch) => t.game(`(ctx.five.open = ${ch}, ctx.five.talk.log.length = 0, ctx.five.S.done.length = 0, ctx.five.S.after = null, ctx.five.begin(${ch}), 0)`);
const freed = `(window.__lulu3d.ctx.five.freed ? window.__lulu3d.ctx.five.freed().length : 0)`;

/** One trial per drive, kind and hand, each in a scene that has just begun. */
const list = (name, { ch, beats, kinds = ["free", "truck", "behind", "wall", "box", "aside"], hands = ["gas", "brake", "nothing"], more = ["left", "right", "hammering"] }) => base(name, async t => {
  await first(t, ch);
  for (const beat of only("STAND_BEAT", beats)) {
    const bad = [], sum = []; let n = 0;
    const todo = []; for (const kind of only("STAND_KIND", kinds)) for (const who of only("STAND_WHO", kind === "truck" ? [...hands, ...more] : hands)) todo.push([kind, who]);
    for (const [kind, who] of todo) {
      await t.L("(__stand.clear(), 1)"); await begin(t, ch, beat); await t.frames(20); if (!await t.until(`__lulu3d.ctx.five.S.beat === ${J(beat)}`, `${beat} begins`, 90000)) return;
      // (she gives the gas till it's hers and rolls; then something is in the way)
      await t.L(`(__stand.hand("gas"), __stand.t = 0, 1)`); await t.until(`__stand.mine > 1.5 && __lulu3d.ctx.car.speed > 2 && __stand.t > 3 || __stand.t > 60`, `${beat}: it's hers to drive`, 120000); if (await t.L("__stand.t > 60")) { t.check(`${beat}: there's something to drive`, false); break; }
      const f0 = await t.L(freed); await t.L(`(__stand.put(${J(kind)}), __stand.go(${J(who)}), 1)`);
      await t.until(`__stand.q.stand > 45 || __stand.q.all > 75 || __stand.q.far > 25 && __stand.q.t > 8 || __lulu3d.ctx.five.S.beat !== ${J(beat)}`, `${beat}, ${kind}, ${who}`, 200000); const q = await t.L("({ ...__stand.q })"); q.freed = await t.L(freed) - f0; n++; const b = q.most > MAY[who] || q.most10 > MAY[who] + 22; if (b) bad.push(`${kind}/${who} ${q.most.toFixed(0)} s`); sum.push(q.most); say(t, `${ch}.${beat} ${kind} ${who}`, q, b);
    }
    if (n) t.check(`${ch}, ${beat}: the car never stands there for good (${n} ways)`, !bad.length, bad.join(", ") || `the longest: ${Math.max(...sum).toFixed(0)} s`);
  }
});
/** 1.1, the edge of the sand: the car at d metres from the middle of the road, its nose this way or that, and a truck somewhere round it. */
const sand = (name, hands = ["gas", "brake", "left", "right", "nothing", "hammering"]) => base(name, async t => {
  await first(t, 1); await begin(t, 1, "nice"); if (!await t.until(`__stand.mine > 1 && __lulu3d.ctx.five.talk.log.includes("bagel")`, "she drives", 120000)) return;
  for (const who of only("STAND_WHO", hands)) {
    const bad = []; let n = 0, most = 0; for (const h of [0, 0.8, -0.8, 1.5, -1.5]) for (const at of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.14]) {
      await t.L("(__stand.clear(), 1)"); await t.game(`(() => { const c = ctx.car, hw = ctx.world.highway, s = 12600 + ${n} * 20, p = hw.point(s, 8.5, {}); for (const o of [...ctx.traffic.cars]) ctx.traffic.remove(o); ctx.traffic.config.enabled = false; c.place(p.x, p.z, hw.at(s, {}).h + ${h}); c.s = s; c.d = 8.5; c.vx = c.vz = c.vF = 0; return 1; })()`);
      await t.L(`(__stand.put("round", { at: ${at}, turn: ${n % 2 ? 1.57 : 0} }), __stand.go(${J(who)}), 1)`);
      await t.until(`__stand.q.stand > 45 || __stand.q.all > 75 || __stand.q.far > 25 && __stand.q.t > 8`, `${who}, nose ${h}, truck at ${at}`, 200000); const q = await t.L("({ ...__stand.q })"), b = q.most > MAY[who] || q.most10 > MAY[who] + 22; n++; most = Math.max(most, q.most); if (b) bad.push(`${h}/${at} ${q.most.toFixed(0)} s`); say(t, `sand ${who} nose ${h} truck ${at} turned ${n % 2 ? 0 : 1.57}`, q, b);
    }
    t.check(`the edge of the sand, ${who}: never for good (${n} places)`, !bad.length, `${bad.length} bad, the longest ${most.toFixed(0)} s: ${bad.slice(0, 8).join(", ")}`);
  }
});
/** The tree across the road at night, behind her: whoever drives the wrong way comes to it. None of her hands may end there. */
const tree = (name, hands = ["gas", "brake", "left", "nothing", "hammering"]) => base(name, async t => {
  await first(t, 1);
  for (const who of only("STAND_WHO", hands)) {
    await t.L("(__stand.clear(), 1)"); await begin(t, 1, "road"); await t.frames(20); await t.L(`(__stand.hand("gas"), 1)`); if (!await t.until(`__stand.mine > 1.5`, "the night road", 120000)) return;
    await t.game(`(() => { const c = ctx.car, s = 19640 - 70, p = ctx.world.highway.point(s, 1.9, {}); c.place(p.x, p.z, p.h); c.s = s; c.d = 1.9; c.vx = c.vz = c.vF = 0; return 1; })()`); if (!await t.until(`__lulu3d.ctx.car.s > 19605 && __lulu3d.ctx.car.speed < 3`, "she comes to the tree", 60000)) return;
    await t.L(`(__stand.go(${J(who)}), 1)`); await t.until(`__stand.q.stand > 45 || __stand.q.all > 75 || __stand.q.far > 40`, `the tree, ${who}`, 200000); const q = await t.L("({ ...__stand.q })"), b = q.most > MAY[who] || q.far < 40; say(t, `the tree ${who}`, q, b); t.check(`the tree across the road, ${who}: she gets away from it`, !b, `${q.most.toFixed(0)} s, ${q.far.toFixed(0)} m`);
  }
});
module.exports = { list, sand, tree, base, begin, first, MAY };
