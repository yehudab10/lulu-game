// 🙂 TOWNSPEOPLE WITH A HEAD AND A FACE OF THEIR OWN, STANDING ON THE GROUND (ci/glowup6; core/people.js › headOwn, lulu/npc.js › livelyFace, core/feet.js):
// a look turns the head first and more than the shoulders; a line moves the mouth and it shuts again; eyes blink, and close for a sleeper; with a cap on the body the
// head stays with it (it would turn out from under it); a stride leans her over the foot she stands on; on LOW every person in a room has a shade, in the second room too.
module.exports = {
  name: "livefaces", viewport: { width: 480, height: 222 }, query: "&enable=town,foot,interiors,lulu", save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`Promise.all([import("./js/core/people.js"), import("./js/models.js"), import("./js/core/feet.js")]).then(async ([P, M, F]) => { await M.ensureModels(["npcMan"]); window.__lf = { P, F }; return true; })`);
    const r = await g(`(() => { const T = ctx.THREE, p = __lf.P.spawnPerson("npcMan"), o = {}, step = (n, op) => { for (let i = 0; i < n; i++) p.update(1 / 30, op || {}); p.handOff(); }, turn = q => new T.Euler().setFromQuaternion(q, "YXZ").y; p.idleLodT = 1e9; p.idleNear = true; p.idleWait = 1e9; p.obj.position.set(0, 0, 0); ctx.scene.add(p.obj);
      const head = () => { const e = p.U.uM.value[5].elements; return Math.atan2(e[8], e[10]); }; step(10); o.own = p.headOwn; p.lookAt(5, 0, 9); step(6); o.early = [head(), turn(p.limbs.Body.quaternion)]; step(40); o.look = [head(), turn(p.limbs.Body.quaternion)];
      p.gaze = null; step(60); o.quiet = p.U.uF.value.y; p.speak(1.2); o.open = 0; for (let i = 0; i < 30; i++) { step(1); o.open = Math.max(o.open, p.U.uF.value.y); } step(40); o.shut = p.U.uF.value.y;
      o.blink = 1; o.wide = 0; let n = 0; for (let i = 0; i < 300; i++) { step(1); const e = p.U.uF.value.x; o.blink = Math.min(o.blink, e); if (e > 0.99) n++; } o.wide = n / 300; p.idleRole = "sleep"; step(1); o.sleep = p.U.uF.value.x; p.idleRole = null;
      let hi = 0, lo = 0; for (let i = 0; i < 60; i++) { step(1, { walk: 1.4 }); const z = p.from.a[7]; hi = Math.max(hi, z); lo = Math.min(lo, z); } o.sway = [lo, hi];
      const cap = new T.Object3D(); p.limbs.Body.add(cap); p.lookAt(5, 0, 9); step(30); o.cap = [head(), turn(p.limbs.Body.quaternion)]; p.obj.removeFromParent(); return o; })()`), f = a => a.map(x => +x.toFixed(2)).join(" / ");
    t.check("she turns her head to a look, before and more than her shoulders", r.own && r.early[0] > r.early[1] && r.look[0] > 0.4 && r.look[1] > 0.1 && r.look[0] > r.look[1], `head / body: ${f(r.early)} → ${f(r.look)}`);
    t.check("a line moves the mouth, and it shuts again", r.quiet < 0.02 && r.open > 0.4 && r.shut < 0.05, f([r.quiet, r.open, r.shut])); t.check("eyes blink and are open nearly always; a sleeper's are shut", r.blink < 0.6 && r.wide > 0.85 && r.sleep < 0.2, f([r.blink, r.wide, r.sleep]));
    t.check("the weight goes from foot to foot in a stride, a little", r.sway[0] < -0.02 && r.sway[1] > 0.02 && r.sway[1] < 0.1, f(r.sway)); t.check("something worn on the body: the head stays with it", Math.abs(r.cap[0]) < 0.001 && r.cap[1] > 0.4, f(r.cap));
    for (const id of ["bank", "hospital"]) {
      await g(`(ctx.interiors["${id}"].enter({ exit: () => L3.setState("playing") }), true)`); if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in " + id, 60000)) return; await t.frames(12);
      const q = await g(`(() => { const L = []; ctx.view.scene.traverse(o => { if (o.name === "feetShades") L.push(o); }); const r = __interiors.room, m = L[0], a = m && m.instanceMatrix.array, at = o => { for (let i = 0; i < m.count; i++) if (Math.hypot(a[i * 16 + 12] - o.x, a[i * 16 + 14] - o.z) < 0.45) return true; return false; }; const P = [r.lulu, ...r.people.map(p => p.p)].filter(p => p.obj.visible && p.obj.parent); return { n: L.length, on: m && m.visible, all: P.length, missing: m ? P.filter(p => !at(p.obj.position)).length : -1 }; })()`);
      t.check(`${id}: everybody has a shade under them, in one draw`, q.n === 1 && q.on && q.all >= 3 && q.missing === 0, JSON.stringify(q)); await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 40000); await t.frames(10); }
  },
};
