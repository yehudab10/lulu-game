// 🎒 Props, landing 1 (ci/props, roadmap 75): the inventory made plain + what was broken / invisible, fixed.
//   • the HAND CHIP on foot: what's in hand, the pockets, and what the press will DO here ("🐔 Squeak it", "🍳 Put it away")
//   • nothing to do here → put it away (never a pointless hat); an empty hand + a press → take it out
//   • a loss nobody asked for (eat / give a stranger / throw) takes a second press — the chip says "again: …"
//   • the reaction lines answer HER press: never rationed away (own) · the street really turns to look at the chicken, and
//     the block remembers (react) · the balloon is thrown (not the chicken's squeak) · the rolling pin's own BONK line
//   • the black hat is never worn · challah is never thrown from the car · a 4th thing is refused out loud
//   • arrested: the stolen things go into evidence, her own stay
const path = require("path");
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "propsbag",
  viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,garage,react,life`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, I = `ctx.houseitems`, D = `ctx.houseitems.debug`, page = t.page;
    const SHOTS = !!process.env.PROPS_SHOTS;
    const shot = async n => { if (!SHOTS) return; await g(`(L3.realFrame && L3.realFrame(), true)`).catch(() => {}); await page.screenshot({ path: path.join(QA, `props-l1-${n}.png`) }); };
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await step("car: challah + black hat", async () => {
      await g(`(${D}.clear(), ${I}.add("challah", null, false), ctx.G.avigailRide = false, true)`);
      const r = await g(`${I}.useCar()`);
      t.check("challah from the car is never thrown (Avigail's, or kept)", r && r.verb === "CAR:GIVE_AVIGAIL" && (await g(`${I}.bag`)).some(x => x.id === "challah"), JSON.stringify(r));
      await g(`(${D}.clear(), ${I}.add("hat", null, false), true)`);
      const r2 = await g(`${I}.useCar()`);
      t.check("the black hat is never worn at the wheel", r2 && !/WEAR/.test(r2.verb) && !(await g(`${D}.R.carWorn`)), JSON.stringify(r2));
      await g(`(${D}.clear(), ${I}.add("kugel", null, false), ${D}.R.force.toss = null, true)`);
      const a = await g(`${I}.useCar()`);
      t.check("a kugel out of the window with nobody to land on: the first press only holds it out", a && a.verb === "ARM:CAR:TOSS" && (await g(`${I}.bag`)).length === 1, JSON.stringify(a));
      const b = await g(`${I}.useCar()`);
      t.check("…the second tosses it", b && b.verb === "CAR:TOSS" && (await g(`${I}.bag`)).length === 0, JSON.stringify(b));
    });
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    const stand = (x, z) => g(`(() => { const f = ctx.foot.pos; f.set(${x}, 0.05, ${z}); ctx.foot.obj.position.copy(f); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    const ped = `(ctx.homes.debug.CR.peds || []).filter(p => p.type !== "dog" && p.kind !== "bike" && p.x != null)`;
    const byPed = async () => { const p = await g(`(() => { const p = ${ped}.sort((a, b) => Math.hypot(a.x - ctx.foot.pos.x, a.z - ctx.foot.pos.z) - Math.hypot(b.x - ctx.foot.pos.x, b.z - ctx.foot.pos.z))[0]; return p ? [p.x + 3.5, p.z + 1] : null; })()`); if (p) await stand(...p); return !!p; };
    /** Everybody within 12 m is somewhere else (the crowd's own list: they stroll on from there). */
    const alone = () => g(`(() => { const f = ctx.foot.pos; for (const p of ctx.homes.debug.CR.peds || []) if (p.x != null && Math.hypot(p.x - f.x, p.z - f.z) < 12) { p.x += 60; } return true; })()`);
    const shown = txt => g(`[...document.querySelectorAll(".fbub")].some(b => !b.classList.contains("calm-off") && b.textContent.toLowerCase().includes(${JSON.stringify(txt.toLowerCase())}))`);

    await step("the hand chip", async () => {
      await g(`(${D}.clear(), true)`); await t.frames(8);
      t.check("nothing carried: no chip", (await g(`${D}.chip()`)) === "");
      await g(`(${I}.add("pan", null, false), ${I}.add("chicken", null, false), true)`); await t.frames(10);
      const c = await g(`${D}.chip()`);
      t.check("carrying two: the chip shows the chicken in hand, the pan in a pocket, and what the press will do", /🐔/.test(c) && /🍳/.test(c) && /Squeak it/.test(c), c);
      await shot("1-chip");
    });

    await step("the chicken: the street turns, the block remembers, the line shows", async () => {
      await g(`(${D}.clear(), ${I}.add("chicken", null, false), true)`);
      if (!await byPed()) { t.check("a neighbour to see it", false); return; }
      const d0 = await g(`ctx.react.debug.S.deeds.length`);
      await g(`(() => { window.__said = []; const s0 = ctx.foot.say; ctx.foot.__s0 = s0; ctx.foot.say = (o, txt, d, op) => (window.__said.push(txt), s0.call(ctx.foot, o, txt, d, op)); return true; })()`);
      const r = await g(`(() => { const r = ${I}.use(); ctx.foot.say(ctx.foot.obj, "Route 9. A parking lot. Shocking."); return r; })()`);      // (an idle remark of her own right behind it — the town's do that: rationed, so it must not take her answer down)
      const line = await g(`(ctx.foot.say = ctx.foot.__s0, (window.__said[0] || "").replace(/\\*[^*]*\\*/g, "").replace(/^[\\s—…]+/, "").trim().slice(0, 14))`);
      await t.frames(3);
      const said = !!line && await shown(line), up = await g(`[...document.querySelectorAll(".fbub")].map(b => b.className + ": " + b.textContent)`);      // (now: four more questions to the page and its two seconds are over)
      t.check("SQUEAK", r && r.verb === "SQUEAK", JSON.stringify(r));
      t.check("…the people near her turn to look (not just a line)", (await g(`${D}.R.lastStare && ${D}.R.lastStare.n`)) > 0 && (await g(`${ped}.some(p => p.lookAtT > 0 && (p.pointT > 0 || p.waveT > 0))`)), JSON.stringify(await g(`${D}.R.lastStare`)));
      t.check("…the block remembers (a react deed)", (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1 && (await g(`ctx.react.debug.S.deeds.slice(-1)[0].k`)) === "prop:squeak");
      t.check("…her line is SHOWN (answers her press — never rationed away)", said, line + " · " + JSON.stringify(up));
      await t.frames(8); await shot("2-chicken-stare");
      await g(`${I}.use()`);
      t.check("…a second squeak the same day isn't a second deed", (await g(`ctx.react.debug.S.deeds.length`)) === d0 + 1);
    });

    await step("put away / take out", async () => {
      await g(`(${D}.clear(), ${I}.add("pan", null, false), true)`);
      const c = (await t.frames(8), await g(`${D}.chip()`));
      t.check("the pan with nothing to do here: the chip says 'Put it away'", /Put it away/.test(c), c);
      const r = await g(`${I}.use()`);
      t.check("…the press puts it away (no pan on her head)", r && r.verb === "STOW" && (await g(`${D}.worn()`)) === null && (await g(`${I}.hand`)) === null);
      await t.frames(30);
      const c2 = await g(`${D}.chip()`);
      t.check("…the chip: an empty hand, the pan in her bag, 'Take it out'", /✋/.test(c2) && /🍳/.test(c2) && /Take it out/.test(c2), c2);
      await shot("3-put-away");
      await t.tap(13); await t.frames(30);
      t.check("D-pad ↓ with an empty hand: the pan comes out", (await g(`${I}.hand`)) === "pan");
    });

    await step("a loss takes a second press", async () => {
      await g(`(${D}.clear(), ${I}.add("rugelach", null, false), ctx.G.hearts = Math.max(1, ctx.G.maxHearts - 1), true)`);
      // (alone on the street: somebody strolled past (0, 0), and with a neighbor in reach the press offers it to THEM, as it should)
      await stand(0, 0); await alone(); await t.frames(2);
      const a = await g(`${I}.use()`);
      await t.frames(8);
      t.check("rugelach when she's hurt: the first press only holds it out", a && a.verb === "ARM:EAT" && (await g(`${I}.bag`)).length === 1, JSON.stringify(a));
      t.check("…the chip says 'again: Eat it'", /again: Eat it/.test(await g(`${D}.chip()`)), await g(`${D}.chip()`));
      await shot("4-again");
      const b = await g(`${I}.use()`);
      t.check("…the second eats it", b && b.verb === "EAT" && (await g(`${I}.bag`)).length === 0, JSON.stringify(b));
      await g(`(${D}.clear(), ${I}.add("balloon", null, false), true)`);
      const c = await g(`${I}.use()`), d = await g(`${I}.use()`);
      t.check("the water balloon with nobody near: thrown (a splash), not the chicken's squeak", c && c.verb === "ARM:THROW" && d && d.verb === "THROW" && (await g(`${D}.R.lastAct`)) === "SPLOOSH", JSON.stringify([c, d]));
    });

    await step("lines that were wrong", async () => {
      await g(`(${D}.clear(), ${I}.add("rollingpin", null, false), true)`);
      await g(`(() => { const p = ctx.foot.pos; return ctx.foot.startChase({ x: p.x + 2, z: p.z + 1.5 }); })()`);
      await t.until(`!!__lulu3d.ctx.foot.debug.F.chase`, "a cop chasing her", 10000);
      await g(`(() => { const F = ctx.foot.debug.F; F.chase.p.obj.position.set(ctx.foot.pos.x + 2, 0, ctx.foot.pos.z + 1); window.__said = []; const s0 = ctx.foot.say; ctx.foot.__s0 = s0; ctx.foot.say = (o, txt, d, op) => (window.__said.push(txt), s0.call(ctx.foot, o, txt, d, op)); return true; })()`);
      const r = await g(`${I}.use()`);
      const said = await g(`window.__said.join(" / ")`);
      t.check("the rolling pin on a cop: its own line (not 'a FRYING PAN')", r && r.verb === "BONK" && !/FRYING PAN/.test(said) && /ROLLING PIN|rolling pin/.test(said), said);
      await g(`(${D}.clear(), ${I}.add("kugel", null, false), ctx.G.hearts = Math.max(1, ctx.G.maxHearts - 1), true)`);
      const k = await g(`${I}.use()`);
      t.check("food with a cop on her tail: set down for him (not eaten, even when she's hurt)", k && k.verb === "DROP", JSON.stringify(k));
      await g(`(() => { ctx.foot.say = ctx.foot.__s0; const F = ctx.foot.debug.F; if (F && F.chase) { ctx.scene.remove(F.chase.p.obj); F.chase = null; } return true; })()`);
      t.check("the black hat has no WEAR (worn with respect or not at all)", !(await g(`${D}.ITEMS.hat.verbs.includes("WEAR")`)) && !(await g(`${D}.ITEMS.hat.car`)));
      t.check("challah is never dropped or thrown", !(await g(`${D}.ITEMS.challah.verbs.includes("DROP") || ${D}.ITEMS.challah.car === "TOSS" || ${D}.CONTEXTS.some(r => r.items.includes("challah") && r.fx === "CRUMBS")`)));
      t.check("no pepper gag in shul", !(await g(`${D}.CONTEXTS.some(r => r.where === "room:shul" && r.items.includes("pepper"))`)));
      t.check("every context row says what it will do (a label)", await g(`${D}.CONTEXTS.every(r => r.label)`));
    });

    await step("full + evidence", async () => {
      await g(`(${D}.clear(), ${I}.add("pan", "x", true), ${I}.add("broom", null, false), ${I}.add("trophy", "y", true), true)`);
      const ok = await g(`${I}.add("pillow", null, true)`);
      t.check("a 4th thing is refused (out loud) — nothing she had is lost", ok === false && (await g(`${I}.bag.map(x => x.id).join()`)) === "pan,broom,trophy");
      await g(`(L3.emit("law:arrest", { charges: [] }), true)`);
      t.check("arrested: the stolen things go into evidence, her own broom stays", (await g(`${I}.bag.map(x => x.id).join()`)) === "broom");
    });

    await step("portrait", async () => {
      await g(`(${D}.clear(), ${I}.add("pan", null, false), ${I}.add("chicken", null, false), true)`);
      await page.setViewportSize({ width: 390, height: 844 }); await t.frames(20);
      t.check("portrait: the chip is on screen", await g(`(() => { const e = document.getElementById("hiChip"); if (!e || e.style.display === "none") return false; const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight && r.width > 40; })()`));
      await shot("5-portrait");
      await page.setViewportSize({ width: 844, height: 390 });
    });
  },
};
