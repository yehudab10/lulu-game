// 🪑 A PIECE OF FURNITURE IS ONE DRAW in the houses of the town (ci/glowup6; interiors/pieces.js): far fewer meshes, every color of a piece still in it, a piece
// still fades by itself (its paint kept), what moves or glows is left alone, and a second and third visit leave nothing more on the graphics card.
module.exports = {
  name: "onepieces", viewport: { width: 480, height: 222 }, query: "&enable=town,foot,interiors,homes,lulu,world", save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    const visit = async () => { await g(`(ctx.interiors.home.enter({ exit: () => L3.setState("playing") }), true)`); if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in", 60000)) return false; await t.frames(10); return true; };
    const out = async () => { await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 40000); await t.frames(12); return g(`ctx.renderer.info.memory.geometries`); };
    if (!await visit()) return; const i = await g(`__interiors.room.piecesInfo`); t.check("the furniture stands in far fewer meshes", !!i && i.pieces >= 10 && i.to <= i.from * 0.55, JSON.stringify(i));
    const s = await g(`(() => { const r = __interiors.room, L = []; r.set.scene.traverse(o => { if (/_one$/.test(o.name)) L.push(o); }); const bad = []; r.set.scene.traverse(o => { if (/^Kit_(Door|TV|FloorLamp|WallPhone)/.test(o.name)) o.traverse(x => { if (/_one$/.test(x.name)) bad.push(o.name); }); });
      const o = L.find(x => /Chair|CoatRack|Bookcase/.test(x.name)), a = o.geometry.attributes.oneA, C = new Set(); for (let k = 0; k < a.count; k++) C.add([a.getX(k), a.getY(k), a.getZ(k)].map(v => v.toFixed(2)).join()); return { n: L.length, bad, mats: new Set(L.map(x => x.material)).size, name: o.name, colors: C.size, alone: L.every(x => x.parent && /^Kit_/.test(x.parent.name)) }; })()`);
    t.check("one a piece, each in its own colors; doors, screens and lamps left alone", s.n >= 10 && s.alone && s.colors >= 2 && !s.bad.length, JSON.stringify(s));
    const f = await t.L(`import("./js/features/interiors/ground.js").then(G => { const r = __interiors.room; let o; r.set.scene.traverse(x => { if (!o && /_one$/.test(x.name)) o = x; }); const c = G.groundClone(o.material); return { patch: c.onBeforeCompile === o.material.onBeforeCompile, key: c.customProgramCacheKey() === o.material.customProgramCacheKey(), fade: r.fadeable(o) }; })`); t.check("a fading piece keeps its paint", f.patch && f.key, JSON.stringify(f));
    const a = await out(); if (!await visit()) return; const b = await out(); if (!await visit()) return; const c = await out(); t.check("a third visit leaves nothing more behind", c - b <= 6, `${a} → ${b} → ${c} shapes on the card`);
  },
};
