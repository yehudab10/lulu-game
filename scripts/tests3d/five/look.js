// PICTURES, not a test (only on this branch): (name, [[beat, facts, tier, before, [[what, when], …]], …]): each upright and sideways, at the same moment; prints draws and triangles.
const X = "__lulu3d.ctx.five";
module.exports = (name, parts, gray) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "high" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin;
    for (const [beat, facts, tier, before, shots] of parts) {
      await p.evaluate(q => { const s = JSON.parse(localStorage.getItem("lulu3dSave") || "{}"); s.settings = Object.assign(s.settings || {}, { quality: q }); localStorage.setItem("lulu3dSave", JSON.stringify(s)); }, tier);
      await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
      await p.evaluate(async () => { const at = "/3d/js/features/fivemin/"; window.__B = await import(at + "bigwater.js"); window.__Q = await import(at + "sealine.js"); window.__R = await import(at + "rope.js"); window.__E = await import(at + "everybody.js"); window.__L = await import(at + "lastrise.js"); window.__N = () => __B.water.st || __Q.sea.st || __R.rope.st || (__E.now && __E.now()) || (__L.now && __L.now()) || null;
        const C = __lulu3d.ctx, hold = st => { if (st.__raw) return; const raw = st.__raw = st.update; st.update = (dt, P) => raw.call(st, window.__frozen ? 0 : dt, window.__frozen ? {} : P); }; window.__hold = () => { for (const s of Object.values(C.states)) if (s.update) hold(s); }; });
      await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), ${JSON.stringify(Object.assign({ came: "with", went: "them", crossed: "honked", waited: "again" }, facts))}), ${X}.play("${beat}"), 0)`);
      if (!await t.until(`${X}.S.beat === "${beat}" && /^sm/.test(__lulu3d.state) && __N()`, beat + ": begins", 120000)) continue; await p.evaluate("__hold()");
      if (gray) await p.addStyleTag({ content: "canvas{filter:grayscale(1) brightness(1.25) contrast(.92)}" });
      if (before) { await t.until(before[0], "before", 90000); await p.evaluate(before[1]); }
      for (const [what, when, act] of shots) {
        if (!await t.until(`(() => { const N = __N(); return !!N && ${X}.S.beat === "${beat}" && !!(${when}); })()`, `${beat}: ${what}`, 150000)) break; await p.evaluate("window.__frozen = true"); const out = [];
        for (const [w, h, s] of [[390, 844, "up"], [844, 390, "wide"]]) { await p.setViewportSize({ width: w, height: h }); await t.frames(4); await t.shot(`${tier}-${beat}-${what}-${s}`); out.push(await p.evaluate(() => { const N = __N(), r = __lulu3d.renderer.info.render; return `${r.calls} / ${r.triangles}` + (N ? ` · t ${N.t.toFixed(1)} ${N.shot || N.phase || ""}` : ""); })); }
        console.log(`    PIC ${tier} ${beat} ${what}: ${out.join("  |  ")}`); await p.setViewportSize({ width: 390, height: 844 }); await t.frames(2); await p.evaluate("window.__frozen = false"); if (act) await p.keyboard.press("KeyE");
      }
    }
  },
});
