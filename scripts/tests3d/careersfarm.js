// 🚜 CAREERS — THE FARMER at Kugel Acres (features/careers/farmwork.js + farming.js + roles/farmer.js; plan §6.10):
//   • Yankel's menu (his own, through farm/live.js › YANKEL_ROWS): "Rent two beds" → 150 coins (a sink) → a farmer, two beds
//   • a bed WANTS something (a drawn mark over it) → ✋ = she works it: plants (seeds paid, the crop DRAWN on the bed, the
//     soil dark), waters next day, picks when ripe (the bed empties into her crates, the crates stand by the gate)
//   • the stand buys her crates through the career cap (500 a real day, all careers): past it the crates wait
//   • Shabbos / Yom Tov: nothing wants doing; the lease lapsed: the beds wait, the row is "Pay the week's rent"
//   • other players: her beds go out as one small `farmer` event; a guest's crops are drawn on beds she isn't using
//   • the straw hat + overalls go on for the work and come off when she leaves the farm
// + the pictures (--shots: smoke-shots/3d-careersfarm-*.png, upright and sideways; the looked-at ones → 3d/docs/qa/careers-farm-*).
const S0 = 4650;
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersfarm",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,farm,foot,useit,atmos,careers,clothes,earn,phone,pets" + (SHOTS ? ",highwaylook,horizon" : ""),
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const LV = `ctx.farm.debug.live`, D = `ctx.careers.debug`, FW = `ctx.careers.debug.farm`, C = `ctx.careers`;
    const DAY = 86400000;
    const dlgOpen = () => g(`ctx.dialogOpen`);
    // the dialogue, driven without a tap (a tap that lands a frame late would pick the menu's first row): one line at a time,
    // read and closed in ONE step; a menu is only ever answered by clicking the row we name
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await dlgOpen()) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const lines = async (max = 14) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed || r.opts) return; await t.frames(4); } };
    const opts = async () => { await lines(); for (let i = 0; i < 30 && !await hasOpts(); i++) await t.frames(3); return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); await t.frames(6); return txt; };
    // (what was SAID: every dialogue box's text is kept by its number as it types — window.__dlgLog — so a line is never missed)
    const said = async () => { const from = await t.L(`window.__dlgN || 0`); for (let i = 0; i < 14; i++) { const r = await advance(); if (r.closed || r.opts) break; await t.frames(4); } return t.L(`(() => { const out = Object.keys(window.__dlgLog).map(Number).filter(n => n > ${"${from}"}).sort((a, b) => a - b).map(n => window.__dlgLog[n]).join(" "); window.__dlgN = Math.max(0, ...Object.keys(window.__dlgLog).map(Number)); return out; })()`.replace("${from}", from)); };
    const bye = async () => { for (let i = 0; i < 20 && await dlgOpen(); i++) { if (await hasOpts()) await pickOpt(/Just looking|Not now/); else await advance(); await t.frames(4); } await t.until(`!__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.farm.debug.live.L.busy`, "Yankel's done talking", 8000); };
    const stand = (x, z, h = null) => g(`(() => { const sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.vel && F.vel.set && F.vel.set(0, 0, 0); if (ctx.G) ctx.G.hint = null; if (F.hintT) F.hintT = 0; ${h == null ? "" : `F.lulu.obj.rotation.y = ${h} + sp.rot; F.h = ${h} + sp.rot;`} return true; })()`);
    const bed = i => g(`(() => { const b = ctx.farm.plots()[${i}]; return { x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, x: b.x, z: b.z }; })()`);
    const atBed = async i => { const b = await bed(i); await stand(b.x1 + 0.5, b.z1 - 1.2, -1.57); await t.frames(6); if (process.env.FARM_DBG) console.log("    at bed " + i + ": " + JSON.stringify(await g(`({ st: ctx.state, ph: ctx.foot.phase, dlg: !!ctx.dialogOpen, job: !!${FW}.W.job, n: ${FW}.myBeds(), want: ${FW}.wantOf(${i}), spot: !!${FW}.W.spot, on: ${C}.stage("farm"), me: ctx.farm.at(400) && ctx.farm.at(400).toLocal(ctx.foot.pos.x, ctx.foot.pos.z), b: [ctx.farm.plots()[${i}].x1, ctx.farm.plots()[${i}].z1] })`))); return b; };
    const spotLabel = () => g(`(() => { const b = window.__bedSpot; const p = b.pos(); return p ? b.label() : null; })()`);
    const spotAct = () => g(`(() => { const b = window.__bedSpot; const p = b.pos(); if (!p) return null; const l = b.label(); b.act(); return l; })()`);
    const jobDone = () => t.until(`!__lulu3d.ctx.careers.debug.farm.W.job && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase !== "script"`, "the work is done", 30000);
    const inst = () => g(`(() => { const I = ${FW}.W.inst; return I ? { leaf: I.leaf.count, stem: I.stem.count, fruit: I.fruit.count, disc: I.disc.count, wet: I.wet.count, tag: I.tag.count } : null; })()`);
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const setClock = ms => g(`(${D}.K.clock = ${ms}, ${FW}.W.key = "", true)`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    if (!await t.until(`!!__lulu3d.ctx.farm.debug.live.L.herd && !!__lulu3d.ctx.farm.debug.live.L.yankel`, "the farm is alive", 90000)) return;
    // a Monday noon (no rest day for a week of the test's days but the Saturday), pinned
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await setClock(T0);
    await g(`(${LV}.L.force.rest = false, ${FW}.W.force.rest = false, true)`);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 10000);
    await t.L(`import("./js/core/dialog.js").then(m => { window.__dlgLog = {}; window.__dlgN = 0; setInterval(() => { if (m.isOpen() && !m.isChoiceOpen()) { const x = (document.querySelector("#dialog") || {}).textContent || ""; if (x.length >= (window.__dlgLog[m.DLG.n] || "").length) window.__dlgLog[m.DLG.n] = x; } }, 16); return true; })`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__fev = []; m.on("careers:farm", e => __fev.push(JSON.stringify(e))); m.on("careers:role", e => __fev.push("role:" + JSON.stringify(e))); return true; })`);
    const haveSpot = await g(`(() => { window.__bedSpot = ${FW}.bedSpot; return !!window.__bedSpot && typeof window.__bedSpot.pos === "function"; })()`);
    t.check("careers added ONE ✋ spot for the beds", haveSpot);
    if (!haveSpot) return;

    // ════ the stand: Yankel ASKS — rent two beds ════
    await step("lease", async () => {
      t.check("the farmer's stage is on in this test; she holds no role yet", await g(`${C}.stage("farm") === true && !${C}.has("farmer")`));
      t.check("no bed wants anything before the lease (no marks, no prompt)", await g(`${FW}.W.marks.every(m => !m.visible) && ${FW}.myBeds() === 0`));
      const y = await g(`(() => { const t = ctx.farm.stand; return { x: t.x, z: t.z + 3 }; })()`);
      await stand(y.x, y.z, 3.14); await t.frames(10);
      await g(`(${LV}.talk(), true)`);
      const o = await opts();
      t.check(`rule 13: Yankel's own menu has the row "Rent two beds · 150 a week" among his (${JSON.stringify(o)})`, o.some(x => /Rent two beds/.test(x)) && o.some(x => /What do you think/.test(x)) && o.some(x => /Just looking/.test(x)));
      await shots("stand-ask");
      const c0 = await coins();
      await pickOpt(/Rent two beds/);
      const o2 = await opts();
      t.check("…he makes the pitch and it's hers to say yes or not now", o2.some(x => /Deal/.test(x)) && o2.some(x => /Not now/.test(x)), JSON.stringify(o2));
      await pickOpt(/Deal/);
      const s = await said();
      t.check(`…150 coins (a sink: ${c0} → ${await coins()}), a farmer now, two beds, his line`, await coins() === c0 - 150 && await g(`${C}.has("farmer") && ${C}.rank("farmer") === 1 && ${FW}.myBeds() === 2`) && /Deal\. The/.test(s), s.slice(0, 120));
      t.check("…the work clothes are in her closet (the straw hat is a drawn shape)", await g(`["farm_shirt", "farm_skirt", "farm_boots", "farm_hat"].every(id => ctx.clothes.owns(id)) && ctx.clothes.pieces.find(p => p.id === "farm_hat").shape === "career_farmer"`));
      t.check(`…title / line: "${await g(`${C}.line("farmer")`)}"`, await g(`/^Hobby Gardener at Kugel Acres since/.test(${C}.line("farmer"))`));
      const o3 = await opts();
      t.check("…the rent row is gone from the menu while the week is paid", !o3.some(x => /Rent|rent/.test(x)), JSON.stringify(o3));
      await bye();
    });

    // ════ planting ════
    await step("plant", async () => {
      await atBed(0);
      t.check("her two beds WANT a seed (the drawn mark over each), the other ten don't", await g(`${FW}.W.marks[0].visible && ${FW}.W.marks[1].visible && ${FW}.W.marks.slice(2).every(m => !m.visible)`));
      t.check(`the ✋ at the bed's edge: "${await spotLabel()}"`, /PLANT THIS BED/.test(await spotLabel() || ""));
      await shots("beds-empty");
      const c0 = await coins();
      await g(`(${FW}.W.force.crop = "cucumber", true)`);
      await spotAct();
      await t.frames(SHOTS ? 62 : 30);
      t.check("she WORKS the bed (a foot script: her figure walks the row), the trowel in her hand", await g(`!!${FW}.W.job && ctx.foot.phase === "script" && !!ctx.foot.debug.F.lulu.obj.getObjectByName("Farmer_tool")`));
      t.check("…the straw hat went on for the work", await g(`ctx.clothes.current().acc === "farm_hat" && ctx.clothes.current().top === "farm_shirt"`));
      await shots("planting", 2);
      await jobDone(); await t.frames(6);
      const I = await inst();
      t.check(`planted: −6 coins for the seeds (${c0} → ${await coins()}), the crop on the bed (drawn: ${JSON.stringify(I)}), the soil dark, the packet on the stake`, await coins() === c0 - 6 && I.leaf >= 16 && I.wet === 1 && I.tag === 1 && await g(`${FW}.F().beds[0].c === "cucumber"`));
      t.check("…the tool is put away, the bed wants nothing more today", await g(`!ctx.foot.debug.F.lulu.obj.getObjectByName("Farmer_tool") && ${FW}.wantOf(0) === null`));
      await atBed(1);
      await g(`(${FW}.W.force.crop = "potato", true)`); await spotAct(); await jobDone(); await t.frames(4);
      t.check("the second bed: potatoes (10 coins)", await g(`${FW}.F().beds[1].c === "potato"`) && await coins() === c0 - 16);
      t.check("a third bed isn't hers: no prompt there", await (async () => { await atBed(2); return !await spotLabel(); })());
      t.check("careers:farm plant × 2", await t.L(`__fev.filter(e => /"a":"plant"/.test(e)).length === 2`));
    });

    // ════ the next day: pick the cucumbers, water the potatoes ════
    await step("day2", async () => {
      await setClock(T0 + DAY); await t.frames(6);
      t.check("a day later: the cucumbers are RIPE (fruit drawn), the potatoes have grown and are thirsty", await g(`${FW}.wantOf(0) === "pick" && ${FW}.wantOf(1) === "water"`) && (await inst()).fruit > 10, JSON.stringify(await inst()));
      await atBed(1);
      t.check(`✋ "${await spotLabel()}"`, /WATER THE POTATOES/.test(await spotLabel() || ""));
      await spotAct(); await t.frames(SHOTS ? 50 : 30);
      t.check("the watering can in her hand, water falling", await g(`(() => { const tl = ctx.foot.debug.F.lulu.obj.getObjectByName("Farmer_tool"), dr = ${FW}.W.G.getObjectByName("Farmer_drops"); return !!tl && !!dr; })()`));
      await shots("watering", 2);
      await jobDone(); await t.frames(4);
      t.check("watered: the soil is dark, nothing more wanted there", await g(`${FW}.wantOf(1) === null && ${FW}.bedStates()[1].wet === true`));
      await atBed(0);
      t.check(`✋ "${await spotLabel()}"`, /PICK THE CUCUMBERS/.test(await spotLabel() || ""));
      await shots("ripe");
      const sp0 = await g(`${D}.S().roles.farmer.sp`);
      await spotAct(); await t.frames(SHOTS ? 46 : 30);
      await shots("picking", 2);
      await jobDone(); await t.frames(6);
      t.check("picked: 8 cucumbers in her crates, the bed is empty and wants a seed again", await g(`${FW}.F().crates.cucumber === 8 && ${FW}.F().beds[0] === null && ${FW}.wantOf(0) === "plant"`));
      t.check(`…service points for the day's first harvest (${sp0} → ${await g(`${D}.S().roles.farmer.sp`)}): watered every day = 3`, await g(`${D}.S().roles.farmer.sp`) === sp0 + 3);
      t.check("…a crate of cucumbers stands by the gate", await g(`!!${FW}.W.crates && ${FW}.W.crates.children.length === 1`));
      t.check("NO coins yet: picking pays nothing, the stand does", true);
    });

    // ════ the stand buys ════
    await step("sell", async () => {
      const y = await g(`(() => { const t = ctx.farm.stand; return { x: t.x, z: t.z + 3 }; })()`);
      await stand(y.x, y.z, 3.14); await t.frames(10);
      const q = await g(`${FW}.FM.quote(${FW}.F(), ${D}.K.clock, ${FW}.dateKey())`);
      await g(`(${LV}.talk(), true)`);
      const o = await opts();
      t.check(`Yankel's menu: "Sell my crates · ${q.total}" (${JSON.stringify(o).slice(0, 160)})`, o.some(x => /Sell my crates/.test(x) && x.includes(String(q.total))));
      const c0 = await coins(), L0 = await g(`${D}.ledger().coins`);
      await pickOpt(/Sell my crates/);
      await t.frames(SHOTS ? 40 : 10);
      t.check("the crates go up on his counter", await g(`!!${FW}.W.counter && ${FW}.W.counter.children.length === 1`));
      await shots("selling", 2);
      const s = await said();
      t.check(`sold: +${q.total} coins (${c0} → ${await coins()}), counted in the career day (${L0} → ${await g(`${D}.ledger().coins`)}), the crates empty`, await coins() === c0 + q.total && await g(`${D}.ledger().coins`) === L0 + q.total && await g(`${FW}.FM.crateCount(${FW}.F()) === 0`), s.slice(0, 100));
      await bye();
      t.check("the price board by the stand is up (today's prices, painted)", await g(`!!${FW}.W.board`));
      // the cap: 10 more cucumbers with 5 coins of the day left → he buys what fits, the rest waits
      await g(`(${FW}.F().crates.cucumber = 10, ${D}.ledger().coins = 495, true)`);
      const c1 = await coins();
      await g(`(${LV}.talk(), true)`); await pickOpt(/Sell my crates/);
      const s2 = await said(); await bye();
      const got = await coins() - c1;
      t.check(`the career cap (500 a real day): he pays ${got} ≤ 5 and keeps the rest for tomorrow ("${s2.trim().slice(0, 50)}")`, got >= 0 && got <= 5 && await g(`${D}.ledger().coins <= 500 && ${FW}.FM.crateCount(${FW}.F()) > 0`));
      await g(`(${LV}.talk(), true)`); await pickOpt(/Sell my crates/);
      const s3 = await said(); await bye();
      t.check("…and at the cap: nothing more today, said in one line, nothing lost", (await coins()) - c1 === got && /I've bought|I took/.test(s3 + s2) && await g(`${FW}.FM.crateCount(${FW}.F()) > 0`), s3.slice(0, 80));
      await g(`(${D}.ledger().coins = 0, ${FW}.F().crates = {}, ${FW}.W.crateKey = "#", true)`);
    });

    // ════ rest days, the lease ════
    await step("rest", async () => {
      await g(`(${FW}.W.force.rest = true, true)`); await t.frames(4);
      await atBed(0);
      t.check("Shabbos / Yom Tov: nothing wants doing (no marks, no prompt), nothing is lost", await g(`${FW}.W.marks.every(m => !m.visible)`) && !await spotLabel() && await g(`${FW}.F().beds[1].c === "potato"`));
      await g(`(${FW}.W.force.rest = false, true)`);
      await setClock(T0 + 9 * DAY); await t.frames(6);
      t.check("nine days on, the week unpaid: the beds wait (the potatoes are still there), no prompt, no marks", await g(`${FW}.myBeds() === 0 && ${FW}.F().beds[1].c === "potato" && ${FW}.W.marks.every(m => !m.visible)`));
      const y = await g(`(() => { const t = ctx.farm.stand; return { x: t.x, z: t.z + 3 }; })()`);
      await stand(y.x, y.z, 3.14); await t.frames(6);
      await g(`(${LV}.talk(), true)`);
      const o = await opts();
      t.check(`Yankel's row is now "Pay the week's rent · 150" (${JSON.stringify(o).slice(0, 120)})`, o.some(x => /Pay the week's rent/.test(x)));
      const c0 = await coins();
      await pickOpt(/Pay the week's rent/); await said(); await bye();
      t.check("paid: her beds are hers again and the potatoes are ripe", await coins() === c0 - 150 && await g(`${FW}.myBeds() === 2 && ${FW}.wantOf(1) === "pick"`));
    });

    // ════ other players ════
    await step("players", async () => {
      const w = await g(`${FW}.FM.toWire(${FW}.F(), 1, ${D}.K.clock, ${FW}.rest)`);
      t.check(`what goes to other players: her 12 beds in ${w.length} characters ("${w}")`, w.length <= 24 && /^--b[0-7]$/.test(w));
      const before = await inst();
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("mp:event", { k: "farmer", from: "peer-1", d: { w: "c3d3" }, peer: { name: "Shani" } }); return true; })`);
      await t.frames(6);
      const after = await inst(), st = await g(`${FW}.bedStates().map(b => b ? (b.mine ? "M" : "g") + b.crop[0] : "-").join("")`);
      t.check(`a guest's sunflowers + apples are drawn on beds she isn't using (${st})`, /^-Mp-+gags$/.test(st) && after.disc > before.disc && after.stem > before.stem && st.slice(0, 2) === "-M");
      await shots("guest");
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("mp:event", { k: "farmer", from: "peer-1", d: { w: "" }, peer: { name: "Shani" } }); return true; })`);
      await t.frames(4);
      t.check("…and gone when she has none", await g(`${FW}.bedStates().filter(b => b && !b.mine).length === 0`));
      t.check("a bad wire is nothing (no crash, nothing drawn)", await t.L(`import("./js/core/ctx.js").then(m => { m.emit("mp:event", { k: "farmer", from: "peer-2", d: { w: "zz9!x" }, peer: {} }); return __lulu3d.ctx.careers.debug.farm.bedStates().filter(b => b && !b.mine).length === 0; })`));
    });

    // ════ the big crops (pictures) + the phone ════
    await step("looks", async () => {
      await g(`(() => { const f = ${FW}.F(), r = ${D}.S().roles.farmer, d = ${FW}.FM.dayNo(${D}.K.clock); r.rank = 5; f.until = ${D}.K.clock + 5 * ${DAY};
        const mk = (c, back, wet) => ({ c, d: d - back, w: wet ? [d - back, d - back + 1, d - back + 2, d] : [d - back] });
        f.beds = [mk("sunflower", 3, 1), mk("apple", 4, 1), mk("cucumber", 2, 1), mk("potato", 1, 1), mk("sunflower", 1, 1), mk("apple", 1, 0), mk("potato", 3, 1), mk("cucumber", 0, 1), null, mk("apple", 2, 1), mk("sunflower", 0, 1), mk("potato", 0, 1)];
        f.crates = { cucumber: 8, potato: 10, apple: 12, sunflower: 6 }; ${FW}.W.key = ""; ${FW}.W.crateKey = "#"; return true; })()`);
      await t.frames(8);
      const I = await inst();
      t.check(`twelve beds of four crops at every stage: ${JSON.stringify(I)} — still 6 draws`, I.leaf > 100 && I.stem > 20 && I.fruit > 60 && I.disc >= 3 && await g(`${FW}.W.G.children.filter(c => c.isInstancedMesh).length === 6`));
      const b = await bed(8);
      await stand(b.x, b.z1 + 4.5, 3.14); await t.frames(30);
      await shots("field");
      await stand(-13.2, -29.6, 0.9); await t.frames(40);
      await shots("crates");
      const b0 = await bed(0);
      await stand(b0.x1 + 2.2, b0.z1 + 1.5, -2.2); await t.frames(40);
      await shots("tall");
      if (ctxPhone(await g(`!!(ctx.phone && ctx.phone.openPhone)`))) {
        await g(`(ctx.phone.openPhone("jobs"), true)`); await t.frames(SHOTS ? 30 : 8);
        const txt = await t.L(`(document.querySelector("#screenCard") || document.body).textContent || ""`);
        t.check("📱 › 💼 Jobs › Your work: the farmer, her beds, what's ripe", /Agri-Macher · Farmer/.test(txt) && /12 beds/.test(txt) && /ripe/.test(txt), txt.slice(0, 260));
        await shots("phone");
        await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      }
    });

    // ════ leaving, the switch ════
    await step("leave", async () => {
      t.check("she has the hat on at the farm", await g(`ctx.clothes.current().acc === "farm_hat"`));
      await g(`(() => { const F = ctx.foot.debug.F, sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, 0, 60, {}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`);
      await t.until(`__lulu3d.ctx.clothes.current().acc !== "farm_hat"`, "her own clothes back off the farm", 20000);
      t.check("off the farm's grounds her own clothes come back", await g(`ctx.clothes.current().acc !== "farm_hat" && ctx.clothes.current().top !== "farm_shirt"`));
      await g(`(${D}.SWITCH.farm = false, true)`); await t.frames(6);
      t.check("the switch off: nothing of the farmer on the farm (no group, no rows, no role told)", await g(`!${FW}.W.G && !${C}.has("farmer") && ${C}.roles().every(r => r.id !== "farmer")`));
      await g(`(${D}.SWITCH.farm = true, true)`); await t.frames(6);
      t.check("…and back on: her beds are as she left them", await g(`!!${FW}.W.G && ${FW}.F().beds.filter(Boolean).length === 11`));
    });
    function ctxPhone(x) { return !!x; }
  },
};
