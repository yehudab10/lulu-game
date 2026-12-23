// scripts/lib/raid.js — 📦 hands for the raid's tests (computerraid*.js): the dialogs, the case, her desk, and the three keys nobody may touch.
module.exports = (t, H) => {
  const { g } = H, R = "ctx.computer.debug.raid", RW = {
    R, KEYS: ["lulu3dAppDrafts", "lulu3dApps", "lulu3dAppsGot"],
    keys: () => t.L(`JSON.stringify(["lulu3dAppDrafts", "lulu3dApps", "lulu3dAppsGot"].map(k => localStorage.getItem(k)))`),
    P: () => g(`JSON.parse(JSON.stringify(${R}.P))`), opts: () => t.L(`[...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`),
    text: () => t.L(`(document.querySelector("#dialog.open .text") || {}).textContent || ""`),
    /** Every line said in this room from now on, whole (a line on screen is still being typed): said() → text. */
    listen: () => g(`(() => { const r = window.__interiors.room; window.__said = []; if (!r.__ear) { r.__ear = 1; for (const k of ["say", "choose"]) { const f = r[k].bind(r); r[k] = (w, x, ...a) => { window.__said.push(w + ": " + x); return f(w, x, ...a); }; } } return true; })()`), said: () => t.L(`(window.__said || []).join(" | ")`),
    /** Read on until she is asked or it is over (heard: every line on the way). */
    read: async (heard = [], max = 90) => { for (let i = 0; i < max; i++) { const o = await RW.opts(); const x = await RW.text(); if (x && heard[heard.length - 1] !== x) heard.push(x); if (o.length) return o; if (await g(`ctx.dialogOpen`)) { await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); const y = await RW.text(); if (y && heard[heard.length - 1] !== y) heard.push(y); if ((await RW.opts()).length) continue; await t.L(`(() => { const d = document.getElementById("dialog"), r = d.getBoundingClientRect(); d.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + 20, clientY: r.top + 20 })); d.click(); return true; })()`); await t.frames(4); } else { await t.frames(12); if (!await g(`${R}.RT.busy`) && !await g(`ctx.dialogOpen`) && i > 3) return []; } } return []; },
    answer: async (re, heard = []) => { const o = await RW.read(heard), i = o.findIndex(x => re.test(x)); if (i >= 0) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${i}]; b.click(); b.click(); return true; })()`); await t.frames(6); } return i >= 0 ? o : null; },
    /** In, and out again on the street (not the title). */
    enter: async id => { await t.L(`import("./js/core/ctx.js").then(m => { m.ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => m.setState("footRun", { resume: "interior" }) }); return true; })`); const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "into " + id, 60000); await t.frames(12); return ok; },
    /** A case with `n` notes of weight `w` at `stage`, long enough ago. */
    kase: (n, w = 2, stage = 3, fed = false) => g(`(() => { const D = ${R}, P = D.P, E = D.E; Object.assign(P, E.blank(P.seed), { asked: P.asked }); P.t = 20000; for (let i = 0; i < ${n}; i++) E.add(P, { what: ["A city box that went beep", "A story in the paper with your name in it", "A favor that had a price", "Suitcases heavier than the form"][i % 4] + (i > 3 ? " " + i : ""), weight: ${w}, fed: ${fed} }); P.stage = ${stage}; P.at = P.t - E.DAY; P.word = "said"; return E.size(P); })()`),
    hour: h => g(`(ctx.phonestore.debug.BU.force.hour = ${h}, ctx.phonestore.debug.BU.force.holy = false, true)`),
    knock: async (h = 8) => { await RW.listen(); await RW.hour(h); await g(`(ctx.computer.debug.raid.RT.hour = ${h}, true)`); return t.until(`__lulu3d.ctx.computer.debug.raid.RT.busy`, "they knock", 9000); },
    over: () => t.until(`!__lulu3d.ctx.computer.debug.raid.RT.busy`, "the scene is over", 40000),
  };
  return RW;
};
