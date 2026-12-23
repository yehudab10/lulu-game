// 🎟️ The Tri-State Mazel Lottery (features/lottery — ci/lottery; the owner 2026-12-04: "Maybe lottery tickets now that
// the game is 18+"). A wager under golden rule 5's casino exception, so this checks the casino's rules:
//   • the maths: every scratch-off's return from its table is well under 1 (0.6 – 0.8), the Kvetch 5's ≈ 0.5; every
//     printed card reads back as exactly its saved prize (a winning card shows one win, a losing one none)
//   • the draw is the same for two pages on the same date (this page + Node), differs by date, and is drawn at 9 PM NY
//   • the machine stands by Lakewood's makolet: ✋ LOTTO → its card; buy → the price is gone from the SAVED wallet before
//     the card shows anything, the ticket's prize is in the save; scratch (strokes on the silver) → a half-scratched card;
//     scratch it all → the result on the card, a small win paid once
//   • keep a card for later → reload → the same ticket, the same print, scratch it from the bag → paid
//   • an older save code can't un-lose a ticket (the device ledger)
//   • a big win (≥ 500) waits for City Hall's Taxes window → paid minus the 10 % fee
//   • a Kvetch 5 quick pick: checked against the night's numbers after the draw; the 📱 › 🎟️ shows the draw
//   • the card + the machine fit a phone upright (390 × 844) and sideways (844 × 390)
//   • the 18+ switch off (?adult=0): OUT OF ORDER, nothing can be bought, no 📱 row
module.exports = {
  name: "lottery",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,foot,useit,usables,shops,cityhall,phone",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const D = `ctx.lottery.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); m.flushShared(); return m.wallet.coins; })`);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };

    // ── the maths (from the tables) ──
    const m = await t.L(`Promise.all([import("./js/features/lottery/odds.js"), import("./js/features/lottery/data.js")]).then(([O, Dd]) => {
      const games = Object.entries(Dd.GAMES).map(([k, G]) => { const r = O.rtp(G); let bad = 0; for (let s = 0; s < 400; s++) { for (const [win] of G.tiers.concat([[0]])) { const c = O.layout(G, win, s * 7919 + 13); if (O.readCard(G, c) !== win) bad++; } } return { k, rtp: +r.rtp.toFixed(4), hit: +r.hit.toFixed(3), bad, price: G.price }; });
      return { games, draw: +O.drawRtp(Dd.DRAW).rtp.toFixed(4), a: O.drawNumbers(Dd.DRAW, "2026-12-04"), b: O.drawNumbers(Dd.DRAW, "2026-12-05") };
    })`);
    for (const x of m.games) t.check(`🪙 ${x.k} (${x.price}): returns ${(x.rtp * 100).toFixed(1)} % (a real house edge), wins ${(x.hit * 100).toFixed(0)} % of the time; every print reads back as its prize`, x.rtp > 0.6 && x.rtp < 0.8 && x.bad === 0, JSON.stringify(x));
    t.check(`🌙 Kvetch 5 returns ${(m.draw * 100).toFixed(1)} % (≈ half)`, m.draw > 0.4 && m.draw < 0.55);
    // the same draw on another "page": Node imports the very same module
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "lottery");
    const [ON, DN] = await Promise.all([import(url.pathToFileURL(path.join(base, "odds.js")).href), import(url.pathToFileURL(path.join(base, "data.js")).href)]);
    const nodeA = ON.drawNumbers(DN.DRAW, "2026-12-04");
    t.check(`the night's numbers are the same on two pages (${m.a.join(" ")} = ${nodeA.join(" ")}) and change by date (${m.b.join(" ")})`, JSON.stringify(m.a) === JSON.stringify(nodeA) && JSON.stringify(m.a) !== JSON.stringify(m.b) && m.a.length === 5);
    const clk = await g(`(() => { const C = ${D}.CL; const t0 = Date.UTC(2026, 11, 4, 23, 0), t1 = Date.UTC(2026, 11, 5, 3, 0); return { k0: C.ticketDay(t0), k1: C.ticketDay(t1), at: new Date(C.drawAt("2026-12-04")).toISOString(), summer: new Date(C.drawAt("2026-07-04")).toISOString() }; })()`);
    t.check(`drawn at 9 PM New York (${clk.at}, summer ${clk.summer}); a ticket bought at 6 PM is for tonight, at 10 PM for tomorrow`, clk.at === "2026-12-05T02:00:00.000Z" && clk.summer === "2026-07-05T01:00:00.000Z" && clk.k0 === "2026-12-04" && clk.k1 === "2026-12-05", JSON.stringify(clk));
    await g(`(${D}.machine.FORCE.holy = false, true)`);

    // ── to Lakewood's makolet on foot ──
    const atMachine = async () => {
      await g(`(() => { const m = ${D}.machine.MC.list.find(m => m.s.at === "makolet"), F = ctx.foot.debug.F; F.pos.set(m.s.sx, 0.05, m.s.sz); F.lulu.obj.position.set(m.s.sx, 0, m.s.sz); F.lulu.obj.rotation.y = Math.atan2(m.s.x - m.s.sx, m.s.z - m.s.sz); ctx.foot.facing = F.lulu.obj.rotation.y; F.phase = "walk"; ${D}.machine.FORCE.holy = false; return true; })()`);
      await t.tap(11);
      await t.frames(20);
    };
    const toMakolet = async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return false;
      await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), ${D}.machine.FORCE.holy = false, true)`);
      await g(`ctx.town.load("lakewood")`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood loads", 120000)) return false;
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000)) return false;
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return false;
      if (!await t.until(`${"__lulu3d.ctx.lottery.debug"}.machine.MC.list.some(m => m.s.at === "makolet")`, "the lotto machine by the makolet", 20000)) return false;
      await atMachine();
      return true;
    };
    if (!await toMakolet()) return;
    const prompt = await t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "")`);
    t.check(`✋ at the machine by the makolet: "${prompt.trim()}"`, /LOTTO/.test(prompt));
    // (the picture: a step to the side, facing the shop, so the machine stands beside her in the frame)
    await g(`(() => { const m = ${D}.machine.MC.list.find(m => m.s.at === "makolet"), F = ctx.foot.debug.F, ux = -m.s.oz, uz = m.s.ox, x = m.s.sx + ux * 1.5 + m.s.ox * 1.0, z = m.s.sz + uz * 1.5 + m.s.oz * 1.0; F.pos.set(x, 0.05, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = Math.atan2(-m.s.ox, -m.s.oz); ctx.foot.facing = F.lulu.obj.rotation.y; return true; })()`);
    await t.tap(11); await t.frames(40);
    await t.shot("machine");
    await atMachine();
    const card = `document.querySelector("#screenCard")`;
    const openM = async () => { await t.tap(0); return t.until(`!!document.querySelector("#screenCard .lt-m")`, "the machine's card", 10000); };
    if (!await openM()) return;
    t.check("…its card lists the four scratch-offs + the Kvetch 5", await t.L(`["lt_gefilte","lt_kugel","lt_mazel","lt_parking","lt_kvetch5"].every(id => !!document.querySelector("#screenCard #" + id))`));

    // ── buy: the price leaves the saved wallet BEFORE the card shows anything ──
    await step("buy + scratch", async () => {
      await setCoins(1000);
      await g(`(${D}.purse.FORCE.prize = 25, true)`);
      await t.L(`document.querySelector("#screenCard #lt_kugel").click()`);
      const mid = await t.L(`(() => { const S = JSON.parse(localStorage.getItem("lulu3dSave")).f.lottery, two = JSON.parse(localStorage.getItem("luluSaveV2")), tk = S.t[S.t.length - 1]; return { saved: two.totalCoins, win: tk.win, st: tk.st, seed: tk.seed, card: !!document.querySelector("#screenCard .lt-sc"), msg: (document.querySelector("#screenCard .lt-msg") || {}).textContent || "" }; })()`);
      t.check(`🥘 Find the Kugel bought: the saved wallet is 1000 − 5 = ${mid.saved} as the card opens, the ticket's prize (${mid.win}) is already in the save, nothing shown yet`, mid.saved === 995 && mid.win === 25 && mid.st === "new" && mid.card && !mid.msg, JSON.stringify(mid));
      // scratch half of it with strokes, like a finger would
      await t.frames(4);
      await g(`(() => { const S = ${D}.scratch; for (let y = 80; y < 200; y += 18) S.scratchSeg(20, y, 540, y + 6); return true; })()`);
      for (let i = 0; i < 6; i++) await t.frames(2);
      const half = await g(`(() => { const c = ${D}.scratch.SC.cur; return { done: [...c.done].filter(Boolean).length, n: c.rects.length, fin: c.finished, flakes: ${D}.scratch.flakes.some(f => f.life > 0) }; })()`);
      t.check(`half scratched: ${half.done} of ${half.n} spots showing, flakes flying, not finished`, half.done >= 2 && half.done < half.n && !half.fin && half.flakes, JSON.stringify(half));
      await t.shot("scratch-half");
      const c0 = await coins();
      await t.L(`document.querySelector("#screenCard #ltAll").click()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur && ${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "scratched it all", 10000);
      await t.frames(30);
      const c1 = await coins();
      const msg = await t.L(`document.querySelector("#screenCard .lt-msg").textContent`);
      t.check(`scratched: the result is on the card ("${msg.slice(0, 50)}"), +25 paid once (${c0} → ${c1})`, c1 === c0 + 25 && /25/.test(msg));
      await t.shot("scratch-won");
      // a loser: the price is gone, nothing back
      await g(`(${D}.purse.FORCE.prize = 0, true)`);
      await t.L(`document.querySelector("#screenCard #ltAgain").click()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur && !${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "another card", 10000);
      await g(`${D}.scratch.scratchAll()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "scratched", 10000);
      t.check("another (a loser): 5 gone, nothing back", await coins() === c1 - 5);
      // never below 0: with 3 coins a 5-coin card does nothing
      await setCoins(3);
      await t.L(`document.querySelector("#screenCard #ltBack").click()`);
      await t.until(`!!document.querySelector("#screenCard .lt-m")`, "back at the machine", 10000);
      const n0 = await g(`${D}.S.t.length`);
      await t.L(`document.querySelector("#screenCard #lt_kugel").click()`);
      await t.frames(3);
      t.check(`with 3 coins a 5-coin card: nothing bought, nothing taken (${await coins()})`, await coins() === 3 && await g(`${D}.S.t.length`) === n0 && await t.L(`!!document.querySelector("#screenCard .lt-m")`));
      await setCoins(1000);
    });

    // ── the layouts: the machine + the card on a phone, both ways ──
    await step("layouts", async () => {
      await g(`${D}.machine.showMenu("")`);
      await g(`(${D}.purse.FORCE.prize = 0, true)`);
      await t.L(`document.querySelector("#screenCard #lt_parking").click()`);
      await t.until(`!!document.querySelector("#screenCard .lt-sc")`, "a card", 10000);
      await g(`(() => { const S = ${D}.scratch; for (let y = 90; y < 170; y += 16) S.scratchSeg(30, y, 300, y + 10); return true; })()`);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(10);
        const r = await t.L(`(() => { const r = ${card}.getBoundingClientRect(), wr = document.querySelector("#screenCard .lt-wrap").getBoundingClientRect(), b = [...document.querySelectorAll("#screenCard .menu .btn")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), ww: Math.round(wr.width), wh: Math.round(wr.height), bb: Math.round(Math.max(...b.map(x => x.bottom))) }; })()`);
        t.check(`the scratch card fits ${w} × ${h} (card ${r.top}…${r.bottom}, the ticket ${r.ww} × ${r.wh})`, r.top >= 0 && r.bottom <= h && r.left >= 0 && r.right <= w && r.ww >= 240 && r.wh >= 150 && r.bb <= h, JSON.stringify(r));
        if (w < h) await t.shot("scratch-phone");
      }
      await g(`${D}.scratch.scratchAll()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "scratched", 10000);
      await g(`${D}.machine.showMenu("")`);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(8);
        const r = await t.L(`(() => { const r = ${card}.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; })()`);
        t.check(`the machine's card fits ${w} × ${h} (${r.top}…${r.bottom})`, r.top >= 0 && r.bottom <= h && r.left >= 0 && r.right <= w, JSON.stringify(r));
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await t.frames(5);
    });

    // ── a card kept for later survives a reload: the same ticket, the same print ──
    let keptId = null;
    await step("keep + reload", async () => {
      await g(`(${D}.purse.FORCE.prize = 10, true)`);
      await t.L(`document.querySelector("#screenCard #lt_gefilte").click()`);
      await t.until(`!!document.querySelector("#screenCard .lt-sc")`, "a card", 10000);
      const before = await g(`(() => { const c = ${D}.scratch.SC.cur; return { id: c.t.id, cells: JSON.stringify(c.card) }; })()`);
      keptId = before.id;
      await t.tap(1);         // ○ — keep it for later
      await t.frames(6);
      const kept = await g(`(() => { const tk = ${D}.S.t.find(x => x.id === ${JSON.stringify(keptId)}); return tk && tk.st; })()`);
      t.check(`○ keeps it in her bag unscratched (${kept})`, kept === "new");
      await t.L(`(document.querySelector("#screenCard #lt_leave") || { click() {} }).click()`);
      await t.frames(5);
      const c0 = await coins();
      if (!await t.boot()) return;
      const back = await g(`(() => { const tk = ${D}.S.t.find(x => x.id === ${JSON.stringify(keptId)}); return tk ? { st: tk.st, win: tk.win } : null; })()`);
      t.check(`reloaded: the same ticket waits, the same prize (${JSON.stringify(back)}), no coins moved (${await coins()} = ${c0})`, back && back.st === "new" && back.win === 10 && await coins() === c0);
      if (!await toMakolet()) return;
      if (!await openM()) return;
      t.check("…the machine offers to scratch it from her bag", await t.L(`!!document.querySelector("#screenCard #lt_bag")`));
      await t.L(`document.querySelector("#screenCard #lt_bag").click()`);
      await t.until(`!!document.querySelector("#screenCard .lt-sc")`, "the kept card", 10000);
      const after = await g(`JSON.stringify(${D}.scratch.SC.cur.card)`);
      t.check("…the very same print", after === before.cells);
      await g(`${D}.scratch.scratchAll()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "scratched", 10000);
      await t.frames(30);
      t.check(`…scratched: +10 (${c0} → ${await coins()})`, await coins() === c0 + 10);
    });

    // ── a big win waits for City Hall: paid there minus the city's processing fee ──
    await step("City Hall", async () => {
      await g(`(${D}.purse.FORCE.prize = 1000, true)`);
      await g(`${D}.machine.showMenu("")`);
      await t.L(`document.querySelector("#screenCard #lt_kugel").click()`);
      await t.until(`!!document.querySelector("#screenCard .lt-sc")`, "a card", 10000);
      const c0 = await coins();
      await g(`${D}.scratch.scratchAll()`);
      await t.until(`${"__lulu3d.ctx.lottery.debug"}.scratch.SC.cur.finished`, "scratched", 10000);
      await t.frames(20);
      const msg = await t.L(`document.querySelector("#screenCard .lt-msg").textContent`);
      t.check(`1,000 on a card: not paid at the machine — "${msg.slice(0, 60)}"`, await coins() === c0 && /City Hall/.test(msg) && await g(`ctx.lottery.bigWaiting().sum === 1000`));
      await t.L(`document.querySelector("#screenCard #ltDone").click()`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "away from the machine", 10000);
      await g(`(ctx.cityhall.debug.force.closed = 0, ctx.cityhall.debug.force.hour = 10, true)`);
      await g(`(() => { const sp = ctx.cityhall.spot(); ctx.foot.debug.F.pos.set(sp.x + sp.nx, 0.05, sp.z + sp.nz); return true; })()`);
      await g(`ctx.cityhall.enter()`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside city hall", 60000)) return;
      await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "win_taxes"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
      let ok = false;
      for (let i = 0; i < 60 && !ok; i++) {
        const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        const k = o.findIndex(x => /Claim/.test(x));
        if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); ok = true; break; }
        await t.tap(0); await t.frames(3);
      }
      t.check("the Taxes window offers to claim it", ok);
      for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(3); }
      await t.frames(20);
      t.check(`claimed at City Hall: +900 (1,000 − 100 processing) (${c0} → ${await coins()})`, await coins() === c0 + 900 && await g(`ctx.lottery.bigWaiting().n === 0`));
      await g(`(ctx.cityhall.debug.force.closed = null, ctx.cityhall.debug.force.hour = null, __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000);
    });

    // ── 🌙 a Kvetch 5 ticket: bought before the draw, checked after it; the 📱 shows the draw ──
    await step("Kvetch 5", async () => {
      await g(`(${D}.CL.T.now = Date.UTC(2026, 11, 4, 22, 0), true)`);         // (5 PM in New York)
      const win = await g(`ctx.lottery.drawNumbers("2026-12-04")`);
      const mine = [win[0], win[1], win[2]];
      for (let n = 1; mine.length < 5; n++) if (!win.includes(n)) mine.push(n);
      await g(`(${D}.purse.FORCE.nums = ${JSON.stringify(mine)}, true)`);
      const c0 = await coins();
      const tk = await g(`ctx.lottery.buy("kvetch5")`);
      t.check(`a quick pick for tonight (${tk.day}): 10 gone at once (${c0} → ${await coins()})`, tk.day === "2026-12-04" && await coins() === c0 - 10);
      t.check("…not checkable before the draw", await g(`${D}.toCheck().length === 0`));
      await g(`(${D}.CL.T.now = Date.UTC(2026, 11, 5, 3, 0), true)`);           // (10 PM: drawn)
      t.check("…after 9 PM it's ready to check", await g(`${D}.toCheck().length === 1`));
      // the 📱 › 🎟️: watch the draw
      const row = await t.L(`import("./js/features/phone/inbox.js").then(m => (m.pinsOf("owned").find(([d]) => d.id === "lottery") || [])[1] || null)`);
      t.check("…and 📱 says so: a ticket to check", !!row && /1 ticket to check/.test(row.sub) && row.badge === 1, JSON.stringify(row));
      t.check("📱 💬 Messages has the 🎟️ Lotto tickets row", await g(`ctx.phone.pins().includes("lottery")`));
      await g(`ctx.phone.openPhone("messages", { pin: "lottery" })`);
      if (!await t.until(`!!document.querySelector(".lt-ph .lt-watch")`, "the 🎟️ view in the 📱", 10000)) { console.log("   the phone:", JSON.stringify(await g(`({ open: ctx.phone.isOpen, paused: ctx.paused, dlg: ctx.dialogOpen, cut: !!(ctx.cutscene && ctx.cutscene.active()), text: [(document.getElementById("lpBody") || {}).innerHTML].map(h => String(h).slice(0, 500)), check: ${D}.toCheck().length })`)).slice(0, 700)); return; }
      await t.L(`document.querySelector(".lt-ph .lt-watch").click()`);
      await t.until(`!${"__lulu3d.ctx.lottery.debug"}.phone.PV.watch`, "the draw plays", 20000);
      await t.frames(20);
      const balls = await t.L(`[...document.querySelectorAll(".lt-ph .lt-ball")].map(b => +b.textContent)`);
      const lit = await t.L(`document.querySelectorAll(".lt-ph .lt-tix span.m").length`);
      t.check(`📺 the draw on the 📱: ${balls.join(" ")} (= tonight's numbers), her ticket lights up ${lit} matches`, JSON.stringify(balls) === JSON.stringify(win) && lit === 3);
      await t.shot("draw");
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(5);
      // checked at a machine: 3 numbers → 120
      const c1 = await coins();
      await atMachine();
      if (!await openM()) return;
      await t.L(`document.querySelector("#screenCard #lt_check").click()`);
      await t.frames(30);
      t.check(`🧾 checked at the machine: 3 of 5 → +120 (${c1} → ${await coins()})`, await coins() === c1 + 120);
      await t.L(`(document.querySelector("#screenCard #lt_leave") || { click() {} }).click()`);
      await g(`(${D}.CL.T.now = null, true)`);
    });

    // ── an older save code can't un-lose a ticket (this device's ledger) ──
    await step("ledger", async () => {
      const code = await t.L(`import("./js/features/meta/screens.js").then(m => m.saveToCode())`);
      const c0 = await coins();
      for (let i = 0; i < 3; i++) { await g(`(${D}.purse.FORCE.prize = 0, true)`); await g(`ctx.lottery.buy("mazel")`); }
      const lost = await coins();
      t.check(`three Mazel Millions bought (${c0} → ${lost})`, lost === c0 - 60);
      await t.L(`import("./js/features/meta/screens.js").then(m => { m.applySave(JSON.parse(decodeURIComponent(escape(atob(${JSON.stringify(code)}.slice(6)))))); })`);
      await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "reloaded with the old code", 120000);
      t.check(`the old code restored, but the 60 spent since still count (${await coins()} = ${lost})`, await coins() === lost, `restored ${await g(`${D}.BOOT.restored`)}`);
    });

    // ── the 18+ switch off ──
    await step("adult off", async () => {
      if (!await t.boot(module.exports.query + "&adult=0")) return;
      t.check("?adult=0: nothing can be bought", await g(`ctx.adult === false && ctx.lottery.open === false && ctx.lottery.buy("kugel").why === "closed"`));
      t.check("…no 🎟️ row in the 📱", await g(`!ctx.phone.pins().includes("lottery")`));
      if (!await toMakolet()) return;
      const l = await t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "")`);
      t.check(`…the machine still stands, OUT OF ORDER: "${l.trim()}"`, /out of order/i.test(l));
      await t.tap(0); await t.frames(10);
      t.check("…✋ opens nothing", await t.L(`!document.querySelector("#screenCard .lt-m")`));
      t.check("…its screen says so", await g(`${D}.machine.MC.list.every(m => m.key === "out")`));
    });
  },
};
