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
    t.check("📺 the TV is on as she walks in (Dina's watching it)", await g(`(() => { const u = ${R}.data.usables.find(x => x.id === "tv"); return !!u && u.state === 1 && ${R}.data.tvScreen.material.name !== "tvOff" && ${R}.data.tvScreen.material.emissiveIntensity > 0; })()`));
    t.check("…no doorbell trick at home", !ids.includes("bell"));
    // (the wall phone is set dressing you can pick up since ci/homedress — at home it's no TRICK: nobody comes to see who's
    //  calling. Use it: nobody in the house says a word or takes a step.)
    if (ids.includes("phone")) {
      const ppl = `${R}.people.filter(q => q.p && q.p.obj).map(q => q.p.obj.position.x.toFixed(2) + "," + q.p.obj.position.z.toFixed(2)).join(" ")`;
      await t.frames(90);      // (Ima's hello as she walks in is said first)
      const before = await g(ppl);
      await g(`(() => { const rt = ${R}, heads = rt.people.map(q => q.p && q.p.obj); rt.__said = []; const b = rt.bubble; rt.bubble = function (text, at, ...a) { if (heads.includes(at)) rt.__said.push(String(text)); return b.call(this, text, at, ...a); }; ctx.usables.use(rt, rt.data.usables.find(x => x.id === "phone")); return true; })()`);
      await t.frames(60);
      const said = await g(`${R}.__said`), after = await g(ppl);
      t.check("…no phone trick at home: she picks it up, nobody comes to see who's calling", said.length === 0 && after === before, JSON.stringify({ said, before, after }));
    }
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
