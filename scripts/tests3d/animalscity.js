// 🌱 THE CITY NEEDS THE FARM (roadmap 89 ④, features/animals/city.js), played: a goat does a lawn (paid from homes' favours ledger; the roses pay
//   less; full after two; the same lawn has to grow back) · the counter says there are no eggs while the hens are out, thanks her once when
//   they're home, and names a hen the other days · a long day of lawns stays on the ledger's slope.   ACITY=<names> runs only those.
const PART = (process.env.ACITY || "").split(",").filter(Boolean);
module.exports = {
  name: "animalscity", viewport: process.env.ACITY_WIDE ? { width: 844, height: 390 } : { width: 390, height: 844 },
  query: "&enable=world,town,life,atmos,storefronts,foot,homes,interiors,places,shops,perks,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`, U = (c, l, ms = 12000) => t.until(c.replace(/\bctx\./g, "__lulu3d.ctx."), l, ms), coins = () => g(`ctx.pets.debug.coins()`);
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); await U(`ctx.town.loaded("midwood")`, "Midwood's models", 60000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await U(`ctx.town.active`, "Midwood", 20000); }
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon")), ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`);
    if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await U(`ctx.foot.phase === "walk"`, "on foot");
    const at = i => g(`(() => { const h = ctx.homes.doors()[${i}], F = ctx.foot.debug.F; F.pos.set(h.ap.x, 0, h.ap.z); F.vel.set(0, 0, 0); { const H = ctx.homes.debug.byId(h.id), a = Math.atan2(-H.nx, -H.nz); F.pos.x += H.nx * 3.5; F.pos.z += H.nz * 3.5; F.lulu.obj.rotation.y = a; F.h = a; if (ctx.cam && ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(a); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); } if (${X}.W.comp) ${X}.W.comp.placed = false; return h.id; })()`);
    // (her door menu: take the goat's row)
    const lawn = async i => { const id = await at(i); await t.frames(12); await g(`(ctx.homes.debug.door(${JSON.stringify(id)}), true)`); await U(`ctx.dialogOpen`, "the door's menu", 9000);
      
      for (let i = 0; i < 12; i++) { if (await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /do your lawn/.test(b.textContent) && b.style.visibility !== "hidden"); if (b) b.click(); return !!b; })()`)) { await t.frames(4); return true; } await t.frames(8); } return false; };
    await step("lawn", async () => {
      await g(`(ctx.animals.take("Latke", "yankel"), ${X}.M.hungry = 999, ${X}.M.climbCd = 999, ${X}.CT.force.roses = false, true)`); await t.frames(20); const c0 = await coins();
      if (!t.check("a goat at her side: one more row at the door", await lawn(3))) return;
      await U(`ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind === "graze"`, "it's on the lawn", 9000); if (process.argv.includes("--shots")) for (let i = 0; i < 10; i++) { await t.shot(`lawn-${String(i).padStart(2, "0")}`); await t.frames(34); }
      await U(`ctx.animals.debug.CT.log.some(l => l.ev === "paid")`, "somebody comes out and pays", 40000); const c1 = await coins(); t.check("a favour's worth of coins, from homes' own ledger", c1 - c0 === 12 && await g(`ctx.homes.paid("lawn")`) === 1, `${c1 - c0}`);
      await U(`!ctx.dialogOpen && ctx.foot.phase === "walk"`, "on she goes", 15000); await lawn(3); await t.frames(20); t.check("the same lawn: it's a carpet", await coins() === c1);
      await U(`ctx.foot.phase === "walk" && !ctx.dialogOpen`, "next", 15000); await g(`(${X}.CT.force.roses = true, true)`); await lawn(6); await U(`ctx.animals.debug.CT.log.filter(l => l.ev === "paid").length > 1`, "the next house", 40000); const c2 = await coins(); t.check("he ate the roses: they pay less", c2 - c1 > 0 && c2 - c1 < 8, `${c2 - c1}`);
      await U(`ctx.foot.phase === "walk" && !ctx.dialogOpen`, "next", 15000); await lawn(9); await t.frames(60); t.check("after two he's full", await g(`${X}.CT.fullT > 0 && ${X}.CT.log.filter(l => l.ev === "lawn").length === 2`) && await coins() === c2);
    });
    const room = async fn => { await g(`(ctx.interiors.shopsPizza.enter({ from: "foot", exit: () => __lulu3d.setState("footRun", { resume: true }) }), true)`); if (!await U(`ctx.animals.debug.room() && ctx.animals.debug.room().ready`, "the pizza shop", 20000)) return; await fn(); await g(`(${X}.room() && ${X}.room().leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 12000); };
    const counter = n => U(`ctx.animals.debug.CT.log.filter(l => l.ev === "counter").length >= ${n}`, "the counter has something to say", 30000), last = () => g(`(${X}.CT.log.filter(l => l.ev === "counter").pop() || {}).what`);
    await step("eggs", async () => {
      await g(`(ctx.animals.home(false), true)`); const c0 = await coins();
      const p = await g(`(() => { const F = ${X}.CT.force, o = []; F.out = null; for (let T = 0; T < 1080 * 4; T += 60) o.push(ctx.animals.debug.hensOut("midwood", 1080 * 1000 + T) ? 1 : 0); return o; })()`); t.check("the hens are out some of the time, by the shared clock", p.includes(1) && p.includes(0), p.join(""));
      await g(`(${X}.CT.force.out = "x", true)`); await room(async () => { await counter(1); t.check("no eggs: they're on the avenue", await last() === "short"); });
      await g(`(${X}.CT.force.out = "", ${X}.CT.owed = "midwood", true)`); await room(async () => { await counter(2); t.check("she brought them home: this one's on them", await last() === "thanks" && await g(`${X}.CT.owed`) === ""); });
      await g(`(${X}.CT.force.name = true, true)`); await room(async () => { await counter(3); t.check("any other day the cake has a hen's name on it", await last() === "name" && await g(`!!${X}.eggsBy(0.5).name`)); });
      t.check("no coins in it", await coins() === c0);
    });
    await step("ledger", async () => {
      const r = await g(`(() => { const o = []; for (let i = 0; i < 40; i++) o.push(ctx.homes.pay("lawn")); return o; })()`); const sum = r.reduce((a, b) => a + b, 0);
      t.check("forty lawns in a day: each a little less, never nothing, no faucet", r.every((v, i) => v > 0 && (i < 1 || v <= r[i - 1] + 1)) && r[39] < r[0] && sum < 250, `${sum}: ${r.join(" ")}`);
    });
  },
};
