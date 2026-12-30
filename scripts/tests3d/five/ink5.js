// Something somebody wrote on the road in chapter 5 (wrote.js), as it's kept in FACTS.wrote: seven strokes across it.
module.exports = async t => t.page.evaluate(async () => { const W = await import("/3d/js/features/fivemin/wrote.js"), I = new W.Ink(); for (let u = 20; u < 200; u += 30) for (let k = 0; k < 12; k++) I.add(u + k, -5 + k * 0.8, k === 0); return I.text; });
