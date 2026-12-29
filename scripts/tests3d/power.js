// 🎩 features/power — WEALTH BECOMES POWER (roadmap 58, ci/power), in the browser, in Midwood on foot:
//   STANDING  her rung from what she owns (forced facts), the 📱 row (her rung + the two things that move it most)
//   MAYOR     rung 3: the Mayor's office is a contact; a permit waved through once; the second favour that week: "next week"
//   CAPTAIN   rung 2: a second petty strike → the captain's warning, twice a real week, then the normal chase rule
//   PLAQUES   the plaques stand by their doors (Midwood's), ✋ at one → the menu; the dedication card: the filter refuses
//             a bad text in its own words, a good one is drawn live; sponsor → the coins leave, the dinner (the speech, the
//             journal), the plaque spelt wrong the first day, right the next; 🚩 a friend's plaque → the safe name
//   ENVELOPES the aide's variance (the row says its odds; tap 1 asks, tap 2 hands it over), the paper a played day later:
//             the permit pulled, a charge on her file, the scandal, the street talks — nothing refunded; a fixed ticket
//             that stays quiet; the inspector's donation on her list
//   DRIVER    hired for a week (900 up front), a ping in town → the Town Car's card → she's at the door
//   JET       not at JFK / no passport / a charge on file → plain lines; a charter (6,000) → wheels up → Israel
//   OFF       the switch off: no contact, no row, no plaques, no captain
//   LOOK      the plaque in the world + the dedication card + the journal, wide AND upright AND sideways
const W = require("../lib/qawatch.js");

