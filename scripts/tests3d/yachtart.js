// 🖼️ THE YACHT × THE GALLERY (ci/yacht + ci/gallery): the saloon is one of the places she can hang what she bought (ctx.art.addPlace), our own
// pictures make room, a ship that's gone sends it all to her storage. On a version without features/gallery only the first check runs.
module.exports = {
  name: "yachtart", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors,yacht,highlife,gallery,together,realestate,decor",
  save2d: { totalCoins: 900000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, Y = "ctx.yacht.debug", D = "ctx.art.debug", HG = D + ".HG", RT = HG + ".rt";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), ${Y}.FORCE.holy = false, Object.assign(${Y}.S, { own: 0, name: "Gefilte Ship", duck: 1 }), true)`);
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && __lulu3d.${Y}.B.ship`, "her ship at the berth", 40000)) return;
    const inn = async () => { await g(`(${Y}.enter(), true)`); const ok = await t.until(`__lulu3d.${Y}.HERE.rt && __lulu3d.${Y}.HERE.rt.ready && __lulu3d.ctx.state === "interior"`, "in the saloon", 30000); await t.frames(20); return ok; };
    const out = async () => { await g(`(${Y}.HERE.rt.leave(), 1)`); await t.until(`__lulu3d.ctx.state === "footRun"`, "on deck", 20000); }, ours = () => g(`${Y}.HERE.rt.data.pics.filter(p => p.meshes.some(m => m.visible)).length`);
    if (!await inn()) return; t.check("with no art of hers, the ship's own three pictures hang", await ours() === 3); if (!(await g(`!!(ctx.art && ctx.art.addPlace)`))) return; await out();
    t.check("the yacht is one of her places", (await g(`JSON.stringify(ctx.art.places())`)).includes("yacht:saloon"));
    await g(`(${D}.Own.take("rects", 50), ${D}.Own.take("goose", 50), ${D}.Own.take("carrot1", 50), ${D}.S.own.forEach(o => o.van = 0), 1)`);
    if (!await inn()) return; t.check("the gallery knows the room, the parcel waits, our pictures made room", await g(`${HG}.place && ${HG}.place.key === "yacht:saloon" && !!${HG}.crate`) && await ours() === 0);
    await g(`(${D}.Hang.carry(${RT}, ${D}.S.own.find(o => o.id === "carrot1")), 1)`); await g(`(${RT}.lulu.obj.position.set(-2.9, 0, -0.6), ${RT}.lulu.obj.rotation.y = 0, ctx.cam.free.yaw = 0, ctx.cam.free.pitch = 0.14, ${RT}.vel.set(0, 0, 0), 1)`); await t.frames(12);
    t.check("the wall by the arch takes it", await g(`!!${HG}.carry.spot`), await g(`${HG}.carry.why`)); await t.tap(0); await t.until(`document.querySelector("#artBar").classList.contains("on")`, "the lens squares up", 20000); await t.frames(14); await t.shot("square"); await t.tap(0); await t.until(`!__lulu3d.${HG}.carry`, "hung", 20000); await t.frames(12); await t.shot("hung");
    t.check("it hangs, and ours stay down", (await g(`ctx.art.at("yacht:saloon").length`)) === 1 && await ours() === 0);
    await out(); await inn(); t.check("still there the next time", await g(`!!${HG}.set && ${HG}.set.items.length === 1`)); await out();
    await g(`(${Y}.letGo(), ${D}.Own.sweep(), 1)`); t.check("the ship is sold: all three are still hers, in storage", await g(`${D}.S.own.length === 3 && ${D}.S.own.every(o => !o.k)`));
    t.check("nothing threw", !(await g(`${Y}.err() || ${D}.err()`)), await g(`${Y}.err() || ${D}.err()`));
  },
};
