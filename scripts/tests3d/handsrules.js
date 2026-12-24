// 🙌 MANY HANDS, the arithmetic (features/hands/rules.js; no game page): the sum is the same in any order, told twice or late; whoever leaves keeps her work in it; one pair of hands
// always finishes; more hands are always quicker, and each adds a little less; somebody who does nothing slows it a little, never undoes it; the wire is small and never trusted.
const path = require("path"), { pathToFileURL } = require("url");
module.exports = {
  name: "handsrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const R = await import(pathToFileURL(path.join(__dirname, "../../3d/js/features/hands/rules.js")).href);
    // the sum
    const says = [["aaaaa", 3], ["bbbbb", 5], ["aaaaa", 7], ["ccccc", 1], ["bbbbb", 4], ["aaaaa", 6]], sums = [says, says.slice().reverse(), says.concat(says)].map(l => { const T = new R.Tally(40); for (const [u, w] of l) T.say(u, w); return T.sum; });
    t.check("the same sum in any order, and told twice", sums.every(s => s === 13), JSON.stringify(sums));
    const T = new R.Tally(40); T.say("aaaaa", 12); T.say("aaaaa", 2); t.check("nothing is ever taken away", T.sum === 12); T.say("zzzzz", 9999); t.check("nobody can say more than the whole thing, and then it's done", T.of("zzzzz") === 40 && T.done && T.p === 1);
    // the wire
    const rest = Array.from({ length: 14 }, (_, i) => ["u" + String(1000 + i), i + 1]), a = R.encode({ key: R.keyOf("moment:midwood:123:0"), uid: "abcde", grip: 3, w: 12.34, q: 3, rest }), b = R.decode(a), small = R.encode({ key: R.keyOf("x"), uid: "abcde", grip: 3, w: 12.34, q: 3 });
    t.check("the wire: there and back, whoever left with it", b && b.uid === "abcde" && b.grip === 3 && Math.abs(b.w - 12.3) < 0.01 && b.rest.length === R.TUNE.rest && b.rest[0][1] === 14, JSON.stringify(b)); t.check("small", JSON.stringify(small).length <= 36 && JSON.stringify(a).length <= 120, `${JSON.stringify(small).length} and ${JSON.stringify(a).length} bytes`);
    const bad = [null, 5, [], ["k", "abcde", 1, 5], ["k", "ABCDE", 1, 5, 3], ["k", "abcde", 99, 5, 3], ["k", "abcde", 1, -5, 3], ["k", "abcde", 1, 1e9, 3], ["k", "abcde", 1, 5, 3, "<b>"], ["k", "abcde", 1, 5, 3, "abc"], [{}, "abcde", 1, 5, 3]]; t.check("anything odd is nothing", bad.every(x => R.decode(x) === null));
    // whose corner
    t.check("two at one corner: one keeps it, the other moves, both screens agree", R.gripFor("aaaaa", 1, [{ uid: "bbbbb", grip: 1 }], 4) === 1 && R.gripFor("bbbbb", 1, [{ uid: "aaaaa", grip: 1 }], 4) !== 1); t.check("no room is no room", R.gripFor("zzzzz", 0, [0, 1].map(g => ({ uid: "a000" + g, grip: g })), 2) === -1);
    // a crew plays it: each { q: how well she pulls, 0 = stands there }, in steps of 0.1 s
    const play = (kind, need, crew, lose = null) => { const Y = new R.Tally(need), w = crew.map(() => 0), last = crew.map(() => null), lvl = crew.map(() => 0.72), K = R.KINDS[kind]; let s = 0;
      while (!Y.done && s < 3000) { s += 0.1; crew.forEach((c, i) => { if (lose && lose.i === i && s > lose.at) return; const others = crew.filter((_, j) => j !== i && !(lose && lose.i === j && s > lose.at)), g = R.gain(others), alone = !others.some(q => q > 0);
        if (kind === "carry") { if (c > 0 && lvl[i] < (c === 3 ? 0.62 : 0.45)) lvl[i] = R.lift(lvl[i]); lvl[i] = R.sink(lvl[i], 0.1, s, i); w[i] += R.level(lvl[i]) * 0.1 * g * (alone ? R.SOLO.carry : 1); }
        else { const B = R.beat(kind, s, i, crew.length); if (c && Math.abs(B.off) < 0.06 && last[i] !== B.n) { last[i] = B.n; w[i] += R.pull(kind, c, B.period, alone) * g; } w[i] += R.TUNE.lean * 0.1 * g; }
        Y.say("u000" + i, w[i]); }); } return s; };
    const out = {}; for (const kind of Object.keys(R.KINDS)) {
      const n = [1, 2, 3, 4, 5, 6].map(k => play(kind, 30, Array(k).fill(3))); out[kind] = n.map(x => +x.toFixed(1)); t.check(`${kind}: one pair of hands does it (${n[0].toFixed(0)} s), and each more is quicker`, n[0] < 70 && n.every((x, i) => !i || x < n[i - 1] + 0.05), JSON.stringify(out[kind]));
      const step = n.map(x => 1 / x).map((r, i, a) => (i ? r - a[i - 1] : r)); t.check(`${kind}: never a hand too many, no cliff`, step.every(x => x > -1e-3)); const lazy = play(kind, 30, [3, 3, 0]), slow = lazy / n[1]; t.check(`${kind}: somebody who only stands there hardly changes it (${Math.round((slow - 1) * 100)}%)`, slow < 1.2);
      const trolls = play(kind, 30, [3, 0, 0, 0, 0, 0]); t.check(`${kind}: five who do nothing can't stop one who works (${trolls.toFixed(0)} s)`, trolls < n[0] * 2.2); const left = play(kind, 30, [3, 3], { i: 1, at: 6 }); t.check(`${kind}: one leaves after 6 s: it goes on, quicker than alone`, left < n[0] + 0.1 && left > n[1] - 0.1, left.toFixed(1));
      t.check(`${kind}: only leaning on it gets there too`, play(kind, 30, [0]) < 320);
    } t.log && t.log(JSON.stringify(out));
    // the coins: small, the same for each however many there were; a day of nothing else is no living; two phones side by side gain nothing
    const day = k => Array.from({ length: k }, (_, i) => R.share(i)).reduce((a, b) => a + b, 0), hour = 12, tot = [0, 1, 2, 4, 8, 12, 24, 96].map(day);          // (12 an hour is every single moment in one town: moments.js › TUNE, two each ten minutes)
    t.check(`an hour of every one there is: ${day(hour)} coins, under half an honest hour (894); the eighth such hour ${day(96) - day(84)}`, day(hour) < 447 && day(96) - day(84) < 90, JSON.stringify(tot));
    t.check("more never makes less, and no cliff", Array.from({ length: 40 }, (_, i) => i).every(i => R.share(i) >= 1 && (R.share(i + 1) >= R.share(i) * 0.75 || R.share(i) <= 4)));
    const phones = n => { let time = 0, got = Array(n).fill(0); for (let i = 0; i < hour; i++) { time += play("push", 26, Array(n).fill(3)); for (let p = 0; p < n; p++) got[p] += R.share(i); } return { got, time }; }, one = phones(1), two = phones(2);
    t.check("two phones side by side: each gets exactly what one alone gets, there are as many moments as before", two.got.every(x => x === one.got[0]) && R.share.length === 1, JSON.stringify([one, two]));
    { const Y = new R.Tally(26); for (let s = 0; s < 14; s += 0.1) { Y.say("work0", s * R.gain([0])); Y.say("idle0", s * R.TUNE.lean * R.gain([3])); } t.check("a second phone that only lies there didn't help", Y.helped("work0") && !Y.helped("idle0"), `${Y.of("idle0").toFixed(1)}`); }
    t.check("the paper has a headline for each moment", Object.keys(R.HEAD).length >= 6 && R.headline("couch", 4) === "FOUR WOMEN AND A COUCH");
    const grips = [{ x: -1, z: 0 }, { x: 1, z: 0 }]; t.check("it leans toward whoever lags", R.tip(grips, [{ grip: 0, q: 9 }, { grip: 1, q: 2 }]).x > 0.2 && R.tip(grips, [{ grip: 0, q: 2 }, { grip: 1, q: 9 }]).x < -0.2);
  },
};
