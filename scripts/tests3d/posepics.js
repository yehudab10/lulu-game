// 🎞️ POSE PICTURES (ci/glowup3) — not a check: people's motions as strips from the side, for before / after pairs (the owner looks at
// these). The game steps frame by frame; every EVERY-th frame is drawn once more with a lens beside her, bubbles left out.
//   POSE_TAG=before|after   POSE_DIR=<folder>   POSE_ONLY=bench,pet,people,arrest,friend    → <tag>-<name>.jpg, one row each
// Skipped unless POSE_TAG is set. Works in a worktree of main too (copy the file there).
const fs = require("fs"), path = require("path");
const E = process.env, TAG = E.POSE_TAG || "", DIR = E.POSE_DIR || path.resolve(__dirname, "..", "..", "smoke-shots");
const ONLY = (E.POSE_ONLY || "").split(",").filter(Boolean);
module.exports = {
  name: "posepics",
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  query: "&enable=places,shops,storefronts,world,town,life,atmos,foot,homes,interiors,moves,pets,useit,usables,lulu,law,houseitems" + (E.POSE_QUERY || ""),
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: E.POSE_TIER || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("posepics: pictures only (set POSE_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    const step = async n => { await t.L(`__lulu3d.setGate({ frames: ${n} })`); for (let k = 0; k < 6000; k++) { if (await t.L(`__lulu3d.gateHit()`)) return; await new Promise(r => setTimeout(r, 4)); } };
    // the lens: `side` m to her left / right, looking at her middle; the picture w × h
    await g(`(() => { const T = ctx.THREE, R0 = ctx.renderer; window.__pp = { cv: null, x: 0, n: 0,
      start(n, w = 190, h = 300) { const c = document.createElement("canvas"); c.width = n * w; c.height = h; this.cv = c; this.w = w; this.h = h; R0.setPixelRatio(2); this.x = 0; return true; },
      lens(x, z, yaw, side = 3.4, up = 1.0, look = 0.78, turn = 0) { const a = yaw + Math.PI / 2 + turn; this.cam = new T.PerspectiveCamera(30, this.w / this.h, 0.1, 400); this.cam.position.set(x + Math.sin(a) * side, up, z + Math.cos(a) * side); this.cam.lookAt(x, look, z); this.cam.updateMatrixWorld(true); return true; },
      shot() { const R = ctx.renderer, el = R.domElement, s = R.getSize(new T.Vector2()), pr = R.getPixelRatio(), rt = R.getRenderTarget(); R.setRenderTarget(null);
        const W = this.w * 1.3, H = this.h * 1.3; R.setViewport(0, 0, W, H); R.setScissorTest(false); R.clear(); R.render(ctx.view && ctx.view.scene && ctx.state === "interior" ? ctx.view.scene : ctx.scene, this.cam);
        this.cv.getContext("2d").drawImage(el, 0, el.height - H * pr, W * pr, H * pr, this.x, 0, this.w, this.h); this.x += this.w; R.setViewport(0, 0, s.x, s.y); R.setRenderTarget(rt); return true; },
      url() { return this.cv.toDataURL("image/jpeg", 0.9); } }; return true; })()`);
    const strip = async (name, n, every, lens, go, w, h, also) => {
      if (ONLY.length && !ONLY.includes(name.split("-")[0])) return;
      try {
        await g(`(window.__pp.start(${n}${w ? `, ${w}, ${h}` : ""}), window.__pp.lens(${lens}))`);
        if (go) await g(`(${go}, true)`); let held = null; if (also) held = also();
        for (let i = 0; i < n; i++) { await step(every); await g(`window.__pp.shot()`); }
        await t.L(`(__lulu3d.clearGate(), true)`);
        fs.writeFileSync(path.join(DIR, `${TAG}-${name}.jpg`), Buffer.from((await g(`window.__pp.url()`)).split(",")[1], "base64"));
        console.log("   · " + name);
      } catch (e) { console.log(`   ! ${name}: ${String(e).slice(0, 300)}`); await t.L(`(__lulu3d.clearGate(), true)`).catch(() => {}); }
    };
    const want = k => !ONLY.length || ONLY.includes(k);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY", 120000)) return;
    if (ONLY.includes("ima")) {          // (alone, with POSE_QUERY=",decor": her house stands by the highway — walking in at Ima's front door)
      if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.doors.ima.debug.f`, "at Ima's", 60000);
      await g(`(() => { window.__pp.put = (x, z, y) => { const F = ctx.foot.debug.F; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = y; F.h = y; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = y; }; return true; })()`);
      await g(`(() => { const f = ctx.doors.ima.debug.f; if (!f) return false; const v = new ctx.THREE.Vector3(); f.mesh.updateWorldMatrix(true, false); v.copy(f.c).applyMatrix4(f.mesh.matrixWorld); const n = new ctx.THREE.Vector3(0, 0, f.out).transformDirection(f.mesh.matrixWorld); window.__pp.put(v.x + n.x * 3, v.z + n.z * 3, Math.atan2(-n.x, -n.z)); return true; })()`); await t.frames(120);
      const d = await g(`(() => { const f = ctx.doors.ima.debug.f; let b = null; ctx.foot.spots().forEach(sp => { const w = sp.walkIn; if (!w || w.n !== 0.7) return; let at = null; try { at = w.at ? w.at() : sp.pos(); } catch (e) { return; } if (at && at.nx != null) b = { x: at.x, z: at.z, nx: at.nx, nz: at.nz }; }); return { f: !!f, b }; })()`);
      console.log("   · ima " + JSON.stringify(d));
      if (d.b) { const q = d.b, y = Math.atan2(-q.nx, -q.nz); await g(`(window.__pp.put(${q.x + q.nx * 3.2}, ${q.z + q.nz * 3.2}, ${y}), true)`); await t.frames(150); await g(`(window.__pp.put(${q.x + q.nx * 3.2}, ${q.z + q.nz * 3.2}, ${y}), true)`); await t.frames(8);
        await strip("ima-door", 12, 3, `${q.x}, ${q.z}, ${y}, 5.4, 1.9, 1.0, 1.0`, `true`, 240, 260, () => t.page.keyboard.down("w")); await t.page.keyboard.up("w"); }
      return;
    }
    if (ONLY.includes("shuk")) {          // (alone, with POSE_QUERY="&abroad=il&town=jerusalem": Bracha hands her the rugelach)
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 60000);
      await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, true)`);
      await t.L(`import("./js/features/shops/goods.js").then(m => { window.__pp.gd = m; return true; })`);
      await g(`(() => { const D = ctx.town.debug, L = ctx.jerusalem.debug.shuk.lane(), p = D.pt("Machane Yehuda St", -30, L.front - 0.8), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = 0; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0; return true; })()`);
      await t.until(`Object.keys(__lulu3d.ctx.jerusalem.debug.shuk.SH.K).length > 0`, "the sellers", 20000); await t.frames(60);
      const c = await g(`(() => { const K = ctx.jerusalem.debug.shuk.SH.K, P = ctx.foot.pos; let b = null; for (const id in K) { const o = K[id].p.obj, v = o.getWorldPosition(new ctx.THREE.Vector3()), d = Math.hypot(v.x - P.x, v.z - P.z); if (!b || d < b.d) b = { id, d, x: v.x, z: v.z, px: P.x, pz: P.z }; } return b; })()`);
      console.log("   · seller " + JSON.stringify(c));
      await strip("shuk-buy", 10, 4, `${(c.x + c.px) / 2}, ${(c.z + c.pz) / 2}, ${Math.atan2(c.x - c.px, c.z - c.pz)}, 4.2, 1.9, 1.0, 0.7`, `window.__pp.gd.serve(ctx.jerusalem.debug.shuk.SH.K["${c.id}"].p, ctx.foot.debug.F.lulu, "jrug", { step: 0.5 })`, 240, 260);
      return;
    }
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 120000)) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.debug.S.T && __lulu3d.ctx.town.debug.S.T.benches`, "in Midwood", 60000)) return;
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(99999), true)`);
    if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    await t.L(`Promise.all([import("./js/core/people.js"), import("./js/models.js"), import("./js/features/useit/index.js"), import("./js/features/town/plan.js"), import("./js/features/party/remote.js")]).then(async ([P, M, U, PL, RM]) => { await M.ensureModels(["copPerson", "luluPerson", "npcMan", "npcWoman"]).catch(() => {}); Object.assign(window.__pp, { P, M, U, PL, RM }); return true; })`);
    await g(`(() => { const W = window.__pp, F0 = ctx.foot.debug.F, l = ctx.useit.debug.seatsNear(F0.pos.x, F0.pos.z, 1e6).filter(q => q.kind === "bench" || !q.kind).sort((a, b) => a.x - b.x || a.z - b.z), o = l[Math.floor(l.length / 2)], h = o.rot; W.b = { x: o.x, z: o.z, rot: h };
      W.put = (x, z, y) => { const F = ctx.foot.debug.F; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = y; F.h = y; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = y; };
      W.at = (f, r) => ({ x: W.b.x + Math.sin(h) * f + Math.cos(h) * r, z: W.b.z + Math.cos(h) * f - Math.sin(h) * r }); const p = W.at(2.1, 0); W.put(p.x, p.z, h + Math.PI); return true; })()`);
    await t.frames(40);
    const B = `window.__pp.b`;
    if (want("bench")) await t.key("e");
    await strip("bench-down", 12, 4, `${B}.x + Math.sin(${B}.rot) * 0.6, ${B}.z + Math.cos(${B}.rot) * 0.6, ${B}.rot, 4.2, 1.0, 0.75, Math.PI`, `window.__pp.press = 1`);
    if (want("bench")) { await t.frames(20); }
    await strip("bench-up", 9, 3, `${B}.x + Math.sin(${B}.rot) * 0.6, ${B}.z + Math.cos(${B}.rot) * 0.6, ${B}.rot, 4.2, 1.0, 0.75, Math.PI`, `ctx.useit.debug.standUp()`);
    await t.frames(30);
    // a townsman + a cop: the poses one after the other
    const open = `(() => { const W = window.__pp, p = W.at(3.4, 3); return p; })()`;
    await g(`(() => { const W = window.__pp, p = ${open}; W.spot = p; W.path = W.at(3.2, 1.5); const a = W.at(6, 6); W.put(a.x, a.z, W.b.rot); W.man = W.P.spawnPerson("npcMan"); W.man.obj.position.set(p.x, 0, p.z); W.man.obj.rotation.y = W.b.rot; ctx.scene.add(W.man.obj); W.opt = {};
      W.tick = () => { if (W.man) W.man.update(1 / 30, W.opt); if (W.fr) W.fr(1 / 30); }; if (!W.hooked) { W.hooked = true; const r = ctx.frame; } return true; })()`);
    const drive = async (name, n, every, seq, who = "man", w, h) => {          // (seq: [[from frame, opts]…]; stepped by hand, so both sides get the same frames)
      if (ONLY.length && !ONLY.includes(name.split("-")[0])) return;
      await g(`(() => { const W = window.__pp; W.start(${n}${w ? `, ${w}, ${h}` : ""}); W.lens(W.spot.x, W.spot.z, W.b.rot, 3.6, 1.05, 0.85, -0.5); const p = W[${JSON.stringify(who)}], S = ${JSON.stringify(seq)}; for (let i = 0; i < 30; i++) p.update(1 / 30, {}); W.info = { npc: !!p.npc, look: !!p.look, tier: p.tier };
        for (let f = 0, k = 0; k < ${n}; f++) { let o = {}; for (const [a, q] of S) if (f >= a) o = q; p.update(1 / 30, o); if (f % ${every} === ${every} - 1) { p.obj.updateMatrixWorld(true); if (p.handOff) p.handOff(); W.shot(); k++; } } return true; })()`);
      fs.writeFileSync(path.join(DIR, `${TAG}-${name}.jpg`), Buffer.from((await g(`window.__pp.url()`)).split(",")[1], "base64")); console.log("   · " + name + " " + JSON.stringify(await g(`window.__pp.info`)));
    };
    await drive("people-sit", 12, 2, [[4, { sit: true }], [18, {}]]);
    await drive("people-walk", 12, 2, [[0, { walk: 1.6 }]]);
    await drive("people-talk", 12, 2, [[3, { wave: true }], [10, { point: true }], [17, { talk: true }]]);
    await g(`(() => { const W = window.__pp; W.man.obj.removeFromParent(); const L = W.P.spawnPerson("luluPerson"); W.fl = L; L.obj.position.set(W.spot.x, 0, W.spot.z); L.obj.rotation.y = W.b.rot; ctx.scene.add(L.obj); L.every = () => 1; const cf = null; return true; })()`);
    await drive("people-lulu", 12, 2, [[3, { wave: true }], [10, { sit: true }], [20, {}]], "fl");
    if (want("arrest")) {
      await t.L(`import("./js/features/law/scene.js").then(m => { window.__pp.cuffs = m.cuffs; return true; })`);
      await g(`(() => { const W = window.__pp, c = W.cuffs(); c.position.set(0, 0.86, 0.2); W.fl.obj.add(c); W.cf = c; return true; })()`);
      await drive("arrest-lulu", 8, 3, [[4, { cuffed: true }], [12, { cuffed: true, walk: 1.5 }]], "fl");
      await g(`(() => { const W = window.__pp; W.fl.obj.removeFromParent(); W.man = W.P.spawnPerson("npcMan"); W.man.obj.position.set(W.spot.x, 0, W.spot.z); W.man.obj.rotation.y = W.b.rot; ctx.scene.add(W.man.obj); W.man.obj.add(W.cf); return true; })()`);
      await drive("arrest-man", 8, 3, [[4, { cuffed: true }], [12, { cuffed: true, walk: 1.5 }]], "man");
      await g(`(window.__pp.cf.removeFromParent(), window.__pp.man.obj.removeFromParent(), true)`);
    }
    if (want("hand")) {          // (one hands something to the other: a townsman, a skinned Lulu, 1.5 m apart; then the pizza shop's counter)
      await t.L(`Promise.all([import("./js/core/handover.js"), import("./js/features/shops/goods.js")]).then(([h, gd]) => { window.__pp.hand = h; window.__pp.gd = gd; return true; })`);
      const duo = async (name, giveBy, keyA, dist, id) => {
        await g(`(() => { const W = window.__pp, h = W.b.rot + 1.57; W.start(12, 220, 260); W.log = []; const mk = (key, s) => { const p = W.P.spawnPerson(key); p.obj.position.set(W.spot.x + Math.sin(h) * s * ${dist / 2}, 0, W.spot.z + Math.cos(h) * s * ${dist / 2}); p.obj.rotation.y = h + (s > 0 ? Math.PI : 0); ctx.scene.add(p.obj); p.every = () => 1; p.idleOn = false; return p; };
          for (const q of [W.fl, W.man]) if (q) q.obj.removeFromParent(); W.lens(W.spot.x, W.spot.z, h, -3.9, 1.35, 0.95); const A = mk("${keyA}", -1), B = mk("luluPerson", 1); for (let i = 0; i < 30; i++) { A.update(1 / 30, {}); B.update(1 / 30, {}); }
          W.gd.serve(${giveBy === "A" ? "A, B" : "B, A"}, "${id}", { then: ${giveBy === "A" ? '"eat"' : '"pocket"'} });
          for (let f = 0, k = 0; k < 12; f++) { A.update(1 / 30, {}); B.update(1 / 30, {}); A.obj.updateMatrixWorld(true); B.obj.updateMatrixWorld(true); for (const q of [A, B]) if (q.handOff) q.handOff(); W.hand.handTick(1 / 30); if (f % 3 === 2) { W.shot(); k++; } if (f === 11) { const a = A.palm(new ctx.THREE.Vector3()), b = B.palm(new ctx.THREE.Vector3()); W.log = { a: A.hand && Object.assign({}, A.hand), b: B.hand && Object.assign({}, B.hand), gap: a.distanceTo(b), pa: a.toArray(), pb: b.toArray(), sa: A.shoulder(new ctx.THREE.Vector3()).toArray(), sb: B.shoulder(new ctx.THREE.Vector3()).toArray(), la: A.armLen(), lb: B.armLen() }; } }
          for (const q of [A, B]) q.obj.removeFromParent(); return true; })()`);
        fs.writeFileSync(path.join(DIR, `${TAG}-${name}.jpg`), Buffer.from((await g(`window.__pp.url()`)).split(",")[1], "base64")); console.log("   · " + name + " " + JSON.stringify(await g(`window.__pp.log`), (k, v) => (typeof v === "number" ? +v.toFixed(2) : v)));
      };
      await duo("hand-buy", "A", "npcMan", 1.5, "slice"); await duo("hand-give", "B", "npcWoman", 1.1, "babka");
    }
    if (want("door")) {          // (walking into a shop: the stick held at its door)
      await g(`(() => { const D = ctx.doors.list(), fr = ctx.storefronts.fronts().filter(f => f.door && f.st && ctx.storefronts.stateOf(f) === "open"); let b = null; for (const f of fr) for (const d of D) { const k = Math.hypot(d.x - f.door.x, d.z - f.door.z); if (d.kind === "swing" && k < 3 && (!b || k < b.k)) b = { k, x: d.x + d.nx * 3, z: d.z + d.nz * 3 }; } if (b) window.__pp.put(b.x, b.z, 0); return b; })()`); await t.frames(150);
      const all = await g(`(() => { const P = ctx.foot.pos, L = ctx.doors.list(), out = []; ctx.foot.spots().forEach(sp => { if (!sp.walkIn || !sp.door) return; let at = null; try { at = sp.pos ? sp.pos() : sp; } catch (e) { return; } if (!at || at.nx == null || Math.hypot(at.x - P.x, at.z - P.z) > 6) return; let b = null;
        for (const d of L) { const k = Math.hypot(d.x - at.x, d.z - at.z), n = (d.x - at.x) * at.nx + (d.z - at.z) * at.nz, u = Math.abs((d.x - at.x) * at.nz - (d.z - at.z) * at.nx); if (n < 0 && u < 1.6 && k < 6 && (!b || k < b.k)) b = { k, n, u, x: at.x, z: at.z, nx: at.nx, nz: at.nz, dx: d.x, dz: d.z, i: d.i, kind: d.kind, mat: d.mat, w: d.w, sh: sp.short }; } if (b) out.push(b); }); return out; })()`);
      console.log("   · doors " + JSON.stringify(all.map(d => [d.sh, d.kind, d.mat, +d.n.toFixed(1), +d.u.toFixed(1), d.w])));
      const d = all.filter(q => q.kind === "swing").sort((a, b) => Math.abs(a.n) - Math.abs(b.n))[0] || all[0], y = Math.atan2(-d.nx, -d.nz);
      const back = q => `(window.__pp.put(${d.x} + ${d.nx} * ${q}, ${d.z} + ${d.nz} * ${q}, ${y}), true)`;
      await g(back(5)); await t.frames(200); await g(back(1.9)); await t.frames(10);
      await strip("door-shop", 12, 3, `${(d.dx + d.x) / 2}, ${(d.dz + d.z) / 2}, ${y}, 5.4, 1.9, 1.0, 1.0`, `true`, 240, 260, () => t.page.keyboard.down("w"));
      console.log("   · reach " + JSON.stringify(await g(`({ i: ctx.doors.reaching.i, ok: ctx.doors.reaching.ok, want: ${d.i}, w: ctx.doors.reaching.h.w, log: ctx.doors.debug.D.log.slice(-4), st: L3.state })`)));
    }
    if (want("door")) await t.page.keyboard.up("w");
    if (want("car")) {          // (out of her car and back in)
      await g(`(ctx.foot.end("test"), true)`); await t.frames(10); if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`); await t.frames(10);
      const at = `(() => { const c = ctx.car; return c; })()`;
      const v = await g(`(() => { const c = ctx.car; return { x: c.pos.x, z: c.pos.z, h: c.h != null ? c.h : c.model.rotation.y }; })()`);
      const L = `${v.x} + Math.cos(${v.h}) * 0.9, ${v.z} - Math.sin(${v.h}) * 0.9, ${v.h}, 4.6, 1.5, 0.85, 0.45`;
      await strip("car-out", 10, 2, L, `ctx.foot.start("droveOff")`, 240, 260);
      await t.frames(60);
      await strip("car-in", 12, 2, L, `ctx.foot.debug.press ? ctx.foot.debug.press() : 0`, 240, 260, () => t.page.keyboard.press("e", { delay: 60 }));
    }
    if (want("makolet") || want("gift")) {          // (on the street: the makolet's keeper; a neighbour given a kugel)
      await t.L(`Promise.all([import("./js/features/shops/goods.js"), import("./js/features/houseitems/act.js")]).then(([a, b]) => { window.__pp.gd = a; window.__pp.act = b; return true; })`);
      const m = await g(`(() => { const C = ctx.shops.debug.counter.COUNTERS.makolet.frame(); window.__pp.put(C.me.x, C.me.z, Math.atan2(C.look.x - C.me.x, C.look.z - C.me.z)); return { mx: C.me.x, mz: C.me.z, kx: C.keeper.x, kz: C.keeper.z }; })()`);
      if (want("makolet") && await t.until(`__lulu3d.ctx.shops.debug.counter.K.makolet && __lulu3d.ctx.shops.debug.counter.K.makolet.p.obj.parent`, "the makolet's keeper", 30000)) { await t.frames(30);
        await strip("makolet-buy", 10, 4, `${(m.mx + m.kx) / 2}, ${(m.mz + m.kz) / 2}, ${Math.atan2(m.kx - m.mx, m.kz - m.mz)}, 4.4, 1.7, 0.95, 0.3`, `window.__pp.gd.serve(ctx.shops.debug.counter.K.makolet.p, ctx.foot.debug.F.lulu, "pepper", { step: 0.5 })`, 240, 260); }
      if (want("gift")) {
        const q = await g(`(() => { const P = ctx.foot.pos, l = ctx.homes.debug.CR.peds.filter(p => p.x != null && p.look !== "kid" && p.type !== "dog" && p.type !== "scooter").sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!l) return null; window.__pp.ped = l; l.chatT = 9; const y = (l.h || 0) + Math.PI; window.__pp.put(l.x + Math.sin(l.h || 0) * 1.3, l.z + Math.cos(l.h || 0) * 1.3, y); return { x: l.x, z: l.z, y }; })()`);
        console.log("   · ped " + JSON.stringify(q)); await t.frames(20);
        const r = await g(`(() => { const l = window.__pp.ped, P = ctx.foot.pos; return { x: (l.x + P.x) / 2, z: (l.z + P.z) / 2, h: Math.atan2(l.x - P.x, l.z - P.z), d: Math.hypot(l.x - P.x, l.z - P.z) }; })()`);
        await strip("gift-ped", 10, 4, `${r.x}, ${r.z}, ${r.h}, -4.2, 1.6, 0.95`, `(() => { const l = window.__pp.ped, o = new ctx.THREE.Object3D(); o.position.set(l.x, 2, l.z); o.updateMatrixWorld(); window.__pp.act.play("GIVE", { target: { obj: o, ped: l }, prop: () => window.__pp.gd.goodModel("babka") || window.__pp.gd.goodModel("knots") }); return true; })()`, 240, 260); console.log("   · gift d " + r.d);
      }
    }
    if (want("market")) {
      await g(`(ctx.interiors[Object.keys(ctx.interiors).find(k => /market/i.test(k))].enter(), true)`); await t.until(`window.__interiors && __interiors.room && __interiors.room.byId.deli`, "the supermarket", 60000); await t.frames(30);
      await t.L(`import("./js/features/shops/goods.js").then(m => { window.__pp.gd = m; return true; })`);
      const c = await g(`(() => { const rt = __interiors.room, s = rt.byId.deli.p.obj.position; rt.lulu.obj.position.set(s.x, rt.lulu.obj.position.y, s.z + 1.7); rt.lulu.obj.rotation.y = Math.PI; return { x: s.x, z: s.z + 0.85 }; })()`);
      await strip("market-deli", 10, 4, `${c.x}, ${c.z}, Math.PI, 2.6, 1.9, 1.2, 0.7`, `window.__pp.gd.serve(__interiors.room.byId.deli.p, __interiors.room.lulu, "knots", { then: "eat", low: 1.16, step: 0.12 })`, 240, 260);
    }
    if (want("food")) {          // (the food delivery: the customer catches the dish)
      await g(`(ctx.foot.end("test"), ctx.town.active && ctx.town.leave("test"), true)`); await t.frames(10); if (await g(`L3.state`) !== "playing") await g(`(L3.setState("playing"), true)`); await t.frames(5);
      await g(`(ctx.hustle.start("delivery", { food: "kugel", dist: 60 }), true)`); await t.frames(60);
      const c = await g(`(() => { const j = ctx.hustle.job || (ctx.hustle.debug && ctx.hustle.debug.J && ctx.hustle.debug.J.job); if (!j || !j.customer) return { no: Object.keys(ctx.hustle) }; const o = j.customer.obj.position, r = ctx.world.road.point(j.dropS, 5.2, {}); ctx.car.place(r.x, r.z, r.h); ctx.car.s = j.dropS; ctx.car.d = 5.2; ctx.car.vx = ctx.car.vz = 0; return { x: o.x, z: o.z, h: j.customer.obj.rotation.y, phase: j.phase }; })()`);
      console.log("   · food " + JSON.stringify(c));
      if (c.x != null) await strip("food-catch", 12, 3, `${c.x}, ${c.z}, ${c.h}, 4.2, 1.6, 1.1, -0.7`, `true`, 240, 260);
    }
    if (want("cars")) {          // (dark paint at noon: black, navy, wine red + a silver one, kerb cars of the near build)
      await t.L(`import("./js/features/town/carshape.js").then(m => { window.__pp.cs = m; return true; })`);
      const c = await g(`(() => { const W = window.__pp, p = W.path, h = W.b.rot; const o = ["#17181a", "#1b2a49", "#5a1420", "#b9bec4"].map((col, i) => { const m = W.cs.nearCarObject(E0(i), col); m.position.set(p.x + Math.sin(h + 1.57) * (i * 5.6 - 8.4), 0, p.z + Math.cos(h + 1.57) * (i * 5.6 - 8.4)); m.rotation.y = h + 1.57; ctx.scene.add(m); return m; }); W.cars = o; return { x: p.x, z: p.z, h }; function E0(i) { const l = W.cs.SHAPES; return Array.isArray(l) ? (l[i].id || l[i].key || i) : Object.keys(l || { sedan: 1 })[i]; } })()`);
      for (const tm of ["noon", "night"]) { await g(`(ctx.atmos.debug.time("${tm}"), true)`); await t.frames(20); await strip("cars-" + tm, 1, 1, `${c.x}, ${c.z}, ${c.h - 1.57}, 13, 2.4, 0.7, 0.18`, `true`, 1100, 420); }
      await g(`(ctx.atmos.debug.time("noon"), window.__pp.cars.forEach(m => m.removeFromParent()), true)`);
    }
    if (want("helper")) {          // (the route's helper on his evening round; POSE_QUERY=",route,market")
      const c = await g(`(() => { const A = ctx.route, D = A.debug, id = Object.keys(D.W.spots)[0]; A.S.machines.length = 0; for (let i = 0; i < 2; i++) A.S.machines.push({ id: "m" + i, kind: i ? "dented" : "fresh", spot: "midwood:" + id, stock: 30, hold: 60, box: 0, at: D.now(), price: 2, owed: 0, stale: 0 }); A.S.helper = { name: "Berel", hired: D.now(), at: D.now(), checked: D.now(), honest: 0.8, till: 50 }; D.ENV.force.hour = 19.5; D.ENV.force.holy = false; D.build(); const q = D.slotPos(D.W.spots[id], 0); window.__pp.put(q.fx + Math.sin(q.rot) * 4, q.fz + Math.cos(q.rot) * 4, q.rot + Math.PI); return { x: q.fx, z: q.fz, h: q.rot }; })()`);
      await t.until(`!!__lulu3d.ctx.route.debug.W.he`, "the helper at a machine", 20000); await t.frames(20);
      await strip("helper-round", 8, 14, `${c.x}, ${c.z}, ${c.h - 1.57}, 5.2, 1.7, 0.95, 0.35`, `true`, 260, 280);
      await g(`(ctx.route.debug.ENV.force.hour = 12, true)`); await t.frames(40); t.check("at noon he isn't there", await g(`!ctx.route.debug.W.he && !ctx.scene.getObjectByName("HelperCase")`));
    }
    if (want("walk")) {          // (walking the dog down the pavement, then stopping)
      await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), ctx.pets.adopt("dog", { look: "goofy", free: true }), true)`);
      const a = await g(`(() => { const W = window.__pp, a = W.path, h = W.b.rot + 1.57; W.put(a.x, a.z, h); return { x: a.x, z: a.z, h }; })()`);
      await t.until(`__lulu3d.ctx.pets.world.W.comp && __lulu3d.ctx.pets.world.W.comp.group.parent`, "the dog", 40000); await t.page.keyboard.down("w"); await t.frames(50);
      const follow = `(() => { const W = window.__pp, s0 = W.shot; if (!W.s0) { W.s0 = s0; W.shot = function () { const P = ctx.foot.pos, h = ctx.foot.obj.rotation.y; this.lens(P.x + Math.sin(h) * 0.6, P.z + Math.cos(h) * 0.6, h, 5.2, 1.7, 0.75, this.trn || -0.5); return W.s0.call(this); }; } return true; })()`;
      await strip("walk-dog", 8, 6, `${a.x}, ${a.z}, ${a.h}`, follow, 300, 260);
      await t.page.keyboard.up("w"); await t.frames(30);
      // (what a dog on a leash costs, in one page, taking turns: the same picture with the dog + leash, the dog alone, neither)
      console.log("   · dogperf " + JSON.stringify(await g(`(() => { const now = window.__luluRealNow || performance.now.bind(performance), c = ctx.pets.world.W.comp, R = ctx.renderer, l = c.leash, L = ctx.foot.obj.userData.person, r = {}, px = new Uint8Array(4), gl = R.getContext();
        const set = m => { c.group.visible = m > 0; l.mesh.visible = m > 1; }, med = a => +a.sort((x, y) => x - y)[a.length >> 1].toFixed(2);
        const T = [[], [], []], N = []; for (let k = 0; k < 45; k++) { const m = k % 3; set(m); const t0 = now(); R.render(ctx.scene, ctx.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (k > 5) T[m].push(now() - t0); N[m] = [R.info.render.calls, R.info.render.triangles]; }
        set(2); const t1 = now(); for (let i = 0; i < 2000; i++) c.walkOn(L, true, 1 / 60); r.leashStepUs = +((now() - t1) / 2).toFixed(1); const t2 = now(); for (let i = 0; i < 2000; i++) c.animal.update(1 / 60); r.dogStepUs = +((now() - t2) / 2).toFixed(1);
        r.none = { calls: N[0], ms: med(T[0]) }; r.dog = { calls: N[1], ms: med(T[1]) }; r.dogLeash = { calls: N[2], ms: med(T[2]) }; r.tier = ctx.gfx.tier; return r; })()`)));
      await strip("walk-stop", 8, 9, `${a.x}, ${a.z}, ${a.h}`, `true`, 300, 260);
      console.log("   · leash " + JSON.stringify(await g(`(() => { const c = ctx.pets.world.W.comp, l = c.leash; return l && { w: l.w, left: l.left, sag: l.sag, vis: l.mesh.visible, st: c.state }; })()`)));
      await g(`(window.__pp.shot = window.__pp.s0, true)`);
    }
    if (want("shop")) {          // (a slice over the pizza shop's counter, in the room itself)
      await t.L(`(window.__rt = () => window.__interiors && window.__interiors.room, true)`);
      await g(`(ctx.interiors.shopsPizza.enter(), true)`); await t.until(`__lulu3d.state === "interior" && __lulu3d.window.__interiors && __interiors.room && __interiors.room.byId.server`, "the pizza shop", 60000); await t.frames(40);
      const c = await g(`(() => { const rt = window.__rt(), s = rt.byId.server.p.obj.position, L = rt.lulu.obj; L.position.set(s.x, L.position.y, s.z + 1.7); L.rotation.y = Math.PI; window.__pp.scene = rt.set.scene || (() => { let o = L; while (o.parent) o = o.parent; return o; })(); return { x: s.x, z: s.z + 0.85 }; })()`);
      await t.L(`import("./js/features/shops/goods.js").then(m => { window.__pp.gd = m; return true; })`);
      await strip("shop-slice", 10, 4, `${c.x}, ${c.z}, Math.PI, 4.2, 2.5, 1.1, 0.75`, `(() => { const rt = window.__rt(); window.__pp.gd.serve(rt.byId.server.p, rt.lulu, "slice", { then: "eat", low: 1.16, step: 0.12 }); return true; })()`, 240, 260);
      await g(`(window.__rt().leave(), true)`);
    }
    if (want("friend")) {          // (what another player sees: poseWalker with her foot codes)
      await g(`(() => { const W = window.__pp; W.fl.obj.removeFromParent(); const G = new ctx.THREE.Group(); G.position.set(W.spot.x, 0, W.spot.z); G.rotation.y = W.b.rot; ctx.scene.add(G); W.fl.obj.position.set(0, 0, 0); W.fl.obj.rotation.set(0, 0, 0); G.add(W.fl.obj); W.st = {}; W.fw = { obj: W.fl.obj, code: 0, update(dt, o) { W.RM.poseWalker(W.st, W.fl, dt, 0, o.code || 0, 0, false, -1); }, }; return true; })()`);
      await drive("friend-stroke", 9, 6, [[3, { code: 15 }], [26, { code: 0 }]], "fw");
      await g(`(window.__pp.fl.obj.parent.removeFromParent(), true)`);
    }
    if (want("pet")) {
      await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), ctx.pets.adopt("dog", { look: "goofy", free: true }), true)`);
      await g(`(() => { const W = window.__pp, a = W.path; W.put(a.x, a.z, W.b.rot + 1.57); return true; })()`);
      await t.until(`__lulu3d.ctx.pets.world.W.comp && __lulu3d.ctx.pets.world.W.comp.group.parent`, "the dog", 40000); await t.frames(60);
      // (the lens on the spot she'll stand on: 0.72 m from the dog, on her side of it)
      const c = await g(`(() => { const c = ctx.pets.world.W.comp, P = ctx.foot.pos, dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, 0.72); return { x: c.x + dx / d * r * 0.5, z: c.z + dz / d * r * 0.5, h: Math.atan2(-dx, -dz), d, side: Math.cos(Math.atan2(-dx, -dz) + Math.PI / 2 - window.__pp.b.rot) > 0 ? 0 : Math.PI }; })()`);
      await strip("pet-dog", 12, 5, `${c.x}, ${c.z}, ${c.h}, 4.2, 0.95, 0.62, ${c.side}`, `ctx.pets.world.doPet(ctx.pets.world.activeRaw())`, 260, 300);
    }
    t.check("posepics: pictures taken", true);
  },
};
