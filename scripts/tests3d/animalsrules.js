// 🐐 THE ANIMALS GET OUT — what can be checked without a browser (features/animals/data.js + the wire): every room has an answer, the
// holy ones hold the rope, nobody is food, the goat's few bytes round-trip and the pets' own bytes haven't moved.
module.exports = {
  name: "animalsrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), fs = require("fs"), url = require("url"), base = path.join(__dirname, "..", "..", "3d", "js", "features");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const D = await imp("animals/data.js"), R = await imp("pets/rules.js"), P = await imp("pets/data.js");
    const kindOf = id => D.KIND.find(([, ids]) => ids.some(p => id === p || id.startsWith(p))), holds = id => D.HOLD.some(p => id === p || id.startsWith(p));
    // every room id registered in the game: an answer, a held rope, or a place nobody brings an animal
    const ids = new Set(), walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".js")) for (const m of fs.readFileSync(p, "utf8").matchAll(/(?:registerInterior|defineInterior|defineRoom)\(\s*(?:\{\s*id:\s*)?["'](\w+)["']/g)) ids.add(m[1]); } }; walk(base);
    t.check("the game's rooms were found", ids.size > 15, [...ids].join(" "));
    const none = [...ids].filter(id => { if (holds(id) || D.NEVER.some(p => id.startsWith(p))) return false; const k = kindOf(id); return !(k && D.SAY[k[0]] && D.SAY[k[0]].goat.length && D.CHEWED[k[0]]); });
    t.check("every one of them has an answer to a goat", none.length === 0, none.join(" "));
    for (const [id, k] of [["courthouse", "court"], ["cityhall", "city"], ["shopsPizza", "food"], ["storefront", "shop"], ["bank", "bank"], ["wallstExchange", "bank"], ["luluHome", "family"], ["home", "home"], ["hotelLobby", "lobby"], ["casino", "fun"], ["hospital", "doctor"], ["police", "police"], ["playershop", "shop"], ["lanes", "fun"]]) t.check(`${id} answers as "${k}"`, kindOf(id)[0] === k, String(kindOf(id)[0]));
    t.check("a shul, a yeshiva, the schools hold the rope outside", ["shul", "yeshiva", "school", "semMain", "semDorm"].every(holds) && !holds("shopsPizza") && !holds("courthouse"));
    for (const [k, g] of Object.entries(D.SAY)) for (const s of ["goat", "any"]) t.check(`${k}/${s}: whole exchanges, short enough for a bubble`, g[s].every(x => x.length === 3 && x[0] && x[2] && x[0].length < 80 && x[2].length < 80));
    const all = JSON.stringify([D.L, D.SAY, D.CHEWED]);
    t.check("nobody slaughters, cooks or sacrifices anybody", !/slaughter|shecht|barbecue|bbq|stew|kill|sacrific|korban|kappor|goat meat|chop/i.test(all));
    // the wire
    for (const look of P.SPECIES.goat.looks) P.NAMES.goat.forEach((n, i) => { const w = R.toWire({ sp: "goat", look, name: i, wear: {} }), b = R.fromWire(w); if (!(b && b.sp === "goat" && b.look === look && b.name === i && w.length <= 9)) t.check("wire " + w, false); });
    t.check("the goat's bytes round-trip", true);
    t.check("the pets' letters on the wire haven't moved", R.toWire({ sp: "dog", look: "goofy", name: 3, wear: {} }) === "01.3" && R.fromWire("60.0").sp === "turtle" && P.WIRE_ORDER.slice(0, 7).join() === P.SPECIES_ORDER.join());
    t.check("a goat is not for sale", !P.SPECIES_ORDER.includes("goat") && !Object.keys(P.LOOKS).some(k => k.startsWith("goat")));
    t.check("rubbish on the wire is no animal", [null, "", "zz.z", "70", "7z.0", "70.zz", "70.0.zzzzzzzzzzzzz"].every(w => R.fromWire(w) === null || R.fromWire(w) === undefined));
    // 🏆 the pet show in numbers (show-rules.js, 3,000 shows a row): playing well wins, the others get better but never unbeatable, cheating is a gamble, and there's not a coin in it
    const SR = await imp("animals/show-rules.js"), SD = await imp("animals/show-data.js"), win = o => { let n = 0; for (let i = 0; i < 3000; i++) n += SR.simShow(i * 7919 + 3, o).place === 1 ? 1 : 0; return n / 3000; };
    const a = win({ skill: 0.9, wins: 0 }), b = win({ skill: 0.9, wins: 25 }), c = win({ skill: 0.3, wins: 0 }), d6 = win({ skill: 0.6, wins: 3 }), k6 = win({ skill: 0.6, wins: 3, kugel: true }), k9 = win({ skill: 0.6, wins: 3, kugel: true, recent: 4 }), q9 = win({ skill: 0.9, wins: 3, squeak: true });
    t.check("played well she wins; badly she doesn't; after 25 wins it's harder, never a wall", a > 0.9 && c < 0.1 && b > 0.5 && b < a, [a, b, c].map(v => v.toFixed(2)).join(" ")); t.check("the kugel helps, each slice less; the sleeve can only hurt a good player", k6 > d6 && k9 < k6 && q9 < a, [d6, k6, k9, q9].map(v => v.toFixed(2)).join(" "));
    t.check("the show pays no coins (its files never hand one out)", !/addCoins|wallet\.add|rt\.coins|rt\.star/.test(fs.readFileSync(path.join(base, "animals/show.js"), "utf8") + fs.readFileSync(path.join(base, "animals/locals.js"), "utf8")));
    const LD = await imp("animals/locals-data.js"); t.check("nobody is hurt in the new lines either; one of them short enough for a bubble each", !/slaughter|shecht|kill|sacrific|korban|kappor|\bbet\b|wager/i.test(JSON.stringify([LD.LC_L, SD.SL])) && Object.values(LD.LC_L.raccoon).flat().every(x => x.length < 110));
  },
};
