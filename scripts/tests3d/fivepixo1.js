// The three scenes, by everybody who doesn't play the way one should (only on this branch).
const O = { from: "above", to: "them" };
module.exports = require("./five/stubborn.js").list("fivepixo1", [["middle", 5, O], ["same", 5, O], ["held", 5, { ...O, dev: "pad" }], ["wrong", 5, O], ["strokes", 5, O]]);
