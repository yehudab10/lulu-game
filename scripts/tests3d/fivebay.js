// Story Mode, the night road: THE PLACE TO STOP AT THE LIGHT. She's told in time, she sees it, and whoever drives past all the same hears about it twice at the most and is taken back there by the car. Who listens, or looks, is always sooner there than somebody who just keeps the foot down.
// BAY=<ride-gas,ride-told,ride-brake,alone-gas,alone-eyes>: only these
const { base, first } = require("./five/stand.js"), LIGHT = 15080, WAY = ["wwhere", "drovebylight", "backlight", "wwnohurry", "lwotherway"];
const CASES = ["ride-gas", "ride-told", "ride-brake", "alone-gas", "alone-eyes"];
module.exports = base("fivebay", async t => {
  await first(t, 1); const took = {};
  await t.page.evaluate(async () => { const { ctx, hook } = await import("/3d/js/core/ctx.js"), N = await import("/3d/js/features/fivemin/nightdrive.js"); window.__bay = { on: false, n: N.now }; hook("tick", dt => { const B = window.__bay, c = ctx.car; if (!B.on || ctx.paused) return; B.t += dt; const L = ctx.five.talk.log; while (B.l < L.length) B.w.push([L[B.l++], +(c.s).toFixed(0), +B.t.toFixed(1)]); if (ctx.five.S.beat !== B.beat) B.on = false; }, 998); });
  for (const key of (process.env.BAY || CASES.join()).split(",")) {
    const [beat, who] = key.split("-"), b = "window.__bay", s = "__lulu3d.ctx.car.s";
    await t.L("(__stand.clear(), __stand.hand('nothing'), 1)"); await t.game(`(() => { const F = ctx.five, f = F.facts(); for (const k in f) delete f[k]; f.mirel = ${JSON.stringify(beat === "ride" ? "car" : "passed")}; F.play(${JSON.stringify(beat)}); return 0; })()`);
    if (!await t.until(`__lulu3d.ctx.five.S.beat === ${JSON.stringify(beat)} && __lulu3d.state === "playing" && ${s} > 17000`, `${key}: the night road`, 120000)) return;
    await t.L(`(Object.assign(${b}, { on: true, t: 0, l: __lulu3d.ctx.five.talk.log.length, w: [], beat: ${JSON.stringify(beat)} }), __stand.hand("gas"), 1)`);
    const over = `!${b}.on`;
    if (who === "told") { await t.until(`${b}.w.some(w => w[0] === "wwhere") || ${over}`, `${key}: "here"`, 300000); await t.L("(__stand.hand('nothing'), 1)"); }
    if (who === "eyes") { await t.until(`${s} < ${LIGHT + 170} || ${over}`, `${key}: the lanterns`, 300000); await t.shot("bay-alone"); await t.L("(__stand.hand('nothing'), 1)"); }
    if (who === "brake") { await t.until(`${b}.n.home === 2 || ${over}`, `${key}: it turns round`, 300000); await t.L("(__stand.hand('brake'), 1)"); await t.until(`!${b}.n.home`, `${key}: a brake held ends it`, 30000); t.check(`${key}: the brake is hers, the car lets go of it`, !await t.L(`${b}.n.home`)); await t.L("(__stand.hand('nothing'), 1)"); }
    await t.until(over, `${key}: there`, 400000); const q = await t.L(`({ t: ${b}.t, w: ${b}.w, beat: __lulu3d.ctx.five.S.beat })`), way = q.w.filter(w => WAY.includes(w[0])); took[key] = q.t;
    console.log(`    BAY ${key}: ${q.t.toFixed(1)} s, ${q.beat} | ${way.map(w => w.join(" ")).join(" · ")}`);
    t.check(`${key}: she gets to the light`, q.beat === "foot", q.beat); if (who === "gas") t.check(`${key}: keeping the foot down gets there, too`, q.t < 130, q.t.toFixed(1)); else if (who !== "brake") t.check(`${key}: without driving past it`, !way.some(w => /by|back/.test(w[0])), way.join(" "));
    const h = way.find(w => w[0] === "wwhere"); if (beat === "ride") t.check(`${key}: told once, and in time to stop for it`, way.filter(w => w[0] === "wwhere").length === 1 && h[1] - LIGHT > 150, String(h));
    const after = way.filter(w => w[0] !== "wwhere"); t.check(`${key}: what's said about having passed it: twice at the most, and never the same`, after.length <= 2 && new Set(after.map(w => w[0])).size === after.length, after.join(" · "));
  }
  for (const [a, c] of [["ride-told", "ride-gas"], ["alone-eyes", "alone-gas"]]) if (took[a] && took[c]) t.check(`${a} is sooner there than ${c}`, took[a] < took[c] - 5, `${took[a].toFixed(1)} s, ${took[c].toFixed(1)} s`);
});
