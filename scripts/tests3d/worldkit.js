// 💡 THE WORLD'S SHADERS, ASKED FOR AHEAD (ci/ipad-smooth; features/interiors/worldkit.js):
//   • the list goes out by itself on the title, one every other frame, and leaves nothing but the shaders behind
//   • what it asks for is what ▶ PLAY needs: of the shaders on the list not one is made again
//   • ▶ PLAY waits for nothing: pressed at once, she is home and the list goes on beside the game
module.exports = {
  name: "worldkit", fast: false, viewport: { width: 480, height: 270 }, query: "&enable=all&pets=1&worldkit=1",
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    await t.L(`Promise.all([import("./js/features/interiors/worldkit.js"), import("./js/features/interiors/worldlist.js"), import("./js/features/interiors/roomkit.js")]).then(([a, b, c]) => { window.__wk = a; window.__wl = b.WORLDLIST; window.__rk = c; return import("./js/core/ahead.js"); }).then(m => { window.__need = m.NEEDS; window.__ah = m; return true; })`);
    // (a feature that loads after the title came up adds its own: so all of it, and the look round at the end, have to be over)
    await t.until(`__lulu3d.ctx.town.standing.some(b => b.ready) && window.__wk.WORLD.scene > 0 && window.__ah.aheadLeft() === 0`, "her street stands and all of it has gone out", 240000); await t.frames(30);
    const W = await t.L(`Object.assign({ play: window.__wl.play.length + window.__need.play.length, coney: window.__wl.coney.length + window.__need.coney.length }, window.__wk.WORLD)`);
    t.check(`on the title, all of it: ${W.made} of ${W.play}`, W.made === W.play && W.of === W.made && W.drawn > 15 && W.asked.join() === "play", JSON.stringify(W));
    await t.L(`(window.__had = new Set(__lulu3d.renderer.info.programs.map(p => p.cacheKey)), 1)`);
    await t.L(`document.querySelector("#screenCard #play").click()`); await t.frames(60);
    const again = await t.L(`(() => { const r = __lulu3d.renderer, L = new Set(window.__wl.play.map(x => JSON.stringify(x))), key = s => JSON.stringify(s), out = new Map(); let n = 0;
      const fresh = new Set(r.info.programs.filter(p => !window.__had.has(p.cacheKey)).map(p => p.cacheKey));
      __lulu3d.ctx.scene.traverse(o => { if (!o.material || !o.geometry) return; for (const m of [].concat(o.material)) { const P = r.properties.get(m).programs; if (P) for (const p of P.values()) if (fresh.has(p.cacheKey) && window.__rk.fits(p.cacheKey, o)) { const s = window.__rk.specOf(o, m, true); if (s && L.has(key(s))) { const like = r.info.programs.filter(q => q !== p && !fresh.has(q.cacheKey)).map(q => { const x = q.cacheKey.split(","), y = p.cacheKey.split(","); return y.map((v, i) => v === x[i] ? null : i + ":" + String(x[i]).slice(0, 20) + ">" + v.slice(0, 20)).filter(Boolean); }).sort((x, y) => x.length - y.length)[0]; out.set(p.cacheKey, o.name + " " + key(s) + " nearest differs in " + like.slice(0, 6).join(" ")); } } } });
      return { fresh: fresh.size, out: [...out.values()] }; })()`);
    t.check(`▶ PLAY makes none of them again (${again.fresh} others)`, again.out.length === 0, again.out.join(" · "));
    await t.L(`(window.__wk.worldAhead("coney"), window.__wk.worldAhead("coney"), window.__wk.worldAhead("nowhere"), 1)`);
    await t.until(`window.__wk.WORLD.over.includes("coney")`, "Coney Island's too", 60000);
    const c = await t.L(`window.__wk.WORLD`); t.check("the train asks for Coney Island's, once", c.made === W.play + W.coney, JSON.stringify(c));
  },
};
