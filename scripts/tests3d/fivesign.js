// Story Mode: SHE PRESSES THE ✋ WHEREVER A SIGN COMES UP, ALSO WHERE THE STICK IS MEANT. The ✋ that nobody asked for set the clock for the help back, the sign came again a moment later, and so on for good (1.5 at the crate, the street with the two doors in 2.4). five/slow.js, "hold".
const slow = require("./five/slow.js"), A = slow("fivesign", 1, ["hold"], { from: "garage", to: "garage", ends: true }), B = slow("fivesign", 2, ["hold"], { from: "doors", to: "fraidy", ends: true });
module.exports = { ...A, async run(t) { await A.run(t); await B.run(t); } };
