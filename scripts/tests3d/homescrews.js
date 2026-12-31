// 4.6 FOUR SCREWS (3d/js/features/athome/screws.js; storymode.html?storymode=1&athome=screws). Nobody touches the first screw: Platz does three, Lulu has the last one all the same.
//   five/platz4.js has what is asked of it: one button, nobody, a thumb that never stops, a stick held to one side, all five sizes, once and to its end, no coin
const plays = require("./five/platz4.js");
module.exports = {
  name: "homescrews", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  run: t => plays(t, { id: "screws", lines: ["whatfor3", "goodmorning4"], secs: 57, hands: 5, mid: async (how, g, A) => t.check(how + ": the plate is off, and her car is back where it was", await g(`${A}.out === 4 && Math.hypot(${A}.car.obj.position.x - 6, ${A}.car.obj.position.z - 10.3) < 0.2`)) }),
};
