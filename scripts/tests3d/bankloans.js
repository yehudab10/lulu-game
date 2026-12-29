// 🏦 LOANS (features/bank — ci/bank landing 3): car loans + the ONE mortgage system, in the browser, with the switch on.
//   • Sal's haggle: 🏦 Finance it → the financing screen (terms, the down payment, what's borrowed, the flat fee, a
//     payment a statement, the total) → ✍️ Sign → the car is hers, the down payment taken, the loan on the books
//   • the statement carries the loan's payment; 📱 › 💳 Wallet (its header says Wallet) shows the loan, pay due / pay off
//   • the ladder: a letter → frozen + the score → the car held at the dealer (never her last car, never mid-drive) + Mendy's
//     call (≤ once a played day) → the hearing → a payment plan (a tenth of what she earns); paying what's due undoes it
//   • the bank lobby's desk is the bank's loan officer: a home loan → the same screen → hers; a lien stops a sale; selling a
//     financed home pays the loan first
//   • the carry-over: an old realestate mortgage (2 missed) → the bank at exactly what's left; the home stays hers
//   • the switch off: the desk is realestate's own again; the screens fit a phone upright + sideways, controls ≥ 44 × 40
module.exports = {
  name: "bankloans",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,foot,useit,usables,heist,law,phone,cityhall,cameras,perks,bank,cars",
  save2d: { totalCoins: 60000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else if (c < ${n}) m.wallet.add(${n} - c); m.flushShared(); return m.wallet.coins; })`);
    const loans = () => g(`Object.values(ctx.bank.debug.S.book.loans)`);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`(ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), true)`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 400) : "", opts }; })()`);
    const screenUp = sel => t.L(`!!document.querySelector(${JSON.stringify(sel)}) && !document.getElementById("screen").classList.contains("hidden")`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        if (await screenUp(".bk-loanc")) return [];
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
    const closeAll = async () => { for (let k = 0; k < 40 && await g(`ctx.dialogOpen`); k++) { const d = await dlg(); if (d.opts.length) { const i = d.opts.findIndex(o => /Not now|Just asking|Just looking|No thanks|Skip the rest|Not today|Never mind|Back|✖|Leave|‹/.test(o)); await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i < 0 ? d.opts.length - 1 : i}].click()`); } else await t.tap(0); await t.frames(3); } };
    const roomReady = () => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside a room", 20000);
    const leaveRoom = async () => { await g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); return t.until(`__lulu3d.state === "footRun" && !window.__interiors.room`, "back out on foot", 12000); };
    const fits = async (w, h, sel) => {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(8);
      return t.L(`(() => { const c = document.querySelector(${JSON.stringify(sel)}); if (!c) return null; const r = c.getBoundingClientRect(); const small = [...c.querySelectorAll(".menu .btn, button")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 44 || b.height < 40).length;
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), small }; })()`);
    };
    const fitOk = (r, w, h) => !!r && r.top >= 0 && r.bottom <= h + 1 && r.left >= 0 && r.right <= w && r.small === 0;
    const phoneSizes = async (sel, name) => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        const r = await fits(w, h, sel);
        t.check(`${name} fits ${w} × ${h}, every control ≥ 44 × 40`, fitOk(r, w, h), JSON.stringify(r));
        if (sel === ".card.bk-loanc") { const v = await t.L(`JSON.stringify(["bkSign", "bkLoanBack"].map(i => Math.round(innerHeight - document.getElementById(i).getBoundingClientRect().bottom)))`); t.check(`…and both ways out of it, sign and not now, are on the screen without scrolling (${w} × ${h})`, JSON.parse(v).every(d => d >= 0), v); }
        await t.shot(`bankloans-${name.replace(/\W+/g, "-").toLowerCase()}-${w > h ? "side" : "up"}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    };

    // ── into Lakewood, on foot; an account 60 played days old (a fair score) ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await g(`(ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    t.check("the switch is on for this test (enable=bank) and loans with it", (await g(`ctx.bank.on`)) && (await g(`ctx.bank.loansOn()`)));
    await g(`(ctx.bank.debug.reset(), ctx.bank.openAccount(), ctx.bank.debug.days(60), true)`);
    await setCoins(60000);
    const sc0 = (await g(`ctx.bank.score()`)).score;
    t.check(`a score to borrow on (${sc0} ≥ 540)`, sc0 >= 540);

    let carLoan = null;
    await step("Sal's financing", async () => {
      await t.L(`(window.__hg = null, __lulu3d.ctx.dealers.haggle("shabbatino").then(r => { window.__hg = r || { ok: false }; }), true)`);
      const o = await pickOpt(/Take a loan/);
      t.check("Sal's table has 🏦 Take a loan — pay N now", o.ok, (o.opts || []).join(" | "));
      if (!o.ok) { await closeAll(); return; }
      t.check("🏦 → the financing screen", await t.until(`!!document.querySelector(".card.bk-loanc") && !document.getElementById("screen").classList.contains("hidden")`, "the financing screen", 8000));
      await t.frames(8);
      const txt = await t.L(`document.querySelector(".card.bk-loanc").textContent`);
      t.check("…the down payment, what's borrowed, the fee, a payment a statement, the total; Sal's name", /You pay now/i.test(txt) && /orrow/.test(txt) && /fee/i.test(txt) && /every 7 days/i.test(txt) && /Sal/.test(txt), txt.slice(0, 300));
      const per = () => t.L(`[...document.querySelectorAll(".card.bk-loanc .bk-lr.big b")].map(b => b.textContent).join("|")`);
      const p1 = await per();
      await t.L(`document.querySelector('.card.bk-loanc .bk-term[data-t="0"]').click()`); await t.frames(6);
      const p0 = await per();
      t.check(`a shorter term → a bigger payment a statement (${p1} → ${p0})`, p0 !== p1);
      await t.L(`document.querySelector('.card.bk-loanc .bk-term[data-t="1"]').click()`); await t.frames(6);
      await t.shot("bankloans-sal");
      await phoneSizes(".card.bk-loanc", "Sal's financing screen");
      const c0 = await coins();
      await t.L(`document.getElementById("bkSign").click()`); await t.frames(6);
      for (let k = 0; k < 80 && !(await t.L(`!!window.__hg`)); k++) { const d = await dlg(); if (d.opts.length) await pickOpt(/Skip the rest|No thanks/); else { await t.tap(0); await t.frames(4); } }
      const hg = await t.L(`window.__hg`);
      const L = (await loans()).find(x => x.kind === "car");
      carLoan = L;
      t.check(`✍️ → the Shabbatino is hers, on a loan from Sal: ${L && L.principal} borrowed, ${L && L.per} × ${L && L.terms}`, !!hg && hg.ok && !!L && L.lender === "sal" && L.what === "shabbatino" && (await g(`(JSON.parse(localStorage.getItem("luluSaveV2")).ownedSkins || []).includes("shabbatino")`)), JSON.stringify([hg, L]));
      if (L) t.check(`…only the down payment left her pocket (${c0 - (await coins())} = ${hg.price - L.principal})`, c0 - (await coins()) === hg.price - L.principal);
      const led = await t.L(`JSON.parse(localStorage.getItem("luluBankLedger") || "null")`);
      t.check("…the device ledger has the loan", !!led && !!led.loans && Object.keys(led.loans).length >= 1);
      t.check("one car loan at a time: a second is refused plainly", (await g(`ctx.bank.blocked("car")`)) === "one");
      await closeAll();
    });

    await step("the statement + 📱 Wallet", async () => {
      if (!carLoan) return;
      await g(`ctx.bank.debug.days(7)`);
      const st = await g(`ctx.bank.debug.S.book.stmt`);
      t.check(`the statement carries the loan's payment (${st && st.loanDue})`, !!st && st.loanDue === carLoan.per && (await g(`ctx.bank.due`)) === carLoan.per, JSON.stringify(st));
      await g(`ctx.phone.openPhone("messages", { pin: "bank" })`);
      await t.frames(12);
      const head = await t.L(`(() => { const h = document.querySelector(".lp-head"); return h ? h.textContent : ""; })()`);
      t.check(`📱 the Wallet's header says Wallet ("${head.trim().slice(0, 40)}")`, /Wallet/.test(head) && !/Messages/.test(head));
      const txt = await t.L(`(document.querySelector(".bk-ph") || {}).textContent || ""`);
      t.check("📱 › 💳 Wallet shows the loan: what's left, the payment, Pay due, Pay off", /Loans/.test(txt) && /Shabbatino/i.test(txt) && /Pay due/.test(txt) && /Pay off/.test(txt), txt.slice(0, 300));
      await t.shot("bankloans-wallet");
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
        const r = await t.L(`(() => { const e = document.querySelector(".bk-ph"); if (!e) return null; const r = e.getBoundingClientRect(); const small = [...e.querySelectorAll("button")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 44 || b.height < 40).length; return { l: Math.round(r.left), r: Math.round(r.right), w: innerWidth, small }; })()`);
        t.check(`📱 Wallet with a loan fits ${w} × ${h}, every control ≥ 44 × 40`, !!r && r.l >= 0 && r.r <= r.w && r.small === 0, JSON.stringify(r));
        await t.shot(`bankloans-wallet-${w > h ? "side" : "up"}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });

    await step("the ladder: a letter → frozen → the car held → the hearing → the plan", async () => {
      if (!carLoan) return;
      const id = carLoan.id;
      await g(`(ctx.bank.debug.S.acct.bal = 0, true)`);
      await setCoins(0);
      const L = () => g(`ctx.bank.debug.S.book.loans[${JSON.stringify(id)}]`);
      const s0 = (await g(`ctx.bank.score()`)).score;
      await g(`ctx.bank.debug.days(3)`);
      t.check(`missed the due day → 1 behind, a late fee (${(await L()).extra}), a letter in the mail`, (await L()).missed === 1 && (await L()).extra > 0 && (await g(`ctx.bank.debug.S.mail.some(m => m.k === "loanLate" && !m.read)`)));
      t.check(`…the score feels it (${s0} → ${(await g(`ctx.bank.score()`)).score})`, (await g(`ctx.bank.score()`)).score < s0);
      await g(`ctx.bank.readMail()`);
      t.check("📬 the letter → the statement card", await t.until(`!!document.querySelector(".card.bk-stc") && !document.getElementById("screen").classList.contains("hidden")`, "the letter", 8000));
      await t.frames(8);
      const lt = await t.L(`document.querySelector(".card.bk-stc").textContent`);
      t.check("…the letter names the loan and what's due", /Shabbatino/i.test(lt) && /due/i.test(lt), lt.slice(0, 240));
      await t.shot("bankloans-letter");
      await phoneSizes(".card.bk-stc", "the default letter");
      await t.L(`document.getElementById("bkStDone").click()`); await t.frames(6);
      await g(`ctx.bank.debug.days(7)`);
      t.check("two behind → FROZEN: no new loan, the cards frozen", (await L()).missed === 2 && (await g(`ctx.bank.blocked("home")`)) === "frozen");
      t.check(`…said plainly: "${(await g(`ctx.bank.blockLine("frozen")`)).slice(0, 80)}"`, (await g(`ctx.bank.blockLine("frozen")`)).length > 10);
      await g(`ctx.bank.debug.days(7)`);
      const w = await g(`ctx.cars.where("shabbatino")`);
      t.check(`three behind → the Shabbatino is held at the dealer (${w && w.kind} · ${w && w.name}), said plainly`, (await L()).missed === 3 && !!w && w.kind === "repo" && /Mazelati/.test(w.name) && (await g(`ctx.bank.debug.S.mail.some(m => m.k === "repo")`)), JSON.stringify(w));
      t.check("…her other car is untouched (never her last car)", ((await g(`ctx.cars.where("pink")`)) || {}).kind !== "repo");
      t.check("…📱 Your cars says where it is", /held at Mazelati/.test(await g(`(ctx.cars.list().find(c => c.key === "shabbatino") || {}).where || ""`)));
      await g(`(ctx.bank.debug.S.called = -1, true)`);
      await g(`ctx.bank.debug.LO.collectorTick(10)`);
      t.check("📞 Mendy (collections) calls — once this played day", (await g(`ctx.bank.debug.S.called`)) === (await g(`ctx.bank.debug.S.played`)));
      await g(`(ctx.phone.hangUp && ctx.phone.hangUp(true), true)`); await t.frames(6);
      await g(`ctx.bank.debug.days(7)`);
      t.check("four behind → a hearing on the docket (Courtroom 2B)", (await L()).missed === 4 && (await L()).court && (await g(`ctx.bank.debug.S.mail.some(m => m.k === "court")`)));
      // the hearing's ruling: the plan (a tenth of what she earns until she's caught up)
      await g(`ctx.bank.debug.LO.toPlan(${JSON.stringify(id)})`);
      const d0 = (await L()).due;
      await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(1000); m.flushShared(); return true; })`);
      await t.frames(3);
      t.check(`on the plan: 1 000 earned → 100 to the loan, 900 hers (due ${d0} → ${(await L()).due})`, (await coins()) === 900 && (await L()).due === d0 - 100, JSON.stringify([await coins(), await L()]));
      t.check("never below 0, never the home, never her last car", (await coins()) >= 0 && (await g(`ctx.bank.debug.S.acct.bal`)) >= 0);
      // (coins added outside the plan's reach — the test's own top-up isn't earnings)
      await t.L(`import("./js/features/bank/index.js").then(B => import("./js/core/save.js").then(m => { B.GARN.skip = true; try { m.wallet.add(50000 - m.wallet.coins); m.flushShared(); } finally { B.GARN.skip = false; } return m.wallet.coins; }))`);
      const paid = await g(`ctx.bank.payDue()`);
      const L2 = await L();
      t.check(`💸 Pay what's due (${paid}) → caught up: the car is back, the plan ends, not frozen`, paid > 0 && L2.missed === 0 && L2.due === 0 && !L2.plan && !L2.repo && (await g(`ctx.cars.where("shabbatino").kind`)) !== "repo" && (await g(`ctx.bank.blocked("home")`)) === "", JSON.stringify(L2));
      // early payoff: two taps in the Wallet
      const pf = await g(`ctx.bank.payoffFor("shabbatino")`), c1 = await coins();
      const n = await g(`ctx.bank.payOff(${JSON.stringify(id)})`);
      t.check(`🏁 paid off early: ${n} (≤ what was owed), the loan's gone`, n === pf && c1 - (await coins()) === pf && !(await g(`ctx.bank.debug.S.book.loans[${JSON.stringify(id)}]`)));
    });

    let homeId = null;
    await step("the bank's loan officer: a home loan", async () => {
      // (a year on, the old misses faded from her file — today's lesson is the screen, not the score; the officer's decline
      //  in her own words is checked below)
      const low = await g(`ctx.bank.blockLine("score", { need: 540 })`);
      t.check(`a score too low → the officer says so in one plain line: "${low.slice(0, 90)}"`, /540/.test(low));
      await g(`(ctx.bank.debug.S.book.late = 0, ctx.bank.debug.S.book.lateAt = -1, ctx.bank.debug.S.repoAt = -1, true)`);
      await g(`(ctx.heist.debug.enterBank(), true)`);
      if (!t.check("into the bank lobby", await roomReady())) return;
      await t.frames(10);
      const D = await g(`(() => { const r = window.__interiors.room; const h = r.hots.find(h => h.id === "mortgage"); return h ? { x: h.x, z: h.z } : null; })()`);
      const toDesk = async () => { await g(`(() => { const L = window.__interiors.room.lulu.obj; L.position.set(${D.x}, 0, ${D.z} + 0.2); L.rotation.y = Math.PI; return true; })()`); await t.frames(4); await t.tap(0); await t.frames(6); };
      await toDesk();
      const o = await pickOpt(/A home loan/);
      t.check("✋ → the desk is the bank's loan officer: 🏠 a home loan / just asking", o.ok && o.opts.some(x => /Just asking/.test(x)), (o.opts || []).join(" | "));
      const p = await pickOpt(/🏠/);
      t.check("…today's listings", p.ok, (p.opts || []).join(" | "));
      await toChoice(20);
      t.check("🏠 → the same financing screen, the bank's", (await screenUp(".bk-loanc")) || await t.until(`!!document.querySelector(".card.bk-loanc") && !document.getElementById("screen").classList.contains("hidden")`, "the mortgage screen", 12000), JSON.stringify(await dlg()));
      await t.frames(8);
      const txt = await t.L(`document.querySelector(".card.bk-loanc").textContent`);
      t.check("…a home, the bank, three terms", /bank/i.test(txt) && (await t.L(`document.querySelectorAll(".card.bk-loanc .bk-term").length`)) === 3, txt.slice(0, 240));
      await t.shot("bankloans-mortgage");
      await phoneSizes(".card.bk-loanc", "the realtor's mortgage screen");
      const n0 = await g(`ctx.realestate.count()`);
      await t.L(`document.getElementById("bkSign").click()`); await t.frames(10);
      await toChoice(20);
      const H = (await loans()).find(x => x.kind === "home");
      homeId = H && H.what;
      t.check(`✍️ → the home is hers on a bank loan (${H && H.label}: ${H && H.principal} borrowed, ${H && H.per} × ${H && H.terms})`, !!H && (await g(`ctx.realestate.count()`)) === n0 + 1 && (await g(`ctx.realestate.owns(${JSON.stringify(homeId)})`)), JSON.stringify(H));
      await closeAll();
      // the switch off: the desk is realestate's own again
      await g(`ctx.bank.debug.on(false)`);
      await toDesk();
      const off = await toChoice();
      t.check("the switch off → the desk's own menu (Buy a home with a mortgage), no bank words", off.some(x => /Buy a home with a mortgage/.test(x)) && !off.some(x => /A home loan|Pay what's due/.test(x)), off.join(" | "));
      await closeAll();
      await g(`ctx.bank.debug.on(true)`);
      await leaveRoom();
    });

    await step("a lien stops a sale; selling pays the loan first", async () => {
      if (!homeId) return;
      const H = await g(`ctx.bank.loanOn(${JSON.stringify(homeId)})`);
      await g(`(ctx.bank.debug.S.book.loans[${JSON.stringify(H.id)}].lien = true, true)`);
      t.check("a lien stands → no sale (said plainly at the office)", (await g(`ctx.realestate.debug.RN.sell(${JSON.stringify(homeId)})`)) === null && (await g(`ctx.realestate.owns(${JSON.stringify(homeId)})`)) && /lien/i.test(await g(`ctx.bank.blockLine("lien")`)));
      await g(`(ctx.bank.debug.S.book.loans[${JSON.stringify(H.id)}].lien = false, true)`);
      const q = await g(`ctx.realestate.debug.RN.quote(${JSON.stringify(homeId)})`);
      const c0 = await coins();
      const r = await g(`ctx.realestate.debug.RN.sell(${JSON.stringify(homeId)})`);
      t.check(`sold: the bank's ${q.bank} first, ${q.net} to her${q.short ? ` (she brought ${q.short})` : ""} — the loan is gone`, !!r && !(await g(`ctx.bank.loanOn(${JSON.stringify(homeId)})`)) && (await coins()) - c0 === q.net - q.short && !(await g(`ctx.realestate.owns(${JSON.stringify(homeId)})`)), JSON.stringify([q, (await coins()) - c0]));
    });

    await step("the carry-over (ONE mortgage system)", async () => {
      await g(`ctx.bank.debug.on(false)`);
      const r = await g(`(() => { const R = ctx.realestate, MG = R.debug.MG; const rec = R.listings()[0]; if (!rec) return null; const p = MG.plan(R.valueOf(rec), 0.2, { days: 20, fee: 0.1 }); const ok = MG.take(rec, p).ok; const m = R.debug.S.mortgage[rec.id]; if (!m) return { ok }; m.paid = 300; m.n = 3; m.missed = 2; return { ok, id: rec.id, owed: m.total - m.paid, fee: m.fee }; })()`);
      t.check("(the switch off: an old per-day mortgage, 2 payments missed)", !!r && r.ok, JSON.stringify(r));
      if (!r || !r.ok) { await g(`ctx.bank.debug.on(true)`); return; }
      await g(`ctx.bank.debug.on(true)`);
      await g(`ctx.realestate.debug.MG.tick()`);
      const L = await g(`ctx.bank.debug.S.book.loans[${JSON.stringify(r.id)}] || null`);
      const owed = L ? L.total - L.paid : -1;
      t.check(`the switch on → the bank carries it at exactly what's left (${r.owed} → ${owed}); the old record is gone`, !!L && owed === r.owed && L.fee === r.fee && L.carried && !(await g(`ctx.realestate.debug.S.mortgage[${JSON.stringify(r.id)}]`)), JSON.stringify(L));
      t.check("…2 missed carried: frozen, but the home is still hers (no foreclosure, ever)", !!L && L.missed === 2 && (await g(`ctx.realestate.owns(${JSON.stringify(r.id)})`)) && (await g(`ctx.bank.blocked("home")`)) === "frozen");
      t.check("ctx.bank.worth() counts the loan as debt", (await g(`ctx.bank.worth().debt`)) >= owed);
    });
  },
};
