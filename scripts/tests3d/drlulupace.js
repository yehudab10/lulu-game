// ⏱️ HOW LONG A FACE AND A MEETING REALLY TAKE (features/drlulu, features/bossnap): the game's own clock (ctx.time: walks, waits, laughs) with a person's speed on top: reading 15 letters a second + 0.4 s to press,
// 1.15 s a pull (look, aim, drag), 1.6 pulls for every one a perfect hand needs, 1.2 s to look at the picture between rounds. The benchmark's minutes (drlulu/rules.js › PLAYERS.face; bossnap/rules.js › T.mins: bossnappace) have to be these.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ viewport: { width: 390, height: 844 } }), {
  name: "drlulupace", query: base().query + ",drlulu,clothes",
  async run(t) {
    const K = kit(t), g = t.game, X = "__interiors.room.data.clay", R = `${K.D}.S.runs.faces`; await K.boot(); await K.open("faces"); await K.enter("faces"); await t.frames(20); const T = () => g(`ctx.time`), rows = [];
    const talk = async until => { let read = 0; for (let i = 0; i < 200 && !await g(`!!(${until})`); i++) { if (await g(`!!ctx.dialogOpen`)) { const n = await t.L(`(document.querySelector("#dialog") || {}).textContent.length || 0`); read += n / 15 + 0.4; await t.tap(0); await t.frames(3); } else await t.frames(3); } return read; };
    for (const seed of [11, 4242, 90210]) {
      await g(`(${R}.wait = [${seed}], ${R}.stock = 1, ${R}.heat = 0, __interiors.room.data.key = "x", __interiors.room.data.clay = null, 1)`); await t.until(`__interiors.room.data.bench.length === 1 && String(__interiors.room.data.bench[0].w) === "${seed}" && !__interiors.room.busy`, "bench", 15000);
      const t0 = await T(); await K.hot("evilWork"); let human = await talk(`${X} && __interiors.room.mode`); const H = await require("../lib/drlulu.js").hands(t); let pulls = 0;
XX g(`${X}.want.reduce((n, v, i) => n + (Math.abs(v - __interiors.room.data.bench[0].c.base[i]) > 0.2 ? 1 : 0), 0)`); await H.perfect(1, 1); pulls = await g(`${X}.pulls`); human += pulls * 1.6 * 1.15 + 1.2; await H.perfect(1, 1); const more = await g(`${X}.pulls`) - pulls; human += more * 1.6 * 1.15 + 1.2; await H.finish(); human += await talk(`!__interiors.room.busy && !${R}.wait.length`);
      const s = await T() - t0 + human; rows.push({ s, pulls: pulls + more });
    }
    const mean = rows.reduce((n, r) => n + r.s, 0) / rows.length / 60; console.log("   ", JSON.stringify(rows.map(r => ({ s: Math.round(r.s), pulls: r.pulls }))), `→ ${mean.toFixed(2)} min a face`);
    const RR = await t.L(`import("./js/features/drlulu/rules.js").then(m => m.PLAYERS.careful.face)`); t.check(`a face takes ${mean.toFixed(2)} minutes; the benchmark says ${RR}`, Math.abs(mean - RR) < 0.12);
  },
});
