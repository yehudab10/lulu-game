// What the "a finger can get out" tests of Israel's streets share (waysoutjlm, waysouttlv): a real finger, and a street scene left by it.
module.exports = async t => {
  const g = t.game, cdp = await t.page.context().newCDPSession(t.page), K = {};
  const finger = K.finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y]) => ({ x: Math.round(x), y: Math.round(y), id: 1 })) });
  const rect = K.rect = id => t.L(`(() => { const e = document.getElementById("${id}"); if (!e || !e.offsetWidth) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, w: Math.round(b.width), top: !!h && (h === e || e.contains(h)), over: h && (h.id || h.className), in: b.x >= 0 && b.y >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, says: e.textContent }; })()`);
  const SIZES = [["upright", 390, 844], ["sideways", 844, 390]];
  K.touch = async () => { await finger("touchStart", [[180, 220]]); await finger("touchEnd", []); await t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`); await t.frames(4); };
  /** The same scene twice, once each way up: start() it, wait for on, leave it by how() (a finger), and she's walking again. */
  K.leaves = async (what, start, on, how) => {
    for (const [n, w, h] of SIZES) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(6); await K.touch(); await start(); if (!await t.until(on, `${what}, ${n}: begun`, 20000)) continue; await t.frames(24); await t.shot(`waysout-${what.replace(/\W+/g, "-")}-${n}`);
      await how(n); t.check(`${what}, ${n}: out by a finger, walking again`, await t.until(`!(${on}) && __lulu3d.ctx.foot.phase === "walk"`, `${what}, ${n}: out`, 8000)); await t.frames(10);
    }
  };
  /** Its own button: on the screen, nothing over it, pressed. `last` = still there after the scene? it must go with it. */
  K.button = (what, id, says) => async n => { const b = await rect(id); t.check(`${what}, ${n}: a button for a finger, nothing over it`, !!b && b.in && b.top && b.w >= 40 && says.test(b.says), JSON.stringify(b)); if (!b) return; await finger("touchStart", [[b.x, b.y]]); await t.frames(3); await finger("touchEnd", []); await t.frames(12); t.check(`${what}, ${n}: the button goes with the scene`, !await rect(id)); };
  /** Walking off: the thumb pushes the stick. */
  K.walk = async () => { const b = await t.L(`(() => { const e = document.querySelector("#stickBase"), b = e && e.offsetWidth ? e.getBoundingClientRect() : null; return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; })()`); t.check("the stick is on the screen", !!b); if (!b) return; await finger("touchStart", [b]); await finger("touchMove", [[b[0] + 4, b[1] + 48]]); await t.frames(30); await finger("touchEnd", []); };
  /** A tap in the middle of the picture. */
  K.tap = async () => { const [w, h] = await t.L(`[innerWidth, innerHeight]`); await finger("touchStart", [[w * 0.5, h * 0.4]]); await t.frames(2); await finger("touchEnd", []); };
  return K;
};
