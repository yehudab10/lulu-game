// 💳 CREDIT CARDS (features/bank — ci/bank landing 2, roadmap 56): the cards, in the browser, with the switch on.
//   • the teller: 💳 Apply for a card → the bank's list → declined in Gitty's own words (the score it wants + hers),
//     then (after played days on time) approved with a limit
//   • PAY WITH (one setting in 📱): on the card, a buy leaves the pocket alone and goes on the card; cash = no debit;
//     the card refuses a bet / a fine / bail / a tax / a down payment
//   • the statement every 7 played days → 📬 the mailbox's mail (the statement card) + the 📱 row; pay it in full there
//   • late: a letter + a late fee; two late → FROZEN (a frozen card won't charge); paying the minimum thaws it
//   • points → a perk (never coins); the TKA card skips the 3 % foreign fee abroad, the Bagel pays it
//   • the ATM card has "Pay my statement"; 📱 › 💳 Wallet shows the cards, pay-with + the statement and fits a phone
//     upright + sideways; the statement card fits both too, every control ≥ 44 × 40
module.exports = {
  name: "bankcards",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,foot,useit,usables,heist,law,phone,cityhall,cameras,perks,bank",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); m.flushShared(); return m.wallet.coins; })`);
    const bal = () => g(`ctx.bank.debug.S.acct.bal`);
    const card = id => g(`(ctx.bank.debug.S.book.cards[${JSON.stringify(id)}] || null)`);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`(ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), true)`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 400) : "", opts }; })()`);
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
    const lineNow = async () => { let last = "", same = 0; for (let k = 0; k < 60; k++) { const d = await dlg(); if (!d.open) return last; if (d.text === last) { if (++same >= 3) return d.text; } else { last = d.text; same = 0; } await t.frames(5); } return last; };
    const closeAll = async () => { for (let k = 0; k < 40 && await g(`ctx.dialogOpen`); k++) { const d = await dlg(); if (d.opts.length) await pickOpt(/Not today|Never mind|Back|✖|No thanks|‹/); else await t.tap(0); await t.frames(3); } };
    const roomReady = () => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside a room", 20000);
    const leaveRoom = async () => { await g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); return t.until(`__lulu3d.state === "footRun" && !window.__interiors.room`, "back out on foot", 12000); };
    const tellerHot = () => g(`(() => { const r = window.__interiors.room; const h = r && r.hots.find(h => h.id === "teller"); return h ? { x: h.x, z: h.z } : null; })()`);
    const toTeller = async () => { const h = await tellerHot(); await g(`(() => { const L = window.__interiors.room.lulu.obj; L.position.set(${h.x}, 0, ${h.z} + 0.6); L.rotation.y = Math.PI; return true; })()`); await t.frames(4); await t.tap(0); await t.frames(6); };
    const screenUp = sel => t.L(`!!document.querySelector(${JSON.stringify(sel)}) && !document.getElementById("screen").classList.contains("hidden")`);
    const fits = async (w, h, sel) => {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(8);
      return t.L(`(() => { const c = document.querySelector(${JSON.stringify(sel)}); if (!c) return null; const r = c.getBoundingClientRect(); const small = [...c.querySelectorAll(".menu .btn, button")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 44 || b.height < 40).length;
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), small, sh: c.scrollHeight, ch: c.clientHeight }; })()`);
    };
    const fitOk = (r, w, h) => !!r && r.top >= 0 && r.bottom <= h + 1 && r.left >= 0 && r.right <= w && r.small === 0;
    const buy = (fn, ...a) => t.L(`import("./js/features/garage/buy.js").then(m => m.${fn}(${a.map(x => JSON.stringify(x)).join(", ")}))`);

    // ── into Lakewood, on foot, the switch on, an account with 600 in it ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await g(`(ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    t.check("the switch is on for this test (enable=bank)", await g(`ctx.bank.on`));
    await g(`(ctx.bank.debug.reset(), ctx.bank.openAccount(), true)`);
    await setCoins(900);
    await g(`ctx.bank.deposit(600)`);
    t.check("an account with 600 in it, 300 on her", (await bal()) === 600 && (await coins()) === 300, JSON.stringify([await bal(), await coins()]));

    await step("the teller: declined, then approved", async () => {
      await g(`(ctx.heist.debug.enterBank(), true)`);
      if (!t.check("into the bank lobby", await roomReady())) return;
      await t.frames(10);
      await toTeller();
      const o = await pickOpt(/Apply for a card/);
      t.check("the teller's menu has 💳 Apply for a card", o.ok, (o.opts || []).join(" | "));
      const list = await toChoice();
      t.check("…the bank's cards: the starter, the Plain Bagel, the Onyx", list.some(x => /Kugel Starter/.test(x)) && list.some(x => /Plain Bagel/.test(x)) && list.some(x => /Onyx/.test(x)), list.join(" | "));
      await pickOpt(/Plain Bagel/);
      const no = await lineNow();
      const sc = (await g(`ctx.bank.score()`)).score;
      t.check(`declined in the teller's words — the score it wants (640) and hers (${sc})`, /640/.test(no) && no.includes(String(sc)) && !(await card("plain")), no.slice(0, 200));
      await t.shot("bankcards-declined");
      await closeAll();
      // 30 played days with the bank (the account's age) → past 640
      await g(`ctx.bank.debug.days(30)`);
      await toTeller();
      await pickOpt(/Apply for a card/);
      await pickOpt(/Plain Bagel/);
      const yes = await lineNow();
      const c = await card("plain");
      t.check(`approved — "Approved! The Plain Bagel, a ${c && c.limit} limit"`, !!c && c.limit > 0 && /Approved/.test(yes) && yes.includes(c.limit.toLocaleString("en-US")), yes.slice(0, 200));
      await t.shot("bankcards-approved");
      await closeAll();
      t.check("…and she now pays with it (the first card becomes the pay-with)", (await g(`ctx.bank.payWith()`)) === "plain");
      await leaveRoom();
    });

    await step("pay with", async () => {
      if (!(await card("plain"))) return;
      await setCoins(50);
      const b0 = await bal(), c0 = (await card("plain")).bal;
      const r = await buy("buyItem", "pepper");
      const c1 = await card("plain");
      t.check("on the card: a 15 buy leaves the pocket (50) and the account alone and goes on the card", r.ok && (await coins()) === 50 && (await bal()) === b0 && c1.bal === c0 + 15 && c1.pts >= 15, JSON.stringify([r, await coins(), c1]));
      t.check("canPay: the card covers a 300 buy with 50 on her", await t.L(`import("./js/features/garage/buy.js").then(m => m.canPay(300, "item"))`));
      const refused = await g(`["bet", "fine", "bail", "tax", "down", "card"].filter(k => ctx.bank.charge(10, k))`);
      t.check("the card refuses a bet / a fine / bail / a tax / a down payment / another card's bill", refused.length === 0, JSON.stringify(refused));
      await g(`ctx.bank.setPayWith("cash")`);
      await setCoins(5);
      const r2 = await buy("buyItem", "pepper");
      t.check("pay with CASH: a short pocket can't buy (no card, no debit)", !r2.ok && (await coins()) === 5);
      await g(`ctx.bank.setPayWith("plain")`);
      await setCoins(300);
    });

    await step("the statement in the mailbox + 📱", async () => {
      if (!(await card("plain"))) return;
      await buy("buyExtra", "test", "a", 200);
      const owed = await g(`ctx.bank.owed`);
      await g(`ctx.bank.debug.days(7)`);
      const st = await g(`ctx.bank.statement`);
      t.check(`a statement every 7 played days: ${st && st.total} owed (= ${owed}), minimum ${st && st.min}, due in 3 played days`, !!st && st.total === owed && st.min === Math.max(10, Math.ceil(owed * 0.1)) && st.due - (await g(`ctx.bank.debug.S.played`)) === 3, JSON.stringify(st));
      t.check("📬 the bank's mail waits (unread)", (await g(`ctx.bank.debug.S.mail.filter(m => !m.read).length`)) >= 1);
      await g(`ctx.bank.readMail()`);
      t.check("the mail → the statement card", await t.until(`!!document.querySelector(".card.bk-stc") && !document.getElementById("screen").classList.contains("hidden")`, "the statement", 8000));
      await t.frames(8);
      const txt = await t.L(`document.querySelector(".card.bk-stc").textContent`);
      t.check("…the card, its balance, the minimum, the due day", /Plain Bagel/.test(txt) && txt.includes(String(st.min)) && /day/.test(txt), txt.slice(0, 200));
      await t.shot("bankcards-statement");
      for (const [w, h] of [[390, 844], [844, 390]]) {
        const r = await fits(w, h, ".card.bk-stc");
        t.check(`the statement fits ${w} × ${h}, every control ≥ 44 × 40`, fitOk(r, w, h), JSON.stringify(r));
        await t.shot(`bankcards-statement-${w > h ? "side" : "up"}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(4);
      await t.L(`document.getElementById("bkStDone").click()`); await t.frames(6);
      const row = await t.L(`import("./js/features/bank/ui.js").then(m => m.pinRow())`);
      t.check(`📱 › 💳 Wallet's row says what's due ("${row.sub}")`, new RegExp(`${st.min} due`).test(row.sub), JSON.stringify(row));
    });

    await step("late → a letter, frozen, thawed", async () => {
      if (!(await card("plain"))) return;
      const before = (await card("plain")).bal, s0 = (await g(`ctx.bank.score()`)).score;
      await g(`ctx.bank.debug.days(3)`);
      const after = (await card("plain")).bal;
      t.check(`missed the due day → a late fee (${after - before}) + a letter in the mail`, after - before === 15 && (await g(`ctx.bank.debug.S.mail.some(m => m.k === "late" && !m.read)`)), JSON.stringify([before, after]));
      t.check(`the score feels it (${s0} → ${(await g(`ctx.bank.score()`)).score})`, (await g(`ctx.bank.score()`)).score < s0 + 6);
      await g(`ctx.bank.debug.days(7)`);
      t.check("two statements late → FROZEN: the card won't charge", (await g(`ctx.bank.debug.R.isFrozen(ctx.bank.debug.S.book)`)) && !(await g(`!!ctx.bank.charge(5, "item")`)));
      await g(`ctx.bank.readMail()`); await t.frames(10);
      await t.shot("bankcards-frozen-letter");
      const t0 = await t.L(`document.querySelector(".card.bk-stc").textContent`);
      t.check("the statement shows FROZEN + the letter", /FROZEN/.test(t0) && /letter from the bank/i.test(t0), t0.slice(0, 160));
      await setCoins(2000);
      await t.L(`document.getElementById("bkPayFull").click()`); await t.frames(8);
      t.check("Pay in full on the statement → nothing owed on this statement, thawed", !(await g(`ctx.bank.debug.R.isFrozen(ctx.bank.debug.S.book)`)) && (await g(`ctx.bank.statement.left.full`)) === 0, JSON.stringify(await g(`ctx.bank.statement`)));
      await t.L(`document.getElementById("bkStDone").click()`); await t.frames(6);
    });

    await step("points → a perk, never coins", async () => {
      await g(`(ctx.bank.debug.S.book.cards.plain.pts = 200, true)`);
      const c0 = await coins();
      const r = await g(`ctx.bank.redeem("coffee")`);
      t.check("150 points → ☕ a coffee perk; not one coin", r.ok && (await coins()) === c0 && (await g(`!!(ctx.perks && ctx.perks.has && ctx.perks.has("coffee"))`)) && (await card("plain")).pts === 50, JSON.stringify(r));
    });

    await step("abroad: the TKA card skips the foreign fee", async () => {
      const r = await t.L(`import("./js/features/bank/rules.js").then(R => import("./js/features/bank/data.js").then(D => { const d = id => D.CARDS.find(c => c.id === id); const B = R.blankBook(), A = R.blankAccount(); R.openAccount(A, 0); const f = { score: 800, flownTka: true }; R.apply(B, A, d("plain"), f, 0); R.apply(B, A, d("tka"), f, 0); return { bagel: R.charge(B, d("plain"), 200, "item", true).cost, tka: R.charge(B, d("tka"), 200, "item", true).cost, home: R.charge(B, d("plain"), 200, "item", false).cost }; }))`);
      t.check(`200 abroad: ${r.bagel} on the Bagel, ${r.tka} on the TKA card; ${r.home} at home`, r.bagel === 206 && r.tka === 200 && r.home === 200, JSON.stringify(r));
    });

    await step("the ATM + 📱 Wallet", async () => {
      await buy("buyExtra", "test", "b", 120);
      await g(`ctx.bank.atm()`);
      t.check("the ATM card", await t.until(`!!document.querySelector(".card.bk-card.atm")`, "the ATM card", 8000));
      await t.frames(8);
      t.check("…has \"Pay my statement\"", !!(await t.L(`document.getElementById("bkBill") && document.getElementById("bkBill").textContent`)));
      await t.shot("bankcards-atm");
      await t.L(`document.getElementById("bkDone").click()`); await t.frames(6);
      await g(`ctx.phone.openPhone("messages", { pin: "bank" })`);
      await t.frames(12);
      const txt = await t.L(`(document.querySelector(".bk-ph") || {}).textContent || ""`);
      t.check("📱 › 💳 Wallet: pay-with, the card, the statement line", /Pay with/.test(txt) && /Plain Bagel/.test(txt) && /Statement No\./.test(txt), txt.slice(0, 260));
      await t.L(`(document.querySelector('.bk-pwb[data-pw="debit"]') || {}).click && document.querySelector('.bk-pwb[data-pw="debit"]').click()`); await t.frames(6);
      t.check("…a tap on Debit sets pay-with", (await g(`ctx.bank.payWith()`)) === "debit");
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
        const r = await t.L(`(() => { const e = document.querySelector(".bk-ph"); if (!e) return null; const r = e.getBoundingClientRect(); const small = [...e.querySelectorAll("button")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 44 || b.height < 40).length; return { l: Math.round(r.left), r: Math.round(r.right), w: innerWidth, small }; })()`);
        t.check(`📱 Wallet fits ${w} × ${h}, every control ≥ 44 × 40`, !!r && r.l >= 0 && r.r <= r.w && r.small === 0, JSON.stringify(r));
        await t.shot(`bankcards-wallet-${w > h ? "side" : "up"}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
    });

    await step("worth()", async () => {
      const w = await g(`ctx.bank.worth()`);
      t.check(`ctx.bank.worth(): ${JSON.stringify(w)}`, !!w && typeof w.net === "number" && w.banked === (await bal()) && w.debt === (await g(`ctx.bank.owed`)) && typeof w.score === "number");
    });
  },
};
