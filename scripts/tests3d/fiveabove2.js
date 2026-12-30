// Story Mode, chapter 5, from above: a controller. What's checked: five/aloft.js.
module.exports = { name: "fiveabove2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 844, height: 390 }, run: t => require("./five/aloft.js")(t, "pad", "above") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
