// 🎬 Three things seen while the promo films were made (ci/filmbugs): the camels on the road south are waited for by EVERYBODY (rental/drive.js), cousin
// Dudi's legs are inside the bathtub (richcrime/studio.js), and a new picture on a Times Square screen never arrives as a white flash (timessq/screens.js).
module.exports = {
  name: "filmbugs", viewport: { width: 844, height: 390 }, query: "&enable=town,world,deadsea,foot,abroad,jerusalem,telaviv,interiors,perks,pins,atmos,sherut,km101,rental,manhattan,timessq,richcrime,law",
  save2d: { totalCoins: 400, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room", D = "ctx.rental.debug.X.D"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "playing", 60000);

    // ── the screens: the brightest a changing picture gets, against the same picture at rest ──
    await g(`(window.__go = null, ctx.manhattan.debug.go({ x: -80, z: 100, h: 0 }, 0).then(v => { window.__go = !!v; }), true)`);
    if (await t.until(`window.__go === true && !!(__lulu3d.ctx.timessq.debug.T.X && __lulu3d.ctx.timessq.debug.T.X.ready())`, "Times Square-ish, painted", 90000)) {
      const lit = await t.L(`import("three").then(THREE => {
        const c = __lulu3d.ctx, r = c.renderer, X = c.timessq.debug.T.X, rt = new THREE.WebGLRenderTarget(64, 64), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 900), was = X.mesh.parent, px = new Uint8Array(64 * 64 * 4);
        sc.add(X.mesh); X.mesh.updateMatrixWorld(true); cam.position.set(-80, 30, 130); cam.lookAt(-80, 34, 330); cam.updateMatrixWorld(true);
        const look = q => { X.tick(q, 1); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, 64, 64, px); r.setRenderTarget(null); let sum = 0, white = 0, n = 0; for (let i = 0; i < px.length; i += 4) { const m = px[i] + px[i + 1] + px[i + 2]; if (m < 6) continue; n++; sum += m / 765; if (Math.min(px[i], px[i + 1], px[i + 2]) > 235) white++; } return { l: sum / n, w: white / n, n }; };
        X.tick(100, 1); const ids = c.timessq.screens || []; X.shown.forEach((ad, k) => 0); const S = c.timessq.debug.SCREENS || []; for (const s of S) { const ad = X.shown[S.indexOf(s)]; if (ad) X.set(s.id, ad, true); }
        const rest = look(103), blink = look(100.001); was.add(X.mesh); rt.dispose(); return { rest, blink, S: S.length }; })`);
      t.check(`💡 a new picture on ${lit.S} screens: a soft blink, not a white one (light ${lit.rest.l.toFixed(2)} → ${lit.blink.l.toFixed(2)}, white ${(lit.blink.w * 100).toFixed(0)} %)`, lit.S > 5 && lit.blink.n > 200 && lit.blink.l > lit.rest.l && lit.blink.l < lit.rest.l + 0.25 && lit.blink.w < lit.rest.w + 0.12, JSON.stringify(lit));
    }

    // ── the bathtub ──
    await g(`(ctx.interiors.richStudio.enter({ exit: () => 0 }), true)`);
    if (await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "richStudio" && !!${R}.byId.dudi`, "the river, in the back room", 60000)) {
      await t.frames(12); const low = await g(`(() => { const p = ${R}.byId.dudi.p, V = p.obj.position.clone(), out = {}; for (const l of ["Leg_L", "Leg_R"]) { const b = p.limbs[l]; b.updateWorldMatrix(true, true); out[l] = b.getWorldScale(V.clone()).x; } return out; })()`);
      t.check("🛁 his legs are in the tub, folded away", low.Leg_L < 0.01 && low.Leg_R < 0.01, JSON.stringify(low)); await t.shot("tub"); await g(`(${R}.leave(), true)`); await t.frames(10);
    }

    // ── the camels: sixty herds, played by the game's own step without drawing them (she comes from both ends, at different speeds; cars where the road puts them) ──
    await g(`(ctx.rental.S.out = { s: 1900, dir: 1, gas: 1, hits: 0, cam: 0, ins: false, dep: 40, photos: [], crates: 0, bags: 0, cold: 0, mirror: 1, at: "road", gone: true }, ctx.rental.debug.road(), true)`);
    if (!await t.until(`__lulu3d.state === "rentalDrive" && !!__lulu3d.${D}`, "the road south", 60000)) return;
    const h = await t.L(`Promise.all([import("./js/features/rental/road.js"), import("./js/input.js")]).then(([R, I]) => {
      const c = __lulu3d.ctx, D = c.rental.debug.X.D, out = c.rental.S.out, step = c.rental.debug.drive.update; let seed = 11; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; }, res = { herds: 0, through: 0, never: 0, waited: 0, slow: 0, ex: [] };
      for (let n = 0; n < 60; n++) {
        const dir = n % 2 ? -1 : 1, s0 = D.herdS - dir * 124, p = R.at(s0, dir * R.LANE), v = [10, 17, 24][n % 3]; D.car.place(p.x, p.z, p.h + (dir > 0 ? 0 : Math.PI)); D.car.vx = Math.sin(D.car.h) * v; D.car.vz = Math.cos(D.car.h) * v; D.s = s0; D.d = dir * R.LANE; D.dirNow = dir; D.turnT = 0; D.herdOn = 0; D.herdPush = 0; D.ev = { tr: 1, trGone: 1, rev: 1, lorry: 1, bed: 1, melons: 1, herdSaid: 1, self: 1, rub: 1, turn: 1 }; D.bedOn = false; out.gas = 1; out.hits = 0;
        for (const q of D.cars) { if (q.role) { q.on = false; continue; } q.dir = rnd(0, 1) < 0.5 ? dir : -dir; q.s = s0 + dir * rnd(-150, 330); if (Math.abs(q.s - s0) < 30) q.s += 60 * dir; q.d = q.dir * R.LANE; q.v = q.want = rnd(15, 28); q.over = 0; q.honk = 0; q.on = true; }
        const hit = {}, still = {}; let was = false, i = 0; for (; i < 60 * 70; i++) {
          I.input.throttle = D.s * dir > (D.herdS - dir * 30) * dir ? 0 : 0.6; I.input.steer = 0; const a = D.car.h, w = R.at(D.s, dir * R.LANE); D.car.h = w.h + (dir > 0 ? 0 : Math.PI); const sp = D.car.vF; D.car.vx = Math.sin(D.car.h) * sp; D.car.vz = Math.cos(D.car.h) * sp; D.car.pos.x = w.x; D.car.pos.z = w.z; void a;
          step(1 / 60, {}); if (D.herdOn) was = true; else if (was) break;
          if (D.herdOn) for (const b of D.herd) { const hs = D.herdS + (b.i % 2) * 1.6; for (const q of D.cars) if (q.on && Math.abs(q.s - hs) < 2.2 * q.k + 0.45 && Math.abs(q.d - b.d) < 2.1) hit[q.i] = [+(q.s - hs).toFixed(1), +b.d.toFixed(1), +q.v.toFixed(1), q.dir]; }
          if (D.herdOn) for (const q of D.cars) if (q.on && q.v < 0.4 && Math.abs(q.s - D.herdS) < 40) still[q.i] = 1;
        }
        res.herds++; if (!was || i >= 60 * 70) res.never++; const k = Object.values(hit); if (k.length) { res.through++; if (res.ex.length < 4) res.ex.push(k[0]); } if (Object.keys(still).length) res.waited++; res.slow = Math.max(res.slow, i / 60);
      }
      I.input.throttle = 0; return res; })`);
    t.check(`🐪 ${h.herds} herds: no car goes through a camel (${h.through})`, h.herds === 60 && h.through === 0, JSON.stringify(h.ex)); t.check(`…cars stop and wait, like she does (at ${h.waited} of them)`, h.waited > 20, String(h.waited)); t.check(`…and every herd gets across (the longest took ${h.slow.toFixed(0)} s)`, h.never === 0 && h.slow < 60, JSON.stringify(h));
    await g(`(ctx.rental.debug.stop(), 1)`);
  },
};
