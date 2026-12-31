// Story Mode 1.10, down by the car: Lulu walks to the strap by herself, wherever she was left standing. Seen on GitHub with fiveodd11: stepTo (tower.js) stops a little short of a place, and whether she's "there" was a matter of rounding;
// from about every second place she was on her way for good, and never undid the strap.   FIVEYARD=old: with the line as it was, that's how one sees it red
const go = require("./five/stubborn.js"), AT = [[0.4, 2.1], [-2.0, 1.4], [-2.9, 1.45], [1.7, 1.4], [3.0, 2.6], [-1.3, 3.7], [2.2, -1.4], [-4.1, 0.3]];      // (from the middle of the car: across, and toward the lens)
module.exports = { ...go("fiveyard", "nobody", 1, {}), async run(t) {
  if (process.env.FIVEYARD === "old") await t.page.route(/fivemin\/tower\.js/, async r => { const a = await r.fetch(), was = await a.text(), now = was.replace("d <= stop + 1e-4", "d <= stop"); if (now === was) throw new Error("FIVEYARD: tower.js has changed"); await r.fulfill({ response: a, body: now }); });
  const bad = []; for (const [x, z] of AT) {
    await go("fiveyard", "nobody", 1, { from: "foot", to: "foot", page: `Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/features/fivemin/tower.js")]).then(([{ hook }, m]) => { window.__yard = 0; hook("tick", dt => { const T = m.tower.st; if (!T || T.phase !== "yard") return; if (!window.__yard && T.ht > 0.2) { const p = T.lulu.obj.position; window.__car = window.__car || [p.x - 0.4, p.z - 2.1]; p.x = window.__car[0] + ${x}; p.z = window.__car[1] + ${z}; } if (T.ht > 0.3) window.__yard = T.hooked ? 2 : 1; }); });` }).run(t);
    if (await t.L("__yard") !== 2) bad.push(x + "/" + z);
  }
  t.check("from " + AT.length + " places she comes to the strap and undoes it", !bad.length, "not from " + bad.join(", "));
} };
