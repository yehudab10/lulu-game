// Story Mode, chapter 5, hold it still: a controller, to the end (five minutes). What's checked: five/hold.js.
module.exports = { name: "fivehold3", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 844, height: 390 }, run: t => require("./five/hold.js")(t, "pad") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
