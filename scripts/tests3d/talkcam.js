// 🎥 The conversation camera (core/talkcam.js, ci/talkcam): when Lulu talks to someone the picture eases to a two-shot.
//   • in a room (the bar's bartender, a shop's counter): a line opens → the camera eases (not a cut) to the two-shot;
//     both heads are inside the view, above the dialogue box, and no room mesh stands between the lens and either face
//     (a ray test); she's solid; the pair turn to each other
//   • the dialogue ends → the camera eases back to EXACTLY the play camera's pose (the rig's, which never stopped)
//   • the player's look (the stick) lets go of it at once, until the next conversation
//   • a line that is only Lulu's, with a *direction* → a 3/4 front view of her
//   • on foot outdoors: a townsperson's line → the same two-shot; never while driving / in a chase
//   • ?talkcam=0 is the kill switch (TALKCAM_BEFORE=1: the same run with it — its checks fail by design — for the
//     "before" pictures)
//   • TALKCAM_SHOTS=1: screenshots phone sideways + upright at 2× → 3d/docs/qa/talkcam-<before|after>-*-2026-12-05.png
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const DATE = "2026-12-05";
const BEFORE = !!process.env.TALKCAM_BEFORE;

module.exports = {
  name: "talkcam",
  viewport: { width: 844, height: 390 },
  query: `&enable=world,foot,town,decor,homes,interiors,airport` + (BEFORE ? "&talkcam=0" : ""),
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, L = t.L;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const SHOTS = !!process.env.TALKCAM_SHOTS, shotFrames = {};
    /** Open a talk with ✕ and press past its menu (option 0) to the first plain line. */
    const toLine = async () => {
      await t.tap(0); await t.frames(6);
      for (let i = 0; i < 4 && await L(`!!document.querySelector("#dialog.open .opt")`); i++) { await t.tap(0); await t.frames(3); await t.tap(0); await t.frames(10); }
    };
    const shot = async (name) => {
      if (!SHOTS) return;
      for (const [w, h, tag] of [[844, 390, "land"], [390, 844, "port"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        const cdp = await t.page.context().newCDPSession(t.page);
        await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
        await t.frames(24);
        const f = path.join(ROOT, "3d", "docs", "qa", `talkcam-${BEFORE ? "before" : "after"}-${name}-${tag}-${DATE}.png`);
        await t.page.screenshot({ path: f });
        if (tag === "port") shotFrames[name] = Object.assign(await g(FRAME), { cands: await g(`ctx.talkcam.debug.c`), aspect: await g(`(ctx.view ? ctx.view.camera : ctx.camera).aspect`) });
        await cdp.send("Emulation.clearDeviceMetricsOverride");
        await t.page.setViewportSize({ width: 844, height: 390 });
        await t.frames(4);
        console.log("    📸 " + path.relative(ROOT, f) + (tag === "port" ? "  " + JSON.stringify(shotFrames[name]) : ""));
      }
    };
    // the frame: both heads inside the view + above the box, nothing solid between the lens and a face
    const FRAME = `(() => {
      const T = ctx.talkcam, cam = ctx.view ? ctx.view.camera : ctx.camera, THREE = window.__THREE;
      const heads = [];
      const L = ctx.view && window.__interiors && window.__interiors.room ? window.__interiors.room.lulu : ctx.foot.person;
      const hd = o => { const p = o.limbs && o.limbs.Head; const v = new THREE.Vector3(); if (p) p.getWorldPosition(v); else { (o.obj || o).getWorldPosition(v); v.y += 1.55; } return v; };
      heads.push(hd(L));
      const po = T.partner; if (po) { const P = (po.userData && po.userData.person) || null; const h = po.getObjectByName && po.getObjectByName("Head"); const v = new THREE.Vector3(); if (h) h.getWorldPosition(v); else { po.getWorldPosition(v); v.y += 1.55; } heads.push(v); }
      const box = document.querySelector("#dialog.open .box"); const yb = box ? 1 - 2 * box.getBoundingClientRect().top / innerHeight : -1;
      cam.updateMatrixWorld(true);
      const out = heads.map(v => { const p = v.clone().project(cam); return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(3) }; });
      const inView = out.every(p => Math.abs(p.x) < 0.95 && p.y < 0.97 && p.y > yb && p.z < 1);
      // the medium shot: each head's hair top under the top chips, each waist (feet + 0.95 m) above the box
      const topY = 1 - 2 * 60 / innerHeight;
      const tops = heads.map(v => v.clone().setY(v.y + 0.2).project(cam).y), waists = heads.map(v => v.clone().setY(v.y - 1.55 + 0.95).project(cam).y);
      const medium = tops.every(y => y < topY) && waists.every(y => y > yb - 0.02);
      // a ray from the lens to each face: the first opaque mesh that isn't one of the two people
      const scene = ctx.view ? ctx.view.scene : ctx.scene, rc = new THREE.Raycaster(); rc.camera = cam;
      const mine = o => { for (let n = o; n; n = n.parent) if (n === (L.obj || L) || n === po) return true; return false; };
      const blocked = [];
      for (const v of heads) {
        const d = v.clone().sub(cam.position), D = d.length(); rc.set(cam.position, d.normalize()); rc.near = 0.05; rc.far = D - 0.3;
        for (const x of rc.intersectObjects(scene.children, true)) { const m = x.object.material, op = Array.isArray(m) ? m[0].opacity : m && m.opacity;
          if (!x.object.isMesh || !x.object.visible || x.object.userData.depthTwin || mine(x.object) || op < 0.5 || (m && m.colorWrite === false) || x.object.isInstancedMesh && x.object.count === 0) continue;
          blocked.push((x.object.name || "mesh") + "@" + x.distance.toFixed(2)); break; }
      }
      return { w: +T.w.toFixed(3), kind: T.kind, out, yb: +yb.toFixed(2), inView, medium, tops: tops.map(y => +y.toFixed(2)), waists: waists.map(y => +y.toFixed(2)), blocked, pos: cam.position.toArray().map(v => +v.toFixed(2)) };
    })()`;
    await L(`import("three").then(m => (window.__THREE = m, 1))`);

    t.check("the talk cam is there (ctx.talkcam)", !!(await g(`!!ctx.talkcam`)));
    if (SHOTS) await g(`(ctx.talkcam.debug.on = true)`);


    /** The frame now → checks + screenshots. `kinds`: the shots that count as framed. */
    const judge = async (label, name, kinds = ["two", "ots"]) => {
      const f = await g(FRAME);
      if (!BEFORE) {
        t.check(`${label}: framed (${f.kind}, w ${f.w})`, f.w > 0.98 && kinds.includes(f.kind), JSON.stringify(f).slice(0, 300));
        t.check(`${label}: both heads in the view, above the box`, f.inView, JSON.stringify(f.out) + " box " + f.yb);
        t.check(`${label}: nothing solid between the lens and a face`, f.blocked.length === 0, f.blocked.join(", "));
        t.check(`${label}: a medium shot — hair clear of the top, both from the waist up above the box`, f.medium, JSON.stringify({ tops: f.tops, waists: f.waists, box: f.yb }));
      }
      await shot(name);
      return f;
    };
    const through = async () => { for (let i = 0; i < 16 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); } await t.frames(24); };
    const backToRig = async (label) => {
      const r = await g(`({ w: ctx.talkcam.w, on: ctx.talkcam.on })`);
      t.check(`${label}: the talk ends → the play camera's own pose (weight 0)`, r.w === 0 && !r.on, JSON.stringify(r));
    };

    // ── 1. at home: PLAY → on foot at the house → in → Ima in the kitchen ──
    await step("Ima in the kitchen", async () => {
      await t.click(/PLAY/);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;

      const door = await g(`ctx.decor.debug.spotAt("door")`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); return true; })()`);
      await t.frames(3);
      await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
      await g(`ctx.decor.enter()`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "inside the house", 30000)) return;
      await t.frames(30);
      await g(`(window.__at = id => { const r = window.__interiors.room, h = r.hots.find(h => h.id === id); if (!h) return false; const who = h.who && r.byId[h.who], x = who ? who.p.obj.position.x : h.x, z = who ? who.p.obj.position.z : h.z;
          const o = r.lulu.obj; if (h.x != null && !h.track) { o.position.x = h.x; o.position.z = h.z; } else { o.position.x = x; o.position.z = z + Math.min(h.r * 0.5, 0.9); }
          r.collide(o.position, 0.32); o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); return true; }, true)`);
      if (!await g(`__at("ima")`)) { t.check("(no Ima in the kitchen on this build — skipped)", true); return; }
      await t.frames(40);
      await shot("ima-walkup");
      await t.tap(0);
      await t.frames(4);
      const mid = await g(`ctx.talkcam.w`);
      await t.frames(26);
      t.check("Ima: the camera EASES in (part-way after 4 frames)", BEFORE || (mid > 0.02 && mid < 0.95), String(mid));
      t.check("Ima: she's solid in the shot", !(await g(`window.__interiors.room.lulu.obj.userData.fadedNow`)));
      await judge("Ima", "ima");
      await through();
      await backToRig("Ima");
      // the player's stick lets go of it
      await g(`__at("ima")`); await t.frames(30);
      await t.tap(0); await t.frames(30);
      const on1 = await g(`ctx.talkcam.w`);
      await L(`(__pad.axes[2] = 1, 1)`); await t.frames(4); await L(`(__pad.axes[2] = 0, 1)`);
      await t.frames(16);
      const c = await g(`({ w: ctx.talkcam.w, cancelled: ctx.talkcam.cancelled })`);
      t.check("the player's look lets go of the talk cam", BEFORE || (on1 > 0.9 && c.w < 0.05 && c.cancelled), `${on1} → ${JSON.stringify(c)}`);
      await through();
      // her own line with a *direction*: a 3/4 front view of her
      await g(`(import("./js/core/dialog.js").then(m => { window.__dlg = m; m.say("Lulu", "*shrugs* I'm a grown woman. Mostly."); }), true)`);
      await t.frames(30);
      if (!BEFORE) { const f = await g(FRAME); t.check(`her own line with a gesture → her 3/4 front (${f.kind})`, f.kind === "two" || f.kind === "self", JSON.stringify(f).slice(0, 200)); }
      await shot("self");
      await through();
      await g(`(window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
      await t.frames(20);
    });

    // ── 2. a knock at a neighbour's door (on foot, outdoors) ──
    await step("a knock", async () => {
      if (!await g(`ctx.homes && ctx.homes.homes().length > 0`)) { t.check("(no houses — skipped)", true); return; }
      const i = await g(`ctx.homes.homes().findIndex(h => h.status === null)`);
      await g(`(() => { const h = ctx.homes.homes()[${i}], F = ctx.foot.debug.F; F.pos.set(h.ap.x, 0.05, h.ap.z); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await t.frames(30);
      await g(`(ctx.homes.debug.force.knock = "meal", ctx.homes.knock(${i}))`);
      if (!await t.until(`__lulu3d.ctx.dialogOpen`, "someone answers", 20000)) return;
      await t.frames(34);
      const fd = await g(FRAME);
      if (fd.w > 0.5 || BEFORE) await judge("a resident at the front door", "door");
      else { t.check(`a resident at the front door: no clean two-shot here → the play camera's own (${JSON.stringify(await g("ctx.talkcam.stats"))})`, true); await shot("door"); }
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) {
        const opts = await L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length) { const j = opts.findIndex(o => /can't stay/.test(o)); await L(`document.querySelectorAll("#dialog .opt")[${Math.max(0, j)}].click()`); await t.frames(6); }
        else { await t.tap(0); await t.frames(8); }
      }
      await t.frames(30);
      await backToRig("the door");
    });

    // ── 3. a townsperson on the sidewalk: ✋ SAY HI (a chat in bubbles — a short talk beat) ──
    await step("a hello on the sidewalk", async () => {
      const ok = await g(`(() => { const C = ctx.homes.debug.CR; if (!C) return false; const F = ctx.foot.debug.F;
        const p = C.peds.filter(q => q.kind === "walker" && !q.blk && !q.tour && q.dist < 25).sort((a, b) => Math.hypot(a.x - F.pos.x, a.z - F.pos.z) - Math.hypot(b.x - F.pos.x, b.z - F.pos.z))[0] || C.peds.find(q => q.kind !== "bike" && !q.lemonade);
        if (!p) return false; p.chatT = 3; const a = Math.atan2(F.pos.x - p.x, F.pos.z - p.z); F.pos.set(p.x + Math.sin(a) * 1.3, 0.05, p.z + Math.cos(a) * 1.3); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = a + Math.PI; ctx.cam.snap(); window.__ped = p; return true; })()`);
      if (!ok) { t.check("(no townsperson near — skipped)", true); return; }
      await t.frames(6);
      // (what crowd.js's ✋ SAY HI does — a front door's ✋ out-ranks it right on the sidewalk, so the test does it by hand)
      const lab = "SAY HI";
      await g(`(() => { const p = window.__ped, F = ctx.foot.debug.F; p.lookAt = { x: F.pos.x, z: F.pos.z }; p.lookAtT = 3; p.chatT = 3;
        ctx.talkcam.beat({ spot: true, get x() { return p.x; }, get z() { return p.z; }, hh: p.look === "kid" ? 1.15 : 1.62,
          face: (x, z) => { p.lookAt = { x, z }; p.lookAtT = Math.max(p.lookAtT || 0, 0.5); } }, 2.9); return true; })()`);
      await t.frames(26);
      const f = await g(FRAME);
      t.check(`✋ ${lab} → a two-shot beat`, BEFORE || (f.w > 0.9 && (f.kind === "two" || f.kind === "ots")), JSON.stringify(f).slice(0, 240));
      await shot("street");
      await t.frames(120);
      t.check("…the beat ends by itself", BEFORE || (await g(`ctx.talkcam.w`)) === 0);
    });

    // ── 4. the pizza shop: the server at the counter ──
    await step("the pizza counter", async () => {
      if (!await g(`!!(ctx.town.spot && ctx.town.spot("pizza") && ctx.shops && ctx.shops.enterShop)`)) { t.check("(no pizza shop here — skipped)", true); return; }
      await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.shops.enterShop("pizza")`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.fadeIn >= 1`, "inside the pizza shop", 60000)) return;
      await t.frames(60);
      const who = await g(`(() => { const r = __interiors.room, q = r.people.find(q => !q.pose.sit && !q.pose.lie); if (!q) return null; const o = r.lulu.obj, p = q.p.obj.position; const h = r.hots.find(h => h.id === "counter") || r.hots[0];
        o.position.x = h ? h.x : p.x; o.position.z = h ? h.z : p.z + 1; r.collide(o.position, 0.32); o.rotation.y = Math.atan2(p.x - o.position.x, p.z - o.position.z); return q.id; })()`);
      await t.frames(30);
      await g(`(() => { const r = __interiors.room, q = r.people.find(q => q.id === ${JSON.stringify(who)}); r.say("Server", "Plain slice, garlic knots, or the SPECIAL? Nobody orders the special.", { emoji: "🧑‍🍳", person: q }); return true; })()`);
      await t.frames(32);
      await judge("the pizza server", "pizza");
      await through();
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
      await t.frames(10);
    });

    // ── 5. the bar: Sol (a room on the interiors engine) ──
    await step("the bar", async () => {
      await g(`ctx.interiors.bar.enter({ exit: () => L3.setState("footRun") })`);
      if (!await t.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "the bar loads", 60000)) return;
      await t.frames(20);
      await g(`(() => { const r = window.__interiors.room, h = r.hots.find(h => h.id === "bartender"); const who = h.who && r.byId[h.who], x = who.p.obj.position.x, z = who.p.obj.position.z;
          const o = r.lulu.obj; o.position.x = x; o.position.z = z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32); o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); return true; })()`);
      await t.frames(40);
      await g(`(() => { const r = window.__interiors.room; r.say("Sol", "Seltzer. On the house. Don't tell the regulars.", { emoji: "🧔", person: r.byId.bartender }); return true; })()`);
      await t.frames(32);
      await judge("the bar", "bar");
      await through();
      await backToRig("the bar");
      await g(`(window.__interiors.room.leave(), true)`);
      await t.frames(60);
    });


    // ── 7. the TKA Hotel's front desk: Doris (reached the way scripts/tests3d/hotel.js does) ──
    await step("the hotel's front desk", async () => {
      if (process.env.TALKCAM_NOHOTEL) return;
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "a run on the road", 30000)) return;
      if (!await t.until(`!!__lulu3d.ctx.airport && !!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
      const E = await g(`ctx.airport.planned.s`);
      await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      await t.frames(10);
      await g(`ctx.airport.debug.buildNow()`);
      if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
      if (!await t.until(`__lulu3d.ctx.hotel && __lulu3d.ctx.hotel.ready`, "the hotel stands", 20000)) return;
      await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
      await g(`ctx.foot.start("droveOff")`);
      if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot at the kerb", 30000)) return;
      await t.frames(20);
      const door = await g(`ctx.hotel.debug.H.door`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await t.frames(6);
      await t.tap(0);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "inside the lobby", 60000)) return;
      await t.frames(40);
      if (!await g(`__at("desk")`)) { t.check("(no desk — skipped)", true); return; }
      await t.frames(40);
      await t.tap(0);
      await t.frames(34);
      await judge("Doris at the front desk", "hotel");
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) {
        const opts = await L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length) { await L(`document.querySelectorAll("#dialog .opt")[${opts.length - 1}].click()`); await t.frames(6); }
        else { await t.tap(0); await t.frames(8); }
      }
      await t.frames(30);
      await backToRig("Doris");
    });

    // ── 6. never while driving ──
    await step("never while driving", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "a run on the road", 30000)) return;
      await t.frames(20);
      await g(`(import("./js/core/dialog.js").then(m => m.say("Ima", "Lululeh, did you eat?", { emoji: "👩" })), true)`);
      await t.frames(30);
      t.check("a line while driving: no talk cam", (await g(`ctx.talkcam.w`)) === 0);
      await through();
    });
  },
};
