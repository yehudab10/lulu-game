// Story Mode (3d/js/features/fivemin/): the switch (one button for everybody, and nothing at all when it is off), and chapter 1 from the title to its end with a controller, with a reload on the way.
// What it does is in five/min.js; this file is one share of it, so that no machine plays longer than about four minutes. FIVE=<part> runs one.
module.exports = require("./five/reach.js")(require("./five/min.js")("fivemin", ["off", "play", "reload"]), [], { up: true });
