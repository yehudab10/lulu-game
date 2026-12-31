// Story Mode: people who don't play the way one should. What they do, and what's measured: five/stubborn.js.
// KNOWN RED (2026-12-31), not a new bug: 2.3 (puddledry) takes about 180 s here, the limit is 165. Whoever turned the wrong way first comes to East 8th behind the street sweeper and stays behind it for the whole block; the lines go on meanwhile. Left as it is on purpose.
module.exports = { ...require("./five/stubborn.js").list("fiveodd52", [["held", 2, { dev: "pad" }]]), byname: true };
