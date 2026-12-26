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
    // the narrowest phones: a thumb pushing the stick to the right must not land on REVERSE (at 320 px it lay on a third of the stick), nor on ROLL on foot
    await t.page.touchscreen.tap(200, 300); await t.frames(4);
    const at = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); return t.L(`(() => { const q = s => { const e = document.querySelector(s); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }; return { stick: q("#stickBase"), brake: q("#tBrake"), gas: q("#tGas"), roll: q("#tRoll"), jump: q("#tJump"), radio: q("#radioBtn"), phone: q("#phoneBtn"), w: innerWidth }; })()`); };
    for (const [w, h] of [[320, 640], [344, 882], [360, 740], [390, 844]]) { const r = await at(w, h);
      t.check(`${w} px, driving: the pedals stand clear of the stick and inside the glass`, !!r.stick && !!r.brake && r.brake[0] >= r.stick[2] && r.gas[2] <= w && r.gas[0] >= r.brake[2] + 4 && r.brake[2] - r.brake[0] >= 64, JSON.stringify(r));
      t.check(`${w} px: 📻 and 📱 side by side, not touching`, !!r.radio && r.radio[1] === r.phone[1] && r.phone[0] - r.radio[2] >= 4, JSON.stringify([r.radio, r.phone])); }
    // news while driving upright on a small phone: it stood right on the speedometer
    for (const [w, h] of [[375, 667], [320, 640], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      await t.L(`import("./js/hud.js").then(H => (H.toast("⭐ Your first rest stop, with a second line of it", "", { merge: false }), H.toast("🎁 And a box to bring +50 💰", "", { merge: false }), 1))`); const seen = [];
      for (let i = 0; i < 6; i++) { await t.frames(8); const q = await t.L(`(() => { const s = document.querySelector("#hud .hud-br .speedo"), T = [...document.querySelectorAll("#toasts .toast")].filter(e => e.offsetWidth); if (!s || !s.offsetWidth || !T.length) return null; const a = s.getBoundingClientRect(); return T.map(e => { const r = e.getBoundingClientRect(); return [Math.round(Math.min(a.right, r.right) - Math.max(a.left, r.left)), Math.round(Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top)), Math.round(r.top)]; }); })()`); if (q) seen.push(q); }
      t.check(`${w}×${h}, driving: the news doesn't lie on the speedometer`, seen.length >= 2 && seen.every(q => q.every(([x, y, top]) => (x <= 1 || y <= 1) && top > 60)), JSON.stringify(seen)); await t.frames(150); }
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot")) return;
    for (const [w, h] of [[320, 640], [360, 740]]) { const r = await at(w, h); t.check(`${w} px, on foot: ROLL and JUMP stand clear of the stick`, !!r.roll && r.roll[0] >= r.stick[2] && r.jump[0] > r.roll[2] && r.jump[2] <= w, JSON.stringify(r)); }
    // a scene without a phone has a stand-in ❚❚ (unstuck) and SKIP up there: a speech bubble keeps off them too (Avigail's wedding: "MARRIED" was under it)
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20);
    const spot = await t.L(`(async () => { const H = await import("./js/hud.js"), b0 = document.getElementById("unstuckPause"); if (!b0) return null; const b = b0.cloneNode(true); b.className = "round-btn on"; document.body.appendChild(b); const p = document.getElementById("phoneBtn"), d = p.style.display; p.style.display = "none"; const f0 = __lulu3d.frames; while (__lulu3d.frames < f0 + 40) await new Promise(r => requestAnimationFrame(r)); const q = b.getBoundingClientRect(), s = H.bubbleSpot(innerWidth - 90, 50, 170, 42); b.remove(); p.style.display = d; return { btn: [q.top, q.bottom], top: s.y - 42 }; })()`);
    t.check("a bubble stands under the stand-in ❚❚, not behind it", !!spot && spot.btn[1] > 20 && spot.top >= spot.btn[1] && spot.top < 70, JSON.stringify(spot));
    // (≤ 12 px: the banner's own bounce as it comes and goes)
    // a news line and a banner at once, sideways: both have the middle of the glass, and one was read through the other
    for (const [w, h] of [[844, 390], [667, 375], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      await t.L(`import("./js/hud.js").then(H => (H.toast("🔗 COMBO ×1.5 · +258 · and a long line of news behind it", "", { merge: false }), 1))`); await t.frames(3);
      await t.L(`import("./js/hud.js").then(H => (H.banner("<b>NEW MOVE: DODGE ROLL!</b><small>Practice it: Moves, in your Scrapbook</small>"), 1))`);
      const seen = []; for (let i = 0; i < 9; i++) { await t.frames(6); const q = await t.L(`(() => { const b = document.getElementById("banner"), T = [...document.querySelectorAll("#toasts .toast")].filter(e => e.offsetWidth); if (!b.offsetWidth || !T.length) return null; const a = b.getBoundingClientRect(); return T.map(e => { const r = e.getBoundingClientRect(); return [Math.round(Math.min(a.right, r.right) - Math.max(a.left, r.left)), Math.round(Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top))]; }); })()`); if (q) seen.push(q); }
      t.check(`${w}×${h}: a news line never lies on a banner`, seen.length >= 2 && seen.every(q => q.every(([x, y]) => x <= 1 || y <= 12)) && seen.filter(q => q.every(([x, y]) => x <= 1 || y <= 1)).length >= seen.length / 2, JSON.stringify(seen)); await t.frames(150); }
  },
};
