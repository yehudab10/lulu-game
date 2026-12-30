// Story Mode (3d/js/features/fivemin/), chapter 3: out of a scene by the pause menu, and on again. What it does is in five/leave.js.
const B = "M.on.bag && M.obj.visible && !!M.obj.parent";
module.exports = require("./five/leave.js")("fiveleave", [
  ["cake", {}, "!!M.go", "on her way to the car", 3, "__lulu3d.ctx.five.stage.world.mode !== \"car\" && " + B], ["cake", {}, "!!M.after_", "getting up", 3, "__lulu3d.ctx.five.stage.world.mode !== \"car\" && " + B],
  ["chain", { cake: "four" }, "!!M.after_", "getting up for the bride", 6, B], ["chain", { cake: "four" }, "!!M.go", "on her way to her", 6, B], ["chain", { cake: "four" }, "!M.on.bag", "without her bag", 8, B],
]);
