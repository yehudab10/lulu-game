// What homelamp.js and homepaper.js (season 2, 1.1 and 1.2: 3d/js/features/athome/lamp.js, paper.js) both need: the page, a finger, how large things are under it, what the machine has to draw, what stays behind in memory.
module.exports = async (t, scene) => {
  const p = t.page, origin = new URL(p.url()).origin, A = "ctx.athome.now", g = c => t.game(c), J = JSON.stringify, cdp = await p.context().newCDPSession(p), K = { p, A, g, J };
  K.open = async (q, ok = "true") => { await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${q}`); await t.until(`window.__lulu3d && __lulu3d.state === "athome" && !!__lulu3d.ctx.athome.now && (N => ${ok})(__lulu3d.ctx.athome.now)`, scene + ": " + q, 150000); await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight / 3) || {}).id === 'scene'", "the loading picture is gone", 30000); await p.evaluate(async () => { window.__talk = await import("/3d/js/features/fivemin/talk.js"); window.__X = await import("/3d/js/features/fivemin/sound.js"); __talk.log.length = 0; const N = __lulu3d.ctx.athome.now; if (N && N.o) N.o.end = null; }); };      // (it stops where it ends, so that one can look at it)
  /** plays on without drawing, till `c` is true (N: the scene) · how many seconds that took, or -1 (with a breath after every step: a line waits for the one before it) */
  K.on = (c, secs = 20, each = "") => g(`(async () => { const N = ${A}; for (let i = 0; i <= ${secs * 60}; i++) { if (${c}) return Math.round(i / 6) / 10; N.update(1 / 60, null); ${each}; await null; await null; await null; } return -1; })()`);
  K.said = () => g("window.__talk.log.map(l => l.id || l)");
  K.touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  K.tap = async (x, y) => { await K.touch("touchStart", x, y); await t.frames(2); await K.touch("touchEnd"); await t.frames(2); };
  /** where a place in the world is on the screen */
  K.px = v => g(`(() => { const N = ${A}, c = N.set.camera, q = ${v}, v = new c.position.constructor(q.x, q.y, q.z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })()`);
  /** how much of the screen a finger can touch to get this thing, really asked, every 4 pixels: [width, height, left, top, right, bottom] of the widest row and the highest column */
  K.reach = id => g(`(() => { const N = ${A}, st = N.still, S = 4; let w = 0, h = 0, x0 = 1e4, y0 = 1e4, x1 = 0, y1 = 0; const col = {}; for (let y = 2; y < innerHeight; y += S) { let row = 0; for (let x = 2; x < innerWidth; x += S) { const q = st.pick(x, y); if (q.T && q.T.id === "${id}") { row++; col[x] = (col[x] || 0) + 1; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } w = Math.max(w, row); } h = Math.max(0, ...Object.values(col)); return [w * S, h * S, x0, y0, x1, y1]; })()`);
  K.size = async (w, h) => { await p.setViewportSize({ width: w, height: h }); await t.frames(4); };
  K.draws = () => g("(r => [r.calls, r.triangles])(ctx.renderer.info.render)");
  /** counts what is made from now on and never thrown away (shapes, pictures) */
  K.count = () => p.evaluate(async () => { Error.stackTraceLimit = 40; const T = await import("three"); for (const [C, name] of [[T.BufferGeometry, "__shapes"], [T.Texture, "__pics"]]) { const P = C.prototype, add = P.addEventListener, live = new Map(), from = new C().id; window[name] = () => [...live.values()].sort(); P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.set(this, `${this.name || this.type || "picture"} ${(this.image && this.image.width) || ""} ${(new Error().stack || "").split("\n").slice(2, 60).map(l => (l.match(/([\w.-]+\.js:\d+)/) || [])[1]).filter(l => l && !/^three/.test(l)).slice(0, 4).join("<")}`); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); }; } });
  K.left = () => p.evaluate(() => [window.__shapes().length, window.__pics().length, Math.round(window.__X.mem() / 1e5) / 10]);
  K.coins = () => p.evaluate(() => Object.keys(localStorage).filter(k => /luluSaveV2/.test(k)).sort().map(k => k + JSON.parse(localStorage.getItem(k)).totalCoins).join());
  /** nobody nearer to the lens than .6 m */
  K.near = "(() => { const c = N.set.camera.position, W = c.constructor; let m = 9; for (const q of [N.L, N.dina || N.d, N.ima]) if (q && q.obj.visible) { let v = true; q.obj.traverseAncestors(a => { v = v && a.visible; }); if (v) m = Math.min(m, c.distanceTo(q.obj.localToWorld(q.world().head.p.clone()))); } return m; })()";
  return K;
};
