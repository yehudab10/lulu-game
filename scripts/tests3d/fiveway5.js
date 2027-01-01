// Story Mode at the wheel, chapter 3: which way (features/fivemin/wayword.js, tests3d/five/way.js). Round the block for a spot, with Mirel and alone, and home with the cake: somebody who does what she's told.
const { play } = require("./five/way.js");
module.exports = { name: "fiveway5", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) { for (const k of ["spot", "alone", "cake"]) if (!process.env.WAY || process.env.WAY.split(",").includes(k)) await play(t, k, "told"); } };
