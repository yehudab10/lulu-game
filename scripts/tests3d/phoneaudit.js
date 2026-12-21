// 📱 THE PHONE AUDIT (ci/phone, roadmap 81 — the owner 2026-12-21: "I want simplicity"). Not a pass / fail test of the
// game: it opens the phone with a NEW save and a RICH one (every pinned row a feature can show, forced on; texts from a
// dozen senders; the top phone), upright 390×844 and sideways 844×390, screenshots every screen and writes what it counted
// (icons, rows, buttons, nodes, how far each screen scrolls, time to open) to PHONEAUDIT_OUT (JSON). PHONEAUDIT_PICS=<dir>
// keeps the pictures. Run: SMOKE3D_ONLY=phoneaudit PHONEAUDIT_PICS=… PHONEAUDIT_OUT=… node scripts/smoke3d.js
const fs = require("fs");
const path = require("path");
const PICS = process.env.PHONEAUDIT_PICS || "";
const OUT = process.env.PHONEAUDIT_OUT || "";
const SIZES = { up: [390, 844], side: [844, 390] };

const MEASURE = `(() => {
  const card = document.querySelector("#screenCard"), body = document.getElementById("lpApp") || document.querySelector(".lp-home");
  const sc = document.querySelector(".lp-appbody") || document.querySelector(".lp-home");
  const vis = e => e.offsetParent !== null;
  const btns = card ? [...card.querySelectorAll("button, .nav")].filter(vis) : [];
  const small = btns.filter(b => { const r = b.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length;
  return { nodes: card ? card.querySelectorAll("*").length : 0, buttons: btns.length, small,
    rows: body ? body.querySelectorAll(".lp-row, .lp-tile, .pin-row, .lp-thr").length : 0,
    scroll: sc ? Math.max(0, sc.scrollHeight - sc.clientHeight) : 0, view: sc ? sc.clientHeight : 0,
    firstRow: (() => { const r = body && [...body.querySelectorAll(".lp-row:not(.lp-mini), .pin-row")].find(e => e.offsetParent !== null); return r && sc ? Math.round(r.getBoundingClientRect().top - sc.getBoundingClientRect().top) : null; })(),
    labels: btns.map(b => (b.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40)).filter(Boolean).slice(0, 60) };
})()`;

