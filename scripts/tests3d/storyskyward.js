// Story Mode, looking up (features/story/camera.js; a piece's `skyward` and `sight`): where the piece says so the look is drawn upward gently when nobody touches it, a hand can take it farther and is never fought, and away from there it
// comes down again. Half a kilometre is in sight there, and the ordinary 160 m elsewhere. Tried in Nikanor's gate of the gray mount.
module.exports = {
  name: "storyskyward", fast: false, viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), look = () => K.L(`(() => { const c = __story.cur.camera.cam, d = c.getWorldDirection(new __story.THREE.Vector3()); return [+Math.asin(d.y).toFixed(3), +(Math.atan2(d.x, d.z)).toFixed(2), c.far]; })()`);
    await K.open(`&map=mountwalk&scene=up`, null); await K.until(`__story.at === "mountwalk/up" && __story.fade < 0.1`, "the mount", 60);
    const put = async (x, z, deg, y) => { await K.L(`(__story.G.her.put(${x}, ${z}, ${deg} * Math.PI / 180), __story.G.her.y = ${y}, __story.cur.camera.behind(${deg} * Math.PI / 180), 1)`); await K.step(4, -1); };
    await put(100, 0, 270, 2.95); const a = await look(); await K.step(150, -1); const b = await look(); t.check("in the middle of the court nothing pulls at the look", Math.abs(b[0] - a[0]) < 0.05 && b[0] > -0.35 && a[2] === 1400, JSON.stringify([a, b]));
    await put(68, 0, 240, 6.64); const c = await look(); await K.step(240, 0); const d = await look(); await K.shot("gate"); t.check("in the gate the look rises by itself, gently, and turns to the House", d[0] > 0.45 && d[0] < 0.8 && d[0] - c[0] > 0.4 && Math.abs(Math.abs(d[1]) - Math.PI / 2) < 0.15, JSON.stringify([c, d]));
    // a hand on it: down, and it stays there while the hand is on it; and all the way up
    const turn = async (dy, n) => { for (let i = 0; i < n; i++) { await K.L(`(__story.input.lookDY = ${dy}, 1)`); await K.L(`__story.step(1, -1)`); } };
    const src = await K.L(`Object.getOwnPropertyDescriptor(__story.input, "lookDY") ? 1 : 0`); if (src) { await K.L(`(() => { const u = __story.cur.camera.update.bind(__story.cur.camera); window.__dy = 0; __story.cur.camera.update = (dt, her, l, ...r) => u(dt, her, { x: l.x, y: l.y + window.__dy }, ...r); return 1; })()`); }
    await K.L(`(window.__dy = 0.04, 1)`); await K.step(30, -1); const e = await look(); t.check("a hand takes it down again, nothing fights it", e[0] < 0.05, JSON.stringify(e)); await K.L(`(window.__dy = -0.04, 1)`); await K.step(60, -1); await K.L(`(window.__dy = 0, 1)`); await K.step(4, 0); const f = await look(); await K.shot("gate-up"); t.check("and up to the top of the House: over 53 degrees", f[0] > 0.8, JSON.stringify(f));
    await put(100, 0, 90, 2.95); await K.step(150, -1); const g = await look(); t.check("away from there it comes down", g[0] < 0.1, JSON.stringify(g));
    await K.L(`(__story.go("graya"), 1)`); await K.until(`__story.at.startsWith("graya") && __story.fade < 0.5`, "another map", 40); await K.step(3, -1); t.check("elsewhere one sees 160 m", (await look())[2] === 160); t.check("no trouble", await K.L(`!__story.T.trouble && !__story.T.err`));
  },
};
