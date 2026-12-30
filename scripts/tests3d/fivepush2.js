// Story Mode, chapter 5, pushing the cart: nobody does anything. What's checked: five/push.js.
module.exports = { name: "fivepush2", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, run: t => require("./five/push.js")(t, "idle") };

// …and whatever one has to tap is on every phone (five/reach.js).
module.exports = require("./five/reach.js")(module.exports);
