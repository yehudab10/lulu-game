// Story Mode, chapter 4, the closet: a controller (came with). What's checked: five/closet.js.
module.exports = { name: "fivecloset3", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 844, height: 390 }, run: t => require("./five/closet.js")(t, "pad") };
