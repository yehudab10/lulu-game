// How long a frame takes in the car against the walk outside (roadmap 87's bar: no slower). A test file for smoke3d's harness, not in the
// suite: SUBWAY_PERF=1 [SW_TIER=low|medium] SMOKE3D_ONLY=subwayperf node scripts/smoke3d.js → 4 alternated pairs (the street by the
// station · the car, sitting · the car, standing · from outside), medians of 14 full-size frames each, the card's work waited for.
module.exports = { frames: n => `(() => { const L = window.__lulu3d, gl = L.ctx.renderer.getContext(), px = new Uint8Array(4), a = [];
  for (let i = 0; i < ${n} + 3; i++) { const t0 = performance.now(); L.realFrame(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i > 2) a.push(performance.now() - t0); L.afterShot && L.afterShot(); }
  a.sort((x, y) => x - y); return +a[a.length >> 1].toFixed(1); })()` };
