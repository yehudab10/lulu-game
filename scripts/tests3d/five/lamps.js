// THE NUMBER OF LAMPS IN A SCENE STAYS THE SAME AS LONG AS ONE SEES IT. three.js writes how many lamps of each kind there are (and how many of them throw shadows, and whether there is fog) into every shader that has light in it: one more
// or fewer, and nearly all of the scene's shaders are built anew in the next frame: 15 to 22 of them, and the picture stood still for a second and more on an older iPad (1.3, 2.2, 4.4, 6.4 …). features/fivemin/steady.js sees to it where a set needs it. Behind the black (or behind the last picture, while the next scene is being made) it may change.
// `(name, ch, from, to)`: the scenes of a chapter from … to …, one after the other, and nobody touches anything. One that doesn't end by itself in PATIENCE is stepped over, and says so. Nothing is drawn for it (it's counted), so a minute of the story is a few seconds.
const PATIENCE = 200 * 30, WALL = 14 * 60000;
module.exports = (name, ch, from = "", to = "") => ({
  name, byname: true, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, t0 = Date.now(); await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const ids = await p.evaluate(async n => {
      const [{ ctx, hook }, { dissolving }, { TC }, M] = await Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/core/transition.js"), import("/3d/js/core/testclock.js"), import(`/3d/js/features/fivemin/ch${n}.js`)]), W = window.__lamps = { bad: [], seen: {}, n: 0 }; let at = null, was = "", who = []; TC.every = 60;
      const look = () => {
        W.n++; const S = ctx.five.S, v = ctx.view, sc = v ? v.scene : ctx.scene, veil = document.getElementById("smVeil"), dark = veil ? +veil.style.opacity : 0; if (!sc || !S.beat || ctx.state === "title") { at = null; return; } const b = W.seen[S.beat] = W.seen[S.beat] || { n: 0, lamps: "" }; b.n++;
        const c = {}, L = []; sc.traverseVisible(o => { if (!o.isLight || v && v.camera && !o.layers.test(v.camera.layers)) return; const k = o.type.replace("Light", "") + (o.castShadow ? " with a shadow" : ""); c[k] = (c[k] || 0) + 1; L.push(o); }); const now = JSON.stringify(c) + (sc.fog ? " fog" : "") + (ctx.renderer.shadowMap.enabled ? "" : " no shadows"); b.lamps = now; const q = sc.userData.steady; if (q && dark < 0.9 && at === sc) { sc.updateMatrixWorld(); v.camera.updateMatrixWorld(); q.look(v.camera); b.many = b.many || {}; b.many[q.now] = (b.many[q.now] || 0) + 1; b.n_ = q.n; if (q.now > q.n) W.dim = Object.assign(W.dim || {}, { [S.beat]: `${q.now} of ${q.n}` }); }
        const open = dark < 0.9 && !dissolving(); if (open && at === sc && now !== was && W.bad.length < 40) { const say = o => `${o.type}${o.name ? " " + o.name : ""} ${o.color.getHexString()} ${(+o.intensity).toFixed(1)}`; W.bad.push(`${S.beat}, frame ${b.n}, ${Math.round(dark * 100)} % dark: ${was} → ${now}; new: ${L.filter(o => !who.includes(o)).map(say).join(", ") || "-"}; gone: ${who.filter(o => !L.includes(o)).map(say).join(", ") || "-"}`); }
        at = open ? sc : null; was = now; who = L;
      };
      hook("prerenderView", look); hook("prerender", look); W.jump = () => { at = null; }; return M["CH" + n].beats.map(b => b.id);
    }, ch);
    const a = from ? ids.indexOf(from) : 0, z = to ? ids.indexOf(to) : ids.length - 1; t.check("the scenes are there", a >= 0 && z >= a, ids.join(" ")); if (a < 0 || z < a) return;
    const play = id => t.game(`(window.__lamps.jump(), ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play(${JSON.stringify(id)}), 0)`), over = [], ran = new Set(), mine = ids.slice(a, z + 1);
    // from the first one to the last; then whatever has been left out on the way (a scene for somebody who does something), one by one
    for (const start of mine) {
      if (ran.has(start) || Date.now() - t0 > WALL) continue; let i = ids.indexOf(start), since = -1, last = start; const only = ran.size > 0; await play(start);
      while (Date.now() - t0 < WALL) {
        await t.frames(90); const S = await p.evaluate(() => ({ ch: __lulu3d.ctx.five.S.ch, beat: __lulu3d.ctx.five.S.beat, n: __lamps.n })), k = S.ch === ch ? ids.indexOf(S.beat) : -1; if (since < 0) since = S.n; if (k < 0 || k > z || only && S.beat !== last && ran.has(S.beat)) { ran.add(start); break; } ran.add(S.beat);
        if (S.beat !== last) { last = S.beat; since = S.n; i = k; continue; } if (S.n - since > PATIENCE) { over.push(ids[i]); if (++i > z || only && ran.has(ids[i])) break; last = ids[i]; since = S.n; await play(last); }
      }
    }
    const R = await p.evaluate(() => __lamps), not = mine.filter(b => !R.seen[b]); console.log(`    ${mine.length} scenes, ${Math.round(R.n / 30)} s of the story in ${Math.round((Date.now() - t0) / 1000)} s · don't end by themselves: ${over.join(" ") || "-"} · not seen: ${not.join(" ") || "-"}`); for (const b of mine) if (R.seen[b]) console.log(`    LAMPS ${ch}:${b} ${Math.round(R.seen[b].n / 30)} s ${R.seen[b].lamps}${R.seen[b].many ? ` · there are ${R.seen[b].n_}, wanted at once (how many: frames): ${JSON.stringify(R.seen[b].many)}` : ""}`);
    t.check("as long as one sees a scene the number of its lamps stays the same", !R.bad.length, R.bad.join(" ¦ ")); t.check("no lamp that shines is left out (steady.js)", !R.dim, JSON.stringify(R.dim)); t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
});
