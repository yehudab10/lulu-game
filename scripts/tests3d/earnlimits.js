// 🐢 EARN'S SLOW HOURS, pure (features/earn/data.js — ci/limits, roadmap 76; golden rule 14 › No hard limits either), run
// in Node: no browser work, fast. The day's earn jobs no longer STOP at a count — past the full-pay ones each pays × THIN
// (the back room, the small boxes, short hops). Golden rule 5 by ECONOMICS: a whole day of grinding one kind of job
// stays under (free + 1) full ones, the 2×free-th pays almost nothing, and an hour of grinding past the free ones earns
// less than an honest mixed hour.
module.exports = {
  name: "earnlimits",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const D = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "earn", "data.js")).href);
    t.check("THIN is ½: the first past the free ones pays half, then a quarter", D.THIN === 0.5 && D.thin(0, 3) === 1 && D.thin(2, 3) === 1 && D.thin(3, 3) === 0.5 && D.thin(4, 3) === 0.25);
    // [name, free, top pay, the fastest a job of it takes (s)]
    const JOBS = [["shift", D.SHIFT.perDay, D.SHIFT.pay[1], 90], ["delivery", D.DELIVERY.perDay, D.DELIVERY.pay[1], 120], ["ride", D.TOWN_RIDE.perDay, D.TOWN_RIDE.pay[1], 60],
      ["lost", D.LOST.perDay, D.LOST.pay[1], 60], ["crew", D.CREW.perDay, D.CREW.pay[1], 20]];
    for (const [nm, free, top, secs] of JOBS) {
      let tot = 0, n = 0, late = 0;
      for (; n < 200; n++) { const p = Math.round(top * D.thin(n, free)); tot += p; if (n >= 2 * free) late += p; }
      t.check(`${nm}: 200 in one real day at the top pay → ${tot} (≤ ${(free + 1) * top} = ${free + 1} full ones); every one past ${2 * free} together ${late}`, tot <= (free + 1) * top && late <= top * 0.25);
      // an hour of grinding AFTER the free ones (as fast as the job allows) vs the free ones themselves
      const per = Math.floor(3600 / secs); let hr = 0; for (let k = free; k < free + per; k++) hr += Math.round(top * D.thin(k, free));
      t.check(`${nm}: an hour of it past the free ones pays ${hr} (≤ one full job: ${top}) — no faucet`, hr <= top);
    }
    t.check("a shift's second at the same place pays half (the back room): thin(1, perPlace)", D.thin(1, D.SHIFT.perPlace) === 0.5);
  },
};
