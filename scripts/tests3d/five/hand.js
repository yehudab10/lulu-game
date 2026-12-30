// The hand on a thing in the picture (features/fivemin/choice.js › spots): a finger can only tap what's there. On the narrowest phone upright, on one held sideways: it's there from the first moment, nothing lies over it, and it's drawn (no emoji); and as soon as the picture stands, what it's on is in the picture, too.
module.exports = async (t, id, what) => {
  const was = t.page.viewportSize();
  for (const [w, h] of [[360, 844], [844, 390]]) {
    await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.until("window.__C.ready()", `${what}: asked`, 20000);
    const r = JSON.parse(await t.page.evaluate(id => { const b = document.querySelector(`#smAsk [data-id="${id}"]`); if (!b || !b.checkVisibility()) return '{"no":"not in the picture"}'; const q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, on = document.elementFromPoint(x, y);
      return JSON.stringify({ x: Math.round(x), y: Math.round(y), w: Math.round(q.width), top: !!on && b.contains(on), drawn: !!b.querySelector("svg.ic-hand"), text: b.textContent }); }, id));
    t.check(`${what}, ${w} × ${h}: the hand is there to be tapped, and drawn`, !r.no && r.top && r.drawn && !r.text && r.w >= 44 && r.x - r.w / 2 >= 0 && r.x + r.w / 2 <= w, JSON.stringify(r));
    await t.until(`Math.abs(window.__C.across("${id}")) < 0.93`, `${what}, ${w} × ${h}: and the thing it's on is in the picture`, 2000);
  }
  await t.page.setViewportSize(was); await t.frames(6);
};
