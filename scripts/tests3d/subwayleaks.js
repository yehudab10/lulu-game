// 🧹 THE CAR, over and over (ci/subway): nothing of a ride stays on the graphics card once she's off (scripts/lib/leakprobe.js).
const probe = require("../lib/leakprobe.js"), { LEAK, cruise } = require("../lib/leaktrips.js"), trip = require("../lib/subway.js");
const TRIPS = +(process.env.SUBWAY_TRIPS || 5);
module.exports = Object.assign({ name: "subwayleaks", async run(t) {
  const P = await probe(t), q = trip(t);
  if (!await cruise(t) || !await q.midwood()) return;
  const go = async i => {
    const [st, dir] = i % 2 ? ["AVENUE M", 1] : ["KINGS HWY", 1];
    await q.station(st); 
    // (on the slow clock a draw takes its time: a train may be gone before she's pressed ✋ — then the next one)
    for (let k = 0; k < 4 && !await g(`ctx.subway.riding`); k++) { 
      // (gone already: the ✋ is the station's GO IN then, and she stood in its hall for good. Out again, and the next one)
      if (await g(`L3.state === "interior"`)) { await g(`(__interiors.room.leave(), true)`); if (!await q.street("out of the station's hall")) return false; await q.station(st); await t.frames(6); }
      if (await q.train(st, dir) < 0) return false; await q.use(); await t.frames(2); }
    if (!await q.car()) return false;
    await q.at(0.4); await t.frames(10); await g(`(ctx.subway.look(true), true)`); await t.frames(10); await g(`(ctx.subway.look(false), true)`); await t.frames(6);
    await q.at(0.97); return q.street() && (await t.frames(20), true);
  }, g = t.game;
  for (let i = 0; i < 2; i++) if (!await go(i)) return t.check("ride " + i, false, await q.err());
  const a = await P.snap(); console.log("   ride 2: " + P.line(a));
  for (let i = 2; i < TRIPS + (TRIPS % 2); i++) if (!await go(i)) return t.check("ride " + i, false, await q.err());
  const b = await P.snap(); console.log(`   ride ${TRIPS}: ` + P.line(b));
  const own = s => ["geo", "tex", "mat"].flatMap(k => s[k].rows.filter(r => /subway/.test(r[3].split(" < ")[0])).map(r => `${r[0]}× ${k} ${r[2]} ← ${r[3].split(" < ")[0]}`));
  t.check("none of the car's own things are left behind", own(b).length === 0, own(b).join(" ;; "));
  t.check("nothing of it is lost", b.geo.lost === 0 && b.tex.lost === 0, JSON.stringify([b.geo.lost, b.tex.lost]) + " " + ["geo", "tex"].flatMap(k => b[k].rows.filter(r => r[1] === "lost").map(r => `${r[0]}× ${k} ${r[2]} ← ${r[3]}`)).join(" ;; "));
} }, LEAK, { query: "&enable=all&subway=1", fast: false });
