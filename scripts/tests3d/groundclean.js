// 🧱 THE GROUND STAYS UNDER THE PAVING (ci/glowup2, 2026-12-22): the world's ground was one 1.8 km quad — its depth lost so much
// precision near the lens that patches of grass were drawn OVER streets lying 3 cm above it, a frame at a time (up to 58 % of
// the lower picture in Tel Aviv). The ground is painted magenta here and the lens nudged 24 times: hardly any may show on a
// pavement. + the night: the towns' lamps light the street (a pool at every lamp, lamps every ~25 m abroad), the Kotel's
// lanterns light its paving through atmos' own meshes, and the Wall at night keeps its stones' own colours (no flat glow).
const GREEN = `(() => { const r = ctx.renderer, gl = r.getContext(), cam = ctx.camera, G = ctx.world.ground, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(w * h * 4), out = [], p0 = cam.position.clone();
  G.material.emissive.set("#ff00ff"); G.material.emissiveIntensity = 3;
  for (let i = 0; i < 24; i++) { cam.position.set(p0.x + Math.sin(i * 1.7) * 0.6, p0.y + Math.sin(i * 0.9) * 0.2, p0.z + Math.cos(i * 2.3) * 0.6); cam.updateMatrixWorld(true); r.render(ctx.scene, cam); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    let k = 0, t = 0; for (let y = 0; y < h * 0.45; y += 3) for (let x = 0; x < w; x += 3) { const j = (y * w + x) * 4; t++; if (b[j] > b[j + 1] + 60 && b[j + 2] > b[j + 1] + 60) k++; } out.push(Math.round(k / t * 100)); }
  cam.position.copy(p0); G.material.emissive.set("#000000"); G.material.emissiveIntensity = 1; return out; })()`;
module.exports = {
  name: "groundclean",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) return;
    const time = w => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`);
    const put = (x, z, h) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = F.h = F.camYaw = ${h}; if (ctx.cam.free) { ctx.cam.free.yaw = ${h}; ctx.cam.free.pitch = 0.2; } return true; })()`);
    await time("noon");
    for (const [name, x, z, h] of [["Jaffa Gate", 3, 244, 0], ["Yaffo St", 9.4, -62, 0], ["HaNevi'im St", 120, -60, 0]]) {
      await put(x, z, h); await t.frames(20);
      const r = await g(GREEN);
      t.check(`${name}: the ground never shows over the paving (worst of 24 frames ${Math.max(...r)} %)`, Math.max(...r) <= 4, r.join(" "));
    }
    t.check("the ground is a grid of small pieces near her, the same 1.8 km plane", await g(`(() => { const G = ctx.world.ground.geometry; G.computeBoundingBox(); return G.index.count / 3 === 128 && G.boundingBox.max.x === 900 && G.boundingBox.min.y === -900; })()`));
    await time("night"); await put(0, 372, 0); await t.frames(30);
    const N = await g(`(() => { const T = ctx.town.debug.S.T, K = ctx.jerusalem.debug.old.KW, i = ctx.atmos.info().lights; return { on: T.pools.visible, op: T.pools.material.opacity, lamps: T.lamps.length, pools: i.pools, glow: K.mat.emissiveIntensity, warm: K.mat.color.r / K.mat.color.b }; })()`);
    t.check(`at night every street lamp has its light on the ground (${N.lamps} lamps)`, N.on && N.op > 0.6 && N.lamps >= 40, JSON.stringify(N));
    t.check(`the Kotel plaza's lanterns light its paving (${N.pools} pools)`, N.pools >= 12, JSON.stringify(N));
    t.check("the Wall is lit warm in its stones' own colours, no flat glow over them", N.glow < 0.1 && N.warm > 2, JSON.stringify(N));
    await time("noon"); await t.frames(30);
    t.check("by day the Wall is its own stone again", await g(`Math.abs(ctx.jerusalem.debug.old.KW.mat.color.r - 1) < 0.05`));
  },
};
