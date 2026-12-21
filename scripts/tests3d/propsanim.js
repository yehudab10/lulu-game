// 🎬 Props, landing 3 (ci/props, roadmap 75 — the owner: "Animations also must be shown for every prop action"):
//   • THE GUARD: every verb a prop can do, every car use, the bag's own (put away / take out / hold out) and every context row
//     names an animation that exists (act.js VERB_ACT / KINDS / CAR_KINDS) — this FAILS when a new verb has none
//   • at the wheel her arm comes up holding the thing: the toss (it leaves her hand at the flick), Avigail's rugelach (across),
//     the lampshade (on her head when the hand gets there), the chicken to the horn
//   • a GIVE: the neighbour turns, reaches (their point pose), then waves thanks · the rubber chicken flaps when squeezed
const path = require("path");
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "propsanim",
  viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,garage,life`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, I = `ctx.houseitems`, D = `ctx.houseitems.debug`, page = t.page;
    const SHOTS = !!process.env.PROPS_SHOTS;
    const shot = async n => { if (!SHOTS) return; await g(`(L3.realFrame && L3.realFrame(), true)`).catch(() => {}); await page.screenshot({ path: path.join(QA, `props-l3-${n}.png`) }); };
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);

    await step("the guard: no verb without an animation", async () => {
      const miss = await g(`(() => {
        const out = [], items = ${D}.ITEMS, has = ${D}.hasAct, af = ${D}.actFor;
        for (const [id, it] of Object.entries(items)) {
          for (const v of it.verbs.concat(["STOW", "TAKE", "ARM"])) if (!has(af(v, id))) out.push(id + ":" + v);
          if (it.car && !has(af("CAR:" + it.car, id))) out.push(id + ":CAR:" + it.car);
        }
        for (const v of ["CAR:none", "CAR:ARM", "UNWEAR", "FRY"]) if (!has(af(v, "pan"))) out.push(v);
        for (const r of ${D}.CONTEXTS) if (!has(r.fx)) out.push("ctx:" + r.id + ":" + r.fx);
        return out; })()`);
      t.check("every prop verb, car use, bag action and context row has an animation", miss.length === 0, miss.join(" "));
    });

    await step("at the wheel: the toss", async () => {
      await g(`(${D}.clear(), ${I}.add("balloon", null, false), ${D}.R.force.toss = { kind: "rager", hit() {} }, true)`);
      await t.until(`__lulu3d.ctx.houseitems.debug.ready()`, "the house things' models", 30000);
      const r = await g(`${I}.useCar()`);
      const a0 = await g(`${D}.act().car`);
      t.check("CAR:TOSS — her arm comes up holding the balloon", r && r.verb === "CAR:TOSS" && a0 && a0.prop, JSON.stringify([r, a0]));
      await t.frames(6);
      const a1 = await g(`${D}.act().car`);
      t.check("…out to her side (the arm moves)", a1 && a1.rz < -0.5, JSON.stringify(a1));
      await shot("1-car-toss");
      await t.until(`!__lulu3d.ctx.houseitems.debug.act().car`, "the arm goes back down", 6000);
      t.check("…then it's gone (thrown: something flew)", (await g(`${D}.act().flying`)) >= 0);
      await g(`(${D}.R.force.toss = null, true)`);
    });

    await step("at the wheel: the lampshade + Avigail", async () => {
      await g(`(${D}.clear(), ${I}.add("lampshade", null, false), true)`);
      await g(`${I}.useCar()`);
      t.check("the lampshade: attached at once but hidden till her hand gets there", (await g(`!!(ctx.car.attached && ctx.car.attached.head) && ctx.car.attached.head.visible === false`)) && !!(await g(`${D}.act().car`)));
      await t.frames(16);
      t.check("…then on her head", await g(`ctx.car.attached.head && ctx.car.attached.head.visible === true`));
      await shot("2-car-lampshade");
      await t.until(`!__lulu3d.ctx.houseitems.debug.act().car`, "arm down", 6000);
      await g(`${I}.useCar()`); await t.until(`!__lulu3d.ctx.houseitems.debug.act().car`, "arm down", 6000);
      await g(`(${D}.clear(), ${I}.add("rugelach", null, false), ctx.G.avigailRide = true, true)`);
      await g(`${I}.useCar()`); await t.frames(8);
      const a = await g(`${D}.act().car`);
      t.check("rugelach to Avigail: the arm goes ACROSS to the passenger seat", a && a.rz > 0.5, JSON.stringify(a));
      await g(`(ctx.G.avigailRide = false, true)`);
      await t.until(`!__lulu3d.ctx.houseitems.debug.act().car`, "arm down", 6000);
    });

    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;

    await step("GIVE: the other person reacts", async () => {
      const ok = await g(`(() => { const p = (ctx.homes.debug.CR.peds || []).find(p => p.look !== "kid" && p.type !== "dog" && p.kind !== "bike" && p.x != null); if (!p) return false; const f = ctx.foot.pos; f.set(p.x + 1.6, 0.05, p.z); ctx.foot.obj.position.copy(f); window.__ped = p; ${D}.R.force.give = { kind: "neighbour", owner: false, obj: ${D}.anchor(p.x, p.z), ped: p }; return true; })()`);
      if (!ok) { t.check("a neighbour", false); return; }
      await g(`(${D}.clear(), ${I}.add("rugelach", null, false), ctx.G.hearts = ctx.G.maxHearts, true)`);
      const r = await g(`${I}.use({ sure: true })`);
      t.check("GIVE — she holds it out", r && r.verb === "GIVE");
      await t.frames(3);
      t.check("…the neighbour turns to her and reaches for it", await g(`window.__ped.lookAtT > 0 && window.__ped.pointT > 0`));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying === 0 && window.__ped.waveT > 0`, "it arrives: they wave thanks", 8000);
      await g(`(${D}.R.force.give = null, true)`);
    });

    await step("the chicken flaps", async () => {
      await g(`(${D}.clear(), ${I}.add("chicken", null, false), true)`);
      await t.until(`__lulu3d.ctx.houseitems.debug.prop()`, "the chicken in hand", 10000);
      await g(`${I}.use()`);
      let rz = 0; for (let k = 0; k < 6; k++) { await t.frames(1); rz = Math.max(rz, await g(`Math.abs(${D}.R.prop.rotation.z)`)); }
      t.check("squeezed: the chicken flops about", rz > 0.05, String(rz));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().running === 0`, "done", 8000);
      t.check("…and settles", Math.abs(await g(`${D}.R.prop.rotation.z`)) < 0.01);
    });
  },
};
