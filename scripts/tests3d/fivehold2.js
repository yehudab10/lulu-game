// Story Mode, chapter 5, hold it still: a thumb, upright (let go, and fetched it back). What's checked: five/hold.js.
module.exports = { name: "fivehold2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, run: t => require("./five/hold.js")(t, "thumb") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
