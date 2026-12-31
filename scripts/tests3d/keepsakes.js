// 🧺 WHAT SHE BROUGHT HOME (features/keepsakes): whoever has nothing to remember sees nothing and asks for not one file more · whoever has: the cart by the door (✋ it squeaks and comes back), the lamp on her car, the coat in its seat
// (✋ on: hers, in the closet, the seat is empty for good) · whoever needs the seat gets it · Shabbos: no ✋ · another home · Dina's mode · nothing said, nothing paid
const STUB = `(() => { const c = __lulu3d.ctx, d = c.storyDoor || (c.storyDoor = {}); d.ended = () => window.__end || null; return true; })()`;
module.exports = {
  name: "keepsakes", viewport: { width: 844, height: 390 }, query: "&enable=keepsakes,clothes,foot,town,world,atmos,openworld,roadevents,realestate,interiors", save2d: { totalCoins: 60000 },
  async run(t) {
    const g = t.game, K = "ctx.keepsakes.debug", D = `${K}.part(0).debug.D`, up = (process.env.SMOKE3D_VIEW || "").startsWith("3") ? "U" : "", shot = n => t.shot(n + up);
    const U = (c, w, ms) => t.until(`(() => { const ctx = __lulu3d.ctx; return !!(${c}); })()`, w, ms), asked = [], own = u => /keepsakes\/(?!index)|fivemin\/|athome\/|lulu\/mustard|storymode/.test(u) && !/fivemin\/(door|switch)\.js/.test(u);
    t.page.on("request", r => asked.push(r.url()));
    await t.L(STUB); await g(`L3.setState("title")`); await t.frames(10); await t.click(/PLAY/); if (!await U(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`); await t.frames(120);
    const all = await t.L(`performance.getEntriesByType("resource").map(e => e.name)`), none = [...all, ...asked].filter(own);
    t.check(`nothing to remember: not one file more is asked for (of ${all.length + asked.length})`, all.length > 20 && !none.length, none.slice(0, 5).join(" "));
    t.check("…and nothing stands there", !await g(`!!(ctx.scene.getObjectByName("KeepCart") || ctx.scene.getObjectByName("KeepLamp") || ctx.scene.getObjectByName("KeepSeat"))`) && await g(`!${K}.B.coming`));

    // ── she has ──
    const before = await g(`[L3.wallet.coins, document.querySelectorAll(".toast, .banner, .day-chip").length]`);
    await t.L(`(window.__end = { how: "them", at: 1 }, true)`); await g(`(L3.emit("story:ended", window.__end), true)`);
    if (!await U(`ctx.keepsakes.debug.part(0) && ${D}.ok && ${D}.cart.obj.visible && ${D}.at`, "the cart stands there", 60000)) return; await t.frames(20);
    const put = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, F.pos.y, ${z}); F.lulu.obj.position.x = ${x}; F.lulu.obj.position.z = ${z}; F.vel.set(0, 0, 0); if (${h} != null) { F.lulu.obj.rotation.y = ${h}; ctx.cam.free.yaw = ${h}; } return true; })()`), label = () => g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : null; })()`);
    const at = await g(`(({ x, z, y, ry }) => ({ x, z, y, ry }))(${D}.at)`), out = await g(`ctx.home.park.h`);
    const lookAt = async (x, z, dist, turn = 0) => { const h = out + Math.PI + turn; await put(x - Math.sin(h) * dist, z - Math.cos(h) * dist, h); await t.frames(30); };
    await lookAt(at.x, at.z, 1.2); await shot("cart"); t.check("✋ PUSH IT", /PUSH IT/.test(await label() || ""), String(await label()));
    const n0 = await g(`${K}.part(0).debug.P.SQ.n`); await t.key("e"); await t.frames(3); const far = []; for (let i = 0; i < 24; i++) { far.push(await g(`Math.hypot(${D}.cart.obj.position.x - ${at.x}, ${D}.cart.obj.position.z - ${at.z})`)); if (i === 8) await shot("pushed"); await t.frames(5); }
    t.check(`it rolls off a step and comes back by itself (${Math.max(...far).toFixed(2)} m, then ${far[23].toFixed(2)})`, Math.max(...far) > 0.5 && far[23] < 0.01); t.check("squeak, squeak", await g(`${K}.part(0).debug.P.SQ.n`) - n0 === 4);
    await put(at.x, at.z + 0.01); await t.frames(20); t.check("she doesn't stand inside it", await g(`Math.hypot(ctx.foot.pos.x - ${at.x}, ctx.foot.pos.z - ${at.z})`) > 0.3);

    // ── the car ──
    const CAR = `(o => { for (; o; o = o.parent) if (o === ctx.foot.debug.F.car.stub.obj) return true; return false; })`, car = await g(`ctx.foot.parkedCar`), side = [car.x - Math.cos(car.h) * 1.9 - Math.sin(car.h) * 0.15, car.z + Math.sin(car.h) * 1.9 - Math.cos(car.h) * 0.15], inward = car.h + Math.PI / 2;
    t.check("the little lamp hangs on the front of her car, lit", await g(`${D}.lamp.how === "them" && ${D}.lamp.visible && ${CAR}(${D}.lamp)`)); t.check("the coat is belted into the passenger seat", await g(`${CAR}(${D}.coat)`));
    await put(...side, inward); await t.frames(30); await shot("seat"); t.check("✋ PUT ON THE COAT, not the car", /COAT/.test(await label() || ""), String(await label()) + JSON.stringify(await g(`[${K}.part(0).debug.door(), ctx.foot.pos, ctx.foot.parkedCar, ${D}.holy, ctx.state]`)));
    // Shabbos
    await g(`(${D}.rest = true, true)`); await t.frames(30); const quiet = await label(); await put(at.x + Math.sin(out) * 1.1, at.z + Math.cos(out) * 1.1); await t.frames(5); t.check("Shabbos: nobody takes a coat out of a car or pushes a cart", !/COAT/.test(quiet || "") && !/PUSH/.test(await label() || ""), String([quiet, await label()])); await g(`(${D}.rest = false, true)`);
    // on it goes
    await put(...side, inward); await t.frames(30); await t.key("e"); if (!await U(`ctx.clothes.owns("st_coat")`, "she puts it on", 10000)) return; await U(`!ctx.foot.obj.userData.doll || ctx.foot.obj.userData.doll.look.parts.some(p => p[0] === "mustard")`, "it's on her", 20000); await t.frames(20); await shot("on");
    t.check("it's hers, she wears it, and the seat is empty", await g(`ctx.clothes.current().outer === "st_coat" && !${D}.coat.parent && ${K}.S.coat === 1`)); t.check("…others see a coat they know", await g(`/lk_coat/.test(ctx.clothes.encode(ctx.clothes.current())) && ctx.clothes.decode(ctx.clothes.encode(ctx.clothes.current())).outer === "st_coat"`));
    await g(`(ctx.clothes.wear({}), true)`); await t.frames(40); t.check("she takes it off: it stays in her closet, not in the car", await g(`ctx.clothes.owned.includes("st_coat") && !${D}.coat.parent`)); t.check("the lamp stays", await g(`${D}.lamp.visible && !!${D}.lamp.parent`));
    const after = await g(`[L3.wallet.coins, document.querySelectorAll(".toast, .banner, .day-chip").length]`); t.check("nothing was paid and nobody announced it", after[0] === before[0] && after[1] <= before[1], JSON.stringify([before, after]));
    // the other way round
    await t.L(`(window.__end = { how: "lulu", at: 1 }, true)`); await t.frames(30); t.check("the other lamp for the other way", await g(`${D}.lamp.how === "lulu" && !!${D}.lamp.parent`)); const f = [car.x + Math.sin(car.h) * 4.2, car.z + Math.cos(car.h) * 4.2]; await put(...f, car.h + Math.PI); await t.frames(30); await shot("lamp");
    // at the wheel: both are on the car she drives, in whatever paint; whoever needs the seat gets it, and the coat is back when they're gone
    await g(`(${K}.S.coat = 0, ctx.clothes.debug.S.owned = ctx.clothes.debug.S.owned.filter(i => i !== "st_coat"), true)`); await put(car.x + Math.cos(car.h) * 1.7, car.z - Math.sin(car.h) * 1.7, car.h - Math.PI / 2); await t.frames(20); await t.key("e"); if (!await U(`ctx.state === "playing" && !(ctx.foot && ctx.foot.active)`, "at the wheel", 30000)) return; await t.frames(40); await shot("drive");
    t.check("driving: the lamp is on it, the coat rides along", await g(`${D}.lamp.parent === ctx.car.anchors.front && ctx.car.attached.passenger === ${D}.coat && ${D}.coat.parent === ctx.car.anchors.passenger`));
    await t.L(`import("three").then(T => { window.__who = new T.Group(); __lulu3d.ctx.car.attach("passenger", window.__who); return true; })`); await t.frames(30); t.check("somebody needs the seat: it's theirs", await g(`ctx.car.attached.passenger === window.__who && !${D}.coat.parent`)); await g(`(ctx.car.attach("passenger", null), true)`); await t.frames(30); t.check("…and the coat is back when they're gone", await g(`ctx.car.attached.passenger === ${D}.coat`));
    await g(`(ctx.car.setSkin("gold"), true)`); await t.frames(30); t.check("another paint: still there", await g(`${D}.lamp.parent === ctx.car.anchors.front && ${D}.coat.parent === ctx.car.anchors.passenger`));
    // Dina's mode has nothing new
    await g(`(window.__m = ctx.G.mode, ctx.G.mode = "dina", true)`); await t.frames(30); t.check("Dina's mode: nothing", await g(`!${D}.lamp.visible && !${D}.cart.obj.visible`)); await g(`(ctx.G.mode = window.__m, true)`); await t.frames(30);
    // ── a home of her own, where her days start ──
    const rec = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return r.id; return null; })()`); if (!rec) { t.check("a house to buy", false); return; }
    await g(`(ctx.home.setStartAt(ctx.realestate.debug.startAtFor(ctx.realestate.homes().find(h => h.id === ${JSON.stringify(rec)}))), L3.setState("title"), true)`); await t.frames(10); await t.click(/PLAY/); if (!await U(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot at her own house", 60000)) return;
    const there = await U(`${D}.cart.obj.visible && /^h:/.test(${D}.key)`, "the cart is by that door", 20000), a2 = await g(`(() => { const d = ctx.home.startAt.door, a = ${D}.at; return { d: Math.hypot(a.x - d.x, a.z - d.z), x: a.x, z: a.z, y: a.y, wall: a.wall }; })()`); t.check(`another home: it leans by that front door (${a2.d.toFixed(1)} m from it)`, there && a2.d < 5, JSON.stringify(a2)); await put(a2.x - Math.sin(a2.wall) * 2.2, a2.z - Math.cos(a2.wall) * 2.2, a2.wall); await t.frames(30); await shot("own");
  },
};
