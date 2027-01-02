// THE NUMBER OF LAMPS IN A SCENE STAYS THE SAME AS LONG AS ONE SEES IT. three.js writes how many lamps of each kind there are (and how many of them throw shadows, and whether there is fog) into every shader that has light in it: one more
// or fewer, and nearly all of the scene's shaders are built anew in the next frame: 15 to 22 of them, and the picture stood still for a second and more on an older iPad (1.3, 2.2, 4.4, 6.4 …). features/fivemin/steady.js sees to it where a set needs it. Behind the black (or behind the last picture, while the next scene is being made) it may change.
// `(name, ch, from, to)`: the scenes of a chapter from … to …, one after the other, and nobody touches anything. One that doesn't end by itself in PATIENCE is stepped over, and says so. Nothing is drawn for it (it's counted), so a minute of the story is a few seconds.
// from "a,b,c": just these three (a way through the chapter that isn't the order of its list).
const PATIENCE = 200 * 30, WALL = 14 * 60000;
/** Scenes that still change their lamps in the open picture: said, but not red. Whoever mends one takes it off. */
const KNOWN = ["hmempty", "hmrooms", "hmpast", "htseven", "hcnothing"];
module.exports = (name, ch, from = "", to = "") => ({
  name, byname: true, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.LOOK || "medium" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, t0 = Date.now(); await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const all = await p.evaluate(async n => {
      const [{ ctx, hook }, { dissolving }, { TC }, M] = await Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/core/transition.js"), import("/3d/js/core/testclock.js"), import(`/3d/js/features/fivemin/ch${n}.js`)]), W = window.__lamps = { bad: [], seen: {}, n: 0 }; let at = null, was = "", who = []; TC.every = 60;
      const look = () => {
        W.n++; const S = ctx.five.S, v = ctx.view, sc = v ? v.scene : ctx.scene, veil = document.getElementById("smVeil"), dark = veil ? +veil.style.opacity : 0; if (!sc || !S.beat || ctx.state === "title") { at = null; return; } const b = W.seen[S.beat] = W.seen[S.beat] || { n: 0, lamps: "" }; b.n++;
        /* (the pool first, as in a real frame: whatever has been hung up since then is in it before anybody counts) */ const q = sc.userData.steady; if (q && dark < 0.9 && at === sc) { sc.updateMatrixWorld(); v.camera.updateMatrixWorld(); q.look(v.camera); b.many = b.many || {}; b.many[q.now] = (b.many[q.now] || 0) + 1; b.n_ = q.n; if (q.now > q.n) W.dim = Object.assign(W.dim || {}, { [S.beat]: `${q.now} of ${q.n}` }); }
        const c = {}, L = []; sc.traverseVisible(o => { if (!o.isLight || v && v.camera && !o.layers.test(v.camera.layers)) return; const k = o.type.replace("Light", "") + (o.castShadow ? " with a shadow" : ""); c[k] = (c[k] || 0) + 1; L.push(o); }); const now = JSON.stringify(c) + (sc.fog ? " fog" : "") + (ctx.renderer.shadowMap.enabled ? "" : " no shadows"); b.lamps = now;
        const open = dark < 0.9 && !dissolving(); if (open && at === sc && now !== was && W.bad.length < 40) { const say = o => `${o.type}${o.name ? " " + o.name : ""} ${o.color.getHexString()} ${(+o.intensity).toFixed(1)}`; W.bad.push(`${S.beat}, frame ${b.n}, ${Math.round(dark * 100)} % dark: ${was} → ${now}; new: ${L.filter(o => !who.includes(o)).map(say).join(", ") || "-"}; gone: ${who.filter(o => !L.includes(o)).map(say).join(", ") || "-"}`); }
        at = open ? sc : null; was = now; who = L;
      };
      const T3 = await import("three").catch(() => import("/3d/vendor/three/build/three.module.min.js")), { steady } = await import("/3d/js/features/fivemin/steady.js"), real = () => window.__luluClock ? window.__luluClock.real() : performance.now(), rt = new T3.WebGLRenderTarget(390, 844, { type: T3.HalfFloatType }), px = new Uint16Array(4);
      W.rows = []; const survey = () => {
        const v = ctx.view, S = ctx.five.S, sc = v ? v.scene : ctx.scene, b = W.seen[S.beat], veil = document.getElementById("smVeil"); if (!sc || !b || b.n < 60 || (b.n - 60) % 360 || (b.took = b.took || 0) >= 4 || veil && +veil.style.opacity > 0.2 || dissolving()) return; b.took++;
        const r = ctx.renderer, C = v ? v.camera : ctx.camera, one = () => { const t = real(); r.setRenderTarget(rt); r.render(sc, C); r.readRenderTargetPixels(rt, 0, 0, 1, 1, px); r.setRenderTarget(null); return real() - t; }, mid = n => { const A = []; for (let i = 0; i < n; i++) A.push(one()); A.sort((a, b) => a - b); return A[A.length >> 1]; };
        let pts = 0, dark = 0; const mine = []; sc.traverseVisible(o => { if (o.isPointLight && o.layers.test(C.layers)) { pts++; if (o.intensity <= 0.003) dark++; } }); const has = !!sc.userData.steady; one(); const A1 = mid(5); let B = null, now = has ? sc.userData.steady.now : 0;
        if (!has && pts > 0) { const was = sc.onBeforeRender; sc.traverse(o => { if (o.isPointLight && !o.castShadow) mine.push(o); }); const me = steady(sc, 16), undo = q => { for (const l of q.real) l.removeFromParent(); for (const o of mine) o.layers.set(0); sc.onBeforeRender = was; delete sc.userData.steady; }; me.look(C); now = me.now; undo(me); const two = steady(sc, Math.max(1, now)); one(); one(); B = mid(5); undo(two); one(); }
        const A2 = B == null ? A1 : mid(5); W.rows.push([S.beat, b.n, pts, dark, now, +A1.toFixed(1), B == null ? null : +B.toFixed(1), +A2.toFixed(1), has ? 1 : 0]);
      };
      hook("prerenderView", look); hook("prerenderView", survey, 950); hook("prerender", () => { if (!ctx.view) survey(); }, 950); hook("prerender", look); W.jump = () => { at = null; }; return M["CH" + n].beats.map(b => [b.id, b.steps.some(s => s[0] !== "beat")]);
    }, ch);
    const ids = all.map(b => b[0]), list = from.includes(",") ? from.split(",") : null, a = from && !list ? ids.indexOf(from) : 0, z = to ? ids.indexOf(to) : ids.length - 1, mine = list || ids.slice(a, z + 1), here = a >= 0 && z >= a && mine.every(b => ids.includes(b)); t.check("the scenes are there", here, ids.join(" ")); if (!here) return;
    const shows = mine.filter(b => all.find(q => q[0] === b)[1]);      // (a scene that only leads on to another one has no picture, and nobody begins with it)
    const play = id => t.game(`(window.__lamps.jump(), ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play(${JSON.stringify(id)}), 0)`), over = [], ran = new Set();
    // from the first one to the last; then whatever has been left out on the way (a scene for somebody who does something), one by one
    for (const start of shows) {
      if (ran.has(start) || Date.now() - t0 > WALL) continue; let i = shows.indexOf(start), since = -1, last = start; const only = ran.size > 0; await play(start);
      while (Date.now() - t0 < WALL) {
        await t.frames(90); const S = await p.evaluate(() => ({ ch: __lulu3d.ctx.five.S.ch, beat: __lulu3d.ctx.five.S.beat, n: __lamps.n })), on = S.ch === ch && mine.includes(S.beat); if (since < 0) since = S.n; if (!on || only && S.beat !== last && ran.has(S.beat)) { ran.add(start); break; } ran.add(S.beat);
        if (S.beat !== last) { last = S.beat; since = S.n; i = shows.indexOf(S.beat); continue; } if (S.n - since > PATIENCE) { over.push(last); if (i < 0 || ++i >= shows.length || only && ran.has(shows[i])) break; last = shows[i]; since = S.n; await play(last); }
      }
    }
    for (const r of await p.evaluate(() => __lamps.rows)) console.log("    SURVEY " + ch + " " + JSON.stringify(r)); t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
});
