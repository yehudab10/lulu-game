// 🩺 DR. LULU, pure (features/drlulu/clay.js · rules.js · people.js · words.js; roadmap 115), in Node, seconds: the clay, the money, the lines nobody crosses.
module.exports = {
  name: "drlulurules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), fs = require("fs"), url = require("url"), dir = path.join(__dirname, "..", "..", "3d", "js", "features", "drlulu"), imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const C = await imp("clay.js"), R = await imp("rules.js"), P = await imp("people.js"), W = await imp("words.js"), D = await imp("../evil/data.js"), bar = D.BAR.hour, out = [0, 0, 0];
    // ── the clay ──
    const r1 = Array.from({ length: C.N }, (_, i) => Math.sin(i * 5.1)); t.check("a face is twenty letters, there and back", C.pack(r1).length === 20 && C.unpack(C.pack(r1)).every((v, i) => Math.abs(v - r1[i]) < 0.02) && C.unpack("junk!").length === 20);
    // (what everybody has in the middle of their face is out of reach of every number there is, whatever they are)
    let far = 0; for (let k = 0; k < 300; k++) { const f = Array.from({ length: C.N }, (_, i) => Math.sin(k * 12.9 + i * 78.2) * 1); for (const [x, y] of [[0, 0], [0.08, -0.1], [-0.08, -0.2], [0, 0.12]]) { const z = 0.95 * Math.sqrt(1 - x * x - y * y / 1.04); C.bend(C.TAG.skin, x, y, z, f, out); far = Math.max(far, Math.hypot(out[0] - x, out[1] - y, out[2] - z)); } }
    t.check(`the middle of the face never moves (${far.toFixed(3)})`, far < 0.03);
    { const o = [0, 0, 0]; let own = 0; for (const v of [-1, 1]) for (let z = 0; z < 20; z++) { const f = C.make({}); f[z] = v; for (let x = -0.12; x <= 0.121; x += 0.06) for (let y = -0.12; y <= 0.121; y += 0.06) { const w = Math.sqrt(1 - x * x - y * y); C.bend(C.TAG.hers, x, y, w, f, o); own = Math.max(own, Math.hypot(o[0] - x, o[1] - y, o[2] - w)); } } t.check(`…nor of Lulu's own (${own.toFixed(3)})`, own < 0.03); }
    let fwd = 0; for (let k = 0; k < 200; k++) { const f = Array.from({ length: C.N }, (_, i) => Math.sin(k * 3.3 + i * 47.7)); for (let a = 0; a < 40; a++) { const x = Math.sin(a) * 0.7, y = -0.25 + Math.cos(a * 1.7) * 0.35, z = 0.95 * Math.sqrt(Math.max(0, 1 - x * x - y * y / 1.04)); C.bend(C.TAG.skin, x, y, z, f, out); fwd = Math.max(fwd, out[2] - 0.95); } }
    t.check(`…and nothing beside it grows forward past it (${fwd.toFixed(3)})`, fwd < 0.08);
    t.check("a pull goes where the finger goes, and brings the neighbours a little", (() => { const f = C.blank(); C.pull(f, "chin", 0, -0.3); const g = C.blank(); C.pull(g, "earL", -0.2, 0); return f[1] < -0.3 && f[13] < 0 && f[13] > f[1] / 3 && g[2] > 0.3 && g[4] === 0; })());
    const L = Array.from({ length: 500 }, (_, i) => P.customer(i * 7919 + 3)); t.check("nobody brings a picture of the face they've already got; everybody has a name and a card", L.every(c => C.apart(c.base, c.target) > 0.12 && c.name && c.want.cap && C.close(c.base, c.base, c.target) === 0 && C.close(c.target, c.base, c.target) === 1));
    t.check("the same number is always the same person", JSON.stringify(P.customer(42)) === JSON.stringify(P.customer(42)));
    // (a patient hand that sees a tenth of a mistake, and one that stops half way)
    const hand = (c, k) => { const f = c.base.map((v, i) => v + (c.target[i] - v) * k); return C.close(f, c.base, c.target); }, mean = k => L.reduce((n, c) => n + hand(c, k), 0) / L.length; t.check(`good hands are good, half a job is half a job (${mean(0.9).toFixed(2)} · ${mean(0.5).toFixed(2)} · ${mean(0.2).toFixed(2)})`, mean(0.9) > 0.88 && mean(0.5) > R.T.bad && mean(0.5) < R.T.good && mean(0.2) < R.T.bad + 0.1);
    // ── the money ──
    const S = Object.fromEntries(Object.entries(R.PLAYERS).map(([k, p]) => [k, R.simulate(p, { hours: 3, careers: 150 })])), n = k => Math.round(S[k].per);
    t.check(`good hands: a good living (${n("careful")} an hour; an honest hour is ${bar})`, S.careful.per > bar && S.careful.per < bar * 1.6); t.check(`so-so hands: about even (${n("careless")})`, Math.abs(S.careless.per) < 200); t.check(`greed loses (${n("greedy")})`, S.greedy.per < -350);
    const dial = [1, 2, 3, 4, 5].map(greed => Math.round(R.simulate({ ...R.PLAYERS.careful, greed }, { hours: 3, careers: 60 }).per)), top = Math.max(...dial); t.check(`good hands on their best dial make 900 to 1,150 an hour (${dial})`, top >= 900 && top <= 1150);
    const long = R.simulate(R.PLAYERS.careful, { hours: 10, careers: 40 }); t.check(`the town fills up with faces: a long day pays less an hour, and never nothing (${Math.round(long.per)})`, long.per < S.careful.per && long.per > 300);
    let last = -1; t.check("closer never pays less; a hopeless one pays nothing", Array.from({ length: 101 }, (_, i) => R.fee(i / 100, 2)).every(v => { const ok = v >= last; last = v; return ok; }) && R.fee(0.2, 5) === 0);
    t.check("nobody touched the clay, nobody paid", (() => { const r = { seed: "idle", beats: 0, heat: 0, anger: 0, served: 0, gross: 0, till: 0, greed: 5, visit: null, seenVisits: 0, offered: 1 }; for (let i = 0; i < 300; i++) R.beat(r); return r.till === 0 && r.wait.length === R.T.wait; })());
    t.check("good clay stays up for weeks, cheap clay doesn't, and at last everybody is themselves again", (() => { const f = C.make({ chin: [0.5, 0.2] }); return R.worn(f, 10, 2)[1] === f[1] && R.worn(f, 5, 5)[1] < f[1] - 0.5 && Math.abs(R.worn(f, R.T.weeks, 2)[0]) < 0.01; })());
    // ── the words ──
    const src = fs.readdirSync(dir).filter(f => f.endsWith(".js")).map(f => [f, fs.readFileSync(path.join(dir, f), "utf8")]), no = ["n" + "ose", "nos" + "tril", "sn" + "out", "need" + "le", "scal" + "pel", "surg" + "eon", "blo" + "od"]; t.check("the words that don't belong here aren't here", src.every(([, s]) => !no.some(w => new RegExp(`\\b${w}s?\\b`, "i").test(s))), src.filter(([, s]) => no.some(w => new RegExp(`\\b${w}s?\\b`, "i").test(s))).map(q => q[0]).join());
    const F = W.FACES, lines = JSON.stringify([F, W.CHAIR, W.STREET, W.TEIG, P.WANTS, P.STORY]).match(/"[^"]{12,}"/g); t.check(`${lines.length} lines, none of them a speech`, lines.every(l => l.length < 265), lines.filter(l => l.length >= 265).join("|"));
  },
};
