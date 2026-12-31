// Story Mode: the drive in 4.7 again and again; there's traffic in it, and it's never the same twice: five/stubborn.js.
const L = require("./five/stubborn.js"), one = L("fiverep4", "wrong", 4, { from: "resting", to: "sheresting" }), two = L("fiverep4", "held", 4, { from: "resting", to: "sheresting" });
module.exports = { ...{ ...one, async run(t) { for (let i = 0; i < 4; i++) await (i % 2 ? two : one).run(t); } }, byname: true };
