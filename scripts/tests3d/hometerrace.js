// 4.7 THE TERRACE (3d/js/features/athome/terrace.js, farstreet.js; storymode.html?storymode=1&athome=terrace). Nobody walks: they carry her over to the hedge.
//   five/platz4.js has what is asked of it: one button, nobody, a thumb that never stops, a stick held to one side, all five sizes, once and to its end, no coin
const plays = require("./five/platz4.js");
module.exports = {
  name: "hometerrace", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  run: t => plays(t, { id: "terrace", lines: ["wheresleep", "takeherapiece"], secs: 56, hands: 4 /* the elevator's button, the pen, down there, the plate */, mid: async (how, g, A) => { t.check(how + ": she's at the hedge, with a glass and a plate", await g(`${A}.L.z < -11.5 && ${A}.has === ${A}.glasses[1] && ${A}.takes === 1`)); t.check(how + ": the second half lies on the second cloth", await g(`${A}.far.E.t > ${A}.far.E.at.gives`)); t.check(how + ": nobody stands inside her", await g(`${A}.C.people.every(p => Math.hypot(p.x - ${A}.L.x, p.z - ${A}.L.z) > 0.4)`)); } }),
};
