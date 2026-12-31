// Story Mode, chapter 5, the three panes: a controller. What's checked: five/aloft.js.
module.exports = { name: "fivethem2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 844, height: 390 }, run: t => require("./five/aloft.js")(t, "pad", "them") };
