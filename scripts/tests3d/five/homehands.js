// A thumb on everything there is, without knowing which scene it's in (homewhole.js, "hands"): the hand's button when there's one; otherwise taps and wipes across the picture, one place after the other; now and then a few steps with the stick. → hands(id): one go
module.exports = t => {
  const p = t.page; let n = 0; const at = [[0.62, 0.42], [0.5, 0.66], [0.3, 0.5], [0.76, 0.3], [0.5, 0.5], [0.22, 0.72], [0.82, 0.62], [0.45, 0.28]];
  return async id => {
    const b = await p.evaluate(() => { const e = document.getElementById("tx_smHere"); if (!e || !e.checkVisibility() || +getComputedStyle(e).opacity < 0.5) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); const v = p.viewportSize(), i = n++ % at.length, x = at[i][0] * v.width, y = at[i][1] * v.height;
    if (b) { await p.touchscreen.tap(...b); return t.frames(6); }
    if (n % 5 === 4 && await t.L("__lulu3d.state === 'smHere'")) { await t.stick(i % 2 ? 0.7 : -0.5, -0.8); await t.frames(14); await t.stick(0, 0); return t.frames(4); }
    if (n % 3) { await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k < 6; k++) { await p.mouse.move(x + (n % 2 ? -1 : 1) * k * v.width * 0.07, y - k * 6); await t.frames(1); } await p.mouse.up(); } else await p.touchscreen.tap(x, y); await t.frames(8);
  };
};
