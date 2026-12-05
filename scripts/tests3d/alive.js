// 🎞️ Places that move (ci/alive): the SURVEY — walk into every room (every ctx.interiors def that opens from the title)
// and log how many of its people moved a joint in 5 s of game time and how many props moved; then the town on foot.
// The check: every room with people has ≥ 60 % of them moving and ≥ 1 moving prop; reactNear makes people near a honk
// look; a person with idle = false (a Lulu) stands still. ALIVE_IDLE=0 runs it with ?idle=0 (today's people) and only
// logs (the "before" column of 3d/docs/next/ci-alive.md). ALIVE_ROOMS=bar,shul limits the rooms.
const OFF = process.env.ALIVE_IDLE === "0";
const SHOTS = ["courthouse", "cityhall", "roadsideTrooper", "lanes", "realty"];
const OWNED = ["casino", "hotel", "terminal", "shopsPizza", "shopsBakery", "storefront", "clothesShop"];   // (rooms other branches own: logged, not checked)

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
          const cam = c.camera.position, ppl = m.LIVE.list.filter(p => p.idle !== false && p.obj.parent && p.obj.visible !== false && (root ? inRoot(p.obj) : p.worldXZ().distanceTo(cam) < near));
          const skip = new Set();
          for (const p of ppl) p.obj.traverse(o => skip.add(o));
          const r = window.__interiors && __interiors.room;
          if (r && r.lulu) r.lulu.obj.traverse(o => skip.add(o));
          if (r && r.particles) skip.add(r.particles.mesh);
          const props = [];
          if (root) root.traverse(o => { if (!skip.has(o) && o !== root && !o.isLight && !o.isSprite) props.push(o); });
          const pose = o => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.visible ? 1 : 0,
            o.material && !Array.isArray(o.material) ? (o.material.emissiveIntensity || 0) + (o.material.opacity || 0) + (o.material.emissive ? o.material.emissive.r + o.material.emissive.g : 0) + (o.material.map ? o.material.map.offset.x + o.material.map.offset.y : 0) : 0];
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
    const rows = [];
    let reacted = false;
    // ── every room that opens from the title ──
    const ids = (await g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && typeof ctx.interiors[k].enter === "function")`))
      .filter(id => !process.env.ALIVE_ROOMS || process.env.ALIVE_ROOMS.split(",").includes(id));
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
      console.log(`   · ${id}: people ${r.moving}/${r.people} moved · props moved ${r.props} ${r.propNames.join(",")}${r.still.length ? " · still: " + r.still.join(",") : ""}`);
      if (SHOTS.includes(id)) await t.shot(id);
      if (!OFF && id === "cityhall") {
        // the cost: a room's people updated 300 times with the idles on vs off (JS time per person per frame)
        const ms = await g(`(() => { const P = __interiors.room.people.map(q => q.p), I = __alive.IDLE, now = window.__luluRealNow || (() => performance.now()), run = () => { const a = now(); for (let i = 0; i < 300; i++) for (const p of P) p.update(1 / 30, {}); return (now() - a) / 300 / P.length; };
          I.on = false; run(); const off = run(); I.on = true; run(); const on = run(); return { off: +off.toFixed(4), on: +on.toFixed(4), n: P.length }; })()`);
        console.log(`   · cost per person per frame (ms): idles off ${ms.off} · on ${ms.on} (${ms.n} people)`);
        t.check("the idles cost < 0.03 ms per person per frame", ms.on - ms.off < 0.03, JSON.stringify(ms));
      }
      if (!OFF && !reacted && r.people >= 2) {
        // she rolls in the room: the people around her turn to look (core/idles.js reactNear via features/alive)
        reacted = true;
        const n = await g(`ctx.alive.react("roll")`);
        await t.frames(12);
        const lk = await g(`__interiors.room.people.filter(q => q.p.look && q.p.look.t > 0 && Math.abs(q.p.lookTurn) > 0.01).length`);
        t.check(`${id}: a roll → the people near her turn to look`, n >= 1 && lk >= 1, JSON.stringify({ n, lk }));
      }
      await g(`(__interiors.room && __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, `${id}: leaves`, 30000);
      await t.frames(3);
    }
    console.log("ALIVE_TABLE " + JSON.stringify(rows.map(r => [r.place, r.people, r.moving, r.props])));
    if (OFF) return;
    for (const r of rows.filter(r => !OWNED.includes(r.place))) {
      if (r.people) t.check(`${r.place}: ≥ 60 % of its people move (${r.moving}/${r.people})`, r.moving >= Math.ceil(r.people * 0.6), r.still.join(","));
      t.check(`${r.place}: ≥ 1 prop moves`, r.props >= 1, "");
    }
  },
};
