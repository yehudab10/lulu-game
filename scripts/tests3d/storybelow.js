// Story Mode, Jerusalem: under the street and outside (features/story/look/below.js): the cellar with its lid, the drain, the stream bed before the Romans' wall with its hollow, the field without trees. Nothing gray is left, the lid closes, the flame throws shadows, two shadows run.
module.exports = {
  name: "storybelow", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), J = e => K.L(`JSON.stringify(${e})`).then(JSON.parse); const see = `(() => { const G = __story.G, R = G.piece.root, up = m => { for (; m && m !== R; m = m.parent) if (!m.visible) return false; return true; }; let tri = 0, bad = 0, gray = [], o = {}, u = null, lid = null; R.traverse(m => { if (!m.isMesh) return; if (/^below_/.test(m.name)) { o[m.name] = up(m); if (m.name === "below_lid") lid = +m.position.x.toFixed(2); const g = m.geometry; if (up(m)) tri += (g.index ? g.index.count : g.attributes.position.count) / 3; for (const k of ["position", "normal"]) if (g.attributes[k]) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; } } else if (up(m) && !(m.isInstancedMesh && !m.count) && !(m.material && m.material.opacity === 0)) gray.push(m.name || m.type); }); return { o, tri, bad, gray, lid }; })()`;
    for (const [scene, extra] of [["three", ""], ["below", "below_lid"], ["hollow", "below_sky"], ["field", "below_shades"], ["morning", "below_sky"]]) {
      await K.open(`&map=jerusalem&scene=${scene}&look=low`, null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); await K.until(`__story.at === "jerusalem/${scene}" && __story.fade < 0.1`, scene, 40); await K.step(3, -1); await K.L(`(__story.cur.draw(), 1)`); await K.shot(scene);
      const s = await J(see); t.check(`${scene}: it's all there in stone and earth, nothing gray is left, few triangles`, s.o.below_stone && (!extra || s.o[extra]) && s.gray.length === 0 && s.bad === 0 && s.tri > 100 && s.tri < 40000, JSON.stringify(s));
      if (scene === "below") { const a = s.lid; let b = a; for (let i = 0; i < 40 && b > a - 0.6; i++) { await K.step(20, -1); b = (await J(see)).lid; } t.check("the lid closes over the hole", b < a - 0.6, `${a} -> ${b}`); }
      if (scene === "morning") t.check("nobody's shadow runs any more", !s.o.below_shades, JSON.stringify(s.o));
    }
    t.check("no trouble", await K.L(`!__story.T.trouble && !__story.T.err`), await K.L(`JSON.stringify([__story.T.trouble, String(__story.T.err || "")])`));
  },
};
