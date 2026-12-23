// 🖌️ SHE PAINTS THE LABEL (features/evil/label.js), upright, with a finger, then with a stick: the claim she picks, the brush where the finger is, the crate it makes.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base({ viewport: { width: 390, height: 844 } }), {
  name: "evilwork",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot();
    await K.open("cure", "r.stock = 0"); await K.enter("cure"); await t.frames(30); await t.shot("empty");
    await K.hot("evilWork"); await t.frames(20); t.check("he asks what it cures this time", await K.answer(/everything/i)); await t.frames(60);
    t.check("the easel fills an upright phone, all of it in the picture", await t.L(`(() => { const r = __interiors.room, E = r.data.easel, V = E.mesh.position.constructor; r.set.camera.updateMatrixWorld(); return [[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]].every(([x, y]) => { const v = new V(x * E.W, y * E.H, 0).applyMatrix4(E.mesh.matrixWorld).project(r.set.camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }) && !!r.mode; })()`)); await t.shot("easel");
    // a finger along the letters
    const paint = upto => t.L(`(async () => { const { mask, GW, GH } = await import("./js/features/evil/label.js"); const M = mask(0), r = __interiors.room, E = r.data.easel, V = E.mesh.position.constructor, cv = document.querySelector("canvas");
      const P = (x, y) => { const v = new V((x - 0.5) * E.W, (0.5 - y) * E.H, 0).applyMatrix4(E.mesh.matrixWorld).project(r.set.camera); return { clientX: (v.x + 1) / 2 * innerWidth, clientY: (1 - v.y) / 2 * innerHeight }; }, send = (n, q) => cv.dispatchEvent(new PointerEvent(n, Object.assign({ bubbles: true, pointerId: 7, pointerType: "touch" }, q)));
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW * ${upto}; x++) if (M[y * GW + x]) { const q = P((x + 0.5) / GW, (y + 0.5) / GH); send("pointerdown", q); send("pointermove", q); send("pointerup", q); } return true; })()`);
    await paint(1); await t.frames(16); await t.shot("painted");
    t.check("painted: it's done by itself", await t.until(`!__interiors.room.mode`, "done", 20000)); await K.over(`__interiors.room.busy`);
    const r = await K.run("cure"); t.check(`a crate to sell (${r.stock}), and her label is kept small (${r.label && r.label.m.length} letters)`, r.stock >= 14 && r.label.claim === 0 && r.label.m.length > 40 && r.label.m.length <= 840);
    // the stick, and walking away
    await K.hot("evilWork"); await t.frames(20); await K.answer(/As seen/i); await t.frames(20);
    const s0 = (await K.run("cure")).stock; await t.stick(1, 0); await t.frames(50); await t.stick(0, 0);
    const moved = await t.L(`__interiors.room.data.easel.dots.length`); t.check(`the stick paints too (${moved} marks)`, moved > 5);
    await t.tap(1); await t.until(`!__interiors.room.mode`, "left", 20000); await K.over(`__interiors.room.busy`); await t.frames(10);
    t.check("walking away from a barely begun one keeps yesterday's label", (await K.run("cure")).label.n >= 1 && (await K.run("cure")).stock >= s0);
  },
});
