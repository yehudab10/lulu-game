// Story Mode, 6.3 and 6.4 (bagel, drive-in, ramp, soup): twice through and out in the middle, and nothing stays behind: no shapes, no pictures, no sound, nothing on the page (as five/mem5.js does it for chapter 5).
const X = "__lulu3d.ctx.five", ALL = [["bagel", "N.shot === 'wave' || N.t > 6"], ["movie", "N.t > 5"], ["ramp", "N.t > 5"], ["soup", "N.shot === 'all' && N.st > 1"], ["soup", "N.shot === 'lamp' && N.lt > 1"]];
module.exports = {
  name: "fivesoup4", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const D = "/3d/js/features/fivemin/", T = await import("three"), M = await import(D + "sealine.js"), S = await import(D + "sound.js"); window.__K = { M: M.sea, X: S }; const watch = (P, from) => { const add = P.addEventListener, live = new Set(); P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.add(this); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); }; return live; };
      const g = watch(T.BufferGeometry.prototype, new T.BufferGeometry().id), p = watch(T.Texture.prototype, new T.Texture().id); window.__count = () => [g.size, p.size, Math.round(S.mem() / 1e5) / 10, document.querySelectorAll("*").length]; });
    const rows = [[], []]; for (const row of rows) for (const [b, st] of ALL) {
      await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", wrote: "", own: 0, crossed: "", waited: "once" }), ${X}.play("${b}"), 0)`); const at = js => `(() => { const N = window.__K.M.st; return !!N && ${X}.S.beat === "${b}" && !!(${js}); })()`; if (!await t.until(at("N.t > 0.5"), b + " begins", 120000)) return;
      if (/all|lamp/.test(st)) { await t.until(at("N.phase === 'eat' || N.shot === 'all'"), "the bowl", 60000); if (/lamp/.test(st)) { await t.game("window.__K.M.st.done = 'hand', 1"); } } if (!await t.until(at(st), b + ", " + st, 120000)) return;
      await t.page.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20); t.check(b + ": gone when she leaves", await t.L("window.__K.M.st === null || window.__K.M.st === undefined")); row.push(JSON.parse(await t.L("JSON.stringify(window.__count())")));
    }
    console.log("    shapes, pictures, MB of sound, things on the page: " + ALL.map(([b], i) => `${b} ${rows[0][i]} | ${rows[1][i]}`).join(" · ")); const [a, b] = rows.map(r => r[r.length - 1]);
    t.check("twice through: no more shapes than once", a[0] > 0 && b[0] <= a[0] + 3, `${a[0]} → ${b[0]}`); t.check("…no more pictures", b[1] <= a[1] + 2, `${a[1]} → ${b[1]}`); t.check("…no more sound", b[2] <= a[2] + 1, `${a[2]} → ${b[2]}`); t.check("…and nothing more on the page", b[3] <= a[3] + 3, `${a[3]} → ${b[3]}`);
  },
};
