// 🎹 THE PIANO, pure (features/piano/rules.js + tunes.js, ci/playable-in), in Node, a second: every tune fits the keyboard and its bars, what a press
// is worth, a tune that waits and one that doesn't, the left hand, a pad's seven buttons, what the room hears in free playing, the wire.
module.exports = {
  name: "pianorules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), imp = f => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", f)).href);
    const R = await imp("piano/rules.js"), T = await imp("piano/tunes.js");
    const bad = []; for (const x of T.TUNES) { const s = R.song(x.id), on = (L, lo) => L.every(n => n.n >= lo && n.n < lo + R.KEYS);
      if (!on(s.hi, R.HI) || !on(s.low, R.LOW)) bad.push(x.id + ": off the keyboard"); if (Math.abs(s.len / x.bar - Math.round(s.len / x.bar)) > 1e-9) bad.push(x.id + ": a bar too short"); if (x.chords && x.chords.split(" ").length !== s.len / x.bar) bad.push(x.id + ": chords " + x.chords.split(" ").length + " bars " + s.len / x.bar);
      if (!s.low.length || s.low[s.low.length - 1].t >= s.len) bad.push(x.id + ": left hand"); if (s.len * s.spb > 40 || s.len * s.spb < 10) bad.push(x.id + ": " + s.len * s.spb + " s"); }
    t.check(`${T.TUNES.length} tunes: on the keys, whole bars, a left hand, 10 to 40 seconds`, T.TUNES.length >= 7 && !bad.length, bad.join(" · "));
    // a player: `late` seconds off, misses every `skip`-th, a wrong key before every `wrong`-th
    const play = (id, o = {}, { late = 0, skip = 0, wrong = 0 } = {}) => { const r = new R.Run(id, o), spb = r.S.spb; let n = 0, k = -1; if (o.auto === undefined) r.press(r.due.n); while (!r.done && n++ < 20000) { const d = r.due; if (d && r.i !== k && (r.t - d.t) * spb >= late) { k = r.i; if (skip && r.i % skip === 0 && !o.wait) { /* */ } else { if (wrong && r.i % wrong === 0) r.press(d.n + 1); r.press(d.n); } } r.step(1 / 60); } return r; };
    const st = r => R.starsOf(r.quality), a = T.TUNES.map(x => play(x.id)), b = T.TUNES.map(x => play(x.id, {}, { late: 0.1 })), c = T.TUNES.map(x => play(x.id, {}, { late: 0.1, skip: 4 })), z = T.TUNES.map(x => play(x.id, {}, { skip: 1 }));
    t.check("on the beat: three stars, every tune", a.every(r => r.done && st(r) === 3), a.map(st).join()); t.check("a tenth of a second off: two", b.every(r => st(r) === 2), b.map(r => r.quality.toFixed(2)).join());
    t.check("…and a quarter of the notes left out: one", c.every(r => st(r) === 1), c.map(r => r.quality.toFixed(2)).join()); t.check("nobody plays: it goes on by itself to the end, no stars", z.every(r => r.done && st(r) === 0));
    const w = play("sock", {}, { wrong: 2 }); t.check("wrong keys on the way cost", w.quality < a[0].quality - 0.03 && w.wrong >= 11, w.quality + " " + w.wrong);
    // it waits
    const r = new R.Run("ode", { wait: true }); t.check("nothing moves until the first right note", !r.going && !r.step(5).end && r.press(61).before && !r.going && r.press(64).ok && r.going);
    let sum = 0; for (let i = 0; i < 600; i++) { r.step(1 / 60); sum += 1; } t.check("a new tune waits at the next note for ten seconds, and nothing is missed", r.held && r.i === 1 && r.missed === 0 && Math.abs(r.t - 1) < 1e-6); r.press(72); r.press(64); t.check("found on the second try: half", r.i === 2 && Math.abs(r.sum - 1.5) < 1e-9);
    t.check("a bit early while learning is only eager", (() => { const q = new R.Run("ode", { wait: true }); q.press(64); q.step(0.05); return q.press(64).ok; })());
    // the other hand comes along, in time, all of it
    for (const part of ["hi", "low"]) { const q = new R.Run("waltz", { part, auto: true }); let n = 0, p = 0; for (let i = 0; i < 9999 && !q.done; i++) { const o = q.step(1 / 60); n += o.play.length; p += o.pad.length; } t.check(`playing the ${part === "hi" ? "melody" : "left hand"}: the other hand plays all its notes`, n === q.other.length && p === q.S.pad.length, `${n}/${q.other.length}`); }
    // the guitar
    const gt = T.TUNES.filter(x => x.chords), gb = gt.filter(x => { const s = R.song(x.id).strum; return !s.length || s.some(n => n.n < 0 || n.n > 7) || s.some((n, i) => i && n.t <= s[i - 1].t); }); t.check(`the guitar: ${gt.length} tunes in its eight chords`, gt.length >= 6 && R.STRUM.length === 8 && !gb.length, gb.map(x => x.id).join());
    { const q = new R.Run("bus", { part: "strum" }); q.press(q.due.n); let n = 0, k = 0; while (!q.done && k++ < 9999) { while (q.due && q.due.t <= q.t) q.press(q.due.n); n += q.step(1 / 60).play.length; } t.check("…somebody picks the melody while she strums, the soft chords are hers alone", R.starsOf(q.quality) === 3 && n >= q.S.hi.length - 1 && q.pads.length === 0, `${n}/${q.S.hi.length}`); }
    // a pad
    const g = new R.Run("freylach"); t.check("a pad: any octave is right, a black key by the white one below it", g.press(76, true).ok && g.same(67, 68, true) && !g.same(69, 68, true) && !g.same(67, 68, false));
    // free
    const ear = L => { const e = new R.Ear(); for (const [n, at] of L) e.hear(n, at); return e.judge(L[L.length - 1][1]); };
    t.check("free playing: a little tune is nice, a fist is a fist, two notes are neither", ear([60, 62, 64, 65, 64, 62, 60, 62, 64].map((n, i) => [n, i * 0.3])) === "nice" && ear([60, 61, 62, 63, 64, 65, 66, 67].map((n, i) => [n, i * 0.01])) === "mash" && ear([[60, 0], [64, 1]]) === "ok");
    // the wire
    const L = [[60, 1000], [64, 1240], [76, 3980]], u = R.unpack(R.pack(L), 1000); t.check("the wire: the same notes, the same rhythm (to 10 ms)", u.length === 3 && u.every((x, i) => x[0] === L[i][0] && Math.abs(x[1] - L[i][1]) <= 10) && R.pack(L).length === 9 && R.unpack("zz!", 0).length === 0);
    const say = JSON.stringify(T.SAY) + T.TUNES.map(x => x.name).join(); t.check("nothing holy on the stand", !/shofar|torah|kiddush|havdalah|shema|zemir|niggun|daven/i.test(say));
  },
};
