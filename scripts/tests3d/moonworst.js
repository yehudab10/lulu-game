// 🌑 What the heaviest look at the moon costs that a player can turn her camera to (features/space/moon/ground-look.js › see, pick): sixty places, eight directions, nine pitches over all the drag gives, standing, and at every third place at the top of a held jump too. TIER, VW, VH for another device.
const LIB = require("../space/moonlib.js"), B = require("./moonground.js"), tier = process.env.TIER || "low", MOST = { low: 32000, medium: 60000, high: 105000 };
module.exports = Object.assign({}, B, { name: "moonworst", save3d: { settings: { quality: tier }, f: { meta: { tutorialDone: true } } }, viewport: { width: +(process.env.VW || 844), height: +(process.env.VH || 390) }, async run(t) {
  const K = LIB(t); await K.stand(); await K.land(); await K.walk(1, 0, -1); const P = []; for (let a = 0; a < 12; a++) for (const r of [9, 24, 42, 62, 80]) P.push([+(Math.sin(a * 0.5236 + r) * r).toFixed(1), +(Math.cos(a * 0.5236 + r) * r).toFixed(1)]);
  const w = await K.worst(P); for (const q of w.seen) console.log("   " + JSON.stringify(q)); console.log("   most triangles of ground and stones by pitch: " + JSON.stringify(w.by));
  const top = Math.max(...w.seen.map(q => q.tris)), draws = Math.max(...w.seen.map(q => q.calls)); t.check(`${tier}: the heaviest of ${w.views} views, her shadow counted`, top <= MOST[tier] && draws <= 30, `${draws} draws, ${top} triangles`);
} });
