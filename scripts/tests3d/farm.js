// 🐐 KUGEL ACRES (features/farm, ci/farm): the farm off the highway, its herd, the petting zoo, her pen, Farmer Yankel.
//   • THE PLACE: one code-built model at lap metre 4650 (right side, the same every lap): the lot is gravel she can
//     drive on, the whole farm is grounds she can walk (past the highway's fence line), on the 📱 Map; 12 empty plots +
//     the stand as hooks for the farmer career (ctx.farm.plots / .stand / .sold); inside the triangle budget
//   • THE HERD: 23 named animals drawn by the animal kit, their places a pure function of the shared clock (the same
//     answer twice; always inside their own yard); they walk to the barn at night and out in the morning; hens in for rain
//   • THE PETTING ZOO: ✋ pet (hearts, its voice), a handful of feed for 1 coin (they come to her; no coin → nothing
//     taken), the brush for the cow, the hens scatter when she runs, a goat starts on her sleeve when she stands still
//   • HER PEN: a chick from Yankel (40 coins), real days → a hen → an egg a day in the nest → her basket → the stand,
//     never more than the daily cap; the pet store's hook (ctx.farm.addChick); the board on the gate reads her name
//   • SHABBOS / YOM TOV: Yankel's home, no feed, no collecting, no selling — and the eggs are there the day after
//   • YANKEL: he asks what she needs (a menu); an opinion for the hour / the weather / her pet
//   • her dog herds the sheep and the goose tells it off (comedy, no harm)
//   • pictures (FARM_SHOTS=1 [FARM_UPRIGHT=1] [FARM_TIER=low]): 3d/docs/qa/farm-*.png
const path = require("path"), fs = require("fs");
const SHOTS = !!process.env.FARM_SHOTS, UPRIGHT = !!process.env.FARM_UPRIGHT, TIER = process.env.FARM_TIER || "medium";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
// (the checks run on the second lap — clear of the home start; the pictures on the first: its sky is the green country's)
const S0 = (process.env.FARM_SHOTS ? 0 : 16000) + 4650;

