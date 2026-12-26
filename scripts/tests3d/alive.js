// 🎞️ Places that move (ci/alive): the SURVEY — walk into every room (every ctx.interiors def that opens from the title)
// and log how many of its people moved a joint in 5 s of game time and how many props moved; then the town on foot.
// The check: every room with people has ≥ 60 % of them moving and ≥ 1 moving prop; reactNear makes people near a honk
// look; a person with idle = false (a Lulu) stands still. ALIVE_IDLE=0 runs it with ?idle=0 (today's people) and only
// logs (the "before" column of 3d/docs/next/ci-alive.md). ALIVE_ROOMS=bar,shul limits the rooms.
const OFF = process.env.ALIVE_IDLE === "0";
const SHOTS = ["courthouse", "cityhall", "roadsideTrooper", "lanes", "realty"];
const OWNED = ["home", "casino", "hotel", "terminal", "shopsPizza", "shopsBakery", "storefront", "clothesShop"];   // (rooms other branches own: logged, not checked)

module.exports = {
  name: "alive",
  query: (OFF ? "&idle=0" : "") + "&enable=all",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(10);
    // the sampler: every Person updated lately (core/idles.js LIVE) inside the room set / near the camera; props = every
    // other node of the room's set (its transform + visibility)
    await t.L(`import("./js/core/idles.js").then(m => {
      const c = __lulu3d.ctx;
      window.__alive = {
        LIVE: m.LIVE, IDLE: m.IDLE,
        begin(root, near) {
          const inRoot = o => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
          const cam = c.camera.position, ppl = m.LIVE.list.filter(p => p.idleOn !== false && p.obj.parent && p.obj.visible !== false && (root ? inRoot(p.obj) : p.worldXZ().distanceTo(cam) < near && performance.now() - p.seenAt < 1000));
          const skip = new Set();
          for (const p of ppl) p.obj.traverse(o => skip.add(o));
          const r = window.__interiors && __interiors.room;
          if (r && r.lulu) r.lulu.obj.traverse(o => skip.add(o));
          if (r && r.particles) skip.add(r.particles.mesh);
          const props = [];
          if (root) root.traverse(o => { if (!skip.has(o) && o !== root && !o.isLight && !o.isSprite) props.push(o); });
          const pose = o => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.visible ? 1 : 0,
            o.material && !Array.isArray(o.material) ? (o.material.emissiveIntensity || 0) + (o.material.opacity || 0) + (o.material.emissive ? o.material.emissive.r + o.material.emissive.g : 0) + (o.material.map ? o.material.map.offset.x + o.material.map.offset.y : 0) : 0,
            // (parts drawn in one instanced draw move by their own matrices: a wall clock's three hands)
            ...(o.isInstancedMesh && o.count <= 12 ? o.instanceMatrix.array.slice(0, o.count * 16) : [])];
          this.S = { ppl: ppl.map(p => ({ p, q: Object.values(p.limbs).filter(n => n.parent).map(n => n.quaternion.clone()), moved: false })),
            props: props.map(o => ({ o, a: pose(o), moved: false })), pose };
          return { people: ppl.length, props: props.length };
        },
        sample() {
          const S = this.S;
          for (const e of S.ppl) if (!e.moved) { const L = Object.values(e.p.limbs).filter(n => n.parent); e.moved = L.some((n, i) => e.q[i] && n.quaternion.angleTo(e.q[i]) > 0.03); }
          for (const e of S.props) if (!e.moved) { const b = S.pose(e.o); e.moved = b.some((v, i) => Math.abs(v - e.a[i]) > 1e-3); }
          return true;
        },
        end() {
          const S = this.S, mv = S.props.filter(e => e.moved);
          return { people: S.ppl.length, moving: S.ppl.filter(e => e.moved).length, still: S.ppl.filter(e => !e.moved).map(e => e.p.obj.name).slice(0, 6),
            props: mv.length, propNames: [...new Set(mv.map(e => (e.o.name || e.o.type) + (e.o.name ? "" : "@" + (e.o.parent && (e.o.parent.name || e.o.parent.type)) + "/" + (e.o.geometry && e.o.geometry.type) + "/" + (e.o.material && e.o.material.type))))].slice(0, 6) };
        },
      };
      return true;
    })`);
    const measure = async (root, near = 40) => {
      const b = await g(`__alive.begin(${root}, ${near})`);
      for (let i = 0; i < 10; i++) { await t.frames(15); await g(`__alive.sample()`); }
      return Object.assign(b, await g(`__alive.end()`));
    };
    const rows = [], onSign = [];
    let reacted = false;
    // ── every room that opens from the title ──
    const ids = (await g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && typeof ctx.interiors[k].enter === "function")`))
      .filter(id => id !== "salon" && (!process.env.ALIVE_ROOMS || process.env.ALIVE_ROOMS.split(",").includes(id)));       // (the salon is a cutscene, no room: half opened, it got in the way of the next door)
    for (const id of ids) {
      if (await g(`L3.state`) !== "title") { await g(`(L3.setState("title"), true)`); await t.frames(3); }
      let ok = false;
      try { ok = await g(`(() => { try { return !!ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => L3.setState("title") }); } catch (e) { return false; } })()`); } catch (e) { ok = false; }
      let up = false;
      for (let i = 0; ok && i < 60 && !up; i++) {
        await t.frames(15);
        up = await g(`!!(window.__interiors.room && __interiors.room.ready && __interiors.room.fadeIn >= 1 && L3.state === "interior")`);
        if (!up && i > 4 && await g(`!window.__interiors.room`)) break;
      }
      if (!up) { console.log(`   · ${id}: doesn't open from the title — skipped`); await g(`(__interiors.room && __interiors.room.leave(), L3.state !== "title" && L3.setState("title"), true)`); await t.frames(5); continue; }
      await t.frames(20);
      const r = await measure(`__interiors.room.set.scene`);
      rows.push(Object.assign({ place: id }, r));
      // (its wall clock hangs on wall: not on the whiteboard, the listings; and a room with a clock of its own gets no second one)
      const ck = await t.L(`import("three").then(T => { const r = window.__interiors.room, c = r && r.data.alive && r.data.alive.loops.find(l => l.kind === "clock"); if (!c) return ""; const p = c.o.getWorldPosition(new T.Vector3()), B = new T.Box3(), bad = [];
        r.set.scene.traverse(q => { if (/clock/i.test(q.name) && q.visible) { for (let a = q; a; a = a.parent) if (a === c.o) return; bad.push("a second clock: " + q.name); return; } if (!q.isMesh || !q.material || !q.material.map || /^Dress_/.test(q.name)) return; for (let a = q; a; a = a.parent) if (a === c.o || !a.visible) return;
          B.setFromObject(q); const w = Math.max(B.max.x - B.min.x, B.max.z - B.min.z), h = B.max.y - B.min.y; if (w * h > 12 || h < 0.15 || Math.min(B.max.x - B.min.x, B.max.z - B.min.z) > 0.2) return;
          if (p.x > B.min.x - 0.2 && p.x < B.max.x + 0.2 && p.y > B.min.y - 0.2 && p.y < B.max.y + 0.2 && p.z > B.min.z - 0.2 && p.z < B.max.z + 0.2) bad.push(q.name || "a board"); }); return bad.join(", "); })`);
      if (ck) t.check(`${id}: the wall clock hangs on nothing`, false, ck);
      console.log(`   · ${id}: people ${r.moving}/${r.people} moved · props moved ${r.props} ${r.propNames.join(",")}${r.still.length ? " · still: " + r.still.join(",") : ""}`);
      // the wall clock hangs on wall: not on a board or a poster the room drew itself (it was on the realtor's listings and the seminary's sign)
      const hit = await g(`(() => { const S = __interiors.room.set.scene; let c = null; const planes = []; S.updateMatrixWorld(true); S.traverse(o => { if (o.name === "AliveClock") c = o; else if (o.isMesh && o.visible && o.geometry && o.geometry.type === "PlaneGeometry" && o.material && o.material.map && o.material.map.isCanvasTexture) planes.push(o); });
        if (!c) return ""; const at = c.getWorldPosition(c.position.clone()); for (const o of planes) { const P = o.geometry.parameters, k = o.getWorldScale(o.scale.clone()), q = o.worldToLocal(at.clone()).multiply(k), w = P.width * Math.abs(k.x), h = P.height * Math.abs(k.y); if (w * h < 12 && Math.abs(q.z) < 0.3 && Math.abs(q.x) < w / 2 + 0.2 && Math.abs(q.y) < h / 2 + 0.2) return "a board " + w.toFixed(1) + " x " + h.toFixed(1) + (o.name ? " " + o.name : ""); } return ""; })()`);
      if (hit) onSign.push(id + ": " + hit);
      if (SHOTS.includes(id)) await t.shot(id);
      if (!OFF && id === "cityhall") {
        // the cost: a room's people updated 300 times with the idles on vs off (JS time per person per frame)
        const ms = await g(`(() => { const P = __interiors.room.people.map(q => q.p), I = __alive.IDLE, now = window.__luluRealNow || (() => performance.now()), run = () => { const a = now(); for (let i = 0; i < 300; i++) for (const p of P) p.update(1 / 30, {}); return (now() - a) / 300 / P.length; };
          I.on = false; run(); const off = run(); I.on = true; run(); const on = run(); return { off: +off.toFixed(4), on: +on.toFixed(4), n: P.length }; })()`);
        console.log(`   · cost per person per frame (ms): idles off ${ms.off} · on ${ms.on} (${ms.n} people)`);
        t.check("the idles cost < 0.03 ms per person per frame", ms.on - ms.off < 0.03, JSON.stringify(ms));
      }
      if (!OFF && !reacted && r.people >= 4) {
        // she rolls in the room: the people around her turn to look (core/idles.js reactNear via features/alive)
        reacted = true;
        const n = await g(`ctx.alive.react("roll")`);
        await t.frames(12);
        const lk = await g(`__interiors.room.people.filter(q => q.p.gaze && q.p.gaze.t > 0 && Math.abs(q.p.lookTurn) > 0.01).length`);
        t.check(`${id}: a roll → the people near her turn to look`, n >= 1 && lk >= 1, JSON.stringify({ n, lk }));
      }
      await g(`(__interiors.room && __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, `${id}: leaves`, 30000);
      await t.frames(3);
    }
    if (!OFF) t.check("no wall clock hangs on a board", !onSign.length, onSign.join(" · "));
    // ── outdoors: the towns on foot (the Persons near the camera — cameos, shoppers, the family, the crew; the porch
    //    crowds are instanced, homes' own) ──
    if (!process.env.ALIVE_ROOMS || process.env.ALIVE_ROOMS.split(",").includes("street")) {
      if (await g(`L3.state`) !== "title") { await g(`(L3.setState("title"), true)`); await t.frames(3); }
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts")) {
        if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
        if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
        await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), true)`);
        for (const town of ["midwood", "lakewood"]) {
          if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); if (await g(`L3.state`) !== "playing") { await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(3); } }
          await g(`(ctx.town.load(${JSON.stringify(town)}), true)`);
          if (!await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(town)})`, `${town} loads`, 90000)) continue;
          await g(`ctx.town.enter({ town: ${JSON.stringify(town)}, speed: 0 })`);
          if (!await t.until(`__lulu3d.ctx.town.active`, `into ${town}`, 8000)) continue;
          await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
          await t.until(`__lulu3d.state === "footRun"`, `${town}: on foot`, 8000);
          await t.frames(90);
          const r = await measure(`null`, 28);
          rows.push(Object.assign({ place: town + " (street)", outdoor: true }, r));
          console.log(`   · ${town} street: people ${r.moving}/${r.people} moved${r.still.length ? " · still: " + r.still.join(",") : ""}`);
        }
      }
    }
    // ── the porch / pavement crowd (homes' instanced people): a standing person's arms + body move over 10 s, two
    //    neighbours don't move in step, a walker is left to its walk cycle ──
    const crowd = await t.L(`Promise.all([import("./js/features/homes/crowd.js"), import("three")]).then(([m, T]) => {
      const rec = () => { const out = {}; return { out, rig: { add: () => 0, skinned: false, parts: {}, pose(i, name, root, q) { if (q && (name === "Arm_R" || name === "Body")) out[name] = q.clone(); return null; } } }; };
      const root = new T.Matrix4(), pose = (p, t, o) => { const r = rec(); m.poseCrowdPerson(r.rig, p, root, Object.assign({}, o), p.phase, t); return r.out; };
      const a = { x: 3, z: 7, phase: 0.2, t: 0 }, b = { x: 4, z: 7, phase: 0.2, t: 0 };
      let moved = 0, apart = 0;
      const a0 = pose(a, 0, {});
      for (let t = 0.5; t <= 26; t += 0.5) {
        const pa = pose(a, t, {}), pb = pose(b, t, {});
        moved = Math.max(moved, pa.Arm_R.angleTo(a0.Arm_R)); apart = Math.max(apart, pa.Arm_R.angleTo(pb.Arm_R));
      }
      const w0 = pose(a, 1, { walk: 1.4 }).Arm_R, w1 = pose(a, 1, { walk: 1.4 }).Arm_R;
      return { moved: +moved.toFixed(3), apart: +apart.toFixed(3), walkSame: w0.angleTo(w1) < 1e-6 };
    })`);
    console.log("   · crowd: " + JSON.stringify(crowd));
    if (!OFF) t.check("the porch crowd: a standing person moves its arms, neighbours not in step", crowd.moved > 0.1 && crowd.apart > 0.1 && crowd.walkSame, JSON.stringify(crowd));
    console.log("ALIVE_TABLE " + JSON.stringify(rows.map(r => [r.place, r.people, r.moving, r.props])));
    if (OFF) return;
    for (const r of rows.filter(r => !OWNED.includes(r.place))) {
      if (r.people) t.check(`${r.place}: ≥ 60 % of its people move (${r.moving}/${r.people})`, r.moving >= Math.ceil(r.people * 0.6), r.still.join(","));
      if (!r.outdoor) t.check(`${r.place}: ≥ 1 prop moves`, r.props >= 1, "");
    }
  },
};
