// 💤 THE BOSS WON'T WAKE UP (features/bossnap, roadmap 115) on a phone held upright: he's asleep, the chair rolls, her hands in his sleeves by finger, what he "said" is on the books, the elevator, he wakes.
module.exports = {
  name: "bossnap", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&corporate=1&careers=1&enable=bossnap,corporate,careers,interiors,town,foot,law,react,phone,storefronts",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) { await require("../lib/bossnap.js").whole(t, { co: "paving", shots: true }); },
};
