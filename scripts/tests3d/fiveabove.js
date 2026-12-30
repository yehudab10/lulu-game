// Story Mode, chapter 5, from above: a thumb, upright. What's checked: five/aloft.js.
module.exports = { name: "fiveabove", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, run: t => require("./five/aloft.js")(t, "thumb", "above") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
