// Story Mode (3d/js/features/fivemin/), chapter 5: twice through all its scenes, and what stays behind in memory. The first time through fills what's kept on purpose (models, sounds); the second time nothing may be added.
const SEE = require("./five/witness.js"), INK = require("./five/ink5.js"), W = { wrote: 1, own: 5 }, ALL = [["trail", { came: "late" }], ["east", { came: "with" }], ["light", {}], ["ride", {}], ["row", {}], ["write", {}], ["wrote", W], ["above", W], ["above", W, "smRide"], ["hold", W], ["them", W]];
module.exports = {
  name: "fivemem5", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five"; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return; await t.page.evaluate(SEE);
    // (the game's own models, its sixteen clouds and every kind of car, are loaded before the story begins and counted when one first comes into the picture, another one every time. So what counts here is what's MADE from now on and never thrown away)
    await t.page.evaluate(async () => { const T = await import("three"), P = T.BufferGeometry.prototype, add = P.addEventListener, live = new Set(), from = new T.BufferGeometry().id; window.__made = () => live.size;
      P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.add(this); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); }; });
    const count = async () => JSON.parse(await t.L(`JSON.stringify((() => { const m = __lulu3d.ctx.renderer.info.memory; return [m.geometries, m.textures, Math.round(__see.X.mem() / 1e5) / 10, Math.round(__see.BAND.mem() / 1e5) / 10, __made()]; })())`)), rows = [[], []], ink = await INK(t);
    for (const row of rows) for (const [b, f, st] of ALL) {
      await t.game(`(ctx.five.open = 5, ctx.five.begin(5), Object.assign(ctx.five.facts(), ${JSON.stringify(Object.assign({ cake: "four", crossed: "honked", missed: 3 }, f, f.wrote ? { wrote: ink } : {}))}), ctx.five.play("${b}"), 0)`); if (!await t.until(`${X}.S.beat === "${b}" && ${X}.S.t > 2${st ? ` && __lulu3d.state === "${st}"` : ""}`, b + (st ? ", " + st : ""), 300000)) return;
      await t.page.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20); row.push(await count());
    }
    const [a, b] = rows.map(r => r[r.length - 1]); console.log("    shapes, pictures, MB of sound, MB of the band; after the first time " + JSON.stringify(a) + ", after the second " + JSON.stringify(b)); console.log("    " + ALL.map(([id, , st], i) => `${st || id} ${rows[0][i][0]}/${rows[1][i][0]}`).join(" · "));
    console.log("    made by the scenes: " + ALL.map(([id, , st], i) => `${st || id} ${rows[0][i][4]}/${rows[1][i][4]}`).join(" · "));
    t.check("twice through the chapter: no more shapes than once", a[4] > 20 && b[4] <= a[4] + 3, `${a[4]} → ${b[4]} (with the game's own models ${a[0]} → ${b[0]})`); t.check("…no more pictures", b[1] <= a[1] + 5, `${a[1]} → ${b[1]}`); t.check("…no more sound", b[2] <= a[2] + 1 && b[3] <= a[3] + 1, `${a[2]}, ${a[3]} → ${b[2]}, ${b[3]}`);
  },
};
