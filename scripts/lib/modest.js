// 👗 THE GAUGE FOR A MODEST SIT (scripts/tests3d/modestsit.js): sits a woman or a girl down alone, paints her legs from the hip to
// a hand under the knee red (the redder the higher, so a pixel says its height) and everything else blue, looks at her from every side and height and counts the red that shows.
//   await gauge(t)                 → window.__modest in the page: { person(key, opts), rig(kind, key), look(obj, label) }
module.exports.gauge = t => t.L(`Promise.all(["three", "./js/core/people.js", "./js/models.js", "./js/features/homes/rig.js", "./js/features/homes/skinrig.js", "./js/features/lulu/npc.js"].map(m => import(m))).then(([T, P, M, R, S, N]) => {
  const ctx = window.__lulu3d.ctx || window.__lulu3d, r = ctx.renderer, W = 200, H = 200,  rt = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), v = new T.Vector3();
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.05, 50); scene.add(new T.AmbientLight(0xffffff, Math.PI));
  const YAW = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], UP = [-6, 8, 25, 50, 80];
  const red = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), blue = new T.MeshBasicMaterial({ color: 0x0000ff, side: T.DoubleSide });
  const legs = o => { for (let p = o; p; p = p.parent) if (/^Leg_[LR]/.test(p.name)) return p; return null; };
  /** a copy of the geometry whose colour says leg (red) or not; rel(i) → metres above the knee, or null when it isn't a leg */
  const paint = (g, rel) => { const c = g.clone(), n = c.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const h = rel(i); if (h != null) C[i * 3] = 0.5 + h; else C[i * 3 + 2] = 1; } c.setAttribute("color", new T.BufferAttribute(C, 3)); return c; };
  const shot = (up, yaw, mid, keep, under = 0.1) => { const a = yaw * Math.PI / 180, e = up * Math.PI / 180, d = 3.4; cam.position.set(mid.x + Math.sin(a) * Math.cos(e) * d, mid.y + Math.sin(e) * d, mid.z + Math.cos(a) * Math.cos(e) * d); cam.lookAt(mid); cam.updateMatrixWorld(true);
    const tm = r.toneMapping, was = r.getRenderTarget(), sh = r.shadowMap.enabled, cc = r.getClearColor(new T.Color()).clone(), ca = r.getClearAlpha(); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = false; r.setClearColor(0x00ff00, 1); r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(was); r.toneMapping = tm; r.shadowMap.enabled = sh; r.setClearColor(cc, ca);
    let n = 0, her = 0; for (let i = 0; i < px.length; i += 4) { const R = px[i], G = px[i + 1], B = px[i + 2]; if (G < 90) { her++; if (B < 40 && R > 255 * (0.5 - under)) n++; } } return { n, her, img: keep ? px.slice() : null }; };
  const look = (obj, under = 0.1, mid = new T.Vector3(0, 0.6, 0.15)) => { scene.add(obj); obj.updateMatrixWorld(true); const worst = { n: 0 }; let sum = 0, views = 0, her = 0; for (const up of UP) for (const yaw of YAW) { const s = shot(up, yaw, mid, false, under); her += s.her; if (s.n) { views++; sum += s.n; } if (s.n > worst.n) Object.assign(worst, { n: s.n, up, yaw }); } scene.remove(obj); return { worst, views, sum, her: Math.round(her / 60) }; };
  const picture = (obj, up, yaw, mid = new T.Vector3(0, 0.6, 0.15)) => { scene.add(obj); obj.updateMatrixWorld(true); const s = shot(up, yaw, mid, true); scene.remove(obj); const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), d = x.createImageData(W, H); for (let y = 0; y < H; y++) d.data.set(s.img.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); x.putImageData(d, 0, 0); return c.toDataURL(); };
  /** her drawn meshes painted (once; again after every change of shape) */
  const paintAll = p => { const had = window.__had = window.__had || new WeakSet(); p.obj.traverse(o => { if (!o.isMesh || had.has(o.geometry)) return; const g = o.geometry, A = g.attributes, PO = A.position;
      if (o.name === "NpcSkin") o.geometry = paint(g, i => { const k = Math.round(A.sp.getY(i)); return k === 3 || k === 4 ? (PO.getY(i) - A.pv.getY(i) - A.pv.getW(i)) * 0.4 / -A.pv.getW(i) : null; });
      else if (o.isSkinnedMesh) { const B = o.skeleton.bones, leg = B.map(b => /^(Thigh|Tuck|Shin|Foot|Toe)/.test(b.name)), kn = B.findIndex(b => b.name === "ShinL"), ky = v.setFromMatrixPosition(o.skeleton.boneInverses[kn].clone().invert()).y, m = [].concat(o.material)[0], cloth = /Bottom|Skirt|Coat|Top|Apron/i.test(m.name || ""), D = o.geometry.userData.doll;
        o.geometry = paint(g, i => { if (cloth) return null; let w = 0; for (let c = 0; c < 4; c++) if (leg[A.skinIndex.getComponent(i, c)]) w += A.skinWeight.getComponent(i, c); return w > 0.6 ? v.fromBufferAttribute(PO, i).applyMatrix4(o.bindMatrix).y - ky : null; }); o.material = red; }
      else { const L = legs(o), e = p.lap && p.lap.parts.find(x => x.o === o), S = ((e && e.own) || g).attributes.position; let low = 1e9; if (L) L.traverse(q => { if (q.isMesh) { const e = p.lap && p.lap.parts.find(x => x.o === q), G = q.userData.src || (e && e.own) || q.geometry; G.computeBoundingBox(); low = Math.min(low, G.boundingBox.min.y); } }); o.userData.src = o.userData.src || (e && e.own) || g; o.geometry = paint(g, i => L ? (S.getY(i) - low / 2) * 0.8 / -low : null); o.material = red; }
      had.add(o.geometry); }); };
  /** seat: 1 = all the way down, less = on the way */
  const person = async (key, { plain = false, seat = 1, scale = 1, low = 0, act = null } = {}) => {
    await M.ensureModels([key]); const p = P.spawnPerson(key, { scale, plain, outfit: plain ? false : undefined }); p.idleOn = false; p.every = () => 1; scene.add(p.obj);
    if (seat >= 1) for (let i = 0; i < 24; i++) p.update(i < 4 ? 0 : 1 / 30, { sit: true, seatDrop: low }); else { p.update(0, {}); for (let i = 0; i < 6; i++) p.update(P.SIT_S * seat / 6, { sit: true, seatDrop: low }); }
    if (act === "look") { p.idleOn = true; p.idleClip = () => { }; p.gaze = { x: 6, z: 1.5, t: 9 }; for (let i = 0; i < 40; i++) p.update(1 / 30, { sit: true, seatDrop: low }); }
    else if (act) { p.act(act, 0, 1); for (let i = 0; i < 8; i++) p.update(p.action.dur * 0.05, { sit: true, seatDrop: low }); }
    if (p.handOff) p.handOff(); if (p.cloth) for (let i = 0; i < 20; i++) p.cloth(0.05, p.cw);
    paintAll(p); return p; };
  /** the crowds: kind "plain" (homes/rig.js, posed as the terminal does: nobody says "sit") | "skin" (homes/skinrig.js) */
  const crowd = async (key, kind, lean = 0) => {
    await M.ensureModels([key]); const col = { top: new T.Color(0, 0, 1), bot: new T.Color(0, 0, 1), hair: new T.Color(0, 0, 1) }, m = new T.Matrix4(), q = (x, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, 0, z)), low = new T.Vector3(0, -0.35, 0);
    const G = kind === "skin" ? new S.SkinRig(M.models[key], 2, {}) : new R.Rig(M.models[key], ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"], 2, {}); G.begin(); const i = G.add({}, col);
    if (kind === "skin") G.posePerson(i, m, { legL: -1.4, legR: -1.4, kneeL: 1.4, kneeR: 1.4, armL: -0.5, armR: -0.5, bodyDy: -0.35, bodyX: lean });
    else { G.pose(i, "Body", m, q(lean), low); for (const a of ["Arm_L", "Arm_R"]) G.pose(i, a, m, q(-0.5), low); for (const l of ["Leg_L", "Leg_R"]) G.pose(i, l, m, q(-1.4)); if (G.parts._rest) G.pose(i, "_rest", m); }
    G.end(); for (const [k, e] of Object.entries(G.parts)) { const A = e.geo.attributes, PO = A.position, leg = /^Leg/.test(k); let lo = 0; if (leg) for (let j = 0; j < PO.count; j++) lo = Math.min(lo, PO.getY(j));
      const g = paint(e.geo, j => kind === "skin" ? (/^(3|4)$/.test(String(Math.round(A.sp.getY(j)))) ? (PO.getY(j) - A.pv.getY(j) - A.pv.getW(j)) * 0.4 / -A.pv.getW(j) : null) : leg ? (PO.getY(j) - lo / 2) * 0.8 / -lo : null); if (g.attributes.slot) g.attributes.slot.array.fill(0); if (g.attributes.sp) for (let j = 0; j < PO.count; j++) g.attributes.sp.setX(j, 0); e.im.geometry = g; e.im.visible = true; e.im.count = 1; }
    G.obj = G.group; return G; };
  window.__modest = { T, P, M, R, S, N, scene, cam, look, picture, person, crowd, paint, ctx }; return true; })`);
