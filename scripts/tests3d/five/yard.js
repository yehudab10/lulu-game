// Story Mode at the wheel: SHE HAS DRIVEN IN SOMEWHERE, CROOKED: onto the sidewalk, or deep between the trees and the porches, a lot, the sand beside the highway. From there one and the same hand; counted is how long it takes until the car rolls on the street again.
//   yards(name, ch, [beats])      places: "walk" (the nose over the kerb) · "yard" (as far in as there's room)
// hands: "gas", "brake", "turns" (the one, then the other), "left" (the wheel only), "nothing"
// STAND_WHO, STAND_KIND (walk, yard), STAND_BEAT as in five/stand.js. Every trial has its row in the log
const S = require("./stand.js"), J = JSON.stringify, only = (e, l) => (process.env[e] ? process.env[e].split(",") : l);
/** Seconds until the car is back on the street (as in stand.js: something is pressed that should move it · nothing, or the wheel alone: first the scene's own patience with somebody who does nothing) */
const MAY = { gas: 24, brake: 24, turns: 30, left: 45, nothing: 45 }, DEEP = { walk: 5.5, yard: 19 }, HANDS = ["gas", "brake", "turns", "left", "nothing"];
/** Where it isn't the gas that gets her on the road: 2.3 drives by itself from its first moment; 3.9 is on foot first. */
const ENTER = { puddledry: { hand: "nothing", when: "__stand.mine > 0.3", sec: 60 }, coat: { hand: "nothing", when: `__stand.mine > 1.5 && __lulu3d.ctx.car.speed > 2 && __lulu3d.state === "playing"`, sec: 200 } };
const PAGE = `Promise.all(["core/ctx.js", "features/town/plan.js"].map(f => import("/3d/js/" + f))).then(([{ ctx, hook }, P]) => {
  const Z = window.__yard = { q: null }, c = ctx.car, hand = __stand.hand; __stand.hand = (who, n = 0) => hand(who === "turns" ? ((n / 45 | 0) % 2 ? "brake" : "gas") : who, n);
  /** Between the kerbs of any street, or on the highway. */
  Z.road = (x = c.pos.x, z = c.pos.z) => { const w = ctx.town && ctx.town.active ? null : ctx.world.highway; let best = 1e9; const p = P.toLocal(x, z, {}), o = {}; for (const s of P.PL.STREETS) { P.streetCoords(s, p.x, p.z, o); if (o.along > s.a0 && o.along < s.a1) best = Math.min(best, Math.abs(o.d) - s.curb, s.boulevard ? Math.max(s.svcIn - Math.abs(o.d), Math.abs(o.d) - s.svcOut) : 1e9); } if (best > 60 && Math.abs(c.d) < 60) best = Math.abs(c.d) - 7.4; return best; };
  Z.far = deep => Math.max(deep, (deep > 9 ? 13 : 1.6) - Z.road());          // (a wide street: first over to its kerb)
  /** Is there something beside the road, where she'd turn in? At a corner it's only the next street. */
  Z.there = deep => { const d = Z.far(deep), f = [Math.sin(c.h), Math.cos(c.h)]; return !P.PL.STREETS.length || !(ctx.town && ctx.town.active) || Z.road(c.pos.x + f[0] * 9 - f[1] * d, c.pos.z + f[1] * 9 + f[0] * d) > 1; };
  Z.into = (deep, who) => { deep = Z.far(deep); const f = [Math.sin(c.h), Math.cos(c.h)], r = [-f[1], f[0]], W = [[0, 0], [5, 0.15], [8, 2.3], [9, Math.min(5, deep)], [9.3, deep]].map(([a, b]) => [c.pos.x + f[0] * a + r[0] * b, c.pos.z + f[1] * a + r[1] * b]); let all = 0; for (let i = 1; i < W.length; i++) all += Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); Z.q = { W, s: 0, all, who, t: 0, hers: 0, back: 0, first: 0, off: 0, beat: ctx.five.S.beat }; };
  hook("tick", dt => { const q = Z.q; if (!q || ctx.paused) return;
    if (q.s < q.all) { q.s += dt * 6; let r = q.s, i = 0; const W = q.W, l = k => Math.hypot(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]); while (i < W.length - 2 && r > l(i)) r -= l(i++); const k = Math.min(1, r / l(i)), a = W[i], b = W[i + 1]; c.pos.x = a[0] + (b[0] - a[0]) * k; c.pos.z = a[1] + (b[1] - a[1]) * k; c.h = Math.atan2(b[0] - a[0], b[1] - a[1]); const v = q.s >= q.all ? 0 : 3; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; if (!v) q.go = true; return; }
    if (q.go) { q.go = false; q.x = c.pos.x; q.z = c.pos.z; q.off = Z.road(); __stand.go(q.who); return; }
    if (q.back || q.gone) return; q.t += dt; if (ctx.five.S.beat !== q.beat) { q.gone = q.t; return; } if (__stand.hers()) q.hers += dt; if (!q.first && Math.hypot(c.pos.x - q.x, c.pos.z - q.z) > 0.12) q.first = q.t; if (Z.road() < 0 && c.speed > 1) q.back = q.t; }, 940);
  Z.ok = true; })`;
