// 🌆 MANHATTAN (features/manhattan, ci/tunnel, roadmap 74 A): the contract the other three sessions build on.
//   • ctx.manhattan answers while the switch is OFF: plots() (the exchange's corner lot, four mid lots, the plaza, the
//     reserved Times Square block), kerbs(), lot(id), claim / release, world() = origin + local; root() only while she's there
//   • the switch: off by default (a test page follows &enable=…manhattan…)
module.exports = {
  name: "manhattan",
  fast: true,
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot",
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    const C = await g(`(() => { const M = ctx.manhattan, P = M.plots(), byId = Object.fromEntries(P.map(p => [p.id, p]));
      const ex = byId.exchange, w = ex.world();
      const c1 = M.lot("brokerage").claim("wallst"), c2 = M.lot("brokerage").claim("finance"), c3 = M.lot("timessq").claim("wallst");
      const owner = M.lot("brokerage").owner; M.lot("brokerage").release("wallst");
      return { on: M.on, n: P.length, kinds: P.map(p => p.kind).join(","), ids: Object.keys(byId).sort().join(","),
        ex: [ex.w, ex.d, ex.facing, !!ex.door], world: [w.x - M.origin.x, w.z - M.origin.z, ex.x, ex.z], c1, c2, c3, owner, after: M.lot("brokerage").owner,
        kerbs: M.kerbs().length, root: M.root(), in: M.in(), addr: M.addr,
        overlap: P.some((a, i) => P.some((b, j) => j > i && a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1)) }; })()`);
    t.check("ctx.manhattan answers while OFF (the switch is off by default)", C.on === false && C.addr === "hw:manhattan", JSON.stringify(C));
    t.check("the lots: the exchange's corner, four mid lots, the plaza, the reserved Times Square block", C.ids === "bank,brokerage,exchange,fund,plaza,regulator,timessq" && /corner/.test(C.kinds) && (C.kinds.match(/mid/g) || []).length === 4 && /reserved/.test(C.kinds), C.ids + " · " + C.kinds);
    t.check("a lot has a size, a door and a facing; world() = origin + its middle", C.ex[0] > 40 && C.ex[1] > 40 && C.ex[3] && C.world[0] === C.world[2] && C.world[1] === C.world[3], JSON.stringify(C.ex) + JSON.stringify(C.world));
    t.check("claim: first come; another owner is refused; the reserved block refuses everyone; release frees it", C.c1 === true && C.c2 === false && C.c3 === false && C.owner === "wallst" && C.after === null, JSON.stringify([C.c1, C.c2, C.c3, C.owner, C.after]));
    t.check("no two lots overlap", !C.overlap);
    t.check("kerb spots for the carts", C.kerbs >= 6, String(C.kerbs));
    t.check("root() only while she's in Manhattan", C.root === null && C.in === false);
  },
};
