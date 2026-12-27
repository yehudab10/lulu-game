// 🏦 BANK ACCOUNTS (features/bank — ci/bank, roadmap 56; the owner 2026-12-06: "bank accounts and credit cards").
// Landing 1 — the account, the debit card, the score, 📱 › 💳 Wallet:
//   • THE SWITCH OFF (the page has no ?bank=1): nothing a player sees changes — the teller is "💬 Talk to the teller", the
//     ATM says CHECK BALANCE, no 💳 row in 📱, a short pocket can't buy (no debit)
//   • on: heist's bank lobby (no second bank) — ✋ the teller → open an account (free) → the account card; deposit 200 /
//     withdraw 20 move exactly that between her pocket and the account; the card fits a phone upright + sideways, every
//     control ≥ 44 × 40
//   • the DEBIT CARD: a buy with a short pocket goes through and the rest comes from the account (no prompt)
//   • what reaches the account: a court fine (levyCoins) — yes; a pickpocket — no; a bet at the casino — no (cash only)
//   • the score: the teller says it in words; it moves for the right reasons (played days up, a warrant down)
//   • 📱 💬 Messages › 💳 Wallet: balances, the score + the two things moving it; fits upright
//   • the ATM out front: "🏧 USE THE ATM" → the same card; Dina's mode: none of it
module.exports = {
  name: "bank",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,foot,useit,usables,heist,law,phone,cityhall,cameras",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); m.flushShared(); return m.wallet.coins; })`);
    const bal = () => g(`ctx.bank.debug.S.acct.bal`);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`(ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), true)`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.opts.length) return d.opts;
        if (d.open && await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) { await t.frames(6); continue; }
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
    /** Read the dialogue's line (typing finished) without answering it. */
    const lineNow = async () => { let last = "", same = 0; for (let k = 0; k < 60; k++) { const d = await dlg(); if (!d.open) return last; if (d.text === last) { if (++same >= 3) return d.text; } else { last = d.text; same = 0; } await t.frames(5); } return last; };
    const closeAll = async () => { for (let k = 0; k < 40 && await g(`ctx.dialogOpen`); k++) { const d = await dlg(); if (d.opts.length) await pickOpt(/Not today|Never mind|Back|✖|‹/); else await t.tap(0); await t.frames(3); } };
    const roomReady = () => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside a room", 20000);
    const leaveRoom = async () => { await g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); return t.until(`__lulu3d.state === "footRun" && !window.__interiors.room`, "back out on foot", 12000); };
    const tellerHot = () => g(`(() => { const r = window.__interiors.room; const h = r && r.hots.find(h => h.id === "teller"); return h ? { x: h.x, z: h.z, label: typeof h.label === "function" ? h.label() : h.label } : null; })()`);
    const toTeller = async () => { const h = await tellerHot(); await g(`(() => { const L = window.__interiors.room.lulu.obj; L.position.set(${h.x}, 0, ${h.z} + 0.6); L.rotation.y = Math.PI; return true; })()`); await t.frames(4); await t.tap(0); await t.frames(6); };
    const cardUp = () => t.L(`(() => { const c = document.querySelector(".card.bk-card"); return !!c && !document.getElementById("screen").classList.contains("hidden"); })()`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    const fits = async (w, h, sel) => {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(8);
      return t.L(`(() => { const c = document.querySelector(${JSON.stringify(sel)}); if (!c) return null; const r = c.getBoundingClientRect(); const small = [...c.querySelectorAll(".menu .btn, button")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 44 || b.height < 40).length;
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), small, sh: c.scrollHeight, ch: c.clientHeight }; })()`);
    };
    const fitOk = (r, w, h) => !!r && r.top >= 0 && r.bottom <= h && r.left >= 0 && r.right <= w && r.small === 0 && r.sh <= r.ch + 2;

    // ── into Lakewood, on foot ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await g(`(ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    const atAtm = async () => {
      const ok = await t.L(`import("./js/features/useit/town.js").then(T => { const c = __lulu3d.ctx, F = c.foot.debug.F, D = T.townDebug, sp = c.town.spot("bank"); if (!sp || sp.cx == null) return false;
        const a = D.modelPt(sp, D.ATM.x, D.ATM.z), w = D.modelPt(sp, D.ATM.x, D.ATM.stand + 0.8); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = Math.atan2(a.x - w.x, a.z - w.z); c.foot.facing = F.lulu.obj.rotation.y; F.phase = "walk"; return true; })`);
      await t.frames(10);
      return ok;
    };

    // ════ THE SWITCH OFF ════
    await step("switch off", async () => {
      t.check("off: ctx.bank.on is false (no ?bank=1 on this page)", (await g(`ctx.bank.on`)) === false && (await g(`ctx.bank.balance`)) === 0);
      t.check("off: no 💳 Wallet row in 📱 Messages", !(await g(`ctx.phone.pins().includes("bank")`)));
      await setCoins(10);
      const r = await t.L(`import("./js/features/garage/buy.js").then(m => m.buyItem("pepper"))`);
      t.check("off: a short pocket can't buy (no debit card)", !r.ok && (await coins()) === 10, JSON.stringify(r));
      if (await atAtm()) t.check("off: the ATM says 🏧 CHECK BALANCE", (await label()) === "🏧 CHECK BALANCE", String(await label()));
      await g(`(ctx.heist.debug.enterBank(), true)`);
      if (await roomReady()) {
        await t.frames(10);
        t.check("off: the teller is heist's 💬 Talk to the teller", ((await tellerHot()) || {}).label === "💬 Talk to the teller", JSON.stringify(await tellerHot()));
        await leaveRoom();
      }
    });

    // ════ ON ════
    await g(`(ctx.bank.debug.on(true), ctx.bank.debug.reset(), true)`);
    await setCoins(500);
    await step("the teller opens an account", async () => {
      await g(`(ctx.heist.debug.enterBank(), true)`);
      if (!t.check("into the bank lobby", await roomReady())) return;
      await t.frames(10);
      t.check("on: the teller's ✋ is 🏦 Talk to the teller — your account", ((await tellerHot()) || {}).label === "🏦 Talk to the teller — your account");
      await toTeller();
      const o = await toChoice();
      t.check("…she pitches an account: Open (free) / Just chatting / Not today", o.length === 3 && /Open an account/.test(o[0]), o.join(" | "));
      await t.shot("bank-teller-pitch");
      // (her pane was a solid board: nobody saw the teller, and the chat was filmed straight down the brass rail over her window)
      await t.frames(20); const W = await g(`(() => { const R = window.__interiors.room, T = ctx.THREE, c = ctx.view.camera, h = R.byId.teller.p.obj.position.clone(); h.y += 1.5; const d = h.clone().sub(c.position), D = d.length(), rc = new T.Raycaster(c.position, d.normalize(), 0.05, D - 0.4); rc.camera = c;
        const solid = x => (x.object.visible || x.object.userData.inShell) && !(x.object.material.transparent && x.object.material.opacity < 0.5), hit = rc.intersectObjects(R.rayRoots(), true).filter(solid).map(x => x.object.material.name); rc.set(c.position, new T.Vector3(0, -1, 0)); rc.near = 0; rc.far = 0.45; return { hit, under: rc.intersectObjects(R.rayRoots(), true).filter(solid).map(x => x.object.material.name) }; })()`);
      t.check("…and she's in the picture: through her glass, no brass rail under the lens", !W.hit.length && !W.under.length, JSON.stringify(W));
      await pickOpt(/Open an account/);
      for (let k = 0; k < 20 && !(await cardUp()); k++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(6); }
      t.check("…an account opens (free) and the account card shows", (await g(`ctx.bank.open`)) && (await cardUp()) && (await coins()) === 500 && (await bal()) === 0);
      await t.frames(12);
      await t.shot("bank-teller-card");
      await t.L(`document.getElementById("bkDep200").click()`); await t.frames(6);
      t.check("Deposit 200 → 300 on her, 200 in the bank", (await coins()) === 300 && (await bal()) === 200, JSON.stringify([await coins(), await bal()]));
      await t.L(`document.getElementById("bkWd20").click()`); await t.frames(6);
      t.check("Withdraw 20 → 320 on her, 180 in the bank", (await coins()) === 320 && (await bal()) === 180);
      const txt = await t.L(`document.querySelector(".card.bk-card").textContent`);
      t.check("the card shows both balances", /320/.test(txt) && /180/.test(txt) && /In the bank/.test(txt), txt.slice(0, 120));
      const emojiBtn = await t.L(`[...document.querySelectorAll(".card.bk-card .menu .btn")].filter(b => /\\p{Extended_Pictographic}/u.test(b.textContent)).length`);
      t.check("no emoji as a button's picture", emojiBtn === 0);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        const r = await fits(w, h, ".card.bk-card");
        t.check(`the account card fits ${w} × ${h}, every control ≥ 44 × 40`, fitOk(r, w, h), JSON.stringify(r));
        await t.shot(`bank-card-${w > h ? "side" : "up"}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await t.frames(4);
      await t.L(`document.getElementById("bkDone").click()`); await t.frames(6);
      t.check("Done closes the card", !(await cardUp()));
      // the score, in her words
      await toTeller();
      await pickOpt(/credit score/);
      const sl = await lineNow();
      const sc = await g(`ctx.bank.score()`);
      t.check(`📈 the teller says the score in words (${sc.score}, ${sc.tier})`, sl.includes(String(sc.score)) && sl.includes(sc.tier) && sc.score >= 300 && sc.score <= 850, sl.slice(0, 160));
      await closeAll();
      await leaveRoom();
    });

    await step("the debit card", async () => {
      await setCoins(10);
      const b0 = await bal();
      const r = await t.L(`import("./js/features/garage/buy.js").then(m => m.buyItem("pepper"))`);
      t.check("a 15-coin buy with 10 on her goes through: 10 from the pocket, 5 from the account (no prompt)", r.ok && (await coins()) === 0 && (await bal()) === b0 - 5 && !(await g(`ctx.dialogOpen`)), JSON.stringify([r, await coins(), await bal()]));
      const r2 = await t.L(`import("./js/features/garage/buy.js").then(m => m.buyItem("megapack"))`);
      t.check("…but not past what's in the account (an 80 buy with 0 + 175 works, a 9 000 one doesn't)", r2.ok && (await t.L(`import("./js/features/garage/buy.js").then(m => m.buyExtra("test", "big", 9000).ok)`)) === false);
    });

    await step("what reaches the account", async () => {
      await setCoins(30);
      const b0 = await bal();
      const paid = await t.L(`import("./js/features/law/rules.js").then(m => m.levyCoins(50))`);
      t.check("a court fine of 50 with 30 on her: 30 from the pocket, 20 from the account (the law reaches a bank account)", paid === 50 && (await coins()) === 0 && (await bal()) === b0 - 20, JSON.stringify([paid, await bal(), b0]));
      await setCoins(20);
      const b1 = await bal();
      const took = await t.L(`import("./js/features/underworld/common.js").then(m => m.takeCoins(60, "test"))`);
      t.check("a pickpocket takes only what's on her — the account is safe", took === 20 && (await bal()) === b1, JSON.stringify([took, await bal()]));
      await setCoins(0);
      const bet = await t.L(`import("./js/features/casino/purse.js").then(m => ({ can: m.canBet(10), took: m.take(10, "test") }))`);
      t.check("a casino bet with 0 on her and coins in the bank: refused (a bet is cash only, never the card)", !bet.can && !bet.took && (await bal()) === b1, JSON.stringify(bet));
    });

    await step("the score moves for the right reasons", async () => {
      const s0 = (await g(`ctx.bank.score()`)).score;
      await g(`ctx.bank.debug.days(10)`);
      const s1 = await g(`ctx.bank.score()`);
      t.check(`10 played days with the bank → up 20 (${s0} → ${s1.score}), "You've banked … with us" among the top two`, s1.score === s0 + 20 && s1.top.some(p => p.id === "age"), JSON.stringify(s1.top));
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = ["JAYWALKING"]; }); return true; })`);
      const s2 = await g(`ctx.bank.score()`);
      t.check(`an open warrant → down 60 (${s1.score} → ${s2.score}), and it's the first thing named`, s2.score === s1.score - 60 && s2.top[0].id === "warrant", JSON.stringify(s2.top));
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; }); return true; })`);
    });

    await step("📱 › 💳 Wallet", async () => {
      await setCoins(42);
      t.check("📱 💬 Messages has the 💳 Wallet row", await g(`ctx.phone.pins().includes("bank")`));
      await g(`ctx.phone.openPhone("messages", { pin: "bank" })`);
      await t.frames(10);
      const txt = await t.L(`(document.querySelector(".bk-ph") || {}).textContent || ""`);
      const sc = await g(`ctx.bank.score().score`);
      t.check("…balances, the score and what moves it", /In the bank/.test(txt) && txt.includes(String(sc)) && /What moves it most/.test(txt) && /42/.test(txt), txt.slice(0, 200));
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.frames(8);
      await t.shot("bank-wallet-up");
      const ov = await t.L(`(() => { const e = document.querySelector(".bk-ph"); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: innerWidth }; })()`);
      t.check("…fits a phone held upright", !!ov && ov.l >= 0 && ov.r <= ov.w, JSON.stringify(ov));
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(6);
    });

    await step("the ATM", async () => {
      if (!await atAtm()) { t.check("the ATM is there", false); return; }
      t.check("with an account the ATM says 🏧 USE THE ATM", (await label()) === "🏧 USE THE ATM", String(await label()));
      await t.key("e");
      t.check("…→ the account card (ATM)", await t.until(`!!document.querySelector(".card.bk-card.atm") && !document.getElementById("screen").classList.contains("hidden")`, "the ATM card", 12000));
      await t.frames(10);
      await t.shot("bank-atm");
      const b0 = await bal(), c0 = await coins();
      await t.L(`document.getElementById("bkWd20").click()`); await t.frames(6);
      t.check("…withdraw 20 at your own bank's ATM: no fee", (await bal()) === b0 - 20 && (await coins()) === c0 + 20);
      await t.L(`document.getElementById("bkDone").click()`); await t.frames(6);
    });

    await step("Dina's mode", async () => {
      await g(`(ctx.G.mode = "dina", true)`);
      t.check("Dina's mode: none of it (off, no row, no debit)", (await g(`ctx.bank.on`)) === false && !(await g(`ctx.phone.pins().includes("bank")`)) && (await g(`ctx.bank.cover(5)`)) === false);
      await g(`(ctx.G.mode = "cruise", true)`);
    });
  },
};