module.exports = {
  name: "power",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,life,law,cityhall,cameras,phone,community,places,foot,realestate,connect,seasons,lanes,shul,storefronts,pins,abroad,interiors,power&power=1",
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
      await t.L(`import("./js/core/save.js").then(m => { if (m.wallet.coins < 2000) m.wallet.add(2000); return true; })`);
      const cm = await coins();
      const l2 = await g(`ctx.power.mayor("ribbon")`);
      // (ci/limits: no "next week" wall — a second favour this week costs a donation to the re-election fund, a pure sink)
      t.check(`the second favour this week: the re-election fund (250): "${String(l2).slice(0, 50)}…"`, /re-election fund/i.test(l2) && cm - await coins() === 250 && await g(`ctx.power.mayorLeft()`) === 0);
      await g(`(window.__pc += 7 * 86400000 + 1000, true)`);
      t.check("a real week later: one again", await g(`ctx.power.mayorLeft()`) === 1);
      await g(`(${D}.FORCE.holy = true, true)`);
      t.check("on Shabbos the office is closed (no favour asked)", /Shabbos/.test(await g(`ctx.power.mayor("ribbon")`)) && await g(`ctx.power.mayorLeft()`) === 1);
      await g(`(${D}.FORCE.holy = false, true)`);
    });

    // ════ the captain ════
    await step("captain", async () => {
      await g(`(${D}.FORCE.roll = 0.9, true)`);       // (ci/limits: past the two, his odds halve — a roll of 0.9 is a no)
      const a = await g(`ctx.power.pass("SPEEDING")`), b = await g(`ctx.power.pass("SPEEDING")`), c = await g(`ctx.power.pass("SPEEDING")`);
      await g(`(${D}.FORCE.roll = 0.1, true)`);
      const c2 = await g(`ctx.power.pass("SPEEDING")`);
      await g(`(${D}.FORCE.roll = null, true)`);
      t.check("the captain: two warnings a week, then maybe (½, ¼…) — a no is the normal rule, a yes is his sigh", !!a && !!b && c === "" && /AGAIN|full-time/.test(c2 || ""), JSON.stringify({ c, c2 }));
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
      // the look pass: the ✓ button is ON the screen (no scrolling) upright, sideways and on the TV
      const okIn = async (W, Hh, name) => {
        const r = await t.L(`(() => { const b = document.getElementById("pqUse").getBoundingClientRect(), c = document.getElementById("pqPrev").getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), pw: Math.round(c.width), ph: Math.round(c.height) }; })()`);
        t.check(`${name}: "Put it on the plaque" is on the screen without scrolling (${JSON.stringify(r)} in ${W}×${Hh})`, r.t >= 0 && r.b <= Hh && r.l >= 0 && r.r <= W && r.ph >= 60);
      };
      await okIn(390, 844, "upright");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); await t.shot("power-card-sideways");
      await okIn(844, 390, "sideways");
      await t.page.setViewportSize({ width: 1920, height: 1080 }); await t.L(`document.body.classList.add("tv")`); await t.frames(10); await t.shot("power-card-tv");
      await okIn(1920, 1080, "TV");
      await t.L(`document.body.classList.remove("tv")`);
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
      // the look pass: from the sidewalk, and from a car going by on the street (driver's eye height, ~12 m off)
      await standAt(target, 1.0, 6.0); await t.frames(4);
      await lookAt("power-plaque-sidewalk", target, 5.5, 1.6, -2.5);
      await lookAt("power-plaque-from-car", target, 11, 1.25, 5);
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
    // ════ LANDING 3a: the envelopes ════
    const DL = `ctx.power.deals`;
    await step("envelopes", async () => {
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0 }), window.__pc += 8 * 86400000, true)`);
      await g(`(ctx.cityhall.permits.need("door", "test-home-2"), true)`);
      const of = await g(`${DL}.offers("mayor")`);
      const v = of.find(o => o.kind === "variance");
      t.check(`the mayor's aide offers a variance, its odds on the row ("${v && v.sub}")`, !!v && v.ok && /1 in 3 you get caught/.test(v.sub) && v.price === 300);
      t.check("the inspector's donation says its odds too", await g(`ctx.power.risk("inspector")`) === "1 in 5 you get caught");
      // the card, as she sees it (📞 Contacts › the Mayor's office)
      await g(`(ctx.phone.openPhone("community", { org: "ct:mayor" }), true)`); await t.frames(12);
      t.check("📞 the Mayor's office shows the envelope row", await t.L(`!!document.querySelector("[data-deal=variance]")`));
      await t.L(`document.querySelector("[data-deal=variance]").click()`); await t.frames(6);
      t.check("the first tap only ASKS (the price + the odds in his words) — nothing spent", /re-election fund/.test(await t.L(`(document.getElementById("pwSaid") || {}).textContent || ""`)));
      await t.shot("power-envelope-ask");
      const c0 = await coins();
      await g(`(${DL}.DX.force = { r1: 0, r2: 0 }, true)`);           // (this one comes out)
      await t.L(`document.querySelector("[data-deal=variance]").click()`); await t.frames(6);
      const c1 = await coins();
      t.check(`the second tap hands it over: −300 (${c0} → ${c1}), the permit GRANTED tonight`, c0 - c1 === 300 && await g(`ctx.cityhall.permits.has(null, "door")`));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      // (ci/freedom, golden rule 14: a second one the same week isn't a lock any more — it's worse odds, on the row)
      const v2 = (await g(`${DL}.offers("mayor")`)).find(o => o.kind === "variance");
      t.check(`a second variance the same week: no lock — worse odds on the row ("${v2 && v2.sub}")`, !!v2 && /1 in 2 you get caught/.test(v2.sub) && /twice in a week/.test(v2.sub) && !/Not again this week/.test(v2.why || ""));
      // the paper, a played day later
      const w0 = await g(`ctx.law.warrants.length`);
      await g(`(${D}.newDay("t-day-1"), true)`);
      const ex = await g(`${DL}.DX.log.slice(-1)[0] || null`);
      t.check(`it came out: the paper (${ex && ex.msg.slice(0, 60)}…)`, !!ex && ex.kind === "variance" && /Midwood Shmooze|PERMIT GRANTED WITH NO FORMS/.test(ex.msg) && await g(`ctx.phone.inbox.msgs.some(m => /PERMIT GRANTED WITH NO FORMS/.test(m.msg || m.text || ""))`));
      t.check("…the favour is undone (the permit's open again)", ex && ex.undone && await g(`ctx.cityhall.permits.open().some(p => p.kind === "door")`) && !await g(`ctx.cityhall.permits.has(null, "door")`));
      t.check(`…a charge on her file for the court (${w0} → ${await g(`ctx.law.warrants.length`)})`, await g(`ctx.law.warrants.some(w => /ZONING VARIANCE/.test(w))`));
      t.check("…the standing drops (the scandal is what pulls her down) and the street talks", await g(`ctx.power.standing().top.some(p => p.id === "scandal")`) && await g(`${DL}.gossiping()`));
      t.check("…and nothing came back (coins the same)", await coins() === c1);
      // the street, while the paper's fresh — even a Nobody is talked about
      await g(`(${D}.facts({ net: 0, spent: 0, homes: 0, cars: 0, days: 0, shops: 0 }), true)`);
      t.check("a Nobody in the paper is still talked about", await g(`${DL}.gossiping()`));
      // (the judge cleared her file; the scandal faded)
      await t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.wanted = []; }), true))`);
      await g(`(${D}.facts({ net: 30000, spent: 40000, homes: 2, cars: 3, days: 12, shops: 0 }), ${D}.S.scandal = -1, ${D}.S.story = null, true)`);
      // a fixed ticket that never comes out (cameras stubbed: power's wiring, not the camera's ladder)
      await g(`(window.__cam = ctx.cameras, window.__unl = null, ctx.cameras = Object.assign(Object.create(window.__cam), { tickets: () => window.__tk ? [] : [{ id: 77, stage: "late", owed: 300 }], lose: () => (window.__tk = 1, 300), unlose: id => (window.__unl = id, 300) }), true)`);
      const tk = (await g(`${DL}.offers("captain")`)).find(o => o.kind === "ticket");
      t.check(`📞 Captain Ostrow: fix a 300-coin ticket for an envelope of ${tk && tk.price} (${tk && tk.sub})`, tk && tk.ok && tk.price === 120 && /1 in 4/.test(tk.sub));
      await g(`(${DL}.DX.force = { r1: 0.99, r2: 0 }, true)`);
      const c2 = await coins();
      t.check("handed over: the ticket's gone", /So's the ticket/.test(await g(`${DL}.deal("ticket")`)) && c2 - await coins() === 120);
      for (let i = 2; i < 8; i++) await g(`(${D}.newDay("t-day-${i}"), true)`);
      t.check("five quiet played days later: safe for good (never un-lost)", await g(`window.__unl === null && ${DL}.list().filter(d => d.kind === "ticket").every(d => d.done && !d.found)`));
      await g(`(ctx.cameras = window.__cam, true)`);
      // the inspector's own donation carries the risk
      await g(`(${DL}.DX.force = { r1: 0.99, r2: 0 }, true)`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("cityhall:corrupt", { who: "pinchas", act: "donation", n: 25 }), true))`);
      t.check("the inspector's donation is on her list of envelopes", await g(`${DL}.list().some(d => d.kind === "inspector")`));
      // 🗝️ ci/freedom: a NOBODY can call both — the same envelope, worse odds, and they say who she is to them
      await g(`(${D}.facts({ net: 0, spent: 0, homes: 0, cars: 0, days: 0, shops: 0 }), ${D}.S.deals = [], true)`);
      await g(`(ctx.cityhall.permits.need("door", "test-home-9"), true)`);
      const vn = (await g(`${DL}.offers("mayor")`)).find(o => o.kind === "variance");
      t.check(`a Nobody (rung ${await g(`ctx.power.rung`)}): the mayor's aide still takes an envelope — "${vn && vn.sub}"`, await g(`ctx.power.rung`) < 3 && !!vn && vn.ok && vn.price === 300 && /1 in 2 you get caught/.test(vn.sub) && /don't know you/.test(vn.sub));
      await g(`(ctx.phone.openPhone("community", { org: "ct:mayor" }), true)`); await t.frames(12);
      const card = await t.L(`(document.querySelector(".lp-note") || {}).textContent || ""`);
      t.check(`📞 the Mayor's office answers a Nobody: the aide, not the mayor's favours ("${card.slice(0, 70)}…")`, /AIDE/.test(card) && await t.L(`!!document.querySelector("[data-deal=variance]") && !document.querySelector("[data-fav]")`));
      await t.shot("power-nobody-aide");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      t.check("…and the precinct picks up for her too (Captain Ostrow, worse odds)", await g(`ctx.power.risk("ticket")`) === "1 in 2 you get caught");
    });

    // ════ LANDING 3b: the driver ════
    await step("driver", async () => {
      await g(`(${D}.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }), true)`);
      t.check("rung 4+: Shmuel is a contact", await g(`ctx.power.rung`) >= 4);
      t.check("before he's hired, no rides", await g(`ctx.power.jet.ride()`) === "");
      const c0 = await coins();
      t.check("hire him: a real week up front", /yours for the week/.test(await g(`ctx.power.jet.hire()`)) && c0 - await coins() === 900 && await g(`ctx.power.jet.hired()`));
      t.check("no ping yet: he says so", /Ping a place/.test(await g(`ctx.power.jet.ride()`)));
      const pid = await g(`(() => { const me = ctx.foot.pos; for (const p of ctx.pins.list()) { if (p.town !== "midwood") continue; const a = ctx.pins.target(p.id); if (a && a.kind === "at" && Math.hypot(a.x - me.x, a.z - me.z) > 60) return p.id; } return null; })()`);
      if (!pid) { t.check("a Midwood place to ping", false); return; }
      await g(`(ctx.pins.ping(${JSON.stringify(pid)}), true)`);
      const at = await g(`ctx.pins.target(${JSON.stringify(pid)})`);
      const r = await g(`ctx.power.jet.ride()`);
      await t.frames(3); await t.shot("power-driver");
      await t.until(`!document.querySelector(".pw-ride") && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "the ride", 8000);
      const p = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`);
      t.check(`Shmuel drives her to ${pid}: she's at the door (${Math.round(Math.hypot(p.x - at.x, p.z - at.z))} m)`, r === "" && Math.hypot(p.x - at.x, p.z - at.z) < 4);
      await g(`(ctx.pins.clear(), true)`);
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
    // ════ LANDING 3b: the jet (the documents still stand) ════
    await step("jet", async () => {
      await g(`(${D}.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }), ctx.power.jet.JX.force.jfk = false, true)`);
      const hasAbroad = await g(`!!(ctx.abroad && ctx.abroad.debug)`);
      if (!hasAbroad) { t.check("the abroad feature is there", false); return; }
      await g(`(ctx.abroad.debug.on(true), ctx.abroad.debug.reset(), true)`);
      t.check("away from JFK: Captain Bracha says where the jet is", /at JFK/.test(await g(`ctx.power.jet.flyWhy("out")`)));
      await g(`(ctx.power.jet.JX.force.jfk = true, true)`);
      t.check("no passport: the jet can't fly her either", /Passport first/.test(await g(`ctx.power.jet.flyWhy("out")`)));
      await g(`(ctx.abroad.debug.passport(), ctx.law.addWarrant("SPEEDING"), true)`);
      t.check("a charge on her file: Officer Gluckstern at the private gate", /Gluckstern/.test(await g(`ctx.power.jet.flyWhy("out")`)));
      await t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.wanted = []; }), true))`);
      t.check("clean file + a passport: ready", await g(`ctx.power.jet.flyWhy("out")`) === "");
      const rows = await g(`ctx.power.jet.jetRows().map(r => r.id)`);
      t.check(`without a jet: charter or buy (${rows.join(", ")})`, rows.join() === "charter,buy");
      await g(`(ctx.phone.openPhone("community", { org: "ct:jet" }), true)`); await t.frames(10);
      await t.shot("power-jet-card"); await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      const c0 = await coins();
      const r = await g(`ctx.power.jet.fly("charter")`);
      await t.frames(2); await t.shot("power-jet-wheelsup");
      t.check(`a charter: −6,000 (${c0} → ${await coins()}) and wheels up`, r === "" && c0 - await coins() === 6000);
      t.check("…aboard N-LULU's cabin (landing 4: powerjet.js walks it from the apron)", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.def.id === "powerJet"`, "the cabin", 20000));
      // (the flight, the captain's line — tapped through as a player would)
      let landed = false;
      // (…and up the jet bridge at Ben Gurion — abroad's one entry, way off — the stick held: she walks it herself)
      let tube = false;
      for (let k = 0; k < 200 && !landed; k++) {
        landed = await g(`!!(ctx.region && ctx.region.abroad) && !(ctx.state === "interior" && window.__interiors && __interiors.room && ["tkaBridge", "powerJet"].includes(__interiors.room.def.id))`);
        if (landed) break;
        const inTube = await g(`ctx.state === "interior" && !!window.__interiors && !!__interiors.room && __interiors.room.def.id === "tkaBridge"`);
        if (inTube !== tube) { tube = inTube; await t.stick(0, tube ? -1 : 0); }
        if ((await dlg()).open) { await t.frames(12); await t.tap(0); }
        await t.frames(10);
      }
      if (tube) await t.stick(0, 0);
      t.check("…she lands in Israel (ctx.region il, Ben Gurion)", landed || await t.until(`__lulu3d.ctx.region && __lulu3d.ctx.region.abroad`, "landed", 20000));
      t.check("abroad: the jet home, the plaques' 📱 row hidden", (await g(`ctx.power.jet.jetRows().map(r => r.id)`)).join() === "charter");
    });
    await step("the switch off", async () => {
      await g(`(${D}.on(false), ctx.power.plaques.refresh(), true)`);
      t.check("switch off: no plaques, no standing, no captain, no mayor", await g(`ctx.power.plaques.built.length === 0 && ctx.power.standing() === null && ctx.power.pass("X") === "" && ctx.power.mayor("ribbon") === "" && !ctx.power.on`));
      await g(`(${D}.on(true), true)`);
    });
  },
};
