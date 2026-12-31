// 🪶 A town she has left is let go (ci/ipad-smooth). One Midwood is ~60 MB of shapes and pictures; a feature that remembers one parked car of it, or a getter
// written while it stood, kept all of it: +105…230 MB a round through the towns, until an iPad reloads the page in the middle of the game.
// Every town that was ever stood in is remembered weakly here, the browser cleans up, and only the ones standing now may be left.
// Who holds one that isn't: a heap snapshot (chrome's Memory tab, "Town:midwood" › Retainers).
module.exports = {
  name: "townleak", viewport: { width: 640, height: 360 }, timeout: 600000, query: "&enable=all,tamper,useit,react,robbery,buzz,careers,soldiers,pets&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, until = async (c, l, ms = 120000) => { if (!await t.until(c, l, ms)) throw new Error("timed out: " + l); }, cdp = await t.page.context().newCDPSession(t.page);
    await t.L(`(() => { const W = window.__towns = [], known = new WeakSet(); setInterval(() => { const S = __lulu3d.ctx.town && __lulu3d.ctx.town.debug.S; if (!S) return; for (const [T, id] of [[S.T, S.def && S.def.id], ...S.built.map(b => [b.T, b.def.id]), S.far ? [S.far.T, S.far.def.id] : []]) if (T && !known.has(T)) { known.add(T); W.push({ id, T: new WeakRef(T), root: new WeakRef(T.root) }); } }, 30); return true; })()`);
    /** On foot at a parked car's bumper, long enough for everyone who looks at a town to have had a look. */
    const stand = async () => {
      await g(`(ctx.car.vF = 0, ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
      await t.L(`import("./js/features/town/plan.js").then(P => { const c = __lulu3d.ctx, T = c.town.debug.S.T, F = c.foot.debug.F, p = T.pcars.find(q => !q.gone); if (p) { const e = (p.off || 1.2) * 2 + 0.5, w = P.toWorld(p.x + Math.sin(p.rot) * e, p.z + Math.cos(p.rot) * e, {}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); } return !!p; })`);
      await t.frames(90);
    };
    const into = async id => { await g(`(ctx.town.load("${id}"), true)`); await until(`__lulu3d.ctx.town.loaded("${id}")`, id + "'s models", 180000); await g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning && __lulu3d.ctx.town.id === "${id}"`, "in " + id); await t.frames(20); await stand(); };
    const out = async () => { await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.frames(10); await g(`(ctx.town.active && ctx.town.leave("reset"), true)`); await t.frames(40); };
    /** → the towns still held that stand nowhere: [id] */
    const left = async () => { for (let i = 0; i < 4; i++) { await cdp.send("HeapProfiler.collectGarbage"); await t.frames(4); }
      return t.L(`(() => { const S = __lulu3d.ctx.town.debug.S, now = [S.T, S.far && S.far.T, ...S.built.map(b => b.T)].filter(Boolean); return __towns.filter(w => { const T = w.T.deref(), r = w.root.deref(); return (T && !now.includes(T)) || (r && !now.some(n => n.root === r)); }).map(w => w.id); })()`); };
    await out(); const seen = [];
    for (const id of ["midwood", "lakewood", "midwood"]) { await into(id); await out(); seen.push([id, await left()]); }
    await into("midwood"); await g(`(window.__go = null, ctx.manhattan.debug.go({ x: -78.25, z: 262, h: 0 }, 0).then(v => window.__go = !!v), true)`); await until(`window.__go === true`, "Manhattan"); await t.frames(40); await stand(); seen.push(["in manhattan", await left()]);
    await g(`(ctx.onegame.home(), true)`); await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.id === "midwood"`, "home"); await t.frames(140); seen.push(["home", await left()]);
    const n = await t.L(`__towns.length`); t.check("towns were stood in and left", n >= 4, String(n));
    t.check("a town she has left is let go of, all of it", seen.every(([, l]) => l.length === 0), JSON.stringify(seen));
  },
};
