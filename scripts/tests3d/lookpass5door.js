// 🚪 LOOKPASS5 #4 (ci/lookpass5-door) — WALKING INTO A SHOP. She walks up the pavement into a walk-in room's doorway with
// the stick held (the realtor, the bank, the shul — and the Kollege / pet store / phone store wherever a town has them as
// walk-ins). Over the first 1.5 s in the room:
//   · the street's last frame MELTS into the room (the soft-cut canvas is up on the swap) — main swapped on one frame;
//     the picture is judged from the frame the room shows through the melt (≥ half)
//   · the first picture is the SETTLED one: her a step inside, from behind at the room's normal distance — her figure
//     ≤ 35 % of the screen's height (main: a giant close-up of the back of her head), the lens ≤ 35° down (main: 56°)
//   · the first picture looks INTO the room: away from its door — or, in a room with its own spot for her (the shul: its
//     women's side), the way it stands her (the counter, the clerk, the board — who's in view is logged)
//   · nothing solid within 2 m of the lens covers > 20 % of the screen (no wall slab, no prop across the lens)
//   · the lens stays behind her — no swing round her (yaw within 30° of her heading)
//   · the stick held "up" keeps taking her INTO the room, and never walks her back out of it — where the room stands her
//     facing the door she came in by (the shul's women's section), the carried-in push stops her; the next push is hers
// LP5_VIEW=up (390×844, default) | side (844×390) | small (667×375); LP5_TAG=before|after also films the first 1.2 s.
// ?entryshot=0 puts the old start back (pictures).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const VIEW = process.env.LP5_VIEW || "up", TAG = process.env.LP5_TAG || "";
const DIR = process.env.LP5_DIR || path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass5-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : VIEW === "small" ? { width: 667, height: 375 } : { width: 844, height: 390 };
module.exports = {
  name: "lookpass5door",
  viewport: SIZE,
  hasTouch: true,
  query: "&enable=town,foot,homes,places,shops,storefronts,realestate,pets,phonestore,yeshiva,interiors&pets=1",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
    await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 10000)) return;
    await t.frames(10);
    await g(`(ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.car.vx = ctx.car.vz = 0, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    const spots = await g(`ctx.foot.spots().map((sp, k) => { let at = null; try { at = sp.walkIn && sp.pos ? sp.pos() : null; } catch (e) {} return at && at.nx != null ? { k, short: String(sp.short || ""), id: sp.walkIn.id, x: at.x, z: at.z, nx: at.nx, nz: at.nz } : null; }).filter(Boolean)`);
    console.log("   · walk-in doors", JSON.stringify(spots.map(s => s.short + ":" + s.id)));
    const want = [/REALT/i, /KOLLEG|YESHIV/i, /PET/i, /PHONE/i];
    const pickd = want.map(re => spots.find(s => s.id && (re.test(s.short) || re.test(s.id)))).filter(Boolean);
    for (const s of spots) if (pickd.length < 3 && s.id && s.id !== "undefined" && !pickd.includes(s)) pickd.push(s);
    t.check(`three walk-in rooms to try (${pickd.map(s => s.short).join(", ")})`, pickd.length >= 3);
    // every game frame (rAF — a room draws its own scene): the state, the soft cut, and — in the room — the picture's facts
    if (process.env.LP5_WHO) await t.L(`(window.__WHO = 1)`);
    await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/interiors/engine.js")]).then(([m, E]) => { const THREE = m.ctx.THREE; window.__dr = { on: false, s: [], last: -1 };
      const RC = new THREE.Raycaster(), V = new THREE.Vector3(), V2 = new THREE.Vector2(), B = new THREE.Box3();
      const tick = () => { const R = window.__dr, C = m.ctx; if (R.on && C.frames !== R.last) { R.last = C.frames;
        const sc = document.getElementById("softCut"), o = { f: C.frames, st: C.state, soft: !!(sc && sc.style.display !== "none" && +sc.style.opacity > 0.05), softA: sc && sc.style.display !== "none" ? +sc.style.opacity || 0 : 0, room: false };
        const r = C.state === "interior" ? E.current() : null;
        if (r && r.lulu && r.set && r.set.camera) { const cam = r.set.camera, L = r.lulu.obj; o.room = true; o.lx = L.position.x; o.lz = L.position.z; o.block = !!r.entryBlock;
          cam.updateMatrixWorld(); L.updateMatrixWorld(true);
          // her figure's height on screen (her box's corners, projected)
          // (her skeleton: the top of her head to her lower foot — a skinned mesh's box is its unposed bind box, too big)
          let y0 = 1, y1 = -1; const bn = r.lulu.bones || {};
          if (bn.Head && bn.FootL && bn.FootR) { bn.Head.getWorldPosition(V); V.y += 0.24; V.project(cam); y1 = V.y; for (const f of [bn.FootL, bn.FootR]) { f.getWorldPosition(V); V.y -= 0.09; V.project(cam); y0 = Math.min(y0, V.y); } }
          else { B.setFromObject(L); for (const cx of [B.min.x, B.max.x]) for (const cy of [B.min.y, B.max.y]) for (const cz of [B.min.z, B.max.z]) { V.set(cx, cy, cz).project(cam); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y); } }
          o.herH = Math.max(0, Math.min(1, y1) - Math.max(-1, y0)) / 2;
          // the lens: how far down it looks at her, and its bearing vs her heading
          const hd = Math.hypot(cam.position.x - L.position.x, cam.position.z - L.position.z); o.down = Math.atan2(cam.position.y - (L.position.y + 1.1), hd) * 180 / Math.PI;
          const bear = Math.atan2(L.position.x - cam.position.x, L.position.z - cam.position.z); let dy = bear - L.rotation.y; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; o.yawOff = Math.abs(dy) * 180 / Math.PI;
          // the room's people on screen
          { cam.getWorldDirection(V); const own = !!r.entryOwn, ox = own ? Math.sin(L.rotation.y) : r.out ? -r.out.x : 0, oz = own ? Math.cos(L.rotation.y) : r.out ? -r.out.z : 0, h = Math.hypot(V.x, V.z) || 1; o.inward = (V.x * ox + V.z * oz) / h; o.own = own; }
          let seen = 0; for (const q of r.people || []) { if (!q.p || !q.p.obj) continue; q.p.obj.getWorldPosition(V); V.y += 1.0; V.project(cam); if (Math.abs(V.x) < 0.95 && Math.abs(V.y) < 0.95 && V.z < 1) seen++; } o.people = seen;
          // something solid AT THE LENS across the screen: a grid of rays; a hit within 2 m (and nearer than her chest), still solid
          const roots = r.rayRoots ? r.rayRoots() : [r.set.scene]; let hit = 0, n = 0; const dHer = cam.position.distanceTo(V.set(L.position.x, L.position.y + 1.0, L.position.z));
          for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { n++; V2.set(-1 + (2 * i + 1) / 7, -1 + (2 * j + 1) / 9); RC.setFromCamera(V2, cam); RC.near = 0.02; RC.far = Math.min(dHer, 2.0);
            for (const h of RC.intersectObjects(roots, true)) { const x = h.object, mat = Array.isArray(x.material) ? x.material[0] : x.material; let mine = false; for (let a = x; a; a = a.parent) if (a === L) mine = true; if (mine || !x.isMesh || !x.visible || (mat && mat.opacity < 0.5) || h.point.y < L.position.y + 0.15) continue; hit++; if (window.__WHO) (o.who = o.who || []).push((x.name || '?') + '@' + h.distance.toFixed(1) + (x.userData && x.userData.wallLike ? 'W' : '')); break; } }
          o.cover = hit / n; }
        R.s.push(o); }
      requestAnimationFrame(tick); }; requestAnimationFrame(tick); })`);
    const shots = async (d) => {
      if (!TAG) return;
      fs.mkdirSync(DIR, { recursive: true }); const files = [];
      for (let i = 0; i < 12; i++) { if (i) await t.frames(3); await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); const f = path.join(DIR, `${TAG}-${VIEW}-enter-${d.short.toLowerCase().replace(/\W+/g, "")}-${String(i).padStart(2, "0")}.png`); await t.page.screenshot({ path: f }); files.push(f); }
      const small = files.map(f => { const o = f.replace(/\.png$/, "-s.png"); execFileSync("convert", [f, "-resize", "50%", o]); return o; });
      execFileSync("montage", [...small, "-tile", `${VIEW === "up" ? 6 : 4}x`, "-geometry", "+2+2", "-background", "#222", "-quality", "82", path.join(DIR, `${TAG}-${VIEW}-enter-${d.short.toLowerCase().replace(/\W+/g, "")}.jpg`)]);
    };
    for (const d of pickd) {
      await g(`(() => { const d = ${JSON.stringify(d)}, F = ctx.foot.debug.F, y = Math.atan2(-d.nx, -d.nz); F.pos.set(d.x + d.nx * 3.4, 0.05, d.z + d.nz * 3.4); F.vel.set(0, 0, 0); F.parked = [];
        F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(15);
      await t.L(`(window.__dr.s = [], window.__dr.on = true)`);
      await t.stick(0, -0.7);
      if (!await t.until(`__lulu3d.state === "interior"`, `walked into ${d.short}`, 8000)) { await t.stick(0, 0); await t.L(`(window.__dr.on = false)`); continue; }
      await shots(d);
      await t.frames(TAG ? 12 : 45);                 // (1.5 s in the room, the stick still held)
      await t.stick(0, 0);
      const s = await t.L(`(window.__dr.on = false, window.__dr.s.slice())`);
      const i0 = s.findIndex(x => x.room);
      if (i0 < 0) { t.check(`${d.short}: recorded the room's frames`, false, JSON.stringify([...new Set(s.map(x => x.st))])); continue; }
      // (the picture the player SEES: from the frame the room shows through the melt — the street's last frame lies over it at first)
      const left = s.slice(i0).findIndex(x => !x.room), all = (left < 0 ? s.slice(i0) : s.slice(i0, i0 + left)).slice(0, 45), v0 = Math.max(0, all.findIndex(x => x.softA < 0.5)), rs = all.slice(v0), r0 = rs[0];
      const soft = s.slice(Math.max(0, i0 - 1), i0 + 3).some(x => x.soft);
      const steep = Math.max(...rs.map(x => x.down)), herH = r0.herH, cover = Math.max(...rs.map(x => x.cover)), people = Math.max(...rs.slice(0, 3).map(x => x.people)), yawOff = Math.max(...rs.map(x => x.yawOff));
      const walked = Math.hypot(rs[rs.length - 1].lx - r0.lx, rs[rs.length - 1].lz - r0.lz);
      const back = rs.reduce((m, x, j, a) => j ? Math.max(m, Math.hypot(a[j - 1].lx - r0.lx, a[j - 1].lz - r0.lz) - Math.hypot(x.lx - r0.lx, x.lz - r0.lz)) : 0, 0);
      if (process.env.LP5_WHO) console.log("   · coverByFrame", d.short, rs.map(x => Math.round(x.cover * 100)).join(" "));
      if (process.env.LP5_WHO) { const w = rs.reduce((a, x) => (x.cover > (a ? a.cover : -1) ? x : a), null); console.log("   · who", d.short, JSON.stringify(w && w.who)); }
      console.log("   · door", d.short, JSON.stringify({ soft, herH: +herH.toFixed(2), downFirst: +r0.down.toFixed(0), steepest: +steep.toFixed(0), cover: +cover.toFixed(2), people, yawOff: +yawOff.toFixed(0), walkedIn: +walked.toFixed(2), back: +back.toFixed(2) }));
      t.check(`${d.short}: the street melts into the room (soft cut on the swap)`, soft);
      t.check(`${d.short}: the first picture isn't her head — her figure ${(herH * 100).toFixed(0)} % of the screen's height (≤ 35 %)`, herH <= 0.35);
      t.check(`${d.short}: the lens looks down ≤ 35° (first ${r0.down.toFixed(0)}°, steepest in 1.5 s ${steep.toFixed(0)}°)`, steep <= 35);
      t.check(`${d.short}: the first picture looks INTO the room — away from the door, or the way the room stands her (${r0.own ? "its own spot" : "its door"}: ${r0.inward.toFixed(2)} ≥ 0.7; ${people} of its people in view)`, r0.inward >= 0.7);
      t.check(`${d.short}: nothing solid at the lens (≤ 2 m) covers > 20 % of the screen in 1.5 s (${(cover * 100).toFixed(0)} %)`, cover <= 0.2);
      t.check(`${d.short}: the lens stays behind her — no swing (≤ 30° off her heading: ${yawOff.toFixed(0)}°)`, yawOff <= 30);
      t.check(`${d.short}: the push she carried in never walks her back out of the room (in 1.5 s with the stick held)`, left < 0 || left >= 45);
      if (r0.block) t.check(`${d.short}: the room stands her facing its door — the carried-in push stops her there (${walked.toFixed(2)} m moved)`, walked < 0.3);
      else t.check(`${d.short}: the stick keeps her going in (${walked.toFixed(1)} m in, ${back.toFixed(2)} m back)`, walked > 0.8 && back < 0.15);
      await t.L(`import("./js/features/interiors/engine.js").then(m => { const r = m.current(); if (r) r.leave(); return true; })`);
      await t.until(`__lulu3d.state === "footRun"`, `back out of ${d.short}`, 15000);
      await t.frames(20);
    }
  },
};
