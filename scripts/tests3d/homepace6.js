// HOW LONG IS IT, AND WHOSE TURN IS IT? Every scene of season 2's chapter 6, played twice at 390 x 844: by somebody who does nothing at all, and by somebody who presses the ✋ the moment it's there. The figures are the point (a table in the log):
//   seconds · seconds in which somebody speaks · seconds in which there's something for the hand · how often it becomes her turn · the longest stretch without, and where
//   What it holds on to: every scene ends by itself, and whoever joins in is never slower than whoever does nothing (otherwise doing nothing is the best way to play).
const ROW = ["onlylamp", "lamproom", "sea", "bow", "doagain", "rolls&to=rolls", "line", "seven", "forwhat", "moreleaf", "stuck", "goodnight"];
const play = tap => `(async () => { const talk = await import(new URL("./js/features/fivemin/talk.js", location.href)), N = ctx.athome.now, k = N.step ? "step" : "update", u = N[k].bind(N); N.o.then = null; N[k] = () => { }; const now = performance.now.bind(performance); let more = 0; performance.now = () => now() + more; const beats = [], signs = []; let was = null, T = 0, S = 0, H = 0, on = false, gap = 0, most = 0, where = "", last = -9, taps = 0, lines = 0, id0 = null; const over = () => !!(N.done || N.done6 || N.gone);
  for (let i = 0; i < 12000 && !over(); i++) { const h = !!(N.asks || N.spot || N.hot || N.free), P = ${tap} && h && T - last >= 1 ? (last = T, taps++, { interact: true, confirm: true }) : {}; more += 1000 / 30; u(1 / 30, P); for (let q = 0; q < 6; q++) await 0; if (i % 30 === 0) await new Promise(q => setTimeout(q, 0)); T += 1 / 30; const id = talk.speaking(), b = N.beat || N.shot || ""; if (id) S += 1 / 30; if (id && id !== id0) lines++; id0 = id; if (h) { H += 1 / 30; if (!on) signs.push(Math.round(T) + " " + b); gap = 0; } else { gap += 1 / 30; if (gap > most) { most = gap; where = b + " until " + Math.round(T); } } on = h; if (b !== was) { was = b; beats.push(Math.round(T) + " " + b); } }
  return { secs: Math.round(T), speech: Math.round(S), lines, hers: Math.round(H), turns: signs.length, gap: Math.round(most), where, taps, over: over(), signs, beats }; })()`;
module.exports = {
  name: "homepace6", hasTouch: true, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, sum = [0, 0];
    for (const id of ROW) {
      const R = []; for (const tap of [0, 1]) { await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${id}`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smHere' && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.set", id + " opens", 170000)) return; const r = await t.game(play(tap)); R.push(r); sum[tap] += r.secs; console.log(`    ${id} ${tap ? "joins in" : "nobody  "}: ${r.secs} s, speech ${r.speech} s in ${r.lines} lines, her turn ${r.hers} s in ${r.turns}, longest without ${r.gap} s (${r.where}), ${r.taps} taps`); if (tap) console.log(`      turns: ${r.signs.join(" | ")}\n      beats: ${r.beats.join(" | ")}`); }
      t.check(`${id}: it ends by itself, and with somebody who joins in`, R.every(r => r.over), JSON.stringify(R.map(r => r.secs))); t.check(`${id}: whoever joins in isn't slower than whoever does nothing`, R[1].secs <= R[0].secs + 3, JSON.stringify(R.map(r => r.secs)));
    }
    console.log(`    all of it: ${sum[0]} s with nobody, ${sum[1]} s with somebody who joins in at once`); t.check("no errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
};
