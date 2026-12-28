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
      await K.step(30, -1); await cost("opening, on the shore");
      await K.until(`/getting wet/.test(__story.talk.asideText)`, "opening: after a while Noa says it", 30);
      await K.until(`${sea}.T > 4`, "opening: they take her along, and it begins", 60); const seen = await K.L(`(async () => { const L = [__story.G.sea.phase]; for (let n = 0; n < 1300 && ${sea}.T < 37; n += 6) { await __story.step(6, -1); const p = __story.G.sea.phase; if (L.at(-1) !== p) L.push(p); } return L.join(); })()`); t.check("opening: its phases can be read (sound)", seen === "sinks,rises,light,stands", seen); await cost("opening, the walls stand");
      await K.until(`__story.at === "sea/walls" && __story.fade < .05`, "opening → walls, without a finger", 40); await K.step(10, -1);
      t.check("walls: she is dry, has her hands free and can walk", await K.L(`(() => { const h = __story.G.her, a = h.p.actor; return !h.led && !h.posed && !a.held && a.p.mesh.material.uniforms.uWet.value === 0 && __story.G.walking; })()`));
    }
    // … and with the thumb; his hand holds her in a swell
    await K.open("&map=sea&scene=opening", null);
    if (await up("opening")) {
      await K.until(`${sea}.wade.stage === "stands"`, "opening: Grandpa stands in it to his knees", 25); const s0 = await K.L(`${sea}.wade.s`); await stick(0, -1); await K.step(240, -1); t.check("opening: the thumb walks her in", await K.L(`${sea}.wade.s`) - s0 > 4);
      await stick(0, 1); const s1 = await K.L(`${sea}.wade.s`); await K.step(60, -1); t.check("opening: she can turn back, and he stays", await K.L(`${sea}.wade.s`) < s1 - .4 && await K.L(`__story.G.folk.get("grandpa").z`) > -10); await stick(0, -1); await K.step(75, -1); await stick(0, 0);
      await K.L("(__btn(0, 1), 0)"); await K.until(`${sea}.wade.held`, "opening: holding is his hand, and she gets to it", 12); const h0 = await K.L(`${sea}.wade.s`); await K.step(300, -1); t.check("opening: whoever holds it isn't carried back", await K.L(`${sea}.wade.s`) > h0 - .2, `${h0} → ${await K.L(`${sea}.wade.s`)}`); await K.L("(__btn(0, 0), 0)"); const f0 = await K.L(`${sea}.wade.s`); await K.step(330, -1); t.check("opening: without it a swell carries her back", await K.L(`${sea}.wade.s`) < f0 - .25, `${f0} → ${await K.L(`${sea}.wade.s`)}`);
      await stick(0, -1); await K.until(`${sea}.T > 4`, "opening: one more step, and it begins", 40); await stick(0, 0);
    }

    for (const s of ["dark", "morning"]) { await K.open(`&map=sea&scene=${s}`, null); if (await up(s)) { await K.step(20, -1); await cost(s); } }
    // leaving, in the middle of it, with the basket on her head
    await K.open("&map=sea&scene=opening", null); if (await up("opening")) { await stick(0, -1); await K.step(200, -1); await stick(0, 0); await K.step(1, 0); await K.L(`(__story.go("graya"), 0)`); await K.until(`__story.at.startsWith("graya") && __story.fade < 1`, "away", 60); t.check("nothing is left behind", await K.L(`__story.T.swept.length + __story.T.left`) === 0 && !(await K.L(`__story.T.trouble || ""`)), await K.L(`JSON.stringify([__story.T.swept, __story.T.left, __story.T.trouble])`)); }
  },
};
