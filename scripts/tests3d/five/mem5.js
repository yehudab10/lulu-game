// Story Mode (3d/js/features/fivemin/), chapter 5: twice through the scenes on the list ([beat, facts, where in it she leaves]), and what stays behind in memory. The first time through fills what's kept on purpose (models, sounds); the second time nothing may be added.
const SEE = require("./witness.js"), INK = require("./ink5.js");
module.exports = (name, ALL) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five"; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return; await t.page.evaluate(SEE); await t.page.evaluate(async () => { window.__m5 = {}; for (const f of ["trail", "east", "ride", "write", "above", "hold", "them", "minivan"]) __m5[f] = await import("/3d/js/features/fivemin/" + f + ".js"); });
    // (the game's own models, its sixteen clouds and every kind of car, are loaded before the story begins and counted when one first comes into the picture, another one every time. So what counts here is what's MADE from now on and never thrown away)
    await t.page.evaluate(async () => { const T = await import("three"), P = T.BufferGeometry.prototype, add = P.addEventListener, live = new Set(), from = new T.BufferGeometry().id; window.__made = () => live.size;
      P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.add(this); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); };
      // (pictures the same way: what's made from now on, and what it is)
      const Q = T.Texture.prototype, on = Q.addEventListener, pics = new Map(), base = new T.Texture().id; window.__pics = () => [...pics.values()].sort();
      Q.addEventListener = function (n, f) { if (n === "dispose" && this.id > base && !pics.has(this)) { const i = this.image || {}; pics.set(this, `${this.name || (i.src || "").split("/").pop().slice(0, 30) || this.constructor.name} ${i.width || 0}×${i.height || 0}`); on.call(this, "dispose", () => pics.delete(this)); } return on.call(this, n, f); }; });
    const count = async () => JSON.parse(await t.L(`JSON.stringify((() => { const m = __lulu3d.ctx.renderer.info.memory; return [m.geometries, m.textures, Math.round(__see.X.mem() / 1e5) / 10, Math.round(__see.BAND.mem() / 1e5) / 10, __made(), __pics().length]; })())`)), rows = [[], []], ink = await INK(t); let first = null;
    for (const row of rows) { if (row === rows[1]) first = JSON.parse(await t.L("JSON.stringify(__pics())")); for (const [b, f, st] of ALL) {
      await t.game(`(ctx.five.open = 5, ctx.five.begin(5), Object.assign(ctx.five.facts(), ${JSON.stringify(Object.assign({ cake: "four", crossed: "honked", missed: 3 }, f, f.wrote ? { wrote: ink } : {}))}), ctx.five.play("${b}"), 0)`); if (!await t.until(`${X}.S.beat === "${b}" && ${X}.S.t > 2${st ? ` && !!(${st})` : ""}`, b + (st ? ", " + st : ""), 300000)) return;
      await t.page.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(20); row.push(await count());
    } }
    // (the five chapters are one stage: whoever comes out of one into the next has the names of both)
    const twice = await t.page.evaluate(async () => { const at = {}, bad = []; for (const n of [1, 2, 3, 4, 5]) { const m = await import(`/3d/js/features/fivemin/ch${n}.js`).catch(() => ({})); for (const k of ["COND", "ACT", "PLACES", "SETS"]) for (const [x, f] of Object.entries(m[k] || {})) { const w = (at[k] = at[k] || {}); if (w[x] && w[x].f !== f) bad.push(`${k} ${x}: ${w[x].n} and ${n}`); w[x] = { f, n }; } } return bad.join(", "); }); t.check("no two things in the chapters are called the same", !twice, twice);
    const end = JSON.parse(await t.L("JSON.stringify(__pics())")), more = end.filter(n => { const i = first.indexOf(n); if (i < 0) return true; first.splice(i, 1); return false; });
    const [a, b] = rows.map(r => r[r.length - 1]); console.log("    shapes, pictures, MB of sound, MB of the band; after the first time " + JSON.stringify(a) + ", after the second " + JSON.stringify(b)); console.log("    " + ALL.map(([id], i) => `${id} ${rows[0][i][0]}/${rows[1][i][0]}`).join(" · "));
    console.log("    made by the scenes: " + ALL.map(([id], i) => `${id} ${rows[0][i][4]}/${rows[1][i][4]}`).join(" · "));
    t.check("twice through the chapter: no more shapes than once", a[4] > 20 && b[4] <= a[4] + 3, `${a[4]} → ${b[4]} (with the game's own models ${a[0]} → ${b[0]})`); t.check("…no more pictures", b[5] <= a[5] + 2, `${a[5]} → ${b[5]} (with the game's own ${a[1]} → ${b[1]}): ${more.join(", ")}`); t.check("…no more sound", b[2] <= a[2] + 1 && b[3] <= a[3] + 1, `${a[2]}, ${a[3]} → ${b[2]}, ${b[3]}`);
  },
});
