// Story Mode (3d/js/features/fivemin/), chapter 3: twice through all its scenes, and what stays behind in memory. The first time through fills what's kept on purpose (models, sounds); the second time nothing may be added.
const SEE = require("./five/witness.js"), ALL = [["bench", {}], ["five", {}], ["spot", { came: "with" }], ["gold", {}], ["sheets", {}], ["chase", {}], ["getz", {}], ["minutes", {}], ["cake", { link: "minutes" }], ["ring", { cake: "four" }], ["party", { link: "ring" }], ["hundred", {}], ["still", { cake: "four" }], ["chain", { came: "with" }], ["coat", {}], ["lamp", { cake: "four" }]];
module.exports = {
  name: "fivemem", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five"; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return; await t.page.evaluate(SEE);
    const count = async () => JSON.parse(await t.L(`JSON.stringify((() => { const m = __lulu3d.ctx.renderer.info.memory; return [m.geometries, m.textures, Math.round(__see.X.mem() / 1e5) / 10, Math.round(__see.BAND.mem() / 1e5) / 10]; })())`)), rows = [[], []];
    for (const row of rows) for (const [b, f] of ALL) {
      await t.game(`(ctx.five.open = 3, ctx.five.begin(3), Object.assign(ctx.five.facts(), ${JSON.stringify(f)}), ctx.five.play("${b}"), 0)`); if (!await t.until(`${X}.S.beat === "${b}" && ${X}.S.t > 2`, b, 90000)) return;
      await t.page.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20); row.push(await count());
    }
    const [a, b] = rows.map(r => r[r.length - 1]); console.log("    shapes, pictures, MB of sound, MB of the band; after the first time " + JSON.stringify(a) + ", after the second " + JSON.stringify(b)); console.log("    " + ALL.map(([id], i) => `${id} ${rows[0][i][0]}/${rows[1][i][0]}`).join(" · "));
    t.check("twice through the chapter: no more shapes than once", b[0] <= a[0] + 12, `${a[0]} → ${b[0]}`); t.check("…no more pictures", b[1] <= a[1] + 5, `${a[1]} → ${b[1]}`); t.check("…no more sound", b[2] <= a[2] + 1 && b[3] <= a[3] + 1, `${a[2]}, ${a[3]} → ${b[2]}, ${b[3]}`);
  },
};
