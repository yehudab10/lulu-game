// WHO ASKED THE GRAPHICS CARD FOR IT (beside frameprobe.js, which counts): page.evaluate(WHO) after the game is up, window.__press = the frame it counts from.
/** Who it was: every program built or drawn for the first time from now on, with the thing it belongs to, who asked, and the program most like it. */
module.exports.WHO = () => {
  Error.stackTraceLimit = 40; const r = __lulu3d.renderer, gl = r.getContext(), P = WebGL2RenderingContext.prototype, W = window.__who = [], path = o => { const a = []; for (; o && a.length < 4; o = o.parent) if (o.name) a.push(o.name); return a.reverse().join("/") || "?"; };
  let now = null; const rb = r.renderBufferDirect; r.renderBufferDirect = function (c, s, g, m, o, gr) { now = o; try { return rb.call(this, c, s, g, m, o, gr); } finally { now = null; } };
  let cur = null; const drawn = new Set();
  const like = p => { const x = p.cacheKey.split(","), T = r.info.programs.filter(q => q !== p && q.name === p.name); return (T.length ? T : r.info.programs.filter(q => q !== p)).map(q => { const y = q.cacheKey.split(","); return x.map((v, i) => (v === y[i] ? null : i + ":" + String(y[i]).slice(0, 14) + ">" + v.slice(0, 14))).filter(Boolean); }).sort((a, b) => a.length - b.length)[0].slice(0, 5).join(" "); };
  const up = P.useProgram; P.useProgram = function (p) { cur = p; return up.call(this, p); };
  const lp = P.linkProgram; P.linkProgram = function (p) { const e = { f: __lulu3d.frames, k: "built", p, kit: /(roomkit|worldkit|ahead|rehearse)\.js/.test(new Error().stack), by: new Error().stack.split("\n").filter(l => /\/js\//.test(l)).slice(0, 4).map(l => l.trim().replace(/^.*\/js\//, "").replace(/\)$/, "")).join(" < "), o: now && path(now) }; W.push(e); return lp.call(this, p); };
  // (frameprobe.js counts what is drawn for the first time; this says what it was, and whether a kit did it on purpose)
  const kit = () => /(roomkit|worldkit|ahead|rehearse)\.js/.test(new Error().stack), C = () => window.__fp.cur;
  for (const f of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) { const o = P[f]; P[f] = function (...a) { const n = C().fresh, q = o.apply(this, a); drawn.add(cur); if (C().fresh > n && window.__press) W.push({ f: __lulu3d.frames, k: "first", p: cur, kit: kit(), o: now ? path(now) : "?" }); return q; }; }
  /** Built, but never drawn yet: with whom they belong to. */
  window.__undrawn = () => { const by = new Map(); __lulu3d.ctx.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) { const q = r.properties.get(m).programs; if (q) for (const x of q.values()) if (!by.has(x.program)) by.set(x.program, path(o)); } }); return r.info.programs.filter(p => !drawn.has(p.program)).map(p => `${p.name || p.type} · ${by.get(p.program) || "?"} · ${like(p)}`); };
  /** Nobody gave it a name: what its shader is fed with says enough. */
  const tell = p => { try { const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); return "? (" + Array.from({ length: n }, (_, i) => gl.getActiveUniform(p, i).name).filter(x => !/Matrix|^fog|^camera/.test(x)).slice(0, 8).join(" ") + ")"; } catch (e) { return "?"; } };
  window.__whoList = at => { const by = new Map(); __lulu3d.ctx.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) { const q = r.properties.get(m).programs; if (q) for (const x of q.values()) if (!by.has(x.program)) by.set(x.program, path(o)); } });
    return W.filter(e => e.f >= at).map(e => { const p = r.info.programs.find(x => x.program === e.p); return `${e.f - at} ${e.kit ? "(kit) " : ""}${e.k} ${p ? p.name || p.type : "gone"} · ${(e.o !== "?" && e.o) || by.get(e.p) || tell(e.p)} · ${e.by || ""} · ${p ? like(p) : ""}`; }); };
};
/** The lines from that frame on, and the ones that belong to what she sees. (features/interiors/roomkit.js asks for the shaders of the ROOMS from the start on, one every few
 *  frames, beside the game, and draws them only while nobody would see a long frame: "(kit)") */
module.exports.look = async page => {
  const all = await page.evaluate(() => window.__whoList(window.__press)), mine = all.filter(w => !/^\d+ \(kit\) /.test(w)), of = k => mine.filter(w => w.split(" ")[1] === k), say = L => L.map(w => w.split(" · ").slice(0, 2).join(" ")).join(", ").slice(0, 1500);
  return { all, kit: all.length - mine.length, built: of("built"), first: of("first"), say };
};
