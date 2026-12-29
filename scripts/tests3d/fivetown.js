// Story Mode (3d/js/features/fivemin/): 2.1, the town goes out: driven, with the switch, and a reload in the kitchen after it.
// What it does is in five/town.js; this file is one share of it, so that no machine plays longer than about four minutes. FIVE=<part> runs one.
module.exports = require("./five/town.js")("fivetown", ["drive", "play", "reload"]);
