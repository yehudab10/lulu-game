// Story Mode, chapter 4, the hall of windows: a controller: she knocks, turns round, and comes back (came back). What's checked: five/windows.js.
module.exports = { name: "fivewindows2", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, run: t => require("./five/windows.js")(t, "knock") };
