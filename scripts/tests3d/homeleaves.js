// SEASON 2, CHAPTER 1 LEAVES THINGS AS IT FOUND THEM (3d/js/features/athome/chapter.js): materials that belong to the whole game (every model's, Lulu's skin and hair, everybody she meets) look after each scene exactly as before the first one: a scene that paints on
// them (lampset.js: the lamp's light on the walls) has taken it back when the next one is made. And the whole page: no class, no style, no veil, no handler of the finger left behind.
module.exports = {
  name: "homeleaves", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, X = "__lulu3d.ctx.five", g = c => t.game(c); await p.goto(origin + "/3d/storymode.html?test&storymode=1&open=7"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return;
    const n = await p.evaluate(async () => {
      const [C, M, NB, PP] = await Promise.all(["athome/chapter.js", "../models.js", "fivemin/neighbors.js", "fivemin/people.js"].map(f => import("/3d/js/features/" + f))); for (const id of C.ORDER) await C.SCENES[id].need();
      const all = new Map(), put = (o, w) => o && o.traverse && o.traverse(m => { if (m.material) for (const q of [].concat(m.material)) if (!all.has(q)) all.set(q, w + "/" + (q.name || m.name)); }); for (const k in M.models) put(M.models[k], k);
      // (somebody made now wears the game's own skin and cloth; what's only hers is thrown away with her)
      const her = NB.lulu(), k = PP.kaminer(), own = new Set(); put(her.obj, "Lulu"); put(k.obj, "Kaminer"); void own;
      const look = m => { const o = { h: m.onBeforeCompile && Object.hasOwn(m, "onBeforeCompile") ? String(m.onBeforeCompile).length : 0, k: Object.hasOwn(m, "customProgramCacheKey") }; for (const q of ["side", "opacity", "transparent", "visible", "depthWrite", "depthTest", "emissiveIntensity", "roughness", "metalness", "alphaTest", "vertexColors", "fog", "toneMapped"]) o[q] = m[q]; for (const q of ["color", "emissive"]) if (m[q]) o[q] = m[q].getHexString(); for (const q of ["map", "normalMap", "emissiveMap", "alphaMap"]) if (m[q]) o[q] = m[q].id; return JSON.stringify(o); };
      const before = new Map([...all.keys()].map(m => [m, look(m)])); window.__leaves = { C, changed: () => [...before].filter(([m, l]) => look(m) !== l).map(([m, l]) => `${all.get(m)}: ${l} → ${look(m)}`), n: before.size }; return before.size;
    }); t.check("many materials are the whole game's", n > 100, n);
    const page = () => t.L(`[document.body.className.split(" ").filter(c => /interior|finger/.test(c)).join(), !!document.getElementById("smLow"), +((document.getElementById("ahDark") || {}).style || {}).opacity || 0, !!(__lulu3d.ctx.view)].map(String).join(" ")`), clean = await page();
    for (const id of ["hmlamp", "hmpaper", "hmlobby", "hmlift", "hmempty", "hmcouch", "hmcupboard", "hmwall", "hmhook", "hmrooms", "hmsign"]) {
      await g(`(ctx.five.begin(7), ctx.five.play("${id}"), 0)`); if (!await t.until(`${X}.S.beat === "${id}" && __leaves.C.which() && __lulu3d.ctx.athome.now.t > ${id === "hmlamp" ? 9 : 4}`, id, 240000)) return; if (id === "hmlamp") t.check("(as long as the lamp turns, some of them do look different: it's measured where it happens)", (await t.L("__leaves.changed()")).length > 0); await p.evaluate(() => import("/3d/js/core/ctx.js").then(m => { m.setState("title"); })); await t.frames(6);
      const c = await t.L("__leaves.changed()"); t.check(`${id}: every material as it was`, !c.length, c.slice(0, 4).join(" | ")); t.check(`${id}: the page as it was`, await page() === clean, await page());
    }
  },
};