module.exports = {
  name: "farm",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,farm,foot,useit,atmos" + (SHOTS ? ",highwaylook,horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const d = ${n} - m.wallet.coins; if (d > 0) m.wallet.add(d); else if (d < 0) m.wallet.spend(-d); return m.wallet.coins; })`);
    const LV = `ctx.farm.debug.live`;
    const dlgOpen = () => g(`ctx.dialogOpen`);
    const lines = async (max = 12) => { for (let i = 0; i < max; i++) { if (!await dlgOpen()) return; if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) return; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); } };
    const pickOpt = async re => { await lines(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); await t.frames(3); return txt; };
    const opts = async () => { await lines(); return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    // put her (on foot) at the farm's own metres (x, z)
    const stand = (x, z) => g(`(() => { const sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.vel && F.vel.set && F.vel.set(0, 0, 0); return true; })()`);
    const spot = short => `${LV}.SPOTS.find(s => s.short === ${JSON.stringify(short)})`;
    const useSpot = short => g(`(() => { const s = ${spot(short)}, p = s.pos(); if (!p) return null; const l = s.label(); s.act(); return l; })()`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; for (const n of ["farm:pet", "farm:feed", "farm:brush", "farm:eggs", "farm:sold", "farm:animal", "farm:nibble", "farm:scatter", "farm:herded", "farm:goose", "farm:live"]) m.on(n, e => __ev.push(n + ":" + JSON.stringify(e || {}))); })`);
    const evs = re => t.L(`window.__ev.filter(e => ${re}.test(e)).length`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);

    // ── the place ──
    await step("place", async () => {
      t.check("the farm is built at lap metre 4650 (the same place every lap)", await t.until(`__lulu3d.ctx.farm.debug.F.spots.some(s => Math.abs(s.s - ${S0}) < 1)`, "the farm's chunk", 60000));
      const P = await t.L(`import("./js/world.js").then(m => { const ctx = __lulu3d.ctx; return { lot: m.pavedAt(${S0}, 20), yard: m.pavedAt(${S0}, 70), road: m.pavedAt(${S0}, 3), off: m.pavedAt(${S0} + 200, 30),
        res: ctx.world.reserved.some(r => r.s0 <= ${S0} - 60 && r.s1 >= ${S0} + 60 && r.side === 1 && r.dMax > 90), free: ctx.foot.bounds.free.some(f => { const sp = ctx.farm.debug.F.spots[0], w = ctx.farm.debug.local(sp, 30, -38, {}); return f(w.x, w.z); }) }; })`);
      t.check("the lot is gravel she drives on, the farm is grounds she walks, the road + the fields beside it are untouched", P.lot === 2 && P.yard === 1 && P.road === 0 && P.off === 0, JSON.stringify(P));
      t.check("the trees are kept off it; the highway's fence line has a hole there (her pen is 80 m out)", P.res && P.free);
      const B = await g(`(() => { const b = ctx.farm.debug.built(), o = ctx.farm.debug.F.spots[0].obj; return { tris: Object.values(b.tris).reduce((a, n) => a + n, 0), meshes: o.children.filter(c => c.isMesh).map(c => c.name), solid: b.solid.length }; })()`);
      t.check("one model: the farm, the roof, the inside, the signs, the water, the glow, the shafts, the fan, the light on the ground after dark (9 draws at night)", ["FarmSpill", "FarmStatic", "FarmInside", "FarmRoof", "FarmSigns", "FarmWater", "FarmGlow", "FarmShafts", "FarmFan"].every(n => B.meshes.includes(n)), B.meshes.join());
      t.check("inside the triangle budget (≤ 35,000)", B.tris <= 35000, `${B.tris} triangles, ${B.solid} colliders`);
      const Nt = await g(`(() => { const sp = ctx.farm.debug.F.spots[0], b = ctx.farm.debug.built(), A = ctx.atmos.debug; return { lamps: b.solid.length, spill: !!sp.spill, dark: sp.spill.visible, night: ctx.atmos.night }; })()`);
      t.check("by day nothing of its night light is drawn", Nt.spill && Nt.dark === (Nt.night > 0.04), JSON.stringify(Nt));
      t.check("on the 📱 Map", await g(`!ctx.pins || !!ctx.pins.get("hw:farm")`));
      const H = await g(`({ n: ctx.farm.plots().length, w: !!ctx.farm.plots()[0].world(), stand: ctx.farm.stand.x, sold: ctx.farm.sold(), at: !!ctx.farm.at(), lap: ctx.farm.lap })`);
      t.check("the farmer career's hooks: 12 plots (with a world spot), the stand, sold() = 0", H.n === 12 && H.w && typeof H.stand === "number" && H.sold === 0 && H.at && H.lap === 4650, JSON.stringify(H));
    });

    // ── the herd ──
    await step("herd", async () => {
      t.check("the living farm is built when she's near: the herd + Yankel", await t.until(`!!${"__lulu3d.ctx.farm.debug.live"}.L.herd && !!__lulu3d.ctx.farm.debug.live.L.yankel`, "the herd + Yankel", 30000));
      const H = await g(`(() => { const L = ${LV}.L; return { n: L.herd.list.length, drawn: L.herd.list.filter(a => a.view && a.view.drawn).length, kit: ctx.farm.drawn, names: L.herd.list.map(a => a.def.name).join() }; })()`);
      t.check("31 named animals, every one drawn by the animal kit", H.n === 31 && H.drawn === 31 && H.kit, JSON.stringify(H).slice(0, 200));
      t.check("the cow, the donkey, goats, sheep, hens + the rooster, chicks, ducks, the goose, the cat", /Big Shprintza/.test(H.names) && /Feivel/.test(H.names) && /Kneidel/.test(H.names) && /Mrs\. Ganz/.test(H.names) && /Ketzele/.test(H.names));
      const D = await t.L(`import("./js/features/farm/herd.js").then(M => { const ctx = __lulu3d.ctx, L = ctx.farm.debug.live.L, Y = ctx.farm.debug.YARDS; let same = true, moved = 0, out = [];
        for (const a of L.herd.list) { const p = M.planAt(a, 5000.5, {}), q = M.planAt(a, 5000.5, {}), r = M.planAt(a, 5400, {}); if (p.x !== q.x || p.z !== q.z || p.pose !== q.pose) same = false; if (Math.hypot(p.x - r.x, p.z - r.z) > 0.5) moved++;
          const y = Y[a.def.yard]; if (y) for (let T = 0; T < 3000; T += 7.3) { const s = M.planAt(a, T, {}); if (s.x < y.x0 || s.x > y.x1 || s.z < y.z0 || s.z > y.z1) { out.push(a.def.id + "@" + T); break; } } }
        return { same, moved, out }; })`);
      t.check("the plan is a pure function of the shared clock (the same time → the same place, on any screen)", D.same);
      t.check("…they do move about over time, and never leave their own yard", D.moved >= 20 && D.out.length === 0, JSON.stringify(D));
      const C = await g(`(() => { const a = ${LV}.L.herd.list[0]; return { clock: typeof ctx.farm.debug.live.L.herd.t, x: a.cur.x, pose: a.pose }; })()`);
      t.check("the cow is in her pasture", C.x > 30 && C.x < 57, JSON.stringify(C));
    });

    // ── a picture run (FARM_SHOTS=1): the pictures, then stop (the checks are the ordinary run's) ──
    if (SHOTS) {
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "out on foot", 10000);
      await stand(2, 20); await t.frames(30);
      if (process.env.FARM_SHOTS === "animals") { await this.shots(t, "animals"); return; }
      if (process.env.FARM_SHOTS === "pens") {
        // (three neighbours and three free pens: the common day)
        const rows = [["Miri_K", "c0.39990,c2.39999,k1.39980"], ["dovid22", "c1.40000,c3.39990,c4.39999"], ["Tzvi", "c3.39000,c4.39000,c5.39000,k0.39000"]];
        await g(`(${LV}.L.force.day = 40000, ${LV}.buyAnimal("chick"), ${LV}.buyAnimal("kid"), ${LV}.L.force.pens = ${JSON.stringify(rows.map(([u, w]) => ({ u, w })))}, ${LV}.syncNeighbours(), true)`);
        await stand(30, -30); await t.frames(240);
        await this.shots(t, "pens");
        // the game's own camera + HUD: her at a neighbour's rail, then petting one of their animals
        const at = async (x, z, tx, tz) => g(`(() => { const sp = ${LV}.L.spot, L = ctx.farm.debug.local, w = L(sp, ${x}, ${z}, {}), q = L(sp, ${tx}, ${tz}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = Math.atan2(q.x - w.x, q.z - w.z); if (F.camYaw != null) F.camYaw = F.lulu.obj.rotation.y; return true; })()`);
        const hud = async (name, wait) => { await g(`(window.__cam = null, document.body.classList.remove("farmshot"), true)`); await t.frames(wait); await t.page.waitForTimeout(300); await t.page.screenshot({ path: path.join(QA, `farm-pens-${name}${UPRIGHT ? "-upright" : ""}.png`) }); };
        await at(44.0, -36.7, 44.3, -40); await hud("rail", 260);
        await at(8.2, -36.7, 8.4, -40); await hud("rail-goat", 260);
        await at(49.6, -36.2, 50, -40); await hud("free", 120);
        await at(44.0, -36.7, 44.3, -40); await t.frames(200);
        await g(`(() => { const V = ${LV}, me = V.L.me, a = V.NB.slots[1].herd.list.slice().sort((p, q) => Math.hypot(p.cur.x - me.x, p.cur.z - me.z) - Math.hypot(q.cur.x - me.x, q.cur.z - me.z))[0]; V.petIt(a); return true; })()`);
        await hud("pet", 26);
        return;
      }
      const WORDS = process.env.FARM_SHOTS === "words";
      if (!WORDS) {
      if (process.env.FARM_SHOTS !== "feed") await this.shots(t, "day");
      // feeding: a handful, in among the sheep
      const mid = await g(`(() => { const l = ${LV}.L.herd.list.filter(a => a.def.yard === "sheep"); const x = l.reduce((n, a) => n + a.cur.x, 0) / l.length, z = l.reduce((n, a) => n + a.cur.z, 0) / l.length; const p = { x: Math.max(-50, Math.min(-20.5, x)), z: Math.max(-20, Math.min(4, z)) }; for (const [ox, oz] of [[-40, -12], [-31, -2], [-44.5, 0], [-26, -15.5], [-34, -20], [-22.7, 4]]) { const d = Math.hypot(p.x - ox, p.z - oz); if (d < 3.2) { p.x = ox + (d > 0.1 ? (p.x - ox) / d : 1) * 3.2; p.z = oz + (d > 0.1 ? (p.z - oz) / d : 0) * 3.2; } } return p; })()`);     // (never staged inside the rock / the spool)
      await stand(mid.x, mid.z); await g(`(${LV}.L.feedT = 60, true)`); await t.frames(260);
      await g(`(() => { const L = ${LV}.L, a = L.herd.list.filter(a => a.def.yard === "sheep").sort((p, q) => Math.hypot(p.cur.x - L.me.x, p.cur.z - L.me.z) - Math.hypot(q.cur.x - L.me.x, q.cur.z - L.me.z))[0]; ${LV}.petIt(a); return true; })()`); await t.frames(24);
      await this.shots(t, "feed", mid);
      if (process.env.FARM_SHOTS === "feed") return;
      await g(`(${LV}.L.feedT = 0, true)`);
      }
      // ── the pictures WITH WORDS: the game's own camera + HUD (what she reads: the ✋, Yankel's menu, his lines) ──
      const hud = async (name, wait = 10) => { await g(`(window.__cam = null, document.body.classList.remove("farmshot"), true)`); await t.frames(wait); await t.page.waitForTimeout(300); await t.page.screenshot({ path: path.join(QA, `farm-words-${name}${UPRIGHT ? "-upright" : ""}.png`) }); };
      const face = (x, z, tx, tz) => g(`(() => { const sp = ${LV}.L.spot, L = ctx.farm.debug.local, w = L(sp, ${x}, ${z}, {}), q = L(sp, ${tx}, ${tz}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = Math.atan2(q.x - w.x, q.z - w.z); if (F.camYaw != null) F.camYaw = F.lulu.obj.rotation.y; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      const near = id => g(`(() => { const a = ${LV}.L.herd.list.find(a => a.def.id === ${JSON.stringify("ID")}); return [a.cur.x, a.cur.z]; })()`.replace("ID", id));
      await setCoins(300); await g(`(${LV}.L.force.day = 40000, ${LV}.L.force.rest = false, true)`);
      // the ✋ on one animal: pet · feed · brush
      const beside = async id => { await g(`(() => { const V = ${LV}, a = V.L.herd.list.find(a => a.def.id === ${JSON.stringify(id)}); a.petT = 6; return true; })()`); await t.frames(10);
        await g(`(() => { const V = ${LV}, a = V.L.herd.list.find(a => a.def.id === ${JSON.stringify(id)}), F = ctx.foot.debug.F, sp = V.L.spot, w0 = ctx.farm.debug.local(sp, a.cur.x + Math.cos(a.cur.h) * 3, a.cur.z - Math.sin(a.cur.h) * 3, {}); F.pos.set(w0.x, 0, w0.z);
          const s = V.shoulder(a, F.pos); F.pos.set(s.x, 0, s.z); F.lulu.obj.position.set(s.x, 0, s.z); F.lulu.obj.rotation.y = Math.atan2(s.px - s.x, s.pz - s.z); if (F.camYaw != null) F.camYaw = F.lulu.obj.rotation.y + 0.9; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`); };
      await beside("feivel"); await hud("pet", 10);
      await g(`(${LV}.L.feedT = 60, true)`); await beside("kneidel"); await hud("feed", 8); await g(`(${LV}.L.feedT = 0, true)`);
      await g(`(${LV}.L.brushT = 60, true)`); await beside("shprintza"); await hud("brush", 8); await g(`(${LV}.L.brushT = 0, true)`);
      // Yankel: what he offers, a chick
      await face(-16, 15.6, -16, 12.3); await t.frames(20);
      await useSpot("YANKEL"); await lines(); await t.frames(10); await hud("yankel-menu", 4);
      await pickOpt(`/A chick for my pen/`); await t.frames(14); await hud("chick", 4);
      await lines(); await pickOpt(`/Just looking/`); await lines(); await t.until(`!__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.farm.debug.live.L.busy`, "the talk ends", 8000);
      // her pen three real days on: her own hens, the eggs in the nest, collecting them
      await g(`(${LV}.buyAnimal("chick"), ${LV}.buyAnimal("chick"), ${LV}.L.force.day = 40003, ${LV}.L.penKey = "", ${LV}.syncPen(), ${LV}.syncEggs(), true)`);
      await face(29.5, -33.5, 32, -37.5); await t.frames(150); await hud("pen", 20);
      await face(36, -38.3, 36, -39.8); await hud("eggs-nest", 8);
      await useSpot("EGGS"); await t.frames(16); await hud("eggs-collect", 2);
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "the eggs are in", 6000);
      // the stand: sold — and the capped day (a full basket carried in: he takes what the day allows, then no more)
      await g(`(${LV}.S.basket = 12, true)`);
      await face(-16, 15.6, -16, 12.3); await t.frames(10);
      await useSpot("YANKEL"); await lines(); await pickOpt(`/Sell my eggs/`); await t.frames(14); await hud("sold", 4);
      await lines(); await pickOpt(`/Sell my eggs/`); await t.frames(14); await hud("cap", 4);
      await lines(); await pickOpt(`/Just looking/`); await lines(); await t.until(`!__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.farm.debug.live.L.busy`, "the talk ends", 8000);
      await stand(1, 6); await t.frames(10);
      await this.shots(t, "pen");
      if (WORDS) return;
      // night: straight to bed (no waiting for the walk), then the rain
      await g(`(ctx.atmos.debug.time("night"), ${LV}.L.herd.list.forEach(a => { a.placed = false; }), true)`); await t.frames(60);
      await stand(-1.3, -9.5); await t.frames(10);
      await this.shots(t, "night");
      await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("rain", 1, true), ${LV}.L.herd.list.forEach(a => { a.placed = false; }), true)`); await t.frames(90);
      await stand(2, 20); await t.frames(10);
      await this.shots(t, "rain");
      return;
    }

    // ── on foot: the petting zoo ──
    await step("zoo", async () => {
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "out on foot", 10000);
      // beside the donkey
      const at = await g(`(() => { const a = ${LV}.L.herd.list[1]; return { x: a.cur.x, z: a.cur.z }; })()`);
      await stand(at.x - 1.6, at.z); await t.frames(4);
      const lab = await useSpot("PET");
      t.check("✋ beside the donkey reads PET FEIVEL", /PET FEIVEL/.test(lab || ""), String(lab));
      t.check("…a pat: his own reaction, hearts over him", await t.until(`window.__ev.some(e => /farm:pet.*feivel/.test(e)) && __lulu3d.ctx.farm.debug.live.L.fx.count > 0 && __lulu3d.ctx.farm.debug.live.L.herd.list[1].petT > 0`, "the pat lands", 5000));
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "the pat ends", 6000);
      // the feed dispenser: one coin, a handful, they come to her
      await setCoins(50);
      await stand(-6.6, 9.2); await t.frames(4);
      const fl = await useSpot("FEED");
      t.check("the dispenser: FEED · 1 coin, taken", /FEED · 1/.test(fl || "") && await coins() === 49 && await g(`${LV}.L.feedT > 10`), `${fl} · ${await coins()}`);
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "the handful's hers", 4000);
      // (into the sheep yard, among them — wherever the clock has them right now)
      const mid = await g(`(() => { const l = ${LV}.L.herd.list.filter(a => a.def.yard === "sheep"); const x = l.reduce((n, a) => n + a.cur.x, 0) / l.length, z = l.reduce((n, a) => n + a.cur.z, 0) / l.length; const p = { x: Math.max(-50, Math.min(-20.5, x)), z: Math.max(-20, Math.min(4, z)) }; for (const [ox, oz] of [[-40, -12], [-31, -2], [-44.5, 0], [-26, -15.5], [-34, -20], [-22.7, 4]]) { const d = Math.hypot(p.x - ox, p.z - oz); if (d < 3.2) { p.x = ox + (d > 0.1 ? (p.x - ox) / d : 1) * 3.2; p.z = oz + (d > 0.1 ? (p.z - oz) / d : 0) * 3.2; } } return p; })()`);     // (never staged inside the rock / the spool)
      await stand(mid.x, mid.z); await t.frames(2);
      const dist = () => g(`(() => { const L = ${LV}.L; const d = L.herd.list.filter(a => a.def.yard === "sheep").map(a => Math.hypot(a.cur.x - L.me.x, a.cur.z - L.me.z)); return { mean: d.reduce((n, v) => n + v, 0) / d.length, near: d.filter(v => v < 3.2).length, eat: L.herd.list.some(a => a.pose === "eat" || a.eatT > 0) }; })()`);
      const d0 = await dist();
      await t.frames(150); await g(`(${LV}.L.feedT = 12, true)`); await t.frames(140);
      const d1 = await dist();
      t.check("they come to her for it: more of them round her, the whole yard closer, somebody eating", d1.near >= Math.max(2, d0.near) && d1.mean < d0.mean - 0.8 && d1.eat, `${JSON.stringify(d0)} → ${JSON.stringify(d1)}`);
      t.check("…in their yard still", await g(`${LV}.L.herd.list.filter(a => a.def.yard === "sheep").every(a => a.cur.x <= -18.5 && a.cur.x >= -52)`));
      await g(`(${LV}.L.feedT = 0, true)`);
      // no coin: nothing is taken
      await setCoins(0);
      await stand(-6.6, 9.2); await t.frames(4);
      await useSpot("FEED");
      t.check("no coin: no handful, the wallet stays at 0 (never below)", await coins() === 0 && await g(`${LV}.L.feedT <= 0`));
      await setCoins(300);
      // the brush
      await stand(29.2, -9.4); await t.frames(4);
      const bl = await useSpot("BRUSH");
      const cow = await g(`(() => { const a = ${LV}.L.herd.list[0]; return { x: a.cur.x, z: a.cur.z }; })()`);
      await stand(cow.x - 2.1, cow.z); await t.frames(4);
      const cl = await useSpot("PET");
      t.check("the brush off its hook → ✋ at the cow reads BRUSH BIG SHPRINTZA", /TAKE THE BRUSH/.test(bl || "") && /BRUSH BIG SHPRINTZA/.test(cl || ""), `${bl} · ${cl}`);
      t.check("…brushed", await t.until(`window.__ev.some(e => /farm:pet.*shprintza.*"brush":true/.test(e))`, "the brushing", 6000));
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "the brushing ends", 8000);
      // she runs through the hens: they scatter
      const hen = await g(`(() => { const a = ${LV}.L.herd.list.find(a => a.def.id === "lokshen"); return { x: a.cur.x, z: a.cur.z }; })()`);
      for (let i = 0; i < 6; i++) { await stand(hen.x - 3 + i * 1.0, hen.z + 0.4); await t.frames(1); }
      t.check("running through the hens: they scatter", await g(`${LV}.L.herd.list.some(a => a.B.scatter && a.fright > 0)`));
      // standing still by a goat: it starts on her sleeve
      await g(`(${LV}.L.last = null, true)`);
      const goat = await g(`(() => { const a = ${LV}.L.herd.list.find(a => a.def.id === "latke"); return { x: a.cur.x, z: a.cur.z, y: a.cur.y }; })()`);
      let nib = false;
      for (let i = 0; i < 40 && !nib; i++) { const p = await g(`(() => { const a = ${LV}.L.herd.list.find(a => a.def.id === "latke"); return { x: a.cur.x, z: a.cur.z }; })()`); await stand(p.x - 1.2, p.z); await g(`(${LV}.L.last = { x: ${LV}.L.me.x, z: ${LV}.L.me.z }, true)`); await t.frames(6); nib = (await evs(`/farm:nibble/`)) > 0; }
      t.check("standing by a goat: it starts on her sleeve", nib, JSON.stringify(goat));
    });

    // ── night + rain ──
    await step("night", async () => {
      await g(`(ctx.atmos.debug.time("night"), true)`);
      t.check("night: they walk to the barn (a few at a time)", await t.until(`__lulu3d.ctx.farm.debug.live.L.herd.list.filter(a => a.way).length >= 3`, "the walk in starts", 30000));
      t.check("…and sleep in their stalls (the ducks on the bank)", await t.until(`__lulu3d.ctx.farm.debug.live.L.herd.list.every(a => a.inside && !a.way)`, "everybody's in", 240000));
      await t.until(`__lulu3d.ctx.farm.debug.live.L.herd.list[0].pose === "sleep"`, "the cow lies down", 20000);
      const N = await g(`(() => { const L = ${LV}.L, cow = L.herd.list[0], hen = L.herd.list.find(a => a.def.id === "lokshen"); return { cow: [cow.cur.x, cow.cur.z], hen: [hen.cur.x, hen.cur.z], pose: cow.pose, glow: L.spot.glow.material.emissiveIntensity, yz: ${LV}.L.yAt && ${LV}.L.yAt.night }; })()`);
      t.check("the cow is in her stall, the hens in theirs, the lanterns are lit, Yankel's on his chair by the doors", N.cow[0] < -3 && N.cow[0] > -9 && N.cow[1] < -4 && N.hen[0] > 3 && N.hen[1] < -4 && N.pose === "sleep" && N.glow > 1 && N.yz === true, JSON.stringify(N));
      await g(`(ctx.atmos.debug.time("morning"), true)`);
      t.check("morning: out they come, back to their yards", await t.until(`__lulu3d.ctx.farm.debug.live.L.herd.list.every(a => !a.inside && !a.way)`, "everybody's out", 240000));
      await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("rain", 1, true), true)`);
      t.check("rain: the hens + the cat go in; the cow doesn't mind", await t.until(`(() => { const l = __lulu3d.ctx.farm.debug.live.L.herd.list; return l.filter(a => a.B.shelter).every(a => a.inside) && !l[0].inside; })()`, "the hens go in", 60000));
      await g(`(ctx.atmos.debug.weather("clear", 0, true), true)`);
      await t.until(`__lulu3d.ctx.farm.debug.live.L.herd.list.every(a => !a.inside)`, "the rain's over", 30000);
    });

    // ── the neighbours' pens: other players' pens from the relay, there when their owners aren't ──
    await step("neighbours", async () => {
      await g(`(${LV}.L.force.day = 40000, true)`);
      const NBQ = `(() => { const N = ${LV}.NB; return { n: N.slots.length, us: N.slots.map(s => s.u).join(), an: N.slots.map(s => s.herd.list.map(a => a.def.species + ":" + a.def.name).join("+")).join("|"), boards: N.slots.filter(s => s.board && s.board.parent).length, log: ${LV}.PENS.log.slice(-2).map(l => l.st).join() }; })()`;
      const net = body => g(`(() => { const P = ${LV}.PENS; P.at = -1e12; P.net = { call: async (path, b) => { (window.__farmAsked = window.__farmAsked || []).push(path); return ${body}; }, req: async () => ({ st: 0, j: null }) }; return true; })()`);
      // NO ANSWER: an older relay (404), a 5xx, offline — nothing shows that wasn't there, nothing throws
      for (const [why, body] of [["a 404", `{ st: 404, j: null }`], ["a 500", `{ st: 500, j: { error: "x" } }`], ["offline", `(() => { throw new Error("offline"); })()`], ["junk", `{ st: 200, j: { pens: "no" } }`]]) {
        await net(body); await g(`${LV}.askRelay().then(() => true)`);
        const q = await g(NBQ);
        t.check(`no answer (${why}): no neighbours' pens, the farm as it was`, q.n === 0 && q.boards === 0, JSON.stringify(q));
      }
      // an answer: eight rows (two of them junk, one her own name) → at most six pens, each with its owner's board
      const rows = [["Miri_K", "c0.39990,c2.39999,k1.39980"], ["dovid22", "c1.40000"], ["BAD ROW", "c0.39990;DROP"], ["Shani", "k0.39999,k1.39999"], ["x", "c0.39990"], ["Tzvi", "c3.39000,c4.39000,c5.39000,c6.39000"], ["Rivky", "c0.39998"], ["Yossi", "c1.39990,k0.39990"], ["Leah", "c2.39990"], ["Extra", "c2.39990"]];
      await net(`{ st: 200, j: { pens: ${JSON.stringify(rows.map(([u, w]) => ({ u, w, at: 1 })))} } }`);
      await g(`${LV}.askRelay().then(() => true)`); await t.frames(20);
      const q = await g(NBQ);
      t.check("the relay answers: six pens at most (the cap), junk rows and a bad name dropped, a board per pen", q.n === 6 && q.boards === 6 && q.us === "Miri_K,dovid22,Shani,Tzvi,Rivky,Yossi", JSON.stringify(q));
      t.check("…their animals by their picked names, grown to their real age (a 10-day chick is a hen, today's is a chick; two kids → one: the cap)", /^chicken:\w+\+chick:\w+\+goat:\w+\|chick:\w+\|goat:\w+\|chicken/.test(q.an) && q.an.split("|")[2].split("+").length === 1, q.an);
      await t.frames(60);
      const mv = await g(`(() => { const N = ${LV}.NB, Y = ctx.farm.debug.YARDS; return N.slots.every((s, i) => s.herd.list.every(a => { const y = Y["nb" + i]; return a.view ? (a.cur.x > y.x0 - 0.3 && a.cur.x < y.x1 + 0.3 && a.cur.z > y.z0 - 0.3 && a.cur.z < y.z1 + 0.3) : true; })); })()`);
      t.check("…each inside its own little pen", mv === true);
      await stand(44.0, -36.7); await t.frames(160);
      const rail = await g(`(() => { const V = ${LV}, me = V.L.me, l = V.NB.slots[1].herd.list; return l.filter(a => Math.hypot(a.cur.x - me.x, a.cur.z - me.z) < 3.2).length + "/" + l.length; })()`);
      t.check("she walks up to a neighbour's rail: its animals come over to look", +rail.split("/")[0] >= 1, rail);
      // looking only: she can pet one; nothing of hers changes, no coins, no eggs
      const c0 = await coins(), e0 = await g(`JSON.stringify(ctx.farm.pen())`);
      const pet = await g(`(() => { const a = ${LV}.NB.slots[0].herd.list[0]; ${LV}.petIt(a); return a.petT > 0; })()`); await t.frames(40);
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "she walked over (from across the farm) and patted it", 8000);
      t.check("looking only: she can pet a neighbour's hen — no coins, no eggs, her own pen untouched", pet && await coins() === c0 && (await g(`JSON.stringify(ctx.farm.pen())`)) === e0);
      // a live player with the same name is never drawn twice; the relay going quiet keeps what she has
      await net(`{ st: 503, j: null }`); await g(`${LV}.askRelay().then(() => true)`);
      t.check("the relay goes quiet afterwards: the pens she already sees stay", (await g(NBQ)).n === 6);
      await g(`(${LV}.L.force.pens = [], ${LV}.syncNeighbours(), true)`);
      t.check("no pens any more → the boards and the animals are taken down", (await g(NBQ)).n === 0 && (await g(`${LV}.L.spot.obj.children.filter(c => /FarmNeighbour\\d/.test(c.name)).length`)) === 0);
      const free = await g(`(() => { const N = ${LV}.NB; return [N.dress.length, N.dress.filter(G => G.children.some(c => c.name === "FarmNeighbourBoard")).length]; })()`);
      t.check("an empty pen is FREE on purpose: all six dressed, each with its \"Free pen\" board and its hutch shut", free[0] === 6 && free[1] === 6, free.join());
      await g(`(${LV}.L.force.pens = null, ${LV}.PENS.pens = [], ${LV}.syncNeighbours(), true)`);
    });

    // ── her pen, the eggs, the stand ──
    await step("pen", async () => {
      await setCoins(300);
      await g(`(${LV}.L.force.day = 40000, ${LV}.L.force.rest = false, true)`);
      const hook = await g(`ctx.farm.canAddChick()`);
      const r = await g(`${LV}.buyAnimal("chick")`);
      t.check("a chick from Yankel: 40 coins, a picked name, in her pen", r.ok && r.price === 40 && await coins() === 260 && !!r.name && hook.ok, JSON.stringify(r));
      const P1 = await g(`(() => { const p = ctx.farm.pen(), L = ${LV}.L; return { n: p.animals.length, kind: p.animals[0].kind, left: p.animals[0].daysLeft, pen: L.pen && L.pen.list.length, sp: L.pen && L.pen.list[0].def.species, plate: !!(L.plate && L.plate.visible), eggs: p.eggs }; })()`);
      t.check("…a chick today (no eggs), drawn in the pen, the board on the gate reads her name", P1.n === 1 && P1.kind === "chick" && P1.left === 3 && P1.pen === 1 && P1.sp === "chick" && P1.plate && P1.eggs === 0, JSON.stringify(P1));
      const st = await g(`ctx.farm.addChick({ from: "store" })`);
      t.check("the pet store's hook: a chick it sold goes to her pen, the farm takes nothing", st.ok && await coins() === 260 && (await g(`ctx.farm.pen().animals[1].from`)) === "store", JSON.stringify(st));
      await g(`(${LV}.buyAnimal("chick"), ${LV}.buyAnimal("kid"), true)`);
      const full = await g(`[${LV}.buyAnimal("chick").why, ctx.farm.canAddChick().why, ctx.farm.pen().left]`);
      t.check("the pen holds 4: the next is refused, nothing taken", full[0] === "full" && full[1] === "full" && full[2] === 0 && await coins() === 260 - 40 - 150, JSON.stringify(full));
      // three real days on
      await g(`(${LV}.L.force.day = 40003, ${LV}.L.penKey = "", ${LV}.syncPen(), ${LV}.syncEggs(), true)`);
      const P2 = await g(`(() => { const p = ctx.farm.pen(), L = ${LV}.L; return { kinds: p.animals.map(a => a.kind).join(), eggs: p.eggs, shown: L.eggs.children.filter(m => m.visible).length, sp: L.pen.list.map(a => a.def.species).join() }; })()`);
      t.check("three real days on: three hens (the kid still a kid), three eggs lying in the nest", P2.kinds === "hen,hen,hen,kid" && P2.eggs === 3 && P2.shown === 3 && /chicken,chicken,chicken,goat/.test(P2.sp), JSON.stringify(P2));
      await stand(36, -38.4); await t.frames(4);
      const el = await useSpot("EGGS");
      t.check("✋ at the nests: COLLECT 3 EGGS → her basket", /COLLECT 3 EGGS/.test(el || "") && await t.until(`__lulu3d.ctx.farm.pen().basket === 3 && __lulu3d.ctx.farm.pen().eggs === 0`, "collected", 5000), String(el));
      await t.until(`!__lulu3d.ctx.farm.debug.live.L.busy`, "the eggs are in", 6000);
      const c0 = await coins(), s = await g(`ctx.farm.sell()`);
      t.check("the stand buys them: 3 eggs, 42 coins; sold() says so", s.eggs === 3 && s.coins === 42 && await coins() === c0 + 42 && (await g(`ctx.farm.sold()`)) === 42, JSON.stringify(s));
      // the cap: a full basket carried in, the same day
      await g(`(${LV}.S.basket = 12, true)`);
      const s2 = await g(`ctx.farm.sell()`), s3 = await g(`ctx.farm.sell()`), ten = await g(`import("./js/features/farm/rules.js").then(R => R.overCoins(0, 10))`);
      t.check(`NO WALL (ci/limits): the same day, a full basket → 2 more at full price, the other 10 a little cheaper each (Feivel: ${ten}, never under 7 an egg), the basket empty`, s2.eggs === 12 && s2.coins === 28 + ten && ten >= 20 && s2.half === 10 && s3.coins === 0 && (await g(`ctx.farm.sold()`)) === 42 + 28 + ten && await coins() === c0 + 42 + 28 + ten, `${JSON.stringify(s2)} ${JSON.stringify(s3)}`);
      // Shabbos / Yom Tov
      await g(`(${LV}.L.force.day = 40004, ${LV}.L.force.rest = true, true)`);
      await t.frames(6);
      await stand(36, -38.4); await t.frames(3);
      const R = await g(`(() => { const L = ${LV}.L; const feed = ${spot("FEED")}.pos(); ${LV}.collectEggs(); return { yankel: !!L.yankel, feed: !!feed, eggs: ctx.farm.pen().eggs, basket: ctx.farm.pen().basket, sell: ctx.farm.sell(), buy: ${LV}.buyAnimal("chick").why }; })()`);
      t.check("Shabbos / Yom Tov: Yankel's home, no feed, nothing to collect, the stand is shut", !R.yankel && !R.feed && R.eggs === 0 && R.sell.coins === 0 && R.sell.why === "rest", JSON.stringify(R));
      await g(`(${LV}.L.force.day = 40005, ${LV}.L.force.rest = false, true)`);
      t.check("…and the day after the eggs are there (nothing lost)", (await g(`ctx.farm.pen().eggs`)) === 3);
      await t.until(`!!__lulu3d.ctx.farm.debug.live.L.yankel`, "Yankel's back", 10000);
    });

    // ── Yankel ──
    await step("yankel", async () => {
      await g(`(ctx.atmos.debug.time("noon"), true)`); await t.frames(20);
      await stand(-16, 15.6); await t.frames(4);
      await g(`(${LV}.S.basket = Math.max(${LV}.S.basket, 3), true)`);
      const lab = await useSpot("YANKEL");
      t.check("✋ at the stand: FARMER YANKEL — TALK", /FARMER YANKEL/.test(lab || ""), String(lab));
      const o = await opts();
      t.check("he ASKS what she needs: her eggs (the basket has some), a chick? (the pen's full: not offered), his opinion, just looking", o.some(x => /Sell my eggs/.test(x)) && !o.some(x => /chick/i.test(x)) && o.some(x => /What do you think/.test(x)) && o.some(x => /Just looking/.test(x)), o.join(" | "));
      await pickOpt(`/What do you think/`);
      await lines();
      const o2 = await opts();
      t.check("an opinion, then the menu again (not now ≠ goodbye)", o2.some(x => /Just looking/.test(x)), o2.join(" | "));
      await pickOpt(`/Just looking/`); await lines(); await t.frames(6);
      t.check("…and she's free again", await t.until(`!__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.farm.debug.live.L.busy`, "the talk ends", 8000));
      const O = await g(`(() => { const V = ${LV}; const rain = V.opinion({ hour: 13, rain: true }, true), night = V.opinion({ hour: 23, night: true }, true), dog = V.opinion({ hour: 13, pet: "dog" }, true), plain = V.opinion({ hour: 10 }, true), early = V.opinion({ hour: 7 }, true);
        return { rain: rain.some(l => /Rain|knee|hens are inside/.test(l)), night: night.some(l => /barn|Stars|breathing/.test(l)), dog: dog.some(l => /dog/i.test(l)), plain: plain.length >= 5, early: early.some(l => /Kukuriku|early/.test(l)), one: typeof V.opinion() === "string" }; })()`);
      t.check("his opinions follow the hour, the weather and her pet", O.rain && O.night && O.dog && O.plain && O.early && O.one, JSON.stringify(O));
    });

    // ── her dog + the goose ──
    await step("dog", async () => {
      await g(`(${LV}.L.force.dog = { species: "dog", name: "Kugel" }, ${LV}.L.dogAt = -99, true)`);
      await stand(-17.4, -6); await t.frames(8);
      t.check("her dog at the sheep yard: the sheep bunch away (nobody's hurt)", (await evs(`/farm:herded/`)) > 0 && await g(`${LV}.L.herd.list.some(a => a.B.flock && a.fright > 0)`));
      await g(`(${LV}.L.dogAt = -99, true)`);
      await stand(31, 18); await t.frames(8);
      t.check("…and at the pond Mrs. Ganz tells it off", (await evs(`/farm:goose/`)) > 0);
      await g(`(${LV}.L.force.dog = null, true)`);
    });

    // ── THE iPHONE-APP BRAKE: inside the app the farm does not exist ──
    await step("app", async () => {
      t.check("the app brake is ON in the source (SWITCH.app === true: the owner, 2026-12-13 — the farm is in the iPhone app)", await t.L(`import("./js/features/farm/data.js").then(m => m.SWITCH.app === true)`));
      await t.L(`(window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }, true)`); await t.frames(8);
      t.check("inside the iPhone app the farm is there", await t.until(`__lulu3d.ctx.farm.on && !!__lulu3d.ctx.farm.debug.live.L.herd`, "the farm in the app", 20000));
      await t.L(`import("./js/features/farm/data.js").then(m => (m.SWITCH.app = false, true))`); await t.L(`import("./js/features/pets/data.js").then(m => (m.SWITCH.app = false, true))`); await t.frames(8);      // (pull both brakes: they still have to work)
      const N = await t.L(`import("./js/world.js").then(m => { const ctx = __lulu3d.ctx, L = ctx.farm.debug.live.L; return { on: ctx.farm.on, live: !!L.spot, lot: m.pavedAt(${S0}, 20), chick: ctx.farm.canAddChick().why, buy: ctx.farm.addChick().why, spots: ctx.farm.debug.live.SPOTS.filter(s => s.pos()).length }; })`);
      t.check("inside the iPhone app with the brake pulled: no farm (not on, nothing alive, no gravel, no ✋, the pet store's hook says off)", N.on === false && !N.live && N.lot === 0 && N.chick === "off" && N.buy === "off" && N.spots === 0, JSON.stringify(N));
      await t.L(`import("./js/features/farm/data.js").then(m => (m.SWITCH.app = true, true))`); await t.L(`import("./js/features/pets/data.js").then(m => (m.SWITCH.app = true, true))`);
      await t.L(`(delete window.Capacitor, true)`); await t.frames(8);
      t.check("…and on the web it is back", await t.until(`__lulu3d.ctx.farm.on && !!__lulu3d.ctx.farm.debug.live.L.herd`, "the farm is back", 20000));
    });

    // ── leaving: nothing of it lives on the open road ──
    await step("leave", async () => {
      await g(`(ctx.foot.end && ctx.foot.end("test"), true)`); await t.frames(4);
      if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(() => { const s = ${S0} + 900, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.world.prebuild && ctx.world.prebuild(s); return true; })()`);
      t.check("900 m on: the herd, Yankel and the effects are gone", await t.until(`(() => { const L = __lulu3d.ctx.farm.debug.live.L; return !L.spot && !L.herd && !L.yankel; })()`, "the live farm is dropped", 20000));
    });
  },

  /** Pictures for 3d/docs/qa (a free camera in the farm's own metres). */
  async shots(t, tag, at = null) {
    const g = t.game;
    fs.mkdirSync(QA, { recursive: true });
    const sfx = (UPRIGHT ? "-upright" : "") + (TIER === "low" ? "-low" : "");
    if (!this._cam) { this._cam = true; await t.L(`import("./js/core/ctx.js").then(m => { m.hook("prerender", (dt, cam) => { const c = window.__cam; if (!c) return; cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.updateMatrixWorld(true); }, -1000); })`); await t.page.addStyleTag({ content: "body.farmshot > *:not(canvas) { visibility: hidden !important; }" }); }
    const A = id => g(`(() => { const a = ctx.farm.debug.live.L.herd.list.find(a => a.def.id === ${JSON.stringify(id)}); return [a.cur.x, a.cur.z, a.cur.h, a.cur.y]; })()`);
    const LIST = tag === "animals" ? [] : tag === "night" ? [["barn-night", [0.6, 3.1, -4.6, -2.2, 0.6, -13]], ["yard-night", [10, 3, 22, -2, 3, -8]], ["road-night", [-72, 3.2, 41, 0, 3, 0]]]
      : tag === "rain" ? [["yard-rain", [8, 2.6, 30, -4, 3, -6]]]
      : tag === "pens" ? (UPRIGHT ? [["pens-row", [45.6, 1.7, -32.4, 45.0, 0.9, -40]], ["pens-close", [8.6, 1.5, -36.0, 8.2, 0.5, -40.5]], ["pens-free", [50.4, 1.7, -32.6, 50.2, 0.9, -40]]]
        : [["pens-row", [36, 2.3, -30.5, 47, 0.7, -42]], ["pens-board", [45.6, 1.5, -34.6, 45.1, 1.2, -38.5]], ["pens-close", [45.0, 1.35, -36.6, 44.6, 0.35, -40.8]], ["pens-west", [9, 2.2, -31.5, 2, 0.7, -42]], ["pens-free", [47.5, 1.9, -32.2, 51.5, 0.8, -41]], ["pens-wide", [26, 7, -18, 26, 0.5, -42]]])
      : tag === "pen" ? [["pen-hers", [29, 1.5, -31, 25.5, 0.4, -35.5]]]
      : tag === "feed" ? [["feeding", [at.x + 4.6, 1.7, at.z + 3.2, at.x - 0.6, 0.8, at.z - 0.4]], ["feeding-wide", [at.x + 9, 3.2, at.z + 8, at.x, 0.6, at.z]]]
      : [["road", [-78, 2.6, 43.5, 0, 4, 0]], ["road-down", [86, 2.6, 43.5, 0, 4, -5]], ["lot", [8, 2.6, 33, -4, 3, -6]], ["over", [0, 55, 66, 0, 0, -8]], ["barn", [1.2, 2.6, -4.6, -2.4, 0.8, -13]], ["stand", [-10.5, 1.9, 19.5, -16.5, 1.4, 12]],
        ["pond", [29, 2.2, 13, 43, 0.4, 23]], ["plots", [-4, 3.5, -25, -30, 0.5, -38]], ["pen", [26, 2.4, -25.5, 30, 0.6, -38]], ["sheep", [-15.5, 2.0, -3, -32, 0.6, -9]], ["hens", [15.2, 0.9, 2.6, 19.5, 0.35, -4.5]]];
    const snap = async (name, c, wait = 8) => {
      await g(`(() => { const sp = ctx.farm.debug.live.L.spot, L = ctx.farm.debug.local, a = L(sp, ${c[0]}, ${c[2]}, {}), b = L(sp, ${c[3]}, ${c[5]}, {}); window.__cam = [a.x, ${c[1]}, a.z, b.x, ${c[4]}, b.z]; document.body.classList.add("farmshot"); return true; })()`);
      await t.frames(wait); await t.page.waitForTimeout(wait > 2 ? 350 : 120);
      await t.page.screenshot({ path: path.join(QA, `farm-${name}${sfx}.png`) });
    };
    for (const [name, c] of LIST) await snap(name, c);
    if (tag === "day" || tag === "animals") {
      for (const [id, d, h] of [["shprintza", 4.4, 1.5], ["feivel", 3.4, 1.3], ["kneidel", 2.3, 0.9], ["shayna", 2.3, 0.9], ["kukuriku", 0.9, 0.42], ["kleineh", 2.2, 0.9], ["lokshen", 1.5, 0.5], ["ganz", 2.0, 0.7], ["motke", 2.4, 0.7], ["ketzele", 1.5, 0.9]]) {
        // (it holds still for the picture — a pat's worth — and is taken from its front, close)
        await g(`(ctx.farm.debug.live.L.herd.list.find(a => a.def.id === ${JSON.stringify(id)}).petT = 4, true)`); await t.frames(14);
        const [x, z, hd, y] = await A(id), small = d < 1.6, ang = hd + 0.5;      // (a hen: from inside her yard, never through the fence)
        await snap("animal-" + id, [x + Math.sin(ang) * d, y + h, z + Math.cos(ang) * d, x, y + h * 0.5, z], 1);
      }
    }
    await g(`(window.__cam = null, document.body.classList.remove("farmshot"), true)`);
  },
};
