// 👗 THE NEW LULU (?newlulu=1, OFF for players): one mesh whatever she wears, the closet's changes, a uniform, a friend, the face, the levels, sitting.
module.exports = {
  name: "newlulu",
  query: "&enable=world,foot,town,lulu,clothes,careers,banter,play&newlulu=1",
  save2d: { totalCoins: 500, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "starts", 60000)) return;
    // at the wheel: the same Lulu, in what she has on, her neck where the car wants it, the little baked one not drawn
    await t.until(`__lulu3d.ctx.car.driver.getObjectByName("LuluDriver")`, "she's at the wheel", 20000); await t.frames(30);
    const w = await g(`(() => { const c = ctx.car, d = c.driver.getObjectByName("LuluDriver"); if (!d) return {}; let old = 0; c.driver.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.visible) old++; }); const n = d.getObjectByName("Neck"), v = n.position.clone(), m = n.position.clone(); n.getWorldPosition(v); c.model.getWorldPosition(m); return { doll: !!d.userData.doll, neck: +(v.y - m.y).toFixed(2), old }; })()`);
    t.check("she drives: the new one, at the right height, alone in the seat", w.doll && w.neck > 1.28 && w.neck < 1.48 && w.old === 0, JSON.stringify(w));
    await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await t.frames(20);
    const parts = `(() => { const o = ctx.foot.obj, d = o.userData.doll; let n = 0, socks = 0; o.traverse(m => { if (m.isMesh) n++; if (["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"].includes(m.name)) socks++; }); return { doll: !!d, n, socks, shapes: d && d.look ? d.look.parts.map(p => p[0]) : [], tris: d && d.g ? d.g.geo.index.count / 3 : 0, level: d && d.level }; })()`;
    const a = await g(parts);
    t.check("she is the new one: one mesh, all five sockets", a.doll && a.n === 1 && a.socks === 5, JSON.stringify(a));
    t.check("in her own clothes", ["head", "sheitel", "blouse", "aline", "legs", "flats"].every(s => a.shapes.includes(s)), a.shapes.join());
    t.check("lighter than today's 6,724 triangles", a.tris > 800 && a.tris < 5000, `${a.tris}`);
    await t.shot("own");
    // a change in place: nothing old left on her, still one mesh
    await g(`(ctx.clothes.dress(ctx.foot.obj, { top: "mw_turtle", skirt: "mw_satin", outer: "mw_camel", acc: "mw_shades", shoes: "mw_sneakers" }), true)`);
    await t.until(`__lulu3d.ctx.foot.obj.userData.doll.look.parts.some(p => p[0] === "camel")`, "the coat is on", 15000); await t.frames(6);
    const b = await g(parts); t.check("coat, shades, sneakers: still one mesh; the coat hides the sweater's sleeves", b.n === 1 && ["camel", "shades", "sneakers", "turtle"].every(s => b.shapes.includes(s)) && await g(`ctx.foot.obj.userData.doll.look.parts.find(p => p[0] === "turtle")[1].includes("sleeves")`), JSON.stringify(b)); await t.shot("coat");
    // a job's uniform: a jacket + a cap of her own, in the same mesh; every job has one; one nobody has modelled yet is still made in code
    const job = await g(`(async () => { const { PIECES } = await import("/3d/js/features/clothes/data.js"); const p = PIECES.find(p => p.shape === "career_cop"); if (!p) return null; ctx.clothes.dress(ctx.foot.obj, { acc: p.id }); return p.id; })()`);
    await t.until(`__lulu3d.ctx.foot.obj.userData.doll.look.parts.some(p => p[0] === "cop")`, "the uniform is on", 15000); await t.frames(10);
    const c = await g(parts); t.check("a policewoman's jacket, belt and cap: the same one mesh, the blouse and the glasses in her hair left out", !!job && c.n === 1 && c.shapes.includes("cop") && c.shapes.includes("capcop") && !c.shapes.includes("blouse") && !c.shapes.some(s => s.startsWith("job:")), job + " " + JSON.stringify(c)); await t.shot("uniform");
    const left = await g(`(async () => { const { ACC_SHAPES } = await import("/3d/js/features/clothes/wear.js"), { jobShape } = await import("/3d/js/features/lulu/wardrobe.js"), k = [...ACC_SHAPES.keys()].filter(s => s.startsWith("career_")); return [k.length, k.filter(shape => !jobShape({ slot: "acc", shape }))]; })()`); t.check("every job's uniform has a shape of its own", left[0] > 10 && !left[1].length, JSON.stringify(left));
    await g(`(async () => { const { PIECES } = await import("/3d/js/features/clothes/data.js"), { ACC_SHAPES } = await import("/3d/js/features/clothes/wear.js"); ACC_SHAPES.set("career_brandnew", ACC_SHAPES.get("career_cop")); PIECES.push({ id: "t_brandnew", slot: "acc", shape: "career_brandnew", color: "#123456", name: "t" }); ctx.clothes.dress(ctx.foot.obj, { acc: "t_brandnew" }); return true; })()`); await t.frames(10);
    const e = await g(parts); t.check("a uniform nobody has modelled is made in code, in the same mesh", e.n === 1 && e.shapes.some(s => s.startsWith("job:")) && e.shapes.includes("blouse"), JSON.stringify(e));
    // her face
    const face = await g(`(() => { const d = ctx.foot.obj.userData.doll, U = d.U.luFace.value, P = ctx.foot.debug.F.lulu, s = new Set(); d.eye = -0.08; P.lastOpts = {}; const out = {}; return new Promise(r => { let i = 0; const f = () => { s.add(U.x + ":" + U.y); if (++i > 90) r([...s]); else requestAnimationFrame(f); }; f(); }); })()`);
    t.check("she blinks", face.some(f => f.startsWith("2:") || f.startsWith("1:")) && face.some(f => f.startsWith("0:")), face.join(" "));
    // far away she is the light figure, close up the fine one
    const lv = await g(`(async () => { const { tickDoll } = await import("/3d/js/features/lulu/newlulu.js"), p = ctx.foot.debug.F.lulu, d = p.doll, was = ctx.view, C = ctx.camera.clone(), out = []; for (const m of [30, 5, 1.6]) { C.position.copy(p.obj.position); C.position.y += 1; C.position.z += m; C.updateMatrixWorld(); ctx.view = { camera: C, scene: ctx.scene }; for (let i = 0; i < 40 && (i < 2 || (m < 2 && d.level)); i++) { tickDoll(p, 0.01); await new Promise(r => setTimeout(r, 30)); } out.push([m, d.level, d.g.geo.index.count / 3]); } ctx.view = was; return out; })()`);
    t.check("three levels: far, middle, near", lv[0][1] === 2 && lv[1][1] === 1 && lv[2][1] === 0 && lv[0][2] < lv[1][2] && lv[1][2] < lv[2][2], JSON.stringify(lv));
    // a friend, in her own clothes and hairstyle
    const fr = await g(`(async () => { const { spawnPerson } = await import("/3d/js/core/people.js"); const p = spawnPerson("luluPerson", { outfit: { skirt: "mw_tennis" } }); await new Promise(r => setTimeout(r, 800)); const m = spawnPerson("luluPerson", { colors: { Skin: "#ECE6DF", Eye: "#ECE6DF", Top: "#FF0000" } }); return { a: !!p.doll && p.doll.look.parts.map(q => q[0]).join(), own: p.doll !== ctx.foot.obj.userData.doll && p.doll.mesh.material !== ctx.foot.obj.userData.doll.mesh.material, blank: m.doll && m.doll.blank }; })()`);
    t.check("a friend has clothes and a face of her own, the shop's dummy has no face", String(fr.a).includes("tennis") && fr.own && fr.blank === true, JSON.stringify(fr));
    // every hairdo is the new one's, although today's rigs of the other two were never fetched (the salon showed the stiff Lulu); the salon's sheitel is a sheitel whatever she has on now
    const hd = await g(`(async () => { const { spawnPerson } = await import("/3d/js/core/people.js"), M = await import("/3d/js/models.js"); return { rigs: ["luluRigBouncy", "luluRigAvigail"].map(k => !!M.models[k]), dolls: ["luluPerson", "luluPerson_bouncy", "luluPerson_avigail"].map(k => { const p = spawnPerson(k, { exact: true }); return p.doll ? p.hair : null; }) }; })()`);
    t.check("three hairdos, all three the new Lulu, at once", hd.dolls.join() === "sheitel,bouncy,avigail", JSON.stringify(hd));
    // every copy of her car: a friend's (as the party draws it, as the shared road bakes it), in her hairdo and hair color; nothing of the little old one left
    const cars = await g(`(async () => { const R = await import("/3d/js/features/party/remote.js"), G = await import("/3d/js/features/multiplayer/ghosts.js"), M = await import("/3d/js/models.js"), T = await import("/3d/js/features/lulu/little.js"); await M.ensureModels(["cameos_hairBouncy", "cameos_hairAvigail"]); T.warmLittle(); for (let i = 0; i < 60 && !T.hairForCar("bouncy"); i++) await new Promise(r => setTimeout(r, 100));
      const look = (v, hc) => { const m = v.model || v, out = { old: 0, her: 0, hair: "", top: 0, low: 9 }; m.updateMatrixWorld(true); m.traverse(o => { if (!o.isMesh) return; let shown = true, inSeat = false; for (let x = o; x && x !== m; x = x.parent) { if (!x.visible) shown = false; if (/^(Driver|Hair_)/.test(x.name)) inSeat = true; } if (!inSeat || !shown) return; if (o.material.userData.little) out.her++; else out.old++; if (o.material.name === "Hair") out.hair = "#" + o.material.color.getHexString(); o.geometry.computeBoundingBox(); out.top = Math.max(out.top, o.geometry.boundingBox.max.y); out.low = Math.min(out.low, o.geometry.boundingBox.min.y); }); return out; };
      const a = new R.CarVisual("pink"), b = new R.CarVisual("pink"); b.setHair("#e91e63"); b.setStyle("bouncy"); const baked = G.ghostMake({ id: "t1", sk: "pink", hc: "#00ff00", name: "F", m: 0 }).body, C = baked.geometry && baked.geometry.attributes.color; let green = 0; for (let i = 0; C && i < C.count; i++) if (C.getY(i) > 0.12 && C.getX(i) < 0.01 && C.getZ(i) < 0.01) green++;
      return { a: look(a), b: look(b), one: !!baked.isMesh, green, mine: ctx.car.model.getObjectByName("Driver") && !ctx.car.model.getObjectByName("Driver_Skin") }; })()`);
    t.check("a friend's car: the new one in the seat, all of her above it", cars.a.her >= 5 && cars.a.old === 0 && cars.a.top > 1.75 && cars.a.top < 2.1 && cars.a.low > 0.5, JSON.stringify(cars.a));
    t.check("…with the bouncy, pink", cars.b.old === 0 && cars.b.hair === "#e91e63", JSON.stringify(cars.b)); t.check("…and baked into one mesh, her hair's color with her", cars.one && cars.green > 100, JSON.stringify([cars.one, cars.green])); t.check("the car she drives keeps its own model", cars.mine);
    // which Lulu for which device (device.js): timed once, clearly slower = today's, two dead pages = today's
    const dv = await g(`(async () => { const D = await import("/3d/js/features/lulu/device.js"), I = await import("/3d/js/features/lulu/index.js"), M = await import("/3d/js/models.js"), N = await import("/3d/js/features/lulu/newlulu.js"), P = await import("/3d/js/features/lulu/person.js"), rep = (a, b, n = 7) => Array.from({ length: n }, () => [a, b]), st = { m: {}, getItem(k) { return this.m[k] || null; }, setItem(k, v) { this.m[k] = v; } };
      const out = { quick: D.judge(rep(4, 3.6)), same: D.judge(rep(4, 4.8)), slow: D.judge(rep(4, 7)), tiny: D.judge(rep(0.5, 1.2)), few: D.judge(rep(4, 9, 2)), hitch: D.judge([[4, 30], ...rep(4, 4, 6)]) };
      const n = D.readNote(st); n.live = 1; out.once = D.known(D.wake(n), "medium"); n.live = 1; out.twice = D.known(D.wake(n), "medium"); out.kept = D.known({ tiers: { low: { look: "today" } } }, "low");
      const target = ctx.renderer.getRenderTarget(), make = w => (w === "new" ? N.newLulu(M.models.luluBase, M.modelClips("luluBase"), "luluPerson", { outfit: false }, null) : P.lookPerson(M.models.luluRig, M.modelClips("luluRig"), { outfit: false }, null)); const { realNow } = await import("/3d/js/core/testclock.js"), pairs = D.time(make, realNow); out.pairs = pairs.length; out.good = pairs.every(p => p.every(x => x > 0)); out.back = ctx.renderer.getRenderTarget() === target; return out; })()`);
    t.check("the device's word: quick or level = the new one; clearly slower = today's; a hitch or two pairs prove nothing", dv.quick === "new" && dv.same === "new" && dv.slow === "today" && dv.tiny === "new" && dv.few === "new" && dv.hitch === "new", JSON.stringify(dv));
    t.check("…a page that died twice with her on it: today's", dv.once === null && dv.twice === "today" && dv.kept === "today", JSON.stringify(dv)); t.check("…and the timing itself runs here and leaves the screen as it was", dv.pairs >= 3 && dv.good && dv.back, JSON.stringify(dv));
  },
};
