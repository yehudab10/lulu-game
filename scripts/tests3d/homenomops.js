// 4.8 NO MOPS (3d/js/features/athome/nomops.js; storymode.html?storymode=1&athome=nomops). Not a word, no mops, and her arms are as long as a couch.
//   five/platz4.js has what is asked of it: one button, nobody, a thumb that never stops, a stick held to one side, all five sizes, once and to its end, no coin
const plays = require("./five/platz4.js");
module.exports = {
  name: "homenomops", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  run: t => plays(t, { id: "nomops", lines: [], secs: 37, hands: 3, mid: async (how, g, A) => t.check(how + ": her arms are out, and the light in the gray car is on", await g(`!!${A}.arms && ${A}.far.star.visible && ${A}.far.E.lamp === 1`)) }),
};
