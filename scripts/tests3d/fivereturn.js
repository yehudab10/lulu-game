// Story Mode, chapter 3 (features/fivemin/ch3.js): she turns round in the middle of something, there's a scene at the bench, and then it goes on where it was. The scenes at the bench have their own tests (fiveback, fivesit, fivesit2); this one is about the two seams: into the bench, and out of it again.
// Both sides begin as they do out of nothing (five/third.js › differ), no line comes twice, and what was running goes on. `FIVE=coins|truck|cake|ring` runs one part.
const SEE = require("./five/witness.js"), { differ, stayed } = require("./five/third.js");
module.exports = {
  name: "fivereturn", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", g = c => t.game(c), D = "__see.DR.now()", beats = () => t.L("__see.log.map(b => b.id)");
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return; await t.page.evaluate(SEE);
    await t.page.evaluate(async () => { const p = await import("/3d/js/features/town/plan.js"); window.__put = (x, z, h) => { const c = __lulu3d.ctx.car; c.place(p.wx(x, z), p.wz(x, z), p.wH(h)); c.vx = c.vz = c.vF = 0; __lulu3d.ctx.cam.snap(); }; });
    const start = (b, f) => g(`(ctx.five.open = 3, ctx.five.talk.log.length = 0, ctx.five.begin(3), Object.assign(ctx.five.facts(), ${JSON.stringify(f)}), ctx.five.play("${b}"), 0)`), at = (id, n, what) => t.until(`__see.log.slice(${n}).some(b => b.id === "${id}" && b.first)`, what, 240000);
    /** from: the scene that's running · here: when she's in the middle of it · back: how she gets to the bench · way: the scenes after that, the last one is `from` again · picks: what she answers */
    const trip = async (what, from, facts, here, back, way, picks = []) => {
      let n = await t.L("__see.log.length"); await start(from, facts); if (!await t.until(`__see.log.slice(${n}).some(b => b.id === "${from}" && b.first) && ${here}`, what + ": in the middle of it", 120000)) return; await t.L(`(${back}, 0)`); const n1 = await t.L("__see.log.length"), L0 = await t.L("__see.lines.length");
      if (!await at(way[0], n1, `${what}: ${way[0]}`)) return void t.check(what + ": where it stopped", false, JSON.stringify(await beats())); for (const p of picks) { if (!await t.until("__see.ASK.ready()", what + ": asked", 120000)) return; await t.L(`(__see.ASK.pick("${p}"), 0)`); }
      for (const id of way.slice(1)) if (!await at(id, n1, `${what}: ${id}`)) return void t.check(what + ": where it stopped", false, JSON.stringify(await beats()));
      const R = JSON.parse(await t.L(`JSON.stringify({ log: __see.log.slice(${n1}), lines: __see.lines.slice(${L0}).map(l => l[1]) })`)); t.check(what + ": to the bench, and on where it was", R.log.map(b => b.id).join(" ") === way.join(" "), R.log.map(b => b.id).join(" ")); t.check(what + ": no line twice", new Set(R.lines).size === R.lines.length, R.lines.join(" "));
      for (const b of R.log) { n = await t.L("__see.log.length"); await start(b.id, b.facts); const last = "__see.log[__see.log.length - 1]"; if (!await at(b.id, n, `${what}: ${b.id}, out of nothing`) || b.late && !await t.until(`${last}.late`, `${what}: ${b.id}, a little longer`, 60000)) return; const o = JSON.parse(await t.L(`JSON.stringify(${last})`)), d = differ(b.first, o.first, b.id).concat(b.late ? stayed(b.late, o.late) : []); t.check(`${what}: ${b.id} begins as it does out of nothing`, !d.length, d.join(" · ")); }
    };
    const foot = `(${D}.walk.x = -238.9, ${D}.walk.z = 103.4)`, car = "window.__put(-233.5, 101, 0)";
    if (want("coins")) await trip("after the coins", "sheets", { sent: 0 }, `${D} && ${D}.walk`, foot, ["soon", "again", "sheets"], ["back"]);
    if (want("truck")) await trip("after the truck, and she comes along", "chase", { sent: 0 }, `${D} && ${D}.walk`, foot, ["soon", "again", "chase"], ["with"]);
    if (want("cake")) await trip("with the cake", "minutes", { sent: 0 }, `${D} && ${D}.phase === "cake"`, car, ["cake", "minutes"]);
    if (want("ring")) await trip("from the ring", "ring", { cake: "four", sent: 0 }, "__see.HALL.now() && __see.HALL.now().t > 3", "__see.HALL.now().left = true", ["party", "ring"]);
  },
};