module.exports = {
  name: "phoneaudit",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game, R = { new: {}, rich: {} };
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → in the world", await t.until(`__lulu3d.state === "footRun"`, "footRun", 30000));
    await t.frames(20);
    const shot = async name => { if (PICS) await t.page.screenshot({ path: path.join(PICS, name + ".png") }); };
    const pass = async (save, shapes) => {
      for (const shape of shapes) {
        const [w, h] = SIZES[shape];
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(8);
        const o = R[save][shape] = { screens: {} };
        const t0 = await t.L(`performance.now()`);
        await g(`(ctx.phone.closePhone(), ctx.phone.openPhone(), true)`);
        o.openMs = await t.L(`(() => { const ctx = __lulu3d.ctx, n = window.__luluRealNow || performance.now.bind(performance); ctx.phone.closePhone(); const a = n(); ctx.phone.openPhone(); document.querySelector("#screenCard").getBoundingClientRect(); return +(n() - a).toFixed(1); })()`);
        await t.frames(10);
        o.apps = await g(`ctx.phone.apps()`);
        o.registered = await g(`ctx.phone._dbg.APPS.map(a => a.id + (a.home === false ? "(hidden)" : ""))`);
        o.screens.home = await t.L(MEASURE);
        await shot(`${save}-${shape}-home`);
        o.handoff = await g(`ctx.phone._dbg.APPS.filter(a => a.open && !a.render).map(a => a.id)`);
        for (const id of o.apps.filter(x => !o.handoff.includes(x))) {
          await g(`(ctx.phone._dbg.openApp(${JSON.stringify(id)}), true)`);
          await t.frames(10);
          if (!(await g(`ctx.phone.isOpen`))) { o.screens[id] = "hand-off"; await g(`(ctx.phone.openPhone(), true)`); await t.frames(6); continue; }
          o.screens[id] = await t.L(MEASURE);
          await shot(`${save}-${shape}-${id}`);
          await g(`(ctx.phone.closePhone(), ctx.phone.openPhone(), true)`); await t.frames(6);
        }
        if (save === "rich" && shape === "up") {
          o.pins = await g(`ctx.phone.pins()`);
          for (const p of o.pins) {
            await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("messages", { pin: ${JSON.stringify(p)} }), true)`);
            await t.frames(8);
            o.screens["pin:" + p] = await t.L(MEASURE);
            await shot(`${save}-${shape}-pin-${p}`);
          }
        }
        await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      }
    };
    await pass("new", ["up", "side"]);
    // ── the RICH save: every pin a feature can show (forced on where its row draws), texts from a dozen senders, the Ultra
    const forced = await t.L(`(async () => {
      const I = await import("/3d/js/features/phone/inbox.js");
      const st = await import("/3d/js/features/phonestore/state.js").catch(() => null);
      const D = await import("/3d/js/features/phonestore/data.js").catch(() => null);
      if (st && D) { st.SV.owned = D.PHONES.map(p => p.id); st.SV.model = D.PHONES[D.PHONES.length - 1].id; }
      const ctx = __lulu3d.ctx, all = I._allPins ? I._allPins() : null;
      const out = { ok: [], bad: [] };
      for (const p of (all || [])) { let r = null; try { r = p.row(); } catch (e) { r = null; }
        if (r) { p.visible = () => true; out.ok.push(p.id); } else out.bad.push(p.id); }
      const S = [["City Hall", "🏛️", "Your property tax bill is due Friday: 120 coins.", "city hall"], ["Realtor", "🔑", "The seller said yes. Come sign.", "realtor"],
        ["The Bank", "🏦", "Your loan payment went through.", "bank"], ["The Fixer", "🕶️", "Got a job for you. Meet me under the bridge.", "fixer"],
        ["JFK Dispatch", "✈️", "A fare is waiting at Terminal 5.", "jfk"], ["Ima", "👩", "Don't forget the challah!", null], ["Avigail", "💅", "are u coming tonight??", null],
        ["Mottel", "🥤", "Machine on Avenue J is jammed again.", "route"], ["Gelt Street", "📈", "Your shares went up 4 %.", "stocks"], ["Marshal Diaz", "🚔", "Federal hearing Tuesday.", "federal"],
        ["Tuvia's Towing", "🚗", "Your car is at the impound lot.", null], ["Court", "⚖️", "Your court date is Monday.", null], ["Heshy", "🏊", "lol", null], ["Dovi", "📱", "Your new phone is in!", null]];
      for (const [from, emoji, msg, thread] of S) I.post({ from, emoji, msg, thread: thread || undefined, need: true });
      out.apps = !!(ctx.apps && ctx.apps.live);
      return out;
    })()`);
    R.forced = forced;
    await pass("rich", ["up", "side"]);
    // ── driving: the 📻 station switch beside the 📱 · the pause menu (no Photo mode) ──
    await g(`(ctx.phone.closePhone(), ctx.foot && ctx.foot.debug && ctx.foot.debug.getIn && ctx.foot.debug.getIn(), true)`);
    if (await t.until(`__lulu3d.state === "playing"`, "driving", 30000)) {
      for (const shape of ["up", "side"]) {
        const [w, h] = SIZES[shape];
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(30);
        await shot(`drive-${shape}-radio-switch`);
        await t.tap(9); await t.frames(10);
        R["pause-" + shape] = await t.L(`[...document.querySelectorAll("#screenCard .btn")].map(b => b.textContent.replace(/\s+/g, " ").trim()).filter(Boolean)`);
        await shot(`drive-${shape}-pause-menu`);
        await t.tap(9); await t.frames(10);
      }
    }
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
    t.check("audit written", true, OUT || "(no PHONEAUDIT_OUT)");
  },
};
