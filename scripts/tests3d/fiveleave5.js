// Story Mode (3d/js/features/fivemin/), chapter 5: out of a scene by the pause menu, and on again. What it does is in five/leave5.js.
const S = n => `__lulu3d.ctx.five.S.t - __see.log[__see.log.length - 1].t > ${n}`;
module.exports = require("./five/leave5.js")("fiveleave5", [
  ["trail", {}, S(4), "on foot, alone"], ["trail", {}, "N.phase === 'push' && N.push.s > 4", "pushing the cart"], ["east", {}, S(12), "going down the street"], ["light", {}, S(9), "on Avenue K"], ["light", {}, "N.duck", "the two of them ducking"],
]);
