// Season 2, chapter 4: the wrong way. See five/ten.js and five/stubborn.js.
module.exports = { ...require("./five/ten.js").list("hometen5", [["wrong", 10], ["wrong", 10, { dev: "pad" }]]), byname: true };
