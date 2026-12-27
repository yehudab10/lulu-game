// 🌙 Tests only: a page's Lulu onto the ground of the moon without the flight (moon/ground.js › drop), with a stick a test can hold.
//   await moonDrop(P, at?)   P = { game, L, until } (party3d.js › hostPage / guestPage); at = { x, z, yaw }; did = what she has done on this trip ({ down: 1, laid: 1, ate: 1 } …: then there.js has its things out)
//   then window.__r (the ride), __m (moon/all.js), __stick = [x, y], __jump = true | false
const SITE = "ctx.space.debug.Site.siteDebug.R", RD = "ctx.space.debug.Orbit.debug.RD";
async function moonDrop(P, at = null, did = null) {
  await P.game(`(() => { ctx.G.invT = 1e9; if (ctx.law && ctx.law.hold) ctx.law.hold(99999); ctx.traffic.config.enabled = false; ctx.traffic.clear(); ctx.space.debug.clock.force.rest = false; const S0 = 10245, p = ctx.world.highway.point(S0, -5.2, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = S0; ctx.car.d = -5.2; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(S0); return true; })()`);
  if (!await P.until(`ctx.space.site.built() && !!${SITE}.ship`, "the site", 150000)) return false;
  await P.game(`(() => { const p = ctx.space.frame().w(56, 0, -52); ctx.foot.start("parked", { at: { x: p.x, z: p.z }, noIntro: true }); return true; })()`); if (!await P.until(`ctx.state === "footRun"`, "on her feet", 60000)) return false;
  await P.game(`ctx.space.ride.warm()`); if (!await P.until(`!!ctx.space.debug.Orbit.debug.RD && ctx.space.ride`, "the ride's code", 60000)) return false; await P.game(`(ctx.space.ride.go({ way: "test", role: "crew", quick: true, to: "moon" }), true)`);
  if (!await P.until(`${RD}.on && ${RD}.on.ready >= 2 && ${RD}.on.suit`, "the ride", 150000)) return false;
  return P.L(`(async () => { const ctx = __lulu3d.ctx, r = ${RD}.on, m = await ctx.space.moon.load(), F = ctx.foot.debug.F, u = F.script.update; window.__r = r; window.__m = m; window.__stick = null; window.__jump = false; let was = false; F.script.update = (dt, P) => { const s = window.__stick, q = s ? Object.assign({}, P, { moveX: s[0], moveY: s[1], jumpHeld: __jump, jump: __jump && !was }) : P; was = __jump; return u.call(F.script, dt, q); }; ${did ? `ctx.space.moon.S.now = { way: "test", role: "crew", trick: null, n: 0, at: null, did: ${JSON.stringify(did)}, t: Date.now(), u: Date.now(), b: 0 }; ` : ""}m.Ground.drop(r, ${JSON.stringify(at)}); return true; })()`);
}
module.exports = { moonDrop };
