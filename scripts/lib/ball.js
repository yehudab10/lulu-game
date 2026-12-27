// Shared by the ball tests (features/ball): into Lakewood on foot, put her at a spot of the hoop's frame, shoot with a set release.
const G = `ctx.ball.debug.G`, D = `ctx.ball.debug`, GM = `ctx.ball.debug.game`;
const QUERY = "&enable=ball,foot,town,homes,useit,usables,world,atmos,earn";
const SAVES = { save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { worldHome: { drives: 3 }, meta: { tutorialDone: true } } } };
const court = `(() => { const C = ctx.useit.debug.play, w = C.at(C.P.court.F, 0, -6.1); return { x: w.x, z: w.z, rot: C.P.court.F.rot }; })()`;
/** P: a page (hostPage(t) / guestPage) → what the tests do with it. */
function hands(P, press) {
  const g = P.game, U = (code, what, ms) => P.until(`(() => { const ctx = __lulu3d.ctx; return !!(${code}); })()`, what, ms);
  const H = {
    U,
    async lakewood(started = false) {
      if (!started) { await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await U(`["playing", "footRun"].includes(ctx.state)`, "a run")) return false; }
      await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.load("lakewood"), true)`);
      if (!await U(`ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return false;
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("playing"), ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }), true)`);
      if (!await U(`ctx.town.active`, "in Lakewood", 60000)) return false;
      await g(`(ctx.foot.start("droveOff"), true)`);
      return U(`ctx.state === "footRun" && ctx.foot.phase === "walk" && !!ctx.useit.debug.play.P.court`, "on foot, the court is built", 40000);
    },
    put: (x, z, fx = 0, fz = 0) => g(`(() => { const s = ${G} && ${G}.site || ${court}, c = Math.cos(s.rot), n = Math.sin(s.rot), at = (x, z) => ({ x: s.x + x * c + z * n, z: s.z - x * n + z * c }), a = at(${x}, ${z}), f = at(${fx}, ${fz}), F = ctx.foot.debug.F; F.pos.set(a.x, 0, a.z); F.lulu.obj.position.set(a.x, 0, a.z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(f.x - a.x, f.z - a.z); if (ctx.cam.free) ctx.cam.free.yaw = F.lulu.obj.rotation.y; return true; })()`),
    label: () => g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : null; })()`),
    /** a shot from (x, z), let go at e (0 = the middle of the green) → { rule: what the rules say, made: what the ball did } */
    async shoot(x, z, e) {
      await H.put(x, z); await g(`(ctx.ball.holding || ${GM}.take(${GM}.ME()), ${G}.force.e = ${e}, true)`); await P.frames(6);
      await press("e"); if (!await U(`${G}.sh && ${G}.sh.phase === "after"`, "the ball leaves her hands", 15000)) return {};
      const rule = await P.L(`import("./js/features/ball/rules.js").then(m => { const G = __lulu3d.ctx.ball.debug.G; return m.goesIn(G.l, G.site); })`);
      await U(`${G}.fl == null || ${G}.fl.landed || ${G}.fl.made`, "it lands", 15000); const made = await g(`!!(${G}.fl && ${G}.fl.made)`); await U(`!${G}.sh`, "she's free again", 15000); return { rule, made };
    },
    async at() { await H.put(1.2, 7, 1.4, 3.2); if (!await U(`${G} && ${G}.site && ${G}.site.place === "court"`, "the court's hoop is found, its game loaded", 30000)) return false; await g(`(${G}.force.hour = 3, true)`); await P.frames(10); return true; },
  };
  return H;
}
module.exports = { G, D, GM, QUERY, SAVES, hands };
