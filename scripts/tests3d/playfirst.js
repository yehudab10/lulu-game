// ▶ PLAY WITHOUT A WAIT (ci/ipad-smooth): counted, not timed. What the first seconds of the game need is on the graphics card while the title stands there
// (features/interiors/worldkit.js, core/ahead.js): from the press on, no shader is built and none is drawn for the first time.  PLAYFIRST=print: every frame that asks for something
const { HOOK, line, busy } = require("../lib/frameprobe.js");
/** Who it was: every program built or drawn for the first time from now on, with the thing it belongs to, who asked, and the program most like it. */
const WHO = () => {
  const r = __lulu3d.renderer, gl = r.getContext(), P = WebGL2RenderingContext.prototype, W = window.__who = [], path = o => { const a = []; for (; o && a.length < 4; o = o.parent) if (o.name) a.push(o.name); return a.reverse().join("/") || "?"; };
  let now = null; const rb = r.renderBufferDirect; r.renderBufferDirect = function (c, s, g, m, o, gr) { now = o; try { return rb.call(this, c, s, g, m, o, gr); } finally { now = null; } };
  let cur = null;
  const like = p => { const x = p.cacheKey.split(","), T = r.info.programs.filter(q => q !== p && q.name === p.name); return (T.length ? T : r.info.programs.filter(q => q !== p)).map(q => { const y = q.cacheKey.split(","); return x.map((v, i) => (v === y[i] ? null : i + ":" + String(y[i]).slice(0, 14) + ">" + v.slice(0, 14))).filter(Boolean); }).sort((a, b) => a.length - b.length)[0].slice(0, 5).join(" "); };
  const up = P.useProgram; P.useProgram = function (p) { cur = p; return up.call(this, p); };
  const lp = P.linkProgram; P.linkProgram = function (p) { const e = { f: __lulu3d.frames, k: "built", p, kit: /(roomkit|worldkit|ahead|rehearse)\.js/.test(new Error().stack), by: new Error().stack.split("\n").filter(l => /\/js\//.test(l)).slice(0, 4).map(l => l.trim().replace(/^.*\/js\//, "").replace(/\)$/, "")).join(" < "), o: now && path(now) }; W.push(e); return lp.call(this, p); };
  // (frameprobe.js counts what is drawn for the first time; this says what it was, and whether a kit did it on purpose)
  const kit = () => /(roomkit|worldkit|ahead|rehearse)\.js/.test(new Error().stack), C = () => window.__fp.cur;
  for (const f of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) { const o = P[f]; P[f] = function (...a) { const n = C().fresh, q = o.apply(this, a); if (C().fresh > n && window.__press) W.push({ f: __lulu3d.frames, k: "first", p: cur, kit: kit(), o: now ? path(now) : "?" }); return q; }; }
  window.__whoList = at => { const by = new Map(); __lulu3d.ctx.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) { const q = r.properties.get(m).programs; if (q) for (const x of q.values()) if (!by.has(x.program)) by.set(x.program, path(o)); } });
    return W.filter(e => e.f >= at).map(e => { const p = r.info.programs.find(x => x.program === e.p); return `${e.f - at} ${e.kit ? "(kit) " : ""}${e.k} ${p ? p.name || p.type : "gone"} · ${e.o || by.get(e.p) || "?"} · ${e.by || ""} · ${p ? like(p) : ""}`; }); };
};
module.exports = {
  name: "playfirst", fast: false, viewport: { width: 597, height: 417 },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/index.html?test&shaderlog=0&enable=all&pets=1&worldkit=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.frames > 10`, "the title", 120000)) return;
    await p.evaluate(async () => { window.__ah = await import("/3d/js/core/ahead.js"); window.__wk = await import("/3d/js/features/interiors/worldkit.js"); window.__fp.tag = () => __lulu3d.state; window.__fp.on = true; }); await p.evaluate(WHO);
    if (!await t.until(`__lulu3d.ctx.town.standing.some(b => b.ready) && window.__ah.aheadLeft() === 0 && window.__wk.WORLD.over.length > 0`, "all of it has gone over", 240000)) return;
    const w = await t.L(`({ W: window.__wk.WORLD, A: window.__ah.AHEAD })`); await t.frames(20);
    const at = await p.evaluate(() => { const n = window.__fp.frames.length; window.__press = __lulu3d.frames; document.querySelector("#screenCard #play").click(); return n; }); await t.frames(150);
    const F = await p.evaluate(() => window.__fp.frames), after = F.slice(at), sum = k => after.reduce((n, f) => n + f[k], 0), base = F[at].f, title = F.slice(0, at);
    for (const f of F) if (process.env.PLAYFIRST === "print" && busy(f)) console.log("    " + line(f, base), f.names.join(", ").slice(0, 400));
    console.log(`    the title: ${title.length} frames, built ${title.reduce((n, f) => n + f.prog, 0)}, most in one ${Math.max(...title.map(f => f.prog))} · after the press: built ${sum("prog")} first ${sum("first")} wait ${sum("wait").toFixed(0)} ms · worst frame ${Math.max(...after.map(f => f.ms))} ms · most sent in one ${Math.max(...after.map(f => f.tex + f.buf)).toFixed(1)} MB`, JSON.stringify(w));
    const who = await p.evaluate(() => window.__whoList(window.__press)); if (process.env.PLAYFIRST === "print") for (const w of who) console.log("    " + w);
    // (features/interiors/roomkit.js asks for the shaders of the ROOMS from the start on, one every few frames, beside the game, and draws them only while nobody would see a long frame: not PLAY's)
    const mine = who.filter(w => !/ \(kit\) /.test(w)), of = k => mine.filter(w => w.includes(` ${k} `) && w.split(" ")[1] === k), say = L => L.map(w => w.split(" · ").slice(0, 2).join(" ")).join(", ").slice(0, 1500);
    t.check(`from ▶ PLAY on no shader is built for what she sees (${who.length - mine.length} for the rooms, beside it)`, of("built").length === 0, say(of("built")));
    t.check("…and none is drawn for the first time", of("first").length === 0, say(of("first")));
    await t.shot("playfirst");
  },
};
