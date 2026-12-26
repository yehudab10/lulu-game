// 🔁 A FRIEND A LAP AHEAD, pure (features/party/laps.js, ci/bugs-together), in Node, a second: which lap she is moved to · every place she sends moves with
// her, nothing else does · the leader's games and the crew's record · there and back again is where it was.
module.exports = {
  name: "partylaps", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), L = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "party", "laps.js")).href), LAP = 16000, V = { x: 6.42, z: 15105.75, lap: LAP }, c = o => JSON.parse(JSON.stringify(o)), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const to = (a, b, was = 0, z = "", y = "") => L.lapsTo({ zone: z, s: a }, { zone: y, s: b }, was, LAP);
    t.check("the same lap: she stays where she says", to(5000, 6000) === 0 && to(5000, 5000 - 7000) === 0 && to(15900, 16100) === 0);
    t.check("one lap further round, three behind", to(5000, 21000) === -1 && to(53000, 5000) === 3 && to(100, 15900) === -1);
    t.check("half a lap off she isn't thrown to and fro", to(8300, 0, 0) === 0 && to(7700, 0, 1) === 1 && to(9000, 0, 0) === 1);
    t.check("one town, two laps: exactly the laps between its two copies", to(26600, 10600, 0, "lakewood", "lakewood") === 1 && to(10600, 10600, 1, "lakewood", "lakewood") === 0 && to(10600, 18100, 0, "lakewood", "lakewood") === 0);
    t.check("nothing known (indoors by the road): as before", to(5000, NaN, -1) === -1 && to(NaN, 5000, 2) === 2);
    const road = { p: [50000, 175, 900, 0, 0, 0, 0, 3], x: { z: "", ex: 0, f: [1, 2, 3], pc: [612, 47069, 90, 0], cp: [600, 47000, 5, 610, 47100, 6], hx: [600, 47000, 3, 120], bx: [0, 600, 47000, 1, 1, 620, 47010, 2], pr: ["drive", "🚗", "x"], wk: "L10,20.a" }, bc: [[4, "pzd", "JAYWALKING", 600, 47000], [5, "pzt", "abc"]], ev: [[7, "pzc", 600, 47000, ""], [8, "pzb", 3, "", 5000], [9, "in", 5]] }, r1 = L.shiftSnap(c(road), 1, V);
    t.check("on the road: her car, the one she left, her cruisers, the helicopter, the barricades", r1.p[0] === 210000 && r1.p[1] === 175 && eq(r1.x.pc, [676, 198127, 90, 0]) && eq(r1.x.cp, [664, 198058, 5, 674, 198158, 6]) && eq(r1.x.hx, [664, 198058, 3, 120]) && eq(r1.x.bx, [0, 664, 198058, 1, 1, 684, 198068, 2]), JSON.stringify(r1));
    t.check("what she shouts and tells the leader", eq(r1.bc, [[4, "pzd", "JAYWALKING", 664, 198058], [5, "pzt", "abc"]]) && eq(r1.ev, [[7, "pzc", 664, 198058, ""], [8, "pzb", 3, "", 21000], [9, "in", 5]]));
    t.check("what is no place stays as it was", eq(r1.x.f, road.x.f) && eq(r1.x.pr, road.x.pr) && r1.x.wk === road.x.wk && r1.x.ex === 0);
    const town = { p: [320000, 28740, 0, 0, 0, 0, 0, 1], x: { z: "lakewood", ex: 10600, dr: [-2874, 114754], rb: [4, 1, 100, 200, 0, 0, 0, 2], chi: ["lakewood", 1, 100, 200, 3] } }, t1 = L.shiftSnap(c(town), -2, V);
    t.check("in town: along the town's own axes, its exit, the door, the robber (no getaway car: none)", t1.p[0] === 320000 - 302115 && t1.p[1] === 28740 + 1284 && t1.x.ex === 10600 - 32000 && eq(t1.x.dr, [-3002, 114754 - 302115]) && eq(t1.x.rb, [4, 1, -28, -301915, 0, 0, 0, 2]) && eq(t1.x.chi, ["lakewood", 1, -28, -301915, 3]), JSON.stringify(t1));
    const W = { x: 6.4225, z: 15105.7454, lap: LAP }; t.check("back again is where it was", eq(L.shiftSnap(L.shiftSnap(c(road), 3, W), -3, W), road) && eq(L.shiftSnap(L.shiftSnap(c(town), 3, W), -3, W), town));
    const A = { v: 9, k: "roam", id: 3, g: { k: "pin", at: { zone: "", s: 5000, d: 1.75 }, pin: { x: 60, z: 4700, name: "the lay-by" }, spots: [{ x: 1, z: 2 }], fin: { a: 12345 }, t0: 777 }, pz: { n: 4, c: [{ n: 4, ps: ["a"], sR: 5200, b: { a: [9, "", 5000] } }] } }, a1 = L.shiftA(A, 1, V);
    t.check("the leader's game: its start, its pin, its spots; the clocks and scores untouched", a1.g.at.s === 21000 && a1.g.at.d === 1.75 && a1.g.pin.z === 19805.75 && a1.g.pin.x === 66.42 && a1.g.spots[0].z === 15107.75 && a1.g.fin.a === 12345 && a1.g.t0 === 777 && a1.v === 9 && a1.id === 3);
    t.check("where a crew was caught", a1.pz.c[0].sR === 21200 && eq(a1.pz.c[0].b, { a: [9, "", 21000] }) && a1.pz.c[0].n === 4 && A.g.at.s === 5000 && A.pz.c[0].sR === 5200);
    t.check("junk from outside is left alone", eq(L.shiftSnap({ x: { pc: "no", cp: [1], hx: null }, bc: "x", ev: [3, null] }, 1, V), { x: { pc: "no", cp: [1], hx: null }, bc: "x", ev: [3, null] }) && L.shiftA(null, 1, V) === null);
  },
};
