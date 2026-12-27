// 🔖 features/pickup: a refresh or a freeze isn't the end of what she was doing. PURE (the two decisions) · TOWN (refreshed on foot in Lakewood: PLAY says so, a small
// "Start at home" beside it, she stands where she stood, her car at the kerb; refreshed again at once → home by itself) · ROOM (in a building: outside its door) ·
// ROAD (in her car) · HOME (the other tile) · SPACE (a seat she paid for: by the tower, the seat still hers) · FAR (Coney) · PAID (a ride cut off: its price back, once;
// finished or half done: nothing) · QUIT (the title on purpose: tomorrow is tomorrow). PICKUP_PART=town,road,… runs parts.
const PART = (process.env.PICKUP_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "pickup", viewport: { width: 390, height: 844 },
  query: "&enable=pickup,town,world,foot,interiors,homes,law,cars,onegame,places,phone,unstuck,space,coney,coneypark,party&space=1&ilDay=1",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true }, world: { homeStart: { starts: 3, drives: 3 } } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, D = "ctx.pickup.debug", step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; await fn(); };
    const again = async (n, { hide = true } = {}) => {
      if (hide) await g(`(${D}.mark(), true)`); if (process.env.PK_DBG) console.log("DBG", n, JSON.stringify(await g(`({ rec: ${D}.read(), here: ${D}.here(), mode: ctx.G.mode, live: ctx.space && ctx.space.live(), built: ctx.space && ctx.space.site && ctx.space.site.built(), reg: (ctx.town.towns.coney || {}).region })`))); if (process.env.PK_DBG) console.log("DBG car", JSON.stringify(await g(`({ rec: ctx.cars.debug.rec("pink"), pend: ctx.cars.debug.SAVE.pend, log: ctx.cars.debug.S.log.slice(-5) })`))); await t.L(`import("./js/core/save.js").then(m => (m.saveNow(), m.flushShared(), sessionStorage.setItem("__seeded", "1"), true))`);
      await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, `${n}: the title is back`, 120000); await t.frames(20);
    };
    const title = async () => { if (process.env.PK_DBG) console.log("DBG title", JSON.stringify(await g(`({ why: ${D}.P.why, rec: ${D}.P.rec, w: ctx.pickup.wanted() })`))); return title0(); }, title0 = () => t.L(`(() => ({ sub: (document.querySelector("#screenCard #play .t-s") || {}).textContent || "", home: !!document.querySelector("#screenCard #playHome") }))()`);
    const play = async (n, sel = "") => { await (sel ? t.L(`(document.querySelector("${sel}").click(), true)`) : g(`(ctx.resumeUpdatedPlay(), true)`)); return t.until(`["footRun","playing"].includes(window.__lulu3d.state)`, `${n}: she's in the world`, 120000); };
    const at = () => g(`(() => { const p = ctx.state === "footRun" ? ctx.foot.pos : ctx.car.pos, L = ctx.town.active ? ${D}.here() : null; return { st: ctx.state, town: ctx.town.active ? ctx.town.id : "", x: +p.x.toFixed(1), z: +p.z.toFixed(1), L, s: Math.round(ctx.car.s % 16000), own: ctx.foot.ownCar, car: ctx.foot.parkedCar ? Math.round(Math.hypot(ctx.foot.parkedCar.x - p.x, ctx.foot.parkedCar.z - p.z)) : -1, home: ${D}.atHome() }; })()`);
    const inTown = async (id, lx, lz) => {
      if (await g(`ctx.state !== "footRun" && ctx.state !== "playing"`)) await play("start");
      await g(`ctx.town.load("${id}").then(() => true)`); await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); L3.setState("playing"); const d = ctx.town.towns["${id}"]; if (d.attach) ctx.town.warp({ town: "${id}", exitS: ctx.town.exitOf("${id}", 0) }); else ctx.town.enter({ town: "${id}", speed: 0 }); return ctx.foot.start("droveOff", { noIntro: true, drivable: true, line: "" }); })()`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot there"); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ${D}.P.used = 0, true)`); await t.frames(10);      // (each part its own: the last one's refresh was a moment ago)
      const q = await g(`(() => { const p = ctx.foot.pos, ok = (x, z) => !ctx.unstuck.normal(x, z, "foot"); for (let r = 9; r < 60; r += 3) for (let a = 0; a < 6.2; a += 0.5) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ok(x, z)) { p.set(x, 0, z); return true; } } return false; })()`); t.check(`${id}: a clean spot to stand on`, q); await t.frames(5);
    };

    await step("pure", async () => {
      const r = await t.L(`import("./js/features/pickup/rules.js").then(R => { const n = 1e12, m = (o = {}) => Object.assign({ v: 1, at: { town: "lakewood", lx: 1, lz: 2, lh: 0 }, t: n - 5000, up: 0 }, o);
        return [R.judge(null, n), R.judge(m(), n), R.judge(m({ t: n - 4 * 3600e3 }), n), R.judge(m({ t: n - 5000, up: n - 60000 }), n), R.judge(m({ t: n - 5000, up: n - 400000 }), n), R.judge(m({ at: { town: "x" } }), n), R.judge(m({ at: { ls: 5, d: 2 } }), n), R.back({ n: 60, t: n }, n), R.back({ n: -5, t: n }, n), R.back({ n: 1e9, t: n }, n), R.back({ n: 60, t: n - 9 * 864e5 }, n)].join("|"); })`);
      t.check("a mark: none, good, old, there and gone again at once, fine after a while, broken, a spot on the road; a receipt: its price, never less than nothing, never a fortune, not for ever", r === "none||old|again||bad||60|0|5000|0", r);
    });
    await step("town", async () => {
      await play("first"); t.check("a first page has nothing to go back to, and she starts at home", (await at()).home); await inTown("lakewood"); const a = await at(); await again("town"); const T1 = await title();
      t.check("PLAY says where it goes, and home is one tap beside it", /Go on in Lakewood/.test(T1.sub) && T1.home, JSON.stringify(T1)); await t.shot("title"); if (process.env.PK_SHOT) await t.page.screenshot({ path: process.env.PK_SHOT });
      await play("town"); await t.frames(10); const b = await at(), d = a.L && b.L ? Math.hypot(a.L.lx - b.L.lx, a.L.lz - b.L.lz) : 999;
      t.check("she stands where she stood, in Lakewood, on her feet", b.town === "lakewood" && b.st === "footRun" && d < 3, JSON.stringify({ a, b, d })); await t.frames(60); const car = await g(`(() => { const p = ctx.foot.pos, L = ctx.cars.props().map(c => Math.round(Math.hypot(c.x - p.x, c.z - p.z))); if (ctx.foot.parkedCar) L.push(Math.round(Math.hypot(ctx.foot.parkedCar.x - p.x, ctx.foot.parkedCar.z - p.z))); return L; })()`); t.check("…and her car is near", car.length === 1 && car[0] < 200 && b.own === "parked", JSON.stringify(car) + (process.env.PK_DBG ? JSON.stringify(await g(`({ rec: ctx.cars.debug.rec("pink"), log: ctx.cars.debug.S.log.slice(-5), save: ctx.cars.debug.SAVE.pend })`)) : ""));
      await again("town 2"); const T2 = await title(); t.check("refreshed again at once: home by itself, and it says so", /Starting at home this time/.test(T2.sub) && !T2.home, JSON.stringify(T2)); await play("home"); t.check("…at home she is", (await at()).home);
    });
    await step("room", async () => {
      await inTown("lakewood"); await g(`(${D}.mark(), true)`); const a = await at(); await g(`(ctx.foot.script({ update: () => true }), true)`); await t.frames(5);
      t.check("inside something she can't be put back into, the spot before it stands", await g(`(ctx.foot.pos.x += 40, ${D}.mark(), ${D}.read().at.lx)`) === a.L.lx); await again("room", { hide: false }); await play("room"); await t.frames(10); const b = await at(); t.check("…and that is where she is", b.L && Math.hypot(a.L.lx - b.L.lx, a.L.lz - b.L.lz) < 3, JSON.stringify({ a, b }));
    });
    await step("home", async () => {
      await inTown("lakewood"); await again("home"); await play("the tile", "#screenCard #playHome"); const b = await at(); t.check("🏠 Start at home: home, on her feet", b.home && b.town === "midwood", JSON.stringify(b)); await g(`(${D}.mark(), true)`); t.check("…and at home there is no mark", await g(`${D}.read() === null`));
    });
    await step("road", async () => {
      await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), ctx.pickup.debug.P.used = 0, true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await t.frames(20); const a = await at(); await again("road"); const T1 = await title(); t.check("on the road: PLAY says so", /on the road/.test(T1.sub), JSON.stringify(T1));
      await play("road"); await t.frames(5); const b = await at(); t.check("she sits in her car at that metre", b.st === "playing" && !b.town && Math.abs(b.s - a.s) < 30, JSON.stringify({ a, b }));
    });
    await step("space", async () => {
      await play("space 0").catch(() => 0); await g(`(L3.startRun({ mode: "cruise", quick: true, s: 10280 }), ctx.pickup.debug.P.used = 0, true)`); await t.until(`__lulu3d.state === "playing"`, "at the site", 60000); await t.until(`window.__lulu3d.ctx ? true : true`); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.space.debug.Ways.debug.stand(0, 60), true)`); await t.frames(20);
      await g(`(ctx.space.debug.Ways.debug.S.tk = { way: "rich", role: "guest" }, true)`); const m = await g(`(${D}.mark(), ${D}.read())`); t.check("with a seat in her pocket at the site, the mark says so", m && m.big === "space", JSON.stringify(m));
      await again("space"); const T1 = await title(); t.check("PLAY: back to the rocket, the seat is still hers", /rocket/.test(T1.sub) && /seat/.test(T1.sub) && T1.home, JSON.stringify(T1)); await play("space"); await t.frames(20);
      const b = await g(`(() => { const f = ctx.space.frame(ctx.car.s), q = f.to(ctx.foot.pos.x, ctx.foot.pos.z), w = ctx.space.debug.Ways.debug.PLACES.tower; return { d: Math.round(Math.hypot(q.x - w.x, q.z - w.z)), tk: ctx.space.ways.ticket }; })()`); t.check("she's by the tower and the seat waits", b.d < 20 && b.tk && b.tk.way === "rich", JSON.stringify(b)); await t.shot("space");
      if (process.env.PK_SPACE) await t.frames(240); if (process.env.PK_SPACE) await t.page.screenshot({ path: process.env.PK_SPACE });
    });
    await step("far", async () => {
      await inTown("coney"); const a = await at(); await again("far"); const T1 = await title(); t.check("Coney: PLAY says so", /Coney/.test(T1.sub), JSON.stringify(T1)); await play("far"); await t.frames(10); const b = await at(); t.check("she stands there again", b.town === "coney" && a.L && b.L && Math.hypot(a.L.lx - b.L.lx, a.L.lz - b.L.lz) < 3, JSON.stringify({ a, b }));
    });
    await step("paid", async () => {
      if (await g(`ctx.state === "title"`)) await play("paid 0"); const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), c0 = await coins();
      await t.L(`import("./js/core/save.js").then(m => (m.wallet.spend(60), true))`); await g(`(ctx.pickup.paid("swan", 60, { what: "your swan", secs: 240 }), true)`); await again("paid"); await play("paid"); await t.frames(10); t.check("a ride cut off gives its price back", await coins() === c0, `${c0} → ${await coins()}`);
      await again("paid 2"); await play("paid 2"); await t.frames(10); t.check("…once", await coins() === c0, String(await coins()));
      await g(`(ctx.pickup.paid("wheel", 3), ctx.pickup.done("wheel"), ctx.pickup.paid("yacht", 150, { secs: 1 }), true)`); await t.until(`!__lulu3d.ctx.pickup.debug.live.yacht`, "she has had the yacht's", 20000); await again("paid 3"); await play("paid 3"); await t.frames(10); t.check("one she finished, or had most of, gives nothing", await coins() === c0, String(await coins()));
    });
    await step("quit", async () => {
      await inTown("lakewood"); await g(`(${D}.mark(), true)`); const had = await g(`!!${D}.read()`); await g(`(L3.setState("title"), true)`); await t.frames(20); const T1 = await title(); t.check("she quit to the title herself: no mark, PLAY starts at home", had && await g(`${D}.read() === null`) && !T1.home && !/Go on/.test(T1.sub), JSON.stringify(T1));
      await again("quit", { hide: false }); const T2 = await title(); t.check("…after a refresh of the title too", !T2.home && !/Go on/.test(T2.sub), JSON.stringify(T2));
    });
  },
};
