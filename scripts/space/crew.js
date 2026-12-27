#!/usr/bin/env node
// 🚀 The crew's day on the real ride: scripts/testslot.sh node scripts/space/crew.js <out dir> [none|antenna] [up|wide]. Mrs. Tzenner starts the shift, the ride goes, the three bolts (or a nice ride and no bolts), home, the pay and what she says. Prints what it cost and what it paid.
const L = require("../looktest/lib.js"), path = require("path"), A = process.argv.slice(2), OUT = A[0], none = A.includes("none"), wide = A.includes("wide"), B = "ctx.space.debug.Ways.debug";
(async () => {
  require("fs").mkdirSync(OUT, { recursive: true }); const s = await L.open({ enable: "space,roadster,atmos,town,world,feel,foot,interiors,careers,clothes,power,highlife,react,feds,law", query: "&space=1", quality: "medium", viewport: wide ? { width: 1280, height: 720 } : { width: 390, height: 844 }, scale: 1, touch: !wide }), g = s.g;
  const K = require("./ridelib.js")({ game: g, L: s.L, until: (q, n, ms) => s.until(q, n, ms), frames: n => s.frames(n) }), on = K.on, pic = async n => { await s.frames(3); await L.shot(s, path.join(OUT, (none ? "none-" : "job-") + n + ".jpg")); }, coins = () => g(`ctx.highlife.debug.purse()`);
  await K.stand(); await g(`(() => { const C = ctx.space.debug.clock; window.__spT = 900000; C.force.t = () => window.__spT; window.__spStick = [0, 0]; const D = ${B}; D.reset(); const J = D.Job, S = D.S || J.JB.S; window.__D = D; return true; })()`);
  await s.until(`!!__lulu3d.ctx.space.debug.Ways.debug.LD.m`, "what she plays", 60000);
  await g(`(() => { const S = ${B}.S, E = ctx.careers.debug.S(); for (const k of ["spin", "soup", "wall", "suit"]) S.ex[k] = 0.9; S.floors = 5; S.ground = 5; S.screw = "kept"; ctx.careers.debug.S().roles.space = Object.assign({ rank: 4, shifts: 9 }, E.roles.space || {}, { rank: 4 }); return JSON.stringify(E.roles.space); })()`);
  const c0 = await coins(), rank = await g(`ctx.space.ways.rank`); console.log("rank", rank, "coins", c0); await g(`(window.__said = [], window.__r = undefined, ${B}.X.quick = false, ${B}.Job.shift("tzenner").then(r => { window.__r = r; }), true)`);
  // (dialogs: shut them as a finger would, and keep what was said)
  const talk = async n => { for (let i = 0; i < n; i++) { const o = await g(`ctx.dialogOpen ? document.querySelector("#dialog").textContent.trim() : ""`); if (o) { if (i % 4 === 0) await g(`(window.__said.push(document.querySelector("#dialog").textContent.trim()), document.querySelector("#dialog").click(), true)`); } if (await g(`!!${on} || window.__r !== undefined`)) return; await s.frames(4); } };
  await talk(120); console.log("on board:", await g(`!!${on}`), await g(`${on} && JSON.stringify({ way: ${on}.way, role: ${on}.role, job: ${on}.jobId, quick: ${on}.quick })`)); await K.step(4); await pic("lift");
  await K.until(`r.phase === "window" && r.t > 15`, "the window"); await pic("window");
  if (!none) {
    const at = q => g(`(async () => { const S = await import("./js/features/space/orbit/station.js"), r = ${on}; ${q}; r.fl.v.set(0, 0, 0); return true; })()`), tap = () => K.step(0.1, undefined, true);
    await tap(); await K.until(`r.phase === "room"`, "the room"); await at(`r.fl.c.fromArray(S.SPOT.lock)`); await K.step(0.2, undefined, false); await tap(); await K.until(`r.phase === "walk"`, "the door"); await K.step(5, undefined, false); await pic("walk");
    for (let i = 0; i < 40 && !(await g(`${on}.job`)); i++) { const st = await g(`${on}.job0 ? ${on}.job0.stage : ""`); if (st === "fly") { await at(`r.fl.c.copy(r.gear.bolts[1].position); r.fl.c.z -= 0.3`); await K.step(0.4, undefined, false); }
      await at(`r.fl.c.set(S.ANT.x + 0.62, S.ANT.y - 0.5, 0.9)`); await K.step(0.3, undefined, false); await tap(); await K.step(1.2, undefined, false); await K.hold(true); await K.step(4, `r => r.job0 && r.job0.k > 0.77`, false); if (i === 0) await pic("bolt"); await K.hold(false); await K.step(0.4, undefined, false); }
    console.log("the antenna:", JSON.stringify(await g(`${on}.job`)));
  }
  if (!none) await K.until(`r.phase === "walk"`, "both hands free", false, 40).catch(e => console.log(String(e)));
  const where = () => g(`(r => r && JSON.stringify({ p: r.phase, at: r.at, T: Math.round(r.T), t: Math.round(r.t), leaving: !!r.leaving, word: r.word, stage: r.job0 && r.job0.stage }))(${on})`); console.log("before home", await where());
  for (let i = 0; i < 12 && !(await g(`!${on} || !!${on}.re`)); i++) { await K.home(); await K.step(6, `r => !!r.re`); if (i % 3 === 0) console.log("  ", i, await where()); }
  await K.until(`r.phase === "field"`, "the field", "auto", 200).catch(async e => { console.log(String(e), await where()); throw e; }); await pic("field"); await K.until("false", "over"); await s.frames(10); await pic("talk"); await talk(200); await s.frames(10); await pic("paid");
  console.log(JSON.stringify(await g(`({ shift: window.__r, paid: ctx.highlife.debug.purse() - ${c0}, flown: ${B}.S.flown, said: window.__said, st: ctx.state, shiftOn: ctx.careers.onShift(), script: !!ctx.foot.debug.F.script, view: !!ctx.view, stands: ctx.careers.debug.S().roles.space })`))); if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 5)); await s.close();
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1); });
