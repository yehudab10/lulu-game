// 3D smoke: features/phonestore, the Bureau — 🕴️ THE BUREAU OF BEEPS (roadmap 59 stage 3; the plan: 3d/docs/next/ci-phonestore.md
// › 15 + 15.7, its edge cases › 16 B1–B24; the pure rules run in Node too). In Midwood, on foot, a phone upright (390 × 844)
// then sideways, the knock's questions answered with a PAD only:
//   B22 a broken case file → step 0, no error · B16 Dina's mode: nothing
//   B1  a clean record (0 → 19): never a case · B2 already "Most wanted" (30) in an old save: nothing till 6 NEW points
//   B3  crossing the line: ONE kept "Unknown" 💬 row, no pop-up · B14 Shabbos: nothing moves (no van a day later)
//   B4  a real day later: the van at a kerb near her house (its sign, an agent); ✋ the window = a florist line; it spots her
//   B20 the 7 Pro Max Ultra's radar glows for it (a Mini's doesn't) · B18 a friend can see it (showMine, no extra messages)
//   B6  at home at 10 → nothing; at 6 → the knock; she's ASKED (2 answers) · B23 answered by pad
//   B7  "come quietly": the fine to the coin (20 %, −25 %), the day's hold, a short FED stay, out at her own door
//   B10 the hold: cards held a real day; her credit score untouched · B11 her car isn't impounded
//   B12 her phone, cars, homes untouched · B13 after: the case closed, the letter row, the sticker's stat; no case at +5
//   B8  "my lawyer" (sideways): law's own tiers + fee; the fine −(25 % + a quarter of the lawyer's skill), a shorter stay
//   B24 no coins, ever: a sampler in the page — the wallet only goes down
const Q = "&enable=world,town,life,law,atmos,storefronts,cityhall,phone,community,places,foot,pins,homes,seasons,abroad,phonestore,bureau,memory,react,power&phonestore=1&bureau=1";
const UP = { width: 390, height: 844 }, SIDE = { width: 844, height: 390 };
const DAY = 24 * 3600 * 1000;
module.exports = {
  name: "bureau",
  viewport: UP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = c => t.game(c);
    const D = `ctx.phonestore.debug`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const w = m.wallet; if (w.coins > ${n}) w.spend(w.coins - ${n}); else if (w.coins < ${n}) w.add(${n} - w.coins); return Math.round(w.coins); })`);
    const rows = () => t.L(`import("./js/features/phone/inbox.js").then(m => m.shown().map(x => ({ k: x.k, from: x.from, msg: x.msg })))`);
    const kase = () => g(`Object.assign({}, ${D}.bureauCase())`);
    const tick = () => g(`(${D}.bureauTick(), Object.assign({}, ${D}.bureauCase()))`);
    const force = o => g(`(Object.assign(${D}.BU.force, ${JSON.stringify(o)}), true)`);
    const dlg = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    /** Press ✕ until the dialog asks (options shown) or closes. */
    const toAsk = async (max = 12) => { for (let i = 0; i < max; i++) { if ((await opts()).length) return true; if (!await g(`!!ctx.dialogOpen`)) return false; await t.tap(0); await t.frames(4); } return false; };
    const home = () => g(`(() => { const h = ctx.town.spot("luluHome"), d = h && (h.door || h); return d ? { x: d.x, z: d.z } : null; })()`);  // (her front door)
    const standAt = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); return true; })()`);

    // ▶ PLAY: her day starts at home, on foot, in Midwood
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
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await g(`(() => { if (ctx.G) ctx.G.tutorial = false; return true; })()`);
    await force({ holy: false, hour: 12, score: 0, ahead: 0 });
    // B24's sampler: the wallet, every frame-ish — it may only ever go DOWN
    await t.L(`import("./js/core/save.js").then(m => { window.__up = 0; let last = m.wallet.coins; setInterval(() => { const c = m.wallet.coins; if (c > last + 0.5) window.__up += c - last; last = c; }, 50); return true; })`);
    let allowed = 0;            // (what the test itself puts in her pocket: the only rise B24 accepts)
    const H = await home();
    t.check("Midwood has her house (luluHome)", !!H, JSON.stringify(H));
    if (!H) return;

    // ════ B22 / B16 ════
    await step("sane", async () => {
      const r = await g(`(() => { ${D}.SV.bureau = "junk"; const a = Object.assign({}, ${D}.bureauCase()); ${D}.SV.bureau = { v: 1, step: 7, base: "x", spot: 5 }; ${D}.SV.bureau.v = 0; const b = Object.assign({}, ${D}.bureauCase()); return { a, b }; })()`);
      t.check("B22 a broken case file → step 0, no error", r.a.step === 0 && r.b.step === 0 && r.b.spot === null, JSON.stringify(r));
      const dn = await g(`(() => { const k = ctx.G.mode; ctx.G.mode = "dina"; const on = ctx.phonestore.bureauOn, s = ctx.phonestore.bureau().step; ctx.G.mode = k; return { on, s, back: ctx.phonestore.bureauOn }; })()`);
      t.check("B16 Dina's mode: the Bureau isn't there at all (and is again after)", dn.on === false && dn.s === 0 && dn.back === true, JSON.stringify(dn));
    });

    // ════ B1 / B2 / B3 ════
    await step("line", async () => {
      await g(`(${D}.SV.bureau = null, true)`); await force({ score: 0 });
      await tick(); await force({ score: 19 });
      let b = await tick();
      t.check("B1 a clean record that grows to 19: never a case", b.step === 0, JSON.stringify(b));
      await g(`(${D}.SV.bureau = null, true)`); await force({ score: 30 });
      b = await tick();
      t.check("B2 an old save already at 30 ('Most wanted'): no case, base = 30", b.step === 0 && b.base === 30, JSON.stringify(b));
      await force({ score: 35 }); b = await tick();
      t.check("B2 …5 new points: still nothing", b.step === 0, JSON.stringify(b));
      const n0 = (await rows()).filter(r => /^unknown$/.test(r.k)).length;
      await force({ score: 36 }); b = await tick();
      const r1 = (await rows()).filter(r => /^unknown$/.test(r.k));
      t.check("B3 6 new points: the line clicks (step 1)", b.step === 1, JSON.stringify(b));
      t.check("B3 …ONE kept 💬 row from 'Unknown' (\"Is this thing on?\")", r1.length === n0 + 1 && /IS THIS THING ON/.test(r1[r1.length - 1].msg), JSON.stringify(r1.slice(-1)));
      t.check("B3 …no pop-up (no dialog, no screen)", !await g(`!!ctx.dialogOpen`) && await g(`L3.state`) === "footRun");
      t.check("ctx.phonestore.bureau() says step 1 (features/purpose reads it)", (await g(`ctx.phonestore.bureau().step`)) === 1);
    });

    // ════ B14 Shabbos ════
    await step("shabbos", async () => {
      await force({ holy: true, ahead: DAY + 5000, day: "2026-12-12T10:00" });
      const b = await tick();
      t.check("B14 Shabbos: a day later nothing moves (no van, the day isn't counted)", b.step === 1 && !await g(`!!${D}.BU.van`), JSON.stringify(b));
      await force({ holy: false, day: null });
    });

    // ════ B4 the van ════
    await step("van", async () => {
      const b = await tick();
      t.check("B4 a real day later: the van (step 2)", b.step === 2, JSON.stringify(b));
      if (!await t.until(`!!__lulu3d.ctx.phonestore.debug.BU.van`, "B4 the van stands", 4000)) return;
      const v = await g(`(() => { const B = ${D}.BU, h = ctx.town.spot("luluHome"); return { d: Math.round(Math.hypot(B.spot.x - h.x, B.spot.z - h.z)), street: B.spot.street, sign: B.van.children.filter(c => c.name === "bureauLabel").length, inScene: !!B.van.parent }; })()`);
      t.check("B4 …at a kerb near her house (≤ 50 m), with its sign on both sides", v.d <= 50 && v.sign === 2 && v.inScene, JSON.stringify(v));
      await t.until(`!!__lulu3d.ctx.phonestore.debug.BU.agent`, "B4 …an agent beside it", 20000);
      // walk up to it: the ✋ window spot, the florist line
      const sp = await g(`(() => { const s = ${D}.BU.spot; return { x: s.x + Math.cos(s.h) * 2.4, z: s.z - Math.sin(s.h) * 2.4 }; })()`);
      await standAt(sp.x, sp.z); await t.frames(4);
      const p = await g(`(() => { const s = ${D}.bureauWindow.pos(); return s ? { ok: true, label: ${D}.bureauWindow.label() } : null; })()`);
      t.check("B4 ✋ the van's window is a spot by it", !!p && /WINDOW/.test(p.label), JSON.stringify(p));
      await g(`(${D}.bureauWindow.act(), true)`); await t.frames(30);
      const txt = await dlg();
      t.check("B4 …the florist line (tulips / pipes / a fern / seeds)", /tulip|pipe|fern|seed|leak/i.test(txt), txt.slice(0, 120));
      await t.shot("van-window");
      for (let i = 0; i < 6 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(4); }
      t.check("B4 …and the van has a good look at her (her look + car kept, for a disguise)", !!(await kase()).spot);
    });

    // ════ B20 / B18 ════
    await step("radar", async () => {
      const r = await g(`(() => { const S = ${D}.SV, keep = S.model, owned = S.owned.slice(), fn = ${D}.BU.glow, s = ${D}.BU.spot;
        if (!S.owned.includes("k7max")) S.owned.push("k7max"); S.model = "k7max"; const max = fn(s.x + 20, s.z);
        S.model = "mini"; const mini = fn(s.x + 20, s.z); S.model = keep; S.owned = owned; return { max, mini }; })()`);
      t.check("B20 the 7 Pro Max Ultra's radar glows for the van on her block; a Mini's doesn't", r.max === true && r.mini === false, JSON.stringify(r));
      const m = await t.L(`import("./js/features/multiplayer/net.js").then(m => { const d = m.ENC_REG.get("bureau_van"); const s = d && d.source ? d.source() : null; return { reg: !!d, model: d && d.model, n: s ? s.length : 0 }; })`);
      t.check("B18 a friend sees it: 'bureau_van' rides on her update (a van puppet, no extra messages)", m.reg && m.model === "van" && m.n === 1, JSON.stringify(m));
    });

    // ════ B6 the knock: at 10 nothing, at 6 the knock ════
    const before = {};
    await step("knock", async () => {
      await standAt(H.x, H.z); await force({ hour: 10 }); await tick(); await t.frames(10);
      t.check("B6 at home at 10 in the morning: no knock", !await g(`!!ctx.dialogOpen`) && (await kase()).step === 2);
      Object.assign(before, await g(`({ model: ctx.phonestore.model().id, owned: ctx.phonestore.owned().join(","),
        homes: ctx.realestate && ctx.realestate.owned ? ctx.realestate.owned().length : -1, score: ctx.bank && ctx.bank.score ? JSON.stringify(ctx.bank.score()) : "", held: !!ctx.impound.held })`));
      before.coins = await coins();
      await force({ hour: 6 }); await tick();
      if (!await t.until(`!!__lulu3d.ctx.dialogOpen`, "B6 at 6 in the morning: the knock", 4000)) return;
      await t.until(`/clipboard/i.test((document.querySelector("#dialog") || {}).textContent || "")`, "B6 …Agent Feinkuchen and his clipboard", 4000);
      await t.shot("knock-up");
      const asked = await toAsk();
      const o = await opts();
      t.check("B6 …he ASKS: 'come quietly' or 'my lawyer' (2 answers)", asked && o.length === 2 && /quietly/i.test(o[0]) && /lawyer/i.test(o[1]), JSON.stringify(o));
      await t.shot("knock-ask-up");
      // B23: the pad — ✕ on the first answer (focus starts there)
      await t.tap(0); await t.frames(6);
      for (let i = 0; i < 10 && await g(`!!ctx.dialogOpen`); i++) { const s = await dlg(); if (/coins|hold/i.test(s)) before.bill = s; await t.tap(0); await t.frames(6); }
      if (!await t.until(`__lulu3d.state === "lawJail"`, "B7 …a short stay (law's own jail, serving)", 8000)) return;
      const after = await coins(), fine = Math.min(1500, Math.max(150, Math.round(before.coins * 0.2))), want = Math.round(fine * 0.75);
      t.check("B7 the fine to the coin: 20 % of what she has (150 … 1,500), −25 % for coming quietly", before.coins - after === want, `${before.coins} → ${after}, want −${want}`);
      t.check("B7 …said out loud (no pop-up)", /coins/.test(before.bill || ""), (before.bill || "").slice(0, 120));
      const h = await g(`({ held: ctx.bank.held(), left: ctx.bank.heldUntil - Date.now(), score: ctx.bank.score ? JSON.stringify(ctx.bank.score()) : "" })`);
      t.check("B10 the hold: her credit cards held for a real day", h.held && h.left > DAY - 60000 && h.left <= DAY + 1000, JSON.stringify(h));
      t.check("B10 …her credit score untouched", h.score === before.score, `${before.score} → ${h.score}`);
      await t.frames(20);
      const cap = await t.L(`[...document.querySelectorAll(".lbl")].map(e => e.textContent).join(" | ")`);
      t.check("B11 the stay's line says home after — never 'car impounded'", /then home/.test(cap) && !/impounded/.test(cap), cap.slice(0, 160));
      const agents = await g(`({ door: (${D}.BU.door || []).length, van: !!${D}.BU.van })`);
      t.check("the agents at her door + the van are gone with her", agents.door === 0 && !agents.van, JSON.stringify(agents));
      // the stay: mash ✕ (it's short), then out at HER door
      for (let i = 0; i < 400 && await g(`L3.state`) === "lawJail"; i++) { await t.tap(0); }
      if (!await t.until(`__lulu3d.state === "footRun"`, "B7 out of the stay, on foot", 60000)) return;
      const out = await g(`(() => { const h = ctx.town.active && ctx.town.spot("luluHome"), p = ctx.foot.pos; return { town: ctx.town.id, d: h && p ? Math.round(Math.hypot(p.x - h.x, p.z - h.z)) : -1, held: !!ctx.impound.held }; })()`);
      t.check("B7 …out at her own front door (Midwood, by her house)", out.town === "midwood" && out.d >= 0 && out.d < 40, JSON.stringify(out));
      t.check("B11 her car isn't impounded", !out.held && !before.held, JSON.stringify(out));
    });

    // ════ B12 / B13 ════
    await step("after", async () => {
      const now = await g(`({ model: ctx.phonestore.model().id, owned: ctx.phonestore.owned().join(","), homes: ctx.realestate && ctx.realestate.owned ? ctx.realestate.owned().length : -1 })`);
      t.check("B12 her phone, her phones, her homes: untouched", now.model === before.model && now.owned === before.owned && now.homes === before.homes, JSON.stringify({ before, now }));
      const b = await kase(), sc = await g(`${D}.bureauScore()`);
      t.check("B13 the case closed (step 0, one knock, base = her record now)", b.step === 0 && b.knocks === 1 && b.base === sc, JSON.stringify({ b, sc }));
      const r = (await rows()).filter(x => /bureau of beeps/.test(x.k));
      t.check("B13 …a letter row: 'Case closed. Please stop.'", r.length === 1 && /Case closed/.test(r[0].msg), JSON.stringify(r));
      const st = await t.L(`import("./js/core/save.js").then(m => (m.shared.get().stats || {}).bureauKnocks || 0)`);
      t.check("B13 …the sticker's count (bureauKnocks) is 1", st === 1, String(st));
      await force({ score: sc + 5 }); const b2 = await tick();
      t.check("B13 …5 more points: no new case (6 needed)", b2.step === 0, JSON.stringify(b2));
    });

    // ════ B8 the lawyer, sideways ════
    await step("lawyer", async () => {
      await t.page.setViewportSize(SIDE); await t.frames(10);
      const sc = await g(`${D}.bureauScore()`);
      await force({ score: sc + 6, ahead: 2 * DAY + 10000, hour: 12 }); await tick();
      await force({ ahead: 3 * DAY + 20000 }); const b = await tick();
      t.check("B8 a new case, a day later the van again", b.step === 2, JSON.stringify(b));
      const H2 = await home(); await standAt(H2.x, H2.z);
      {
        const pre = await coins(); await setCoins(3000); allowed += Math.max(0, 3000 - pre); await t.page.waitForTimeout(250);
      }
      const c0 = await coins();
      await force({ hour: 7 }); await tick();
      if (!await t.until(`!!__lulu3d.ctx.dialogOpen`, "B8 the knock (sideways)", 4000)) return;
      await toAsk(); await t.shot("knock-ask-side");
      await t.tap(13); await t.frames(4); await t.tap(0); await t.frames(6);       // D-pad ↓ to "my lawyer", ✕
      await toAsk();
      const o = await opts();
      t.check("B8 …law's own lawyers, each with a fee and the fine's cut, + 'never mind'", o.length >= 2 && /Public Defender/.test(o.join("|")) && /coins · fine −\d+%/.test(o[0]) && /Never mind/.test(o[o.length - 1]), JSON.stringify(o));
      await t.shot("lawyers-side");
      const fee = +((o[0].match(/(\d+) coins/) || [])[1] || 0);
      await t.tap(0); await t.frames(6);                                          // the first lawyer (focus starts there)
      for (let i = 0; i < 12 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(6); }
      if (!await t.until(`__lulu3d.state === "lawJail"`, "B8 …then the stay", 8000)) return;
      const c1 = await coins(), left = c0 - fee, fine = Math.min(1500, Math.max(150, Math.round(left * 0.2))), want = Math.round(fine * (1 - (0.25 + 0.25 * 0.25)));
      t.check("B8 the lawyer's fee + the fine −(25 % + a quarter of his skill), to the coin", c0 - c1 === fee + want, `${c0} → ${c1}, want −${fee} −${want}`);
      for (let i = 0; i < 400 && await g(`L3.state`) === "lawJail"; i++) { await t.tap(0); }
      await t.until(`__lulu3d.state === "footRun"`, "B8 out again, on foot", 60000);
      await t.page.setViewportSize(UP);
    });

    // ════ ci/purpose (c): a change of look + car out of sight after the van saw her → it waits a day, once a step ════
    await step("disguise", async () => {
      const H4 = await home(); await standAt(H4.x, H4.z);
      await g(`(() => { if (ctx.G) ctx.G.tutorial = false; const k = ${D}.bureauCase(); k.step = 2; k.at = Date.now(); k.wait = 0; k.fooled = -1; k.spot = { look: "L1", car: "C1" }; k.disg = false;
        window.__keepP = ctx.purpose; ctx.purpose = Object.assign(Object.create(ctx.purpose || {}), { lookKey: () => "L2", carKey: () => "C2" }); ${D}.BU.force.hour = 12; return true; })()`);
      await t.L(`import("./js/core/ctx.js").then(m => (m.emit("purpose:disguise", { how: "bureau" }), true))`);
      let k = await kase();
      t.check("purpose (c): purpose:disguise after the van saw her is noted", k.disg === true, JSON.stringify(k));
      await force({ hour: 6 }); await tick();
      await t.until(`/squints/.test((document.querySelector("#dialog") || {}).textContent || "")`, "purpose (c): a line at the knock's moment", 4000);
      const txt = await dlg();
      k = await kase();
      t.check("purpose (c): the van lady squints… and waits a real day (no knock, step 2, once a step)", /squints/.test(txt) && k.step === 2 && k.fooled === 2 && k.wait > Date.now() + 23 * 3600e3, txt.slice(0, 90));
      for (let i = 0; i < 6 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(4); }
      await g(`(ctx.purpose = window.__keepP, ${D}.BU.force.hour = 12, true)`);
    });

    // ════ B6 walking INTO her house in the morning: the knock there too (and the stay starts from inside) ════
    await step("inside", async () => {
      await g(`(() => { if (ctx.G) ctx.G.tutorial = false; const k = ${D}.bureauCase(); k.step = 2; k.at = Date.now(); k.wait = 0; ${D}.BU.force.hour = 12; return true; })()`);
      const H3 = await home(); await standAt(H3.x, H3.z); await tick();
      if (!await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "her house warmed", 60000)) return;
      await g(`(ctx.interiors.luluHome.enter(), true)`);
      if (!await t.until(`__lulu3d.state === "interior"`, "inside her house", 20000)) return;
      await force({ hour: 6 });
      if (!await t.until(`!!__lulu3d.ctx.dialogOpen && /clipboard/i.test((document.querySelector("#dialog") || {}).textContent || "")`, "B6 walking in at 6: the knock comes inside", 6000)) return;
      t.check("B6 …inside: no agents drawn in her house (the door's outside)", (await g(`(${D}.BU.door || []).length`)) === 0);
      await toAsk(); await t.tap(0); await t.frames(6);
      for (let i = 0; i < 10 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(6); }
      if (!await t.until(`__lulu3d.state === "lawJail"`, "B6 …the stay starts from inside the house", 8000)) return;
      for (let i = 0; i < 400 && await g(`L3.state`) === "lawJail"; i++) { await t.tap(0); }
      if (!await t.until(`__lulu3d.state === "footRun"`, "B6 …out again at her door", 60000)) return;
      t.check("B6 …the case closed (3 knocks)", (await kase()).knocks === 3 && (await kase()).step === 0, JSON.stringify(await kase()));
    });

    // ════ B24 ════
    const up = await t.L(`window.__up`);
    t.check("B24 no coins, ever: the wallet only went up by what the test itself put in", Math.round(up) === Math.round(allowed), `up ${up}, the test's own ${allowed}`);
  },
};
