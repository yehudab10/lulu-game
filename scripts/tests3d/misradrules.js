// 🪟 WINDOW 4, pure (features/misrad/rules.js, ci/il-office), in Node, seconds: the line keeps its real order whatever people say · being right about a cut
// sends them back, being wrong costs her the room · a homemade stamp is always a risk · the errands pay about an honest hour, never more.
module.exports = {
  name: "misradrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), R = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "misrad", "rules.js")).href);
    const cast = "abcdefghi".split(""), L_ = (s, n = 4) => new R.Line(R.die(s), cast, n), all = [...Array(300).keys()];
    // ── the line ──
    t.check("she is behind the one who says 'me', and only after everybody before them", all.every(s => { const L = L_(s), a = L.join(); return L.behind === a.last && L.order[4] === R.LULU && L.order[3] === a.last && L.ahead() === 4; }));
    t.check("without a cut it's her turn exactly after the one she's behind", all.every(s => { const L = L_(s); L.join(); let last = null; while (!L.hers) last = L.serve(L.call()); return last === L.behind; }));
    t.check("the one who was said to be out is telling the truth, everybody else who 'was here' isn't", all.every(s => { const L = L_(s), a = L.join(); for (let i = 0; i < 3; i++) { const c = L.cut(); if (c && c.fair !== (c.id === a.away)) return false; L.serve(L.call()); } return true; }));
    const cutOf = fair => { for (const s of all) { const L = L_(s); L.join(); for (let i = 0; i < 3; i++) { const c = L.cut(); if (c && c.fair === fair) return { L, c }; L.serve(L.call()); } } };
    { const { L, c } = cutOf(false), n = L.ahead(); t.check("she says something and she's right: he sits down, nobody got ahead", L.settle(c, true) === "sent" && L.ahead() === n); }
    { const { L, c } = cutOf(false), n = L.ahead(); t.check("she says nothing: he's through, and she waits one longer", L.settle(c, false) === "through" && L.ahead() === n + 1); }
    { const { L, c } = cutOf(false), n = L.ahead(); L.trust = 0; t.check("nobody backs somebody who was wrong too often", L.settle(c, true) === "alone" && L.ahead() === n + 1); }
    { const { L, c } = cutOf(true), was = L.trust; t.check("she stops somebody whose place it really was: shame, and the room remembers", L.settle(c, true) === "shame" && L.trust < was); }
    { const L = L_(5); L.join(); t.check("up too early: they laugh once, then she's behind everybody", L.tooEarly() === "laugh" && L.tooEarly() === "back" && L.order[L.order.length - 1] === R.LULU && L.ahead() >= 3); }
    { const L = L_(6, 2); L.join(); while (!L.hers) L.serve(L.call()); const w = L.slept(); t.check("asleep when it's her turn: somebody goes first, and she's right behind", w && w !== R.LULU && L.ahead() === 1); }
    { const L = L_(7); L.join(); const id = L.order[1]; t.check("taking a place puts her exactly there", L.swap(id) && L.ahead() === 1 && !L.order.includes(id) && L.order.length === 4 && L.order.filter(x => x === R.LULU).length === 1); }
    // ── the potato ──
    t.check("a homemade stamp is never safe, a bad one is much worse, Geula's eyes are the best, and it wears", R.caughtP(1) > 0.05 && R.caughtP(0) > 0.5 && R.caughtP(0.6, 0, true) > R.caughtP(0.6) + 0.2 && R.caughtP(0.6, 4) > R.caughtP(0.6) && R.caughtP(0, 99, true) <= 0.8);
    // ── the errands ──
    const S = (k, h) => R.simErrands(k, h, R.die(11)), H = {}; for (const k of Object.keys(R.PLAYERS)) H[k] = S(k, 1);
    const say = Object.entries(H).map(([k, x]) => `${k} ${x.hour} (${Math.round(x.secs)} s each)`).join(" · ");
    t.check("an hour of errands: " + say, H.careful.hour > H.decent.hour && H.decent.hour > H.lazy.hour, say);
    t.check("a careful hour is about a good hour at home (894), never much more", H.careful.hour >= 700 && H.careful.hour <= 1150, String(H.careful.hour)); t.check("lazy stays under the decent honest hour", H.lazy.hour < 894 * 0.6, String(H.lazy.hour));
    t.check("the greedy one with the potato earns less than the careful one", H.greedy.hour < H.careful.hour * 0.6, String(H.greedy.hour));
    const h = [1, 2, 4, 8].map(n => S("careful", n).hour * n); t.check(`more never makes less: ${h.join(" → ")} coins after 1, 2, 4, 8 hours`, h.every((x, i) => !i || x > h[i - 1])); t.check("…and a whole day of it isn't a farm", h[3] / 8 < 583 * 1.1, String(h[3] / 8));
  },
};
