// Story Mode, 6.1: twice through its three stretches, and out in the middle of each. The first time fills what's kept on purpose (models, sounds); the second time nothing may be added (as fivemem4.js).
const ALL = ["everybody", "behindthem", "lastrise"], X = "__lulu3d.ctx.five";
module.exports = {
  name: "fiveout7", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const T = await import("three"), P = T.BufferGeometry.prototype, add = P.addEventListener, live = new Set(), from = new T.BufferGeometry().id; window.__made = () => live.size;
      P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.add(this); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); }; });
    const count = async () => JSON.parse(await t.L("JSON.stringify([__made(), __lulu3d.ctx.renderer.info.memory.textures, __lulu3d.ctx.renderer.info.memory.geometries])")), rows = [[], [], []];
    for (const row of rows) for (const b of ALL) {
      await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", went: "them" }), ${X}.play("${b}"), 0)`); if (!await t.until(`${X}.S.beat === "${b}" && ${X}.S.t > 2`, b, 90000)) return;
      if (b === "everybody") { await t.page.evaluate(() => import("/3d/js/features/fivemin/everybody.js").then(m => { window.__E = m; })); if (row !== rows[0]) await t.until("(() => { const N = window.__E.now(); return N && N.shot === 'street'; })()", "the street", 40000); }
      await t.page.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20); row.push(await count()); t.check(b + ": the body is as it was", await t.L("!document.body.classList.contains('lulu-interior')"));
    }
    const a = rows[1][2], b = rows[2][2]; console.log("    shapes made, pictures, shapes: " + rows.map(r => ALL.map((id, i) => id + " " + r[i].join("/")).join(" · ")).join("  |  "));
    t.check("once more through it: no more shapes", a[0] > 5 && b[0] <= a[0] + 3, `${a[0]} → ${b[0]}`); t.check("…no more pictures", b[1] <= a[1] + 5, `${a[1]} → ${b[1]}`);
  },
};
