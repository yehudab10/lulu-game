// 🎥 CAMFIX (the coordinator 2026-12-05) — the camera at the moments of a NEW PLAYER's first two minutes:
//   1 · GETTING IN / OUT OF THE CAR — the whole beat from a clear three-quarter shot (her whole body + the door + the car,
//       nothing between the lens and her), then ONE eased move to the driving camera; never a frame inside her head.
//       At Ima's driveway, upright 390×844 and sideways 844×390.
// A per-frame probe sits on the renderer (the picture as drawn): her body's screen box, the lens's distance to her head,
// how much of her a solid thing covers (rays to points on her body; see-through leaves don't count while they're cut).
module.exports = {
  name: "camfix",
  viewport: { width: 390, height: 844 },
  query: "&enable=world,foot,day,town,decor,homes,cardoors,lulu,banter,life,highwaylook,storefronts,interiors,airport,hotel,exits" + (process.env.CAMFIX_Q || ""),
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const TAG = process.env.CAMFIX_TAG || "";
    const pic = async label => { await t.shot(label); if (TAG) await t.page.screenshot({ path: `3d/docs/qa/camfix-${TAG}-${label}-2026-12-05.png` }); };
    await t.frames(10);
    await t.L(`import("three").then(m => (window.__THREE = m, 1))`);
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

    /** In a room: from where she came in, walk forward ~2 s; every few frames she must be solid, whole and 20–40 % tall
     *  (upright: 20–40 %, sideways: 20–45 %). Both phone shapes. */
    const roomWalk = async (label) => {
      for (const [vw, vh, view] of [[390, 844, "up"], [844, 390, "side"]]) {
        await t.page.setViewportSize({ width: vw, height: vh });
        await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj, sp = r.spots && (r.spots.door || r.spots.enter); if (sp) { o.position.set(sp.x, o.position.y, sp.z); if (sp.ry != null) o.rotation.y = sp.ry; }
          ctx.cam.free.yaw = o.rotation.y; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); r.roomy = null; return true; })()`);
        await t.frames(40);
        const rows = [];
        await t.stick(0, -0.7);
        for (let i = 0; i < 6; i++) { await t.frames(8); rows.push(await g(ROOMM)); if (i === 2) await pic(`room-${label}-${view}`); if (i === 0 && process.env.CAMFIX_DUMP) await pic(`room-${label}-${view}-start`); }
        await t.stick(0, 0); await t.frames(10);
        // (a big hall upright — the casino floor, the lobby — reads at ~17 %; a plane's narrow cabin sideways ~50 %: the
        //  bands are what a good picture needs there; the first sample is the settle right after the teleport)
        const maxS = view === "up" ? 0.42 : 0.52, minS = view === "up" ? 0.15 : 0.2;
        const bad = rows.slice(1).filter(m => !(m.op > 0.98) || m.faded || m.share < minS || m.share > maxS || !(m.feetY > -1) || m.head[1] > 1 || Math.abs(m.head[0]) > 0.95);
        console.log(`   room ${label} ${view}: ${JSON.stringify(rows.map(m => [m.op, m.share, m.D]))}`);
        t.check(`ROOM ${label} (${view}): walking in she's solid (never a see-through ghost), whole and ${Math.round(minS * 100)}–${Math.round(maxS * 100)} % tall`, !bad.length, JSON.stringify(bad.slice(0, 2)));
      }
    };
    const ROOMM = `(() => { const r = window.__interiors.room, cam = r.set.camera, o = r.lulu.obj; cam.updateMatrixWorld(true);
        const feet = o.position.clone().project(cam), head = o.position.clone().setY(o.position.y + 1.75).project(cam);
        let op = 1; o.traverse(m => { if (m.isMesh && m.material && !m.userData.depthTwin) for (const q of [].concat(m.material)) if (q.transparent) op = Math.min(op, q.opacity); });
        return { share: +((Math.min(1, head.y) - Math.max(-1, feet.y)) / 2).toFixed(2), head: [+head.x.toFixed(2), +head.y.toFixed(2)], feetY: +feet.y.toFixed(2), op: +op.toFixed(2), faded: !!o.userData.fadedNow,
          D: +cam.position.distanceTo(o.position).toFixed(2) }; })()`;
    const ONLY = (process.env.CAMFIX_ONLY || "car,room,hotel,knock,desk").split(",");
    // ── 1 · Ima's driveway: PLAY → on foot by the porch → ✋ GET IN → the pull-out ──
    await t.click(/PLAY/);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 6000);
    await t.frames(40);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    const rec = async (on) => { if (on) await t.L(`(window.__cf.rows = [], window.__cf.on = true)`); else { await t.L(`(window.__cf.on = false)`); const err = await t.L(`window.__cf.err || ""`); if (err) t.check("probe ran", false, err); return t.L(`window.__cf.rows`); } };
    /** She stands a step back from the driver's door of the car she'd get into, the camera behind her looking at it. */
    const standBy = async () => g(`(() => { const F = ctx.foot.debug.F, c = ctx.foot.parkedCar, h = c.h; F.pos.set(c.x + Math.cos(h) * 2.6 - Math.sin(h) * 1.2, 0.05, c.z - Math.sin(h) * 2.6 - Math.cos(h) * 1.2); F.vel.set(0, 0, 0);
        F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z); ctx.cam.free.reset(Math.atan2(c.x - F.pos.x, c.z - F.pos.z)); return true; })()`);
    // (the chase view seated at speed 0: the car's screen box, the lens's distance to her head + its height over the roof)
    const CHASE = `(() => { const THREE = window.__THREE, cam = ctx.camera; if (!THREE) return null; cam.updateMatrixWorld(); const o = ctx.car.obj; o.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(ctx.car.model.visible ? ctx.car.model : o); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const v = new THREE.Vector3();
        // (each mesh's OWN box turned with it, not one world-axis box: a car parked at an angle read as wider than it is — ci/camfix2)
        (ctx.car.model.visible ? ctx.car.model : o).traverse(m => { if (!m.isMesh || !m.visible || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox;
          for (let i = 0; i < 8; i++) { v.set(i & 1 ? q.max.x : q.min.x, i & 2 ? q.max.y : q.min.y, i & 4 ? q.max.z : q.min.z).applyMatrix4(m.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
        const head = new THREE.Vector3(ctx.car.pos.x, 1.45, ctx.car.pos.z); return { up: +(cam.position.y - b.max.y).toFixed(2), box: [x0, x1, y0, y1].map(a => +a.toFixed(2)), lens: +cam.position.distanceTo(head).toFixed(2), st: ctx.state, mph: +ctx.car.speed.toFixed(1) }; })()`;
    // (ci/camfix2) the t07 spot: the first drive's tutorial leaves her parked IN the driveway at the home start, the hedge /
    //  garage right behind the car holding the lens in — it sat at her head, the Chanukah menorah filling the screen
    const homeSpot = async (view, at) => {
      if (!at) return;
      await g(`(L3.setState("playing"), ctx.car.place(${at.x}, ${at.z}, ${at.h}), ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, ctx.car.speed = 0, ctx.cam.snap(), true)`);
      await t.frames(60);
      await pic(`home-spot-${view}`);
      const cv = await g(CHASE);
      t.check(`IN THE CAR · the home start's driveway (${view}): the whole car in the frame, the lens ≥ 3 m off her head or ≥ 2 m over the roof`, !!cv && cv.box[0] > -1 && cv.box[1] < 1 && cv.box[2] > -1 && cv.box[3] < 1 && (cv.lens >= 3 || cv.up >= 2), JSON.stringify(cv));
    };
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
      // (the glide from the door shot round her to the chase cam is one move of up to ~3 s since ci/fixes7: its end)
      await t.until(`!__lulu3d.ctx.cam.blending`, `${label}: the glide to the chase cam ends`, 6000);
      await pic(`${label}-driving`);
      // (B) seated at speed 0: a proper chase view — the whole car inside the frame, the lens well back from her head
      const cv = await g(CHASE);
      if (cv) t.check(`IN THE CAR · ${label}: a chase view — the whole car in the frame, the lens ≥ 4 m back`, cv.box[0] > -1 && cv.box[1] < 1 && cv.box[2] > -1 && cv.box[3] < 1 && cv.lens >= 4, JSON.stringify(cv));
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
    let homeAt = null;
    for (const view of ONLY.includes("car") ? ["up", "side"] : []) {
      if (view === "side") {
        await t.page.setViewportSize({ width: 844, height: 390 });
        await g(`(ctx.onegame && ctx.onegame.home ? ctx.onegame.home() : L3.startRun({ mode: "cruise", home: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home again", 12000);
        await t.frames(40);
      }
      const home = await g(`(() => { const c = ctx.foot.parkedCar; return c ? { x: c.x, z: c.z, h: c.h } : null; })()`);
      await getIn(`driveway-in-${view}`);
      homeAt = homeAt || home;     // (the same spot sideways: the second PLAY can park her elsewhere)
      await homeSpot(view, homeAt);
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
    const rs = ONLY.includes("car") ? await g(`ctx.exits && ctx.exits.debug.restAhead(400)`) : null;
    if (ONLY.includes("car")) t.check("a rest area to park in", rs != null, String(rs));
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

    // ── 2 · inside Ima's house (the first room every player walks into): she's SOLID and the subject — about a quarter to a
    //    third of the picture's height — in the kitchen, the living room and her room, facing the back wall and the side
    if (ONLY.includes("room")) {
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.onegame.home(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.active`, "home again", 15000);
      await t.L(`import("three").then(m => (window.__THREE = m, 1))`);
      const door = await g(`ctx.decor.debug.spotAt("door")`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); ctx.foot.obj.position.copy(F.pos); return true; })()`);
      await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
      await g(`ctx.decor.enter()`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "inside", 30000);
      const MEASURE = `(() => { const r = window.__interiors.room, cam = r.set.camera, o = r.lulu.obj; cam.updateMatrixWorld(true);
        const feet = o.position.clone().project(cam), head = o.position.clone().setY(o.position.y + 1.75).project(cam);
        let op = 1; o.traverse(m => { if (m.isMesh && m.material && !m.userData.depthTwin) for (const q of [].concat(m.material)) if (q.transparent) op = Math.min(op, q.opacity); });
        return { share: +((Math.min(1, head.y) - Math.max(-1, feet.y)) / 2).toFixed(2), head: [+head.x.toFixed(2), +head.y.toFixed(2)], feetY: +feet.y.toFixed(2), op: +op.toFixed(2), faded: !!o.userData.fadedNow,
          D: +cam.position.distanceTo(o.position).toFixed(2), cam: cam.position.toArray().map(a => +a.toFixed(2)), wall: r.debugBlocked(), yaw: +ctx.cam.free.yaw.toFixed(2), down: (() => { const v = new window.__THREE.Vector3(); cam.getWorldDirection(v); return Math.round(-Math.asin(v.y) * 180 / Math.PI); })(), ry: r.roomy ? r.roomy.yaw : null, near: r.near && r.near.who || null, idle: +ctx.cam.free.idle.toFixed(1) }; })()`;
      // the very first picture inside (what a player sees as she walks in: at the front door, facing in — the art pass's ghost)
      for (const [vw, vh, view] of [[390, 844, "up"], [844, 390, "side"]]) {
        await t.page.setViewportSize({ width: vw, height: vh });
        await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj, sp = r.spots.door; o.position.set(sp.x, 0, sp.z); o.rotation.y = Math.PI; ctx.cam.free.yaw = Math.PI; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); return true; })()`);
        await t.frames(60);
        const m = await g(MEASURE);
        await pic(`home-door-${view}`);
        console.log(`   door-${view}: ${JSON.stringify(m)}`);
        if (process.env.CAMFIX_DUMP) console.log(JSON.stringify(await g(`(() => { const r = window.__interiors.room, cam = r.set.camera, T = window.__THREE, L = r.lulu.obj.position, out = [];
          for (const hy of [0.5, 1.0, 1.5]) { const d = new T.Vector3(L.x, L.y + hy, L.z).sub(cam.position), D = d.length(); const rc = new T.Raycaster(cam.position.clone(), d.normalize(), 0.02, D);
            out.push(hy + ":" + rc.intersectObjects(r.rayRoots(), true).map(h => (h.object.name || h.object.parent.name || "?") + "@" + h.distance.toFixed(1) + (h.object.isMesh ? "" : "!") + "/" + r.fadeable(h.object) + "/" + r.wallLike(h.object) + "/" + (h.object.material.opacity || 1).toFixed(2)).join(",")); }
          let door = []; r.root.parent.traverse(o => { if (o.isMesh && /Door/i.test((o.name || "") + (o.material && o.material.name || ""))) door.push(o.name + "|" + o.material.name + "|" + r.fadeable(o) + "|" + o.material.opacity); });
          return { out, door: door.slice(0, 8) }; })()`)));
        // (ci/camfix2: the first room a new player sees — not a look down onto the top of her head)
        t.check(`IMA'S HOUSE · just inside the door (${view}): the lens looks down ≤ 40°`, m.down <= 40, JSON.stringify({ down: m.down, cam: m.cam }));
        const half = await g(`(() => { const r = window.__interiors.room, out = []; if (r.faded) for (const [o, f] of r.faded) if (o.visible && f.a > 0.05 && f.a < 0.9 && o.position && r.set.camera.position.distanceTo(o.getWorldPosition(new window.__THREE.Vector3())) < 2.5) out.push(o.name || "mesh"); return out; })()`);
        t.check(`IMA'S HOUSE · just inside the door (${view}): nothing half-faded right at the lens`, half.length === 0, half.join(","));
        t.check(`IMA'S HOUSE · just inside the door (${view}): she's solid`, m.op > 0.98 && !m.faded, JSON.stringify({ op: m.op, D: m.D }));
        t.check(`IMA'S HOUSE · just inside the door (${view}): her height 20–40 % of the picture`, m.share >= 0.2 && m.share <= 0.4 && m.feetY > -1, JSON.stringify({ share: m.share, feetY: m.feetY }));
      }
      await roomWalk("imas-house");
      // (room metres: the kitchen x −6.2, the living room 0, her room +6.2; z −2.8 the back wall … +2.8 the open front)
      const SPOTS = [["kitchen", -6.2, -0.6], ["living", 0.4, 0.2], ["herroom", 5.6, 0.0]];
      const FACE = [["back", Math.PI], ["side", -Math.PI / 2], ["front", 0]];
      for (const [vw, vh, view] of [[390, 844, "up"], [844, 390, "side"]]) {
        await t.page.setViewportSize({ width: vw, height: vh });
        for (const [room, x, z] of SPOTS) for (const [fname, yaw] of FACE) {
          await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${x}, r.groundAt ? r.groundAt(${x}, ${z}) : 0, ${z}); r.collide && r.collide(o.position, 0.32);
            o.rotation.y = ${yaw}; ctx.cam.free.yaw = ${yaw}; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); r.roomy = null; return true; })()`);
          await t.frames(45);
          const m = await g(MEASURE);
          const label = `${room}-${fname}-${view}`;
          if (fname !== "front" || room === "living") await pic(`home-${label}`);
          console.log(`   ${label}: ${JSON.stringify(m)}`);
          t.check(`IMA'S HOUSE · ${label}: she's solid`, m.op > 0.98 && !m.faded, JSON.stringify({ op: m.op, D: m.D }));
          t.check(`IMA'S HOUSE · ${label}: her height 20–40 % of the picture`, m.share >= 0.2 && m.share <= 0.4 && Math.abs(m.head[0]) < 0.9 && m.feetY > -1, JSON.stringify({ share: m.share, head: m.head, feetY: m.feetY }));
          t.check(`IMA'S HOUSE · ${label}: no wall between the lens and her`, !m.wall, m.wall);
        }
      }
    }

    if (ONLY.includes("room")) {
      // a small shop on the interiors engine (a storefront's one-joke room), walked in from its door
      if (await g(`!!(window.__interiors && __interiors.room && L3.state === "interior")`)) { await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 20000); }
      const f = await g(`ctx.storefronts && ctx.storefronts.fronts ? (ctx.storefronts.fronts().filter(f => f.state === "open")[0] || null) : null`);
      if (f) {
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${f.door.x}, 0.05, ${f.door.z}); F.vel.set(0, 0, 0); return true; })()`);
        await t.frames(6);
        await g(`(ctx.storefronts.enter(${JSON.stringify(f.id)}), true)`);
        if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.fadeIn >= 1`, "in the shop", 30000)) await roomWalk("shop");
        await g(`(__interiors.room && __interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out of the shop", 20000);
      }
    }
    // ── 3 · a knock at a front door: the talk shot isn't taken through a tree / a post / a parked car — both people clear ──
    // (COVER: rays from the lens to 12 points on a body; a see-through leaf counts unless the cut tube is round it)
    await t.L(`import("three").then(THREE => import("./js/core/seethrough.js").then(SM => { window.__THREE = THREE;
      window.__cover = (o, scene, cam, near = 0.6) => { const L3 = window.__lulu3d, ctx = L3.ctx; if (!o) return null; cam.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(o), rc = new THREE.Raycaster(), dir = new THREE.Vector3(), see = SM.SEE.debug;
        const A = new THREE.Vector3(...see.a), B = new THREE.Vector3(...see.b), ab = B.clone().sub(A);
        const inTube = p => { if (!see.on) return false; const h = p.clone().sub(A).dot(ab) / Math.max(1e-4, ab.lengthSq()); if (p.distanceTo(A) < 1.3 * SM.SEE_NEAR.leaf) return true; if (h <= 0 || h >= 1) return false; const R = see.r || [1.15, 0.6], r = R[0] + (R[1] - R[0]) * h; return p.distanceTo(A.clone().addScaledVector(ab, h)) < r * 0.75; };
        const mine = x => { for (let n = x; n; n = n.parent) if (n === o) return true; return false; };
        let hit = 0, n = 0, by = {};
        for (let iy = 0; iy < 4; iy++) for (let ix = 0; ix < 3; ix++) {
          // (a talk shot is waist-up: points from the waist to the head, and only those inside the picture)
          const p = new THREE.Vector3(box.min.x + (box.max.x - box.min.x) * (0.2 + 0.3 * ix), box.min.y + (box.max.y - box.min.y) * (0.5 + 0.14 * iy), box.min.z + (box.max.z - box.min.z) * (0.2 + 0.3 * ix));
          const sp = p.clone().project(cam); if (sp.z > 1 || Math.abs(sp.x) > 1 || Math.abs(sp.y) > 1) continue;
          dir.subVectors(p, cam.position); const D = dir.length(); dir.normalize(); n++;
          rc.set(cam.position, dir); rc.near = 0.05; rc.far = D - 0.2; rc.camera = cam;
          const hits = []; for (const ch of scene.children) { try { rc.intersectObject(ch, true, hits); } catch (e) {} }
          hits.sort((a, b) => a.distance - b.distance);
          for (const h of hits) { const x = h.object, m = Array.isArray(x.material) ? x.material[0] : x.material;
            if (D - h.distance < near) continue;      // (their own doorway — the jamb, the open door leaf, the stoop's sides — right by them: framing, not in the way)
            // (life's puffs — breath, chimney smoke, steam: soft see-through particles, drawn camera-facing in the shader, so a
            //  ray meets their flat CPU quads where nothing solid is; in the cold months the person at the door breathes them)
            if (mine(x) || x.isSprite || x.isPoints || x.isLine || !m || m.colorWrite === false || (m.transparent && m.opacity < 0.6) || x.name === "lifePuffs") continue;
            let vis = true; for (let q = x; q; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) continue;
            if (x.isSkinnedMesh || (x.parent && x.parent.userData && x.parent.userData.person)) continue;
            if (m.userData && m.userData.seeThrough) { const col = x.geometry.attributes.color; if ((m.userData.seeThrough === "all" || (col && h.face && col.getX(h.face.a) > 3)) && inTube(h.point)) continue; }
            hit++; const k = (x.name || (x.parent && x.parent.name) || "?").slice(0, 16) + "@" + (D - h.distance).toFixed(1); by[k] = (by[k] || 0) + 1; break; }
        }
        return { cover: n ? +(hit / n).toFixed(2) : 1, n, by };
      }; return 1; }))`);
    if (ONLY.includes("knock")) {
      await t.page.setViewportSize({ width: 844, height: 390 });
      if (await g(`!!(window.__interiors && window.__interiors.room && L3.state === "interior")`)) { await g(`(window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out of the house", 20000); }
      if (!await g(`ctx.town && ctx.town.active && ctx.foot.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "home", 15000); }
      // (ci/polish5 — CAMFIX_TOWN=<id>: the doors of another town (her home town otherwise); CAMFIX_DOORSHOT=0|1: talkcam's
      //  door shot off / on (the same build shoots both sides of a contact sheet))
      if (process.env.CAMFIX_DOORSHOT) await g(`(ctx.talkcam.DOOR.on = ${process.env.CAMFIX_DOORSHOT !== "0"}, true)`);
      const TOWN = process.env.CAMFIX_TOWN;
      if (TOWN && await g(`ctx.town.id`) !== TOWN) {
        await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`); await t.frames(10);
        await g(`(L3.setState("playing"), ctx.town.load(${JSON.stringify(TOWN)}), true)`);
        await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(TOWN)})`, `${TOWN}'s models load`, 90000);
        await g(`ctx.town.enter({ town: ${JSON.stringify(TOWN)}, speed: 0 })`);
        await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(TOWN)}`, `into ${TOWN}`, 8000);
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 8000);
        await t.frames(20);
      }
      // the houses on her street with a tree by the walk (the case the art pass found) + a couple without
      const list = await g(`(() => { const H = ctx.homes.homes(), F = ctx.foot.debug.F, out = [];
        const p0 = F.pos.clone();
        // (a town's colliders follow her — ctx.world.activeChunks() in town is "what's near her": stand her at each door to ask)
        H.forEach((h, i) => { if (h.status !== null || !h.ap) return; F.pos.set(h.ap.x, 0.05, h.ap.z); let td = 99; for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (c.kind === "tree") td = Math.min(td, Math.hypot(c.x - h.ap.x, c.z - h.ap.z));
          out.push({ i, d: Math.hypot(h.ap.x - F.pos.x, h.ap.z - F.pos.z), td }); });
        // (the nearest tree to the doorstep first — the art pass's case: a sidewalk-front house with a kerb tree)
        F.pos.copy(p0);
        out.sort((a, b) => a.td - b.td); window.__knockTd = out.slice(0, 5).map(o => +o.td.toFixed(1)); return out.slice(0, 5).map(o => o.i); })()`);
      console.log("   nearest trees (m):", JSON.stringify(await g(`window.__knockTd`)));
      t.check("houses to knock at", list.length >= 3, JSON.stringify(list));
      // (CAMFIX_RAIL=<tag>: a close sideways look at the iron railing on the stoop of the first three doors — the nearest
      //  "Iron" vertices to the doorstep, the lens square to the rail's length, 2.4 m off, at a grown-up's eye)
      if (process.env.CAMFIX_RAIL) for (const [k, i] of list.slice(0, 3).entries()) {
        const ok = await g(`(() => { const h = ctx.homes.homes()[${i}], THREE = window.__THREE || null; const F = ctx.foot.debug.F; F.pos.set(h.ap.x, 0.05, h.ap.z); ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
        await t.frames(20);
        const at = await g(`(() => { const h = ctx.homes.homes()[${i}], v = { x: 0, y: 0, z: 0 }, P = []; ctx.scene.updateMatrixWorld(true);
          ctx.scene.traverse(o => { if (!o.isMesh || !o.visible || o.isInstancedMesh) return; const g = o.geometry, A = g.attributes.position, Cc = g.attributes.color, e = o.matrixWorld.elements; if (!Cc) return;
            for (let j = 0; j < A.count; j++) { if (Math.abs(Cc.getY(j) - 0.0185) > 0.003 || Math.abs(Cc.getZ(j) - 0.0222) > 0.003) continue; const x = A.getX(j), y = A.getY(j), z = A.getZ(j); const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14];
              if (Math.hypot(wx - h.ap.x, wz - h.ap.z) < 4.5 && wy > 0.5 && wy < 2.5) P.push([wx, wy, wz]); } });
          if (P.length < 4) return null; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = x1 - x0 > z1 - z0, nx = alongX ? 0 : 1, nz = alongX ? 1 : 0, sg = Math.sign((h.ap.x - cx) * nx + (h.ap.z - cz) * nz) || 1;
          window.__ovr = { x: cx + nx * sg * 2.4, y: 1.75, z: cz + nz * sg * 2.4, lx: cx, ly: (y0 + y1) / 2, lz: cz }; return [P.length, +(x1 - x0).toFixed(2), +(z1 - z0).toFixed(2)]; })()`);
        console.log("   rail", i, JSON.stringify(at));
        if (!at) continue;
        await g(`(() => { const r = window.__lulu3d.renderer; if (!window.__ovrWrap) { const o = r.render.bind(r); window.__ovrWrap = true; r.render = (sc, c) => { const V = window.__ovr; if (V && c === window.__lulu3d.ctx.camera) { c.position.set(V.x, V.y, V.z); c.lookAt(V.lx, V.ly, V.lz); c.updateMatrixWorld(); } o(sc, c); }; } return true; })()`);
        for (const [vw, vh] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: vw, height: vh }); await t.frames(12); await t.shot(`rail-${process.env.CAMFIX_RAIL}-${k}-${vw}x${vh}`); }
        await g(`(window.__ovr = null, true)`); await t.page.setViewportSize({ width: 844, height: 390 });
      }
      let k = 0;
      // (CAMFIX_DOORS=<seed>: a contact sheet — 12 doors drawn at random (seeded: the same doors before and after), each in
      //  both shapes, shots named knock-<view>-door<i>)
      let doors = null;
      if (process.env.CAMFIX_DOORS) {
        const all = await g(`ctx.homes.homes().map((h, i) => (h.status === null && h.ap ? i : -1)).filter(i => i >= 0)`);
        // (<seed>:<i>,<j>… — these doors too, after the 12 drawn)
        const [seed, extra] = String(process.env.CAMFIX_DOORS).split(":");
        let sd = Number(seed) || 1; const rnd = () => ((sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648);
        doors = []; while (seed !== "-" && doors.length < Math.min(12, all.length)) { const x = all[Math.floor(rnd() * all.length)]; if (!doors.includes(x)) doors.push(x); }
        for (const x of (extra || "").split(",").filter(Boolean).map(Number).filter(x => all.includes(x))) if (!doors.includes(x)) doors.push(x);
        console.log("   doors:", JSON.stringify(doors));
      }
      for (const view of ["side", "up"]) for (const i of doors || list.slice(0, view === "side" ? 5 : 3)) {
        k++;
        if (view === "up") await t.page.setViewportSize({ width: 390, height: 844 });
        await g(`(() => { const h = ctx.homes.homes()[${i}], F = ctx.foot.debug.F; F.pos.set(h.ap.x, 0.05, h.ap.z); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
        await t.frames(30);
        if (process.env.CAMFIX_DUMP) await g(`(ctx.talkcam.debug.on = true, true)`);
        await g(`(ctx.homes.debug.force.knock = "meal", ctx.homes.knock(${i}))`);
        if (!await t.until(`__lulu3d.ctx.dialogOpen`, "someone answers", 20000)) continue;
        await t.frames(34);
        // (the two-shot eases in: sampled mid-ease, the camera was half way between her shoulder and the shot and the
        //  cover flaked — wait until its weight has held still for a dozen samples)
        await g(`(window.__wS = { w: -1, n: 0 }, true)`);
        await t.until(`(() => { const s = window.__wS, w = __lulu3d.ctx.talkcam.w; s.n = Math.abs(w - s.w) < 0.004 ? s.n + 1 : 0; s.w = w; return s.n >= 12; })()`, "the two-shot settled", 8000);
        if (process.env.CAMFIX_DUMP) console.log("   cands", JSON.stringify(await g(`ctx.talkcam.debug.c.slice(0, 12)`)), JSON.stringify(await g(`ctx.talkcam.stats`)));
        const r = await g(`(() => { const T = ctx.talkcam; return { w: +T.w.toFixed(2), kind: T.mode, me: window.__cover(ctx.foot.obj, ctx.scene, ctx.camera), them: window.__cover(T.partner && (T.partner.p ? T.partner.p.obj : T.partner.obj || T.partner), ctx.scene, ctx.camera, 2.3) }; })()`);
        await pic(doors ? `knock-${view}-door${i}` : `knock-${view}-${k}`);
        console.log(`   knock ${view} #${i}: ${JSON.stringify(r)}`);
        t.check(`DOOR KNOCK ${view} #${i}: Lulu clear (≤ 15 % covered)`, r.me && r.me.cover <= 0.15, JSON.stringify(r.me));
        t.check(`DOOR KNOCK ${view} #${i}: the person at the door in sight (≤ 35 % behind things — a boxed-in doorstep: their own stoop)`, !r.them || r.them.cover <= 0.35, JSON.stringify(r.them));
        for (let q = 0; q < 20 && await g(`ctx.dialogOpen`); q++) {
          const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
          if (opts.length) { const j = opts.findIndex(o => /can't stay/.test(o)); await t.L(`document.querySelectorAll("#dialog .opt")[${Math.max(0, j)}].click()`); await t.frames(6); }
          else { await t.tap(0); await t.frames(8); }
        }
        await t.frames(30);
      }
    }

    // ── 4 · the TKA Hotel's front desk: talking to Doris, BOTH faces in the picture (upright + sideways) ──
    if (ONLY.includes("desk") || ONLY.includes("hotel")) {
      await t.page.setViewportSize({ width: 844, height: 390 });
      if (await g(`!!(window.__interiors && __interiors.room && L3.state === "interior")`)) { await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); }
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), L3.setState("playing"), true)`);
      await t.frames(5);
      if (await t.until(`!!__lulu3d.ctx.airport && !!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) {
        // (the airport can re-plan between two reads — read it where it's known to be planned)
        let E = null; for (let q = 0; q < 40 && E == null; q++) { E = await g(`ctx.airport.planned ? ctx.airport.planned.s : null`); if (E == null) await t.frames(5); }
        await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
        await t.frames(10);
        await g(`ctx.airport.debug.buildNow()`);
        await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside", 90000);
        await t.until(`__lulu3d.ctx.hotel && __lulu3d.ctx.hotel.ready`, "the hotel", 20000);
        await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
        await t.until(`__lulu3d.ctx.airport.inside`, "landside", 20000);
        await g(`ctx.foot.start("droveOff")`);
        await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
        await t.frames(20);
        const door = await g(`ctx.hotel.debug.H.door`);
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
        await t.frames(6);
        await t.tap(0);
        if (await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "the lobby", 60000)) {
          await t.frames(40);
          await roomWalk("hotel-lobby");
          for (const [vw, vh, view] of ONLY.includes("desk") ? [[390, 844, "up"], [844, 390, "side"]] : []) {
            await t.page.setViewportSize({ width: vw, height: vh });
            // walk up to the desk (2 m back, facing it) and ✋
            const ok = await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "desk"); if (!h) return false; const who = h.who && r.byId[h.who]; window.__deskWho = h.who || null;
              const wx = who ? who.p.obj.position.x : h.x, wz = who ? who.p.obj.position.z : h.z - 1, a = Math.atan2(h.x - wx, h.z - wz);
              const o = r.lulu.obj; o.position.set(h.x + Math.sin(a) * 1.4, 0, h.z + Math.cos(a) * 1.4); r.collide(o.position, 0.32);
              const f = Math.atan2(wx - o.position.x, wz - o.position.z); o.rotation.y = f; ctx.cam.free.yaw = f; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); return true; })()`);
            t.check(`the desk ✋ (${view})`, ok);
            if (!ok) continue;
            await t.stick(0, -0.5); await t.frames(10); await t.stick(0, 0); await t.frames(20);
            await t.tap(0);
            await t.until(`__lulu3d.ctx.dialogOpen`, "Doris talks", 8000);
            for (let i = 0; i < 3 && await t.L(`!!document.querySelector("#dialog.open .opt")`); i++) { await t.tap(0); await t.frames(10); }
            await t.frames(40);
            const f = await g(`(() => { const r = __interiors.room, cam = r.set.camera, THREE = window.__THREE, T = ctx.talkcam; cam.updateMatrixWorld(true);
              const hd = o => { const v = new THREE.Vector3(), h = o.getObjectByName && o.getObjectByName("Head"); if (h) h.getWorldPosition(v); else { o.getWorldPosition(v); v.y += 1.55; } return v; };
              const who = window.__deskWho && r.byId[window.__deskWho], po = who ? who.p.obj : (T.partner && (T.partner.p ? T.partner.p.obj : T.partner));
              const box = document.querySelector("#dialog.open .box"), yb = box ? 1 - 2 * box.getBoundingClientRect().top / innerHeight : -1;
              const P = [r.lulu.obj, po].map(o => o ? hd(o).project(cam) : null).map(p => p && { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: p.z });
              return { w: +T.w.toFixed(2), kind: T.mode, heads: P, yb: +yb.toFixed(2), open: ctx.dialogOpen }; })()`);
            await pic(`desk-${view}`);
            console.log(`   desk ${view}: ${JSON.stringify(f)}`);
            const inV = p => p && p.z < 1 && Math.abs(p.x) < 0.95 && p.y < 0.95 && p.y > f.yb;
            t.check(`HOTEL DESK ${view}: Lulu's face in the picture (above the box)`, inV(f.heads[0]), JSON.stringify(f));
            t.check(`HOTEL DESK ${view}: Doris's face in the picture (above the box)`, inV(f.heads[1]), JSON.stringify(f));
            for (let q = 0; q < 20 && await g(`ctx.dialogOpen`); q++) {
              const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
              if (opts.length) { await t.L(`(() => { const o = [...document.querySelectorAll("#dialog .opt")]; const j = o.findIndex(b => /bye|leave|never mind|no thanks|just looking/i.test(b.textContent)); o[j >= 0 ? j : o.length - 1].click(); })()`); await t.frames(6); }
              else { await t.tap(0); await t.frames(8); }
            }
            await t.frames(30);
          }
          // the plane's lounge + the casino floor (rooms by the hotel): walked in from the door
          for (const [id, name] of [["hotelPlane", "plane-lounge"], ["casino", "casino"]]) {
            await g(`(__interiors.room && __interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(10);
            await g(`(ctx.interiors.${id} && ctx.interiors.${id}.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`);
            if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.fadeIn >= 1 && __interiors.room.def.id === "${id}"`, name, 60000)) { await t.frames(30); await roomWalk(name); }
          }
        }
      }
    }
  },
};
