// STORY MODE'S FIRST BUTTON WITHOUT A WAIT (ci/story-first): counted, not timed. What the first picture needs is on the graphics card while the first page stands there (features/fivemin/ahead.js),
// a little a frame, and only the one chapter's; the rest goes over behind the closed curtain, a little at a time (core/curtain.js).  STORYFIRST=print: everything that is built or drawn first after the press · STORYFIRST=on: only the third part · SLOW=5: that one on a page five times as slow
const { HOOK, line } = require("../lib/frameprobe.js");
const { WHO, look } = require("../lib/whofirst.js");
const X = "__lulu3d.ctx.five", UP = `${X}.run && !${X}.run.dead && ${X}.S.t > 0.4 && __lulu3d.state !== "title"`;
module.exports = {
  name: "storyfirst", fast: false, viewport: { width: 420, height: 292 }, save3d: { settings: { quality: "medium" } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, files = []; p.on("request", r => { const m = /fivemin\/(ch\d+)\.js/.exec(r.url()); if (m) files.push(m[1]); });
    const page = async (begin, wait) => {
      files.length = 0; await p.goto(origin + "/3d/storymode.html?test&storymode=1&shaderlog=0&enable=quiet"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X} && document.querySelector(".sm-title button")`, "the story's page", 180000)) return false;
      await p.evaluate(async () => { window.__ah = await import("/3d/js/features/fivemin/ahead.js"); window.__q = await import("/3d/js/core/ahead.js"); window.__cu = await import("/3d/js/core/curtain.js"); window.__fp.tag = () => __lulu3d.state; window.__fp.on = true; }); await p.evaluate(WHO);
      if (begin) await t.L(`(${X}.begin(${begin}), ${X}.S.done.push(...Array.from({ length: ${begin - 1} }, (_, i) => i + 1)), Object.assign(${X}.facts(), { came: "late", crossed: "honked", cake: "four" }), __lulu3d.setState("title"), 1)`);
      return !wait || await t.until("window.__ah.AHEAD.over && window.__q.aheadLeft() === 0", "her chapter is ready", 240000);
    };
    const press = async () => { const at = await p.evaluate(() => { const n = window.__fp.frames.length; window.__press = __lulu3d.frames; window.__time = __lulu3d.ctx.time; document.querySelector(".sm-title button").click(); return n; }); if (!await t.until(UP, "the picture", 240000)) return null; await t.frames(40); return (await p.evaluate(() => window.__fp.frames)).slice(at); };
    const mem = () => t.L("(r => [r.info.programs.length, r.info.memory.geometries, r.info.memory.textures])(__lulu3d.renderer)");
    await p.addInitScript(HOOK); await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/storymode/.test(k)) localStorage.removeItem(k); });

    if (process.env.STORYFIRST !== "on") {
    // 1. a new player: the beginning
    if (!await page(0, true)) return; const T = await p.evaluate(() => window.__fp.frames), A = await t.L("({ A: window.__ah.AHEAD, Q: window.__q.AHEAD })"), m0 = await mem(); await t.shot("storyfirst-page");
    // (her first shot looks back at the two of them: the gold along their edge has to belong to the lens that draws them, in every picture. fivemin/coast.js › light)
    await p.evaluate(async () => { const { hook, ctx } = await import("/3d/js/core/ctx.js"), R = window.__rim = { n: 0, wrong: 0 }; let u = null; hook("prerender", () => { if (ctx.state === "title" || ctx.view) return; if (!u) { ctx.car.obj.traverse(o => { if (!u && o.isMesh) for (const m of [].concat(o.material)) { const q = m.userData.smRim && ctx.renderer.properties.get(m).uniforms; if (q && q.uRimSun) u = q.uRimSun.value; } }); if (!u) return; }
      const c = ctx.camera, k = ctx.car; if ((c.position.x - k.pos.x) * Math.sin(k.h) + (c.position.z - k.pos.z) * Math.cos(k.h) < 1) return; c.updateMatrixWorld(); R.n++; if (ctx.lights.sunOffset.clone().transformDirection(c.matrixWorldInverse).dot(u) < 0.9) R.wrong++; }, -1e5); });
    const F = await press(); if (!F) return;
    const cu = await t.L("window.__cu.CURTAIN"), q = await look(p); if (process.env.STORYFIRST === "print" || q.built.length || q.first.length) for (const w of q.all) console.log("    " + w.slice(0, 260));
    console.log("    the page:", JSON.stringify(A), "most built in one", Math.max(...T.map(f => f.prog)), "· curtain", JSON.stringify(cu.log), "· programs/shapes/pictures", m0.join(), "->", (await mem()).join());
    t.check("one chapter was got ready, and no other was fetched for it", A.A.loaded === 1 && A.A.drawn > 20 && files.every(c => c === "ch1"), files.join() + " " + JSON.stringify(A.A));
    t.check("from the press on no shader is built for what she sees", q.built.length === 0 && cu.log.reduce((n, l) => n + l.shaders, 0) === 0, q.say(q.built) + " " + JSON.stringify(cu.log));
    t.check("…and hardly one is drawn for the first time", q.first.length <= 2, q.say(q.first)); await t.shot("storyfirst-one");
    await t.until(`${X}.S.t > 4.5`, "the first shot", 120000); const rim = await t.L("window.__rim"); t.check("in every picture of her first shot the gold belongs to the lens that draws it", rim.n > 10 && rim.wrong === 0, JSON.stringify(rim));

    // 2. she presses at once: nothing waits for what isn't ready, the curtain does it
    if (!await page(0, false)) return; const G = await press(); if (!G) return; const C = await t.L("window.__cu.CURTAIN"), sum = C.log.reduce((n, l) => n + l.shaders, 0), worst = G.reduce((m, f) => f.prog > m.prog ? f : m);
    console.log("    pressed at once:", JSON.stringify(C.log), "· most built in one:", line(worst, G[0].f)); t.check("pressed at once: what's missing is built behind the curtain, and no picture builds many", C.times >= 1 && C.late === 0 && worst.prog <= 12, JSON.stringify(C.log) + " " + line(worst, G[0].f));
    t.check("…the page's own work has stopped with it", await t.L("!window.__ah.AHEAD.over"), JSON.stringify(await t.L("window.__ah.AHEAD"))); t.check("…and the game isn't held any more", await t.L("!__lulu3d.ctx.hold && !window.__cu.waiting()"));

    }
    // 3. "Go on": her own chapter, a place with a lamp of its own
    if (process.env.SLOW) await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: +process.env.SLOW });
    if (!await page(4, true)) return; const B = await t.L("window.__ah.AHEAD"); if (!await press()) return; const D = await t.L("window.__cu.CURTAIN"), n = D.log.reduce((k, l) => k + l.shaders, 0);
    console.log("    go on:", JSON.stringify(B), JSON.stringify(D.log)); if (process.env.STORYFIRST === "print" || n > 5) for (const w of (await look(p)).all.filter(w => / built /.test(w))) console.log("      " + w.slice(0, 330)); t.check("\"Go on\" gets her own place ready, lamp and all: hardly a shader is left for the curtain", B.from && !B.from.day && n <= 8, n + " " + JSON.stringify(D.log)); await t.shot("storyfirst-on");
  },
};
