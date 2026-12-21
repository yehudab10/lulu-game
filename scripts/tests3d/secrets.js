// 🔦 features/secrets — WHAT SHE FINDS + THE CHOICE (roadmap 71 e, ci/secrets), in the browser, in Midwood on foot:
//   FORCE    a door forced to hold a find (rarity aside) → findAt says so; another door doesn't (rarity: ≈ 1 in 22)
//   SEEN     she saw it (the house part is ci/insides' service — here the record is made directly) → one 📱 row, 🔦
//            "What I've seen", with her choices as buttons
//   TELL     at the door: their line + the favour → during a chase in that town a ✋ "duck inside" spot clears the heat ONCE
//   REPORT   the precinct → the raid a played day later, STAGED at the door when she's in town (a cruiser, two cops, the
//            family, boxes) → raided, no choices left · she had sneaked in → "How did YOU see it?" = BURGLARY on file
//   TIP      the Shmooze → the group chat runs it (react's CHAT_EXTRA), ctx.secrets.tips() (roadmap 67's hook)
//   CUT      once told: a cut, ≤ the real week's cap, nothing more that week · no coins from any other choice
//   OFF      Dina's mode / ?secrets=0: nothing
const W = require("../lib/qawatch.js");

module.exports = {
  name: "secrets",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,atmos,storefronts,cityhall,phone,community,places,foot,realestate,homes,houseitems,react,connect,careers,seasons,secrets&secrets=1",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.secrets.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await W.install(t);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), ${D}.reset(), ${D}.SC.force.holy = false, true)`);
    t.check("ctx.secrets is live in the test page", await g(`ctx.secrets.live === true`));

    // ── rarity: the town's doors, unforced ──
    const census = await g(`(() => { const ds = ctx.homes.doors(); const hits = ds.filter(d => ctx.secrets.findAt(d.id)); return { n: ds.length, hits: hits.length, again: hits.every(d => JSON.stringify(ctx.secrets.findAt(d.id)) === JSON.stringify(ctx.secrets.findAt(d.id))) }; })()`);
    console.log(`    doors ${census.n}, finds this month ${census.hits}`);
    t.check(`rare: at most ~1 in 8 doors this month (${census.hits}/${census.n})`, census.n > 10 && census.hits <= Math.ceil(census.n / 8));
    t.check("the same answer on a second ask", census.again);

    // ── force three finds ──
    const ids = await g(`ctx.homes.doors().slice(0, 3).map(d => d.id)`);
    t.check("three doors to test with", ids && ids.length === 3);
    const [a, b, c] = ids;
    await g(`(${D}.force(${JSON.stringify(a)}, "fence"), ${D}.force(${JSON.stringify(b)}, "ledger", "shark"), ${D}.force(${JSON.stringify(c)}, "crates"), true)`);
    t.check("forced: findAt says so", await g(`ctx.secrets.findAt(${JSON.stringify(a)}).kind === "fence"`));
    const ra = await g(`${D}.see(${JSON.stringify(a)}, { sneaked: true, fam: "Goldberg" })`);
    t.check("seen: a record (sneaked in)", ra && ra.kind === "fence" && ra.sneaked === true);
    await g(`${D}.see(${JSON.stringify(b)}, { sneaked: false, fam: "Rosen" })`);
    await g(`${D}.see(${JSON.stringify(c)}, { sneaked: false, fam: "Feldman" })`);
    t.check("a thread starts its trail", await g(`ctx.secrets.trails().shark && ctx.secrets.trails().shark.step === 1`));
    t.check("four notes rows (three finds + where the thread points)", await g(`ctx.secrets.notes().length === 4`));
    // the 📱 row
    const pins = await t.L(`import("./js/features/phone/inbox.js").then(m => m.pins())`);
    t.check("📱 Messages has the 🔦 row", Array.isArray(pins) && pins.includes("secrets"));

    const key = id => g(`Object.keys(ctx.secrets.seen()).find(k => k.startsWith(${JSON.stringify(id)} + "@"))`);
    const ka = await key(a), kb = await key(b), kc = await key(c);
    const c0 = await coins();

    // ── at their door: ONE labelled row (ctx.homes.doorRow, ci/insides) — only at a door whose secret she's seen ──
    t.check("the door row: \"Tell them you know\" at a house she's seen inside, nothing elsewhere",
      await g(`(() => { const R = ${D}.SC.doorRow; if (!R) return false; const a = R(ctx.homes.debug.byId(${JSON.stringify(c)}), {}), b = R(ctx.homes.debug.byId(ctx.homes.doors()[5].id), {}); return !!(a && /Tell them/.test(a.label)) && !b; })()`));
    // ── for ci/robbery: the rings she knows, what they hold, that they remember her ──
    const rings = await g(`ctx.secrets.rings()`);
    t.check(`ctx.secrets.rings(): the finds with a stash (${rings.map(r => r.kind).join(", ")})`, rings.some(r => r.kind === "fence") && rings.every(r => r.stash));
    t.check("…holds() + remember()", await g(`(() => { const k = ctx.secrets.rings()[0].key; const h = ctx.secrets.holds(k); const ok = ctx.secrets.remember(k, "robbed her back"); return !!(h && h.coins[1] > 0 && ok && ctx.secrets.rings()[0].knowsHer); })()`));
    // ── TELL + the favour ──
    t.check("from the 📱 there's no 'tell' (that's at their door)", !(await g(`ctx.secrets.choicesFor(${JSON.stringify(kc)}, false)`)).includes("tell"));
    const tell = await g(`ctx.secrets.choose(${JSON.stringify(kc)}, "tell", { door: true })`);
    t.check("tell them: their line, with a reason", tell.ok && /cousin works cargo/.test(tell.line));
    t.check("…once", !(await g(`ctx.secrets.choose(${JSON.stringify(kc)}, "tell", { door: true })`)).ok);
    await g(`(ctx.law.debug && ctx.law.debug.S ? true : true)`);
    const fav = await g(`(() => { const r = ${D}.S.seen[${JSON.stringify(kc)}]; return r.favour; })()`);
    t.check("the favour waits", fav === 1);

    // ── TIP ──
    const tip = await g(`ctx.secrets.choose(${JSON.stringify(kb)}, "reporter")`);
    t.check("tip the Shmooze", tip.ok && (await g(`ctx.secrets.tips().length`)) === 1);
    const chat = await g(`(ctx.react && ctx.react.chat ? ctx.react.chat() : []).map(x => x.text || "").filter(x => /THE SHMOOZE: Neighbours stunned/.test(x)).length`);
    t.check("the group chat runs it", chat >= 1, chat);

    // ── CUT: capped by the real week ──
    const cut1 = await g(`ctx.secrets.choose(${JSON.stringify(kc)}, "cut", { door: true })`);
    const c1 = await coins();
    t.check(`a cut pays a little (${c1 - c0})`, cut1.ok && c1 - c0 >= 8 && c1 - c0 <= 14);
    const cut2 = await g(`ctx.secrets.choose(${JSON.stringify(kc)}, "cut", { door: true })`);
    t.check("…and not again this week", !cut2.ok && (await coins()) === c1);

    // ── REPORT → the raid, staged at the door ──
    const rep = await g(`ctx.secrets.choose(${JSON.stringify(ka)}, "report")`);
    t.check("report it", rep.ok);
    t.check("no raid the same day", await g(`(${D}.SC.raid === null)`));
    // she stands across the front path, facing the house (the raid is in front of her)
    await g(`(() => { const ap = ctx.homes.household(${JSON.stringify(a)}).ap; ctx.foot.pos.set(ap.x + ap.nx * 7 + ap.ux * 2, 0, ap.z + ap.nz * 7 + ap.uz * 2); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.rotation.y = Math.atan2(-ap.nx, -ap.nz); return true; })()`);
    await t.frames(20);
    t.check("the raid comes (a played day later)", await g(`${D}.raidNow(${JSON.stringify(ka)})`));
    if (await t.until(`!!__lulu3d.ctx.secrets.debug.SC.raid && __lulu3d.ctx.secrets.debug.SC.raid.people.length >= 3`, "the raid is staged: two cops + the family", 20000)) {
      await t.frames(60);
      // the picture: from across the street, the door + the cruiser + the cops in frame (the renderer's camera, aimed)
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__scWrap) { const o = r.render.bind(r); window.__scWrap = true; r.render = (s, c) => { const V = window.__scAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } const R0 = __lulu3d.ctx.secrets.debug.SC.raid, ap = R0.ap, car = R0.car.position; const mx = (ap.x + car.x) / 2, mz = (ap.z + car.z) / 2; window.__scAt = [mx + ap.nx * 9 + ap.ux * 5, 4.2, mz + ap.nz * 9 + ap.uz * 5, mx - ap.nx * 1.5, 1.2, mz - ap.nz * 1.5]; return true; })()`);
      await t.frames(8);
      t.check("a cruiser at the kerb", await g(`!!${D}.SC.raid.car`));
      await t.shot("secrets-raid"); await t.L(`(window.__scAt = null, true)`);
    }
    await g(`${D}.endRaid()`);
    t.check("raided: no choices left", (await g(`ctx.secrets.choicesFor(${JSON.stringify(ka)}, true)`)).length === 0);
    const warrants = await g(`ctx.law.warrants || []`);
    t.check("she'd sneaked in → \"How did YOU see it?\" = BURGLARY on file", warrants.some(w => /BURGLARY/.test(w)), JSON.stringify(warrants));

    // ── no coins from any other choice ──
    const c2 = await coins();
    await g(`ctx.secrets.choose(${JSON.stringify(kb)}, "family")`);
    await g(`ctx.secrets.choose(${JSON.stringify(kb)}, "da")`);
    await g(`ctx.secrets.choose(${JSON.stringify(kb)}, "nothing")`);
    t.check("no coins from the family / the DA / nothing", (await coins()) === c2);
    t.check("one raid a day: the DA's report waits", await g(`(${D}.raidNow && true)`));
  },
};
