// Story Mode: the coat with a ✋ at every sign, and with nobody touching anything. In the car the ✋ is no pedal, so the car drives off by itself as it would for nobody: late (about three minutes), but never for good. five/slow.js, "hold" and "hand" (= hers hang down).
const slow = require("./five/slow.js"), to = { from: "coat", to: "coat", ends: true, most: 330 }, A = slow("fivecoat", 3, ["hold"], to), B = slow("fivecoat", 3, ["hand"], to);
module.exports = { ...A, async run(t) { await A.run(t); await B.run(t); } };
