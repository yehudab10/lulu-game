// Story Mode at the wheel, chapters 2 and 3: which way (features/fivemin/wayword.js, tests3d/five/way.js). Somebody who takes every corner wrong once, and then does what she's told. She gets there, by the words alone.
const { play } = require("./five/way.js");
module.exports = { name: "fiveway5", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) { for (const k of ["parkway", "spot", "alone", "cake"]) if (!process.env.WAY || process.env.WAY.split(",").includes(k)) await play(t, k, "wrong"); } };
