// 🧹 CONEY ISLAND in and out, over and over (ci/coney): the ground, the stand, the gulls, the people, the picture on the easel —
// nothing of it stays on the graphics card once she's back in Midwood (scripts/lib/leakprobe.js; the ride itself: coneyride).
// Her own figure used to leave its bone textures behind at every start on foot; since that was fixed (one skeleton for Lulu) two
// starts in Midwood leave nothing, and neither may a trip.
// (fast: false — the fast clock shrinks + restores the canvas between draws.)
const probe = require("../lib/leakprobe.js"), { LEAK, cruise, kitDone } = require("../lib/leaktrips.js");
const TRIPS = +(process.env.CONEYLEAKS_TRIPS || 3);
module.exports = Object.assign({ name: "coneyleaks", async run(t) {
  const g = t.game, P = await probe(t);
  if (!await cruise(t)) return;
  const trip = async i => {
    await g(`(window.__go = null, ctx.coney.go("hotdogs").then(v => window.__go = !!v), true)`);
    if (!await t.until(`window.__go === true && __lulu3d.ctx.coney.debug.stand.who`, "in Coney Island " + i, 120000)) return false;
    await g(`(ctx.coney.debug.give("frank"), true)`); await t.frames(30);
    await g(`(window.__go = null, ctx.coney.goHome().then(v => window.__go = !!v), true)`);
    if (!await t.until(`window.__go === true && __lulu3d.ctx.town.id === "midwood"`, "home " + i, 120000)) return false;
    await t.frames(30); return true;
  };
  if (!await trip(1) || !await kitDone(t)) return;
  const a = await P.snap(); console.log("   trip 1: " + P.line(a));
  for (let i = 0; i < 2; i++) { await g(`(() => { const p = ctx.foot.pos, at = { x: p.x, z: p.z }; ctx.foot.end("test"); ctx.foot.start("droveOff", { noCar: true, noIntro: true, at, face: 0 }); return true; })()`); await t.frames(30); }
  const b = await P.snap(), control = b.tex.held - a.tex.held; console.log(`   two starts on foot in Midwood: +${control} textures left behind`);
  let c = b;
  for (let i = 2; i <= TRIPS; i++) { if (!await trip(i)) return; c = await P.snap(); console.log(`   trip ${i}: ` + P.line(c)); }
  const n = TRIPS - 1;
  t.check("no geometry or texture of it is lost", c.geo.lost === 0 && c.tex.lost === 0, ["geo", "tex", "mat"].map(k => c[k].lost + " " + k + ": " + c[k].rows.filter(r => r[1] === "lost").slice(0, 12).map(r => r[0] + "× " + r[2] + " " + r[3]).join(" | ")).join("\n      "));
  t.check("no geometry left behind", c.geo.held <= b.geo.held + 3, `${b.geo.held} → ${c.geo.held}`);
  t.check("two starts on foot leave no textures behind", control <= 1, `+${control}`);
  t.check("no texture left behind by a trip", c.tex.held - b.tex.held <= 3, `${n} trip(s): +${c.tex.held - b.tex.held}`);
  t.check("materials stay flat", c.mat.held <= b.mat.held + 4 && c.mat.lost === 0, `${b.mat.held} → ${c.mat.held}`);
} }, LEAK, { query: "&enable=all&coney=1", fast: false });
