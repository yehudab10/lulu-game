// 🟩 NOTHING TO DECLARE, WALKED (features/trade/walk.js — ci/seenplay): past Officer Plotz at JFK and past the booth at Ben Gurion, with the fake controller:
// a normal pace all the way + the short answer = a little under the lane's own odds; standing in front of him while he looks = over them; turning back =
// he asks again and she can declare. Her face and him in one picture; the bags follow her and are gone after.
const T = "ctx.trade", TD = "ctx.trade.debug";
module.exports = {
  name: "tradewalk", viewport: { width: 844, height: 390 },
  query: "&enable=airport,abroad,trade,interiors,law",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), word = `((document.querySelector(".prompt") || {}).textContent || "")`, vis = `[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden")`, W = `window.__wk.on`;
    const opt = async re => { for (let i = 0; i < 40; i++) { await t.frames(6); const r = await t.L(`(() => { const b = ${vis}.find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`); if (r) return true; if (await g(`!!ctx.dialogOpen`) && !await t.L(`${vis}.length`)) await t.tap(0); } return false; };
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, id, 90000);
    /** Walk like a person till the leg is over (his question, or past him). */
    const walk = async () => { for (let i = 0; i < 260 && await t.L(`!!${W} && !!__interiors.room.mode`); i++) { if (await t.L(`${W} && ${W}.pace < 0.44`)) await t.tap(0); await t.frames(2); } };
    // 👁️ his whole face and hers in the picture, in both shapes: brow, chin and both cheeks inside the frame, not under her words, and nothing before them (a ray from the lens)
    await t.L(`import("three").then(T => { window.__face = () => {
      const r = __interiors.room, c = r.set.camera, me = r.lulu.obj, bad = []; c.updateMatrixWorld(); r.root.updateMatrixWorld(true); const ray = new T.Raycaster(), dir = new T.Vector3();
      for (const [who, o, k] of [["his", ${W}.off, 1], ["her", me.position, 0.97]]) {
      const sx = c.position.z - o.z, sz = -(c.position.x - o.x), l = Math.hypot(sx, sz), box = [...document.querySelectorAll("#dialog.open, .prompt")].filter(e => e.offsetParent).map(e => e.getBoundingClientRect());
      for (const [n, a, h] of [["brow", 0, 1.62], ["chin", 0, 1.34], ["left", -0.13, 1.48], ["right", 0.13, 1.48]]) {
        const p = new T.Vector3(o.x + sx / l * a, h * k, o.z + sz / l * a), q = p.clone().project(c), X = (q.x + 1) / 2 * innerWidth, Y = (1 - q.y) / 2 * innerHeight;
        if (q.z > 1 || Math.abs(q.x) > 0.94 || Math.abs(q.y) > 0.94) bad.push(who + " " + n + " out " + q.x.toFixed(2) + "," + q.y.toFixed(2)); if (box.some(b => X > b.left && X < b.right && Y > b.top && Y < b.bottom)) bad.push(who + " " + n + " under words");
        dir.subVectors(p, c.position); const far = dir.length() - 0.42; ray.set(c.position, dir.normalize()); ray.near = 0.05; ray.far = far; ray.camera = c;
        const H = ray.intersectObject(r.root.parent || r.root, true).find(h => { let q = h.object; if (q.isSprite || (q.material && (q.material.visible === false || (q.material.transparent && q.material.opacity < 0.3)))) return false; for (; q; q = q.parent) if (!q.visible) return false; return true; });
        if (H) bad.push(who + " " + n + " behind " + (H.object.name || H.object.type) + " @" + H.distance.toFixed(1) + "/" + (far + 0.42).toFixed(1)); } }
      return bad; }; return true; })`);
    const face = async (where, when) => { for (const [w, h] of [[390, 844], [844, 390]]) { await t.L(`(() => { const w = ${W}; if (w && ${when === "at the end"}) w.d = Math.min(w.d, w.len - 0.45); return true; })()`); await t.page.setViewportSize({ width: w, height: h }); await t.frames(3); await t.L(`(() => { const r = __interiors.room; if (r.camFn) r.camFn(r, 0, true); return true; })()`); const look = () => t.L(`${W} ? window.__face() : ["no walk"]`); let b = await look();
      for (let i = 0; i < 10 && b.length && b.every(x => / behind (term|bg)-?/.test(x)); i++) { await t.frames(5); b = await look(); }      // (a traveller on their way somewhere: gone in a moment)
      t.check(`👁️ ${where}, ${when}, ${w}×${h}: his whole face and hers are in the picture`, !b.length, b.join(" · ")); } };
    // (she walks on while the window turns: both pictures from the same step, or the second one came when she was past him)
    const near = async (where) => { for (let i = 0; i < 260 && await t.L(`!!${W} && !!__interiors.room.mode && ${W}.d < ${W}.len - 0.45`); i++) { if (await t.L(`${W}.pace < 0.44`)) await t.tap(0); await t.frames(2); } await face(where, "at the end"); };
    const asked = () => t.until(`${vis}.length > 2`, "his question", 8000);
    await t.L(`Promise.all([import("./js/features/trade/walk.js"), import("./js/features/abroad/kit.js"), import("./js/features/abroad/bengurion.js")]).then(([w, k, b]) => { window.__wk = w.WALK; window.__fac = w.factor; window.__enter = k.enterRoom; window.__bg = b.BG; return true; })`);
    t.check("🎲 clean is a little under the odds, a slip or two ≈ them, a disaster over", await t.L(`window.__fac(0) < 1 && window.__fac(0) > 0.85 && Math.abs(window.__fac(0.22) - 1) < 0.02 && window.__fac(1) < 1.4`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "in", 60000)) return;
    const load = (where, dir = "back") => g(`(${TD}.S.carry = Array.from({ length: 3 }, () => ({ g: "silver", paid: 220, day: ${TD}.S.played })), ${TD}.S.where = "${where}", ${TD}.S.dir = "${dir}", ${TD}.S.owe = 0, ${TD}.S.heat = 0, ${TD}.S.heatIl = 0, ${TD}.FORCE.rolls = [0.99, 0.99, 0.99, 0.99], true)`);
    await load("arrive"); await g(`(ctx.abroad.debug.setRegion("us"), ctx.abroad.debug.JFK.landAtJfk(), true)`); if (!await inRoom("terminal")) return; await t.until(`__interiors.room.hots.some(h => h.id === "tradeCustoms")`, "the desk", 20000); await t.frames(40);
    const desk = async () => { await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "tradeCustoms"); r.lulu.obj.position.set(h.x + 0.3, 0, h.z - 0.4); r.use(h); return true; })()`); await opt(`/green lane/`); return t.until(`!!${W} && !!__interiors.room.mode && /alk/.test(${word})`, "the walk", 12000); };
    // 1 ── a clean walk
    t.check("🟩 the green lane is a walk", await desk()); await face("JFK", "at the start"); for (let i = 0; i < 3; i++) { await t.tap(0); await t.frames(5); } await t.frames(30);
    const P = await g(`(() => { const r = __interiors.room, c = r.set.camera, L = r.lulu.obj; c.updateMatrixWorld(); const v = L.position.clone(); v.y += 1.45; v.project(c); const f = Math.sin(L.rotation.y) * (c.position.x - L.position.x) + Math.cos(L.rotation.y) * (c.position.z - L.position.z); return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), face: +f.toFixed(1), z: v.z < 1 }; })()`);
    t.check(`🎥 she walks toward the lens, in the picture (${JSON.stringify(P)})`, P.z && Math.abs(P.x) < 0.9 && Math.abs(P.y) < 0.9 && P.face > 1); await t.shot("customs-walk");
    const flat = await g(`(() => { const C = __interiors.room.data.crowd, c = __interiors.room.set.camera.position; return C.agents.filter(a => a.onScreen && !a.named).map(a => [a.id, Math.hypot(a.x - c.x, a.z - c.z), !!a.whole]).filter(q => q[1] < 8).sort((p, q) => p[1] - q[1]).slice(0, 6); })()`);
    t.check(`whoever stands right at the lens has a face and arms (${flat.length})`, flat.every(q => q[2]), JSON.stringify(flat));
    await walk(); await asked(); await face("JFK", "half way"); t.check("half way he asks; the short answer", await opt(`/Good night/`)); await t.until(`!!${W} && !!__interiors.room.mode`, "on she goes", 6000); await near("JFK"); await walk();
    t.check("past him: the goods are home", await t.until(`!${W} && __lulu3d.ctx.trade.debug.S.where === ""`, "past", 15000)); for (let i = 0; i < 30 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(5); }
    t.check("…the room's own camera is back", await g(`!__interiors.room.camFn && !__interiors.room.staged && !__interiors.room.luluPose`)); await t.frames(20);
    // 2 ── she stands there while he looks; then she turns back and declares
    await load("arrive"); await desk(); await t.until(`${W} && ${W}.look && ${W}.sus > 0.3`, "he looks at her standing there", 12000);
    t.check("👀 standing in front of him while he looks: he's interested", await t.L(`window.__fac(${W}.sus) > 1`)); await t.tap(1);
    t.check("↩️ she turns back: he asks again, she declares", await opt(`/Declare/`)); for (let i = 0; i < 30 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(5); }
    t.check("…duty paid, the goods are home, no walk on his mind", await g(`${TD}.S.where === "" && ${TD}.S.carry.length === 0 && ${TD}.S.heat === 0`)); await t.frames(20);
    // 3 ── Ben Gurion: past the booth
    await load("hold", "out"); await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of JFK", 30000); await t.frames(20);
    await g(`(ctx.abroad.debug.setRegion("il"), ctx.abroad.debug.enterBG(true), true)`); if (!await inRoom("benGurion")) return; await t.frames(60);
    await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "bgPassport0"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
    for (let i = 0; i < 700 && !await t.L(`!!${W} && !!__interiors.room.mode && /alk/.test(${word})`); i++) { await t.frames(6); if (await t.L(`(() => { const b = ${vis}.find(b => /Nothing to declare/.test(b.textContent)); if (b) b.click(); return !!b; })()`)) continue; if (await g(`!!ctx.dialogOpen`) && !await t.L(`${vis}.length`)) await t.tap(0); }
    t.check("🇮🇱 Ben Gurion's green lane is a walk too", await t.L(`!!${W}`)); await face("Ben Gurion", "at the start"); await t.tap(0); await t.frames(20); await t.shot("customs-walk-tlv");
    await walk(); await asked(); await face("Ben Gurion", "half way"); await opt(`/Good night/`); await t.until(`!!${W} && !!__interiors.room.mode`, "on", 6000); await near("Ben Gurion"); await walk();
    t.check("…past the booth, stamped, with her goods in Israel", await (async () => { for (let i = 0; i < 80 && !await g(`!!__interiors.room.data.stamped`); i++) { await t.frames(5); if (await g(`!!ctx.dialogOpen`)) await t.tap(0); } return g(`!!__interiors.room.data.stamped && ${TD}.S.carry.length === 3 && __interiors.room.lulu.obj.position.x > -4.5`); })());
  },
};
