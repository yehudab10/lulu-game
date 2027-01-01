// Story Mode at the wheel, chapter 2: which way (features/fivemin/wayword.js, tests3d/five/way.js). Somebody who does exactly what she's told. She gets there, by the words alone.
const { play } = require("./five/way.js");
module.exports = { name: "fiveway1", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) { for (const k of ["east8", "home"]) if (!process.env.WAY || process.env.WAY.split(",").includes(k)) await play(t, k, "told"); } };
