// 🎩 roadmap 58 LANDING 4 (features/power › jetstand.js + jetcabin.js): the jet is not only a card.
//   • a small private jet stands on JFK's apron past the terminal's east end (a plain white charter N-SHMR; once she
//     owns one: N-LULU, the pink cheatline, the open hangar with her name on it) — only near the airport, a few draws
//   • ✋ the private gate in the runway fence: Officer Gluckstern's documents check first (no passport → no further)
//   • Captain Bracha's rows (golden rule 13: a menu + "Not now") → she walks through the gate, across the apron and up the
//     red-carpet stairs → N-LULU's cabin (the interiors engine: four seats, the couch, the windows, the captain, a snack)
//   • the flight passes like the TKA cabin's, then she lands in Israel (ctx.abroad.landed → ctx.region il)
//   • pictures: the jet from the terminal side (charter + owned), at the stairs, the cabin upright + sideways
module.exports = {
  name: "powerjet",
  viewport: { width: 1280, height: 720 },
  query: "&enable=airport,foot,atmos,abroad,interiors,phone,law,community,power&power=1",
  save2d: { totalCoins: 400000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const D = `ctx.power.debug`, J = `ctx.power.jet`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const lines = [];
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.text && lines[lines.length - 1] !== d.text) lines.push(d.text);
        if (d.opts.length) return d.opts;
        if (!d.open) { await t.frames(6); if (!(await dlg()).open) return []; continue; }
        await t.frames(6); await t.tap(0); await t.frames(4);
      }
      return [];
    };
    const pickOpt = async re => {
      const opts = await toChoice();
      const i = opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, opts };
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`);
      await t.frames(4);
      return { ok: true, opts };
    };
    /** Stand her at (f, r) facing the jet, the camera behind her. */
    const standAt = async (f, r) => {
      await g(`(() => { const p = ctx.airport.debug.world(${f}, ${r}), c = ${J}.where().c, F = ctx.foot.debug.F; F.pos.set(p.x, 0.05, p.z); F.vel && F.vel.set(0, 0, 0); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); const yaw = Math.atan2(c.x - p.x, c.z - p.z); ctx.foot.obj.rotation.y = yaw; F.h = yaw; if (ctx.cam.free && ctx.cam.free.recentre) ctx.cam.free.recentre(yaw); if (ctx.cam.free) { ctx.cam.free.pitch = -0.03; ctx.cam.free.idle = 0; } ctx.cam.snap(); return true; })()`);
      await t.frames(8);
    };

    /** Play the trip out as a player would: tap through lines, hold the stick in a jet bridge (she walks it herself), until
     *  ctx.region.abroad === wantAbroad. → { ok, ways: the tubes walked ("on" / "off"), rooms: the rooms passed through } */
    const flyThrough = async wantAbroad => {
      const ways = [], rooms = [];
      let holding = false;
      for (let k = 0; k < 400; k++) {
        const s = await g(`(() => { const r = window.__interiors && __interiors.room; const id = ctx.state === "interior" && r && r.ready && !r.disposed ? r.def.id : ""; return { ab: !!(ctx.region && ctx.region.abroad), id, way: id === "tkaBridge" ? (r.data.on ? "on" : "off") : "" }; })()`);
        if (s.ab === wantAbroad && s.id !== "tkaBridge" && s.id !== "powerJet" && rooms.length) { if (holding) await t.stick(0, 0); return { ok: true, ways, rooms }; }
        if (s.id && rooms[rooms.length - 1] !== s.id) rooms.push(s.id);
        if (s.way && ways[ways.length - 1] !== s.way) ways.push(s.way);
        if (s.id === "tkaBridge") { if (!holding) { await t.stick(0, -1); holding = true; } }
        else if (holding) { await t.stick(0, 0); holding = false; }
        const d = await dlg();
        if (d.open && d.text) { if (!lines.includes(d.text)) lines.push(d.text); await t.frames(12); await t.tap(0); }
        await t.frames(10);
      }
      if (holding) await t.stick(0, 0);
      return { ok: false, ways, rooms };
    };

    // ── to JFK (as the casino test goes): a cruise, the airport built, her car in the lot, out on foot ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    await g(`(() => { const p = ctx.airport.debug.world(-126, 110), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug.weather("clear"), ctx.atmos && ctx.atmos.debug.time(ctx.daytime.clockFor(13)), ctx.atmos && ctx.atmos.debug.freeze(true), ctx.traffic && (ctx.traffic.config.enabled = false), ctx.law.hold(9999), true)`);
    await g(`(() => { window.__pc = Date.now(); ${D}.FORCE.clock = () => window.__pc; ${D}.FORCE.holy = false; ${D}.reset(); ${D}.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }); ctx.abroad.debug.on(true); ctx.abroad.debug.reset(); return true; })()`);
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    t.check(`her standing reaches the jet (rung ${await g(`ctx.power.rung`)})`, await g(`ctx.power.rung >= 4`));

    // ════ the stand: a plain white charter, only near the airport ════
    await step("the stand", async () => {
      await standAt(106, 243.3);
      const up = await t.until(`!!__lulu3d.ctx.power.jet.stand.g`, "the jet stands on the apron", 10000);
      if (!up) return;
      const s = await g(`(() => { const G = ${J}.stand.g; let m = 0, tris = 0; G.traverse(o => { if (o.isMesh) { m++; tris += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3; } }); const q = ctx.airport.debug.local(G.position.x, G.position.z); return { m, tris: Math.round(tris), f: +q.f.toFixed(1), r: +q.r.toFixed(1), owned: ${J}.stand.owned, names: (() => { const n = []; G.traverse(o => o.name && n.push(o.name)); return n; })() }; })()`);
      t.check(`it stands past the terminal's east end (f ${s.f}, r ${s.r}), a charter (no hangar)`, Math.abs(s.f - 112) < 1 && Math.abs(s.r - 272) < 1 && s.owned === false && !s.names.includes("hangar"), JSON.stringify(s));
      t.check(`cheap: ${s.m} draws, ${s.tris} triangles`, s.m <= 14 && s.tris < 20000);
      await t.L(`(document.querySelector(".hud-top") && (document.querySelector(".hud-top").style.visibility = "hidden"), true)`);
      await t.shot("from-terminal-charter");
      // far from the airport: gone
      await g(`(() => { const F = ctx.foot.debug.F, p = ctx.airport.debug.world(0, -1200); F.pos.set(p.x, 0.05, p.z); ctx.foot.obj.position.copy(F.pos); return true; })()`);
      t.check("away from JFK it is dropped (nothing drawn, nothing per frame)", await t.until(`!__lulu3d.ctx.power.jet.stand.g`, "dropped", 5000));
    });

    // ════ ✋ the private gate: the documents first ════
    await step("the private gate", async () => {
      await standAt(112, 239);
      await t.until(`!!__lulu3d.ctx.power.jet.stand.g`, "back up", 6000);
      const at = await g(`(() => { const w = ${J}.where(), F = ctx.foot.debug.F; F.pos.set(w.gate.x, 0.05, w.gate.z - 0.01); ctx.foot.obj.position.copy(F.pos); return true; })()`);
      await t.frames(8);
      const l = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      t.check(`✋ at the fence: ${l}`, /private gate/i.test(l) && at);
      await t.tap(0); await t.frames(60);
      const d = await dlg();
      t.check(`no passport: Officer Gluckstern stops her there ("${d.text.slice(0, 90)}")`, /Gluckstern/.test(d.text) && /No passport, no gate/.test(d.text));
      for (let k = 0; k < 10 && (await dlg()).open; k++) { await t.tap(0); await t.frames(6); }
    });

    // ════ she buys one: N-LULU + her hangar ════
    await step("owned", async () => {
      await g(`(ctx.abroad.debug.passport(), true)`);
      const line = await g(`${J}.buyJet()`);
      t.check(`bought (${line.slice(0, 40)}…)`, await g(`${J}.jet.owned === true`));
      await standAt(106, 243.3);
      const ok = await t.until(`__lulu3d.ctx.power.jet.stand.owned === true && !!__lulu3d.ctx.power.jet.stand.g`, "rebuilt as hers", 6000);
      const names = await g(`(() => { const n = []; ${J}.stand.g.traverse(o => o.name && n.push(o.name)); return n; })()`);
      t.check(`owned → N-LULU with her hangar (${names.join(", ")})`, ok && names.includes("hangar"));
      await t.shot("from-terminal");
    });

    // ════ the walk-on: gate → apron → the stairs → the cabin → Israel ════
    await step("the walk-on", async () => {
      await g(`(${J}.cabin.hold = true, true)`);
      await g(`(() => { const w = ${J}.where(), F = ctx.foot.debug.F; F.pos.set(w.gate.x, 0.05, w.gate.z - 0.01); ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await t.frames(8);
      await t.tap(0); await t.frames(6);
      const r = await pickOpt(/Fly to Israel/);
      t.check(`Gluckstern clears her, then Captain Bracha's rows + Not now (${r.opts.join(" | ")})`, r.ok && r.opts.includes("Not now") && lines.some(x => /stamped/.test(x)), lines.join(" / ").slice(0, 300));
      for (let k = 0; k < 10 && (await dlg()).open; k++) { await t.tap(0); await t.frames(6); }
      t.check("she walks through the gate", await t.until(`__lulu3d.ctx.power.jet.stand.walking`, "walking", 5000));
      const atStairs = await t.until(`(() => { const s = __lulu3d.ctx.power.jet.stand.stairs, p = __lulu3d.ctx.foot.debug.F.pos; return Math.hypot(p.x - s.x, p.z - s.z) < 1.2; })()`, "at the stairs", 15000);
      t.check("…across the apron to the foot of the stairs", atStairs);
      await g(`(() => { const F = ctx.foot.debug.F, c = ${J}.where().c; const yaw = Math.atan2(c.x - F.pos.x, c.z - F.pos.z); if (ctx.cam.free && ctx.cam.free.recentre) ctx.cam.free.recentre(yaw + 0.6); ctx.cam.snap(); return true; })()`);
      await t.frames(2); await t.shot("at-stairs");
      const inside = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "powerJet"`, "aboard N-LULU", 30000);
      t.check("…up the stairs and aboard: N-LULU's cabin", inside);
      if (!inside) return;
      await t.frames(30);
      // (the room's own draws: what it built — the engine's kit root stays hidden, as in the TKA cabin)
      const cab = await g(`(() => { const r = ${J}.cabin.room; let room = 0; const cap = r.data.captain.p.obj; for (const b of (r.built || [])) if (b.parent) b.traverseVisible(o => { let p = o; while (p && p !== cap) p = p.parent; if (o.isMesh && !p) room++; }); return { room, kitHidden: r.root.visible === false, dir: r.data.dir, sit: !!r.data.sit }; })()`);
      t.check(`seated, out to Israel (the room draws ${cab.room} meshes + the two people)`, cab.dir === "out" && cab.sit && cab.kitHidden && cab.room <= 12, JSON.stringify(cab));
      await t.L(`(document.querySelector(".hud-top") && (document.querySelector(".hud-top").style.visibility = ""), true)`);
      const sign = await t.L(`/N-LULU\\s·\\sPrivate/.test(document.body.innerText)`);         // (en spaces: the sign's font eats a plain one)
      t.check(`the room's sign reads "N-LULU · Private" (the registration in capitals)`, sign);
      /** From the lens to her head and her chest: nothing of the room's in between (a seat back, the couch, a table…). */
      const clear = async label => {
        const r = await t.L(`import("three").then(T => { const r = window.__interiors.room, cam = r.set.camera, me = r.lulu.obj, cap = r.data.captain.p.obj;
          cam.updateMatrixWorld(); const box = new T.Box3().setFromObject(me), top = box.max.y, cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
          const meshes = []; for (const b of (r.built || [])) if (b.parent) b.traverseVisible(o => { let p = o; while (p && p !== cap && p !== me) p = p.parent; if (o.isMesh && !p) meshes.push(o); });
          const out = {}; for (const [k, y] of [["head", top - 0.18], ["chest", top - 0.55]]) { const to = new T.Vector3(cx, y, cz), from = cam.getWorldPosition(new T.Vector3()), dir = to.clone().sub(from), L = dir.length();
            const ray = new T.Raycaster(from, dir.normalize(), 0.05, L - 0.25); const h = ray.intersectObjects(meshes, false); out[k] = h.length ? (h[0].object.name || h[0].object.type) + "@" + h[0].distance.toFixed(2) : ""; }
          out.dist = +cam.position.distanceTo(new T.Vector3(cx, top - 0.4, cz)).toFixed(2); return out; })`);
        t.check(`${label}: nothing of the room covers her head or upper body (${JSON.stringify(r)})`, !r.head && !r.chest);
      };
      await clear("1280×720");
      await t.shot("cabin-wide");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(16); await clear("390×844"); await t.shot("cabin-upright");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(16); await clear("844×390"); await t.shot("cabin-sideways");
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
      await g(`(${J}.cabin.hold = false, true)`);
      const r1 = await flyThrough(true);
      await t.frames(20);
      t.check("the flight passes, the captain says so, and she lands in Israel (ctx.region il)", r1.ok, lines.slice(-2).join(" / ").slice(0, 200));
      t.check("…off the plane UP the jet bridge (abroad's one entry, way off), then arrivals", r1.ways.includes("off"), JSON.stringify(r1));
      t.check("…through ctx.abroad.landed, business, rested", await g(`!!(${J}.cabin.landed && ${J}.cabin.landed.dir === "out" && ${J}.cabin.landed.biz)`));
      t.check("abroad: no jet on JFK's apron", await t.until(`!__lulu3d.ctx.power.jet.stand.g`, "dropped abroad", 5000));
    });

    // ════ home from Israel: no stand of her own there → down Ben Gurion's jet bridge (the ONE boarding entry) ════
    await step("home", async () => {
      const rows = await g(`${J}.jetRows().map(r => r.id + ":" + r.ok)`);
      t.check(`abroad, her own jet flies her home (${rows.join(", ")})`, rows.join() === "fly:true");
      const r = await g(`${J}.fly("fly")`);
      t.check("wheels up for home", r === "", r);
      const r2 = await flyThrough(false);
      t.check(`down the jet bridge (way on) → N-LULU's cabin → up the bridge at JFK (${r2.ways.join(" → ")})`, r2.ways[0] === "on" && r2.rooms.includes("powerJet") && r2.ways.includes("off"), JSON.stringify(r2));
      t.check("…and she's home (ctx.region us)", r2.ok);
      t.check("power logged the bridge for the trip home", await g(`${J}.JX.log.some(e => e.ev === "board" && e.dir === "back" && e.via === "bridge")`));
    });
  },
};
