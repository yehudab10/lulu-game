// (pictures only, for work on chapter 2.3; not part of the nightly run: taken out before the landing)
const LOOK = process.env.FIVE_LOOK || "medium";
module.exports = { name: "fiveturnpics", fast: false, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: LOOK } }, viewport: { width: 844, height: 390 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, O = "window.__sd.now()", Q = "window.__pd.now()"; await p.goto(origin + "/3d/storymode.html?test&storymode=1&shaderlog=0"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await p.evaluate(async () => { window.__pd = await import("/3d/js/features/fivemin/puddle.js"); window.__sd = await import("/3d/js/features/fivemin/otherside.js"); window.__dr = await import("/3d/js/features/fivemin/drying.js"); });
    for (const [n, w, h] of [["w", 844, 390], ["t", 390, 844]]) { await p.setViewportSize({ width: w, height: h }); await t.game(`(ctx.five.begin(2), ctx.five.play("puddle"))`); if (!await t.until(`${Q} && ${Q}.t > 2`, "today", 200000)) return; for (const [x, k] of [[-100, "a"], [-62, "b"], [-40, "c"], [-26, "d"], [-18, "e"], [-10, "f"], [-4, "g"]]) { if (await t.until(`${Q}.w_.x > ${x}`, "today " + x, 90000)) await t.shot(n + "-0" + k); } if (await t.until(`${Q}.tram && ${Q}.tram.x > ${Q}.w_.x + 6`, "trolley", 60000)) await t.shot(n + "-0h"); if (await t.until(`${O}.go`, "the edge", 60000)) console.log("    " + n + " tips at x " + await t.L(`${Q}.w_.x`) + ", after " + await t.L(`${Q}.t`) + " s"); }
    for (const [n, w, h] of [["w", 844, 390], ["t", 390, 844]]) {
      await p.setViewportSize({ width: w, height: h }); await t.game(`(ctx.five.begin(2), ctx.five.play("puddleold"))`); if (!await t.until(`${O} && ${O}.side === "old" && ${O}.t > 1`, n + " there", 200000)) return;
      const at = async (c, name, ms = 120000) => { if (await t.until(c, n + " " + name, ms)) await t.shot(n + "-" + name); };
      await at(`${O}.folk.sk.on && window.__sd.old62().x > -30`, "1skates"); await at(`window.__sd.old62().x > -14`, "2corner"); await at(`${O}.road === "round" && window.__sd.old62().a < -0.6`, "3round"); await at(`window.__sd.red()`, "4red"); await at(`${O}.go && ${O}.th > 3.9`, "5half"); await at(`${O}.go && ${O}.th > 4.9`, "6more"); await at(`${Q}.dry && ${Q}.dry.t > 0.3`, "7today"); await at(`${Q}.dry && ${Q}.dry.stopped`, "8kerb"); await at(`${Q}.dry && ${Q}.dry.t > 9`, "9sun");
    }
  } };
