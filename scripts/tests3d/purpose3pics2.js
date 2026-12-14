// 🧭 PURPOSE, stage 3b — THE PICTURES IN JERUSALEM (ci/purpose): Tzvika's stand in the shuk, his card, her suitcase in 📱
// (→ smoke-shots/3d-purpose3pics2-*.png with --shots; the looked-at ones are copied to 3d/docs/qa/purpose3-*.png).
module.exports = {
  name: "purpose3pics2",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,useit,foot,homes,unstuck,interiors,phone,perks,shops,jerusalem,purpose,airport&abroad=il&town=jerusalem",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SK = `ctx.jerusalem.debug.shuk`, PD = `ctx.purpose.debug`;
    const shots = async (name, settle = 10) => {
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const put = (street, along, d, h = 0) => g(`(() => { const D = ctx.town.debug, p = D.pt("${street}", ${along}, ${d}), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return { x, z }; })()`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.il.IL.force = { day: 2, hour: 11 }, true)`);
    await t.frames(80);
    t.check("stage 3 on; she has her suitcase abroad (by her bed)", await g(`ctx.purpose.stage(3) && ctx.purpose.suitcase.where === "room"`), await g(`ctx.purpose.suitcase.where`));
    t.check("Tzvika's stand is built", await g(`!!${PD}.GOODS.G.stand`));
    const L = await g(`${SK}.lane()`), H0 = +(process.env.P3_H || Math.PI);
    await put("Machane Yehuda St", -86.6, -(L.front - 3.2), H0); await t.frames(50);
    await shots("s-shuk-stand");
    await put("Machane Yehuda St", -88, -(L.front - 0.8), H0); await t.frames(30);
    const sp = await g(`(() => { const s = ${SK}.SPOTS.shuk_home; return s ? { at: !!s.pos(), label: s.label() } : null; })()`);
    t.check("his ✋ is there", !!(sp && sp.at), JSON.stringify(sp));
    await shots("t-shuk-at-tzvika");
    await g(`${SK}.openVendor("shuk_home")`);
    await t.until(`!!document.querySelector(".shops-card .dp-opt[data-opt='il_halva']")`, "his card", 6000);
    await t.frames(20); await shots("u-shuk-card");
    for (const id of ["il_bomba", "il_halva", "il_mud"]) { await t.L(`(() => { const b = document.querySelector(".shops-card .dp-opt[data-opt='${id}']"); b && b.click(); return !!b; })()`); await t.frames(8); await t.L(`(() => { const b = document.querySelector(".shops-card .dp-opt[data-opt='${id}']"); b && b.click(); return !!b; })()`); await t.frames(10); }
    console.log("    items:", JSON.stringify(await g(`ctx.purpose.suitcase.items()`)), "btns", JSON.stringify(await t.L(`[...document.querySelectorAll(".shops-card .btn, .shops-card button")].map(b => b.textContent.trim().slice(0, 30)).slice(0, 14)`)));
    await t.frames(10); await shots("v-shuk-bought");
    await t.L(`(() => { const b = [...document.querySelectorAll(".btn")].find(b => /Done/.test(b.textContent)); if (b) b.click(); return !!b; })()`); await t.frames(10);
    await g(`(ctx.phone.openPhone("messages", { pin: "purposeCase" }), true)`); await t.frames(30);
    await shots("w-phone-suitcase");
  },
};
