// A LAMP THAT GIVES A PIXEL NOTHING ISN'T WORKED OUT FOR IT (features/interiors/roomkit.js): out of its reach, or the surface turned away from it. A small scene, drawn with these shaders and with three.js's own (?roomkit=0):
// five kinds of surface (lacquer and cartoon shading among them, which are lit from behind, too), five lamps (one reaches the whole room, one without an end to it, one far out of reach, one behind everything, one made up), a spotlight and a sun, both with a shadow. The two pictures are the same.
module.exports = { name: "lampreach",
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, shot = async q => {
      await p.goto(`${origin}/3d/?test${q}`); if (!await t.until("window.__lulu3d && __lulu3d.ctx && __lulu3d.ctx.renderer", "the game " + q, 120000)) return null;
      return p.evaluate(async () => {
        await import("/3d/js/features/interiors/roomkit.js"); const T = await import("three"), W = 200, H = 150, r = __lulu3d.ctx.renderer, had = r.shadowMap.enabled, was = r.getRenderTarget(), old = new Set(r.info.programs); r.shadowMap.enabled = true; const s = new T.Scene(), c = new T.PerspectiveCamera(50, W / H, 0.1, 60); c.position.set(0, 3, 9); c.lookAt(0, 1, 0);
        const M = [new T.MeshStandardMaterial({ color: "#a9743f", roughness: 0.4 }), new T.MeshLambertMaterial({ color: "#5f8fbf" }), new T.MeshPhongMaterial({ color: "#8fbf5f" }), new T.MeshPhysicalMaterial({ color: "#bf3f3f", clearcoat: 1 }), new T.MeshToonMaterial({ color: "#bfaf3f" }), new T.MeshStandardMaterial({ color: "#cccccc", side: T.DoubleSide })];
        M.slice(0, 5).forEach((m, i) => { const o = new T.Mesh(new T.IcosahedronGeometry(0.8, 3), m); o.position.set(-3.6 + i * 1.8, 1, 0); o.castShadow = o.receiveShadow = true; s.add(o); }); const floor = new T.Mesh(new T.PlaneGeometry(14, 10).rotateX(-Math.PI / 2), M[5]); floor.receiveShadow = true; s.add(floor);
        const P = (col, i, d, x, y, z) => { const l = new T.PointLight(col, i, d, 1.5); l.position.set(x, y, z); s.add(l); }; P("#ffd9a0", 12, 14, -2, 4, 3); P("#a0c8ff", 4, 0, 4, 2, 2); P("#ff6040", 20, 2.2, 0, 2.2, 1.6); P("#40ff60", 30, 3, 0, 1, 40); P("#ff40ff", 9, 8, 0, 1, -4); P("#000000", 0, -1, 0, -50, 0);
        const sp = new T.SpotLight("#ffffff", 30, 12, 0.5, 0.4, 1.2); sp.position.set(3, 5, 3); sp.castShadow = true; s.add(sp, sp.target); const sun = new T.DirectionalLight("#fff4e0", 0.8); sun.position.set(-5, 6, 2); sun.castShadow = true; s.add(sun);
        const rt = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4); s.updateMatrixWorld(true); c.updateMatrixWorld(true); r.setRenderTarget(rt); r.render(s, c); r.render(s, c); r.readRenderTargetPixels(rt, 0, 0, W, H, px); const mine = r.info.programs.filter(q => !old.has(q)), bad = mine.filter(q => q.diagnostics && !q.diagnostics.runnable).length, n = mine.length; r.setRenderTarget(was); r.shadowMap.enabled = had; return { px: [...px], bad, n, mine: T.ShaderChunk.lights_fragment_begin.includes("FACED") };
      });
    };
    const a = await shot(""), b = await shot("&roomkit=0"); if (!a || !b) return; let most = 0, dif = 0, lit = 0; for (let i = 0; i < a.px.length; i++) { const d = Math.abs(a.px[i] - b.px[i]); if (d) dif++; if (d > most) most = d; if (i % 4 < 3 && b.px[i] > 40) lit++; }
    t.check("the shaders are made, both times", a.bad === 0 && b.bad === 0 && a.n > 5 && a.n === b.n, `${a.n} ${a.bad} / ${b.n} ${b.bad}`); t.check("once with it, once without", a.mine && !b.mine); t.check("there's light in the picture", lit > 20000, String(lit)); t.check("and it's the same picture", most <= 1 && dif < 200, `${dif} values differ, most ${most}`);
    t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  } };
