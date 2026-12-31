// Story Mode, season two, the third chapter: what stands behind the pause menu is the picture she was just looking at, in every one of its scenes (what's measured: fivepause.js).
const at = { hmlunch: 6, hmboard: 20, hmeight: 5, hmsecond: 6, hmcards: 8, hmcorner: 8, hmway: 22, hmmail: 6, hmgold: 14, hmdinner: 20, hmnapkin: 6, hmthursday: 24 };
module.exports = require("./fivepause.js").make("fivepause2", Object.entries(at).map(([id, s]) => [9, id, id, s, "", id === "hmway" ? 1.5 : 0.3, 0.06]));
