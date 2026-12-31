// Season 2, chapter 5: the wrong way. See five/ten.js and five/stubborn.js.
module.exports = { ...require("./five/ten.js").list("homehall5", [["wrong", 11], ["wrong", 11, { dev: "pad" }]]), byname: true };
