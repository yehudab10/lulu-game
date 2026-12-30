// Story Mode (3d/js/features/fivemin/): 2.2, the kitchen, and 2.5, the dish.
// What it does is in five/two.js; this file is one share of it, so that no machine plays longer than about four minutes. FIVE=<part> runs one.
module.exports = require("./five/reach.js")(require("./five/two.js")("fivetwo", ["pad", "touch", "idle", "dish", "rolls", "past"]), [], { up: true });
