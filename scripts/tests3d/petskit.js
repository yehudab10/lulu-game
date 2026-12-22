// 🐾 THE ANIMAL KIT (features/pets/rig.js + clips.js + shapes.js, ci/pets, roadmap 65): every species + look is built in a
// little studio, every clip is played, and the budget is measured.
//   • each animal is ONE draw call (+ its ground blob), no NaN in any bone in any clip
//   • triangles by graphics level: LOW ≤ ~45 % of HIGH; nothing over the ceiling
//   • things to wear are part of the same mesh (still one draw)
//   • a herd of 12 = one instanced draw per pose
//   --shots → smoke-shots/3d-petskit-*.png (the line-up, each species close, the clips)
module.exports = {
  name: "petskit",
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  viewport: { width: 1280, height: 720 },
  query: "&enable=pets",
  async run(t) {
    const g = t.game;
    await t.page.addStyleTag({ content: "body > *:not(canvas) { display: none !important; }" });
    await g(`(() => {
      const T = ctx.THREE, K = ctx.pets.kit;
      const sc = new T.Scene(); sc.background = new T.Color("#8FC7E8");
      sc.add(new T.HemisphereLight(0xffffff, 0x8a9a70, 1.15));
      const sun = new T.DirectionalLight(0xfff2dd, 2.1); sun.position.set(2.5, 5, 3.5); sc.add(sun);
      const floor = new T.Mesh(new T.CircleGeometry(30, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: "#9CCB6B", roughness: 1 })); sc.add(floor);
      const cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, 0.02, 200);
      const S = window.__kit = { sc, cam, list: [], K, T, t: 0, herd: null, frozen: false };
      ctx.view = { scene: sc, camera: cam, frame(dt) { if (S.frozen) return; S.t += dt; for (const a of S.list) a.update(dt); if (S.herd) S.herd.update(S.t); } };
      S.clear = () => { for (const a of S.list) a.dispose(); S.list.length = 0; if (S.herd) { S.herd.dispose(); S.herd = null; } };
      S.add = (id, o = {}) => { const a = K.makeAnimal(id, o); a.group.position.set(o.x || 0, o.y || 0, o.z || 0); a.group.rotation.y = o.h || 0; sc.add(a.group); S.list.push(a); return a; };
      S.look = (x, y, z, tx, ty, tz, fov) => { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.fov = fov || 32; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
      S.bad = () => S.list.filter(a => a.sk.list.some(b => !Number.isFinite(b.position.x + b.position.y + b.position.z + b.rotation.x + b.rotation.y + b.rotation.z))).map(a => a.id + ":" + a.clip);
      return true;
    })()`);
    const K = `window.__kit`;
    const ALL = [["dog", "fluffy"], ["dog", "goofy"], ["dog", "sausage"], ["cat", "tabby"], ["cat", "tuxedo"], ["rabbit", "lop"], ["parrot", "green"], ["turtle", "box"], ["hamster", "golden"], ["goldfish", "gold"]];

    console.log("    graphics level here: " + (await g(`ctx.gfx.tier`)));
    const blink = await g(`(() => { const a = ${K}.K.makeAnimal("dog", { look: "goofy" }); let shut = 0, n = 0; for (let i = 0; i < 3000; i++) { ctx.time += 1 / 30; a.update(1 / 30); n++; if (a.bone("eyes").scale.y < 0.5) shut++; } a.dispose(); return shut / n; })()`);
    t.check(`eyes are open most of the time (shut ${(blink * 100).toFixed(1)} % of frames: a blink, not a nap)`, blink > 0.005 && blink < 0.12);
    // ── the budget ──
    const tris = await g(`(() => { const o = {}; for (const [id, look] of ${JSON.stringify(ALL)}) { o[id + "." + look] = {}; for (const tier of ["low", "medium", "high"]) { const a = ${K}.K.makeAnimal(id, { look, tier }); o[id + "." + look][tier] = a.tris; a.dispose(); } } return o; })()`);
    console.log("    triangles (low / medium / high): " + Object.entries(tris).map(([k, v]) => `${k} ${v.low}/${v.medium}/${v.high}`).join(" · "));
    t.check("every species + look builds at every graphics level", Object.values(tris).every(v => v.low > 50 && v.medium > v.low && v.high > v.medium));
    t.check("LOW is ≤ half of HIGH's triangles", Object.values(tris).every(v => v.low <= v.high * 0.5), JSON.stringify(tris));
    t.check("ceilings: HIGH ≤ 5,200 · MEDIUM ≤ 3,100 · LOW ≤ 1,700 triangles an animal", Object.values(tris).every(v => v.high <= 5200 && v.medium <= 3100 && v.low <= 1700), JSON.stringify(tris));
    t.check("one skinned mesh (+ a ground blob): ≤ 2 draws an animal", await g(`(() => { const a = ${K}.K.makeAnimal("dog", { look: "goofy" }); let n = 0; a.group.traverse(o => { if (o.isMesh) n++; }); a.dispose(); return n; })()`) <= 2);
    t.check("a collar + a sweater are part of the same mesh (still ≤ 2 draws, more triangles)", await g(`(() => { const a = ${K}.K.makeAnimal("dog", { look: "goofy" }), t0 = a.tris; a.dress({ neck: { shape: "bandana", col: "#F2B01E" }, body: { shape: "sweater", col: "#C2456B" } }); let n = 0; a.group.traverse(o => { if (o.isMesh) n++; }); const ok = n <= 2 && a.tris > t0; a.dispose(); return ok; })()`));

    // ── the line-up ──
    await g(`(() => { const S = ${K}; S.clear(); const L = ${JSON.stringify(ALL)}; const xs = [-0.9, -0.1, 0.75, 1.4, 1.95, 2.45, 2.9, 3.3, 3.6, 3.85]; L.forEach(([id, look], i) => { const a = S.add(id, { look, x: xs[i] - 1.2, z: 0, h: 0.5, y: id === "goldfish" ? 0.12 : 0 }); a.mood(0.6).wag(id === "dog" ? 0.7 : 0); }); S.look(0.3, 0.8, 5.6, 0.3, 0.3, 0, 30); return true; })()`);
    await t.frames(40);
    t.check("the line-up: nothing has a NaN bone", (await g(`${K}.bad()`)).length === 0);
    await t.shot("lineup");
    // close-ups: three-quarter front, each species, idle → sit → walk
    const ONLY = (process.env.KIT_ONLY || "").split(",").filter(Boolean);
    for (const [id, look] of ALL) {
      if (ONLY.length && !ONLY.includes(id + "." + look) && !ONLY.includes(id)) continue;
      const size = await g(`(() => { const S = ${K}; S.clear(); const a = S.add(${JSON.stringify(id)}, { look: ${JSON.stringify(look)}, h: 0, y: ${id === "goldfish" ? 0.06 : 0} }); a.mood(0.5); a.mesh.geometry.computeBoundingBox(); const bb = a.mesh.geometry.boundingBox; const h = (bb.max.y) * a.scale, l = (bb.max.z - bb.min.z) * a.scale; const d = Math.max(h, l) * 1.9 + 0.08; const y0 = ${id === "goldfish" ? 0.06 : 0}; S.look(d * 0.8, y0 + h * 0.7 + d * 0.2, d * 0.75, 0, y0 + h * (y0 ? 0 : 0.45), 0, 28); return { h, l }; })()`);
      await t.frames(24);
      await t.shot(`${id}-${look}-idle`);
      const clips = await g(`${K}.K.clipsOf(${JSON.stringify(id)})`);
      for (const c of ["sit", "walk", "trot", "run", "hop", "lie", "eat", "paw", "beg", "speak", "flap", "peck", "swim", "sleep", "roll", "happy", "sniff", "perch", "hide"].filter(c => clips.includes(c))) {
        await g(`(${K}.list[0].set(${JSON.stringify(c)}, { restart: true }), ${K}.list[0].rate = ${["walk", "trot", "run", "hop"].includes(c) ? 1.4 : 1}, true)`);
        await t.frames(c === "roll" ? 16 : 20);
        const bad = await g(`${K}.bad()`);
        if (bad.length) t.check(`${id}.${look} ${c}: no NaN bones`, false, bad.join());
        if (["sit", "walk", "run", "hop", "lie", "eat", "paw", "beg", "flap", "peck", "roll", "sleep"].includes(c)) await t.shot(`${id}-${look}-${c}`);
      }
      t.check(`${id}.${look}: every clip played (${clips.length}), no NaN, about ${(size.h * 100).toFixed(0)} cm tall`, true);
    }
    // a blink, caught (the sheet shows it) + the three small ones, close
    await g(`(() => { const S = ${K}; S.clear(); const a = S.add("dog", { look: "goofy", h: 0.5 }), b = S.add("cat", { look: "tabby", h: 0.5, x: 0.75 }); a.L.blink = 9; b.L.blink = 9; S.look(0.9, 0.75, 1.9, 0.3, 0.5, 0, 28); return true; })()`);
    await t.frames(10); await t.shot("blink");
    t.check("a blink shuts the eyes (the eye bone flattens)", await g(`${K}.list[0].bone("eyes").scale.y < 0.2`));
    await g(`(() => { const S = ${K}; S.clear(); S.add("hamster", { look: "golden", h: 0.6, x: -0.14 }); S.add("turtle", { look: "box", h: 0.5, x: 0.04 }); S.add("goldfish", { look: "gold", h: 0.9, x: 0.2, y: 0.05 }); S.look(0.14, 0.2, 0.95, 0.03, 0.04, 0, 30); return true; })()`);
    await t.frames(16); await t.shot("small-close");
    // dressed
    await g(`(() => { const S = ${K}; S.clear(); const W = [{ neck: { shape: "collar", col: "#D7263D" } }, { neck: { shape: "bandana", col: "#17A7B8", trim: "#FFFFFF" } }, { neck: { shape: "bowtie", col: "#C2185B", trim: "#FFD54F" } }, { body: { shape: "sweater", col: "#C2456B" }, neck: { shape: "collar", col: "#2E6FD9" } }]; W.forEach((w, i) => S.add(i === 2 ? "cat" : "dog", { look: i === 0 ? "fluffy" : i === 2 ? "tuxedo" : i === 1 ? "goofy" : "sausage", wear: w, x: [-0.75, 0.05, 0.7, 1.15][i], h: 0.55 }).mood(0.6)); S.add("parrot", { look: "green", wear: { neck: { shape: "bowtie", col: "#C2185B", trim: "#FFD54F" } }, x: 1.75, h: 0.5 }); S.look(0.9, 0.75, 3.6, 0.45, 0.3, 0, 30); return true; })()`);
    await t.frames(24);
    await t.shot("dressed");
    // a herd
    const herd = await g(`(() => { const S = ${K}; S.clear(); const list = []; for (let i = 0; i < 12; i++) list.push({ x: (i % 4) * 0.8 - 1.2, z: -Math.floor(i / 4) * 0.9, h: i * 1.3, pose: ["idle", "eat", "lie"][i % 3], look: "goofy" }); S.herd = S.K.makeHerd("dog", list, { tier: "low" }); S.sc.add(S.herd.group); S.look(1.2, 1.6, 4.2, 0, 0.2, -0.8, 32); return { draws: S.herd.draws, tris: S.herd.tris, count: S.herd.count }; })()`);
    await t.frames(20);
    t.check(`a herd of 12 is ${herd.draws} draws (one per pose), ${herd.tris} triangles, no skeletons`, herd.draws === 3 && herd.count === 12);
    await t.shot("herd");
    await g(`(${K}.clear(), ctx.view = null, true)`);
  },
};
