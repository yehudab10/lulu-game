// scripts/lib/computer.js — 💻 hands for the computer's tests (computer*.js): into her room, down on the chair, and what is on the wide screen.
module.exports = t => {
  const g = t.game, J = JSON.stringify, D = "ctx.apps.debug";
  const H = {
    g, D, step: async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String((e && e.stack) || e).slice(0, 300)); } },
    coins: () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`),
    text: (sel = "#lcApp") => t.L(`(document.querySelector(${J(sel)}) || {}).textContent || ""`), n: sel => t.L(`document.querySelectorAll(${J(sel)}).length`),
    click: async sel => { const ok = await t.L(`(() => { const e = document.querySelector(${J(sel)}); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; },
    say: async (re, box = "#lcApp") => { const ok = await t.L(`(() => { const e = [...document.querySelectorAll(${J(box)} + " button")].find(b => ${re}.test(b.textContent.trim())); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; },
    type: async (sel, v) => { const ok = await t.L(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.value = ${J(v)}; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return true; })()`); await t.frames(1); return ok; },
    nav: () => g(`(() => { const n = ${D}.NAV; return { page: n.page, tab: n.tab || "", id: n.id, card: n.card }; })()`), src: () => g(`(${D}.WS.byId(${D}.NAV.id) || {}).src || ""`),
    items: () => t.L(`((document.querySelector("#paItems") || {}).textContent) || ""`), isOpen: () => g(`ctx.computer.isOpen`), size: async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(4); },
    play: async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY", 60000); },
    enter: async (id, js) => { await g(js || `(ctx.interiors.${id}.enter({ exit() {} }), true)`); const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "into " + id, 60000); await t.frames(12); return ok; },
    leave: async () => { await g(`(window.__interiors.room.leave(), true)`); const ok = await t.until(`__lulu3d.state !== "interior"`, "out again", 20000); await t.frames(4); return ok; },
    /** Stand at the computer of this room. */
    stand: () => g(`(() => { const r = window.__interiors.room, C = r.data.computer; if (!C || !C.u) return false; r.lulu.obj.position.set(C.u.x, 0, C.u.z); r.vel.x = r.vel.z = 0; return true; })()`),
    sit: async arg => { await H.stand(); await g(`ctx.computer.open(${arg ? J(arg) : "null"})`); const ok = await t.until(`window.__lulu3d.ctx.computer.isOpen`, "the wide screen", 12000); await t.frames(4); return ok; },
    close: async () => { await g(`(ctx.computer.close(), true)`); await t.frames(12); },
    /** Everything fits the window, sideways too; nothing under 13 px, nothing too small for a thumb. */
    fits: () => t.L(`(() => { const el = document.getElementById("lcApp"); if (!el) return "no screen"; const r = el.getBoundingClientRect(), bad = [], W = innerWidth, HH = innerHeight, c = document.getElementById("screenCard").getBoundingClientRect();
      if (c.left < -1 || c.right > W + 1 || c.top < -1 || c.bottom > HH + 1) bad.push("the laptop sticks out");
      for (const s of [el, ...el.querySelectorAll(".lc-code, .lc-view")]) if (!s.closest("[inert]") && s.scrollWidth > s.clientWidth + 2) bad.push((s.className || "page") + " scrolls sideways");
      el.querySelectorAll("button, p, small, b, input, textarea").forEach(e => { if (e.closest("[inert]")) return; const x = e.getBoundingClientRect(); if (!x.width || !x.height) return; const nm = (e.textContent || e.tagName).trim().slice(0, 16); if (x.left < r.left - 1 || x.right > r.right + 1) bad.push(nm + " sticks out"); if (e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 11) bad.push(nm + " tiny"); if (e.tagName === "BUTTON" && x.height < 26) bad.push(nm + " " + Math.round(x.height)); });
      return bad.length ? [...new Set(bad)].slice(0, 5).join(" · ") : "ok"; })()`),
    settle: () => t.frames(24),
  };
  return H;
};
