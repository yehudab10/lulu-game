// Story Mode (3d/js/features/fivemin/), chapter 5: out of a scene by the pause menu, and on again. What it does is in five/leave5.js.
const S = n => `__lulu3d.ctx.five.S.t - __see.log[__see.log.length - 1].t > ${n}`;
module.exports = require("./five/leave5.js")("fiveleave6", [
  ["ride", {}, "N.phase === 'red'", "at the red light"], ["ride", {}, "N.phase === 'go' || N.s > 180", "on the way down"], ["row", {}, S(10), "the straight row"], ["write", {}, S(5), "from above"], ["wrote", { wrote: true }, S(5), "down on the road again"],
]);
