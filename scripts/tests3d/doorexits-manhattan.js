// 🚪 ci/doors, round 2 — the OTHER ways out of a room, in Manhattan (runner: scripts/lib/doorexits.js): the Exchange (the
// closing bell, Shabbos, a group, a reload) and the grill (cut off at the bar: the blackout). Arrested inside the Exchange
// is doorsweep-manhattan's; here: arrested inside the grill.
const S = require("../lib/doorsweep.js"), X = require("../lib/doorexits.js");
const { startRelay } = require("../lib/party3d.js");
const PORT = 33000 + (process.pid % 20000);
module.exports = {
  name: "doorexits-manhattan",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=${S.ENABLE}&randomCalls=0&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [], mpName: "Kugel Kid" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const relay = await startRelay(PORT);
    try { await body(t); } finally { relay.kill(); }
  },
};
async function body(t) {
  const g = t.game;
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
  await g(S.CALM);
  await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), true)`);
  await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
  if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
  if (!await S.onFoot(t)) return;
  const gelt = async () => {
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    return await t.until(`window.__mhIn === true`, "in Manhattan again", 120000) && S.onFoot(t);
  };
  const at = id => `(() => { const d = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "${id}"), p = ctx.manhattan.toWorld(d.x, d.z); return { x: p.x, z: p.z, nx: d.fx, nz: d.fz }; })()`;
  const F = `ctx.wallst.debug.MKT.force`;
  const W = X.make(t, { town: "manhattan", name: "the Exchange", rx: /ENTER|EXCHANGE/i, room: await g(`ctx.wallst.room("exchange")`), door: at("exchange"),
    close: `(${F}.hour = 23, true)`, open: `(${F}.hour = 10.5, true)`, shabbos: `(${F}.shut = null, ${F}.hour = null, true)`, weekday: `(${F}.shut = false, ${F}.hour = 10.5, true)` });
  const B = X.make(t, { town: "manhattan", name: "the grill", rx: /ENTER|GRILL/i, room: await g(`ctx.wallst.room("grill")`), door: at("grill") });
  await W.date(X.WEEKDAY);
  await W.closing();
  await W.shabbos();
  // cut off at the bar (features/buzz › the ceiling): walked out, a blackout, "she wakes at home" — that feature's own rule
  if (await B.goIn("cut off at the bar")) {
    await g(`(() => { const rt = __interiors.room; (async () => { for (let i = 0; i < 12 && !rt.disposed; i++) { const r = await ctx.buzz.bar(rt); if (r && r.cut) break; } })(); return true; })()`);
    for (let i = 0; i < 160 && await g(`L3.state === "interior" && !__interiors.room.leaving`); i++) { if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, /./, 3); await t.frames(6); }
    await S.waitFor(t, `L3.state === "footRun" && ctx.town.active && ctx.town.id === "midwood" && ctx.foot.phase === "walk"`, 1500); await t.frames(40);
    const { probs, A } = await S.outProbs(t, { world: "midwood" });
    const d = await g(`(() => { const p = ctx.home.park; return Math.hypot(ctx.foot.pos.x - p.x, ctx.foot.pos.z - p.z); })()`);
    t.check(`manhattan · the grill · cut off at the bar → a blackout → she wakes at home in Midwood (${d.toFixed(1)} m from her car), never the highway`, !probs.length && d < 30, probs.join(", ") + JSON.stringify(A));
  }
  if (!await gelt()) return;
  await g(`(ctx.perks && ctx.perks.debug && ctx.perks.debug.reset && ctx.perks.debug.reset(), true)`);
  await W.group();
  await B.arrested(A => !A.town ? "on the highway" : A.town !== "midwood" ? `in ${A.town}, not at Midwood's precinct (the nearest along the lap)` : [A.prec, A.court].some(p => p && Math.hypot(p.x - A.x, p.z - A.z) < 9) ? "" : "not at the precinct's / the court's door");
  if (!await gelt()) return;
  await W.reload(B2 => B2.town !== "midwood" ? "not home in Midwood" : B2.home > 30 ? `${B2.home} m from home` : "");
}
