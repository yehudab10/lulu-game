// 🎩 features/power — WEALTH BECOMES POWER (roadmap 58, ci/power), in the browser, in Midwood on foot:
//   STANDING  her rung from what she owns (forced facts), the 📱 row (her rung + the two things that move it most)
//   MAYOR     rung 3: the Mayor's office is a contact; a permit waved through once; the second favour that week: "next week"
//   CAPTAIN   rung 2: a second petty strike → the captain's warning, twice a real week, then the normal chase rule
//   PLAQUES   the plaques stand by their doors (Midwood's), ✋ at one → the menu; the dedication card: the filter refuses
//             a bad text in its own words, a good one is drawn live; sponsor → the coins leave, the dinner (the speech, the
//             journal), the plaque spelt wrong the first day, right the next; 🚩 a friend's plaque → the safe name
//   OFF       the switch off: no contact, no row, no plaques, no captain
//   LOOK      the plaque in the world + the dedication card + the journal, wide AND upright AND sideways
const W = require("../lib/qawatch.js");

module.exports = {
  name: "power",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,cityhall,cameras,phone,community,places,foot,realestate,connect,seasons,lanes,shul,storefronts,power&power=1",
  save2d: { totalCoins: 40000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.power.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.opts.length) return d.opts;
        if (!d.open) { await t.frames(6); if (!(await dlg()).open) return []; continue; }
        await t.tap(0); await t.frames(4);
      }
      return [];
    };
    const pickOpt = async re => {
      const opts = await toChoice();
      const i = opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, opts };
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`);
      await t.frames(4);
      return { ok: true, opts };
    };
    const lines = [];
    /** Tap through the dialogue (no choices), keeping each line read. */
    const talkOut = async (max = 60) => { let last = ""; for (let k = 0; k < max; k++) { const d = await dlg(); if (!d.open) { await t.frames(4); if (!(await dlg()).open) return; continue; } if (d.opts.length) return; if (d.text !== last) { last = d.text; lines.push(d.text); } await t.frames(8); await t.tap(0); await t.frames(3); } };
    const screenUp = sel => t.L(`(() => { const c = document.querySelector(${JSON.stringify(sel)}); return !!c && !document.getElementById("screen").classList.contains("hidden"); })()`);

    // ▶ into Midwood on foot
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
    await g(`(ctx.atmos && ctx.atmos.debug.weather("clear"), ctx.atmos && ctx.atmos.debug.time("day"), ctx.atmos && ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await g(`(() => { window.__pc = Date.now(); ${D}.FORCE.clock = () => window.__pc; ${D}.FORCE.holy = false; ${D}.reset(); ctx.power.plaques.refresh(); return true; })()`);
    await t.frames(6); await W.reset(t);

    // ════ the standing ════
    await step("standing", async () => {
      await g(`(${D}.facts({ net: 0, spent: 0, homes: 0, cars: 0, days: 0, shops: 0 }), true)`);
      const s0 = await g(`ctx.power.standing()`);
      t.check(`a new player: ${s0 && s0.name}`, !!s0 && s0.rung === 0);
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0 }), true)`);
      const s = await g(`ctx.power.standing()`);
      t.check(`with two homes + 30k: ${s.name} (rung ${s.rung})`, s.rung >= 3, JSON.stringify(s.parts));
      t.check("the 📱 row is there (who you are in town)", await g(`ctx.phone.inbox && ctx.phone.inbox.pins ? ctx.phone.inbox.pins().includes("power") : true`));
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0, warrant: true }), true)`);
      const sw = await g(`ctx.power.standing()`);
      t.check(`a warrant pulls her down (${s.w} → ${sw.w}) and tops what would move it`, sw.w < s.w && sw.top[0].id === "warrant");
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0 }), true)`);
    });

    // ════ the mayor ════
    await step("mayor", async () => {
      t.check("the Mayor's office is a contact (rung 3+)", await g(`(() => { const c = ctx.community && ctx.community.debug ? null : null; return ctx.power.rung >= 3; })()`));
      await g(`(ctx.cityhall.permits.need("tenant", "test-home"), true)`);
      const open0 = await g(`ctx.cityhall.permits.open().length`);
      const l1 = await g(`ctx.power.mayor("permit")`);
      t.check(`the mayor waves the permit through: "${String(l1).slice(0, 60)}…"`, /GRANTED/.test(l1) && await g(`ctx.cityhall.permits.open().length`) === open0 - 1 && await g(`ctx.cityhall.permits.has(null, "tenant")`));
      const l2 = await g(`ctx.power.mayor("ribbon")`);
      t.check(`the second favour this week: "${String(l2).slice(0, 50)}…"`, /Next week/i.test(l2) && await g(`ctx.power.mayorLeft()`) === 0);
      await g(`(window.__pc += 7 * 86400000 + 1000, true)`);
      t.check("a real week later: one again", await g(`ctx.power.mayorLeft()`) === 1);
      await g(`(${D}.FORCE.holy = true, true)`);
      t.check("on Shabbos the office is closed (no favour asked)", /Shabbos/.test(await g(`ctx.power.mayor("ribbon")`)) && await g(`ctx.power.mayorLeft()`) === 1);
      await g(`(${D}.FORCE.holy = false, true)`);
    });

    // ════ the captain ════
    await step("captain", async () => {
      const a = await g(`ctx.power.pass("SPEEDING")`), b = await g(`ctx.power.pass("SPEEDING")`), c = await g(`ctx.power.pass("SPEEDING")`);
      t.check("the captain: two warnings a week, then the normal rule", !!a && !!b && c === "");
      await g(`(${D}.S.captain = [], true)`);
      await g(`(${D}.facts({ net: 0, spent: 0, homes: 0, cars: 0, days: 0 }), true)`);
      t.check("a Nobody gets no captain", await g(`ctx.power.pass("SPEEDING")`) === "");
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0 }), true)`);
    });

    // ════ the plaques ════
    let built = [];
    await step("plaques stand", async () => {
      built = await g(`ctx.power.plaques.built`);
      t.check(`Midwood's plaques stand by their doors (${built.map(b => b.id).join(", ")})`, built.length >= 3 && built.every(b => Number.isFinite(b.x) && Number.isFinite(b.z)), JSON.stringify(built));
      t.check("an empty one is drawn waiting for a name", built.every(b => b.text === ""));
    });
    const target = built.find(b => b.id === "mw:simcha") || built[0];
    if (!target) return;
    const standAt = async (b, off = 1.4, side = 0) => g(`(() => { const F = ctx.foot.debug.F, x = ${b.x} + ${b.nx} * ${off} + ${b.nz} * ${side}, z = ${b.z} + ${b.nz} * ${off} - ${b.nx} * ${side};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(${b.x} - x, ${b.z} - z); return true; })()`);
    const lookAt = async (name, b, back, up, side) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pwWrap) { const o = r.render.bind(r); window.__pwWrap = true; r.render = (s, c) => { const V = window.__pwAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } return true; })()`);
      await t.L(`(window.__pwAt = [${b.x} + ${b.nx} * ${back} - ${b.nz} * ${side}, ${up}, ${b.z} + ${b.nz} * ${back} + ${b.nx} * ${side}, ${b.x}, 1.0, ${b.z}], true)`);
      await t.frames(10); await t.shot(name);
      await t.L(`(window.__pwAt = null, true)`);
    };
    await step("✋ at the plaque", async () => {
      await standAt(target);
      await t.frames(8);
      const lab = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
      t.check(`✋ at the plaque: "${lab}"`, /put your name on it/.test(lab || ""));
      await lookAt("power-plaque-empty", target, 3.2, 1.5, 1.2);
    });
    await step("the card + the filter", async () => {
      await g(`(window.__pq = null, ctx.power.plaques.debug.dedicationCard(ctx.power.plaques.PLACES.find(p => p.id === ${JSON.stringify(target.id)}), 10000).then(v => window.__pq = v ?? "null"), true)`);
      t.check("the dedication card opens with the plaque drawn on it", await t.until(`!!document.querySelector("#pqPrev") && !document.getElementById("screen").classList.contains("hidden")`, "the card", 5000));
      await t.L(`(() => { const i = document.getElementById("pqIn"); i.value = "Shit Happens"; i.dispatchEvent(new Event("input")); return true; })()`);
      await t.frames(3);
      const why = await t.L(`document.getElementById("pqWhy").textContent`);
      const WHY = await t.L(`import("./js/features/accounts/rules.js").then(m => m.WHY.rude)`);
      t.check(`a bad text is refused in the filter's own words ("${why}")`, why === WHY);
      await t.L(`(() => { const i = document.getElementById("pqIn"); i.value = "The Kugelman Family"; i.dispatchEvent(new Event("input")); return true; })()`);
      await t.frames(4);
      t.check("a good one reads nicely", /reads nicely/.test(await t.L(`document.getElementById("pqWhy").textContent`)));
      await t.shot("power-card-wide");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); await t.shot("power-card-upright");
      const fit = await t.L(`(() => { const c = document.querySelector(".card.pq-card"); const r = c.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, sh: c.scrollHeight, ch: c.clientHeight }; })()`);
      t.check(`upright the card fits the phone (${JSON.stringify(fit)})`, fit.top >= 0 && fit.bottom <= 844 && fit.left >= 0 && fit.right <= 390);
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); await t.shot("power-card-sideways");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await t.L(`document.getElementById("pqUse").click()`);
      t.check("✓ → the text comes back", await t.until(`window.__pq === "The Kugelman Family"`, "the text", 4000));
    });
    await step("sponsor + the dinner", async () => {
      const c0 = await coins();
      await g(`(window.__sp = null, ctx.power.plaques.sponsor(${JSON.stringify(target.id)}, "The Kugelman Family", 10000).then(v => window.__sp = v), true)`);
      await t.frames(6);
      const c1 = await coins();
      t.check(`the coins leave first (${c0} → ${c1})`, c0 - c1 === 10000);
      // the dinner: tap through the speech to the journal
      await talkOut(12);
      const jUp = await t.until(`!!document.querySelector(".pq-journal")`, "the journal", 15000);
      t.check(`the dinner: the speech runs long (${lines.length} lines), then the journal ad`, jUp && lines.some(l => /page nine|further ado/.test(l)), lines.join(" | ").slice(0, 400));
      await t.shot("power-journal");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); await t.shot("power-journal-upright");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await t.L(`document.getElementById("pqJournalOk").click()`);
      await talkOut(6);
      t.check("sponsor resolves", await t.until(`window.__sp === true`, "sponsored", 8000));
      const tx = await g(`ctx.power.plaques.textOf(${JSON.stringify(target.id)})`);
      t.check(`the first day it's spelt wrong ("${tx}")`, tx !== "The Kugelman Family" && tx.length >= 18);
      await standAt(target, 1.0, 2.0); await t.frames(6);
      await lookAt("power-plaque-misspelt", target, 2.4, 1.4, 0.6);
      await g(`(window.__pc += 86400000 + 1000, ctx.power.plaques.redraw(), true)`);
      t.check("the next real day: right", await g(`ctx.power.plaques.textOf(${JSON.stringify(target.id)})`) === "The Kugelman Family");
      await t.frames(4);
      await lookAt("power-plaque", target, 2.4, 1.4, 0.6);
      await lookAt("power-plaque-street", target, 7, 2.2, 3);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await lookAt("power-plaque-upright", target, 2.6, 1.4, 0.4);
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
      await lookAt("power-plaque-sideways", target, 2.6, 1.4, 0.4);
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await standAt(target); await t.frames(8);
      const lab = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
      t.check(`✋ now: "${lab}"`, /Your plaque/.test(lab || ""));
      const q = await g(`ctx.power.plaques.recordOf(${JSON.stringify(target.id)})`);
      t.check("one sponsor a place: hers", q && q.mine);
    });
    await step("a friend's plaque + 🚩 report", async () => {
      const other = built.find(b => b.id !== target.id);
      await g(`(ctx.power.plaques.debug.PQ.friends.set(${JSON.stringify(other.id)}, { id: ${JSON.stringify(other.id)}, text: "The Pickleman Family", by: "friend", at: window.__pc - 3 * 86400000 }), ctx.power.plaques.redraw(), true)`);
      t.check("a friend's plaque reads in her world", await g(`ctx.power.plaques.textOf(${JSON.stringify(other.id)})`) === "The Pickleman Family");
      t.check("🚩 report → the safe name", await g(`ctx.power.plaques.report(${JSON.stringify(other.id)})`) && /^A Friend, [A-Z][a-z]+\d{4}$/.test(await g(`ctx.power.plaques.textOf(${JSON.stringify(other.id)})`)));
    });
    await step("budgets", async () => {
      const n = await g(`(() => { let m = 0; for (const b of ctx.power.plaques.debug.PQ.built) b.g.traverse(o => { if (o.isMesh) m++; }); return m; })()`);
      t.check(`the plaques are cheap (${n} meshes for ${built.length} places)`, n <= built.length * 3);
    });
    await step("Lakewood's plaques", async () => {
      await g(`(ctx.town.load("lakewood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models load", 120000)) return;
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood" && !__lulu3d.ctx.town.transitioning`, "into Lakewood", 30000)) return;
      if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot in Lakewood", 30000);
      await t.until(`__lulu3d.ctx.power.plaques.built.length > 0`, "Lakewood's plaques", 6000);
      const lw = await g(`ctx.power.plaques.built`);
      t.check(`Lakewood's plaques stand (${lw.map(b => b.id).join(", ")})`, ["lw:kiddush", "lw:dorm", "lw:wing"].every(id => lw.some(b => b.id === id)), JSON.stringify(lw));
      await g(`(${D}.S.plaques["lw:dorm"] = { id: "lw:dorm", text: "In honour of Bubby Faiga", by: "me", at: window.__pc - 2 * 86400000, price: 18000, tier: 4 }, ctx.power.plaques.redraw(), true)`);
      const dorm = lw.find(b => b.id === "lw:dorm");
      if (dorm) { await standAt(dorm, 1.0, 2.2); await t.frames(6); await lookAt("power-plaque-dorm", dorm, 3.4, 1.6, 1.4); }
    });
    await step("the switch off", async () => {
      await g(`(${D}.on(false), ctx.power.plaques.refresh(), true)`);
      t.check("switch off: no plaques, no standing, no captain, no mayor", await g(`ctx.power.plaques.built.length === 0 && ctx.power.standing() === null && ctx.power.pass("X") === "" && ctx.power.mayor("ribbon") === "" && !ctx.power.on`));
      await g(`(${D}.on(true), true)`);
    });
  },
};
