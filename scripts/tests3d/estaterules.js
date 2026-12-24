// 📜 THE ESTATE'S ENGINE (features/estate/rules.js, pure): what leaves the save is exactly the list, both ways; put back it is the save to the letter; the hidden stays; what she gets while she's gone is
// never lost; coming back brings the trouble whole, the name in part, the things not at all. Six hundred random players.
const path = require("path"), { pathToFileURL } = require("url");
const copy = v => structuredClone(v);
module.exports = {
  name: "estaterules", node: true, fast: true, query: "",
  async run(t) {
    const I = f => import(pathToFileURL(path.resolve(__dirname, "../../3d/js/features/estate", f)).href), R = await I("rules.js"), { MAP, MAP2 } = await I("map.js");
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, int = n => Math.floor(rnd() * n), words = x => String(x || "").split(/\s+/).filter(Boolean);
    const val = d => { const r = int(d > 1 ? 4 : 6); return r === 0 ? int(500) : r === 1 ? "w" + int(99) : r === 2 ? rnd() > 0.5 : r === 3 ? null : r === 4 ? Array.from({ length: int(4) }, () => val(d + 1)) : Object.fromEntries(Array.from({ length: int(4) }, () => ["k" + int(9), val(d + 1)])); };
    const player = () => { const f = {}, blanks = {};
        for (const [k, m] of Object.entries(MAP)) { const a = f[k] = { v: 1, other: val(0) }, b = blanks[k] = { v: 1, other: 0 };
            for (const w of Object.values(m.dies || {}).flatMap(words)) if (w !== "*") { b[w] = [0, "", null, {}, []][int(5)]; a[w] = rnd() < 0.3 ? copy(b[w]) : val(0); if (rnd() < 0.1) delete b[w]; } else { b.t = 0; b.facts = []; a.t = int(9); a.facts = ["x"]; }
            for (const [w, how] of Object.entries(m.estate || {})) { if (how === "one") { b[w] = m.zero || !m.has ? null : 0; a[w] = int(3) || b[w]; if (m.zero && rnd() < 0.3) a[w] = 0; } else if (how === "map") { b[w] = {}; a[w] = Object.fromEntries(Array.from({ length: int(4) }, (_, i) => ["i" + i, { n: int(9) }])); } else { b[w] = []; a[w] = Array.from({ length: int(4) }, (_, i) => (how === "list" ? { q: i, z: int(9) } : { [how.slice(5)]: i, z: int(9) })); } }
            if (k === "power") a.jet = rnd() > 0.5 ? { owned: true } : { owned: false }; if (k === "bank") a.acct = { open: rnd() > 0.3, bal: int(900) }; }
        for (const [k, m] of Object.entries(MAP)) for (const w of words(m.follows)) f[k][w] = Object.fromEntries(Object.keys(f[m.of || k].owned || {}).map(i => [i, { x: int(9) }]));
        return { f, blanks, s2: { totalCoins: int(9999), ownedSkins: ["pink", "gold", "police"].slice(0, 1 + int(3)), selectedSkin: "gold", convictions: int(3), wanted: int(2) ? { stars: 2 } : undefined, stats: { a: int(9) }, badges: ["b"] } }; };
    let extra = "", missed = "", lost = "", undone = "", more = "", hid = "", names = "", again = "", pocket = 0, refs = 0, N = 600;
    for (let i = 0; i < N; i++) {
        const P = player(); if (!P.s2.ownedSkins.includes("gold")) P.s2.selectedSkin = "pink"; if (!P.s2.wanted) delete P.s2.wanted;
        const A = copy({ f: P.f, s2: P.s2 }), all = R.things(P.f, P.s2), keep = new Set(all.filter(() => rnd() < 0.2).map(x => x.id)), held = P.f.realestate.owned;
        const { snap, left } = R.take(P.f, P.s2, P.blanks, { keep }), B = copy({ f: P.f, s2: P.s2 }), a = R.audit(A, B, left);
        if (a.extra.length) extra = a.extra.join(); if (a.missed.length) missed = a.missed.join(); if (a.lost.length) lost = a.lost.join(); if (P.f.realestate.owned === held) refs++;
        for (const id of keep) if (!R.things(P.f, P.s2).some(x => x.id === id) && !/#/.test(id)) hid = id;
        for (const [k, m] of Object.entries(MAP)) for (const [q] of R.dying(k, P.f[k], m)) if (JSON.stringify(P.f[k][q]) !== JSON.stringify(P.blanks[k][q])) names = `${k}.${q}`;
        if (P.s2.totalCoins === A.s2.totalCoins && P.s2.ownedSkins.includes("pink")) pocket++;
        const S2 = JSON.parse(JSON.stringify(snap)), U = copy(B); R.undo(U.f, U.s2, S2); const d = R.changed(A, U).filter(x => x !== "2d.wanted" || U.s2.wanted != null); if (d.length) undone = d.join();       // (through JSON: a reload in the middle)
        const G = copy(B); G.f.yacht.own = 9; G.f.jewels.own.found = { n: 1 }; G.s2.ownedSkins.push("new"); R.undo(G.f, G.s2, S2); if (!G.f.jewels.own.found || !G.s2.ownedSkins.includes("new") || G.s2.totalCoins !== A.s2.totalCoins) more = "lost while she was away";
        const C = copy(B); R.back(C.f, C.s2, S2); const now = new Set(R.things(C.f, C.s2).map(x => x.id)); if (left.some(id => now.has(id))) again = left.filter(id => now.has(id)).join();
        if (JSON.stringify(C.f.cameras.tickets) !== JSON.stringify(A.f.cameras.tickets) && A.f.cameras.tickets && typeof A.f.cameras.tickets !== "boolean" && P.blanks.cameras.tickets == null) names = "the tickets didn't come back";
    }
    t.check("nothing changes that isn't on the list", !extra, extra); t.check("everything on the list is gone", !missed && !lost, missed || lost); t.check("what goes with the name goes whole", !names, names);
    t.check("what she hid stays", !hid, hid); t.check("the coins in her pocket and the old pink car are never touched", pocket === N, `${pocket}/${N}`); t.check("the objects features hold on to are the same objects", refs === N);
    t.check("put back after a reload: the save, to the letter", !undone, undone); t.check("…and what she got meanwhile stays hers", !more, more); t.check("walking in again brings no thing back that was sold", !again, again);
    const f = { power: { spent: 8000, mayor: [1], jet: { owned: false } }, dmv: { recs: [{ pts: 3 }], susp: null }, careers: { roles: { cop: { rank: 4 } } } }, b = { power: { spent: 0, mayor: [] }, dmv: { recs: [], susp: null }, careers: { roles: {} } }, s2 = { convictions: 2 }, r = R.take(f, s2, b);
    R.back(f, s2, r.snap); t.check("back: the points and the record whole, the standing by half, the job not", f.dmv.recs.length === 1 && s2.convictions === 2 && f.power.spent === 4000 && !f.careers.roles.cop, JSON.stringify([f, s2]));
    t.check("her first ship is number 0, and it is a ship; a helicopter 0 is none", R.things({ yacht: { own: 0 }, chopper: { mine: 0 } }, {}).map(x => x.id).join() === "yacht"); t.check("nothing to leave = nothing happens", R.take({}, {}, {}).left.length === 0 && R.take({ yacht: { own: null } }, { ownedSkins: ["pink"] }, {}).left.length === 0);
  },
};
