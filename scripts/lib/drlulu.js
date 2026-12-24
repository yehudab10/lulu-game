// Hands for the Dr. Lulu tests: a finger that pulls a place of the face by real pointer events, and one that goes on till it's the picture.
exports.hands = async t => {
  const g = t.game, X = "__interiors.room.data.clay";
  await t.L(`(async () => { const C = await import("./js/features/drlulu/clay.js"), F = await import("./js/features/drlulu/chair.js"); const V = __interiors.room.set.camera.position.constructor, cv = document.querySelector("canvas");
    const px = u => { const c = __interiors.room.set.camera, v = F.headWorld(__interiors.room.data.clay.F, u, new V()).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, send = (n, x, y) => cv.dispatchEvent(new PointerEvent(n, { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: "touch" }));
    const drag = (z, dx, dy, side = 0) => { const h = C.holdAt(z, __interiors.room.data.clay.f, []).slice(); if (side) h[0] += side * 0.14; const [x, y] = px(h); send("pointerdown", x, y); const got = __interiors.room.data.clay.z; for (let i = 1; i <= 4; i++) send("pointermove", x + dx * i / 4, y + dy * i / 4); send("pointerup", x + dx, y + dy); return got; };
    window.__clay = { C, px, drag }; return true; })()`);
  return {
    framed: () => t.L(`(() => { const r = __interiors.room, c = r.set.camera; c.updateMatrixWorld(); return [[0, 1.2, 0], [0, -1.1, 0.4], [-1.15, 0, 0], [1.15, 0, 0]].every(u => { const [x, y] = __clay.px(u); return x > 0 && x < innerWidth && y > 8 && y < innerHeight * 0.86; }); })()`),
    pull: (z, dx, dy, side) => t.L(`__clay.drag(${JSON.stringify(z)}, ${dx}, ${dy}, ${side || 0})`),
    /** Zone by zone toward the picture, the way a patient hand would. k: how much of the way. */
    async perfect(k = 1, rounds = 4) {
      for (let r = 0; r < rounds; r++) for (const z of await g(`(${X}.zones || ctx.drlulu.debug.C.ZONES)`)) {
        await t.L(`(() => { const S = __interiors.room.data.clay, C = __clay.C, i = C.zi("${z}"), s = /L$/.test("${z}") ? -1 : 1, da = (S.want[i] - S.f[i]) * ${k}, db = (S.want[i + 1] - S.f[i + 1]) * ${k}, u = 1 / S.perPx; if (S.over) return;
          if (/brow/.test("${z}")) { if (Math.abs(da) > 0.05) __clay.drag("${z}", 0, -da * 0.22 / 1.35 * u, -s); if (Math.abs(db) > 0.05) __clay.drag("${z}", 0, -(S.want[i + 1] - S.f[i + 1]) * ${k} * 0.22 / 1.35 * u, s); return; }
          const A = /ear/.test("${z}") ? 0.36 : /cheek/.test("${z}") ? 0.34 : { chin: 0.42, smile: 0.3 }["${z}"] || 0.4, B = /ear/.test("${z}") ? 0.55 : /cheek/.test("${z}") ? 0.3 : { chin: 0.62, smile: 0.26 }["${z}"] || 0.7, one = /[LR]$/.test("${z}");
          if (Math.hypot(da, db) > 0.06) __clay.drag("${z}", (one ? s : 1) * da * A * u, -db * B * u, one ? 0 : 2.4); })()`);
        await t.frames(1);
      }
    },
    finish: async () => { await t.frames(8); await t.tap(0); await t.until(`!__interiors.room.mode`, "done", 20000); },
  };
};
/** The clinic: call(w) = this one is on the bench, and in the chair with the lens on them → hands · done(H) = let go, listen, the next. */
exports.desk = (t, K) => {
  const g = t.game, X = "__interiors.room.data.clay", R = `${K.D}.S.runs.faces`;
  const call = async w => { await g(`(${R}.wait = [${JSON.stringify(w)}], ${R}.stock = 1, __interiors.room.data.key = "x", 1)`); await t.until(`__interiors.room.data.bench.length === 1 && String(__interiors.room.data.bench[0].w) === ${JSON.stringify(String(w))}`, "on the bench", 15000); await K.hot("evilWork"); await K.over(`!${X} || !__interiors.room.mode`); await t.until(`!!(${X} && __interiors.room.mode && !${X}.over)`, "in the chair", 30000); await t.frames(30); return exports.hands(t); };
  const done = async H => { await H.finish(); await g(`(__interiors.room.data.clay = null, 1)`); await t.frames(20); await K.over(`__interiors.room.busy`); };
  return { call, done };
};
