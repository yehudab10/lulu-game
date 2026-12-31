// WHAT ONE FRAME ASKS OF THE GRAPHICS CARD, counted, not timed (a software chip is slow at other things than a phone): page.addInitScript(HOOK) before the game, then window.__fp:
//   on = true · tag = () => "where she is" · frames = [{ f, ms (the page's own work), prog (shaders built), first (drawn for the first time into this kind of target: a phone's driver finishes them only then),
//   wait (ms waiting for a shader), tex / buf (MB sent), rt (MB of new targets), d (draws), tag, names }]
module.exports.HOOK = () => {
  const Z = () => ({ prog: 0, wait: 0, waitN: 0, fresh: 0, tex: 0, texN: 0, buf: 0, bufN: 0, rt: 0, up: 0, d: 0, names: [] });
  const FP = window.__fp = { frames: [], cur: Z(), log: [], on: false, tag: () => "" }, now = performance.now.bind(performance);
  const size = a => { for (const x of a) { if (x && x.byteLength != null) return x.byteLength; if (x && (x.width || x.videoWidth)) return (x.width || x.videoWidth) * (x.height || x.videoHeight) * 4; } return 0; };
  const P = WebGL2RenderingContext.prototype, wrap = (f, fn) => { const o = P[f]; if (o) P[f] = function (...a) { const t = now(), r = o.apply(this, a); fn(a, FP.cur, now() - t, this); return r; }; };
  wrap("linkProgram", (a, c) => { c.prog++; });
  for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getActiveUniform", "getActiveAttrib", "getUniformLocation"]) wrap(f, (a, c, ms) => { c.wait += ms; if (ms > 2) c.waitN++; });
  for (const f of ["texImage2D", "texSubImage2D", "compressedTexImage2D", "compressedTexSubImage2D", "texImage3D", "texSubImage3D"]) wrap(f, (a, c, ms) => { const b = size(a); if (b) { c.tex += b; c.texN++; c.up += ms; if (FP.on && b > 60000) c.names.push("tex " + (b / 1048576).toFixed(2) + (FP.who ? " " + (new Error().stack.match(/\/3d\/js\/[^ )]*/g) || []).slice(0, 4).map(x => x.split("/3d/js/")[1]).join(" < ") : "")); } });
  for (const f of ["bufferData", "bufferSubData"]) wrap(f, (a, c, ms) => { const b = size(a); c.buf += b; c.bufN++; c.up += ms; });
  wrap("renderbufferStorageMultisample", (a, c) => { c.rt += a[1] * a[3] * a[4] * 4; }); wrap("renderbufferStorage", (a, c) => { c.rt += a[2] * a[3] * 4; });
  let prog = 0; const seen = new Map(); let ids = 0; wrap("useProgram", a => { prog = a[0]; });
  // a program that draws for the first time into this kind of target: the graphics card builds it (again) then
  const first = (a, c, ms) => { c.d++; if (!prog) return; const r = window.__lulu3d && __lulu3d.renderer, t = r && r.getRenderTarget(), k = t ? "rt" + t.texture.type + "/" + t.samples : "canvas"; let s = seen.get(prog); if (!s) seen.set(prog, s = new Set()); if (!s.has(k)) { s.add(k); c.fresh++; c.up += ms; if (FP.on) { let n = "?"; const q = r && r.info.programs.find(p => p.program === prog); if (q) n = q.name || q.type; c.names.push("first " + n + ">" + k); } } };
  for (const f of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) wrap(f, first);
  const ge = P.getExtension; P.getExtension = function (n) { const x = ge.apply(this, arguments); if (n === "WEBGL_multi_draw" && x && !x.__fp) { x.__fp = 1; for (const f of ["multiDrawElementsWEBGL", "multiDrawArraysWEBGL"]) { const o = x[f]; x[f] = function (...a) { const t = now(), r = o.apply(this, a); first(a, FP.cur, now() - t); return r; }; } } return x; };
  const raf = window.requestAnimationFrame.bind(window); let lastEnd = 0;
  window.requestAnimationFrame = cb => raf(ts => { const between = FP.cur; FP.cur = Z(); { const r = window.__lulu3d && __lulu3d.renderer, P = r && r.info.programs, L = FP.frames[FP.frames.length - 1]; if (P) { if (FP.on && L && FP.P) for (const q of P) if (!FP.P.has(q)) L.names.push("built " + (q.name || q.type)); if (P.length !== FP.n || !FP.P) { FP.P = new Set(P); FP.n = P.length; } } } const t0 = now(); try { cb(ts); } finally { const L = window.__lulu3d, ms = now() - t0, c = FP.cur; if (FP.on && L && L.frames !== FP.last) { FP.last = L.frames; for (const k of ["prog", "tex", "buf", "rt", "fresh"]) c[k] += between[k]; let tag = ""; try { tag = FP.tag(); } catch (e) { tag = "!" + e.message; } FP.frames.push({ f: L.frames, ms: +ms.toFixed(1), gap: +(t0 - lastEnd).toFixed(1), prog: c.prog, first: c.fresh, wait: +c.wait.toFixed(1), up: +c.up.toFixed(1), tex: +(c.tex / 1048576).toFixed(2), buf: +(c.buf / 1048576).toFixed(2), rt: +(c.rt / 1048576).toFixed(1), d: c.d, tag, names: c.names }); } lastEnd = now(); } });
};
/** A line for the log. */
module.exports.line = (f, at = 0) => `${String(f.f - at).padStart(6)} ${f.tag.padEnd(28)} js ${String(f.ms).padStart(6)} · built ${f.prog} first ${f.first} wait ${f.wait} · tex ${f.tex} buf ${f.buf} rt ${f.rt} · draws ${f.d}`;
/** The frames that ask for something. */
module.exports.busy = f => f.prog > 0 || f.first > 0 || f.tex > 0.05 || f.buf > 0.3 || f.rt > 0.1;
