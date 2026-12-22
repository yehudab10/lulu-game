// 🚕 TIMES SQUARE-ISH, the annoying traffic (ci/timessq2): the timetable adds up (nobody touches, nobody is in the crossing with the other
// stream, every crossing gets its turn), the same jam on every phone, it waits for her + goes round
// her, and standing in the box costs a ticket (driving off in time doesn't). None of the fun on Shabbos. (Driving round it: timessqloop.)
const path = require("path"), url = require("url"), tsq = require("../lib/tsq.js"), q0 = tsq({});
module.exports = Object.assign({ name: "timessqtraffic", query: q0.Q + ",cityhall,law,banter", async run(t) {
  const g = t.game, q = tsq(t), F = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d/js/features/timessq/flow.js")).href);
  // ── the timetable, in Node ──
  let min = 1e9, clash = 0, back = 0;
  for (let s = 0; s < F.PERIOD; s += 0.5) {
    const A = []; for (let p = 0; p < F.LAPS; p++) for (let j = 0; j < F.SLOTS; j++) { const u = F.uAt(p, j, s); if (F.uAt(p, j, s + 0.5) < u - 1e-3) back++; A.push([((u % F.LEN) + F.LEN) % F.LEN, F.HALF_OF(j)]); }
    A.sort((a, b) => a[0] - b[0]); A.forEach((a, i) => { const b = A[(i + 1) % A.length]; min = Math.min(min, ((b[0] - a[0] + F.LEN) % F.LEN) - a[1] - b[1]); });
    const on = k => A.some(a => a[0] + a[1] > F.BOX[k][0] + 0.3 && a[0] - a[1] < F.BOX[k][1]); if (on("broadway") && on("avenue")) clash++;
  }
  t.check("the stream never touches itself, never meets itself in the crossing, never runs backwards", min > 1.2 && !clash && !back && F.LEFT.every(x => x < 0.5), JSON.stringify({ min, clash, back, left: F.LEFT }));
  t.check("every crossing has a turn long enough to walk across", F.CROSSINGS.every(c => c.win[1] > c.len / 1.35 + 2), F.CROSSINGS.map(c => `${c.id} ${c.win[1].toFixed(0)}s`).join(" · "));
  t.check("three vans at a time, never two side by side", [0, 1, 2, 3, 4, 5].every(n => { const v = F.vansAt(n); return v.length === 3 && v.every((a, i) => v.every((b, k) => k <= i || Math.abs(a.z - b.z) > 14 || a.street !== b.street)); }));
  if (!await q.there(-78.25, 214, 0)) return;
  await g(`(window.ctx = ctx, window.TR = ctx.timessq.debug.traffic, true)`);
  if (!await t.until(`TR.cars.length > 15 && ctx.timessq.debug.T.parts.some(p => p.name === "crowd") && TR.vans.length === 3`, "the stream is there", 30000)) return t.check("the stream", false, JSON.stringify(await g(`({ err: ctx.timessq.debug.err(), cars: TR.cars.length, vans: TR.vans.length, t: TR.t, parts: ctx.timessq.debug.T.parts.map(p => p.name + !!p.tick), holy: ctx.timessq.debug.T.holy })`)));
  // ── the same everywhere ──
  const same = await t.L(`import("./js/features/timessq/flow.js").then(F => Math.max(...TR.cars.filter(S => S.lag < 0.1).map(S => { const w = F.wayAt(F.uAt(S.p, S.j, TR.t), S.side); return Math.hypot(w.x - S.x, w.z - S.z); })))`);
  t.check("a car with nobody in its way is where the world's clock says", same < 0.6, `off by ${same}`);
  // ── she stands in the lane: they wait, they honk, they go round ──
  await g(`(ctx.manhattan.debug.go({ x: -81.75, z: 380, h: 0 }, 0), true)`); await t.frames(4);
  const held = await t.until(`TR.stats.held > 0`, "one waits behind her", 90000); t.check("a car that comes up behind her stops", held);
  const passed = await t.until(`TR.stats.passes > 0 && TR.cars.some(S => S.pass || S.side > 2)`, "it goes round her", 60000); t.check("…and after a while it goes round her", passed, JSON.stringify(await g(`TR.stats`)));
  // ── the box ──
  const at = (x, z) => g(`(() => { const o = ctx.manhattan.origin, c = ctx.car; c.place(o.x + (${x}), o.z + (${z}), 0); c.vx = c.vz = c.vF = 0; return true; })()`);
  await at(-79, 326); const bills = () => g(`ctx.cityhall.tax.ledger.bills.filter(b => /box/i.test(b.what)).length`);
  const n0 = await bills(); await t.until(`ctx.timessq.debug.agent.mode === "walk"`, "he comes", 20000); await at(-76, 262); await t.frames(20);
  t.check("she drives off before he's there: no ticket", await bills() === n0 && await g(`ctx.timessq.debug.agent.mode`) !== "write");
  await at(-79, 326); const got = await t.until(`ctx.timessq.debug.agent.tickets > 0`, "he writes it", 60000); t.check("standing in the box costs a ticket: one line at City Hall", got && await bills() === n0 + 1, JSON.stringify(await g(`ctx.cityhall.tax.ledger.bills.slice(-2)`)));
  // ── a jam she made dissolves by itself ──
  await at(-81.75, 380); let jam = 0; await t.until(`TR.stats.held > 0`, "they queue behind her", 90000); for (let i = 0; i < 8; i++) { await t.frames(60); jam = Math.max(jam, await g(`Math.max(...TR.cars.filter(S => !S.gone).map(S => S.lag))`)); } await at(-88, 194); const t0 = await g(`TR.t`);
  const flows = await t.until(`Math.max(...TR.cars.filter(S => !S.gone).map(S => S.lag)) < 6`, "the jam is gone", 330000); t.check("she stands in the lane for a while, drives off, and the jam dissolves", flows && jam > 8, `${Math.round(jam)} m behind → gone after ${Math.round(await g(`TR.t`) - t0)} s ${flows ? "" : JSON.stringify(await g(`({ late: TR.cars.filter(S => S.lag > 3 && !S.gone).map(S => [S.w.kind, +S.x.toFixed(1), +S.z.toFixed(1), +S.lag.toFixed(1), +S.stood.toFixed(1), !!S.pass, +S.v.toFixed(1)]), town: ctx.traffic.cars.filter(c => c.data.town).map(c => [c.kind, +(c.x - ctx.manhattan.origin.x).toFixed(1), +(c.z - ctx.manhattan.origin.z).toFixed(1), +c.h.toFixed(1), +c.speed.toFixed(1), c.data.town.mode]).filter(c => c[2] > 180), light: TR.light })`))}`);
  await at(-76, 240);
  // ── Shabbos ──
  await g(`(ctx.timessq.debug.T.force.shut = true, ctx.timessq.debug.dress(true), true)`); await t.until(`ctx.timessq.debug.T.holy && TR.cars.length && !TR.vans.length`, "Shabbos", 20000);
  t.check("on Shabbos: no bus, no pedicabs, no vans, no agent", await g(`!TR.cars.some(S => /bus|pedicab/.test(S.w.kind)) && !TR.vans.length && ctx.timessq.debug.agent.mode === "post"`));
  t.check("nothing threw", !(await q.err()), await q.err());
} }, q0.save("medium"));
