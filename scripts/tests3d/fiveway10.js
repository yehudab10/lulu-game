// Story Mode, 3.9: the drive on which nobody says a word. Who keeps the foot down gets there; who has lost the way sees a light over the roofs on that side and gets there by it; and whoever doesn't look at it drives round for a minute at the most before the car takes them there (five/way.js)
const { play } = require("./five/way.js");
module.exports = { name: "fiveway10", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) {
  for (const [who, seed, most] of [["gas", 7, 90], ["light", 11, 150], ["lost", 11, 230]]) {
    const Z = await play(t, "coat", who, { seed, checks: false, shots: who === "light" }); if (!Z) return; t.check(`the silent drive, ${who}: they're there`, Z.done && Z.t < most, `${Z.t.toFixed(0)} s`); t.check(`${who}: and nobody has said which way`, !Z.log.some(l => l.id), Z.heard.map(h => h[1]).join(" "));
    if (who !== "lost") t.check(`${who}: and the car never drove by itself`, Z.self < 1, `${Z.self.toFixed(0)} s`);
  }
} };
