// (measuring only, not for main) why a scene builds nearly all of its shaders anew in the middle: which of the things every shader depends on has changed (lamps, shadows, fog, what it's drawn into)
module.exports = { name: "fivewhy", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" } }, hasTouch: true, viewport: { width: 195, height: 422 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await p.evaluate(async () => { const { ctx, hook } = await import("/3d/js/core/ctx.js"), W = window.__why = { log: [], last: "", n: 0, keys: new Map(), t: 0 };
      const look = () => { const v = ctx.view, sc = v && v.scene || ctx.scene, c = {}, who = []; sc.traverseVisible(o => { if (o.isLight) { const k = o.type.replace("Light", "") + (o.castShadow ? "*" : ""); c[k] = (c[k] || 0) + 1; if (o.type !== "HemisphereLight") who.push((o.name || o.parent && o.parent.name || "?") + ":" + o.type[0] + (+o.intensity).toFixed(1)); } });
        return JSON.stringify(c) + " fog " + (sc.fog ? sc.fog.type || "y" : "-") + " env " + (sc.environment ? "y" : "-") + " sh " + ctx.renderer.shadowMap.enabled + " view " + !!v + " layers " + (v && v.camera ? v.camera.layers.mask : "") + " || " + who.length; };
      let before = 0; const f = () => { const P = ctx.renderer.info.programs.length, veil = document.getElementById("smVeil"), s = look(), frame = __lulu3d.frames; W.n++; if (P - before > 3 || s !== W.last) W.log.push([ctx.five.S.beat, W.n, P - before, veil ? (+veil.style.opacity).toFixed(2) : "0", s]); before = P; W.last = s; };
      hook("prerenderView", f); hook("prerender", f); });
    for (const [ch, beat, sec] of [[1, "night", 60], [2, "ima", 30], [4, "bunim", 30], [6, "thirtynine", 30], [6, "bigwater", 45], [5, "them", 90], [1, "climb", 20]]) {
      if (process.env.FIVE_BEAT && !process.env.FIVE_BEAT.split(",").includes(beat)) continue;
      await p.evaluate(() => { __why.log = []; __why.n = 0; }); await t.game(`(ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play("${beat}"), 0)`); const t0 = Date.now(); let b = ""; while (Date.now() - t0 < sec * 2500) { await new Promise(r => setTimeout(r, 1500)); const q = await p.evaluate(() => [__lulu3d.ctx.five.S.beat, __why.n]); b = q[0]; if (b !== beat && q[1] > 30) break; }
      for (const l of await p.evaluate(() => __why.log)) console.log("WHY", ch + ":" + beat, l.join(" | "));
    }
    t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  } };
