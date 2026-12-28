// Story Mode: the splitting of the sea (features/story/sea, &map=sea), the trial of how it looks. Every scene comes up on the low level inside its budget; she walks from between the walls under the vault with the thumb;
// she walks into the water with it, too, and somebody who does nothing is taken along; nothing is left behind when one leaves.
module.exports = {
  name: "storysea", viewport: { width: 390, height: 844 }, touch: true, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), p = t.page;
    await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, C = window.__gl = { draws: 0, tris: 0 }; for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const f = P[k]; P[k] = function (m, a, n, ...r) { C.draws++; if (m === 4) C.tris += (/Elements/.test(k) ? a : n) / 3 * (/Instanced/.test(k) ? (/Elements/.test(k) ? r[1] : r[0]) : 1); return f.call(this, m, a, n, ...r); }; } });
    const up = s => K.until(`__story.at === "sea/${s}" && __story.G && __story.fade < 0.05`, `${s}: it comes up`, 60), sick = () => K.L(`({ err: String(__story.T.err || ""), slips: __story.T.slips.length })`);
    /** one picture, counted */
    const cost = async (s, most = 150000) => { const r = await K.L(`(async () => { __gl.draws = __gl.tris = 0; await __story.step(1, 0); const m = __story.ledger.sum("sea"); return { draws: __gl.draws, tris: Math.round(__gl.tris), tex: m.tex }; })()`), e = await sick(); t.check(`${s}: drawn, and inside the budget of a small phone`, r.draws > 5 && r.draws <= 120 && r.tris > 20000 && r.tris <= most && r.tex <= 90 && !e.err && !e.slips, JSON.stringify({ ...r, ...e })); await K.shot(s); };
    const sea = "__story.G.piece.root.userData.sea", stick = (x, y) => K.L(`(__pad.axes[0] = ${x}, __pad.axes[1] = ${y}, 0)`);

    // between the walls, and with the thumb under the vault
    await K.open("&map=sea&scene=walls", null);
    if (await up("walls")) {
      await K.step(20, -1); await cost("walls", 120000); const z0 = await K.L("__story.G.her.z");
      await stick(0, -1); await K.step(90, -1); const z1 = await K.L("__story.G.her.z"); t.check("walls: the thumb walks her on", z1 - z0 > 2, `${z0} → ${z1}`);
      await K.L(`(() => { const a = 92 / 90; __story.G.her.put(-90 + 90 * Math.cos(a), 90 * Math.sin(a), -a); })()`); await K.step(5, -1);
      const steer = async (secs, done) => K.L(`(async () => { const S = __story; for (let n = 0; n < ${secs * 30}; n += 3) { if (${done}) return true; const G = S.G; if (G) { const h = G.her, a = Math.atan2(h.z, h.x + 90) + .06, x = -90 + 90 * Math.cos(a), z = 90 * Math.sin(a), y = G.camera.yaw - Math.atan2(x - h.x, z - h.z); __pad.axes[0] = Math.sin(y); __pad.axes[1] = -Math.cos(y); } await S.step(3, -1); if (n % 90 === 0) await new Promise(r => setTimeout(r, 1)); } return false; })()`);
      t.check("walls → vault, on her own feet", await steer(40, `S.at === "sea/vault" && S.fade < .05`), await K.L("__story.at")); await stick(0, 0); await K.step(20, -1); await cost("vault", 120000);
      // a few steps in Noa stands still and looks back, and Atara looks where she looks. Then they go on, and the way is hers again
      const round = `Math.cos(__story.G.camera.yaw + Math.atan2(__story.G.her.z, __story.G.her.x + 90))`; await steer(20, `!S.G.walking`); await stick(0, 0); await K.until(`${round} < -.75`, "vault: Noa looks back, and one sees what she sees", 14); await K.step(30, -1); await cost("vault, looking back", 120000);
      await stick(0, -1); await K.until(`__story.G.walking && ${round} > .85`, "vault: with the thumb forward they turn again and go on", 16); await stick(0, 0);
    }

    // nobody walks into the wall: with the thumb held against it, a long way, on both sides; and what the wave itself does down there, read from its own shape
    await K.open("&map=sea&scene=walls", null);
    if (await up("walls")) {
      const far = {}; for (const [side, g] of [["left", 1], ["right", -1]]) for (const s0 of [0, 66]) { await K.L(`(() => { const a = ${s0} / 90; __story.G.her.put(-90 + 90 * Math.cos(a), 90 * Math.sin(a), -a); })()`); await K.step(5, -1);
        far[side + s0] = await K.L(`(async () => { const S = __story; let most = 0, from = null, s = 0; for (let n = 0; n < 750 && S.at === "sea/walls"; n += 3) { const G = S.G, h = G.her, a = Math.atan2(h.z, h.x + 90), u = (Math.hypot(h.x + 90, h.z) - 90) * ${g}; s = a * 90; from ??= s; if (n > 60) most = Math.max(most, u); const b = a + .035, r = 90 + ${g} * 8, y = G.camera.yaw - Math.atan2(-90 + r * Math.cos(b) - h.x, r * Math.sin(b) - h.z); __pad.axes[0] = Math.sin(y); __pad.axes[1] = -Math.cos(y); await S.step(3, -1); if (n % 90 === 0) await new Promise(r => setTimeout(r, 1)); } return [+most.toFixed(2), Math.round(s - from)]; })()`); }
      await stick(0, 0); const L = Object.values(far), most = Math.max(...L.map(q => q[0]));
      const wave = await K.L(`(async () => { const { SHAPE } = await import(new URL("js/features/story/sea/swell.js", location.href)), gl = document.createElement("canvas").getContext("webgl2"), N = 256; gl.canvas.width = gl.canvas.height = N; const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, "#version 300 es\\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }"], [gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float; uniform float uG; float uTime; " + SHAPE + " out vec4 o; void main() { float s = gl_FragCoord.x / 256. * 215., most = -9.; uTime = floor(gl_FragCoord.y) * 2.37; for (int i = 0; i <= 60; i++) { float q, w; vec2 p = shape(s, float(i) / 200., uG, q, w); if (p.y < 1.85) most = max(most, p.x); } o = vec4(clamp(most * .25 + .5, 0., 1.)); }"]]) { const h = gl.createShader(k); gl.shaderSource(h, src); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) return "shader: " + gl.getShaderInfoLog(h); gl.attachShader(pr, h); } gl.linkProgram(pr); gl.useProgram(pr); const out = []; for (const g of [1, -1]) { gl.uniform1f(gl.getUniformLocation(pr, "uG"), g); gl.drawArrays(gl.TRIANGLES, 0, 3); const B = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, B); let m = 0; for (let i = 0; i < B.length; i += 4) m = Math.max(m, B[i]); out.push(+((m / 255 - .5) * 4).toFixed(2)); } return out; })()`);
      t.check("walls: against the wall for a long way, on both sides, she stays out of the water", Array.isArray(wave) && L.every(q => q[1] > 12) && 5.5 - Math.max(...wave) - most > .22, JSON.stringify({ far, wave, room: Array.isArray(wave) ? +(5.5 - Math.max(...wave) - most).toFixed(2) : 0 }));
    }

    // the opening: whoever does nothing is taken along, all the way through, into the next scene
    await K.open("&map=sea&scene=opening", null);
    if (await up("opening")) {
      await K.step(30, -1); await cost("opening, on the shore", 120000);
      await K.until(`/getting wet/.test(__story.talk.asideText)`, "opening: after a while Noa says it", 30);
      await K.until(`${sea}.wade.taken`, "opening: they take her along", 30); await K.until(`__story.G.sea.phase === "comes" && ${sea}.T > 1`, "opening: it comes, from far out", 60); await cost("opening, it comes", 120000); await K.until(`${sea}.T > 4`, "opening: and is nearly there", 20); const seen = await K.L(`(async () => { const L = [__story.G.sea.phase]; for (let n = 0; n < 1300 && ${sea}.T < 37; n += 6) { await __story.step(6, -1); const p = __story.G.sea.phase; if (L.at(-1) !== p) L.push(p); } return L.join(); })()`); t.check("opening: its phases can be read (sound)", seen === "comes,sinks,rises,light,stands", seen); await cost("opening, the walls stand", 120000);
      await K.until(`__story.at === "sea/walls" && __story.fade < .05`, "opening → walls, without a finger", 40); await K.step(10, -1);
      t.check("walls: she is dry, has her hands free and can walk", await K.L(`(() => { const h = __story.G.her, a = h.p.actor; return !h.led && !h.posed && !a.held && a.p.mesh.material.uniforms.uWet.value === 0 && __story.G.walking; })()`));
    }
    // … and with the thumb; his hand holds her in a swell
    await K.open("&map=sea&scene=opening", null);
    if (await up("opening")) {
      await K.until(`${sea}.wade.stage === "stands"`, "opening: Grandpa stands in it to his knees", 25); const s0 = await K.L(`${sea}.wade.s`); await stick(0, -1); await K.step(240, -1); t.check("opening: the thumb walks her in", await K.L(`${sea}.wade.s`) - s0 > 4);
      await stick(0, 1); const s1 = await K.L(`${sea}.wade.s`); await K.step(60, -1); t.check("opening: she can turn back, and he stays", await K.L(`${sea}.wade.s`) < s1 - .4 && await K.L(`__story.G.folk.get("grandpa").z`) > -10); await stick(0, -1); await K.step(75, -1); await stick(0, 0);
      await K.L("(__btn(0, 1), 0)"); await K.until(`${sea}.wade.held`, "opening: holding is his hand, and she gets to it", 12); const h0 = await K.L(`${sea}.wade.s`); await K.step(300, -1); t.check("opening: whoever holds it isn't carried back", await K.L(`${sea}.wade.s`) > h0 - .2, `${h0} → ${await K.L(`${sea}.wade.s`)}`); await K.L("(__btn(0, 0), 0)");
      await K.until(`${sea}.T > 4`, "opening: it comes by itself", 60); const own = await K.L(`({ T: ${sea}.T, t: ${sea}.t, begins: ${sea}.begins })`); t.check("opening: nothing she does brings it on or holds it up", Math.abs(own.t - own.begins - (own.T + 8)) < .1, JSON.stringify(own)); await K.until(`${sea}.T > 26`, "opening: the water goes down", 40); t.check("opening: wherever she stood, by then she is with the others, on the ground", await K.L(`${sea}.wade.s > -.6 && __story.G.her.y < .05`), await K.L(`[${sea}.wade.s, __story.G.her.y].join()`));
    }
    // … still at the knees when it comes, and she never went in: the others come too, all of them
    await K.open("&map=sea&scene=opening", null);
    if (await up("opening")) {
      await K.until(`${sea}.wade.stage === "stands"`, "opening: he stands there", 25); await K.L(`(${sea}.wade.idle = 0, ${sea}.T = -1, ${sea}.go = true, 0)`); await K.until(`${sea}.T > 29`, "opening: it opens with her at the knees", 60);
      const where = await K.L(`["grandpa", "uri"].map(k => { const f = __story.G.folk.get(k), h = __story.G.her; return +Math.hypot(f.x - h.x, f.z - h.z).toFixed(2); })`); t.check("opening: still at the knees, and all of them end up side by side", where.every(d => d < 1.6), JSON.stringify(where));
    }

    for (const s of ["dark", "morning"]) { await K.open(`&map=sea&scene=${s}`, null); if (await up(s)) { await K.step(20, -1); await cost(s); } }
    await K.open("&map=sea&scene=opening", null);
    if (await up("opening")) {
      await K.until(`${sea}.wade.stage === "stands"`, "opening: he stands there again", 25); await stick(0, -1); await K.step(200, -1); await stick(0, 0); const f0 = await K.L(`${sea}.wade.s`); let f1 = f0; for (let i = 0; i < 12 && f1 > f0 - .25; i++) { await K.step(30, -1); f1 = await K.L(`${sea}.wade.s`); } t.check("opening: without his hand a swell carries her back", f1 < f0 - .25, `${f0} → ${f1}`);
    }
    // the plain water, for a phone that can't keep up: it comes up, and nothing breaks
    await K.open("&map=sea&scene=walls&plain=1", null); if (await up("walls")) { await K.step(20, -1); t.check("plain: it is on", await K.L(`${sea}.plain.on`)); await cost("walls, the plain water", 120000); }
    // leaving, in the middle of it, with the basket on her head
    await K.open("&map=sea&scene=opening", null); if (await up("opening")) { await stick(0, -1); await K.step(200, -1); await stick(0, 0); await K.step(1, 0); await K.L(`(__story.go("graya"), 0)`); await K.until(`__story.at.startsWith("graya") && __story.fade < 1`, "away", 60); t.check("nothing is left behind", await K.L(`__story.T.swept.length + __story.T.left`) === 0 && !(await K.L(`__story.T.trouble || ""`)), await K.L(`JSON.stringify([__story.T.swept, __story.T.left, __story.T.trouble])`)); }
    // the middle level has a limit of its own
    await p.addInitScript(() => { Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, value: 8 }); try { const s = JSON.parse(localStorage.lulu3dSave || "{}"); s.settings = { ...s.settings, quality: "medium" }; localStorage.lulu3dSave = JSON.stringify(s); } catch { } });
    await K.open("&map=sea&scene=walls", null); if (await up("walls")) { await K.step(20, -1); await cost("medium, walls", 300000); }
    await K.open("&map=sea&scene=opening", null); if (await up("opening")) { await K.until(`${sea}.T > 1`, "medium, opening: it comes", 80); await cost("medium, opening, it comes", 300000); await K.until(`${sea}.T > 37`, "medium, opening: they stand", 80); await cost("medium, opening, the walls stand", 300000); }
  },
};
