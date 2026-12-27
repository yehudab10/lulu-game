// Story Mode, Egypt's morning in its real look (features/story/egypt/real.js › morning, look/road.js, look/tread.js): the row empties into a low sun. The crowd takes the stage's words, nobody floats, every man's
// head is covered, no animal walks along, and the map goes away without leaving anything on the card.
module.exports = {
  name: "storymorning", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), shots = process.argv.includes("--shots"), at = async (scene, tier) => { await K.open(`&map=egypt&scene=${scene}&look=${tier}`, null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); return K.until(`__story.at === "egypt/${scene}" && __story.fade < 0.1`, scene + " is up", 40); };
    const road = `__story.G.chapter.look.look`, fine = () => K.L(`!__story.T.trouble && !__story.T.err && !__story.T.over.length`), why = () => K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || ""), __story.T.over, __story.T.most])`);
    for (const tier of shots ? ["low", "medium"] : ["low"]) {
      await at("road", tier); await K.step(20); await K.shot(tier + "-road");
      const see = await K.L(`(() => { const G = __story.G; let load = null; __story.cur.scene.traverse(o => { if (o.name === "Tread") load = o; }); const all = load.userData.crowd.all, m = load.userData.parts; return { real: G.chapter.isReal, n: all.length, kinds: [...new Set(all.map(f => f.kind))], bare: all.filter(f => f.kind === "villager" && !f.cloth).length, bundles: all.filter(f => f.load).length, straw: m.straw.geometry.instanceCount, on: load.visible, folk: [...G.folk.keys()] }; })()`);
      t.check(`${tier}: the road is real, with a crowd, its bundles and straw`, see.real === "morning" && see.n >= 40 && see.bundles > 10 && see.straw > 500 && see.on, JSON.stringify(see));
      t.check(`${tier}: every man in the crowd has his head covered, and there is no lamb and no animal but the script's own`, see.bare === 0 && !see.folk.includes("lamb") && !see.kinds.includes("lamb"), JSON.stringify(see));
      const go = await K.L(`(async () => { let T; __story.cur.scene.traverse(o => { if (o.name === "Tread") T = o; }); let a, p, who; /* (the script may bring on another crowd in the middle of it: then once more, with that one) */ for (let i = 0; i < 4; i++) { a = T.userData.crowd.all; who = a[0]; p = a.map(f => [f.x, f.z]); await __story.step(30, -1); if (T.userData.crowd.all[0] === who) break; } __story.cur.draw(); const d = a.map((f, i) => Math.hypot(f.x - p[i][0], f.z - p[i][1])).sort((x, y) => x - y); return { mid: d[d.length >> 1], hid: a.filter(f => f.y < -9).length, n: a.length, drawn: T.userData.parts.load.geometry.instanceCount, want: a.filter(f => f.y > -9).reduce((s, f) => s + !!f.load + !!f.cloth, 0) }; })()`);
      t.check(`${tier}: they walk (a second at the script's pace), and whoever isn't drawn has no bundle in the air`, go.mid > 0.4 && go.mid < 1.1 && go.drawn === go.want, JSON.stringify(go));
      t.check(`${tier}: no trouble, inside the budget`, await fine(), await why());
    }
    // a crowd that waits (0.1 m a second) stands, and moves up now and then
    await at("step", "low"); const w = await K.L(`(async () => { let T, still = 0, n = 0; __story.cur.scene.traverse(o => { if (o.name === "Tread") T = o; }); for (let i = 0; i < 40; i++) { await __story.step(5, -1); for (const f of T.userData.crowd.all) { n++; if (f.sp < 0.05) still++; } } return { part: still / n, n }; })()`); t.check("on the step: most of them stand and wait", w.n > 100 && w.part > 0.5 && w.part < 0.98, JSON.stringify(w)); await K.shot("step");
    // their shoes are on their feet (Shemos 12:11): everybody's from the start, Grandpa's only when they are tied; and he doesn't walk through Hadas
    await at("noon", "low"); const W = `(() => { const G = __story.G, w = p => { const a = p.actor; return !!(a && a.shod && a.shod.objs.length === 2 && a.shod.objs.every(o => o.visible)); }; return { her: w(G.her.p), ...Object.fromEntries([...G.folk].map(([k, f]) => [k, w(f.p)])) }; })()`, w0 = await K.L(W);
    await K.L(`(window.__near = 9, window.__off = 0, window.__tick = () => { const g = __story.G.folk.get("grandpa"), h = __story.G.folk.get("hadas"); if (__story.at !== "egypt/noon" || !g || !h) return; const a = g.p.actor; if (a.shod && !a.wears) __off = 1; if (h.x > -3) __near = Math.min(__near, Math.hypot(g.x - h.x, g.z - h.z)); }, 1)`);
    await K.play(`(__tick(), __story.at === "egypt/step" && __story.fade < 0.1)`, "from noon to the step", 200); const w1 = await K.L(W), off = await K.L(`[__off, +__near.toFixed(2)]`);
    t.check("shoes on: everybody's, and Grandpa's come off his feet into his hands and back on", w0.her && w0.hadas && w0.chanan && off[0] === 1 && w1.her && w1.hadas && w1.chanan && w1.grandpa, JSON.stringify([w0, off, w1])); t.check("he walks past Hadas, not through her", off[1] > 0.55, String(off[1]));
    // from the road to the last page: one set, no map put up anew; then all of it is given back
    await K.play(`__story.at === "egypt/last" && __story.fade < 0.1`, "from the step to the last page", 400); t.check("still the same set on the last page", await K.L(`__story.G.chapter.isReal`) === "morning" && await fine(), await why()); await K.shot("last");
    t.check("everybody is drawn where the story thinks they are", await K.drawn() === "", await K.drawn());
    await K.open("&map=egypt&scene=road&gray=1", null); await K.until(`__story.at === "egypt/road" && __story.fade < 0.1`, "gray", 30); t.check("&gray=1: the gray road", await K.L(`!__story.G.chapter.isReal`));
  },
};
