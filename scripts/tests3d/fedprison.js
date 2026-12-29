// 🏛️ THE FEDERAL PRISON, slice 1 (features/fedprison — ci/fedprison, roadmap 78):
//   • the rules (pure): which charges are federal (a tag on law's charge strings — ordinary crimes are not), how long,
//     a first sentence = 3 played days, good time, the ways out early (prices climb, chances shrink, the guard's risk
//     grows), and THE LONG RUN: nothing in the prison ever pays a coin out (golden rule 5)
//   • played: a REAL trial on a federal sheet (SECURITIES FRAUD) with a jail verdict → "federal time" → the marshals' bus
//     → Shlufy Pines; the search at the gate; the room is LOCKED (no 🚪 LEAVE); the whole day schedule done on the TOUCH
//     path (✋ USE): count → breakfast → work detail → the yard lap (walked) → dinner → count (mail call) → lights out
//     (good time); the lawyer (paid, forced yes) and CO Brisket (forced caught: a write-up + days); a reload mid-sentence
//     = back inside on the same day; the time done → out at home (ctx.onegame.home), the term cleared
//   • an ORDINARY jail verdict still goes to the town jail
//   • pictures: the bus, the cell, the yard, the mess hall — sideways 844×390 + upright 390×844 → 3d/docs/qa/
const D = `ctx.law._dbg`, F = `ctx.fedprison`, FD = `ctx.fedprison.debug`;
module.exports = {
  name: "fedprison",
  viewport: { width: 844, height: 390 },
  query: "&enable=law,foot,interiors,phone,onegame,clothes,usables,stocks,robbery,underworld,fedprison",
  save2d: { totalCoins: 5000, convictions: 0, offenses: 0, escapes: 0, ownedSkins: ["pink"], selectedSkin: "pink", wanted: [] },
  save3d: { settings: { quality: "low" }, f: { clothes: { owned: ["mw_turtle", "mw_headband"], wear: { top: "mw_turtle", acc: "mw_headband" }, saved: [], spent: 280, bought: 2, changes: 1 } } },
  hasTouch: true,
  async run(t) {
    const g = t.game, st = () => g(`ctx.state`);
    const fs = require("fs"), path = require("path"), url = require("url");
    const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
    const keep = async label => { await t.shot(label); try { fs.mkdirSync(QA, { recursive: true }); fs.copyFileSync(path.join(__dirname, "..", "..", "smoke-shots", `3d-fedprison-${label}.png`), path.join(QA, `fedprison-${label}.png`)); } catch (e) { /* */ } };
    async function talk(untilCode, label, pickRe = null, max = 200) {
      for (let i = 0; i < max; i++) {
        if (await g(untilCode)) return true;
        const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length && pickRe) { const idx = opts.findIndex(o => pickRe.test(o)); if (idx >= 0) { await t.L(`document.querySelectorAll("#dialog .opt")[${idx}].click()`); await t.frames(3); continue; } }
        await t.tap(0);
      }
      t.check(label, false, "never reached: " + untilCode + " · state " + await st());
      return false;
    }
    const dlgOpen = () => t.L(`!!document.querySelector("#dialog.open")`);
    const tapOut = async (max = 30) => { for (let k = 0; k < max && (await dlgOpen() || await g(`!!(window.__interiors && __interiors.room && __interiors.room.busy)`)); k++) { await t.tap(0); await t.frames(5); } };

    // ── the rules, pure ──
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "fedprison");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const DA = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const fed = ["SECURITIES FRAUD", "INSIDER TRADING", "BRIBING A PUBLIC SERVANT (A CITY CONTRACT)", "ARMORED CAR ROBBERY (A SACK)", "BANK HEIST (WITH A BANANA)", "CASINO CAGE ROBBERY (COUNT NIGHT)", "INSURANCE FRAUD (THE ROBBERY THAT WASN'T)", "SMUGGLING (FEDERAL)", "BRIBERY", "MONEY LAUNDERING (CASINO CHIPS)"];
    const town = ["SPEEDING", "ROBBERY (CARTOON)", "PICKPOCKETING", "BRIBING AN OFFICER (KUGEL FUND)", "ATTEMPTED BRIBERY (A FIXED TICKET)", "GRAND THEFT AUTO", "BILLING FRAUD (PAPER)", "UNDECLARED GOODS (CUSTOMS FINE)", "SMUGGLING (UNDECLARED CHEESE)"];
    t.check(`🏛️ federal: ${fed.length} of law's charges are tagged`, fed.every(c => R.isFederal(c)), fed.filter(c => !R.isFederal(c)).join(", "));
    t.check(`🚓 ordinary crimes stay with the town jail (${town.join(" · ")})`, town.every(c => !R.isFederal(c)), town.filter(c => R.isFederal(c)).join(", "));
    R.tag("CUSTOMS FRAUD (THE PORT)");
    t.check("🛃 another feature can tag its charge (ci/trade's customs)", R.isFederal("CUSTOMS FRAUD (THE PORT)"));
    const s1 = R.sentenceFor(["SECURITIES FRAUD"], 0), s2 = R.sentenceFor(["SECURITIES FRAUD", "INSIDER TRADING", "MARKET MANIPULATION"], 2), sMax = R.sentenceFor(fed, 9);
    t.check(`⏳ longer than the town jail (45): first ${s1} · repeat + more charges ${s2} · capped ${sMax}`, s1 === 84 && s2 > s1 && sMax === DA.SENTENCE.cap);
    const pd = R.playedDays(s1);
    t.check(`🕐 a first sentence is ${pd.actions} things to do ≈ ${pd.days.toFixed(1)} played days (playable in one sitting)`, pd.days <= 3.2 && pd.actions <= 24);
    const T0 = R.newTerm(["SECURITIES FRAUD"], 0), f0 = R.lawyerFee(T0), g0 = R.guardPrice(T0), r0 = R.guardRisk(T0), a0 = R.appealP(T0);
    T0.lawyer = 2; T0.guard = 2; T0.appeals = 2;
    t.check(`💼 the lawyer's fee climbs (${f0} → ${R.lawyerFee(T0)}), 🍖 Brisket's price (${g0} → ${R.guardPrice(T0)}) and risk (${r0} → ${R.guardRisk(T0).toFixed(2)}), 📚 the appeal's chance shrinks (${a0} → ${R.appealP(T0).toFixed(3)}) — no "once only"`,
      R.lawyerFee(T0) > f0 && R.guardPrice(T0) > g0 && R.guardRisk(T0) > r0 && R.appealP(T0) < a0);
    const T1 = R.newTerm(["BANK ROBBERY"], 0), before = R.left(T1), cut = R.inform(T1, "marty").cut;
    t.check(`🕴️ informing always works (−${cut}) and the name is kept`, cut > 0 && R.left(T1) === before - cut && T1.informed.includes("marty"));
    const sim = R.simulate({ terms: 3000 });
    t.check(`💰 THE LONG RUN: ${sim.terms} sentences, every road out taken — the prison paid her ${sim.coinsIn}, she paid ${Math.round(sim.perTerm)} a sentence on average (golden rule 5)`, sim.coinsIn === 0 && sim.coinsOut > 0);
    // 🤫 slice 4: the schemes, against the road she'd take without them (golden rule 5)
    const ss = R.simSchemes();
    const sG = [7, 4, 0].map(gapDays => R.simSchemes({ gapDays, washes: 12 }).sal.perCoin);
    t.check(`🧮 Sal's books, back per hot coin: a wash a week ${sG[0].toFixed(3)} beats Velvel's ${ss.sal.velvel} · every four days ${sG[1].toFixed(3)} · one after another ${sG[2].toFixed(3)} loses to him (the books get thick, and thin again when she leaves them alone)`,
      sG[0] > 0.65 && sG[1] < 0.6 && sG[2] < 0.5 && R.salRisk(99) < 1 && R.salUses(2, 1, 1 + 12 * 86400000) < 0.01);
    t.check(`📈 Marty's tip: he says up and he's right ${Math.round(ss.marty.upShare * 100)} % of the time — a buy on it returns ${(ss.marty.mean * 100).toFixed(2)} % vs ${(ss.marty.honest * 100).toFixed(2)} % without it; it can go against her, and the Commission reads her tape`,
      R.martyMove(0.1) > 0 && R.martyMove(0.99) < 0 && ss.marty.mean > 0.02 && ss.marty.mean < 0.08 && Math.abs(ss.marty.upShare - DA.SCHEMES.marty.right) < 0.01);
    // 📦 Hershy's manifest (trade's customs desk): one load a plan — a few coins either way, a stop is always federal
    const mEV = [[300, 23], [1000, 23], [3000, 69], [5000, 92], [20000, 400]].map(([p, k]) => Math.round(R.manifestEv(p, k)));
    t.check(`📦 Hershy's manifest against declaring, by load (300 … 20,000 paid): ${mEV.join(", ")} — never more than a small tip, once a plan`, mEV.every(v => v < 250) && mEV[0] < 0 && mEV[4] < 0);
    const srcs = ["data.js", "rules.js", "state.js", "camp.js", "bus.js", "index.js", "wear.js", "schemes.js"].map(f => fs.readFileSync(path.join(base, f), "utf8")).join("\n");
    t.check("🚫 no betting inside, no coins paid out (no addCoins / rt.coins / wallet.add)", !/\baddCoins\b|rt\.coins\(|wallet\.add\(|\bbet\b|poker|blackjack|dice/i.test(srcs));
    t.check("🚫 no guns in the words", !/\b(gun|pistol|rifle|shoot)\b/i.test(srcs));

    // ── played: a real trial on a federal sheet → the bus → the camp ──
    await g(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    // (ci/careers' families: a visitor from outside — registered before she's inside)
    await g(`(ctx.fedprison.addVisit({ id: "frumie", name: "Aunt Frumie", emoji: "👵", when: T => T.day >= 1, lines: T => ["The family says hello. The family says hold your head up.", "Day " + T.day + ". You'll be home before the kugel's cold."] }), true)`);
    t.check("ctx.fedprison is on, its claim registered with law", await g(`${F}.on && typeof ctx.law.onSentence === "function"`));
    await g(`(${D}.FORCE.verdict = "jail", ${D}.FORCE.quietCourt = true, ctx.law.arrest(["SECURITIES FRAUD"], { skipCinematic: true }))`);
    await talk(`__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawCourtBtn")`, "booked: the cell", null, 500);
    await g(`document.querySelector("#lawCourtBtn").click()`);
    await talk(`__lulu3d.state === "fedBus"`, "a guilty verdict on a federal sheet → the marshals' bus", /Beg|Plead|Bubbe|crazy|good girl|OBJECT|Dazzle|Lie|Blame|insanity|Tip|Bribe/, 400);
    t.check("…the term is saved (84 days for a first)", await g(`${F}.serving && ${F}.term.total === 84`), JSON.stringify(await g(`${F}.term`)));
    t.check("…law's lockup is cleared (fedprison owns the term)", !(await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").lockup`)));
    await t.frames(150);
    await keep("bus-sideways");
    await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "fedprison"`, "Shlufy Pines: inside", 60000);
    { const air = await require("../lib/floating.js")(t, { room: true }); t.check("Shlufy Pines: the benches have legs, the signs hang on something", air.length === 0, air.slice(0, 5).join(" | ")); }
    await talk(`(() => { const r = window.__interiors && __interiors.room; return !!(r && ctx.fedprison.term && ctx.fedprison.term.searched && !r.busy && !document.querySelector("#dialog.open")); })()`, "the search at the gate plays", null, 60);
    t.check("🔒 the room is locked: no 🚪 LEAVE, Back says why", await g(`(() => { const r = __interiors.room; return r.def.locked(r) === true && !r.spots.door; })()`));
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const at = (id, d = 0.7) => g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === ${JSON.stringify(id)}); const p = r.lulu.obj.position, w = h.who && r.byId[h.who]; const x = h.x, z = h.z; p.x = x + 0; p.z = z + ${d}; r.lulu.obj.rotation.y = Math.atan2((w ? w.p.obj.position.x : x) - p.x, (w ? w.p.obj.position.z : z) - p.z); r.vel && (r.vel.x = r.vel.z = 0); return !!h; })()`);
    const rectOf = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden") return null; } const r = e.getBoundingClientRect(); return r.width > 2 ? [r.left + r.width / 2, r.top + r.height / 2] : null; })()`);
    const touchMode = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const finger = async sel => { const r = await rectOf(sel); if (!r) return false; await t.page.touchscreen.tap(Math.round(r[0]), Math.round(r[1])); await t.frames(4); return true; };
    // the ✋ USE button, tapped with a finger (the phone path); then the lines tapped through with a finger too
    const touchUse = async () => { await touchMode(); let shown = false; for (let k = 0; k < 30 && !shown; k++) { await t.frames(4); shown = !!(await rectOf("#tx_intTalk")); } if (shown) await finger("#tx_intTalk"); await t.frames(6); return shown; };
    const fingerOut = async (max = 40) => { for (let k = 0; k < max; k++) { const open = await dlgOpen(), busy = await g(`!!(window.__interiors && __interiors.room && __interiors.room.busy)`); if (!open && !busy) return; if (open && !(await finger("#dialog"))) await t.tap(0); await t.frames(5); } };
    const slot = () => g(`ctx.fedprison.debug.R.slotOf(ctx.fedprison.term).id`);
    let touchOk = true; const touchMiss = [];
    const doHot = async (id, d) => { await at(id, d); const ok = await touchUse(); await fingerOut(); if (!ok) touchMiss.push(id + ":" + await t.L(`(() => { const b = document.getElementById("tx_intTalk"); const r = __lulu3d.ctx.interiors && window.__interiors.room; return b ? [b.style.display, (document.querySelector("#dialog")||{}).textContent.slice(0,60), r && r.busy, r && r.near && r.near.id, r && !!r.auto, document.body.className, document.getElementById("touch").className, __lulu3d.input.device].join("/") : "none"; })()`)); touchOk = touchOk && ok; await tapOut(); };
    // the cell picture first: her in her own cell
    // (fix A.2: the camp khakis — on at the gate; her own outfit is kept for release)
    const wore = await g(`${FD}.S.wore`);
    t.check(`👚 she wears the camp khakis inside (${JSON.stringify(await g(`ctx.clothes.current()`))}); her own outfit is kept for release`, await g(`${FD}.khakis()`) && !!wore);
    // (fix A.1: her face + her cell — she stands by the bed facing out, the camera in the corridor, not over her head)
    const cellShot = () => g(`(() => { const r = __interiors.room, p = r.lulu.obj.position; p.x = -10.4; p.z = -6.3; r.lulu.obj.rotation.y = 0.25; r.vel && (r.vel.x = r.vel.z = 0); if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.PI + 0.25; } return true; })()`);
    await cellShot(); await t.frames(40);
    const camPitch = () => g(`(() => { const c = __interiors.room.set.camera, L = __interiors.room.lulu.obj.position; return +(Math.atan2(c.position.y - L.y - 1.2, Math.hypot(c.position.x - L.x, c.position.z - L.z)) * 180 / Math.PI).toFixed(1); })()`);
    const pS = await camPitch();
    await keep("cell-sideways");
    await t.page.setViewportSize({ width: 390, height: 844 }); await cellShot(); await t.frames(40); const pU = await camPitch(); await keep("cell-upright");
    t.check(`🎥 the cell: the camera looks at her from the side, not down on her head (${pS}° sideways, ${pU}° upright over her head; was ~60°)`, pS < 40 && pU < 40);
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);

    // 🪑 a visitor (ctx.fedprison.addVisit): Aunt Frumie at the first visiting table — her lines, no pop-up, no coins
    const wv0 = await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`);
    t.check("🪑 the visitor sits at the visiting table (another feature's addVisit)", await g(`!!__interiors.room.byId.visitor && __interiors.room.hots.some(h => h.id === "visit")`));
    await at("visit", 0); await touchUse();
    await talk(`${FD}.LOG.some(e => e.ev === "visit") && !document.querySelector("#dialog.open")`, "Aunt Frumie's visit", null, 30); await tapOut();
    t.check(`…her lines at the table, and nothing paid (${wv0} → ${await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`)})`, (await g(`${FD}.LOG.filter(e => e.ev === "visit").length`)) === 1 && (await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`)) === wv0);
    t.check("📣 fedprison:sentence carried the charges (ci/careers' families read it)", await g(`${FD}.LOG.some(e => e.ev === "sentence" && Array.isArray(e.charges) && e.charges.includes("SECURITIES FRAUD"))`));
    const day0 = await g(`${F}.term.day`);
    await doHot("count", 0.6);
    t.check("🧮 the morning count (✋ on touch) moves the calendar", await slot() === "breakfast", await slot());
    await doHot("table0", -0.1);
    t.check("🍳 breakfast at Marty's table", await slot() === "work", await slot());
    await at("table1", 0.3); await t.frames(30); await keep("mess-sideways");
    await doHot("work", -0.2);
    t.check("🧺 the work detail", await slot() === "yard", await slot());
    await doHot("lap", 0);
    t.check("🏃 yard: the lap starts", await g(`!!${F}.term.lap`));
    await g(`(() => { const r = __interiors.room, p = r.lulu.obj.position; p.x = ${FD}.LAP.far.x; p.z = ${FD}.LAP.far.z; })()`); await t.frames(10);
    t.check("…touched the far fence", await g(`!!(${F}.term.lap && ${F}.term.lap.half)`));
    await g(`(() => { const r = __interiors.room, p = r.lulu.obj.position; p.x = 5.2; p.z = 3.2; r.lulu.obj.rotation.y = Math.atan2(11.6 - 5.2, 7.6 - 3.2); if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = r.lulu.obj.rotation.y; } return true; })()`); await t.frames(40); await keep("yard-sideways");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(30); await keep("yard-upright");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
    await doHot("lap", 0);
    t.check("…back at the post: the lap is done", await slot() === "dinner", await slot());
    await doHot("table2", 1.0);
    await doHot("count", 0.6);
    t.check("🍲 dinner → the evening count → ✉️ mail call", await slot() === "lights" && (await g(`${FD}.LOG.filter(e => e.ev === "mail").length`)) === 1);
    await doHot("bed", 0.2);
    const tm = await g(`${F}.term`);
    t.check(`🛏️ lights out: day ${day0} → ${tm.day}, a clean day = ${tm.good} days good time (${tm.served} served, ${tm.total - tm.served - tm.good} left)`, tm.day === day0 + 1 && tm.good === 4 && tm.served === 28);
    t.check("📱 every ✋ on the day's schedule showed on the touch path", touchOk, touchMiss.join(" | "));

    // the lawyer (forced yes) and CO Brisket (forced caught)
    const w0 = await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`);
    await g(`(${FD}.FORCE.lawyer = 0.01, true)`);
    await at("phone", 0.5); await touchUse();
    await talk(`${FD}.LOG.some(e => e.ev === "lawyer")`, "the lawyer's call", /Call/, 40); await tapOut();
    const lw = (await g(`${FD}.LOG.filter(e => e.ev === "lawyer")`))[0] || {};
    t.check(`📞 her lawyer: paid ${lw.fee}, ${lw.ok ? `−${lw.cut} days` : "no"}`, lw.ok && lw.cut > 0 && lw.fee === 250);
    await g(`(${FD}.FORCE.guard = 0.01, true)`);
    await at("brisket", 0.2); await touchUse();
    await talk(`${FD}.LOG.some(e => e.ev === "guard")`, "CO Brisket", /Lose/, 40); await tapOut();
    const gd = (await g(`${FD}.LOG.filter(e => e.ev === "guard")`))[0] || {};
    t.check(`🍖 Brisket was being watched: a write-up, +${gd.added} days, no good time today`, gd.caught && gd.added === 21 && (await g(`${F}.term.clean`)) === false);
    const w1 = await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`);
    t.check(`💸 both came out of her wallet (${w0} → ${w1})`, w1 === w0 - 250 - 150);

    // 🤝 CONTACTS (slice 2): breakfast at Marty's table was one; a talk + a favour from the commissary make him a contact
    t.check(`🤝 time beside them adds up: Marty (his table) ${await g(`${F}.term.rel.marty`)}, Hershy (the laundry) ${await g(`${F}.term.rel.hershy`)}, Sal (the lap) ${await g(`${F}.term.rel.sal`)}`,
      await g(`${F}.term.rel.marty === 1 && ${F}.term.rel.hershy === 1 && ${F}.term.rel.sal === 1`));
    await at("commissary", 0.2); await touchUse();
    await talk(`(${F}.term.bag.ramen | 0) === 1`, "buy ramen at the commissary", /Ramen/, 30); await tapOut();
    await at("marty", 0.2); await touchUse();
    await talk(`(${F}.term.rel.marty | 0) >= 2`, "talk to Marty", /Talk/, 30); await tapOut();
    await at("marty", 0.2); await touchUse();
    await talk(`${F}.contacts().some(c => c.id === "marty")`, "a favour → Marty's a contact", /Give him the ramen/, 30); await tapOut();
    t.check(`🤝 Marty Fishbein is a contact now (${JSON.stringify(await g(`${F}.contacts()`))}) — he said so once`, (await g(`${F}.contacts()`)).length === 1 && (await g(`${FD}.LOG.filter(e => e.ev === "contact").length`)) === 1);
    // 🤫 slice 4: plotted inside — Marty's "early" tip (the CO doesn't hear); Sal (made a contact for the test) is overheard once
    await g(`(${FD}.schemes.SFORCE.shabbos = false, ${FD}.schemes.SFORCE.overheard = 0.99, true)`);
    await at("marty", 0.2); await touchUse();
    await talk(`${FD}.schemes.planned("marty")`, "plan something with Marty", /Plan something|Deal/, 40); await tapOut();
    t.check("🤫 a scheme with Marty, plotted at his table (✋ → 🤫 Plan something → 🤝 Deal)", await g(`${FD}.schemes.planned("marty")`));
    await fingerOut(); await tapOut();
    await g(`(${FD}.S.contacts.sal = { term: 0, day: 1 }, ${FD}.schemes.SFORCE.shabbos = false, ${FD}.schemes.SFORCE.overheard = 0, true)`);
    const tot0 = await g(`${F}.term.total`);
    await at("sal", 0.2); await touchUse();
    await talk(`${FD}.LOG.some(e => e.ev === "overheard")`, "Sal: overheard", /Plan something|Deal/, 40); await tapOut();
    t.check(`👮 …a plan overheard: a write-up and +${(await g(`${F}.term.total`)) - tot0} days (the world says no); no plan`, (await g(`${F}.term.total`)) === tot0 + 10 && !(await g(`${FD}.schemes.planned("sal")`)));
    await fingerOut(); await tapOut();
    await g(`(${FD}.schemes.SFORCE.shabbos = false, ${FD}.schemes.SFORCE.overheard = 0.99, true)`);
    await at("sal", 0.2); await touchUse();
    await talk(`[...document.querySelectorAll("#dialog .opt")].some(b => /Deal/.test(b.textContent) && b.style.visibility !== "hidden")`, "Sal's pitch", /Plan something/, 40);
    await t.frames(30); await keep("scheme-sideways");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(30); await keep("scheme-upright");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
    await talk(`${FD}.schemes.planned("sal")`, "plan with Sal again", /Deal/, 40); await tapOut();
    t.check("🧮 …and again, quieter: Sal's cousin's books are a deal", await g(`${FD}.schemes.planned("sal")`));
    await g(`(${FD}.schemes.SFORCE.shabbos = true, true)`);
    await at("sal", 0.2); await touchUse();
    await talk(`${FD}.LOG.filter(e => e.ev === "plan").length === 2 && !document.querySelector("#dialog.open") || [...document.querySelectorAll("#dialog")].some(d => /Shabbos/.test(d.textContent))`, "Sal on Shabbos", /Plan something/, 20);
    t.check("🕯️ …not on Shabbos (Sal says so)", await t.L(`[...document.querySelectorAll("#dialog")].some(d => /Shabbos/.test(d.textContent))`));
    await tapOut(); await g(`(delete ${FD}.schemes.SFORCE.shabbos, true)`);
    await g(`(${FD}.FORCE.inform = 1, true)`);
    // the agent: name Hershy — he goes cold, never a contact
    await at("agent", 0.2); await touchUse();
    await talk(`${FD}.LOG.some(e => e.ev === "inform")`, "the agent: give him a name", /Give him a name|Hershy/, 30); await tapOut();
    t.check("🕴️ informed on Hershy: time off, and he'll never be a contact", (await g(`${FD}.S.informed`)).includes("hershy") && !(await g(`${F}.contacts()`)).some(c => c.id === "hershy"));
    await at("hershy", 0.2); await touchUse();
    let cold = "";
    for (let k = 0; k < 40 && !cold; k++) { await t.frames(5); cold = await g(`${FD}.LOG.some(e => e.ev === "cold" && e.id === "hershy") ? "cold" : ""`); }
    t.check("…he turns his back", !!cold);
    await fingerOut();

    // a reload mid-sentence: back inside, the same day
    const dayR = await g(`${F}.term.day`);
    await t.page.reload();
    await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "fedprison"`, "a reload → back inside", 60000);
    t.check(`🔁 a reload mid-sentence: back in Shlufy Pines, day ${dayR}`, await g(`${F}.term.day === ${dayR}`));
    // a ride she sends for on the phone (her house, a car to a dinner) opened the locked room and set her down on the title screen
    await t.frames(20); await g(`(window.__interiors.room.leave(), true)`); await t.frames(20);
    t.check("🚗 a ride from the phone doesn't open the camp: she's still inside, and it says why", await g(`L3.state === "interior" && !__interiors.room.leaving && ctx.fedprison.serving`) && await dlgOpen(), await g(`L3.state`));
    for (let k = 0; k < 8 && await dlgOpen(); k++) { await t.tap(0); await t.frames(4); }
    await t.L(`import("./js/core/ctx.js").then(m => (m.setState("footRun"), 1))`); await t.frames(10);
    t.check("🏛️ set down in the street somehow: the marshals bring her back, the same day", await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "fedprison"`, "fetched back", 60000) && await g(`${F}.term.day === ${dayR}`)); await t.frames(20);

    // the time done → out at home
    await g(`(() => { const T = ${FD}.S.term; T.served = T.total - T.good - T.cut - 2; T.slot = 0; return true; })()`);
    await tapOut();
    await doHot("count", 0.6);
    await talk(`!${F}.serving && ["playing", "footRun", "intro"].includes(__lulu3d.state)`, "time served → out at home", null, 80);
    t.check("👗 …in her own clothes again (the save's outfit was never touched)", await g(`(() => { let top = null; const o = ctx.car && ctx.foot && ctx.foot.lulu ? ctx.foot.lulu.obj : null; if (!o) return true; o.traverse(m => { if (m.isMesh && (m.userData.clBase || m.material).name === "Top") top = "#" + m.material.color.getHexString(); }); return top !== "#c9b98c"; })()`));
    t.check("🏠 out: the term cleared, a prior on file, home", !(await g(`${F}.serving`)) && (await g(`${FD}.S.priors`)) === 1);
    t.check(`👗 her own clothes back on at release (${JSON.stringify(await g(`ctx.clothes.current()`))}), the khakis a souvenir in her closet`, !(await g(`${FD}.khakis()`)) && JSON.stringify(await g(`ctx.clothes.current()`)) === JSON.stringify(wore) && (await g(`ctx.clothes.owns("fp_shirt")`)));
    t.check("✉️ Marty writes once she's out (📱 Messages)", await g(`!!(ctx.phone && ctx.phone.inbox && ctx.phone.inbox.msgs.some(m => m.from === "Marty Fishbein"))`));
    // 📈 Marty's tip, outside: his letter names a ticker (stocks' know mark: a buy now is "on a tip"), the news comes later
    const tip = await g(`${FD}.S.tip`);
    t.check(`📈 Marty's letter names a ticker (${tip && tip.t}); stocks marks it as a tip she knows (the Commission reads that)`, !!tip && await g(`ctx.phone.inbox.msgs.some(m => m.from === "Marty Fishbein" && m.msg.includes(${JSON.stringify(tip ? tip.t : "?")}))`) && await g(`ctx.stocks.knows(${JSON.stringify(tip ? tip.t : "?")}).some(m => m.key === "tip:marty")`));
    await g(`(${FD}.S.tip.at = Date.now() - 1, ${FD}.schemes.tipTick(), true)`);
    const news = (await g(`${FD}.LOG.filter(e => e.ev === "news")`))[0] || {};
    t.check(`…and its news lands on her world's tape (${news.t} ${news.pct > 0 ? "+" : ""}${Math.round((news.pct || 0) * 100)} %) — up or down, Marty doesn't know which`, Math.abs(Math.abs(news.pct || 0) - 0.06) < 1e-6 || (news.pct && Math.abs(news.pct) > 0));
    // 🧮 Sal's books, outside: robbery's hot money washed at 80 (it went right) … and then audited (it went wrong)
    await g(`(ctx.rob.debug.RB.force.holy = false, ctx.rob.debug.addHot(500), true)`);
    const c0 = await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`);
    t.check("🧮 Sal's row is open at Velvel's (she has hot money, she made the deal)", await g(`${FD}.schemes.salOpen()`));
    await g(`(${FD}.schemes.SFORCE.sal = 0.99, ${FD}.schemes.salAct(null))`); await t.frames(40);
    const c1 = await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`);
    const vel = await g(`ctx.rob.debug.R.washed(500, 0.6)`), sal8 = await g(`ctx.rob.debug.R.washed(500, 0.8)`);
    t.check(`…a wash through his cousin's books: 500 hot → +${c1 - c0} clean (robbery's own wash at 80; Velvel's 60 would give ${vel})`, c1 - c0 === sal8 && sal8 > vel && (await g(`ctx.rob.hot`)) === 0);
    await g(`(ctx.rob.debug.addHot(300), ${FD}.schemes.SFORCE.sal = 0, ${FD}.schemes.salAct(null))`); await t.frames(40);
    const w = await g(`ctx.law.warrants`);
    t.check(`…audited: the 300 frozen (gone, no coins), a warrant on file — ${w.join(", ")} — and it's federal (the next arrest is Shlufy Pines)`, (await g(`ctx.rob.hot`)) === 0 && (await t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`)) === c1 && w.includes("MONEY LAUNDERING (SAL'S BOOKS)") && await g(`${F}.isFederal("MONEY LAUNDERING (SAL'S BOOKS)")`));
    t.check(`…the audit risk grew with each wash (${Math.round((await g(`${FD}.R.salRisk(0)`)) * 100)} % → ${Math.round((await g(`${FD}.R.salRisk(${FD}.S.sal.uses)`)) * 100)} %)`, (await g(`${FD}.R.salRisk(${FD}.S.sal.uses)`)) > (await g(`${FD}.R.salRisk(0)`)));
    await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; }); return true; })`);      // (the test clears the paper: the next check is an ORDINARY sheet)

    // an ORDINARY jail verdict still goes to the town jail
    if (await st() !== "playing") { await g(`L3.startRun({ mode: "cruise" })`); await t.until(`__lulu3d.state === "playing"`, "driving again", 60000); }
    await g(`(${D}.FORCE.verdict = "jail", ctx.law.arrest(["GRAND THEFT AUTO"], { skipCinematic: true }))`);
    await talk(`__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawCourtBtn")`, "booked again", null, 500);
    await g(`document.querySelector("#lawCourtBtn").click()`);
    await talk(`__lulu3d.ctx.law._dbg.jail() && __lulu3d.ctx.law._dbg.jail().phase === "serve"`, "GTA → the town jail", /Beg|Plead|Bubbe|crazy|good girl|OBJECT|Dazzle|Lie|Blame|insanity|Tip|Bribe/, 400);
    t.check("🚓 an ordinary sheet → the town jail, as before (no federal term)", !(await g(`${F}.serving`)));
  },
};
