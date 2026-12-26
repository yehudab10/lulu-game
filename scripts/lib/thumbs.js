// 👍 A phone's thumbs (ci/bugs-touch): what of `sel` lies on the stick or on one of her buttons, at each size? The page is played as a touch screen meanwhile and
// given back as it was. o.fill = words to try it with (the longest one of its kind). → [{ size, n: buttons seen, hit: ["what on which"] }]
const SIZES = [[844, 390], [667, 375], [390, 844], [375, 667]];
module.exports = async function thumbs(t, sel, o = {}) {
  const dev = d => t.L(`import("./js/input.js").then(m => { m.input.device = "${d}"; m.input.onDeviceChange("${d}"); return true; })`), was = await t.L(`import("./js/input.js").then(m => m.input.device)`), v0 = t.page.viewportSize(), out = [];
  for (const [width, height] of o.sizes || SIZES) {
    await t.page.setViewportSize({ width, height }); await dev("touch"); await t.frames(14);
    out.push(await t.L(`(() => { const S = ${JSON.stringify([].concat(sel))}, fill = ${JSON.stringify(o.fill || null)}, hit = [], B = [...document.querySelectorAll("#stickBase, #touch .tbtn, #touchExtra button")].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== "hidden").map(e => [e.id, e.getBoundingClientRect()]);
      for (const s of S) for (const e of document.querySelectorAll(s)) { const old = e.innerHTML; if (fill) e.innerHTML = fill; const r = e.getBoundingClientRect(); if (fill) e.innerHTML = old; if (!r.width) continue; for (const [id, b] of B) if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 3 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 3) hit.push(s + " on " + id); }
      return { size: innerWidth + "×" + innerHeight, n: B.length, hit }; })()`));
  }
  await dev(was); await t.page.setViewportSize(v0); await t.frames(8);
  return out;
};
