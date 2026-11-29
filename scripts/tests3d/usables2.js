// ✋ Everything usable — Ima's house too (decor/house.js → homes' mapping; ci/safes stage 4): the couch, the fridge, the
// TV, the lamp, the tap are usable at home; she's at home, so nobody hears and nobody runs to the door; nothing pays.
module.exports = {
  name: "usables2",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,phone,usables",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "footRun", 5000)) return;
    await t.frames(20);
    const door = await g(`ctx.decor.debug.spotAt("door")`);
    await g(`(ctx.foot.pos.set(${door.x}, 0.05, ${door.z}), ctx.foot.obj.position.copy(ctx.foot.pos), true)`);
    await t.frames(3);
    if (!await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000)) return;
    await t.frames(2);
    await t.tap(0);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside", 8000)) return;
    const R = `window.__interiors.room`;
    const ids = await g(`(${R}.data.usables || []).map(u => u.id)`);
    t.check("Ima's house: the couch, the fridge, the TV, the tap… are usable", ["couch1", "fridge", "tv", "tap"].every(i => ids.includes(i)), JSON.stringify(ids));
    t.check("…no doorbell / phone tricks at home", !ids.includes("bell") && !ids.includes("phone"));
    const c0 = await g(`ctx.G.coins`);
    await g(`(() => { const rt = ${R}; const u = rt.data.usables.find(x => x.id === "fridge"); ctx.usables.use(rt, u); return true; })()`);
    await t.frames(20);
    t.check("🧊 her fridge opens", await g(`${R}.data.usables.find(x => x.id === "fridge").state === 1`));
    await g(`(() => { const rt = ${R}; const u = rt.data.usables.find(x => x.id === "couch1"); ctx.usables.use(rt, u); return true; })()`);
    await t.frames(10);
    t.check("🛋️ she sits on the family couch", await g(`!!${R}.data.sitting && ${R}.luluPose.sit`));
    await g(`(ctx.usables.standUp(${R}), true)`);
    t.check("…nothing paid", (await g(`ctx.G.coins`)) === c0);
  },
};
