// Story Mode, season 2, chapter 2: somebody slow at the table, who knows what she wants. five/table.js.
module.exports = require("./five/table.js")("fivetable", [
  { n: "a tap every 8 s", how: "tap", gap: 8, from: 10 },
  { n: "a tap every 12 s", how: "tap", gap: 12, from: 10, hers: 2 },
  { n: "a tap every 20 s", how: "tap", gap: 20, from: 10, hers: 1 },
  { n: "a tap every 30 s", how: "tap", gap: 30, from: 10, hers: 1 },
  { n: "somebody pulled over every 20 s", how: "pull", gap: 20, from: 10 },
  { n: "somebody pulled over every 40 s", how: "pull", gap: 40, from: 30, hers: 1 },
  { n: "Ima had begun, then every 25 s", how: "pull", gap: 25, from: 63, ima: true, hers: 1 },
]);
