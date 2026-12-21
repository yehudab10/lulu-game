// 🍳 Props, part 2 (ci/props, roadmap 75 — the owner: "what purpose does Lulu have for putting a frying pan on her head in
// streets?"): the THIN props get a real purpose each, with their own animation, the chip saying it, and the world's
// patience (never a counter) keeping thanks small:
//   • 🧹 the broom: a grown-up who catches her sneaking after dark takes her for the cleaner (homes/stage.js catchFor)
//   • 💡 the lampshade: in a chase she freezes under it — the cop runs past (once a chase: then "lamps don't wear sneakers")
//   • 🍂 the blower: clears a family's front walk (a favour, once till the next wind) · blow-dries her in the rain
//   • 🏆 the trophy: HER OWN one to a kid (a gift — never one taken from a house) · a stolen one: the plate says whose
//   • 🛒 Gelt Street: the broom round a cart · a cold seltzer for the vendor (one pour of three; again → "I'll float away")
//   • 🧴 the spray bottle on the farm's beds (Yankel) · 🎈 a water balloon rinses her own car (carcare.rinse, a little)
//   • rooms: 🪵 the rolling pin at the bakery (a rugelach into her bag — the baker's patience) · 🛏️ her pillow on the jet
//     (a nap, a heart if hurt) · 🍳 her pan on Shtick & Sons' sales bell (it swings — a sale nobody made)
//   • a pocket holds what a room is for → it comes out for it; the bakery doesn't make her put the rolling pin away
//   • nothing pays coins; every row's fx is a real animation
module.exports = {
  name: "propsthin",
  viewport: { width: 844, height: 390 },
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,garage,react,storefronts,carcare`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, I = `ctx.houseitems`, D = `ctx.houseitems.debug`, H = `ctx.homes.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    const onFoot = async () => {
      if (!await g(`ctx.foot.active && L3.state === "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000); }
    };
    await onFoot();
    await g(`(${H}.stopCrowd(), window.__stats = {}, L3.on("stat", e => { if (e && e.id) window.__stats[e.id] = (window.__stats[e.id] | 0) + (e.n == null ? 1 : e.n); }), true)`);
    const coins0 = await g(`ctx.G.coins`);
    const stand = (x, z) => g(`(() => { const f = ctx.foot.pos; f.set(${x}, 0.05, ${z}); ctx.foot.obj.position.copy(f); return true; })()`);
    const away = await g(`(() => { const h = ctx.homes.homes()[0]; return [h.ap.x + 40, h.ap.z + 40]; })()`);
    const idle = () => t.until(`__lulu3d.ctx.houseitems.debug.act().running === 0 && __lulu3d.ctx.houseitems.debug.act().flying === 0`, "the action is over", 8000);
    const force = (id, near) => g(`(${D}.R.force.ctx = { context: ${JSON.stringify(id)}, when: true, near: ${near || "null"} }, true)`);
    const unforce = () => g(`(${D}.R.force.ctx = null, true)`);

    // ── 1. the hand-over's missing test: the broom = the cleaner ──
    await step("the broom: taken for the cleaner", async () => {
      const key = await g(`(${H}.HS.homes.find(h => (h.cast.includes("mom") || h.cast.includes("dad")) && !h.cast.includes("zeidy") && ctx.homes.livedIn(h.key)) || {}).key`);
      if (!key) { t.check("a house with a mom or a dad", false); return; }
      const who = await g(`${H}.HS.homes.find(h => h.key === ${JSON.stringify(key)}).cast.includes("mom") ? "mom" : "dad"`);
      await g(`(${D}.clear(), ${I}.add("broom", null, false), ctx.atmos.debug.time("night"), ${H}.scene("ordinary"), true)`);
      await t.until(`__lulu3d.ctx.atmos.night > 0.5`, "night falls", 15000);
      await g(`(() => { const h = ctx.homes.household(${JSON.stringify(key)}), f = ctx.foot.pos; f.set(h.ap.x, 0.05, h.ap.z); ctx.foot.obj.position.copy(f); return true; })()`);
      if (!await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`)) { t.check("sneaks in", false); return; }
      if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside the house", 60000)) return;
      await g(`(ctx.homes.debug.VISIT.cur.V.catchRoll = 0.95, true)`);      // (by day this roll would NOT make her the cleaner: only the night does)
      await g(`${H}.notice(${JSON.stringify(who)})`);
      await t.until(`(c => c && c.V.caughtBy && c.V.caughtBy.length)(__lulu3d.ctx.homes.debug.VISIT.cur)`, "a grown-up catches her", 15000);
      await t.frames(20);
      const r = await g(`(() => { const V = ctx.homes.debug.VISIT.cur.V, q = V.res.find(q => q.kind === ${JSON.stringify(who)}); return { by: V.caughtBy, alarm: !!V.alarm, cleaner: !!V.cleaner, night: ctx.atmos.night, broom: ctx.houseitems.has("broom"), K: q && { adult: q.K.adult, crowd: q.K.crowd, friendly: q.friendly }, scene: V.scene && V.scene.def && V.scene.def.id, mode: V.mode }; })()`);
      t.check(`after dark, a ${who} catches her holding a broom → "the cleaning lady" (won over, not an alarm)`, r.cleaner && r.K && r.K.friendly && r.by[0] && r.by[0].who === who && r.by[0].how === "cleaning", JSON.stringify(r));
      t.check("…the stat homesCleaningLady counts it", (await g(`window.__stats.homesCleaningLady | 0`)) >= 1, JSON.stringify(await g(`window.__stats`)));
      await g(`(() => { const c = ctx.homes.debug.VISIT.cur; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`);
      await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000);
      await g(`(ctx.atmos.debug.time("noon"), ${D}.clear(), ${H}.stopCrowd(), true)`);
      await t.frames(3);
    });

    // ── 2. the thin props ──
    await step("💡 the lampshade in a chase", async () => {
      await onFoot(); await stand(...away);
      await g(`(${D}.clear(), ${I}.add("lampshade", null, false), window.__chase = { stunT: 0 }, true)`);
      const near = `{ x: ctx.foot.pos.x + 3, z: ctx.foot.pos.z, obj: ctx.foot.obj, chase: window.__chase }`;
      await force("lampHide", near);
      const p = await g(`${I}.plan()`);
      t.check("a cop on her tail: the chip says 'Be a lamp — freeze!'", p && p.verb === "CTX" && /lamp/i.test(p.label), JSON.stringify(p));
      const r = await g(`${I}.use()`);
      t.check("…on it goes (WEAR) and the cop runs past (the chase stalls)", r && r.verb === "CTX:lampHide" && (await g(`${D}.worn()`)) === "lampshade" && (await g(`window.__chase.stunT`)) >= 5 && (await g(`${D}.R.lastAct`)) === "WEAR", JSON.stringify(r));
      await idle();
      await g(`(ctx.houseitems.use(), window.__chase.stunT = 0, true)`); await idle();      // (off again)
      await g(`${I}.use()`);
      t.check("…the same cop twice: he's seen the lamp with sneakers (no stall — he learns, no counter)", (await g(`window.__chase.stunT`)) === 0);
      await unforce(); await idle();
    });

    await step("🍂 the blower: a family's walk + the rain", async () => {
      const h = await g(`(() => { const x = ctx.homes.homes().find(h => !h.status && ctx.homes.household(h.key) && !ctx.homes.household(h.key).status); return x ? ctx.homes.household(x.key) : null; })()`);
      if (!h) { t.check("a family's door", false); return; }
      await stand(h.ap.x, h.ap.z); await t.frames(2);
      await g(`(${D}.clear(), ${I}.add("blower", null, false), true)`);
      const f0 = await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`);
      const p = await g(`${I}.plan()`);
      t.check("at their door: 'Clear their front walk'", p && /walk/.test(p.label), JSON.stringify(p));
      const r = await g(`${I}.use()`);
      t.check("…blown clean (DRY action) → the family owes her a favour", r && r.verb === "CTX:blowerWalk" && (await g(`${D}.R.lastAct`)) === "DRY" && ((await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`)) === f0 + 1), JSON.stringify(r));
      await idle(); await g(`${I}.use()`); await idle();
      t.check("…again at once: \"it's CLEAN\" — no second favour", ((await g(`(ctx.homes.family(${JSON.stringify(h.id)}) || {}).favours | 0`)) === f0 + 1));
      await stand(...away);
      await g(`(ctx.atmos.debug.weather("rain"), true)`); await t.frames(3);
      const q = await g(`${I}.plan()`);
      t.check("in the rain, nobody near: 'Blow-dry yourself' (not a pointless put-away)", q && /dry/i.test(q.label), JSON.stringify(q));
      await g(`${I}.use()`); await idle();
      await g(`(ctx.atmos.debug.weather("clear"), true)`);
    });

    await step("🏆 the trophy: a gift to a kid · a stolen one's plate", async () => {
      await stand(...away);
      const kid = `{ x: ctx.foot.pos.x + 1, z: ctx.foot.pos.z, ped: { x: ctx.foot.pos.x + 1, z: ctx.foot.pos.z }, name: "the kid" }`;
      await g(`(${D}.clear(), ${I}.add("trophy", null, false), true)`);
      const d0 = await g(`ctx.react.debug.S.deeds.length`);
      await force("trophyKid", kid);
      const p = await g(`${I}.plan()`);
      t.check("her OWN trophy + a kid: 'Give the kid your trophy' (one press: the place asks for it)", p && /kid/.test(p.label) && p.asked, JSON.stringify(p));
      const r = await g(`${I}.use()`);
      t.check("…handed over (GIVE) — gone, the block remembers a kind girl", r && r.verb === "CTX:trophyKid" && (await g(`${D}.R.lastAct`)) === "GIVE" && !(await g(`${I}.has("trophy")`)) && (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1, JSON.stringify(r));
      await unforce(); await idle();
      // a trophy taken from a house: never to a kid — the kid probe ignores it
      const key = await g(`ctx.homes.homes().find(h => ctx.homes.household(h.key) && !ctx.homes.household(h.key).status).key`);
      await g(`(${D}.clear(), ${I}.add("trophy", ${JSON.stringify(key)}, true), true)`);
      t.check("a STOLEN trophy is never given to a kid (the probe says no)", !(await g(`${D}.CONTEXTS && (() => { const P = ${D}.probes; return P ? !!P.kid({ x: 0, z: 0 }, ${D}.S.bag[0]) : false; })()`)));
      const q = await g(`${I}.plan()`);
      t.check("…instead the chip says 'Read the plate'", q && /plate/.test(q.label), JSON.stringify(q));
      await g(`${I}.use()`);
      t.check("…the plate names the family it belongs to (kept — the way it goes home)", (await g(`${I}.has("trophy")`)) && (await g(`${D}.R.lastAct`)) === "SHOW");
      await idle();
    });

    await step("🛒 Gelt Street: broom + seltzer at a cart", async () => {
      await stand(...away);
      const v = `{ x: ctx.foot.pos.x + 1, z: ctx.foot.pos.z, kind: "knish", name: "Moe" }`;
      await g(`(${D}.clear(), ${I}.add("broom", null, false), true)`);
      const d0 = await g(`ctx.react.debug.S.deeds.length`);
      await force("broomCart", v);
      const p = await g(`${I}.plan()`);
      t.check("by Moe's cart: 'Sweep round Moe's cart'", p && /Moe/.test(p.label), JSON.stringify(p));
      await g(`${I}.use()`); await idle();
      t.check("…swept (SWEEP) — the kerb's trade remembers", (await g(`${D}.R.lastAct`)) === "SWEEP" && (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1);
      await g(`${I}.use()`); await idle();
      t.check("…again at once: still clean — no second deed", (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1);
      await g(`(${D}.clear(), ${I}.add("seltzer", null, false), true)`);
      await force("seltzerCart", v);
      await g(`${I}.use()`); await idle();
      t.check("a cold seltzer for Moe: one pour of three (GIVE), the bottle stays", (await g(`${D}.S.bag[0] && ${D}.S.bag[0].uses`)) === 2 && (await g(`${D}.R.lastAct`)) === "GIVE");
      await g(`${I}.use()`); await idle();
      t.check("…another right away: \"I'll float away\" — no pour spent", (await g(`${D}.S.bag[0].uses`)) === 2);
      await unforce();
    });

    await step("🧴 the farm's beds · 🎈 her car", async () => {
      await g(`(${D}.clear(), ${I}.add("spray", null, false), true)`);
      await force("sprayBeds", `{ x: ctx.foot.pos.x + 1, z: ctx.foot.pos.z, i: 3 }`);
      const r = await g(`${I}.use()`); await idle();
      t.check("Kugel Acres' beds: misted (SPRITZ)", r && r.verb === "CTX:sprayBeds" && (await g(`${D}.R.lastAct`)) === "SPRITZ", JSON.stringify(r));
      await unforce();
      const k = await g(`ctx.car.skinKey`);
      const can = await g(`!!(ctx.carcare && ctx.carcare.rinse && ctx.carcare.cond(${JSON.stringify(k)}))`);
      if (!can) { t.check("carcare on", false); return; }
      await g(`(ctx.carcare.cond(${JSON.stringify(k)}).dirt = 0.6, ${D}.clear(), ${I}.add("balloon", null, false), true)`);
      await force("balloonCar", `{ x: ctx.foot.pos.x + 2, z: ctx.foot.pos.z, key: ${JSON.stringify(k)} }`);
      const b = await g(`${I}.use()`); await idle();
      const dirt = await g(`ctx.carcare.cond(${JSON.stringify(k)}).dirt`);
      t.check("a water balloon on her dusty car: SPLOOSH — a little cleaner (not a wash)", b && b.verb === "CTX:balloonCar" && dirt > 0.3 && dirt < 0.5 && !(await g(`${I}.has("balloon")`)), JSON.stringify([b, dirt]));
      await unforce();
    });

    // ── 3. rooms (the interiors engine asks inRoom) ──
    const fakeRoom = id => `({ def: { id: ${JSON.stringify(id)} }, lulu: ctx.foot.debug.F.lulu, bubble(t) { window.__rb = t; }, particles: { emit() {} }, data: {} })`;
    await step("🪵 the bakery: help roll the dough", async () => {
      await g(`(${D}.clear(), ${I}.add("rollingpin", null, false), L3.emit("interior:enter", { id: "shopsBakery" }), true)`);
      t.check("into the bakery with a rolling pin: nobody makes her put it away (the place has a use for it)", !(await g(`${I}.away`)));
      await g(`(${D}.S.away = true, true)`);      // (in a pocket: it comes out for the dough)
      const ok = await g(`${I}.inRoom(${fakeRoom("shopsBakery")}, { item: true })`);
      t.check("✋ in the bakery: the rolling pin comes out of her pocket and rolls the dough (ROLL)", ok && (await g(`${D}.R.lastAct`)) === "ROLL", await g(`window.__rb`));
      t.check("…the baker puts a rugelach in her bag", await g(`${I}.has("rugelach")`));
      await idle();
      await g(`(${I}.take("rugelach"), true)`);
      await g(`${I}.inRoom(${fakeRoom("shopsBakery")}, { item: true })`); await idle();
      t.check("…again right away: the dough's RESTING — no second rugelach (her patience, not a counter)", !(await g(`${I}.has("rugelach")`)), await g(`window.__rb`));
    });
    await step("🛏️ the jet · 🔔 the boiler room's bell", async () => {
      await g(`(${D}.clear(), ${I}.add("pillow", null, false), ${D}.R.eat = 0, ctx.G.hearts = Math.max(1, ctx.G.maxHearts - 1), true)`);
      const h0 = await g(`ctx.G.hearts`);
      const ok = await g(`${I}.inRoom(${fakeRoom("powerJet")}, { item: true })`);
      t.check("her own pillow on the jet: a nap (NAP), a heart back", ok && (await g(`${D}.R.lastAct`)) === "NAP" && (await g(`ctx.G.hearts`)) === h0 + 1, await g(`window.__rb`));
      await idle();
      await g(`(${D}.clear(), ${I}.add("pan", null, false), window.__rung = 0, ctx.wallst = ctx.wallst || {}, ctx.wallst.__b = ctx.wallst.boiler, ctx.wallst.boiler = { ring() { window.__rung++; return true; } }, true)`);
      const b = await g(`${I}.inRoom(${fakeRoom("wallstBoiler")}, { item: true })`);
      t.check("her pan on Shtick & Sons' sales bell: RING — the bell swings (a sale nobody made)", b && (await g(`${D}.R.lastAct`)) === "RING" && (await g(`window.__rung`)) === 1, await g(`window.__rb`));
      await g(`(ctx.wallst.boiler = ctx.wallst.__b, true)`);
      await idle();
    });

    // ── 4. the rules ──
    await step("rules", async () => {
      t.check("nothing here paid a coin", (await g(`ctx.G.coins`)) === coins0, `${coins0} → ${await g(`ctx.G.coins`)}`);
      const miss = await g(`${D}.CONTEXTS.filter(r => !${D}.hasAct(r.fx)).map(r => r.id)`);
      t.check("every context row's fx is a real animation", miss.length === 0, miss.join(" "));
    });
  },
};
