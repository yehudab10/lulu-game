// ▶ PLAY WITHOUT A WAIT (ci/ipad-smooth): counted, not timed. What the first seconds of the game need is on the graphics card while the title stands there
// (features/interiors/worldkit.js, core/ahead.js): from the press on, no shader is built and none is drawn for the first time.  PLAYFIRST=print: every frame that asks for something
const { HOOK, line, busy } = require("../lib/frameprobe.js");
/** Who it was: every program built or drawn for the first time from now on, with the thing it belongs to, who asked, and the program most like it. */
const WHO = () => {
  const r = __lulu3d.renderer, gl = r.getContext(), P = WebGL2RenderingContext.prototype, W = window.__who = [], path = o => { const a = []; for (; o && a.length < 4; o = o.parent) if (o.name) a.push(o.name); return a.reverse().join("/") || "?"; };
  let now = null; const rb = r.renderBufferDirect; r.renderBufferDirect = function (c, s, g, m, o, gr) { now = o; try { return rb.call(this, c, s, g, m, o, gr); } finally { now = null; } };
  const drawn = new WeakSet(), had = new Set(r.info.programs.map(p => p.program)); let cur = null, open = true;
  const like = p => { const x = p.cacheKey.split(","); return r.info.programs.filter(q => q !== p).map(q => { const y = q.cacheKey.split(","); return x.map((v, i) => (v === y[i] ? null : i + ":" + String(y[i]).slice(0, 14) + ">" + v.slice(0, 14))).filter(Boolean); }).sort((a, b) => a.length - b.length)[0].slice(0, 5).join(" "); };
  const up = P.useProgram; P.useProgram = function (p) { cur = p; return up.call(this, p); };
  const lp = P.linkProgram; P.linkProgram = function (p) { const e = { f: __lulu3d.frames, k: "built", p, by: new Error().stack.split("\n").filter(l => /\/js\//.test(l)).slice(0, 4).map(l => l.trim().replace(/^.*\/js\//, "").replace(/\)$/, "")).join(" < "), o: now && path(now) }; W.push(e); return lp.call(this, p); };
  const note = () => { if (!cur || drawn.has(cur)) return; drawn.add(cur); if (had.has(cur) && !window.__press) return; if (!window.__press) return; W.push({ f: __lulu3d.frames, k: had.has(cur) && window.__before.has(cur) ? "again?" : "first", p: cur, o: now ? path(now) : "?" }); };
  window.__before = drawn;
  for (const f of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) { const o = P[f]; P[f] = function (...a) { note(); return o.apply(this, a); }; }
  window.__whoList = at => { const by = new Map(); __lulu3d.ctx.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) { const q = r.properties.get(m).programs; if (q) for (const x of q.values()) if (!by.has(x.program)) by.set(x.program, path(o)); } });
    return W.filter(e => e.f >= at).map(e => { const p = r.info.programs.find(x => x.program === e.p); return `${e.f - at} ${e.k} ${p ? p.name || p.type : "gone"} · ${e.o || by.get(e.p) || "?"} · ${e.by || ""} · ${p ? like(p) : ""}`; }); };
};
module.exports = {
  name: "playfirst", fast: false, viewport: { width: 597, height: 417 },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/index.html?test&shaderlog=0&enable=all&pets=1&worldkit=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.frames > 10`, "the title", 120000)) return;
    await p.evaluate(async () => { window.__ah = await import("/3d/js/core/ahead.js"); window.__wk = await import("/3d/js/features/interiors/worldkit.js"); window.__fp.tag = () => __lulu3d.state; window.__fp.on = true; }); await p.evaluate(WHO);
    if (!await t.until(`__lulu3d.ctx.town.standing.some(b => b.ready) && window.__ah.aheadLeft() === 0 && window.__wk.WORLD.drawn > 0`, "all of it has gone over", 240000)) return;
    const w = await t.L(`({ W: window.__wk.WORLD, A: window.__ah.AHEAD })`); await t.frames(20);
    const at = await p.evaluate(() => { const n = window.__fp.frames.length; window.__press = __lulu3d.frames; document.querySelector("#screenCard #play").click(); return n; }); await t.frames(150);
    const F = await p.evaluate(() => window.__fp.frames), after = F.slice(at), sum = k => after.reduce((n, f) => n + f[k], 0), base = F[at].f, title = F.slice(0, at);
    for (const f of F) if (process.env.PLAYFIRST === "print" && busy(f)) console.log("    " + line(f, base), f.names.join(", ").slice(0, 400));
    console.log(`    the title: ${title.length} frames, built ${title.reduce((n, f) => n + f.prog, 0)}, most in one ${Math.max(...title.map(f => f.prog))} · after the press: built ${sum("prog")} first ${sum("first")} wait ${sum("wait").toFixed(0)} ms · worst frame ${Math.max(...after.map(f => f.ms))} ms · most sent in one ${Math.max(...after.map(f => f.tex + f.buf)).toFixed(1)} MB`, JSON.stringify(w));
    const who = await p.evaluate(() => window.__whoList(window.__press)); if (process.env.PLAYFIRST === "print") for (const w of who) console.log("    " + w);
    const names = after.flatMap(f => f.names.filter(n => /^first/.test(n)));
    t.check("from ▶ PLAY on no shader is built", sum("prog") === 0, `${sum("prog")} in ${after.filter(f => f.prog).length} frames`);
    t.check("…and none is drawn for the first time", sum("first") === 0, who.filter(w => / first /.test(w)).map(w => w.split(" · ").slice(0, 2).join(" ")).join(", ").slice(0, 1500));
    await t.shot("playfirst");
  },
};
