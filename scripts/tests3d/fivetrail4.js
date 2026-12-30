// Story Mode, chapter 5, the cart: 5.3 and 5.4, sideways, nobody touches anything. What's checked: five/trail.js.
module.exports = { name: "fivetrail4", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 844, height: 390 }, run: t => require("./five/trail.js")(t, { from: "light", idle: true }) };
