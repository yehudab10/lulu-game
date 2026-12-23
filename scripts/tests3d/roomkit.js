// 💡 THE SHADERS ROOMS SHARE (ci/polish-home; features/interiors/roomkit.js).
//   • every room has the same number of lamps (the made-up ones black), and a room with them is the same picture as without
//   • the kit gives exactly the shaders rooms ask for: with it, a room's first visit has next to none of its own to make
//   • it's asked for by itself, drawn only in a quiet moment, and puts everything away
//   • the pet shop: the camera's rays don't bend its animals corner by corner
const ROOMS = ["luluHome", "bank", "police", "shopsPizza", "bar", "home", "shul"];
module.exports = {
  name: "roomkit", fast: false,
  viewport: { width: 480, height: 270 },
  query: "&enable=interiors,town,foot,law,places,shops,decor,homes,usables,pets,shul&roomkit=1",
  save2d: { totalCoins: 500 },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/interiors/roomkit.js"), import("./js/features/interiors/kitlist.js")]).then(([m, k]) => { window.__rk = m; window.__kl = k.KITLIST; return true; })`);
    await t.until(`window.__rk.KIT.done`, "the kit is made on the title", 120000);
    const K = await t.L(`Object.assign({ list: window.__kl.length }, window.__rk.KIT)`);
    t.check(`made by itself on the title: ${K.made} of ${K.list}, each linked and drawn once`, K.made === K.list && K.linked === K.list, JSON.stringify(K));
    const keys = `(window.__had = new Set(__lulu3d.renderer.info.programs.map(p => p.cacheKey)), window.__had.size)`;
    await t.L(keys);
    const enter = async id => {
      await g(`(ctx.interiors["${id}"].warm(), true)`); await t.until(`__lulu3d.ctx.interiors["${id}"].ready()`, id + " warm", 60000);
      await g(`(ctx.interiors["${id}"].enter({ exit: () => L3.setState("title") }), true)`); await t.until(`window.__interiors.room && window.__interiors.room.ready`, "inside " + id, 60000); await t.frames(3);
    };
    const out = async () => { await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "title"`, "out", 20000); await t.frames(3); };
    for (const id of ROOMS) {
      await enter(id);
      const r = await t.L(`(() => { const R = __lulu3d.renderer, sc = window.__interiors.room.set.scene; let lamps = 0, black = 0; const mine = new Map();
        sc.traverseVisible(o => { if (o.isPointLight) { lamps++; if (o.name === "LampPad") black++; } if (o.material && o.geometry) for (const m of [].concat(o.material)) { const p = R.properties.get(m).currentProgram; if (p && !window.__had.has(p.cacheKey)) mine.set(p.cacheKey, (m.name || m.type) + "|" + o.name); } });
        return { lamps, black, mine: [...mine.values()] }; })()`);
      await t.L(keys);
      t.check(`${id}: ${r.lamps} lamps (${r.black} of them black)`, r.lamps === K.lamps, JSON.stringify(r));
      t.check(`${id}: at most 3 shaders of its own to make at a first visit (${r.mine.length})`, r.mine.length <= 3, r.mine.join(" · "));
      if (id === "bank") {
        // the same picture without the black lamps: drawn twice, compared
        const d = await t.L(`(() => { const R = __lulu3d.renderer, rt = window.__interiors.room, S = rt.set, gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, shot = () => { R.render(S.scene, S.camera); const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
          const a = shot(), pads = rt.lampPads.slice(); for (const l of pads) l.visible = false; const b = shot(); for (const l of pads) l.visible = true; let off = 0, sum = 0; for (let i = 0; i < a.length; i++) { if (Math.abs(a[i] - b[i]) > 1) off++; sum += a[i]; } return { off, lit: sum / a.length }; })()`);
        t.check("the black lamps change nothing in the picture", d.off === 0 && d.lit > 20, JSON.stringify(d));
      }
      await out();
    }
    if (await g(`!!ctx.interiors.petstore`)) {
      await enter("petstore");
      const p = await t.L(`(() => { const rt = window.__interiors.room; let n = 0; rt.set.scene.traverse(o => { if (o.name === "animalMesh") n++; }); const t0 = performance.now(); for (let i = 0; i < 30; i++) rt.updateCamera(1 / 30, false); return { n, ms: (performance.now() - t0) / 30 }; })()`);
      t.check(`the pet shop: ${p.n} animals, the camera's step ${p.ms.toFixed(1)} ms (it was 40–100)`, p.n > 5 && p.ms < 12, JSON.stringify(p));
      await out();
    }
  },
};
