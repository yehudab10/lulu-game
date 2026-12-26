// ☝️ A game played with the finger on the picture (ci/bugs-touch): the walking stick's touch zone (the lower left 45 × 60 %, unseen) must not be there. Played as a touch
// screen for the look and given back as it was. → true when a finger set down anywhere in it reaches the picture
module.exports = async function nostick(t) {
  const dev = d => t.L(`import("./js/input.js").then(m => { m.input.device = "${d}"; m.input.onDeviceChange("${d}"); return true; })`), was = await t.L(`import("./js/input.js").then(m => m.input.device)`);
  await dev("touch"); await t.frames(6);
  const ok = await t.L(`(() => { const z = document.getElementById("stickZone"); return !z.offsetWidth || getComputedStyle(z).visibility === "hidden"; })()`);
  await dev(was); await t.frames(3); return ok;
};
