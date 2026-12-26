// 👆 The button a finger would press (ci/bugs-touch): is #id on a phone's screen, uncovered, right now? If so it is really pressed there (pointer down + up at its middle).
// Played as a touch screen for the moment and given back as it was. → { on, x, y, over } (over: what lay on it)
module.exports = async function realtap(t, id, frames = 3) {
  const dev = d => t.L(`import("./js/input.js").then(m => { m.input.device = "${d}"; m.input.onDeviceChange("${d}"); return true; })`), was = await t.L(`import("./js/input.js").then(m => m.input.device)`);
  await dev("touch"); await t.frames(10);
  const see = await t.L(`(() => { const b = document.getElementById(${JSON.stringify(id)}); if (!b) return { on: false, why: "no such button" }; const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, e = document.elementFromPoint(x, y); return { on: r.width > 30 && getComputedStyle(b).visibility !== "hidden" && !!e && b.contains(e), x: Math.round(x), y: Math.round(y), over: e && !b.contains(e) ? e.id || e.className : "" }; })()`);
  if (see.on) { await t.page.mouse.move(see.x, see.y); await t.page.mouse.down(); await t.frames(frames); await t.page.mouse.up(); await t.frames(4); }
  await dev(was); return see;
};
