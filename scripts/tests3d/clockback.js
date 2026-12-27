// 🕰️ The phone's clock stood months ahead (to see tomorrow sooner) and was put back: every day the game wrote down then lies in the
// future. What waits for "N days since" must not wait for that day to come round: rent, a crop in its bed, a pet's day, a
// suspension, a job that let her go, a place that remembers her. And nothing is paid for putting the clock back.
module.exports = {
  name: "clockback", query: "&enable=all", save2d: { totalCoins: 5000, cruiseUnlocked: true }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const r = await t.L(`Promise.all(["careers/rules", "careers/farming", "pets/rules", "robbery/rules", "heist/rules", "careers/turf"].map(f => import("./js/features/" + f + ".js"))).then(([C, F, P, R, H, T]) => {
      const DAY = 864e5, now = Date.now(), ahead = now + 90 * DAY, o = {};
      o.susp = [C.suspendedDays({ susp: ahead + 3 * DAY }, now), C.suspendedDays((() => { const x = {}; C.suspend(x, now); return x; })(), now)];
      o.fired = [C.canJoin({ roles: {}, past: { cop: { firedAt: ahead } } }, "cop", now), (C.canJoin({ roles: {}, past: { cop: { firedAt: now - DAY } } }, "cop", now) || {}).why];
      const crop = Object.keys(F.CROPS || {})[0] || "carrot", d = F.dayNo(now), bed = { c: crop, d: d + 90, w: [d + 90] };
      const a = F.bedAt(bed, d, () => false), b = F.bedAt(bed, d + 1, () => false); o.bed = [a.days, a.wet, b.days];
      const p = { day: "2027-06-01", pets: 9, plays: 9, mood: 50 }; const nd = P.newDay(p, "2027-01-01"); o.pet = [nd.days, p.day, p.pets, p.mood];
      o.alert = [R.alertNow({ at: ahead, alert: 3 }, now), R.alertNow({ at: now, alert: 3 }, now)];
      o.heat = [H.heatOf([ahead], now), H.heatOf([now], now) > 0.5];
      return o; })`);
    t.check("a suspension written on a day months ahead is over; a real one runs", r.susp[0] === 0 && r.susp[1] > 0, JSON.stringify(r.susp));
    t.check("let go on a day months ahead: she may ask again; let go yesterday: not yet", r.fired[0] === null && r.fired[1] === "fired", JSON.stringify(r.fired));
    t.check("a bed planted on a day months ahead grows from today", r.bed[0] === 0 && r.bed[1] === true && r.bed[2] === 1, JSON.stringify(r.bed));
    t.check("a pet's day begins again, and it isn't sad about it", r.pet[0] === 0 && r.pet[1] === "2027-01-01" && r.pet[2] === 0 && r.pet[3] === 50, JSON.stringify(r.pet));
    t.check("a robbed place and the banks don't stay on their guard for months", r.alert[0] === 0 && r.alert[1] > 2 && r.heat[0] === 0 && r.heat[1], JSON.stringify([r.alert, r.heat]));
    const rent = await g(`(() => { const E = ctx.realestate.debug, C = E.CLOCK, o = []; C.offset = 0; E.S.days.rent = null; E.RN.tick(); const d = E.S.days.rent; E.S.days.rent = d + 90; E.RN.tick(); o.push(E.S.days.rent - d); C.offset = 1; E.RN.tick(); o.push(E.S.days.rent - d); C.offset = 0; return o; })()`);
    t.check("the rent days start again from today (nothing paid), and tomorrow counts", rent[0] === 0 && rent[1] === 1, JSON.stringify(rent));
  },
};
