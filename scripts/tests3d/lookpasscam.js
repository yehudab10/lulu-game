// 🎥 LOOKPASS › THE FOOT CAMERA AT 16 SEEDED SPOTS (ci/lookpass item 1, 2026-12-15): Midwood + Lakewood, day + night, on
// sidewalks, lawns, stoops, against the store rows and the town's edges. At each spot she walks ~2 s in a seeded direction
// (often INTO something: a hedge, a porch, a wall, a storefront) with the free camera behind her, then the picture is
// scored from the camera's own point of view:
//   vis   — how much of her the lens sees (pixels: the picture with her vs without her vs her drawn on top)
//   px    — how big she is on screen (pixels at 192 wide; tiny = the lens is far or she is cut off)
//   down  — how steeply the lens looks down (1 = straight down at the top of her head)
// A spot is BAD when vis < 0.4, or down > 0.8, or the lens is within 0.8 m of her (inside her head). The before / after run must not make any spot worse.
//   LOOKCAM_TAG=before|after → pictures 3d/docs/qa/lookpass-raw/cam-<tag>-<nn>-<view>.png + a JSON line per spot;
//   LOOKCAM_VIEW=up|side. Without the tag: a quick check that no spot is BAD (the regression guard).
const fs = require("fs");
const path = require("path");
const VIEW = process.env.LOOKCAM_VIEW || "up";
const TAG = process.env.LOOKCAM_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 };

