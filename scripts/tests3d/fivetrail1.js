// Story Mode, chapter 5, the cart: 5.1 and 5.2, a thumb, upright. What's checked: five/trail.js.
module.exports = { name: "fivetrail1", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, run: t => require("./five/trail.js")(t, { from: "trail" }) };
