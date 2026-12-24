// 📜 THE ESTATE ON THE REAL SAVE (features/estate, ctx.estate): the page as it boots, a player who has a lot of everything given through the features' own namespaces, take → the list and the save agree both
// ways, the features themselves see it (no homes, no ship, no jewels, a clean record), put back = to the letter; and nothing at all happens by itself.
module.exports = {
  name: "estate", query: "&enable=world,estate,insure,yacht,jewels,realestate,bank,power",
  async run(t) {
    const { page } = t;
    const r = await page.evaluate(async () => {
      const C = __lulu3d.ctx, E = C.estate, M = await import("./js/core/save.js"), f = M.save3d.f, out = {};
      out.quiet = !f.estate && E.unanswered();
      const give = (k, o) => Object.assign(M.store(k), o);
      give("yacht", { own: 1, name: "The Kugel", paid: 90000, trips: 3 }); give("chopper", { mine: 1, gilt: 1, owing: 2 }); give("jewels", { own: { [C.jewels.pieces[0].id]: { paid: 900 } } });
      give("stocks", { h: { KUGL: { n: 12, cost: 4000 } } }); give("realestate", { owned: { "midwood:1:2": { town: "midwood", address: "12 Kugel Ct", price: 21000, paid: 21000 } }, rent: { "midwood:1:2": { pile: 40 } }, mortgage: { "midwood:1:2": { total: 9000, paid: 100 } } });
      give("cameras", { warrant: true, tickets: [{ n: 1 }] }); give("route", { machines: [{ id: "r1", kind: "fresh" }, { id: "r2", kind: "dented" }] }); Object.assign(M.store("power"), { spent: 50000, jet: { owned: true, owing: 0 } });
      M.shared.update(s => { s.totalCoins = 777; s.ownedSkins = ["pink", "gold"]; s.selectedSkin = "gold"; s.convictions = 2; });
      const A = E.debug.saves(); out.list = E.list(); const ownedRef = f.realestate.owned;
      const { snap, left } = E.take({ keep: new Set(["route:machines:r2"]) }), B = E.debug.saves(); out.audit = E.debug.R.audit(A, B, left); out.left = left; out.size = JSON.stringify(snap).length;
      out.sees = { homes: C.realestate.count(), ship: !!(C.yacht && C.yacht.owned && f.yacht.own != null), jewels: C.jewels.owns(C.jewels.pieces[0].id), coins: M.wallet.coins, car: M.shared.get().selectedSkin, warrant: f.cameras.warrant, kept: f.route.machines.map(m => m.id), rent: Object.keys(f.realestate.rent).length, same: f.realestate.owned === ownedRef };
      E.undo(JSON.parse(JSON.stringify(snap))); out.undone = E.debug.R.changed(A, E.debug.saves()); out.homes = C.realestate.count();
      const again = E.take(); E.back(again.snap); out.back = { ship: f.yacht.own, warrant: f.cameras.warrant, conv: M.shared.get().convictions, spent: f.power.spent };
      return out;
    });
    console.log(`      📜 ${r.list.slice(0, 8).map(x => `${x.name} ${x.worth}`).join(" · ")} · the snapshot ${r.size} characters`);
    t.check("nothing by itself; every namespace of a booted page has an answer", !!r.quiet && r.quiet.length === 0, JSON.stringify(r.quiet));
    t.check("the list has names and prices, the dearest first", r.list.length >= 8 && r.list.every((x, i, L) => x.name && x.name !== x.id && (!i || L[i - 1].worth >= x.worth)) && r.list.every(x => x.worth > 0) && r.list.some(x => x.name === "The Kugel" && x.worth === 90000), JSON.stringify(r.list));
    t.check("the save and the list agree, both ways", !r.audit.extra.length && !r.audit.missed.length && !r.audit.lost.length, JSON.stringify(r.audit));
    t.check("the features see it: no home, no ship, no ring, no warrant; the pocket, the old pink car and what she hid stay", r.sees.homes === 0 && !r.sees.ship && !r.sees.jewels && r.sees.coins === 777 && r.sees.car === "pink" && !r.sees.warrant && r.sees.kept.join() === "r2" && !r.sees.rent && r.sees.same, JSON.stringify(r.sees));
    t.check("put back: to the letter", !r.undone.length && r.homes === 1, r.undone.join(", "));
    t.check("back in town: the warrant and the record whole, the standing by half, the ship not", r.back.ship == null && r.back.warrant === true && r.back.conv === 2 && r.back.spent === 25000, JSON.stringify(r.back));
  },
};
