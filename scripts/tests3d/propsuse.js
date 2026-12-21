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
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,garage,react,storefronts`,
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

    await step("the pan fries an egg", async () => {
      const key = await g(`ctx.homes.homes()[0].key`), K = JSON.stringify(key);
      await g(`(${D}.clear(), ${I}.add("pan", null, false), ctx.G.hearts = Math.max(1, ctx.G.maxHearts - 1), true)`);
      const rt = `({ data: { V: { mode: window.__mode, home: { key: ${K} } }, noise(n) { window.__noise = n; } }, lulu: ctx.foot.debug.F.lulu, bubble(t) { window.__fry = t; }, particles: { emit() {} } })`;
      const oven = `(window.__oven = window.__oven || { what: "oven", kind: "open" })`;
      t.check("her pan in her bag + an oven: she can fry", await g(`${I}.canFry(${oven})`));
      const f0 = await g(`(ctx.homes.family(${K}) || {}).favours | 0`), h0 = await g(`ctx.G.hearts`);
      await g(`(window.__mode = "guest", true)`);
      const ok = await g(`${I}.fry(${rt}, window.__oven)`);
      t.check("a guest fries an egg: the FRY action, a heart back, the family owes her one", ok && (await g(`${D}.R.lastAct`)) === "FRY" && (await g(`ctx.G.hearts`)) === h0 + 1 && ((await g(`(ctx.homes.family(${K}) || {}).favours | 0`)) === f0 + 1), await g(`window.__fry`));
      t.check("…once a visit: then the oven is the oven again", !(await g(`${I}.canFry(window.__oven)`)));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().running === 0`, "the fry is over", 8000);
      await g(`(window.__mode = "sneak", window.__noise = 0, true)`);
      await g(`${I}.fry(${rt}, { what: "oven", kind: "open" })`);
      t.check("sneaking in: the sizzle is NOISE (the house hears it)", (await g(`window.__noise`)) > 0.5);
      await t.until(`__lulu3d.ctx.houseitems.debug.act().running === 0`, "the fry is over", 8000);
    });

    await step("a family's favourite", async () => {
      const p = await g(`(() => { const h = ctx.homes.homes()[1]; const fav = ${I}.favouriteOf(h.key); return { key: h.key, fav }; })()`);
      const other = ["kugel", "rugelach", "challah", "seltzer"].find(x => x !== p.fav);
      const f0 = await g(`(ctx.homes.family(${JSON.stringify(p.key)}) || {}).favours | 0`);
      const force = `{ kind: "neighbour", owner: false, obj: ctx.foot.obj, ped: { home: { key: ${JSON.stringify(p.key)} } } }`;
      await g(`(${D}.clear(), ${I}.add(${JSON.stringify(other)}, null, false), ${D}.R.force.give = ${force}, true)`);
      const a = await g(`${I}.plan()`);
      t.check(`not their favourite (${other}): the press only holds it out first (a gift to a stranger)`, a && a.verb === "GIVE" && !a.asked, JSON.stringify(a));
      await g(`${I}.use({ sure: true })`);
      t.check("…given: they say what they like instead — no favour", ((await g(`(ctx.homes.family(${JSON.stringify(p.key)}) || {}).favours | 0`)) === f0));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().running === 0 && __lulu3d.ctx.houseitems.debug.act().flying === 0`, "done", 8000);
      await g(`(${D}.clear(), ${I}.add(${JSON.stringify(p.fav)}, null, false), ${D}.R.force.give = ${force}, true)`);
      const b = await g(`${I}.plan()`);
      t.check(`their favourite (${p.fav}): the chip says so, one press`, b && /favourite/.test(b.label) && b.asked, JSON.stringify(b));
      await g(`${I}.use()`);
      t.check("…given: they owe her a favour (once a day)", ((await g(`(ctx.homes.family(${JSON.stringify(p.key)}) || {}).favours | 0`)) === f0 + 1));
      await g(`(${D}.R.force.give = null, true)`);
    });

    await step("pets: fetch + a pillow", async () => {
      const pet = `{ name: "Kugel", id: "test" }`;
      await g(`(${D}.clear(), ${I}.add("chicken", null, false), window.__pp = 0, ctx.pets = ctx.pets || {}, ctx.pets.__p = ctx.pets.played, ctx.pets.played = () => (window.__pp++, 1), true)`);
      const r = await g(`(${D}.R.force.ctx = { context: "chickenFetch", near: ${pet} }, ${I}.use())`);
      t.check("the chicken with her pet: fetch (the pet's mood)", r && r.verb === "CTX:chickenFetch" && (await g(`window.__pp`)) === 1, JSON.stringify(r));
      await g(`${I}.use()`);
      t.check("…again right away: the pet's tired (the world says so, no mood farmed)", (await g(`window.__pp`)) === 1);
      await g(`(${D}.R.force.ctx = null, ctx.pets.played = ctx.pets.__p, true)`);
    });

    await step("hooks", async () => {
      await g(`(${D}.clear(), ${I}.add("pan", null, false), true)`);
      t.check("has('pan') — her own pan counts for a safe (homes/safes.js panIn)", await g(`${I}.has("pan")`));
      t.check("holding('pan') — for ci/robbery's ladle", await g(`${I}.holding("pan")`) && !(await g(`${I}.holding("broom")`)));
    });
    t.check("nothing paid coins", (await g(`ctx.G.coins`)) === 500 || (await g(`ctx.G.coins`)) === 0);
  },
};
