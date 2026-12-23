// 📱 THE PHONE, SIMPLE (ci/phone, roadmap 81 — the owner 2026-12-21: "so much buttons … a cluttered ui of scrolling. I want
// simplicity"). What must stay true so it can't re-clutter:
//   • the home screen never scrolls — the smallest phone, upright and sideways
//   • a RICH save's 💬 Messages shows ≤ 7 rows (Ima's list + what's new + ONE "Show all"); her things are in 🔑 My stuff
//   • every list of more than 7 rows folds itself (first 5 + "Show all · N"), a tap opens the rest
//   • ONE door: ctx.phone.add({ kind }) — notice → Messages · owned / tool → My stuff · person → 📞 Contacts; addPin = alias
//   • ‹ Back / ☰ Menu ≥ 44 px; a TOUCH pass with real taps (the 📱 corner → My stuff → a row → ‹ Back → Back home)
//   • keys: Tab opens it with the focus on an icon; nothing in the inbox is deleted by looking
const SIZES = [[390, 844], [844, 390], [667, 375], [320, 568], [568, 320]];

module.exports = {
  name: "phonesimple",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game, L = t.L;
    await L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → in the world", await t.until(`__lulu3d.state === "footRun"`, "footRun", 30000));
    await t.frames(20);

    // ── the one door ──
    await g(`(ctx.phone.add({ kind: "notice", id: "tNotice", row: () => ({ icon: "🔔", title: "Test notice", sub: "something happened" }) }),
      ctx.phone.add({ kind: "owned", id: "tOwned", icon: "🧪", title: "Test thing", sub: "hers" }),
      ctx.phone.addPin({ id: "tAlias", row: () => ({ icon: "🧫", title: "Old pin", sub: "via addPin" }), render(el) { el.innerHTML = '<p id="tAliasV">alias view</p>'; } }), true)`);
    const where = await g(`ctx.phone.where()`);
    t.check("door: a notice goes to 💬 Messages, owned + an old addPin to 🔑 My stuff", where.notices.includes("tNotice") && where.mine.includes("tOwned") && where.mine.includes("tAlias") && !where.notices.includes("tAlias"), JSON.stringify(where));
    await g(`(ctx.phone.openPhone("messages", { pin: "tAlias" }), true)`); await t.frames(4);
    t.check("…the old way in (openPhone('messages', { pin })) opens it where it lives now", await L(`!!document.querySelector('.lp-appv[data-app="mine"] #tAliasV')`));
    await g(`(ctx.phone.closePhone(), true)`);
    await g(`(ctx.phone.add({ kind: "person", id: "tPerson", row: () => ({ icon: "🧑‍🔧", title: "Test person", sub: "call me" }), render(el) { el.innerHTML = '<p id="tPersonV">hi</p>'; } }), true)`);
    if (await g(`!!(ctx.community && ctx.community.addContact)`)) {
      await g(`(ctx.phone.openPhone("community"), true)`); await t.frames(4);
      await L(`(() => { const m = document.querySelector("#lpApp .lp-more"); if (m) m.click(); })()`); await t.frames(2);
      t.check("…a person goes to 📞 Contacts", await L(`[...document.querySelectorAll("#lpApp [data-ct]")].some(b => /Test person/.test(b.textContent))`));
      t.check("…and not to My stuff", !(await g(`ctx.phone.where()`)).mine.includes("tPerson"));
      await g(`(ctx.phone.closePhone(), true)`);
    }

    // ── a RICH save: texts from many senders + every pin on ──
    await L(`(async () => { const I = await import("/3d/js/features/phone/inbox.js");
      for (const p of I._allPins()) { try { if (p.row()) p.visible = () => true; } catch (e) { /* its row needs real data */ } }
      for (let i = 0; i < 14; i++) I.post({ from: "Sender " + i, emoji: "💬", msg: "message " + i, thread: "t" + i, need: true }); return true; })()`);
    await g(`((ctx.stocks && ctx.stocks.account && ctx.stocks.account(true)), 1)`);      // (a rich player HAS an account: without one Stocks is an invitation, under what is hers)
    const kept = await g(`ctx.phone.inbox.msgs.length`);
    for (const [w, h] of SIZES) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(6);
      await g(`(ctx.phone.closePhone(), ctx.phone.openPhone(), true)`); await t.frames(8);
      const home = await L(`(() => { const h = document.querySelector(".lp-home"), g = document.querySelector(".lp-grid"); if (!h) return null;
        const r = g.getBoundingClientRect(), icons = [...g.querySelectorAll(".lp-app")], b = h.getBoundingClientRect();
        return { scroll: Math.max(h.scrollHeight - h.clientHeight, g.scrollHeight - g.clientHeight), n: icons.length, cut: icons.filter(i => i.getBoundingClientRect().bottom > b.bottom + 1).length }; })()`);
      t.check(`${w}×${h}: the home screen never scrolls, every icon on it`, !!home && home.scroll <= 2 && !home.cut && home.n >= 6, JSON.stringify(home));
      await g(`(ctx.phone._dbg.openApp("messages"), true)`); await t.frames(8);
      const m = await L(`(() => { const a = document.getElementById("lpApp"); const rows = [...a.querySelectorAll(".lp-row")].filter(e => e.offsetParent !== null);
        return { rows: rows.length, more: !!a.querySelector(".lp-more"), shelf: a.querySelectorAll(".lp-shelf, .lp-stile").length }; })()`);
      t.check(`${w}×${h}: rich Messages ≤ 7 rows, the rest behind ONE "Show all", no shelf of her things`, m.rows <= 7 && m.more && !m.shelf, JSON.stringify(m));
      const bar = await L(`[...document.querySelectorAll(".lp-fb")].map(b => Math.round(b.getBoundingClientRect().height))`);
      t.check(`${w}×${h}: ‹ Back / ☰ Menu ≥ 44 px`, bar.length === 2 && bar.every(x => x >= 44), JSON.stringify(bar));
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    // ── her money: ≤ 2 taps from the home screen (📱 → My stuff → 💳 Wallet / 📈 Stocks on screen), no scrolling ──
    await g(`(ctx.phone.closePhone(), ctx.phone.openPhone(), true)`); await t.frames(4);
    await L(`document.getElementById("lpa_mine").click()`); await t.frames(6);
    const money = await L(`(() => { const box = document.querySelector(".lp-appbody").getBoundingClientRect();
      return ["bank", "stocks"].map(id => { const b = document.querySelector('#lpApp [data-pin="' + id + '"]'); if (!b) return id + ":none"; const r = b.getBoundingClientRect();
        return b.offsetParent !== null && r.bottom <= box.bottom + 1 ? "" : id + ":below"; }).filter(Boolean); })()`);
    t.check("rich save: 📱 → 🔑 My stuff → her Wallet + Stocks on screen (2 taps, no scrolling)", !money.length, JSON.stringify(money));
    // ── Show all opens the rest ──
    await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("messages"), true)`); await t.frames(6);
    const before = await L(`[...document.querySelectorAll("#lpApp .lp-row")].filter(e => e.offsetParent !== null).length`);
    await L(`document.querySelector("#lpApp .lp-more").click()`); await t.frames(3);
    const after = await L(`({ n: [...document.querySelectorAll("#lpApp .lp-row")].filter(e => e.offsetParent !== null).length, more: !!document.querySelector("#lpApp .lp-more") })`);
    t.check("Show all → every row, the button gone", after.n > before + 5 && !after.more, `${before} → ${JSON.stringify(after)}`);
    t.check("looking deletes nothing from the inbox", (await g(`ctx.phone.inbox.msgs.length`)) === kept);
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);

    // ── the left-overs (coordinator 2026-12-21): Jobs opens ON the shifts · the Map's places start on screen upright ·
    //    a contact that needs her is first ──
    const firstRow = sel => L(`(() => { const a = document.getElementById("lpApp"), r = [...a.querySelectorAll(${JSON.stringify(sel)})].find(e => e.offsetParent !== null); if (!r) return null;
      const ab = a.getBoundingClientRect(), rb = r.getBoundingClientRect(); return { top: Math.round(rb.top - ab.top), bottom: Math.round(rb.bottom - ab.top), view: a.clientHeight, scroll: a.scrollHeight - a.clientHeight }; })()`);
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
      await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("jobs"), true)`); await t.frames(8);
      const j = await firstRow(".lp-row:not(.lp-mini)");
      t.check(`${w}×${h}: 💼 Jobs on foot opens ON a job she can take (no card pushing it down)`, !!j && j.bottom <= j.view + 1 && j.top < 140, JSON.stringify(j));
      await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("lapmap"), true)`); await t.frames(10);
      const p = await firstRow(".pin-row");
      t.check(`${w}×${h}: 🗺️ Map — the first place row is on screen without scrolling`, !!p && p.bottom <= p.view + 1, JSON.stringify(p));
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    await L(`import("/3d/js/features/cityhall/tax.js").then(m => { m.addLine("tax", "Property tax (test)", 40); return true; })`);
    await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("community"), true)`); await t.frames(6);
    const firstCt = await L(`(() => { const b = document.querySelector("#lpApp .lp-tiles > .lp-row"); return b ? (b.dataset.ct || b.dataset.org || "") : ""; })()`);
    t.check("📞 a bill owed → City Hall is the FIRST contact", firstCt === "cityhall", firstCt);
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);

    // ── TOUCH: real taps ──
    const tap = async sel => { const r = await L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.offsetParent === null) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
      if (!r) return false; await t.page.touchscreen.tap(r.x, r.y); await t.frames(6); return true; };
    t.check("touch: the 📱 corner opens the phone", await tap("#phoneBtn, .phone-btn, #lpCorner") && await g(`ctx.phone.isOpen`), await L(`(document.querySelector("#phoneBtn, .phone-btn, #lpCorner") || {}).id || "no corner button"`));
    if (!(await g(`ctx.phone.isOpen`))) await g(`(ctx.phone.openPhone(), true)`);
    t.check("touch: 🔑 My stuff opens", await tap("#lpa_mine") && await L(`!!document.querySelector('.lp-appv[data-app="mine"]')`));
    t.check("touch: a row opens its page", await tap('#lpApp [data-pin="tOwned"]') && await L(`/hers/.test(document.getElementById("lpApp").textContent)`));
    t.check("touch: ‹ Back → the list, ‹ Back → home", await tap("#lpBackBtn") && await L(`!!document.querySelector('#lpApp [data-pin="tOwned"]')`) && await tap("#lpBackBtn") && await L(`!!document.querySelector(".lp-home")`));
    await tap("#lpBackBtn");
    t.check("touch: ‹ Back on home closes the phone", !(await g(`ctx.phone.isOpen`)));

    // ── keys ──
    await t.page.keyboard.press("Tab"); await t.frames(6);
    t.check("keys: Tab opens it, the focus on an icon", await g(`ctx.phone.isOpen`) && await L(`!!document.querySelector(".lp-app.focus")`));
    await t.page.keyboard.press("Tab"); await t.frames(4);
  },
};
