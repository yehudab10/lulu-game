// THE NUMBER OF LAMPS IN A SCENE STAYS THE SAME AS LONG AS ONE SEES IT. three.js writes how many lamps of each kind there are (and how many of them throw shadows, and whether there is fog) into every shader that has light in it: one more
// or fewer, and nearly all of the scene's shaders are built anew in the next frame: 15 to 22 of them, and the picture stood still for a second and more on an older iPad (1.3, 2.2, 4.4, 6.4 …). features/fivemin/steady.js sees to it where a set needs it. Behind the black (or behind the last picture, while the next scene is being made) it may change.
// `(name, ch, from, to)`: the scenes of a chapter from … to …, one after the other, and nobody touches anything. One that doesn't end by itself in PATIENCE is stepped over, and says so. Nothing is drawn for it (it's counted), so a minute of the story is a few seconds.
// from "a,b,c": just these three (a way through the chapter that isn't the order of its list).
const PATIENCE = 200 * 30, WALL = 14 * 60000;
/** Scenes that still change their lamps in the open picture: said, but not red. Whoever mends one takes it off. */
const KNOWN = [];
module.exports = (name, ch, from = "", to = "") => ({
  name, byname: true, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, t0 = Date.now(); await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const all = await p.evaluate(async n => {
      const [{ ctx, hook }, { dissolving }, { TC }, M] = await Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/core/transition.js"), import("/3d/js/core/testclock.js"), import(`/3d/js/features/fivemin/ch${n}.js`)]), W = window.__lamps = { bad: [], seen: {}, n: 0 }; let at = null, was = "", who = []; TC.every = 60;
      const look = () => {
        W.n++; const S = ctx.five.S, v = ctx.view, sc = v ? v.scene : ctx.scene, veil = document.getElementById("smVeil"), dark = veil ? +veil.style.opacity : 0; if (!sc || !S.beat || ctx.state === "title") { at = null; return; } const b = W.seen[S.beat] = W.seen[S.beat] || { n: 0, lamps: "" }; b.n++;
        /* (the pool first, as in a real frame: whatever has been hung up since then is in it before anybody counts) */ const q = sc.userData.steady; if (q) { sc.updateMatrixWorld(); v.camera.updateMatrixWorld(); q.look(v.camera); } if (q && dark < 0.9 && at === sc) { b.many = b.many || {}; b.many[q.now] = (b.many[q.now] || 0) + 1; b.n_ = q.n; if (q.now > q.n) W.dim = Object.assign(W.dim || {}, { [S.beat]: `${q.now} of ${q.n}` }); }
        const c = {}, L = []; sc.traverseVisible(o => { if (!o.isLight || v && v.camera && !o.layers.test(v.camera.layers)) return; const k = o.type.replace("Light", "") + (o.castShadow ? " with a shadow" : ""); c[k] = (c[k] || 0) + 1; L.push(o); }); const now = JSON.stringify(c) + (sc.fog ? " fog" : "") + (ctx.renderer.shadowMap.enabled ? "" : " no shadows"); b.lamps = now;
        const open = dark < 0.9 && !dissolving(); if (open && at === sc && now !== was && W.bad.length < 40) { const say = o => `${o.type}${o.name ? " " + o.name : ""} ${o.color.getHexString()} ${(+o.intensity).toFixed(1)}`; W.bad.push(`${S.beat}, frame ${b.n}, ${Math.round(dark * 100)} % dark: ${was} → ${now}; new: ${L.filter(o => !who.includes(o)).map(say).join(", ") || "-"}; gone: ${who.filter(o => !L.includes(o)).map(say).join(", ") || "-"}`); }
        at = open ? sc : null; was = now; who = L;
      };
      hook("prerenderView", look); hook("prerender", look);
      const T3 = await import("three"), G3 = await import("/3d/js/features/fivemin/guard.js"), RED = new T3.MeshBasicMaterial({ color: "#ff0000", fog: false, toneMapped: false }), h = new T3.Vector3(), e = new T3.Vector3(), lin = (x, i) => 0.2126 * x[i] + 0.7152 * x[i + 1] + 0.0722 * x[i + 2]; W.rows = []; W.pics = []; const had = {};
      const see = () => {
        const v = ctx.view, sc = v ? v.scene : ctx.scene, C = v ? v.camera : ctx.camera, S = ctx.five.S, b = W.seen[S.beat], veil = document.getElementById("smVeil"); if (!sc || !b || ctx.state === "title" || b.n % 75 !== 40 || veil && +veil.style.opacity > 0.15 || dissolving()) return;
        const r = ctx.renderer, gl = r.getContext(), w = gl.drawingBufferWidth, H = gl.drawingBufferHeight, folk = G3.drawn(sc).filter(f => (f.gone || 0) < 0.4); if (!folk.length) return; const red = new Uint8Array(w * H * 4), pic = new Uint8Array(w * H * 4), draw = to => { r.setRenderTarget(null); r.render(sc, C); gl.readPixels(0, 0, w, H, gl.RGBA, gl.UNSIGNED_BYTE, to); }; let drawnPic = false, rows = [];
        C.updateMatrixWorld(); for (const f of folk) {
          h.set(0, 0.15, 0.02).applyMatrix4(f.B.head.matrixWorld); e.copy(h).applyMatrix4(C.matrixWorldInverse); if (e.z > -0.15) continue; const R = 0.27 * C.projectionMatrix.elements[5] / -e.z * H / 2; h.project(C); const cx = (h.x + 1) / 2 * w, cy = (h.y + 1) / 2 * H; if (R * R * 3 < 0.02 * w * H || cx < -R / 2 || cx > w + R / 2 || cy < -R / 2 || cy > H + R / 2) continue;
          const back = [C.position.x, C.position.z].join(), was = []; f.obj.traverse(o => { if (o.isMesh) { was.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(() => RED) : RED; } }); draw(red); for (const [o, m] of was) o.material = m; if (!drawnPic) { draw(pic); drawnPic = true; }
          const hist = [], all = []; let sat = 0; for (let y = Math.max(0, cy - R | 0); y < Math.min(H, cy + R); y++) for (let x = Math.max(0, cx - R | 0); x < Math.min(w, cx + R); x++) { if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) continue; const i = (y * w + x) * 4; if (red[i] > 250 && red[i + 1] < 6 && red[i + 2] < 6) { hist.push(lin(pic, i)); sat += Math.max(pic[i], pic[i + 1], pic[i + 2]) - Math.min(pic[i], pic[i + 1], pic[i + 2]); } else all.push(lin(pic, i)); }
          if (hist.length < 0.015 * w * H) continue; hist.sort((a, b) => a - b); all.sort((a, b) => a - b); const at = (L, k) => L.length ? Math.round(L[Math.min(L.length - 1, L.length * k | 0)]) : -1;
          const fwd = new T3.Vector3(0, 0, 1).transformDirection(f.B.head.matrixWorld), to = new T3.Vector3().setFromMatrixPosition(f.B.head.matrixWorld).sub(C.position).normalize(); const row = [S.beat, b.n, f.def.name, Math.round(100 * hist.length / (w * H)), at(hist, 0.5), at(hist, 0.75), at(hist, 0.9), Math.round(sat / hist.length), fwd.dot(to) > 0.25 ? "behind" : fwd.dot(to) < -0.25 ? "front" : "side", at(all, 0.5), 0]; rows.push(row);
        }
        for (const q of rows) { const k = q[0] + q[2] + q[8]; if (q[5] < 34 && (had[k] = (had[k] || 0) + 1) <= 2 && W.pics.length < 40) { if (drawnPic) { draw(pic); drawnPic = false; W.last = r.domElement.toDataURL("image/jpeg", 0.85); } q[10] = W.pics.length + 1; W.pics.push([`${q[0]}-${q[1]}-${q[2].replace(/\W/g, "")}`, W.last]); } W.rows.push(q); }
      };
      hook("prerenderView", see, 950); hook("prerender", () => { if (!ctx.view) see(); }, 950); W.jump = () => { at = null; }; return M["CH" + n].beats.map(b => [b.id, b.steps.some(s => s[0] !== "beat")]);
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
    const fs = require("fs"), R = await p.evaluate(() => ({ rows: __lamps.rows, pics: __lamps.pics })); fs.mkdirSync("smoke-shots", { recursive: true }); for (const [n, d] of R.pics) fs.writeFileSync(`smoke-shots/dark-${ch}-${n}.jpg`, Buffer.from(d.split(",")[1], "base64")); for (const r of R.rows) console.log("    FACE " + ch + " " + JSON.stringify(r)); t.check("somebody has been seen", R.rows.length > 0); t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
});
