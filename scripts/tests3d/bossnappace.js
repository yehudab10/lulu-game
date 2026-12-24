// ⏱️ HOW LONG A MEETING REALLY TAKES (features/bossnap): the game's own clock + a person reading (15 letters a second, 0.4 s to press) + 2.5 s to find out what each of the things to do wants. bossnap/rules.js › T.mins has to be this.
const base = require("./bossnap.js");
module.exports = Object.assign({}, base, { name: "bossnappace", async run(t) {
  const g = t.game; let t0 = 0;
  const pr = t.L.bind(t); await pr(`(() => { const R = window.__read = { n: 0, lines: 0, last: "" }; const f = () => { const d = document.querySelector("#dialog"), s = (d && __lulu3d.ctx.dialogOpen && d.textContent) || ""; if (s !== R.last) { if (R.last && !s.startsWith(R.last.slice(0, 12))) { R.n += R.last.length; R.lines++; } R.last = s; } requestAnimationFrame(f); }; f(); return true; })()`);
  const wait = t.shot; t.shot = async n => { if (n === "asleep") t0 = await g(`ctx.time`); }; try { await require("../lib/bossnap.js").whole(t, { co: "paving", shots: true }); } finally { t.shot = wait; }
  const game = await g(`ctx.time`) - t0, R = await pr(`window.__read`), mins = (game + R.n / 15 + R.lines * 0.4 + 5 * 2.5) / 60, said = await pr(`import("./js/features/bossnap/rules.js").then(m => m.T.mins)`);
  t.check(`a meeting takes ${mins.toFixed(2)} minutes (the game's ${game.toFixed(0)} s, ${R.lines} lines, ${R.n} letters); the benchmark says ${said}`, Math.abs(mins - said) < 0.6);
} });
