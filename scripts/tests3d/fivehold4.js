// Story Mode, chapter 5, hold it still: a controller whose stick is never let go. What's checked: five/hold.js.
module.exports = { name: "fivehold4", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 844, height: 390 }, run: t => require("./five/hold.js")(t, "away") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
