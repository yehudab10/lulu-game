// 💬 ci/polish5 — A SPEECH BUBBLE'S TAIL POINTS AT ITS SPEAKER, EVEN AT A SCREEN CORNER (hud.js › tailShift): a world bubble
// kept whole on the screen (a speaker at a corner / an edge) or slid off the HUD sits BESIDE its speaker — its tail used to
// stay in the bubble's middle, pointing at nobody (and the jail guard's little "❓" was shoved a fixed 90 px in from the
// edge). Now the tail slides along the bubble's edge to the speaker (never past its rounded corners), and a bubble pushed
// below its speaker points up. Checked for the on-foot bubbles (foot/bubbles.js) and the law bubbles (law/ui.js — the "❓"),
// at the four corners + both edges, upright (390×844) and sideways (844×390).
//   • pictures (BT_SHOTS=before|after): 3d/docs/qa/polish5-bubble-<tag>-<kind>-<w>x<h>.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.BT_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "bubbletail",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    // speakers at these screen points (NDC of the point the bubble hangs from): the four corners, both edges
    const SPOTS = [["top-left", -0.97, 0.8], ["top-right", 0.97, 0.8], ["left", -0.97, 0.25], ["right", 0.97, 0.25], ["low-left", -0.95, -0.25], ["low-right", 0.95, -0.25]];
    // (a world point whose bubble point (anchor + y) lands on that NDC spot, 9 m out)
    const anchor = (nx, ny, y) => `(() => { const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const o = c.position.clone(), p = new THREE.Vector3(${nx}, ${ny}, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= ${y}; return p; })()`;
    const measure = (sel, nx, ny) => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(), a = getComputedStyle(e, "::after");
      const tail = r.left + parseFloat(a.left), sx = (${nx} + 1) / 2 * innerWidth, sy = (1 - ${ny}) / 2 * innerHeight, want = Math.max(r.left + 24, Math.min(r.right - 24, sx));
      return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), tail: Math.round(tail), sx: Math.round(sx), sy: Math.round(sy), want: Math.round(want), up: e.classList.contains("under") }; })()`);
    const sizes = [[390, 844], [844, 390]];
    for (const [w, h] of sizes) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(15); await g(hush);
      // ── the on-foot bubbles ──
      for (const [nm, nx, ny] of SPOTS) {
        await t.L(`(window.THREE ? Promise.resolve(window.THREE) : import("three").then(m => (window.THREE = m))).then(() => import("./js/features/foot/bubbles.js")).then(B => { B.clearBubbles(); window.__btA = ${anchor(nx, ny, 2.05)}; B.bubble(window.__btA, "Excuse me, is this the line for the pizza?", 6, { own: true }); return true; })`);
        await t.frames(6);
        const m = await measure("#footBubbles .fbub", nx, ny);
        if (!m) { t.check(`${w}×${h} foot bubble at the ${nm}: shown`, false); continue; }
        t.check(`${w}×${h} foot bubble at the ${nm}: its tail points at the speaker (tail ${m.tail}, speaker ${m.sx}, as near as its corners allow ${m.want}; the bubble as near as the screen allows)`,
          Math.abs(m.tail - m.want) <= 3 && Math.abs(m.tail - m.sx) <= 34 && m.l >= 0 && m.r <= w, JSON.stringify(m));
        if (SHOTS && (nm === "top-left" || nm === "right")) { fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `polish5-bubble-${SHOTS}-foot-${nm}-${w}x${h}.png`) }); }
      }
      await t.L(`import("./js/features/foot/bubbles.js").then(B => (B.clearBubbles(), true))`);
      // ── the law bubbles: the jail guard's "❓" + a longer line ──
      for (const [txt, kind] of [["❓", "q"], ["Hey! Back in your cell, please.", "line"]]) for (const [nm, nx, ny] of SPOTS) {
        await t.L(`(window.THREE ? Promise.resolve(window.THREE) : import("three").then(m => (window.THREE = m))).then(() => import("./js/features/law/ui.js")).then(U => { U.clearBubbles(); const p = ${anchor(nx, ny, 2.0)}; U.bubble("bt", { x: p.x, y: p.y, z: p.z }, ${JSON.stringify(txt)}, { y: 2.0, sec: 6 }); for (let k = 0; k < 3; k++) U.updateBubbles(__lulu3d.ctx.camera); return true; })`);
        await t.frames(2);
        await t.L(`import("./js/features/law/ui.js").then(U => (U.updateBubbles(__lulu3d.ctx.camera), true))`);
        const m = await measure("#lawUI .law-bubble", nx, ny);
        if (!m) { t.check(`${w}×${h} law bubble "${txt}" at the ${nm}: shown`, false); continue; }
        t.check(`${w}×${h} law bubble "${kind}" at the ${nm}: its tail points at the speaker (tail ${m.tail}, speaker ${m.sx}, as near as allowed ${m.want}; the bubble as near as the screen allows)`,
          Math.abs(m.tail - m.want) <= 3 && Math.abs(m.tail - m.sx) <= 34 && m.l >= 0 && m.r <= w, JSON.stringify(m));
        if (SHOTS && kind === "q" && (nm === "top-left" || nm === "right")) await t.page.screenshot({ path: path.join(QA, `polish5-bubble-${SHOTS}-guard-${nm}-${w}x${h}.png`) });
      }
      await t.L(`import("./js/features/law/ui.js").then(U => (U.clearBubbles(), true))`);
    }
  },
};
