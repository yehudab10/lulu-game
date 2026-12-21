// 🍳 Props, landing 2 (ci/props, roadmap 75): every prop is FOR something — the context decides the verb, the chip says it,
// the world changes and somebody remembers:
//   • the pan is a hat ONLY where a hat helps (the rain); elsewhere it's put away, never a pointless hat
//   • the broom sweeps an open shop's stoop → the shops' crowd remembers (react, group trade), once a front a played day
//   • the spray bottle waters a family's porch plants → they owe her a favour (homes), once a door a played day
//   • into a shop with something she could swing in hand → the keeper has her put it away (still hers)
//   • her own pan in her bag counts for homes' safes; ci/robbery can ask holding("pan")
module.exports = {
  name: "propsuse",
  viewport: { width: 844, height: 390 },
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,garage,react,life,storefronts`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, I = `ctx.houseitems`, D = `ctx.houseitems.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    const stand = (x, z) => g(`(() => { const f = ctx.foot.pos; f.set(${x}, 0.05, ${z}); ctx.foot.obj.position.copy(f); return true; })()`);
    const away = await g(`(() => { const h = ctx.homes.homes()[0]; return [h.ap.x + 40, h.ap.z + 40]; })()`);

    await step("the pan in the rain", async () => {
      await stand(...away);
      await g(`(${D}.clear(), ${I}.add("pan", null, false), true)`);
      t.check("dry, no pigeons: the press would put it away (not a hat)", (await g(`${I}.plan().verb`)) === "STOW", JSON.stringify(await g(`${I}.plan()`)));
      await g(`(ctx.atmos.debug.weather("rain"), true)`); await t.frames(4);
      const p = await g(`${I}.plan()`);
      t.check("pouring: the chip says the pan goes on her head because of the rain", p && p.verb === "CTX" && /pouring/.test(p.label), JSON.stringify(p));
      const r = await g(`${I}.use()`);
      t.check("…on her head (a helmet), with the WEAR action", r && r.verb === "CTX:panRain" && (await g(`${D}.worn()`)) === "pan" && (await g(`${D}.R.lastAct`)) === "WEAR", JSON.stringify(r));
      await g(`(ctx.atmos.debug.weather("clear"), true)`);
      t.check("…and the next press takes it off", (await g(`${I}.plan().verb`)) === "UNWEAR");
      await g(`${I}.use()`);
    });

    await step("the broom on a shop's stoop", async () => {
      const f = await g(`(ctx.storefronts.fronts().find(f => f.door && f.state === "open") || null)`);
      if (!f) { t.check("an open shop in Lakewood at noon", false); return; }
      await stand(f.door.x + 1, f.door.z + 1); await t.frames(2);
      await g(`(${D}.clear(), ${I}.add("broom", null, false), true)`);
      const d0 = await g(`ctx.react.debug.S.deeds.length`);
      const p = await g(`${I}.plan()`);
      t.check("by an open shop's door: 'Sweep the shop's stoop'", p && /stoop/.test(p.label), JSON.stringify(p));
      const r = await g(`${I}.use()`);
      const dd = await g(`ctx.react.debug.S.deeds.slice(-1)[0] || {}`);
      t.check("…swept (the sweep action) — the shops' crowd remembers her", r && r.verb === "CTX:broomStoop" && (await g(`${D}.R.lastAct`)) === "SWEEP" && (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1 && dd.k === "prop:sweep" && dd.g === "trade", JSON.stringify(dd));
      await g(`${I}.use()`);
      t.check("…the same stoop twice a day isn't a second deed (no farming)", (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1);
    });

    await step("the spray bottle on a porch", async () => {
      const h = await g(`(() => { const x = ctx.homes.homes().find(h => !h.status && ctx.homes.household(h.key) && !ctx.homes.household(h.key).status); return x ? ctx.homes.household(x.key) : null; })()`);
      if (!h) { t.check("a family's door", false); return; }
      await stand(h.ap.x, h.ap.z); await t.frames(2);
      await g(`(${D}.clear(), ${I}.add("spray", null, false), true)`);
      const f0 = await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`);
      const r = await g(`${I}.use()`);
      t.check("at their porch: water the plants (a spritz) → the family owes her a favour", r && r.verb === "CTX:sprayPlants" && (await g(`${D}.R.lastAct`)) === "SPRITZ" && ((await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`)) === f0 + 1), JSON.stringify(r));
      await g(`${I}.use()`);
      t.check("…once a door a day", ((await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`)) === f0 + 1));
    });

    await step("a shop minds the rolling pin", async () => {
      await stand(...away);
      await g(`(${D}.clear(), ${I}.add("rollingpin", null, false), L3.emit("interior:enter", { id: "pizza" }), true)`);
      t.check("into a shop with a rolling pin in hand: put away for the visit (still hers)", (await g(`${I}.away`)) && (await g(`${I}.bag`)).some(x => x.id === "rollingpin") && (await g(`${D}.R.log.some(e => e.ev === "shopStow")`)));
      await g(`(${D}.clear(), ${I}.add("rugelach", null, false), L3.emit("interior:enter", { id: "pizza" }), true)`);
      t.check("…rugelach in hand: nobody minds", !(await g(`${I}.away`)));
    });

    await step("hooks", async () => {
      await g(`(${D}.clear(), ${I}.add("pan", null, false), true)`);
      t.check("has('pan') — her own pan counts for a safe (homes/safes.js panIn)", await g(`${I}.has("pan")`));
      t.check("holding('pan') — for ci/robbery's ladle", await g(`${I}.holding("pan")`) && !(await g(`${I}.holding("broom")`)));
    });
    t.check("nothing paid coins", (await g(`ctx.G.coins`)) === 500 || (await g(`ctx.G.coins`)) === 0);
  },
};
