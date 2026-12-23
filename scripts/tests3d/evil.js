module.exports = {
  name: "evil",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=evil,interiors,town,foot,world,places,realestate,homes,react,phone,storefronts,pins,law,connect",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.evil.debug";
    await t.click(/PLAY/);
    t.check("in the world", await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000));
    await t.frames(60);
    await g(`(${D}.EV.force.holy = false, 1)`);
    console.log("fronts", JSON.stringify(await g(`${D}.front.free().map(f => [f.id, f.name, Math.round(f.door.x), Math.round(f.door.z), f.list])`)), await g(`ctx.town.def.id + " " + ctx.state`));
    const go = async (u, d, f) => { await g(`(() => { const F = ${D}.front, f = ${f || "F.nextFront()"}, q = F.at(f, ${u}, ${d}), p = ctx.foot.pos; p.set(q.x, 0.05, q.z); ctx.foot.obj.position.copy(p); ctx.foot.obj.rotation.y = Math.atan2(-f.nx, -f.nz); if (ctx.cam.free) ctx.cam.free.yaw = Math.atan2(-f.nx, -f.nz); return 1; })()`); await t.frames(60); };
    await go(1.0, 3.6); await t.shot("gesheft");
    for (const id of ["cure", "holes", "loans"]) await g(`(() => { const f = ${D}.front.nextFront(); ctx.evil.open("${id}", f.id); ${D}.S.runs["${id}"].greed = 3; return 1; })()`);
    await t.frames(30);
    for (const id of ["cure", "holes", "loans"]) { await g(`(${D}.S.runs.${id}.visit = 1, ${D}.S.runs.${id}.heat = 20, 1)`); await go(0, 7, `F.frontOf("${id}")`); await t.shot("front-" + id); }
  },
};
