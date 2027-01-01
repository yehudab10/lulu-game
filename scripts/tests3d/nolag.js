// 🐢 NO LAG (ci/perf-nolag, 2026-12-18): each win against a hitch / a steady cost, kept won. Every check counts something
// deterministic (programs linked, a canvas drawn onto itself, triangles swept, a planner called) — never a wall-clock
// threshold, which a slow CI machine would fail. Numbers + the route: scripts/perfroute.js; the picture: scripts/perfpicture.js.
//   1. 🔥 shaders before first sight (core/warm.js): a mesh with a never-seen material, put in the world hidden, gets its
//      program on the NEXT frame's start — the frame it is first drawn links nothing; a room's set and a town built in
//      slices are covered the same way (userData.warm / warmIn).
//   2. 🖼️ a dressed room's sign atlas (interiors/dress.js) is never drawn onto itself (each did a full 2048² copy, four times
//      a sign: ~1 s in the first frame of Ima's house) — and the atlas pixels are the same as the old way's.
//   3. 🎯 the room camera's ray fans (interiors/engine.js › rayList / rayHits): the same hits (objects + distances) as
//      RAY.intersectObjects for a grid of rays, and the JFK terminal's big merged meshes are swept as chunks (no whole-mesh
//      triangle sweep in a nearLens fan).
//   4. 🏪 ctx.town.stores / homes / fronts map every spot to the world once while the town stands where it is (playershops
//      read the stores a few times a frame on foot: 800+ world copies a frame in Lakewood).
module.exports = {
  name: "nolag",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables,useit,airport,atmos,homes",
  save2d: { totalCoins: 500 },
  save3d: { best: 1000, settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  fast: false,          // (it counts programs linked inside a drawn frame)
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };

    // ── 1. shaders before first sight ──
    await step("warm", async () => {
      const W = await t.L(`import("./js/core/warm.js").then(m => m.warmStats())`);
      t.check("core/warm.js is on and has compiled the boot's things", !W.off && W.compiled > 0 && W.passes > 0, JSON.stringify(W));
      // a material nothing else uses (an odd flag mix → its own program), on a mesh added to the world hidden
      await t.L(`import("three").then(T => { const m = new T.MeshPhongMaterial({ color: "#123456", flatShading: true, vertexColors: true, dithering: true, alphaToCoverage: true });
        const g = new T.BoxGeometry(1, 1, 1); g.setAttribute("color", new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
        const o = window.__nolagBox = new T.Mesh(g, m); o.visible = false; o.position.copy(__lulu3d.ctx.camera.position); o.position.y -= 50; __lulu3d.ctx.scene.add(o);
        o.onAfterRender = () => { window.__shown = (window.__shown || 0) + 1; };
        if (!window.__links) { Error.stackTraceLimit = 40; const L = window.__links = [], gl = __lulu3d.renderer.getContext(), o2 = gl.linkProgram; gl.linkProgram = function (p) { L.push({ p, f: __lulu3d.frames, by: String(new Error().stack).split("\\n").filter(l => /\\/js\\//.test(l)).slice(0, 3).map(l => l.trim().replace(/^.*\\/js\\//, "").replace(/\\)$/, "")).join(" < ") }); return o2.apply(this, arguments); }; } return true; })`);
      await t.frames(3);
      // now in front of the camera, visible: the draw that shows it links nothing new
      await t.L(`(() => { const C = __lulu3d.ctx, o = window.__nolagBox; o.visible = true; o.frustumCulled = false; const dir = C.camera.getWorldDirection(o.position.clone()); o.position.copy(C.camera.position).addScaledVector(dir, 4); window.__at = window.__links.length; window.__shown = 0; return true; })()`);
      await t.frames(2);
      // (the mesh's own programs: what three.js keeps for its material. Others may be asked for in the same frame, by the world going on: they are named, and don't count)
      const q = await t.L(`(() => { const o = window.__nolagBox, r = __lulu3d.renderer, P = r.properties.get(o.material).programs, own = new Set(P ? [...P.values()].map(x => x.program) : []), before = window.__links.slice(0, window.__at), now = window.__links.slice(window.__at);
        // (whose it is, and how it differs from the shader most like it)
        const whose = e => { let n = ""; for (const sc of [__lulu3d.ctx.scene, __lulu3d.ctx.view && __lulu3d.ctx.view.scene]) sc && sc.traverse(o => { if (!n && o.material) for (const m of [].concat(o.material)) { const Q = r.properties.get(m).programs; if (Q && [...Q.values()].some(x => x.program === e.p)) { const a = []; for (let x = o; x && a.length < 5; x = x.parent) a.push(x.name || x.type); n = a.reverse().join("/") + (o.visible ? "" : " (hidden)"); } } }); return n || "nobody in the scene"; };
        const like = x => { const K = x.cacheKey.split(","); return (r.info.programs.filter(y => y !== x && y.name === x.name).map(y => { const Y = y.cacheKey.split(","); return K.map((v, i) => (v === Y[i] ? null : i + ":" + String(Y[i]).slice(0, 16) + ">" + v.slice(0, 16))).filter(Boolean); }).sort((u, v) => u.length - v.length)[0] || ["the only one of its name"]).slice(0, 6).join(" "); };
        const name = e => { const x = r.info.programs.find(y => y.program === e.p); return (x ? x.name || x.type : "gone") + " of " + whose(e) + " by " + e.by + (x ? " [" + like(x) + "]" : ""); };
        return { own: own.size, shown: window.__shown, before: before.filter(e => own.has(e.p)).length, now: now.filter(e => own.has(e.p)).map(name), others: now.filter(e => !own.has(e.p)).map(name) }; })()`);
      t.check("a mesh added a frame before it shows: its shader was asked for before…", q.own > 0 && q.before === q.own, JSON.stringify(q));
      t.check("…and it was drawn with no shader of its own compiled in the frame that draws it", q.shown > 0 && q.now.length === 0, `${q.now.length} of its own linked ${q.now.join(" · ")}${q.others.length ? ` (others': ${q.others.join(" · ")})` : ""}`);
      await t.L(`(() => { const o = window.__nolagBox; o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); return true; })()`);
      // the same for a set (a room): its scene carries userData.warm
      const setWarm = await t.L(`import("./js/core/sets.js").then(m => { const s = m.makeSet({ light: "indoor", room: true }); const ok = s.scene.userData.warm === true; s.dispose(); return ok; })`);
      t.check("a set's scene (a room) is warmed too (userData.warm)", setWarm);
    });

    // ── 2 + 3. a dressed room: no self-drawn atlas; the camera's rays ──
    await step("rooms", async () => {
      // every drawImage of a big canvas (an atlas, ≥ 2048 × 1024) onto ITSELF from here on
      await t.L(`(() => { const P = CanvasRenderingContext2D.prototype, o = P.drawImage; window.__selfDraw = 0;
        if (!P.__nolag) { P.__nolag = true; P.drawImage = function (src) { if (src === this.canvas && this.canvas.width * this.canvas.height >= 2048 * 1024) window.__selfDraw++; return o.apply(this, arguments); }; } return true; })()`);
      await g(`(ctx.interiors.police.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside the precinct", 90000);
      await t.frames(10);
      t.check("the precinct's dressing atlas was painted without drawing it onto itself", await t.L(`window.__selfDraw`) === 0, `${await t.L(`window.__selfDraw`)} self-draws`);
      // the smear on a small copy = the old smear on the atlas itself (a 2D canvas check, pixel for pixel)
      const px = await t.L(`(() => { const ATLAS = 2048, PAD = 6, mk = () => { const c = document.createElement("canvas"); c.width = c.height = ATLAS; return c; };
        const A = mk(), B = mk(), a = A.getContext("2d"), b = B.getContext("2d"), sc = document.createElement("canvas"), s = sc.getContext("2d");
        let sx = PAD, sy = PAD, rowH = 0, seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        for (let i = 0; i < 24; i++) { const w = 30 + (rnd() * 400 | 0), h = 20 + (rnd() * 200 | 0); if (sx + w + PAD > ATLAS) { sx = PAD; sy += rowH + PAD; rowH = 0; }
          const col = "rgba(" + (rnd() * 255 | 0) + ",90," + (rnd() * 255 | 0) + "," + rnd().toFixed(2) + ")";
          for (const g of [a, b]) { g.save(); g.translate(sx, sy); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = col; g.fillRect(-4, 0, w + 8, h); g.fillStyle = "#fff"; g.font = (h * 0.5) + "px Arial"; g.fillText("Hi " + i, -3, h * 0.7); g.restore(); }
          a.drawImage(A, sx, sy, w, 1, sx, sy - PAD / 2, w, PAD / 2); a.drawImage(A, sx, sy + h - 1, w, 1, sx, sy + h, w, PAD / 2);
          a.drawImage(A, sx, sy - PAD / 2, 1, h + PAD, sx - PAD / 2, sy - PAD / 2, PAD / 2, h + PAD); a.drawImage(A, sx + w - 1, sy - PAD / 2, 1, h + PAD, sx + w, sy - PAD / 2, PAD / 2, h + PAD);
          const X = sx - PAD, Y = sy - PAD, W2 = w + PAD * 2, H2 = h + PAD * 2; sc.width = Math.max(sc.width, W2); sc.height = Math.max(sc.height, H2);
          s.clearRect(0, 0, W2, H2); s.drawImage(B, X, Y, W2, H2, 0, 0, W2, H2);
          s.drawImage(sc, PAD, PAD, w, 1, PAD, PAD - PAD / 2, w, PAD / 2); s.drawImage(sc, PAD, PAD + h - 1, w, 1, PAD, PAD + h, w, PAD / 2);
          s.drawImage(sc, PAD, PAD - PAD / 2, 1, h + PAD, PAD - PAD / 2, PAD - PAD / 2, PAD / 2, h + PAD); s.drawImage(sc, PAD + w - 1, PAD - PAD / 2, 1, h + PAD, PAD + w, PAD - PAD / 2, PAD / 2, h + PAD);
          b.clearRect(X, Y, W2, H2); b.drawImage(sc, 0, 0, W2, H2, X, Y, W2, H2);
          sx += w + PAD; rowH = Math.max(rowH, h); }
        const p = a.getImageData(0, 0, ATLAS, 1200).data, q = b.getImageData(0, 0, ATLAS, 1200).data; let d = 0; for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) d++; return d; })()`);
      t.check("the small-copy smear gives the same atlas pixels as drawing the atlas onto itself", px === 0, `${px} bytes differ`);
      const rays = await t.L(`(() => { const r = window.__interiors.room; let n = 0, same = 0, bad = ""; for (const far of [1.5, 3.6, 9]) for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
          const d = r.rayDebug(-1 + (2 * i + 1) / 9, -1 + (2 * j + 1) / 7, far); n++; if (d.plain.join("|") === d.fast.join("|")) same++; else if (!bad) bad = d.plain.slice(0, 3).join(",") + " ≠ " + d.fast.slice(0, 3).join(","); }
        return { n, same, bad }; })()`);
      t.check("the precinct: the camera's rays meet the same things at the same distances (rayList / rayHits = intersectObjects)", rays.same === rays.n, JSON.stringify(rays));
      // a BIG mesh whose vertices move after it was chunked (a crowd baked into one mesh): still the same hits
      const dyn = await t.L(`import("three").then(T => { const r = window.__interiors.room, cam = r.set.camera, eye = new T.Vector3().setFromMatrixPosition(cam.matrixWorld);
        const geo = new T.PlaneGeometry(4, 4, 32, 32), m = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide }));
        m.position.copy(eye).addScaledVector(cam.getWorldDirection(new T.Vector3()), 2.2); m.lookAt(eye); r.root.add(m); m.updateMatrixWorld(true);
        const cmp = () => { let same = 0, n = 0, hit = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const q = r.rayDebug(-0.9 + i * 0.3, -0.9 + j * 0.3, 9); n++; if (q.plain.some(k => k.startsWith(m.uuid))) hit++; if (q.plain.join("|") === q.fast.join("|")) same++; } return { same, n, hit }; };
        const a = cmp();
        const p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) + 2.5); p.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox();
        const b = cmp();
        m.removeFromParent(); geo.dispose(); m.material.dispose();
        return { a, b }; })`);
      t.check("a big mesh that moves its vertices after being chunked: still the same hits (it goes back to whole-mesh tests)", dyn.a.hit > 0 && dyn.a.same === dyn.a.n && dyn.b.same === dyn.b.n, JSON.stringify(dyn));
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "out of the precinct", 30000);
      await t.frames(6);
      // JFK's terminal: its big merged shell is swept as chunks, and still gives the same hits
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
      if (await g(`L3.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); }
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
      await g(`(ctx.airport.debug.enterTerminal(), true)`);
      await t.until(`window.__interiors && window.__interiors.room && window.__interiors.room.def.id === "terminal" && window.__interiors.room.ready`, "the terminal", 120000);
      await g(`(() => { const r = window.__interiors.room; r.lulu.obj.position.set(6, 0, 0.5); r.updateCamera(0, true); return true; })()`);
      await t.frames(10);
      const T = await t.L(`import("three").then(async THREE => { const r = window.__interiors.room, cam = r.set.camera; let n = 0, same = 0;
        // (what a nearLens fan from the lens tests: no big mesh swept whole — each is met through its tree of boxes, core/raytree.js)
        const list = r.rayList(new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), 60);
        const tris = x => { const g = x.geometry; return g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0; };
        const RT = await import("./js/core/raytree.js"), big = list.filter(x => x.isMesh && !x.isSkinnedMesh && !x.isInstancedMesh && tris(x) >= 1500);
        const fan = big.filter(x => !RT.rayTree(x.geometry, x.material)).length, chunks = big.length;
        for (const far of [1.5, 3.6]) for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const d = r.rayDebug(-1 + (2 * i + 1) / 9, -1 + (2 * j + 1) / 7, far); n++; if (d.plain.join("|") === d.fast.join("|")) same++; }
        return { fan, chunks, n, same }; })`);
      t.check("the terminal: a nearLens fan sweeps no big mesh whole (each has its tree)", T.fan === 0 && T.chunks > 0, JSON.stringify(T));
      t.check("the terminal: the same hits as intersectObjects for every ray", T.same === T.n, JSON.stringify(T));
      await g(`(window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out of the terminal", 30000);
    });

    // ── 4. the town's spots in the world: once, not per read ──
    await step("meters", async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("car"), true)`); await t.frames(3); }
      if (await g(`L3.state !== "playing"`)) { await g(`L3.setState("playing")`); await t.frames(3); }
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "into Lakewood", 60000);
      await g(`ctx.town.debug.place("Main St", 60, 1.75, 0, 1)`);
      await t.frames(4);
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Lakewood", 60000);
      await t.stick(0, -1);
      await t.frames(30);
      await t.stick(0, 0);
      // playershops reads ctx.town.stores a few times a frame: the world copies are made once while the town stands still
      const M = await g(`(() => { const T = ctx.town, a = T.stores, b = T.stores, h1 = T.homes, h2 = T.homes;
        return { n: a.length, fresh: a !== b && h1 !== h2, same: a.length === b.length && a.every((s, i) => s === b[i]) && h1.every((s, i) => s === h2[i]), homes: h1.length }; })()`);
      t.check("ctx.town.stores / homes: mapped to the world once, a fresh array each read", M.n > 0 && M.homes > 0 && M.fresh && M.same, JSON.stringify(M));
    });
  },
};
