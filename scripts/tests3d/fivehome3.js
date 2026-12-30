// Story Mode (3d/js/features/fivemin/): 1.2 to 1.4 with nobody touching anything.
// What it does is in five/home.js; this file is one share of it, so that no machine plays longer than about four minutes. FIVE=<part> runs one.
module.exports = require("./five/reach.js")(require("./five/home.js")("fivehome3", ["idle"]), [], { up: true });
