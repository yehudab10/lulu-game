// 🚓 THE STATION AND THE JUDGE (features/iltrouble, roadmap 108), played on a sideways phone: caught in the street → Mizrahi's questions → each way out, then what's remembered.
const { base, kit } = require("../lib/iltrouble.js");
module.exports = Object.assign(base(), {
  name: "iltrouble",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot(); 
    await K.put(-4.5, 171, -1.57, 40); t.check("the station has a door on Yaffo", /POLICE STATION/i.test(await g(`document.body.innerText`))); await t.shot("street");
    // ── brought in ──
    t.check("caught() takes it", await K.caught() === true && await K.S("case.kind") === "beach"); await t.frames(60); await t.shot("room");
    t.check("he asks about the chairs, and she tells him", await K.answer(/They're mine. The sand isn't/)); t.check("…whoever called it in", await K.answer(/say sorry/)); t.check("…and her mother", await K.answer(/I'll call her/));
    t.check("four ways out", await K.toMenu() && await K.has(/crates/) && await K.has(/vouch/) && await K.has(/think a minute/)); await t.shot("menu"); t.check("the truth, a sorry and her mother: a good word", await K.S("case.word") === 2 && await K.S("said.beach") === "truth");
    // ── she looks round first: the bench, Shoshi, no way out of the door ──
    await K.answer(/think a minute/); await K.idle(); t.check("she can't just walk out", await g(`(__interiors.room.askLeave(), ctx.state === "interior" && !ctx.dialogOpen)`)); await t.frames(20);
    await K.at(3.7, -2.9, Math.PI); await t.shot("bench"); await K.hot("perp"); await K.idle(); t.check("the bench knows something about the judge", (await K.S("case.facts")).length === 1); await K.hot("clerk"); await t.frames(20); await K.idle();
    // ── the judge: read, argue, wait for the breath ──
    await g(`(${D}.S.case.mood = "bored", 1)`); await K.hot("miz"); await K.answer(/see the judge/); await t.until(`__interiors.room.data.asCourt && __lulu3d.ctx.dialogOpen`, "court", 20000); await t.frames(30); await t.shot("court"); let said = 0;
    for (let i = 0; i < 200 && !(await g(`!${D}.S.case || /coins, or/.test(document.querySelector("#dialog").innerText)`)); i++) {
      if (await K.has(/“/) && said === 0) { await t.shot("argue"); await K.answer(/“/); said++; }
      else if (await K.choice()) { await t.L(`(() => { const w = ${JSON.stringify(0)}; const b = [...document.querySelectorAll("#dialog button.opt")]; const D = __lulu3d.ctx.iltrouble.debug; (b[w] || b[0]).click(); return 1; })()`); said++; }
      else if (await g(`!!document.querySelector("#ilBreath")`)) { if (said === 1) await t.shot("breath"); await t.until(`(() => { const e = document.querySelector("#ilBreath"); if (!e || e.className) { if (!e) return true; } const p = e.querySelector(".pin").getBoundingClientRect().x + 3; return e.classList.contains("good") || e.classList.contains("bad") || [...e.querySelectorAll(".g")].some(q => { const r = q.getBoundingClientRect(); return p > r.x + r.width * .3 && p < r.x + r.width * .7; }); })()`, "a breath", 9000); await t.tap(0); await t.frames(24); }
      else await K.line(); await t.frames(5);
    }
    const lg = await g(`${D}.V.log.filter(l => l.ev === "argued")`); t.check(`three points argued, the fact counted (${lg.map(l => l.style + ":" + l.gap + ":" + l.n).join(" ")})`, lg.length === 3 && lg.some(l => l.style === "fact" && l.n >= 2)); t.check("she got a word in when the judge breathed", lg.filter(l => l.gap === "in").length >= 2);
    await K.through(`!${D}.S.case && !ctx.dialogOpen`); t.check("and it's over, one way or the other", await g(`__free.length === 1 && /free|fined/.test(__free[0].how)`)); await g(`(__interiors.room.leave(), 1)`); t.check("out onto Yaffo, on foot", await K.outside()); const at = await t.L(`import("./js/features/iltrouble/state.js").then(m => m.herLocal())`); t.check(`…at the station's door (${at.x.toFixed(1)}, ${at.z.toFixed(1)})`, Math.hypot(at.x + 8, at.z - 171) < 6); await t.shot("out");
  },
});
