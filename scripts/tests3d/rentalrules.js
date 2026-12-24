// 🚗 The rental's numbers (features/rental/rules.js, pure): the three players on THE MILK RUN + the greedy one, more never makes less for the same careful
// driving inside the car, the thirst comes back, and scripts/money-benchmark.mjs has its rows.
const path = require("path"), { pathToFileURL } = require("url");
module.exports = {
  name: "rentalrules", query: "", async run(t) {
    const M = await import(pathToFileURL(path.join(__dirname, "../../3d/js/features/rental/rules.js")).href), H = Object.fromEntries(Object.keys(M.PLAYERS).map(k => [k, M.hours(k, 6)]));
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    t.check("careless about even, decent about a good hour at home, careful ahead, greedy loses", avg(H.lazy) > -60 && avg(H.lazy) < 250 && avg(H.decent) > 500 && avg(H.decent) < 950 && avg(H.excellent) > avg(H.decent) * 1.2 && avg(H.excellent) < 1700 && avg(H.greedy) < 0, JSON.stringify(H));
    const by = [1, 2, 3, 4].map(crates => { M.PLAYERS.t = Object.assign({}, M.PLAYERS.excellent, { crates }); return avg(M.hours("t", 4)); }); delete M.PLAYERS.t; t.check("one more crate in the car never makes less", by.every((x, i) => !i || x > by[i - 1]), by.map(Math.round).join());
    const a = M.sell(36, 100, 0), b = M.sell(36, 100, 200), c = M.sell(36, 500, 0); t.check("a city that just drank pays less; warm milk pays less; nothing pays nothing", b.coins < a.coins && c.coins < a.coins && M.sell(0, 0, 0).coins === 0 && Math.abs(M.thirst(100, M.MILK.half) - 50) < 0.01, JSON.stringify([a, b, c]));
    t.check("a knock costs milk, a harder one more, a tower on the roof most", M.burstHit(0.5, 3) === 0 && M.burstHit(6, 3) > M.burstHit(3, 3) && M.burstHit(6, 6) > M.burstHit(6, 4));
  },
};
