// Story Mode 2.3 (features/fivemin/drying.js): somebody has driven into a front yard, between the trees and the porches, and lets go. Seen on GitHub with fiveodd57: the car went to and fro there for good; now it backs out the way it came.   FIVELAWN=old: without that, that's how one sees it red
const go = require("./five/stubborn.js"), AT = [-224, -221, -217, -212, -206, -199];      // (where on Avenue L she turns in: metres along it)
module.exports = { ...go("fivelawn", "nobody", 2, {}), async run(t) {
  if (process.env.FIVELAWN === "old") await t.page.route(/fivemin\/drying\.js/, async r => { const a = await r.fetch(), was = await a.text(), now = was.replace("if (!D.stopped && trail(ctl, dt)) return;", ""); if (now === was) throw new Error("FIVELAWN: drying.js has changed"); await r.fulfill({ response: a, body: now }); });
  const bad = [], all = []; for (const x of AT) {
    await go("fivelawn", "nobody", 2, { from: "puddledry", to: "puddledry", page: `Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/features/fivemin/drying.js"), import("/3d/js/features/town/plan.js")]).then(([{ hook, ctx }, m, P]) => { window.__lawn = [0, 0, 0]; let done = false, s = 0; const W = [[${x} - 9, 46.75], [${x} - 4, 46.9], [${x} - 1, 49], [${x}, 53], [${x} + 0.3, 66]];
      hook("tick", dt => { const D = m.now(), q = window.__odd && __odd.cur, c = ctx.car; if (!D || !q || q.id !== "puddledry" || done) return;
        if (s < 25) { s += dt * 6; let r = s, i = 0; const l = k => Math.hypot(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]); while (i < W.length - 2 && r > l(i)) r -= l(i++); const k = Math.min(1, r / l(i)), a = W[i], b = W[i + 1], X = a[0] + (b[0] - a[0]) * k, Z = a[1] + (b[1] - a[1]) * k; c.pos.x = P.wx(X, Z); c.pos.z = P.wz(X, Z); c.h = P.wH(Math.atan2(b[0] - a[0], b[1] - a[1])); c.vx = Math.sin(c.h) * 3; c.vz = Math.cos(c.h) * 3; c.vF = 3; window.__lawn[1] = q.t; return; }
        const p = P.toLocal(c.pos.x, c.pos.z, {}); if (Math.abs(p.z - 45) < 4 || p.x < -240 || Math.abs(p.x + 165) < 4) { window.__lawn[0] = 1; window.__lawn[2] = q.t; } if (window.__lawn[0] || q.t > 70) { done = true; ctx.five.play("doors"); } }, 940); });` }).run(t);
    const q = await t.L("__lawn"); all.push(`${x}: ${q[0] ? (q[2] - q[1]).toFixed(0) + " s" : "never"}`); if (!q[0]) bad.push(x);
  }
  t.check("out of " + AT.length + " front yards the car finds its way back to the street", !bad.length, all.join(" · "));
} };
