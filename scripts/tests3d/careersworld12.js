// 💼 CAREERS OUT IN THE WORLD, part 12 (ci/careers-world): 🕳️🪧 THE ADVISOR'S MARKS ON THE TOWN (careers/advtown.js) —
//   • Midwood has three potholes out on its streets (near lane, by the welcome sign / the courthouse / the precinct)
//   • the briefing asks WHICH POTHOLE (the open ones) and THE WELCOME SIGN'S SMALL LINE (roles/advisor.js › town)
//   • her pothole: cones + a ROAD WORK sawhorse today, a fresh patch once the crew's been (FIX_H ÷ the town's road crews,
//     ctx.policy.of(town, "roads")); her line: a board in the welcome sign's flower bed. Kept in her save (rules.js › advx).
// --shots: the pothole in works; the patch; the welcome sign's board.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersworld12",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, AT = `ctx.careers.debug.advtown`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; m.closeDialog(); return { txt: 1 }; })`);
    };
    const opts = async (max = 80) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(16); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    // her on foot, `back` m from (x, z) on the far side from the road's middle… simply: stand there, face the point
    // (on the pavement on the hole's side of the street, a few metres back along it, turned to the hole — foot's camera sits
    //  along +(sin h, cos h) behind her, so she looks the other way)
    const look = async (x, z, back = 5) => { await g(`(() => { const F = ctx.foot.debug.F, rd = ctx.world.road, n = rd.nearest(${x}, ${z}, ctx.car.s, {}), p = rd.point(n.s - ${back}, (Math.sign(n.d) || 1) * 6.5, {}); F.pos.set(p.x, 0.05, p.z); F.h = F.camYaw = Math.atan2(p.x - ${x}, p.z - ${z}); F.lulu.obj.rotation.y = F.h; F.phase = "walk"; return true; })()`); await t.frames(30); };

    // (pictures: the main camera aimed from (cx, cy, cz) at (x, y, z) for a moment — test only, a prerender hook)
    const aim = (c, p) => t.L(`import("./js/core/ctx.js").then(m => { if (!window.__aimOn) { window.__aimOn = true; m.hook("prerender", (dt, cam) => { const A = window.__aim; if (A && cam) { cam.position.set(A.c[0], A.c[1], A.c[2]); cam.lookAt(A.p[0], A.p[1], A.p[2]); } }, 999); } window.__aim = ${c ? JSON.stringify({ c, p }) : "null"}; return true; })`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.SWITCH.advisor = true, ${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    await t.until(`!!(__lulu3d.ctx.careers.debug.advtown.ADV.group)`, "the town's potholes are out", 10000);

    await step("holes", async () => {
      const h = await g(`(() => { const G = ${AT}.ADV.group, rd = ctx.world.road; return G.children.filter(c => /^AdvHole:/.test(c.name)).map(c => { const n = rd.nearest(c.position.x, c.position.z, ctx.car.s, {}); return { id: c.name.slice(8), st: c.userData.state, d: +Math.abs(n.d).toFixed(1) }; }); })()`);
      t.check(`Midwood's three potholes, out in the near lane (${JSON.stringify(h)})`, h.length === 3 && h.every(x => x.st === "hole" && x.d > 1 && x.d < 3));
      t.check("no sign board yet", !await g(`!!${AT}.ADV.group.getObjectByName("AdvSignLine")`));
    });

    await step("briefing", async () => {
      await g(`(${D}.hire("advisor"), true)`);
      await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);
      await g(`(ctx.cityhall.enter(), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) return;
      await t.frames(20);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "secretary"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
      await pickOpt(/The briefing/);
      await pickOpt(/Start my shift/);
      await t.until(`!!__lulu3d.ctx.careers.debug.advisor.AD.cur`, "the briefing starts", 10000);
      // (this briefing's two questions are the town's: which pothole + the sign's line)
      await g(`(() => { const sh = ${D}.S().shift; sh.calls = sh.calls.slice(0, 2).map((c, i) => Object.assign({}, c, { id: ["pothole", "sign"][i] })); return true; })()`);
      const o1 = await opts();
      t.check(`WHICH POTHOLE: the three open ones (${JSON.stringify(o1)})`, o1.filter(x => /^🕳️/.test(x)).length === 3 && /Not now/.test(o1[o1.length - 1]));
      await pickOpt(/People's pothole/);
      const o2 = await opts();
      t.check(`THE WELCOME SIGN'S LINE: three lines (${JSON.stringify(o2)})`, o2.filter(x => /^🪧/.test(x)).length === 3);
      await pickOpt(/town of the People/);
      for (let i = 0; i < 40 && await g(`!!${D}.S().shift`); i++) { await advance(); await t.frames(6); }
      const x = await g(`JSON.parse(JSON.stringify(${D}.S().advx))`);
      t.check(`her picks are on her record (${JSON.stringify(x)})`, x.holes.midwood.id === "court" && x.holes.midwood.fix > x.holes.midwood.at && /People/.test(x.signs.midwood));
      t.check("…and kept by the save's cleaner", await t.L(`import("./js/features/careers/rules.js").then(m => { const S = __lulu3d.ctx.careers.debug.S(); const c = m.clean(JSON.parse(JSON.stringify(S))); return c.advx && c.advx.holes.midwood.id === "court" && /People/.test(c.advx.signs.midwood); }).catch(e => String(e))`) === true);
      for (let i = 0; i < 10 && await g(`ctx.dialogOpen`); i++) { await advance(); await t.frames(4); }
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out on the street", 30000);
    });

    await step("in town", async () => {
      await t.until(`(() => { const G = __lulu3d.ctx.careers.debug.advtown.ADV.group; const c = G && G.getObjectByName("AdvHole:court"); return !!c && c.userData.state === "works"; })()`, "her pothole has cones", 8000);
      const p = await g(`(() => { const c = ${AT}.ADV.group.getObjectByName("AdvHole:court"); return { x: c.position.x, z: c.position.z, cones: c.children.length }; })()`);
      t.check(`her pothole: cones + the ROAD WORK sawhorse (${p.cones} parts)`, p.cones >= 7);
      await look(p.x, p.z, 6);
      { const F = await g(`[ctx.foot.debug.F.pos.x, ctx.foot.debug.F.pos.z]`), dx = p.x - F[0], dz = p.z - F[1], n = Math.hypot(dx, dz) || 1; await aim([p.x - dx / n * 5.5 + dz / n * 1.2, 2.1, p.z - dz / n * 5.5 - dx / n * 1.2], [p.x, 0.25, p.z]); }
      await shots("careers-world-pothole-works");
      const sg = await g(`(() => { const s = ${AT}.ADV.group.getObjectByName("AdvSignLine"), w = ctx.town.spot("welcome"); return s ? { line: s.userData.line, d: +Math.hypot(s.position.x - w.x, s.position.z - w.z).toFixed(2), x: s.position.x, z: s.position.z, rot: w.rot } : null; })()`);
      t.check(`her line on a board in the welcome sign's flower bed (${JSON.stringify(sg)})`, !!sg && /People/.test(sg.line) && sg.d > 1 && sg.d < 2);
      if (sg) {
        await g(`(() => { const F = ctx.foot.debug.F, w = ctx.town.spot("welcome"), fx = Math.sin(w.rot), fz = Math.cos(w.rot); F.pos.set(w.x + fx * 7.5, 0.05, w.z + fz * 7.5); F.h = F.camYaw = Math.atan2(fx, fz); F.lulu.obj.rotation.y = F.h; F.phase = "walk"; return true; })()`);
        await t.frames(40);
        { const w = await g(`ctx.town.spot("welcome")`), fx = Math.sin(w.rot), fz = Math.cos(w.rot);
          await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${w.x + fx * 3.2 + fz * 2.4}, 0.05, ${w.z + fz * 3.2 - fx * 2.4}); F.h = F.camYaw = Math.atan2(${-fx}, ${-fz}); F.lulu.obj.rotation.y = F.h; return true; })()`);
          await aim([w.x + fx * 10.5, 2.4, w.z + fz * 10.5], [w.x + fx * 1.5, 1.4, w.z + fz * 1.5]); }
        await shots("careers-world-welcome-line");
      }
      // the crew's been (a real day on): a fresh patch
      await g(`(${D}.K.clock += 21 * 3600000, true)`);
      await t.until(`(() => { const G = __lulu3d.ctx.careers.debug.advtown.ADV.group; const c = G && G.getObjectByName("AdvHole:court"); return !!c && c.userData.state === "patched"; })()`, "patched", 8000);
      t.check("a day on: her pothole is a fresh patch, the other two still holes", await g(`(() => { const G = ${AT}.ADV.group; return ["ocean", "precinct"].every(id => G.getObjectByName("AdvHole:" + id).userData.state === "hole") && !!G.getObjectByName("AdvHole:court").getObjectByName("AdvPatch"); })()`));
      await look(p.x, p.z, 6);
      { const F = await g(`[ctx.foot.debug.F.pos.x, ctx.foot.debug.F.pos.z]`), dx = p.x - F[0], dz = p.z - F[1], n = Math.hypot(dx, dz) || 1; await aim([p.x - dx / n * 5.5 + dz / n * 1.2, 2.1, p.z - dz / n * 5.5 - dx / n * 1.2], [p.x, 0.25, p.z]); }
      if (SHOTS) { await t.frames(10); await t.shot("careers-world-pothole-patched-844x390"); }
      await aim(null);
      t.check("the next briefing offers only the two still open", await g(`${AT}.holeOpts(${D}.ROLES.advisor, "midwood").length === 2`));
    });
  },
};
