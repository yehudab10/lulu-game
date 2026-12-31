// 🚚 A TOWN GOES TO THE GRAPHICS CARD BEFORE SHE IS IN IT (ci/ipad-smooth; core/ahead.js):
//   • built ahead (as on the train), its shapes and pictures go over a little a frame, never much at once, and nothing of it is changed or seen
//   • the frame she comes in has next to nothing left to send
//   • one that is dropped half sent leaves nothing on the card, and nothing holds it
const HOOK = () => {
  const P = WebGL2RenderingContext.prototype, S = window.__gl = { now: 0, max: 0, all: 0 }, bd = P.bufferData, ts = P.texSubImage2D, ti = P.texImage2D, ct = P.compressedTexSubImage2D;
  const add = n => { S.now += n || 0; S.all += n || 0; };
  P.bufferData = function (t, d) { add(d && d.byteLength); return bd.apply(this, arguments); };
  P.texSubImage2D = function (...a) { const s = a[a.length - 1]; add(s && s.width ? s.width * s.height * 4 : s && s.byteLength); return ts.apply(this, a); };
  P.texImage2D = function (...a) { const s = a[a.length - 1]; add(s && s.width ? s.width * s.height * 4 : s && s.byteLength); return ti.apply(this, a); };
  P.compressedTexSubImage2D = function (...a) { const s = a[a.length - 1]; add(s && s.byteLength); return ct.apply(this, a); };
};
module.exports = {
  name: "sendahead", fast: false, viewport: { width: 480, height: 270 }, query: "&enable=all&pets=1",
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.page.evaluate(HOOK);
    await t.L(`import("./js/core/ahead.js").then(m => { window.__ah = m; return true; })`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`window.__ah.aheadLeft() === 0`, "what stood at the start has gone over", 120000);
    // built ahead, as the way to Manhattan does it
    const pre = () => t.until(`__lulu3d.ctx.town.prebuildFar("manhattan", 8)`, "Manhattan is built ahead", 120000);
    await pre();
    // (how many it draws of a shape: town/detail.js shortens that by itself about now)
    const mark = `(() => { const T = __lulu3d.ctx.town.debug.S.far.T, L = []; T.root.traverse(o => { if (o.isMesh) L.push([o.name || o.uuid.slice(0, 6), o.visible, o.frustumCulled, o.layers.mask, o.geometry.drawRange.start, o.geometry.drawRange.count > 3, o.children.length, typeof o.onBeforeRender]); }); return JSON.stringify(L); })()`;
    const a = await t.L(mark), n0 = await t.L(`(Object.assign(window.__gl, { all: 0, max: 0, now: 0 }), window.__ah.AHEAD.mb = 0, window.__ah.AHEAD.worst = 0, window.__pg = setInterval(() => 0, 1e9), (function f() { const S = window.__gl; if (S.now > S.max) S.max = S.now; S.now = 0; S.raf = requestAnimationFrame(f); })(), JSON.stringify(window.__ah.AHEAD))`);
    await t.until(`window.__ah.aheadLeft() === 0`, "it has gone over", 120000);
    const w = await t.L(`({ gl: { all: +(window.__gl.all / 1048576).toFixed(1), max: +(window.__gl.max / 1048576).toFixed(1) }, A: window.__ah.AHEAD })`);
    t.check(`Manhattan went over ahead: ${w.A.mb.toFixed(1)} MB`, w.A.mb > 5 && w.gl.all > 5, JSON.stringify(w) + " " + n0);
    t.check(`…a little a frame (the most: ${w.gl.max} MB)`, w.gl.max < 24, JSON.stringify(w));
    const b = await t.L(mark), A = JSON.parse(a), B = JSON.parse(b), odd = B.filter((x, i) => String(x) !== String(A[i])).slice(0, 3);
    t.check(`…and nothing of it was changed (${B.length} parts)`, a === b, JSON.stringify([A.length, odd, A.filter((x, i) => String(x) !== String(B[i])).slice(0, 3)]));
    await t.L(`(cancelAnimationFrame(window.__gl.raf), window.__gl.all = 0, 1)`);
    await g(`(ctx.town.enter({ town: "manhattan" }), true)`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "manhattan"`, "in Manhattan", 60000); await t.frames(3);
    const late = await t.L(`(() => { const S = __lulu3d.ctx.town.debug.S, r = __lulu3d.renderer; let n = 0, un = 0; S.T.root.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of [].concat(o.material)) if (m.map && m.map.image && m.map.version > 0) { n++; if (r.properties.get(m.map).__version === undefined) un++; } }); return { n, un, mb: +(window.__gl.all / 1048576).toFixed(1) }; })()`);
    t.check("not one of its pictures was left for the way in", late.n > 3 && late.un === 0, JSON.stringify(late));
    await t.shot("sendahead-manhattan");
    // (dropped half way: a second one, let go of after a few frames)
    const other = await t.L(`Object.keys(__lulu3d.ctx.town.towns || {}).join()`).catch(() => "");
    await g(`(ctx.town.leave && ctx.town.leave(), true)`).catch(() => { });
    await t.frames(20); await pre(); await t.frames(3);
    const left = await t.L(`(() => { window.__weak = new WeakRef(__lulu3d.ctx.town.debug.S.far.T.root); const n = window.__ah.aheadLeft(); __lulu3d.ctx.town.dropFar(); return [n, window.__ah.aheadLeft()]; })()`);
    t.check("dropped half way: it's no longer sent", left[0] === 1 && left[1] === 0, JSON.stringify([left, other]));
  },
};