const freed = `(window.__lulu3d.ctx.five.freed ? window.__lulu3d.ctx.five.freed().length : 0)`;
const yards = (name, ch, beats, hands = HANDS) => S.base(name, async t => {
  await t.page.evaluate(PAGE); if (!await t.until("window.__yard && __yard.ok", "the yards", 60000)) return; await S.first(t, ch);
  for (const beat of only("STAND_BEAT", beats)) for (const where of only("STAND_KIND", ["walk", "yard"])) {
    const bad = [], sum = []; for (const who of only("STAND_WHO", hands)) {
      await t.L("(__yard.q = null, __stand.clear(), 1)"); await S.begin(t, ch, beat); await t.frames(20); if (!await t.until(`__lulu3d.ctx.five.S.beat === ${J(beat)}`, `${beat} begins`, 90000)) return;
      const E = ENTER[beat] || { hand: "gas", when: `__stand.mine > 1.5 && __lulu3d.ctx.car.speed > 2 && __stand.t > 3`, sec: 60 }; await t.L(`(__stand.hand("${E.hand}"), __stand.t = 0, 1)`); await t.until(`${E.when} || __stand.t > ${E.sec}`, `${beat}: it's hers to drive`, 240000); if (await t.L(`__stand.t > ${E.sec}`)) { t.check(`${beat}: there's something to drive`, false); break; }
      if (beat !== "puddledry") await t.until(`__yard.there(${DEEP[where]}) || __stand.t > 60 || __lulu3d.ctx.five.S.beat !== ${J(beat)}`, `${beat}: a place to turn in`, 120000); const f0 = await t.L(freed); await t.L(`(__stand.hand("nothing"), __yard.into(${DEEP[where]}, ${J(who)}), 1)`); await t.until("__yard.q.back || __yard.q.gone || __yard.q.t > 75", `${beat}, ${where}, ${who}`, 200000);
      const q = await t.L("({ ...__yard.q, W: 0, tr: __stand.q ? __stand.q.tr : {} })"), n = await t.L(freed) - f0, s = q.back || q.gone || 99, b = s > MAY[who]; sum.push([s, who]); if (b) bad.push(`${who} ${s.toFixed(0)} s`);
      console.log(`    ${b ? "STOOD" : "row"} ${ch}.${beat} ${where} ${who} | ${q.gone ? "the scene went on after" : "back after"} ${s.toFixed(1)} s | ${q.off.toFixed(1)} m from the kerb | moved after ${q.first.toFixed(1)} s | hers ${q.hers.toFixed(0)} s${n ? " | freed " + n : ""} | ${Object.entries(q.tr).filter(e => e[1] > 0.7).map(e => e[0] + " " + e[1].toFixed(0)).join(", ")}`);
    }
    if (sum.length) t.check(`${ch}, ${beat}, ${where}: from there the car always gets back to the street (${sum.length} hands)`, !bad.length, bad.join(", ") || `the longest: ${Math.max(...sum.map(q => q[0])).toFixed(0)} s`);
  }
});
module.exports = { yards, PAGE, MAY };
