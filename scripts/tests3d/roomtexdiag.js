const R = ["bank","courthouse","police","hospital","cityhall","school","bar","beach"];
module.exports = {
  name: "roomtexdiag", viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables", save2d: { totalCoins: 500 }, fast: false,
  async run(t) {
    const g = t.game;
    const cyc = async () => { for (const room of R) {
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, "in", 90000);
      await t.frames(30);
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "out", 30000); await t.frames(6); } };
    await t.frames(10);
    await cyc();
    await t.L(`import("three").then(T => { const P = T.Texture.prototype, d = Object.getOwnPropertyDescriptor(P, "needsUpdate"); const S = window.__texS = new Map();
      Object.defineProperty(P, "needsUpdate", { set(v) { if (!S.has(this) && !this.__gone) S.set(this, new Error().stack.split("\\n").slice(2, 7).map(s => s.trim().replace(/https?:\\/\\/[^/]+/, "")).join(" < ")); d.set.call(this, v); }, configurable: true });
      const od = P.dispose; P.dispose = function () { this.__gone = true; S.delete(this); return od.apply(this, arguments); }; return true; })`);
    const m0 = await t.L(`__lulu3d.renderer.info.memory.textures`);
    await cyc();
    const m1 = await t.L(`__lulu3d.renderer.info.memory.textures`);
    const out = await t.L(`(() => { const C = {}; for (const [tx, st] of window.__texS) { C[st] = (C[st] || 0) + 1; } return Object.entries(C).sort((a, b) => b[1] - a[1]); })()`);
    console.log("TEX", m0, "->", m1);
    for (const [k, n] of out) console.log("TEXSRC", n, k);
  },
};
