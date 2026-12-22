// 🐐 THE ANIMALS GET OUT (roadmap 89, features/animals) — played on the street and in rooms:
//   the loose goat on the avenue → ✋ the rope → at her side · it eats its poster (and it's back up later) · up on her car and down again ·
//   rides in the car · a new day = back at the farm · Malka's ticket · City Hall's file · the shul's held rope · her dog is answered too ·
//   nothing here pays a coin.   ANIMALS_PART=<names> runs only those (each stands alone).
const PART = (process.env.ANIMALS_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "animals", viewport: { width: 390, height: 844 },
  query: "&enable=world,town,life,storefronts,foot,pins,homes,interiors,places,cityhall,cameras,crime,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`;
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const U = (c, l, ms = 12000) => t.until(c.replace(/\bctx\./g, "__lulu3d.ctx."), l, ms);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); await U(`ctx.town.loaded("midwood")`, "Midwood's models", 60000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await U(`ctx.town.active`, "into Midwood"); }
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`);
    const walk = async () => { if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await U(`ctx.foot.phase === "walk"`, "on foot"); await U(`${X}.PAPER.posters().length > 4`, "the posters are up"); };
    const stand = (x, z, h = 0) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; const c = ${X}.W.comp; if (c) c.placed = false; return true; })()`);
    const by = async (i, d = 3) => { const p = await g(`${X}.PAPER.posters()[${i}]`); await stand(p.x + p.nx * d, p.z + p.nz * d, Math.atan2(-p.nx, -p.nz)); return p; };
    const room = async (id, fn) => { await g(`(${X}.D.answers = 0, ${X}.D.log.length = 0, ctx.foot.handoff(${JSON.stringify(id)}, (() => { const d = ctx.town.spot({ cityhall: "cityhall", shul: "shul", shopsPizza: "pizza" }[${JSON.stringify(id)}]); const n = ctx.world.road.nearest(d.x, d.z, ctx.car.s, {}); return { id: "door", x: d.x, z: d.z, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; })()), true)`); await t.until(`__lulu3d.state === "interior" && !!__lulu3d.ctx.animals.debug.room()`, "in " + id, 9000); await fn(); };

    await step("stray", async () => {
      await walk(); await by(5, 4); const c0 = await g(`ctx.pets.debug.coins()`);
      const s = await g(`(() => { const ST = ${X}.ST, f = ST.force; ST.force = null; const T = 480 * 1000 + 30, a = JSON.stringify([0, 1, 2, 3].map(k => ctx.animals.slot(T + 480 * k, "midwood", 14))), b = JSON.stringify([0, 1, 2, 3].map(k => ctx.animals.slot(T + 480 * k + 200, "midwood", 14))), late = ctx.animals.slot(T + 430, "midwood", 14); ST.force = f; return { a, same: a === b, late }; })()`);
      t.check("which goat is loose, and where, is the shared clock's (the same for everybody), and it isn't always there", s.same && s.late === null, s.a);
      await g(`(${X}.ST.force = { key: "goat:t:1", name: "Latke", i: 5 }, true)`);
      if (!await U(`!!ctx.animals.debug.ST.comp`, "a loose goat by its poster")) return;
      t.check("the farm knows Latke is out (not drawn twice)", await g(`ctx.animals.gone("latke") && !ctx.animals.gone("kneidel")`));
      await g(`(() => { const c = ${X}.ST.comp, F = ctx.foot.debug.F; F.pos.set(c.x + 1.2, 0, c.z + 0.8); return true; })()`);
      await t.frames(3); await g(`(ctx.foot.spots ? ctx.foot.spots() : []).find(s => s.short === "ROPE").act()`);
      if (!await U(`!!ctx.animals.along()`, "she takes the rope")) return;
      t.check("…and it's Latke, at her side, on a rope; the loose one is gone from the street", await g(`ctx.animals.along().name === "Latke" && !${X}.ST.comp`));
      await t.frames(30); t.check("the rope is drawn from her hand", await g(`!!(${X}.W.comp.leash && ${X}.W.comp.leash.mesh.visible)`));
      t.check("the pets' slot says so, her own pets untouched", await g(`ctx.pets.active().guest === true && ctx.pets.mine().length === 0`));
      t.check("others get it in the bytes her pet uses", await g(`(() => { const w = ctx.pets.wireNow(); return w && w.length === 5 && ctx.pets.fromWire(w[0]).sp === "goat"; })()`));
      t.check("no coins", (await g(`ctx.pets.debug.coins()`)) === c0);
      await g(`(${X}.S.g.day = "2001-1-1", true)`); await U(`!ctx.animals.along()`, "the next day it's back at the farm");
    });
    await step("poster", async () => {
      await walk(); await by(3, 2.6); const c0 = await g(`ctx.pets.debug.coins()`);
      await g(`(ctx.animals.take("Kneidel", "yankel"), ${X}.M.hungry = 0.2, true)`);
      await U(`ctx.animals.debug.M.ate > 0`, "it eats the poster"); t.check("it's off the wall", await g(`(() => { const p = ${X}.PAPER.posters()[3], n = ${X}.PAPER.near(p.x, p.z, 0.5); return !n; })()`));
      await g(`(ctx.time += 260, true)`); await t.frames(60); t.check("…and somebody puts up another one", await g(`(() => { const p = ${X}.PAPER.posters()[3], n = ${X}.PAPER.near(p.x, p.z, 0.5); return !!n || ${X}.M.ate > 1; })()`));
      t.check("a meal pays nothing", (await g(`ctx.pets.debug.coins()`)) === c0);
    });
    await step("climb", async () => {
      await walk(); await g(`(ctx.animals.take("Kneidel", "yankel"), ${X}.M.hungry = 999, true)`);
      await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.sin(c.h) * 5 + 2, 0, c.z + Math.cos(c.h) * 5); if (${X}.W.comp) ${X}.W.comp.placed = false; return true; })()`); await t.frames(30);
      const r = await g(`${X}.climb({ r: 12 })`); t.check("her car has a hood it can stand on", !!r && r.hood > 0.5 && r.hood < 1.6, JSON.stringify(r)); if (!r) return;
      if (await U(`!!ctx.animals.debug.W.comp.up`, "up it goes")) { t.check("its feet are ON the car, and others are told it's up there", Math.abs(await g(`${X}.W.comp.y`) - r.hood) < 0.05 && /^[hr]$/.test(await g(`ctx.pets.wireNow()[1]`))); await g(`(${X}.W.errand.down = true, true)`); await U(`!ctx.animals.debug.W.errand`, "down again"); t.check("on the ground", Math.abs(await g(`${X}.W.comp.y`)) < 0.01); }
      await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(20);
      t.check("it rides in the car", (await g(`${X}.W.where`)) === "car" && (await g(`${X}.W.comp.y`)) === 0);
    });
    await step("malka", async () => {
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.animals.take("Kneidel", "yankel"), true)`); await t.frames(20);
      const a = await g(`(${X}.force.malka = true, ctx.animals.malka(null))`), b = await g(`(${X}.force.malka = false, ctx.animals.malka(null))`);
      t.check("Malka's ticket: eaten and she gives up, or she has another pad", a && a.up && a.line && b && !b.up && b.line, JSON.stringify([a, b]));
      await g(`(ctx.animals.home(false), true)`); t.check("no goat, no help", (await g(`ctx.animals.malka(null)`)) === null);
    });
    const ANSWER = `ctx.animals.debug.D.answers > 0`;
    await step("cityhall", async () => {
      await walk(); await g(`(ctx.animals.take("Latke", "yankel"), ${X}.force.file = 1, true)`); await t.frames(20);
      const lost = await g(`(() => { window.__lost = 0; ctx.cameras.tickets = () => [{ id: "t1", stage: "mailed" }]; ctx.cameras.lose = id => { window.__lost++; return 50; }; return true; })()`); void lost;
      await room("cityhall", async () => {
        await U(ANSWER, "City Hall has something to say about a goat", 20000);
        t.check("it came in with her", await g(`!ctx.animals.debug.W.room.waits && ${X}.W.comp.group.visible`));
        await U(`ctx.animals.debug.D.log.some(l => l.ate)`, "it finds the paperwork", 26000);
        t.check("the file was hers: the ticket is gone, once", (await g(`window.__lost`)) === 1);
      });
    });
    await step("shul", async () => {
      await walk(); await g(`(ctx.animals.take("Latke", "yankel"), true)`); await t.frames(10);
      t.check("a shul, a yeshiva: it stays outside; a pizza shop, a court: it comes in", await g(`ctx.pets.waitsAt("shul") && ctx.pets.waitsAt("yeshiva") && ctx.pets.waitsAt("school") && !ctx.pets.waitsAt("shopsPizza") && !ctx.pets.waitsAt("courthouse")`));
      await room("shul", async () => {
        await t.frames(60); t.check("nobody makes a joke of it inside", await g(`${X}.D.answers === 0 && ${X}.W.room.waits`));
        await g(`(${X}.room().leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 9000);
        await U(`!!ctx.animals.debug.D.held`, "somebody has been holding the rope", 9000); await U(ANSWER, "…and says so");
      });
    });
    await step("dog", async () => {
      await walk(); await g(`(ctx.animals.home(false), ctx.pets.debug.reset(), ctx.pets.adopt("dog", { free: true }), true)`); await t.frames(20);
      await room("shopsPizza", async () => { await U(ANSWER, "her own dog is answered too", 20000); await t.frames(500); t.check("a dog eats nobody's paperwork", await g(`!${X}.D.log.some(l => l.ate)`)); });
    });
  },
};
