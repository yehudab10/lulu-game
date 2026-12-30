// Story Mode (3d/js/features/fivemin/): 1.2 to 1.4 with a controller, and a reload in the middle of each scene.
// What it does is in five/home.js; this file is one share of it, so that no machine plays longer than about four minutes. FIVE=<part> runs one.
module.exports = require("./five/reach.js")(require("./five/home.js")("fivehome", ["pad", "reload"]));
