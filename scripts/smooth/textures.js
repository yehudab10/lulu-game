// Every texture on the graphics card over N MB, and who made it: node scripts/smooth/textures.js <place> [tier] [minMB] [query]
//   places: highway midwood manhattan coney room.  A canvas knows the file that made it; render targets are named by size + format.
const L = require("../looktest/lib.js");
const HOOK = () => {
  const ce = document.createElement; document.createElement = function (n) { const e = ce.apply(document, arguments); if (String(n).toLowerCase() === "canvas") e.__by = (new Error().stack || "").split("\n").filter(l => /3d\/js/.test(l)).map(l => (l.match(/3d\/js\/([^?:)]+)[^:)]*:(\d+)/) || []).slice(1).join(":")).slice(0, 4).join(" < "); return e; };
  const P = WebGL2RenderingContext.prototype, M = window.__mem = { tex: new Map(), buf: new Map() }, bind = new Map(); let unit = 0; const at = P.activeTexture, bt = P.bindTexture;
  P.activeTexture = function (u) { unit = u; return at.call(this, u); }; P.bindTexture = function (t, x) { bind.set(unit + ":" + t, x); return bt.call(this, t, x); };
  const T = t => bind.get(unit + ":" + (t >= 0x8515 && t <= 0x851a ? 0x8513 : t)), BPP = f => ({ 0x881a: 8, 0x8814: 16, 0x8229: 1, 0x822b: 2, 0x881b: 6, 0x9279: 1, 0x9278: 1, 0x83f3: 1, 0x8c4f: 1, 0x93b0: 1, 0x93d0: 1, 0x8e8c: 1, 0x8e8d: 1 }[f] || 4);
  const set = (t, f, w, h, mip, src) => { const x = T(t); if (x) M.tex.set(x, { b: w * h * BPP(f) * (t === 0x8513 ? 6 : 1) * (mip ? 1.333 : 1), w, h, f: f.toString(16), by: src && (src.__by || src.src || src.constructor.name) }); };
  const st = P.texStorage2D; P.texStorage2D = function (t, l, f, w, h) { set(t, f, w, h, l > 1); return st.apply(this, arguments); };
  const ti = P.texImage2D; P.texImage2D = function (...a) { if (a[1] === 0) { const s = a[a.length - 1], w = a.length > 6 ? a[3] : s && s.width, h = a.length > 6 ? a[4] : s && s.height; if (w) set(a[0], a[2], w, h, false, s && s.width ? s : null); } return ti.apply(this, a); };
  const ts = P.texSubImage2D; P.texSubImage2D = function (...a) { const s = a[a.length - 1], m = M.tex.get(T(a[0])); if (m && s && s.width) m.by = s.__by || s.src || s.constructor.name; return ts.apply(this, a); };
  const dt = P.deleteTexture; P.deleteTexture = function (x) { M.tex.delete(x); return dt.call(this, x); };
  const bb = P.bindBuffer, bd = P.bufferData, db = P.deleteBuffer; const cur = {}; P.bindBuffer = function (t, x) { cur[t] = x; return bb.call(this, t, x); }; P.bufferData = function (t, d) { M.buf.set(cur[t], typeof d === "number" ? d : d.byteLength); return bd.apply(this, arguments); }; P.deleteBuffer = function (x) { M.buf.delete(x); return db.call(this, x); };
};
exports.HOOK = HOOK;
exports.open = async (o = {}) => { const pw = require("playwright"), launch = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async a => { const b = await launch(a), n = b.newContext.bind(b); b.newContext = async c => { const x = await n(c); await x.addInitScript(HOOK); return x; }; return b; }; try { return await L.open(o); } finally { pw.chromium.launch = launch; } };
exports.list = (s, min = 4) => s.L(`(() => { const M = window.__mem, sum = m => [...m.values()].reduce((a, x) => a + (x.b || x || 0), 0) / 1048576; return { tex: +sum(M.tex).toFixed(1), n: M.tex.size, buf: +sum(M.buf).toFixed(1), info: Object.assign({}, __lulu3d.renderer.info.memory), big: [...M.tex.values()].filter(x => x.b > ${min} * 1048576).sort((a, b) => b.b - a.b).map(x => (x.b / 1048576).toFixed(1) + " MB " + x.w + "x" + x.h + " 0x" + x.f + " " + (x.by || "(render target / data)")) }; })()`);
/** Into a town by id (the debug door every town has). */
exports.town = async (s, id) => { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(5); await s.g(`(ctx.town.load("${id}"), true)`); await s.until(`__lulu3d.ctx.town.loaded("${id}")`, id + " models", 240000); await s.g(`ctx.town.enter({ town: "${id}", speed: 0 })`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "into " + id); await s.frames(40); };
/** On foot of the bow-tie: the car stopped in the square. */
exports.timessq = async s => { await s.L(`import("/3d/js/features/timessq/layout.js").then(m => { window.__tq = m; })`); await s.g(`(() => { const o = ctx.manhattan.origin, q = window.__tq; ctx.car.place(o.x + q.CROSS.x, o.z + q.CROSS.z + 12, 0); ctx.car.vx = ctx.car.vz = 0; return 1; })()`); await s.frames(40); };
if (require.main === module) (async () => {
  const [place = "midwood", tier = "medium", min = "4", q = ""] = process.argv.slice(2), s = await exports.open({ query: q, enable: process.env.ENABLE || "all", quality: tier, viewport: { width: 844, height: 390 }, scale: 1 });
  if (place === "highway") { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(60); }
  else if (place === "room") { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(5); await s.g(`(ctx.interiors.bar.enter(), true)`); await s.frames(60); }
  else await exports.town(s, place === "timessq" ? "manhattan" : place);
  if (place === "timessq") { await exports.timessq(s); }
  if (await s.L(`!!(__lulu3d.ctx.town.debug.S.T && __lulu3d.ctx.town.debug.S.T.sheet)`).catch(() => false)) await s.until(`__lulu3d.ctx.town.debug.S.T.sheet.state !== "packing"`, "sheet");
  await s.frames(10); const r = await exports.list(s, +min), big = r.big; delete r.big; console.log(place, tier, q, JSON.stringify(r) + "\n  " + big.join("\n  ")); if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 3)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
