// 🪜 AUTO's step down a graphics level without a freeze (core/warm.js › 4, app.js › underNext). It is taken only when the coming level's shaders are made and
// drawn once, and her headlight goes in the same frame. Tools: scripts/smooth/firstdrive.js (STEP=1) has the times.
module.exports = {
  name: "gfxstep",
  fast: false,     // (frame by frame: the old clock)
  viewport: { width: 480, height: 270 },
  query: "&enable=atmos,bloom",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, settings: { quality: "auto", vibration: true, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(40);
    // ── the step itself (owner 2026-12-27: "the game froze for a few seconds about 2-3 times" on his first drive): the coming level's shaders are made and
    //    drawn once while the old one is still shown, and her headlight goes in the same frame — not one shader made again at the step, nor just after it
    const stepTo = (from, to) => t.L(`new Promise(res => { const L3 = window.__lulu3d, c = L3.ctx, G = L3.gfx, r = L3.renderer, gl = r.getContext(), link = gl.linkProgram; let n = 0, was = 0, at = null, after = 0, most = 0, k = 0; const seen = [], lamp = () => { let q = 0; c.scene.traverseVisible(o => { if (o.isSpotLight) q++; }); return q; };
      G.demoted = "${from}" === "high" ? null : "${from}"; c.applySettings(); const t0 = performance.now(); let f0 = L3.frames, asked = 0;
      gl.linkProgram = function (p) { n++; return link.call(gl, p); };
      const tick = () => { if (!asked) { if (L3.frames - f0 < 12) return requestAnimationFrame(tick); asked = L3.frames; n = was = 0; G.demoted = "${to}"; c.gfxDebug.queue("tier"); }
        const d = n - was; was = n; if (at == null) { if (G.tier === "${to}") { at = { links: d, wait: L3.frames - asked, lamps: lamp(), ms: Math.round(performance.now() - t0) }; f0 = L3.frames; } else most = Math.max(most, d); } else after = Math.max(after, d);
        if (performance.now() - t0 < 100000 && (at == null || L3.frames - f0 < 130)) return requestAnimationFrame(tick);
        gl.linkProgram = link; let odd = 0; c.scene.traverse(o => { if (o.layers.mask & (1 << 30)) odd++; }); res({ at, before: n, most, after, odd, cam: c.camera.layers.mask, err: gl.getError(), shadows: r.shadowMap.enabled, auto: r.shadowMap.autoUpdate, rt: r.getRenderTarget(), stats: c.picture.stats() }); };
      requestAnimationFrame(tick); })`);
    // the same instant (paused) drawn before the work starts and in the middle of it: not a pixel of the old level may change (the ground losing its shadows piece by piece)
    //    (`control`: the same looks with nothing asked for — what moves by itself in a pause: a flag, a lamp)
    const same = (from, to, control) => t.L(`new Promise(res => { const L3 = window.__lulu3d, c = L3.ctx, G = L3.gfx, gl = L3.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; let k = 0, A = null, most = 0, looks = 0, first = 0, box = null, peak = 0;
      c.stillInfo.after = 1e9; G.demoted = "${from}" === "high" ? null : "${from}"; c.applySettings();
      const grab = () => { c.repaint(); const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
      const off = (a, b) => { let n = 0, q = [w, h, 0, 0], p = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > 3) { n++; p = Math.max(p, d); const x = (i >> 2) % w, y = Math.floor((i >> 2) / w); q = [Math.min(q[0], x), Math.min(q[1], y), Math.max(q[2], x), Math.max(q[3], y)]; } } if (n > most) { most = n; box = q; peak = p; } if (n && !first) first = k; };
      const tick = () => { k++; if (k === 30) { A = grab(); if (!${!!control}) { G.demoted = "${to}"; c.gfxDebug.queue("tier"); } } else if (k > 30 && k % 5 === 0 && G.tier === "${from}") { looks++; off(A, grab()); }
        if (G.tier === "${to}" || k > ${control ? 100 : 500}) return res({ most, first, box, peak, w, h, looks, tier: G.tier, k, reh: c.picture.stats().rehearsed, lit: A.some(x => x > 40) }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); })`);
    await t.L(`(document.getElementById("pauseBtn").click(), true)`); await t.frames(6); const paused = await g(`!!ctx.paused`);
    for (const [a, b] of [["high", "medium"], ["medium", "low"]]) { const c = await same(a, b, true), r = await same(a, b); t.check(`${a.toUpperCase()}'s picture stands while ${b.toUpperCase()} is being made`, paused && r.lit && r.looks > 3 && r.tier === b && r.reh > 0 && r.most <= c.most * 1.4 + 300, JSON.stringify({ paused, control: c, r })); }
    await t.L(`(__lulu3d.setState("playing"), true)`); await t.frames(6);
    const s1 = await stepTo("high", "medium"), s2 = await stepTo("medium", "low"), okStep = s => s.at && s.at.links <= 8 && s.after <= 6 && s.at.wait > 5 && s.odd === 0 && s.err === 0 && s.auto === true && !s.rt;
    t.check("AUTO's step HIGH → MEDIUM: its shaders were made before it, none in the frame it's taken, and nothing is left behind", okStep(s1) && s1.shadows === true, JSON.stringify(s1));
    t.check("AUTO's step MEDIUM → LOW: the same, and her headlight goes in that frame (three seconds later it was a freeze of its own)", okStep(s2) && s2.shadows === false && s2.at.lamps === 0, JSON.stringify(s2));
    t.check("…and AUTO keeps the level it stepped down to, at that level's own sharpness", await g(`L3.gfx.tier === "low" && L3.gfx.setting === "auto" && L3.gfx.pixelRatio >= L3.gfx.T.prMin`), JSON.stringify(await g(`L3.gfx.info()`)));
  },
};
