// 📻 THE RADIO BUTTON HAS ITS PLACE TO ITSELF (ci/bugs-touch): on a phone sideways the badge of a tucked-away objective sat right on it (hud.js left room
// for the hearts and the 📱 only), so a tap for the next station opened the badge.
module.exports = {
  name: "radiobadge", hasTouch: true, viewport: { width: 844, height: 390 }, query: "&enable=town,foot,hustle,law,world,atmos,phone",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving")) return;
    await t.L(`import("./js/hud.js").then(H => { for (const [id, prio, w] of [["tA", 60, "A robbed till 0/2 · 5:58 the Kesslers"], ["tB", 40, "📣 somebody called"], ["tC", 30, "📦 a box to bring"]]) { const e = document.createElement("div"); e.className = "hud-chip"; e.textContent = w; H.hudSlot("center").appendChild(e); H.objective(e, { prio, icon: w.slice(0, 2), id }); } return true; })`).catch(e => t.check("the lines are up", false, String(e).slice(0, 200)));
    for (const [w, h] of [[844, 390], [667, 375], [390, 844]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(30);
      const r = await t.L(`(() => { const box = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); }, vis = e => e && e.offsetWidth > 0, R = document.getElementById("radioBtn"); if (!vis(R)) return null; const a = box(R), hit = [...document.querySelectorAll("#objLine .obj-badge, #objLine .obj-main > *")].filter(vis).map(box); const o = document.elementFromPoint((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); return { radio: a, n: hit.length, over: hit.filter(b => Math.min(a[2], b[2]) > Math.max(a[0], b[0]) + 1 && Math.min(a[3], b[3]) > Math.max(a[1], b[1]) + 1), top: !!o && (o === R || R.contains(o)) }; })()`);
      t.check(`${w}×${h}: 📻 is on the screen with badges beside it`, !!r && r.n >= 2, JSON.stringify(r)); if (r) t.check(`${w}×${h}: nothing lies on it`, !r.over.length && r.top, JSON.stringify(r));
    }
  },
};
