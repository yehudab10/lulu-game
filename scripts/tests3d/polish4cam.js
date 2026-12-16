// ✨ POLISH 4 — job 1 (ci/polish4): THE ROOM CAMERA AND WHAT'S NEAR THE LENS / BEHIND THE PAIR.
//  (1) NEARFADE (features/interiors/engine.js): a furniture piece that fills a share of the picture right at the lens fades
//      whole — at her shelf at Ima's, swung round, the open door + the wardrobe's corner filled a sideways phone (purpose
//      picture r2). Never Lulu, never a piece she stands at.
//  (2) TALKBG (core/talkcam.js): the room two-shot doesn't pick a bearing with a narrow tall thing (the dorm's closet) or a
//      bystander just behind a head (purpose pictures pb / pc).
//  POLISH4_PICS=1 → before | after pictures of both (the same frame: the switch is flipped live) → smoke-shots/3d-polish4cam-*
//  POLISH4_SHEET=<seed> → 12 room shots drawn at random (seeded), each upright + sideways, NEARFADE off | on.
const P = require("./purpose3pics.js");
module.exports = {
  name: "polish4cam",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: P.query,
  save2d: P.save2d,
  save3d: P.save3d,
  async run(t) {
    const g = c => t.game(c);
    const R = `window.__interiors.room`, D = `ctx.abroad.debug`, CD = `ctx.purpose.debug.CASE`;
    const PICS = !!process.env.POLISH4_PICS, SHEET = process.env.POLISH4_SHEET;
    const NF = on => t.L(`import("./js/features/interiors/engine.js").then(m => { m.NEARFADE.on = ${on}; return true; })`);
    const inRoom = (id, label) => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, label, 60000);
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const leave = async () => { await closeAll(); await g(`(${R} && ${R}.finishLeave ? (${R}.opts.exit = () => {}, ${R}.finishLeave()) : 0, true)`); await t.frames(10); };
    const enter = async id => { await g(`(Promise.resolve(ctx.interiors.${id}.warm ? ctx.interiors.${id}.warm() : 0).then(() => ctx.interiors.${id}.enter({ exit: () => {} })), true)`); return inRoom(id, id).catch(() => false); };
    const size = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); };
    const hold = (x, z, ry, yaw, n) => g(`(() => { const rt = ${R}, o = rt.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry}; ctx.cam.free.yaw = ${yaw}; return true; })()`).then(async () => { for (let i = 0; i < n; i++) { await g(`(ctx.cam.free.yaw = ${yaw}, true)`); await t.frames(2); } });

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(${D}.passport(), true)`);

    // ── (1) at her shelf at Ima's, the lens swung round to the door (purpose r2) ──
    await g(`(${D}.setRegion("us"), true)`);
    if (await enter("luluHome")) {
      await t.frames(60);
      for (const [w, h] of [[844, 390], [390, 844]]) {
        await size(w, h);
        await hold(6.7, -0.88, -Math.PI / 2, -1.156, 24);
        const near = await g(`${R}.nearDebug()`);
        t.check(`${w}×${h}: at her shelf, swung round to the door — a piece at the lens fades`, near.length >= 1, JSON.stringify(near));
        t.check(`${w}×${h}: …she stays solid`, await g(`${R}.selfA`) === 1 && await g(`${R}.lulu.obj.visible`));
        t.check(`${w}×${h}: …nothing it fades is within ${0.4} m of her`, await g(`(() => { const rt = ${R}, L = rt.lulu.obj.position; return rt.nearDebug().every(p => { const [a, b] = p.box; const dx = Math.max(a[0] - L.x, 0, L.x - b[0]), dz = Math.max(a[2] - L.z, 0, L.z - b[2]); return Math.hypot(dx, dz) >= 0.4; }); })()`));
        if (PICS) { await NF(false); await t.frames(16); await t.shot(`r2-before-${w}x${h}`); await NF(true); await t.frames(16); await t.shot(`r2-after-${w}x${h}`); }
        // a step away from the door the lens is clear: nothing fades
        await hold(4.2, -0.6, Math.PI, Math.PI, 24);
        t.check(`${w}×${h}: looking into the room from its middle, nothing near the lens fades`, (await g(`${R}.nearDebug()`)).length === 0, JSON.stringify(await g(`${R}.nearDebug()`)));
      }
      await NF(false); await t.frames(8);
      t.check("NEARFADE off: every faded piece is back", await g(`(() => { const rt = ${R}; return !rt.faded || [...rt.faded.keys()].every(o => o.visible); })()`));
      await NF(true);
      await leave();
    }

    // ── (2) the dorm two-shot with Bracha (purpose pb / pc) ──
    await size(390, 844);
    await g(`(${D}.setRegion("us"), ${CD}.reset(), ctx.purpose.debug.ERRANDS.reset(), ${CD}.set("hand", 4, []), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("react:choice", { id: "askPackage", key: "yes" }), true))`);
    await g(`(${D}.setRegion("il"), ${CD}.set("room"), true)`);
    if (await enter("semDorm")) {
      await t.frames(40);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "pcase"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
      await t.frames(330);
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return false; };
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semBracha"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.6); rt.use(h); return true; })()`);
      await t.until(`!!(__lulu3d.ctx.dialogOpen)`, "Bracha asks", 20000);
      await g(`(ctx.talkcam.debug.on = true, true)`);
      const shotPair = async tag => {
        for (const [w, h] of [[390, 844], [844, 390]]) {
          await size(w, h);
          for (const on of PICS ? [false, true] : [true]) {
            await g(`(ctx.talkcam.TALKBG.on = ${on}, ctx.talkcam.repick(), true)`); await t.frames(40);
            if (on) {
              t.check(`${tag} ${w}×${h}: the two-shot is on`, await g(`ctx.talkcam.w`) > 0.9);
              const bg = await g(`ctx.talkcam.bgNow()`), TB = await g(`ctx.talkcam.TALKBG`);
              t.check(`${tag} ${w}×${h}: nothing tall just behind a head (at most a bystander)`, bg != null && bg < TB.cost, String(bg) + " " + JSON.stringify(await g(`ctx.talkcam.debug.last`)));
            }
            if (PICS) await t.shot(`${tag}-${on ? "after" : "before"}-${w}x${h}`);
          }
        }
        await size(390, 844);
      };
      await shotPair("pb");
      if (PICS) {
        await pickOpt(/From your mother/);
        await t.until(`!!(__lulu3d.ctx.dialogOpen)`, "her line", 20000); await t.frames(70);
        await shotPair("pc");
      }
      await g(`(ctx.talkcam.TALKBG.on = true, true)`);
      await leave();
    }

    // ── POLISH4_SHEET=<seed>: 12 room shots at random, NEARFADE off | on ──
    // ── POLISH4_ENTRY=1: the REAL first frames walking in (no turning, no placing) — city hall and the seminary dorm ──
    if (process.env.POLISH4_ENTRY) {
      for (const [id, reg] of [["cityhall", "us"], ["semDorm", "il"]]) for (const [w, h] of [[390, 844], [844, 390]]) {
        await size(w, h);
        await g(`(${D}.setRegion(${JSON.stringify(reg)}), true)`);
        if (!await g(`!!(ctx.interiors.${id})`) || !await enter(id)) { t.check(`entry ${id}: entered`, false); continue; }
        await t.frames(4); await t.shot(`entry-${id}-first-${w}x${h}`);
        await t.frames(90); await t.shot(`entry-${id}-later-${w}x${h}`);
        await leave();
      }
    }
    if (SHEET) {
      let a = (+SHEET || 1) >>> 0;
      const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
      const ROOMS = [["luluHome", "us"], ["bar", "us"], ["shopsPizza", "us"], ["casino", "us"], ["hospital", "us"], ["cityhall", "us"], ["bank", "us"], ["hotelLobby", "us"], ["semDorm", "il"], ["semMain", "il"], ["shul", "us"]];
      const rows = [];
      for (let i = 0; i < 12; i++) {
        const [id, reg] = ROOMS[Math.floor(rnd() * ROOMS.length)];
        const u = rnd(), v = rnd(), yaw = rnd() * Math.PI * 2 - Math.PI;
        await g(`(${D}.setRegion(${JSON.stringify(reg)}), true)`);
        if (!await g(`!!(ctx.interiors.${id})`) || !await enter(id)) { t.check(`sheet #${i} ${id}: entered`, false); continue; }
        await t.frames(40);
        const at = await g(`(() => { const rt = ${R}, B = rt.bounds, cols = rt.cols.filter(c => c.on !== false); for (let k = 0; k < 40; k++) { const x = B.x0 + 0.6 + (B.x1 - B.x0 - 1.2) * ((${u} + k * 0.618) % 1), z = B.z0 + 0.6 + (B.z1 - B.z0 - 1.2) * ((${v} + k * 0.382) % 1); if (!cols.some(c => x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3)) return { x: +x.toFixed(2), z: +z.toFixed(2) }; } return { x: (B.x0 + B.x1) / 2, z: (B.z0 + B.z1) / 2 }; })()`);
        for (const [w, h] of [[390, 844], [844, 390]]) {
          await size(w, h);
          // (after first, then the switch flipped and the same moment shot again: only the fade differs)
          await NF(true); await hold(at.x, at.z, yaw, yaw, 20);
          rows.push({ i, id, w, near: await g(`${R}.nearDebug()`), self: await g(`${R}.selfA`) });
          t.check(`sheet #${i} ${id} ${w}×${h}: she stays solid`, await g(`${R}.selfA`) === 1);
          await t.shot(`sheet${SHEET}-${String(i).padStart(2, "0")}-${id}-after-${w}x${h}`);
          await NF(false); for (let k = 0; k < 7; k++) { await g(`(ctx.cam.free.yaw = ${yaw}, true)`); await t.frames(2); }
          await t.shot(`sheet${SHEET}-${String(i).padStart(2, "0")}-${id}-before-${w}x${h}`);
        }
        await NF(true);
        await size(390, 844);
        await leave();
      }
      console.log("SHEET", JSON.stringify(rows));
    }
  },
};