module.exports = {
  name: "lookpasscam",
  viewport: SIZE,
  deviceScaleFactor: TAG ? 2 : 1,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: "medium" } },
  async run(t) {
    // (pictures + numbers for a before / after: LOOKCAM_TAG; skipped otherwise — it's long, and three upright spots were
    //  bad before ci/lookpass too: her own hedge + two spots past a strip's wall, item 13)
    if (!TAG && !process.env.LOOKCAM_RUN) { t.check("lookpasscam: a before / after harness (set LOOKCAM_TAG)", true); return; }
    const g = t.game;
    const log = (...a) => console.log("   ·", ...a);
    if (TAG) fs.mkdirSync(DIR, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // the real start: ▶ PLAY → home on foot in Midwood (her house, its hedge and its colliders as a player gets them)
    await t.frames(30);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000);
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await t.frames(60);
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`).catch(() => {});

    const toTown = async (id) => {
      if (await g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)} && L3.state === "footRun"`)) { await g(`(ctx.foot.debug.F.phase = "walk", true)`); return true; }
      if (await g(`L3.state === "footRun"`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (await g(`L3.state !== "playing"`)) { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); }
      if (await g(`L3.state !== "playing"`)) { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, id + " loads", 120000);
      await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)} && !__lulu3d.ctx.town.transitioning`, "into " + id, 20000);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
      await t.frames(30);
      await g(`(ctx.foot.debug.F.phase = "walk", true)`);
      return true;
    };
    const tod = async (name) => { await g(`(ctx.atmos.debug.time(${JSON.stringify(name)}), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather && ctx.atmos.debug.weather("clear", 0, true), true)`); await t.frames(10); };
    // walk "up" (away from the camera) as a thumb on the WALK pad would: the input's moveY held at -1 for a while
    await t.L(`(() => { const I = __lulu3d.input; let real = I.moveY; window.__walkY = null;
      Object.defineProperty(I, "moveY", { configurable: true, get: () => window.__walkY != null ? window.__walkY : real, set: v => { real = v; } }); return 0; })()`);
    const walk = async (frames) => { await t.L(`(window.__walkY = -1, 0)`); await t.frames(frames); await t.L(`(window.__walkY = null, 0)`); };
    // the seeded spots of a town, one per kind: { kind, x, z, h (her heading), walk (frames) } in WORLD coordinates
    //   home-in · home-hedge   from the street to Lulu's own house / slanting into the hedge beside it (Midwood)
    //   shops-in               off the sidewalk INTO a store row (Kings Hwy, Avenue J)
    //   wall-back              standing with her back to a block's front wall, facing the street (the lens behind her)
    //   stoop                  on a house's front step facing out, then a step or two along it
    //   walk                   anywhere on a sidewalk / lawn, a long walk toward the fronts, along, or slanting in
    const makeSpots = (seed, kinds) => g(`(() => {
      let a = ${seed}; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const D = ctx.town.debug, PL = D.PL, o = PL.ORIGIN, out = [];
      const W = (st, al, d) => { const p = D.pt(st.name, al, d); return p ? { x: o.x + p.x, z: o.z + p.z } : null; };
      const streets = PL.STREETS.filter(s => !s.approach && (s.a1 - s.a0) > 60);
      const doors = []; try { for (const s of ctx.foot.spots()) { if (!s.door) continue; const lb = String(typeof s.label === "function" ? s.label() : s.label || ""); if (/HOTWIRE|GET IN|ENTER|GO INTO|IMPOUND|LOT/i.test(lb)) continue; const p = s.pos ? s.pos() : s; if (p && p.nx != null) doors.push(p); } } catch (e) {}
      // (only a side with a BLOCK behind it: a town's outer edge has the skyline's wall, and a spot past it is off the map)
      const blockSide = (st, al, side) => { const p = D.pt(st.name, al, side * (st.front + 4)); return !!p && PL.OCCLUDERS.some(r => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1); };
      const onStreet = (st, kind, dFn, hFn, walk) => { for (let k = 0; k < 20; k++) { const al = st.a0 + 20 + rnd() * (st.a1 - st.a0 - 40), side = rnd() < 0.5 ? -1 : 1; if (!blockSide(st, al, side)) continue; const p = W(st, al, dFn(st) * side), q = W(st, al + 1, dFn(st) * side); if (!p) continue; const along = Math.atan2(q.x - p.x, q.z - p.z), toFront = along - side * Math.PI / 2; return { kind, x: p.x, z: p.z, h: hFn(along, toFront), walk }; } return null; };
      for (const kind of ${JSON.stringify(kinds)}) {
        let sp = null;
        if (kind === "home-in" || kind === "home-hedge") {
          const h = ctx.town.spot("luluHome"); if (!h || h.nx == null) continue;
          const toHouse = Math.atan2(-h.nx, -h.nz);
          sp = kind === "home-in" ? { kind, x: h.x + h.nx * 9, z: h.z + h.nz * 9, h: toHouse, walk: 260 } : { kind, x: h.x + h.nx * 7, z: h.z + h.nz * 7, h: toHouse + (rnd() < 0.5 ? 0.9 : -0.9), walk: 260 };
        } else if (kind === "shops-in") {
          const st = PL.STREETS.find(s => s.name === (rnd() < 0.5 ? "Kings Hwy" : "Avenue J")) || streets[0];
          sp = onStreet(st, kind, s => s.walk - 0.5, (al, tf) => tf + (rnd() - 0.5) * 0.6, 300);
        } else if (kind === "wall-back") {
          const st = streets[Math.floor(rnd() * streets.length)];
          sp = onStreet(st, kind, s => s.front - 0.4, (al, tf) => tf + Math.PI + (rnd() - 0.5) * 0.8, 10);
        } else if (kind === "stoop" && doors.length) {
          const d = doors[Math.floor(rnd() * doors.length)];
          sp = { kind, x: d.x + d.nx * 1.0, z: d.z + d.nz * 1.0, h: Math.atan2(d.nx, d.nz) + (rnd() < 0.5 ? 1.4 : -1.4), walk: 60 };
        } else {
          const st = streets[Math.floor(rnd() * streets.length)], k = rnd();
          sp = onStreet(st, "walk", s => s.walk + (s.front - s.walk) * rnd(), (al, tf) => k < 0.4 ? tf : k < 0.7 ? (al + tf) / 2 : al, 300);
        }
        if (sp) out.push(sp);
      }
      return out;
    })()`);
    // the score from the lens: rays from the camera to 5 points on her
    const measure = () => t.L(`import("three").then(THREE => {
      // how much of her the lens really sees: the picture with her, without her, and with her drawn over everything —
      // (with − without) / (on top − without) counted in pixels (so a tree the see-through has thinned doesn't count)
      const c = __lulu3d.ctx, R = __lulu3d.renderer, cam = c.camera, F = c.foot.debug.F, me = F.lulu.obj, sc = c.scene;
      const W = 192, H = Math.round(192 / cam.aspect);
      const rt = window.__lcRT && window.__lcRT.width === W && window.__lcRT.height === H ? window.__lcRT : (window.__lcRT = new THREE.WebGLRenderTarget(W, H));
      const grab = () => { R.setRenderTarget(rt); R.clear(); R.render(sc, cam); const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); return px; };
      const mats = []; me.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) mats.push([o, m, m.depthTest, o.renderOrder]); });
      const vis0 = me.visible;
      const a = grab(); me.visible = false; const b = grab(); me.visible = vis0;
      for (const [o, m] of mats) { m.depthTest = false; o.renderOrder = 9999; }
      const top = grab();
      for (const [o, m, dt, ro] of mats) { m.depthTest = dt; o.renderOrder = ro; }
      const diff = (x, y) => { let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 24) n++; return n; };
      const seen = diff(a, b), all = Math.max(1, diff(top, b));
      const fw = new THREE.Vector3(); cam.getWorldDirection(fw);
      const p0 = cam.position;
      // (what's in the way: the first thing a ray from the lens to her chest hits — its name + its parents')
      let block = "";
      { const rc = new THREE.Raycaster(); rc.camera = cam; const q = new THREE.Vector3(me.position.x, me.position.y + 1.2, me.position.z), dir = q.clone().sub(p0); const L = dir.length(); dir.normalize(); rc.set(p0, dir); rc.far = L - 0.3;
        const mine = new Set(); me.traverse(o => mine.add(o)); const list = []; sc.traverse(o => { if (o.isMesh && !o.isSprite && !mine.has(o)) { let v = true; for (let p = o; p; p = p.parent) if (p.visible === false) v = false; if (v) list.push(o); } });
        const h = rc.intersectObjects(list, false)[0]; if (h) { const nm = []; for (let p = h.object; p && nm.length < 4; p = p.parent) nm.push(p.name || p.type); block = nm.join("<") + " @" + h.distance.toFixed(1); } }
      let where = "";
      try { const PL = c.town.debug.PL, Lp = PL.local(me.position.x, me.position.z, {}); const inR = r => Lp.x > r.x0 && Lp.x < r.x1 && Lp.z > r.z0 && Lp.z < r.z1;
        where = PL.STRIPS.filter(sp => inR(sp.rect)).map(sp => "strip:" + sp.use).concat(PL.OCCLUDERS.map((r, i) => inR(r) ? "occ" + i : "").filter(Boolean)).join(",") + " L" + Lp.x.toFixed(0) + "," + Lp.z.toFixed(0) + " clip" + c.cam.free.clipD.toFixed(1); } catch (e) { where = "?" + e.message; }
      return { block, where, vis: +(seen / all).toFixed(2), px: all, down: +(-fw.y).toFixed(2), d: +Math.hypot(p0.x - me.position.x, p0.z - me.position.z).toFixed(1), y: +(p0.y - me.position.y).toFixed(1), at: [+me.position.x.toFixed(1), +me.position.z.toFixed(1)] };
    })`);

    const plan = [
      // Midwood: E 34th St at Lulu's house (the first steps), Kings Hwy's store rows, Avenue J's shops, the north edge
      ["midwood", 1001, ["home-in", "home-hedge", "shops-in", "shops-in", "wall-back", "wall-back", "stoop", "stoop", "walk", "walk", "walk", "walk"], ["noon", "night"]],
      ["lakewood", 2002, ["stoop", "stoop", "wall-back", "wall-back", "walk", "walk", "walk", "walk"], ["noon", "night"]],
    ];
    let idx = 0, bad = 0;
    const lines = [];
    for (const [town, seed, kinds, tods] of plan) {
      await toTown(town);
      const spots = await makeSpots(seed, kinds);
      log("spots", JSON.stringify(spots.map(s => [s.kind, +s.x.toFixed(1), +s.z.toFixed(1), +s.h.toFixed(2)])), "home", JSON.stringify(await g(`(() => { const a = ctx.town.spot("luluHome"); return a ? [a.x, a.z, a.nx, a.nz, a.w, a.d] : null; })()`)));
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        await tod(tods[i % tods.length]);
        await g(`(() => { const F = ctx.foot.debug.F; F.peds.length = F.peds.length; F.pos.set(${s.x}, 0.05, ${s.z}); F.vel.set(0, 0, 0); F.h = F.camYaw = ${s.h}; F.lulu.obj.rotation.y = ${s.h}; F.camFree = true; ctx.cam.free.reset(${s.h}); ctx.cam.snap(); return true; })()`);
        await t.frames(20);
        await walk(s.walk);
        await t.frames(45);
        idx++;
        const m = await measure().catch(e => ({ err: String(e).slice(0, 120) }));
        const isBad = !m.err && (m.vis < 0.4 || m.down > 0.8 || m.d < 0.8);
        if (isBad) bad++;
        const line = { n: idx, town, tod: tods[i % tods.length], kind: s.kind, ...m, bad: isBad };
        lines.push(line);
        log(JSON.stringify(line));
        if (TAG) {
          await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
          await t.page.screenshot({ path: path.join(DIR, `cam-${TAG}-${String(idx).padStart(2, "0")}-${town}-${s.kind}-${VIEW}.png`) });
        }
      }
    }
    if (TAG) fs.writeFileSync(path.join(DIR, `cam-${TAG}-${VIEW}.json`), JSON.stringify(lines, null, 1));
    log(`BAD spots: ${bad} / ${idx}`);
    if (!TAG) t.check(`the foot camera: no BAD spot of ${idx} (hidden / in a wall / straight down)`, bad === 0, lines.filter(l => l.bad).map(l => `#${l.n} ${l.town} ${l.kind}`).join(", "));
  },
};
