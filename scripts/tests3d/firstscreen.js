// 🌅 THE FIRST SCREEN AND THE FIRST CORNER (ci/polish-home, 2026-12-23), upright, by thumb, a new save:
//   • a phone's title doesn't tell her to press Enter • on the lawn one thing at a time: the thumb on WALK, no GO INSIDE, no goal line before Ima has
//     read out her list
//   • the cards in the shops' windows read left to right from the street, in every row • her own house has its street wall inside
//   • a traffic stop with her nose to a shop: the lens isn't pushed in through her windshield
module.exports = {
  name: "firstscreen", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  query: "&enable=world,town,foot,homes,earn,talk,phone,day,react,connect,useit,interiors,storefronts,decor,cinema,community,law,banter&firststart=1&randomCalls=0",
  save2d: null, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const dev = await t.L(`import("./js/input.js").then(m => { const phone = matchMedia("(hover: none) and (pointer: coarse)").matches; return { phone, device: m.input.device, play: (document.querySelector("#play") || {}).textContent || "" }; })`);
    // (the test page has a controller plugged in: that one wins over the guess "touch", and its button is shown)
    t.check("the title: PLAY without a key to press on a phone", dev.phone && dev.device !== "keyboard" && !/Enter/.test(dev.play), JSON.stringify(dev));
    await g(`(ctx.day.debug.DAY.day = -1, true)`); await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos`, "on foot at home", 60000)) return;
    await t.frames(40);
    const see = () => t.L(`({ still: __lulu3d.ctx.firstStart("still"), list: __lulu3d.ctx.firstStart("list"), prompt: __lulu3d.ctx.foot.debug.F.prompt && __lulu3d.ctx.foot.debug.F.prompt.label, hand: (document.getElementById("tx_foot_hand") || { classList: { contains() { return false; } } }).classList.contains("has"), chip: !!document.querySelector(".day-chip") })`);
    const a = await see();
    t.check("the first screen: no ✋ offered, no goal line", a.still && a.list && !a.prompt && !a.hand && !a.chip, JSON.stringify(a));
    await t.until(`!__lulu3d.ctx.firstStart("list")`, "Ima's list", 20000); await t.frames(20);
    t.check("…and the goal line once Ima has said it", await t.L(`!!document.querySelector(".day-chip")`));
    // her first corner: a missed stop sign isn't called in while she finds the pedals; two minutes later it is (the dice held at "seen")
    const D = await t.L(`import("./js/core/ctx.js").then(async m => { const C = __lulu3d.ctx, r = Math.random, chase = () => !!(C.community && C.community.debug && C.community.debug.CM && C.community.debug.CM.chase); const w0 = C.firstDrive();
      C.foot.debug.F.home.onOwnCar(); const w1 = C.firstDrive(); Math.random = () => 0; m.emit("town:stopSign", { street: "Test St" }); const a = chase(); const t0 = C.time; C.time = t0 + 130; const w2 = C.firstDrive(); m.emit("town:stopSign", { street: "Test St" }); const b = chase(); C.time = t0; Math.random = r; return { w0, w1, a, w2, b, dbg: !!(C.community && C.community.debug && C.community.debug.CM) }; })`);
    t.check("her first two minutes at the wheel: a missed stop sign isn't called in; after that it is", !D.w0 && D.w1 && !D.a && !D.w2 && D.b, JSON.stringify(D));
    const cards = await g(`(() => { const F = ctx.storefronts.debug.F, m = F.group && F.group.children.find(o => o.name === "storefronts"); if (!m) return null; const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; let ok = 0, bad = 0;
      const L = F.list.filter(f => f.facade); for (let i = 0; i + 3 < p.count; i += 4) { const x = p.getX(i), z = p.getZ(i), dx = p.getX(i + 1) - x, dz = p.getZ(i + 1) - z; let b = null, bd = 1e9; for (const f of L) { const d = Math.hypot(f.facade.x - x, f.facade.z - z); if (d < bd) { bd = d; b = f; } }
        if ((dx * b.nz - dz * b.nx) * (u.getX(i + 1) - u.getX(i)) >= 0) ok++; else bad++; } return { ok, bad }; })()`);
    t.check(`every card in a shop's window reads left to right from the street (${cards && cards.ok})`, !!cards && cards.ok > 20 && cards.bad === 0, JSON.stringify(cards));
    // a door that nobody but the walking code asks for: its room is in before she's there
    const W = await g(`(() => { const s = ctx.foot.debug.spots ? ctx.foot.debug.spots().find(x => x.room === "dent") : null, a = s && s.pos(); if (!a) return null; const k = Math.hypot(a.nx || 0, a.nz || 0) || 1; ctx.foot.pos.set(a.x + (a.nx || 0) / k * 9, 0.05, a.z + (a.nz || 0) / k * 9); return { was: ctx.interiors.dent.ready() }; })()`);
    t.check("The Dent's room isn't in before she's near, and is as she walks up", !!W && !W.was && await t.until(`__lulu3d.ctx.interiors.dent.ready()`, "the room is in", 30000), JSON.stringify(W));
    // a stop with her nose to a shop
    const S = await t.L(`(async () => { const c = __lulu3d.ctx, f = c.storefronts.debug.F.list.find(f => f.facade), x = f.facade.x + f.nx * 3.1, z = f.facade.z + f.nz * 3.1; __lulu3d.setState("playing"); c.car.place(x, z, Math.atan2(-f.nx, -f.nz));
      const [S, B, M] = await Promise.all([import("./js/features/law/scene.js"), import("./js/features/law/bust.js"), import("./js/models.js")]); await M.ensureModels(["copPerson"]); __lulu3d.setState("lawBust", { unit: null, reason: "SPEEDING" });
      const p = S.person("copPerson"), w = B.windowSpot(); p.obj.position.set(w.x, 0, w.z); c.scene.add(p.obj); B.cast.cop = p; return 1; })()`);
    await t.until(`!!document.querySelector("#dialog.open")`, "the officer talks", 20000); await t.frames(70);
    const L = await g(`(() => { const cam = ctx.camera, c = ctx.car.pos, V = cam.position.constructor, h = ctx.car.h; cam.updateMatrixWorld(); const at = (l, f, y) => new V(c.x + Math.cos(h) * l + Math.sin(h) * f, y, c.z - Math.sin(h) * l + Math.cos(h) * f).project(cam);
      const a = at(1.45, 0.15, 1.6), b = at(0.38, -0.4, 1.6); return { d: +Math.hypot(cam.position.x - c.x, cam.position.z - c.z).toFixed(1), cop: [+a.x.toFixed(2), +a.y.toFixed(2), a.z < 1], lulu: [+b.x.toFixed(2), +b.y.toFixed(2), b.z < 1] }; })()`);
    const on = p => p[2] && Math.abs(p[0]) < 0.95 && Math.abs(p[1]) < 0.95;
    t.check("a traffic stop, her nose to a shop: the lens stands back, both of them in the picture", !!S && L.d > 2.8 && on(L.cop) && on(L.lulu), JSON.stringify(L));
    await g(`(L3.setState("title"), true)`); await t.frames(10);
    await g(`(ctx.interiors.luluHome.warm(), true)`); await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "her house", 60000);
    await g(`(ctx.interiors.luluHome.enter({ exit: () => L3.setState("title") }), true)`); await t.until(`window.__interiors.room && window.__interiors.room.ready`, "inside", 60000);
    t.check("her own house has its street wall, seen from inside", await t.L(`(() => { let n = 0; window.__interiors.room.set.scene.traverse(o => { if (o.name === "FrontWall" || o.name === "WindowView") n++; }); return n; })()`) === 2);
  },
};
