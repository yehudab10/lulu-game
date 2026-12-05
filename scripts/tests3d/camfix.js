// 🎥 CAMFIX (the coordinator 2026-12-05) — the camera at the moments of a NEW PLAYER's first two minutes:
//   1 · GETTING IN / OUT OF THE CAR — the whole beat from a clear three-quarter shot (her whole body + the door + the car,
//       nothing between the lens and her), then ONE eased move to the driving camera; never a frame inside her head.
//       At Ima's driveway, upright 390×844 and sideways 844×390.
// A per-frame probe sits on the renderer (the picture as drawn): her body's screen box, the lens's distance to her head,
// how much of her a solid thing covers (rays to points on her body; see-through leaves don't count while they're cut).
module.exports = {
  name: "camfix",
  viewport: { width: 390, height: 844 },
  query: "&enable=world,foot,day,town,decor,homes,cardoors,lulu,banter,life,highwaylook,storefronts",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const TAG = process.env.CAMFIX_TAG || "";
    const pic = async label => { await t.shot(label); if (TAG) await t.page.screenshot({ path: `3d/docs/qa/camfix-${TAG}-${label}-2026-12-05.png` }); };
    await t.frames(10);
    // the probe: once a frame, right before the main picture is drawn
    await t.L(`import("three").then(THREE => {
      const L3 = window.__lulu3d, ctx = L3.ctx, P = window.__cf = { on: false, rows: [], f: -1 };
      const box = new THREE.Box3(), v = new THREE.Vector3(), rc = new THREE.Raycaster(), dir = new THREE.Vector3();
      const who = () => {
        const F = ctx.foot && ctx.foot.active && ctx.foot.debug.F;
        if (F && F.lulu && F.lulu.obj && F.lulu.obj.visible) return { o: F.lulu.obj, foot: true };
        if (ctx.car && ctx.car.driver && ctx.car.driver.visible) return { o: ctx.car.driver, foot: false };
        return null;
      };
      const mine = (o, root) => { for (let x = o; x; x = x.parent) if (x === root) return true; return false; };
      const sample = () => {
        if (!P.on || ctx.frames === P.f) return; P.f = ctx.frames;
        const w = who(), cam = ctx.camera; if (!w) return; cam.updateMatrixWorld();
        w.o.updateMatrixWorld(true); box.setFromObject(w.o);
        const c = box.getCenter(new THREE.Vector3()), head = new THREE.Vector3(c.x, box.max.y - 0.13, c.z);
        // (in the car: her head at the driver's seat — the seated driver's bind-pose box isn't where she sits)
        if (!w.foot) { head.set(ctx.car.pos.x, 1.45, ctx.car.pos.z); box.setFromCenterAndSize(head.clone().setY(head.y - 0.35), new THREE.Vector3(0.6, 0.9, 0.6)); }
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false;
        for (let i = 0; i < 8; i++) {
          v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(cam);
          if (v.z > 1) behind = true;
          x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
        const hv = head.clone().project(cam);
        // what covers her: 15 rays to points on her body (solid things only: her own car / the car she's getting into,
        // see-through-patched scenery while the tube is on, and invisible / faded things don't count)
        let hit = 0, n = 0, by = {};
        const F = w.foot && ctx.foot.debug.F, car = F && F.getin && F.getin.door, stub = F && F.car && F.car.stub && F.car.stub.obj;
        const see = ctx.cam && ctx.camera && window.__seeOn ? window.__seeOn() : false;
        for (let iy = 0; iy < 5; iy++) for (let ix = 0; ix < 3; ix++) {
          const p = new THREE.Vector3(box.min.x + (box.max.x - box.min.x) * (0.2 + 0.3 * ix), box.min.y + (box.max.y - box.min.y) * (0.1 + 0.2 * iy), box.min.z + (box.max.z - box.min.z) * (0.2 + 0.3 * ix));
          dir.subVectors(p, cam.position); const D = dir.length(); dir.normalize(); n++;
          rc.set(cam.position, dir); rc.far = D - 0.15; rc.near = 0.05; rc.camera = cam;
          const hits = [];
          for (const ch of ctx.scene.children) { try { rc.intersectObject(ch, true, hits); } catch (e) { P.rcErr = String(e).slice(0, 120); } }
          hits.sort((a, b) => a.distance - b.distance);
          for (const h of hits) {
            const o = h.object, m = Array.isArray(o.material) ? o.material[0] : o.material;
            if (!o.visible || mine(o, w.o) || (car && mine(o, car)) || (stub && mine(o, stub)) || mine(o, ctx.car.obj) || o.isSprite || o.isPoints || o.isLine) continue;
            let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) { vis = false; break; }
            if (!vis || !m || m.visible === false || (m.transparent && m.opacity < 0.6) || m.colorWrite === false || m.depthWrite === false && m.transparent) continue;
            if (see && m.userData && m.userData.seeThrough) {
              // (a patched scenery material: a leaf / trunk vertex (red flag) is cut while the tube is on)
              const col = o.geometry && o.geometry.attributes.color;
              if (m.userData.seeThrough === "all" || (col && h.face && col.getX(h.face.a) > 3)) continue;
            }
            hit++; const k = ((o.name || o.parent && o.parent.name || "?") + "|" + (m.name || "")).slice(0, 40); by[k] = (by[k] || 0) + 1; break;
          }
        }
        let op = 1; w.o.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent) op = Math.min(op, o.material.opacity); });
        P.rows.push({ f: ctx.frames, st: ctx.state, ph: ctx.foot && ctx.foot.active ? ctx.foot.phase : "", foot: w.foot,
          box: [x0, x1, y0, y1].map(a => +a.toFixed(3)), head: [+hv.x.toFixed(3), +hv.y.toFixed(3)], behind,
          lens: +cam.position.distanceTo(head).toFixed(2), cover: +(hit / n).toFixed(2), by, op: +op.toFixed(2),
          cam: cam.position.toArray().map(a => +a.toFixed(2)) });
      };
      const r = ctx.renderer, orig = r.render;
      r.render = function (scene, camera) { if (camera === ctx.camera && scene === ctx.scene) { try { sample(); } catch (e) { P.err = String(e); } } return orig.apply(this, arguments); };
      return import("./js/core/seethrough.js").then(m => { window.__seeOn = () => m.SEE.on; return true; });
    })`);

    const report = (rows, label) => {
      const bad = { head: [], lens: [], cover: [] };
      for (const r of rows) {
        const [x0, x1, y0, y1] = r.box, h = r.head;
        if (r.behind || Math.abs(h[0]) > 1 || Math.abs(h[1]) > 1) bad.head.push(r.f);
        if (r.lens < 0.6) bad.lens.push(r.f);
        if (r.cover > 0.15) bad.cover.push(r.f + ":" + Object.keys(r.by).join("+"));
      }
      const beat = rows.filter(r => r.ph === "getin" || (r.ph === "intro" && r.foot));
      const whole = beat.filter(r => r.box[0] > -1.02 && r.box[1] < 1.02 && r.box[2] > -1.02 && r.box[3] < 1.02 && r.lens > 2.5).length;
      if (beat.length) t.check(`${label}: her whole body in frame, the lens ≥ 2.5 m off, through the door beat`, whole >= beat.length - 1, `${whole}/${beat.length}`);
      const minLens = Math.min(...rows.map(r => r.lens)), maxCover = Math.max(...rows.map(r => r.cover));
      t.check(`${label}: her head is on screen every frame (${rows.length} frames)`, rows.length >= 6 && !bad.head.length, bad.head.slice(0, 8).join(","));
      t.check(`${label}: the lens never within 0.6 m of her head`, !bad.lens.length, `min ${minLens} m · ` + bad.lens.slice(0, 8).join(","));
      t.check(`${label}: nothing solid covers > 15 % of her`, !bad.cover.length, `max ${maxCover} · ` + bad.cover.slice(0, 6).join(","));
      return { minLens, maxCover };
    };

    // ── 1 · Ima's driveway: PLAY → on foot by the porch → ✋ GET IN → the pull-out ──
    await t.click(/PLAY/);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 6000);
    await t.frames(40);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    const rec = async (on) => { if (on) await t.L(`(window.__cf.rows = [], window.__cf.on = true)`); else { await t.L(`(window.__cf.on = false)`); const err = await t.L(`window.__cf.err || ""`); if (err) t.check("probe ran", false, err); return t.L(`window.__cf.rows`); } };
    /** She stands a step back from the driver's door of the car she'd get into, the camera behind her looking at it. */
    const standBy = async () => g(`(() => { const F = ctx.foot.debug.F, c = ctx.foot.parkedCar, h = c.h; F.pos.set(c.x + Math.cos(h) * 2.6 - Math.sin(h) * 1.2, 0.05, c.z - Math.sin(h) * 2.6 - Math.cos(h) * 1.2); F.vel.set(0, 0, 0);
        F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z); ctx.cam.free.reset(Math.atan2(c.x - F.pos.x, c.z - F.pos.z)); return true; })()`);
    const getIn = async (label, stay = false) => {
      if (!stay) await standBy();
      await t.frames(30);
      await pic(`${label}-0`);
      await rec(true);
      await t.tap(0);
      if (process.env.CAMFIX_DUMP) console.log(label, JSON.stringify(await g(`(() => { const G = ctx.foot.debug.F && ctx.foot.debug.F.getin, s = G && G.shot; return s ? { deg: s.deg, hy: s.hy, dbg: s.dbg } : "no shot " + (G ? JSON.stringify({ door: !!G.door, hurry: G.hurry }) : ""); })()`)));
      for (let i = 0; i < 8; i++) { if (await g(`ctx.state !== "footRun"`)) break; await t.frames(3); await pic(`${label}-${i + 1}`); }
      await t.until(`__lulu3d.state !== "footRun"`, "she's in", 4000);
      for (let i = 0; i < 3; i++) { await pic(`${label}-seat${i}`); await t.frames(5); }
      await t.frames(20);
      await pic(`${label}-driving`);
      const rows = await rec(false);
      if (process.env.CAMFIX_DUMP) console.log(JSON.stringify(rows.map(r => [r.f, r.st, r.ph, r.lens, r.cover, r.head, Object.keys(r.by).join("+")])));
      report(rows, `GET IN · ${label}`);
    };
    const getOut = async (label) => {
      await g(`(L3.state !== "playing" && L3.setState("playing"), ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, ctx.car.speed = 0, ctx.cam.snap(), true)`);
      await t.frames(20);
      await pic(`${label}-0`);
      await rec(true);
      await g(`(ctx.foot.start("droveOff", { drivable: true }), true)`);
      for (let i = 0; i < 6; i++) { await t.frames(4); if (i === 0 && process.env.CAMFIX_DUMP) console.log(label, JSON.stringify(await g(`(() => { const F = ctx.foot.debug.F, s = F && F.outShot; return s ? { deg: s.deg, hy: s.hy, dbg: s.dbg } : "no shot " + JSON.stringify({ ph: F && F.phase, getout: !!(F && F.getout) }); })()`))); await pic(`${label}-${i + 1}`); if (await g(`ctx.foot.active && ctx.foot.phase === "walk"`)) break; }
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on her feet", 6000);
      await t.frames(25);
      await pic(`${label}-walk`);
      const rows = await rec(false);
      if (process.env.CAMFIX_DUMP) console.log(JSON.stringify(rows.map(r => [r.f, r.st, r.ph, r.lens, r.cover, r.head, Object.keys(r.by).join("+")])));
      const walk = rows.filter(r => r.ph === "walk");
      const minWalk = walk.length ? Math.min(...walk.map(r => r.lens)) : 99;
      t.check(`GET OUT · ${label}: the first steps after it aren't a crop (lens ≥ 2.5 m off her head)`, minWalk >= 2.5, String(minWalk));
      t.check(`GET OUT · ${label}: through a door`, rows.some(r => r.ph === "intro"), "");
      report(rows, `GET OUT · ${label}`);
    };
    for (const view of ["up", "side"]) {
      if (view === "side") {
        await t.page.setViewportSize({ width: 844, height: 390 });
        await g(`(ctx.onegame && ctx.onegame.home ? ctx.onegame.home() : L3.startRun({ mode: "cruise", home: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home again", 12000);
        await t.frames(40);
      }
      await getIn(`driveway-in-${view}`);
      // ── 2 · a Midwood kerb: she parks at the kerb, gets out, gets back in ──
      const k = await g(`(() => { const k = ctx.town.curbSpot && ctx.town.curbSpot({ near: { x: ctx.car.pos.x, z: ctx.car.pos.z }, minD: 25, maxD: 160, len: 6 }); return k ? { x: k.x, z: k.z, h: k.h } : null; })()`);
      t.check(`a Midwood kerb spot (${view})`, !!k);
      if (k) {
        await g(`(L3.setState("playing"), ctx.car.place(${k.x}, ${k.z}, ${k.h}), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
        await getOut(`kerb-out-${view}`);
        await getIn(`kerb-in-${view}`);
      }
    }
    // ── 3 · a rest-area lot (the highway): parked in a stall, out and back in ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), L3.setState("playing"), (() => { const r = ctx.world.road, s = 900, p = r.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; return true; })(), true)`);
    await t.frames(10);
    const rs = await g(`ctx.exits && ctx.exits.debug.restAhead(400)`);
    t.check("a rest area to park in", rs != null, String(rs));
    if (rs != null) {
      await t.frames(30);
      // (a FREE stall in the first row with a parked car beside it: the tight case)
      await g(`(() => { const D = ctx.exits.debug, i = D.RS.list.findIndex(R => R.s === ${rs}), R = D.RS.list[i], taken = u => R.cars.some(c => c.d === 33.3 && Math.abs(c.u - u) < 0.5);
        let u = 23.4 + 2.8 * 8; for (let k = 3; k < 40; k++) { const uu = 23.4 + 2.8 * k; if (!taken(uu) && (taken(uu - 2.8) || taken(uu + 2.8))) { u = uu; break; } }
        const p = D.pt(i, u, 33.3 + 0.4), q = D.pt(i, u, 40);
        const h = Math.atan2(q.x - p.x, q.z - p.z); ctx.car.place(p.x, p.z, h); ctx.car.s = p.s; return true; })()`);
      await t.frames(30);
      for (const view of ["side", "up"]) {
        if (view === "up") await t.page.setViewportSize({ width: 390, height: 844 });
        await getOut(`rest-out-${view}`);
        await getIn(`rest-in-${view}`, true);      // (from where she got out: the gap beside the next stall)
      }
    }
  },
};
