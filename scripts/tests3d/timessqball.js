// 🎆 DECEMBER 31 on a pretended clock (ci/timessq): the moment itself in ten years and six time zones, Shabbos, then the square before, in
// the last minute, at midnight, after, for somebody who comes late, and that every screen in the world would show the same.
const tsq = require("../lib/tsq.js"), q0 = tsq({}), path = require("path"), { pathToFileURL } = require("url");
module.exports = Object.assign({ name: "timessqball", query: q0.Q, async run(t) {
  const g = t.game, q = tsq(t), S = () => g(`(s => ({ phase: s.phase, left: s.left, since: s.since, year: s.year, k: s.k }))(ctx.timessq.ball.now)`);
  // ── the moment, worked out ──
  const R = await t.L(`import("./js/features/timessq/drop.js").then(D => { const out = { ny: [], moved: [], tz: new Set(), f: [], mono: true };
    for (let y = 2024; y < 2060; y++) { const d = D.dropOf(y), s = new Date(d.at).toLocaleString("en-US", { timeZone: "America/New_York", hour12: false, weekday: "short", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); out.ny.push([y, s, d.moved]); }
    const a = D.dropOf(2026).at; for (const z of ["Asia/Jerusalem", "Europe/London", "America/Los_Angeles", "Australia/Sydney", "Asia/Kolkata", "America/New_York"]) out.tz.add(new Date(a).toLocaleString("sv", { timeZone: z }));
    for (const s of [21601, 21599, 7200, 61, 60, 30, 9.5, 0.4, 0, -1, -599, -601, -2699, -2701, -68399, -68401]) { const o = D.stateAt(a - s * 1000); out.f.push([s, o.phase, D.face(o.left)]); }
    let k = -1; for (let s = 60; s >= 0; s -= 0.25) { const o = D.stateAt(a - s * 1000); if (o.k < k - 1e-9) out.mono = false; k = o.k; }
    const m = D.dropOf(2027); out.rest = [D.stateAt(m.civil).phase, D.stateAt(m.civil - 3600e3).phase, D.stateAt(m.at - 3600e3).phase, D.stateAt(m.at + 1000).phase, D.stateAt(m.at + 1000).year];
    out.tz = [...out.tz]; return out; })`);
  t.check("36 years: always the stroke of midnight in New York", R.ny.every(([, s]) => /, (24|00):00$/.test(s)), JSON.stringify(R.ny.filter(([, s]) => !/, (24|00):00$/.test(s)).slice(0, 3)));
  t.check("…never on Shabbos: a Friday December 31 waits for Motzei Shabbos (2027, 2032), nothing else moves", R.ny.every(([y, s, m]) => !/^Sat/.test(s) && m === (new Date(Date.UTC(y, 11, 31)).getUTCDay() === 5)) && R.ny[3][2] && !R.ny[2][2], JSON.stringify(R.ny.slice(0, 9)));
  t.check("one moment, six time zones", R.tz.includes("2027-01-01 07:00:00") && R.tz.includes("2027-01-01 05:00:00") && R.tz.includes("2026-12-31 21:00:00") && R.tz.includes("2027-01-01 00:00:00"), R.tz.join(" | "));
  t.check("the phases, second by second", R.f.map(x => x[1]).join() === "up,eve,eve,eve,fall,fall,fall,fall,party,party,party,down,down,lit,lit,up", JSON.stringify(R.f));
  t.check("the clock's faces", R.f[1][2] === "5:59:59" && R.f[2][2] === "2:00:00" && R.f[3][2] === "1:01" && R.f[4][2] === "60" && R.f[6][2] === "10" && R.f[7][2] === "1", JSON.stringify(R.f.slice(0, 8)));
  t.check("it only ever comes down", R.mono); t.check("a Shabbos New Year's Eve: it rests at the calendar's midnight, drops the night after", R.rest.join() === "rest,rest,eve,party,2028", R.rest.join());

  // ── in the square ──
  if (!await q.there() || !await q.foot(-100, 246, 0)) return;
  await t.until(`__lulu3d.ctx.timessq.debug.T.X && __lulu3d.ctx.timessq.debug.T.X.ready()`, "the screens are painted", 20000);
  const ball = () => g(`(() => { const T = ctx.timessq.debug.T, r = T.root, f = n => r.getObjectByName(n), tab = T.X.mat.uniforms.tTab.value, R = tab.image.width, d = tab.image.data, c = {}; ctx.timessq.debug.SCREENS.forEach((s, k) => { const m = d[(4 * R + k) * 4 + 1]; if (m) c[s.id] = m; });
    return { y: +f("TimesSqBall_ball").position.y.toFixed(2), conf: f("TimesSqBall_confetti").visible, lay: f("TimesSqBall_litter").visible, fw: f("TimesSqBall_fireworks").visible, count: c, n: T.X.mat.uniforms.uDigN.value, dig: [...T.X.mat.uniforms.uDig.value], night: +ctx.atmos.night.toFixed(2), clock: ctx.atmos.clock }; })()`);
  await q.clock(-40 * 86400); await t.frames(8); const a = await ball(); t.check("any other day: up on its pole, the screens are the ads'", (await S()).phase === "up" && !a.conf && !a.lay && !Object.keys(a.count).length, JSON.stringify(a));
  await q.clock(-3 * 3600); await t.frames(20); const b = await ball(); t.check("nine in the evening: the clock on the tower, still up", Object.keys(b.count).join() === "tower-1" && b.y === a.y && b.n === 7, JSON.stringify(b));
  const crowd = () => g(`(() => { let n = 0; ctx.timessq.debug.T.root.traverse(o => { if (o.isInstancedMesh && /timessq|TimesSqCrowd_far/.test(o.name + (o.parent || {}).name)) n += o.count; }); return n; })()`);
  await q.clock(-1200); await t.frames(20); const c1 = await crowd(); await q.clock(-40 * 86400); await t.frames(20); const c0 = await crowd(); t.check("the plaza fills for it", c1 > c0 * 1.25, `${c0} → ${c1}`);
  await q.sky("noon"); await g(`(ctx.atmos.debug.freeze(false), true)`); await q.clock(-600); await t.frames(300); const s1 = await ball(); t.check("ten minutes to midnight it is dark in the square, though the run's own sky says noon", s1.night > 0.9, JSON.stringify(s1));
  await q.clock(-31); await t.frames(10); const f1 = await ball(); t.check("half a minute to go: on its way down, big numbers on every giant", f1.y < a.y - 2 && Object.keys(f1.count).length === 6 && (await S()).phase === "fall", JSON.stringify(f1));
  await g(`(window.__said = [], (f => { ctx.foot.say = (o, s, d) => { window.__said.push(s); return f(o, s, d); }; })(ctx.foot.say), window.__mid = [], true)`); await t.L(`import("./js/core/ctx.js").then(m => (m.on("timessq:midnight", e => window.__mid.push(e.year)), true))`);
  await q.clock(-10.6); await t.until(`window.__mid.length > 0`, "midnight", 40000); await t.frames(20); const m1 = await ball(), said = await g(`window.__said`), yr = await g(`window.__mid`);
  t.check("she counts with everybody: ten … one, then the new year", ["TEN!", "SEVEN!", "THREE!", "ONE!"].every(w => said.includes(w)) && /new year/i.test(said[said.length - 1]), said.join(" "));
  t.check("midnight: one event, the ball down, confetti, fireworks, 2027 on the screens", yr.join() === "2027" && m1.y < a.y - 8 && m1.conf && m1.fw && m1.lay && m1.n === 4 && m1.dig.slice(0, 4).join("") === "2027", JSON.stringify([yr, m1]));
  // ── somebody who comes late ──
  await g(`(window.__said.length = 0, true)`); await q.clock(400); await t.frames(12); const l1 = await ball(); t.check("seven minutes late: the ball is down, the confetti still falls, no countdown", l1.y === m1.y && l1.conf && !l1.fw && (await S()).phase === "party", JSON.stringify(l1));
  await q.clock(1500); await t.frames(12); const l2 = await ball(); t.check("half an hour late: over — it lies on the ground, the ads are back", !l2.conf && l2.lay && !Object.keys(l2.count).length && (await g(`window.__said.length`)) > 0, JSON.stringify([l2, await g(`window.__said`)]));
  await q.clock(12 * 3600); await t.frames(12); const l3 = await ball(); t.check("New Year's Day at noon: still down, still swept up by nobody", l3.lay && l3.y === m1.y, JSON.stringify(l3)); await q.clock(20 * 3600); await t.frames(12); t.check("the next evening it is back up", (await ball()).y === a.y);
  // ── the sky is hers again ──
  await t.frames(20); t.check("the sky is the run's own again", await g(`!ctx.G.atmosClock`));
  // ── Shabbos ──
  await g(`(ctx.timessq.debug.T.force.shut = true, true)`); await q.clock(-20); await t.frames(40); const h = await ball(); t.check("on Shabbos nothing counts and nothing flashes: Good Shabbos on every screen", !Object.keys(h.count).length && !h.conf && await g(`ctx.timessq.screens().every(s => s.ad === "goodshabbos" || s.ad === "goodyomtov")`), JSON.stringify(h));
  await g(`(ctx.timessq.debug.T.force.shut = null, true)`); await q.clock(-3600); await t.frames(10);
  const row = await g(`(ctx.phone && ctx.phone.debug ? 1 : 1, ctx.timessq.ball.clock(ctx.timessq.ball.next().at))`); t.check("the time it drops, in her own clock's words", /\d/.test(row), row);
  t.check("nothing threw", !(await q.err()), await q.err());
} }, q0.save("medium"));
