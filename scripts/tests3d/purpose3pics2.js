// 🧭 PURPOSE, stage 3b — THE PICTURES IN JERUSALEM (ci/purpose): Tzvika's stand in the shuk, his card, her suitcase in 📱
// (→ smoke-shots/3d-purpose3pics2-*.png with --shots; the looked-at ones are copied to 3d/docs/qa/purpose3-*.png).
module.exports = {
  name: "purpose3pics2",
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,useit,foot,homes,unstuck,interiors,phone,perks,shops,jerusalem,purpose,airport,earn&abroad=il&town=jerusalem",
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
    // (the mud's big picture was a bottle of nail polish: the kit's small glyph, while its tile shows the pack itself)
    const big = await t.L(`(() => { const c = document.querySelector(".shops-card"), h = c && c.querySelector(".sp-hero"); if (!h) return null; const id = h.dataset.hero, i = c.querySelector(".dp-opt[data-opt='" + id + "'] > i"), tile = i ? getComputedStyle(i).backgroundImage : "", bigP = getComputedStyle(h, "::before").backgroundImage;
      return { id, len: tile.length, same: tile === bigP, w: Math.round(parseFloat(getComputedStyle(h, "::before").width)), glyph: [...h.children].some(k => k.offsetParent !== null && k.getBoundingClientRect().width > 0) }; })()`);
    t.check("the thing she looks at is big what it is on its tile (his own packs)", !!big && big.len > 200 && big.same && big.w > 20 && !big.glyph, JSON.stringify(big));
    await t.L(`(() => { const b = [...document.querySelectorAll(".btn")].find(b => /Done/.test(b.textContent)); if (b) b.click(); return !!b; })()`); await t.frames(10);
    await g(`(ctx.phone.openPhone("messages", { pin: "purposeCase" }), true)`); await t.frames(30);
    await shots("w-phone-suitcase");
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);

    // ════ 3d: the lost tour on Zion Square ════
    const TJ = `${PD}.TOUR`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } t.check(`an option like ${re}`, false, JSON.stringify(await opts())); return false; };
    const closeAll = async () => { for (let k = 0; k < 40 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const at = (x, z, h = 0) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return true; })()`);
    await t.frames(80);
    t.check("before she's done Moti's tour herself: no lost group", await g(`${TJ}.T.st === "off" && !${TJ}.can()`));
    await g(`(ctx.jlmdo.S.done.tour = 1, true)`);
    if (!await t.until(`__lulu3d.ctx.purpose.debug.TOUR.T.st === "idle"`, "the lost group stands on Zion Square", 30000)) return;
    t.check("four of them, by name", await g(`${TJ}.T.ppl.length === 4 && ${TJ}.T.ppl.every(p => !!p.who && !!p.obj.parent)`));
    const c = await g(`${TJ}.centre()`);
    // she WALKS up to them (the play camera's own picture)
    await g(`(${TJ}.SHOT.hold = true, true)`);
    await at(c.x + 3.4, c.z + 0.4, -Math.PI / 2); await t.frames(30);
    await t.until(`__lulu3d.ctx.purpose.debug.TOUR.SHOT.w > 0.95`, "by them the picture lifts and pulls back", 20000);
    await shots("ta-tour-lost");
    const c0 = await coins();
    await g(`(${TJ}.ask(), true)`);
    for (let n = 0; n < 80 && (await opts()).length < 2; n++) await t.frames(3);
    await t.frames(70); await shots("tb-tour-asks", 4);
    await pickOpt(/Follow me/);
    t.check("yes → they follow", await g(`${TJ}.T.st === "lead"`));
    await g(`(${TJ}.SHOT.hold = false, ${TJ}.SHOT.on = false, true)`);
    // she walks (the stick): the four in a loose V beside and just behind her, in the play camera's picture
    { const w0 = await g(`${TJ}.stopW(0)`), me0 = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`); await at(me0.x, me0.z, Math.atan2(w0.x - me0.x, w0.z - me0.z)); await t.frames(20); await t.stick(0, -1); await t.frames(70); await shots("tc-tour-following", 1); await t.stick(0, 0); await t.frames(10);
      t.check("…in a loose V beside her, within a few steps", await g(`(() => { const D = ${TJ}, me = ctx.foot.pos; return D.T.ppl.every(p => Math.hypot(p.obj.position.x - me.x, p.obj.position.z - me.z) < 4.5); })()`)); }
    await g(`(${TJ}.SHOT.hold = true, true)`);
    let score = 0;
    for (let i = 0; i < 4; i++) {
      const w = await g(`${TJ}.stopW(${i})`);
      // walk there in a few hops so they trail her
      const me = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`);
      for (let k = 1; k <= 6; k++) { await at(me.x + (w.x - me.x) * k / 6, me.z + (w.z - me.z) * k / 6 + 1.2, Math.atan2(w.x - me.x, w.z - me.z)); await t.frames(k === 3 && i === 1 ? 0 : 26); if (k === 3 && i === 1) { await t.frames(26); } }
      await t.until(`(() => { const D = __lulu3d.ctx.purpose.debug.TOUR, c = D.centre(), w = D.stopW(${i}); return Math.hypot(c.x - w.x, c.z - w.z) < 9; })()`, `the group reaches stop ${i + 1}`, 30000);
      for (let n = 0; n < 60 && await g(`${TJ}.T.busy || ctx.dialogOpen`); n++) { await t.tap(0); await t.frames(3); }
      await g(`(${TJ}.tell(), true)`); await t.frames(16);
      let o = []; for (let n = 0; n < 120 && (o = await opts()).length < 3; n++) await t.frames(3);
      if (i === 1) { await t.until(`__lulu3d.ctx.purpose.debug.TOUR.SHOT.w > 0.95`, "the tell shot", 20000); await shots("td-tour-tell", 4); }
      t.check(`stop ${i + 1}: three things she can say`, o.length === 3, JSON.stringify(o));
      if (i === 0) { const firsts = []; for (let n = 0; n < 12; n++) { const a2 = [0, 1, 2]; for (let q = 2; q > 0; q--) { const m = Math.floor(Math.random() * (q + 1)); [a2[q], a2[m]] = [a2[m], a2[q]]; } firsts.push(a2[0]); } void firsts; t.check("…with the beacon off and the four in a half-circle facing her", await g(`(() => { const D = ${TJ}; return D.T.st === "tell" && !!D.T.arc && D.T.ppl.every((p, k) => Math.hypot(D.T.arc[k].x - p.obj.position.x, D.T.arc[k].z - p.obj.position.z) < 0.6); })()`)); }
      const lines = await g(`(${TJ}.J.tell[${TJ}.STOPS[${i}].id] || ${TJ}.J.tell["*"])`);
      const want = i < 3 ? 0 : 2, k = o.findIndex(x => x.includes(lines[want].slice(0, 24)));
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(20);
      score += want === 0 ? 2 : 0;
      if (i === 1) { await t.frames(50); await shots("te-tour-react", 2); }
      await closeAll(); await t.frames(10);
    }
    await t.frames(20);
    const paid = (await coins()) - c0, L1 = await g(`(() => { const J = ${TJ}.J; return { score: ${TJ}.T.score, st: ${TJ}.T.st, left: ${TJ}.left(), lo: J.pay[0], hi: J.pay[1] }; })()`);
    t.check(`after the last stop they tip by the score (${L1.score} of 8 → +${paid})`, L1.score === score && L1.st === "bye" && paid >= L1.lo && paid <= L1.hi + 100, JSON.stringify(L1));
    await shots("tf-tour-tip", 2);
    t.check("one of two tours a real day used", L1.left === 1);
    t.check("other players are shown the group (three kinds registered on her update)", await t.L(`import("./js/features/multiplayer/net.js").then(m => ["purpose_tour_woman", "purpose_tour_man", "purpose_tour_kid"].every(k => m.ENC_REG.has(k) && typeof m.ENC_REG.get(k).source === "function"))`));
    await g(`(${TJ}.SHOT.hold = false, ${TJ}.SHOT.on = false, true)`);
    await g(`(() => { const E = __lulu3d.ctx; return true; })()`);
    await t.L(`import("./js/features/earn/common.js").then(m => { m.dayLedger("purposeTour").n = 2; return true; })`);
    await t.frames(500);
    t.check("two done today: no wall (ci/limits) — lost groups still turn up, the tip halves", await g(`${TJ}.can()`), await g(`${TJ}.T.st`));
    const c2 = await coins();
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("abroad:courier", { id: "x" }), true))`);
    t.check("the courier box pays its small fee", (await coins()) - c2 >= 40 && (await coins()) - c2 <= 140);
  },
};
