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
  query: `&enable=usables,homes,town,law,foot,interiors,storefronts,shops` + (BEFORE ? "&talkcam=0" : ""),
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
      return { w: +T.w.toFixed(3), kind: T.kind, out, yb: +yb.toFixed(2), inView, blocked, pos: cam.position.toArray().map(v => +v.toFixed(2)) };
    })()`;
    await L(`import("three").then(m => (window.__THREE = m, 1))`);

    t.check("the talk cam is there (ctx.talkcam)", !!(await g(`!!ctx.talkcam`)));
    if (SHOTS) await g(`(ctx.talkcam.debug.on = true)`);

    // ── a room: the bar's bartender ──
    await step("a room: the bar", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a run is on the road", 30000);
      await g(`(window.__it = { go(id) { return ctx.interiors[id].enter({ exit: () => L3.setState("playing") }); },
        at(id) { const r = window.__interiors.room, h = r.hots.find(h => h.id === id); const who = h.who && r.byId[h.who], x = who ? who.p.obj.position.x : h.x, z = who ? who.p.obj.position.z : h.z;
          const o = r.lulu.obj; o.position.x = x; o.position.z = z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32); o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); return true; } }, true)`);
      await g(`__it.go("bar")`);
      if (!await t.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "the bar loads", 60000)) return;
      await t.frames(20);
      await g(`__it.at("bartender")`);
      await t.frames(40);
      await toLine();
      // (a fresh line on a fresh talk: close + reopen one so the ease starts from the rig)
      await g(`(import("./js/core/dialog.js").then(m => m.closeDialog()), true)`); await t.frames(40);
      await g(`(import("./js/core/dialog.js").then(m => { const r = window.__interiors.room; r.talker = r.byId.bartender || r.people[0]; m.say("Sol", "Seltzer. On the house. Don't tell the regulars."); }), true)`);
      await t.frames(4);
      const mid = await g(FRAME);
      await t.frames(26);
      const f = await g(FRAME);
      t.check("bar: a line → the camera eases in (part-way after 4 frames, on after 30)", BEFORE || (mid.w > 0.02 && mid.w < 0.9 && f.w > 0.98), `mid ${mid.w} → ${f.w} (${f.kind})`);
      t.check("bar: a two-shot", BEFORE || f.kind === "two", JSON.stringify(f));
      t.check("bar: both heads in the view, above the box", BEFORE || f.inView, JSON.stringify(f.out) + " box " + f.yb);
      t.check("bar: no wall / furniture between the lens and a face", BEFORE || f.blocked.length === 0, f.blocked.join(", "));
      t.check("bar: she's solid", !(await g(`window.__interiors.room.lulu.obj.userData.fadedNow`)));
      await shot("bar");
      // through the lines; then back to the rig's own pose
      for (let i = 0; i < 14 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); }
      await t.frames(30);
      const back = await g(`({ w: ctx.talkcam.w, on: ctx.talkcam.on })`);
      t.check("bar: the dialogue ends → back to the play camera (weight 0)", back.w === 0 && !back.on, JSON.stringify(back));
      // the player's stick lets go of it
      await g(`__it.at("bartender")`); await t.frames(30);
      await t.tap(0); await t.frames(30);
      const on1 = await g(`ctx.talkcam.w`);
      // (the fake controller's right stick)
      await L(`(__pad.axes[2] = 1, 1)`); await t.frames(4); await L(`(__pad.axes[2] = 0, 1)`);
      await t.frames(16);
      const c = await g(`({ w: ctx.talkcam.w, cancelled: ctx.talkcam.cancelled })`);
      t.check("bar: the player's look lets go of the talk cam", BEFORE || (on1 > 0.9 && c.w < 0.05 && c.cancelled), `${on1} → ${JSON.stringify(c)}`);
      for (let i = 0; i < 14 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(8); }
      await t.frames(20);
    });
  },
};
