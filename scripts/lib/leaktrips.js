// The trips of the leak tests (tests3d/leaks.js, leakstown.js, leaksrooms.js): the game's long sessions, played through its
// own entry functions with every feature on, on the fast clock.
const LEAK = {
  viewport: { width: 960, height: 540 },
  query: "&enable=all",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [], mpName: "Perf Pal" },
  save3d: { best: 1000, settings: { quality: process.env.LEAKS_TIER || "high", vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
};
/** Hands on the wheel (__pd: the highway at this speed · __ps: straight down the street she's on), nothing hurts. */
const wheel = t => t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/core/driving.js")]).then(([m, d]) => { window.__pd = 0; window.__ps = 0;
  m.hook("controls", (ctl, dt) => { if (window.__pd > 0) Object.assign(ctl, d.autoDrive(dt, 5.25, window.__pd));
    else if (window.__ps > 0) Object.assign(ctl, { steer: 0, throttle: m.ctx.car.speed < window.__ps ? 0.6 : 0, brake: 0, handbrake: false, analog: true }); }, 1001);
  m.hook("damage", () => false, 9999); return true; })`);
const playing = async t => { if (await t.game(`L3.state !== "playing"`)) await t.game(`(L3.setState("playing"), true)`); };
async function cruise(t) {
  await t.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "playing"`, "a run starts")) return false;
  await t.game(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.law && ctx.law.hold && ctx.law.hold(99999), window.__pd = 34, true)`);
  return true;
}
/** `secs` of game time down the highway; held up (a toll, a train, a job's card): hop on. */
async function drive(t, secs) {
  const g = t.game;
  let last = await g(`ctx.car.s`);
  for (let i = 0; i < secs / 10; i++) {
    await t.frames(300);
    const s = await g(`ctx.car.s`);
    if (s - last < 120) { await playing(t);
      await g(`(() => { const s = ${s} + 300, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = Math.sin(p.h) * 25; ctx.car.vz = Math.cos(p.h) * 25; ctx.car.vF = 25; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`); }
    last = await g(`ctx.car.s`);
  }
}
async function enterTown(t, id) {
  await t.game(`(window.__pd = 0, window.__ps = 0, ctx.town.load("${id}"), true)`);
  if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return false;
  await t.game(`ctx.town.enter({ town: "${id}", speed: 0 })`);
  const ok = await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, `into ${id}`, 20000);
  await playing(t);
  return ok;
}
/** Down one street after another, 12 s each (`from`: which street first — a full tour of Midwood is 11). */
async function streets(t, from, n) {
  const g = t.game, names = await g(`[...new Set(ctx.town.debug.PL.STREETS.map(s => s.name))]`);
  for (let k = from; k < from + n; k++) {
    await g(`(ctx.foot.active && ctx.foot.end("car"), true)`); await playing(t);
    await g(`(ctx.town.debug.place(${JSON.stringify(names[k % names.length])}, ${-150 + (k * 67) % 200}, 1.75, 11, 1), window.__ps = 11, true)`);
    await t.frames(360);
  }
  await g(`(window.__ps = 0, true)`);
  return names.length;
}
const leaveTown = async t => { await t.game(`(ctx.town.leave("reset"), true)`); await t.frames(20); await playing(t); };
/** The rooms' shaders are made ready bit by bit in the background for the first minutes (interiors/roomkit.js), and counted as somebody's leak
 *  while they were: let that finish before the first count. */
const kitDone = async t => { await t.L(`import("./js/features/interiors/roomkit.js").then(m => { m.KIT.now = true; window.__kit = m.KIT; })`); return t.until(`__kit.done || !__kit.on`, "the rooms' shaders are ready", 240000); };
module.exports = { kitDone, LEAK, wheel, cruise, drive, enterTown, streets, leaveTown };
