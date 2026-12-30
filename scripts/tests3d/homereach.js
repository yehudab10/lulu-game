// EVERYTHING ONE TAPS IS IN THE PICTURE, AND STAYS THERE (chapter 1 of season 2, 1.5 to 1.12; five/reach.js), played, and with nobody playing. storymode.html?storymode=1&athome=couch, cupboard, hook, home
//   the couch: the hand and its button, on every phone (reach.js) · what has no hand of its own, because one taps the thing itself: the handle, her own switch, the lamp in the evening, measured in every picture in which one may tap it
const PHONES = [[320, 640], [360, 740], [390, 844], [640, 320], [740, 360], [844, 390]];
const base = {
  name: "homereach", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, A = "ctx.athome.now", J = JSON.stringify, g = c => t.game(c);
    const open = async (w, has) => { await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${w}`); await t.until(`window.__lulu3d && !!(__lulu3d.ctx.athome || {}).now && !!__lulu3d.ctx.athome.now.${has}`, w + " opens", 200000); await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.6) || {}).id === 'scene'", "the loading screen has gone", 30000); await g(`(${A}.o.then = null, 1)`); };
    const N = "__lulu3d.ctx.athome.now", press = async () => { const q = await p.evaluate("(() => { const b = document.getElementById('tx_smHere'), r = b && b.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; })()"); if (q) await p.touchscreen.tap(...q); return !!q; };
    // played: three pushes with the button; and with nobody
    for (const who of ["played", "nobody"]) {
      await open("couch", "door"); await g(`(ctx.five.S.beat = "couch ${who}", 1)`); let n = 0;
      for (let i = 0; i < 90 && !await g(`${A}.done`); i++) { const was = await g(`${A}.pushed || 0`); await t.until(who === "played" ? `${N}.done || !!${N}.asks` : `${N}.done || ${N}.t > ${await g(`${A}.t`)} + 2`, "the couch, " + who, 120000); if (who === "played" && await g(`!!${A}.asks`)) { await t.until(`${N}.done || !${N}.asks || (() => { const b = document.getElementById('tx_smHere'); return !!b && b.getBoundingClientRect().width > 0; })()`, "its button", 20000); if (await press()) n++; await t.until(`${N}.done || !${N}.asks || ${N}.pushed > ${was}`, "she pushes", 20000); } }
      t.check(`the couch, ${who}: it gets to the end`, await g(`${A}.done`), J(await g(`[${A}.shot, ${A}.t, ${n}]`))); if (who === "played") t.check("three pushes with a thumb", n === 3, n); await g("(ctx.five.S.beat = null, 1)");
    }
    // the things themselves
    for (const [w, h] of PHONES) {
      const tag = `${w}x${h}: `; await p.setViewportSize({ width: w, height: h });
      await open("cupboard", "levers"); const c = await g(`(async () => { const N = ${A}, r = { bad: [], board: 0, near: 0, min: 999 }, own = N.i(N.own_.c, N.own_.r), look = (n, v) => { const [x, y] = N.px(v); r.min = Math.min(r.min, x, y, innerWidth - x, innerHeight - y); if ((x < 22 || y < 22 || x > innerWidth - 22 || y > innerHeight - 22) && r.bad.length < 4) r.bad.push([n, +N.t.toFixed(1), Math.round(x), Math.round(y)]); }; for (let i = 0; i < 60 * 30 && !N.done; i++) { N.step(1 / 30, {}); for (let k = 0; k < 8; k++) await 0; if (N.busy || N.done_) continue; if (N.mode === "board") { r.board++; const l = N.lever.position; look("handle", N.out(l.x, l.y + 0.6, 0.03)); } if (N.mode === "near" && N.st > 0.8) { r.near++; look("hers", N.out(...N.levers[own])); } } r.done = N.done; return r; })()`);
      t.check(tag + "nobody plays: the handle and her switch are in the picture as long as one may tap them", c.done && c.board > 10 && !c.bad.length, J(c));
      await open("home&all=1&day=1&night=1", "unpack"); const e = await g(`(() => { const N = ${A}, r = { bad: [], n: 0, big: 1e9 }, V = N.set.camera.position; for (let i = 0; i < 120 * 30 && !N.done; i++) { N.update(1 / 30, null); if (!N.evening || N.evening < 4 ) continue; const T = N.lampsOf()[0], b = T.box, q = [[b.min.x, 0], [b.max.x, 0], [b.min.x, b.max.y], [b.max.x, b.max.y]].map(([x, y]) => { const v = T.g.localToWorld(V.clone().set(x, y, 0)).project(N.set.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }), x0 = Math.min(...q.map(v => v[0])), x1 = Math.max(...q.map(v => v[0])), y0 = Math.min(...q.map(v => v[1])), y1 = Math.max(...q.map(v => v[1])), X = Math.min(x1, innerWidth) - Math.max(x0, 0), Y = Math.min(y1, innerHeight) - Math.max(y0, 0); r.n++; r.big = Math.min(r.big, X, Y); if ((X < 30 || Y < 44) && r.bad.length < 3) r.bad.push([T.id, +N.evening.toFixed(1), Math.round(X), Math.round(Y)]); } r.end = N.done; return r; })()`);
      t.check(tag + "the evening, nobody plays: the lamp is in the picture as long as one may touch it", e.end && e.n > 60 && !e.bad.length, J(e));
    }
  },
};
module.exports = require("./five/reach.js")(base, ["tx_smHere"], { up: true });
