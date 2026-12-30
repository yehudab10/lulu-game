// Story Mode (3d/js/features/fivemin/), chapter 5: what stays behind in memory. What it does is in five/mem5.js.
const W = { wrote: 1, own: 5 }, W2 = { wrote: 1 };
module.exports = require("./five/mem5.js")("fivemem5", [["trail", { came: "late" }], ["east", { came: "with" }], ["light", {}], ["ride", {}, `(() => { const d = __lulu3d.ctx.scene.getObjectByName("smDay"); let n = 0; if (d) d.traverse(o => { if (o.isSkinnedMesh && o.skeleton.boneTexture) n++; }); return n; })()`], ["row", {}], ["write", {}], ["wrote", W], ["above", W], ["hold", W], ["them", W]]);
