// 🧵 Shaders made once, for the picture they're drawn in, and before it (roadmap 92, ci/polish-engine). On HIGH, bloom on:
//   nothing is built twice because it was asked for "for the canvas" (85 of 172 were) or before the world had its lights · what casts shadows only
//   has no shader of its own · what is asked for ahead is finished before its first draw · the picture stands while they're built and the game
//   goes on, never longer than asked · a shader that doesn't build is an error on a player's page too (no driver's log there: &shaderlog=0).
module.exports = {
  name: "shaders", query: "&enable=all,bloom,farm&farm=1&shaderlog=0&mpurl=ws://127.0.0.1:9", viewport: { width: 400, height: 220 },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    await t.frames(20);
    t.check("HIGH with the bloom", await t.game(`ctx.gfx.tier === "high" && !!ctx.gfx.bloom && !L3.renderer.debug.checkShaderErrors`));
    const twins = await t.game(`(() => {
      const seen = new Map(), out = [];
      for (const p of L3.renderer.info.programs) {
        const k = p.cacheKey.split(","), c = k.findIndex(x => x === "srgb" || x === "srgb-linear"); if (c < 0 || /^[0-9]/.test(p.cacheKey)) continue;
        for (const i of [0, 32, 33, 43]) k[c + i] = "";                    // (the target's colors, the point + spot lights, the tone mapping)
        const s = k.join(","); if (seen.has(s)) out.push(p.type + " " + p.name + ": " + p.cacheKey.split(",").slice(c, c + 44).join(",")); seen.set(s, 1);
      }
      return { out, n: L3.renderer.info.programs.length };
    })()`);
    t.check("no shader is built twice: for the canvas and for the bloom's target, without the lamps and with them", twins.out.length === 0, `${twins.n} programs${twins.out.length ? ", twice: " + twins.out.slice(0, 4).join(" | ") : ""}`);
    // (each probe answers "no" to anything that goes wrong, and everybody is then drawn in up to 17 parts, today's old way: +120 draws on a street, and
    //  no other test said a word)
    const folk = await t.game(`import("./js/features/homes/skinrig.js").then(S => { let skin = 0, parts = 0; ctx.scene.traverse(o => { if (o.name === "NpcSkin") skin++; if (o.isMesh && /^(Dina|Bubbe|Town)\\w*Person/.test(o.parent && o.parent.parent ? o.parent.parent.name : "") && /^(Arm|Leg|Body)/.test(o.parent.name)) parts++; }); return { crowd: S.skinWorks(L3.renderer, ctx.camera), skin, parts }; })`);
    t.check("people are drawn in one piece: the crowd's shader and theirs both build in the world's light", folk.crowd === true && folk.skin > 0 && folk.parts === 0, JSON.stringify(folk));
    t.check("what only casts a shadow has no shader of its own", await t.game(`L3.renderer.info.programs.every(p => !/^Shadow(Proxy|Batch)$/.test(p.name))`));

    // whoever copies the picture (a soft cut at a door, a photo, a face in a dialogue) draws it the way the game does: the first door on HIGH built 50
    // programs in one frame, for the canvas. Every picture of the world leaves the list as long as it was.
    const copies = await t.game(`import("./js/core/portrait.js").then(P => { ctx.drawPicture(ctx.scene, ctx.camera); const R = L3.renderer, n = () => R.info.programs.length, a = n(), out = {};
      ctx.dissolve(() => 0, { ms: 1 }); out.cut = n() - a; const who = [...ctx.lulu.npc.live].find(p => p.obj && p.obj.parent && p.obj.visible);
      const f = P.portrait("Somebody", { person: who }); out.face = n() - a - out.cut; const x = f && f.getContext("2d").getImageData(0, 0, f.width, f.height).data; const seen = new Set(); if (x) for (let i = 0; i < x.length; i += 64) seen.add(x[i] >> 4 | x[i + 1] >> 4 << 4 | x[i + 2] >> 4 << 8); out.colors = seen.size; if (f) out.url = f.toDataURL(); return out; })`);
    if (process.env.FACE && copies.url) require("fs").writeFileSync(process.env.FACE, Buffer.from(copies.url.split(",")[1], "base64")); delete copies.url;
    t.check("a soft cut and a face in a dialogue build no shader of their own", copies.cut === 0 && copies.face === 0, JSON.stringify(copies));
    t.check("…and the face is a picture", copies.colors > 12, String(copies.colors));

    // the little sky in the cars' paint is made again every 15 s (HIGH: 2 s): never a shader with it (three throws its box and the box's shader away each time)
    const sky = await t.L(`(async () => { const G = await import("./js/core/gfx.js"), gl = __lulu3d.renderer.getContext(), P = Object.getPrototypeOf(gl), link = P.linkProgram; let n = 0, made = 0; const was = G.skyEnvTexture();
      const quiet = async () => { for (let i = 0, still = 0; i < 400 && still < 12; i++) { const k = __lulu3d.renderer.info.programs.length; await new Promise(r => setTimeout(r, 60)); still = __lulu3d.renderer.info.programs.length === k ? still + 1 : 0; } }; await quiet();
      P.linkProgram = function (p) { n++; return link.call(this, p); }; let last = G.skyEnvTexture();
      try { for (let i = 0; i < 3; i++) { G.skyAgain(); for (let k = 0; k < 200 && G.skyEnvTexture() === last; k++) await new Promise(r => setTimeout(r, 50)); if (G.skyEnvTexture() !== last) made++; last = G.skyEnvTexture(); } } finally { P.linkProgram = link; } return { made, n }; })()`);
    t.check("the sky in the cars' paint is made again without building a shader", sky.made === 3 && sky.n === 0, JSON.stringify(sky));

    // a new material, off to the side: asked for in one frame, finished in a later one, before anybody has drawn it
    const S0 = await t.game(`ctx.picture.stats()`);
    await t.L(`(async () => { const THREE = await import("three"), ctx = window.__lulu3d.ctx; window.__tw = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#f0f" })); __tw.material.onBeforeCompile = () => { }; __tw.material.customProgramCacheKey = () => "shaders-test"; __tw.visible = false; ctx.scene.add(__tw); window.__d0 = __lulu3d.renderer.info.render.frame; ctx.picture.hold(60000); })()`);
    const f0 = await t.game(`L3.frames`);
    await t.until(`!__lulu3d.ctx.picture.held()`, "the picture goes on once they are built", 60000);
    const S = await t.game(`({ s: ctx.picture.stats(), p: L3.renderer.info.programs.some(p => /shaders-test/.test(p.cacheKey)), f: L3.frames, d: L3.renderer.info.render.frame - window.__d0 })`);
    t.check("the picture stood still while it was built, the game didn't", S.p && S.s.heldFrames > S0.heldFrames && S.f > f0 && S.s.heldLeft === 0, JSON.stringify(S));
    t.check("it was finished before its first draw", S.s.finished > S0.finished && S.s.open === 0, `${S0.finished} → ${S.s.finished}`);

    // one that can't be built: said aloud, and never waited for longer than asked
    const err = await t.L(`(async () => { const THREE = await import("three"), ctx = window.__lulu3d.ctx, o = console.error, L = []; console.error = (...a) => L.push(a.join(" "));
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ name: "BrokenOnPurpose", vertexShader: "void main() { gl_Position = vec4(0.0); }", fragmentShader: "void main() { nonsense; }" })); m.visible = false; ctx.scene.add(m);
      for (let i = 0; i < 60 && !L.length; i++) await new Promise(r => setTimeout(r, 33)); ctx.scene.remove(m); ctx.scene.remove(window.__tw); console.error = o; return L.join(" | "); })()`);
    t.check("a shader that doesn't build is an error on a player's page too", /\[shader\].*didn't build/.test(err), err.slice(0, 200));
  },
};
