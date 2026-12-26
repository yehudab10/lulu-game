// 🏪 Player-owned shops, stage 1 (features/playershops — client only; the plan: 3d/docs/playershops-plan.md): FOR LEASE
// storefronts in town, the landlord (lease: two presses), Midwood's cap of one (Marxdani's edict — struck down → two),
// licences per kind, the 📦 depot into her car (what the car holds), carrying boxes in, baking (⭐), shelving by hand at
// a price inside the band, the lease's daily payment + three missed days → the locks, handing the keys back (deposit).
// Nobody buys yet (stage 2: only real players, through the relay — waiting for the owner's OK).
module.exports = {
  name: "playershops",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,town,decor,cityhall,places,parking,onegame,exits",
  save2d: { totalCoins: 50000 },
  async run(t) {
    const g = t.game;
    // 🗝️ ci/freedom (golden rule 14): a new face isn't turned away — both relay answers, the client's half (room.js › strangerOffer)
    { const so = a => t.L(`import("./js/features/playershops/room.js").then(m => m.strangerOffer(${JSON.stringify(a[0])}, ${a[1]}, ${a[2]}, ${a[3]}))`);
      const old = await so([{ ok: false, why: "new" }, 20, 0, 500]);
      t.check("today's relay (\"new\", no fee): no offer — the old 'come back in a few days' line, exactly as before", old === null);
      const nu = await so([{ ok: false, why: "new", fee: 10 }, 20, 5, 500]);
      t.check(`the new relay ("new" + a fee): the shopkeeper names the stranger's surcharge and the total ("${nu && nu.line}")`, !!nu && nu.all === 35 && /10/.test(nu.line) && /35/.test(nu.line) && /Pay 35/.test(nu.yes));
      const poor = await so([{ ok: false, why: "new", fee: 10 }, 20, 0, 25]);
      t.check("…she can't afford price + surcharge: she says so, nothing asked", !!poor && !!poor.short && !poor.line);
      t.check("…any other answer (ok, spent, sold out) is untouched", await so([{ ok: true, p: 20 }, 20, 0, 500]) === null && await so([{ ok: false, why: "spent", fee: 3 }, 20, 0, 500]) === null); }
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    /** Answer a dialogue: for each regex in order, tap through lines until options show, then click the first match. */
    async function flow(res, max = 80) {
      let k = 0;
      for (let i = 0; i < max && k < res.length; i++) {
        const o = await opts();
        if (o.length) {
          const idx = o.findIndex(x => res[k].test(x));
          if (idx < 0) { t.check(`(dialog) an option matching ${res[k]}`, false, JSON.stringify(o)); return false; }
          await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${idx}])`);
          k++; await t.frames(3); continue;
        }
        if (!await g(`ctx.dialogOpen`)) { await t.frames(4); continue; }
        await t.tap(0); await t.frames(2);
      }
      return k === res.length;
    }
    const drain = async (n = 16) => { for (let i = 0; i < n && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) return; await t.tap(0); await t.frames(2); } };
    const P = "ctx.playershops";

    // ▶ PLAY: on foot at home in Midwood
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000)) return;
    await g(`(${P}.debug.clear(), true)`);
    const st = await g(`({ stores: ctx.town.stores.length, lease: ${P}.leasable().length, keys: [...new Set(ctx.town.stores.map(s => s.key))] })`);
    t.check("Midwood's plain storefronts are listed (ctx.town.stores)", st.stores >= 6, JSON.stringify(st));
    t.check("…the FOR LEASE ones are ci/storefronts' (a few at least)", st.lease >= 4, JSON.stringify(st));
    await t.frames(30);
    const cl = await g(`(() => { const v = [...${P}.debug.CL.values()]; return { lease: v.filter(x => x === "lease").length, n: ${P}.leasable().length, sf: ctx.storefronts ? ctx.storefronts.leasable().length : -1 }; })()`);
    t.check("…each claimed through ctx.storefronts (its ✋ → our landlord)", cl.lease === cl.n && cl.n > 0 && cl.sf === 0, JSON.stringify(cl));

    // the ✋ at a FOR LEASE front
    const F = await g(`(() => { const f = ${P}.leasable()[0]; return { id: f.id, ap: f.ap, nx: f.nx, nz: f.nz, address: f.address }; })()`);
    await g(`(() => { const Fp = ctx.foot.debug.F; Fp.pos.set(${F.ap.x} - ${F.nx} * 0.4, 0.05, ${F.ap.z} - ${F.nz} * 0.4); ctx.foot.obj.position.copy(Fp.pos); ctx.foot.obj.rotation.y = Math.atan2(-(${F.nx}), -(${F.nz})); Fp.h = ctx.foot.obj.rotation.y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.frames(20);
    const lab0 = String(await g(`((ctx.foot.debug.interactables() || {}).label || "")`));
    t.check("✋ at the door: 🪧 FOR LEASE (the storefront's ✋, our line)", /FOR LEASE/.test(lab0), lab0);
    await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__camWrap) { const o = r.render.bind(r); window.__camWrap = true; r.render = (s, c) => { const V = window.__camAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } window.__camAt = [${F.ap.x} + (${F.nx}) * 6, 2.4, ${F.ap.z} + (${F.nz}) * 6, ${F.ap.x} - (${F.nx}) * 2, 1.4, ${F.ap.z} - (${F.nz}) * 2]; return true; })()`);
    await t.frames(10);
    await t.shot("for-lease");
    await t.L(`(window.__camAt = null, true)`);

    // on Shabbos and Yom Tov he does no business (she could sign a lease in the middle of it)
    await g(`(globalThis.__seas0 = ctx.seasons, ctx.seasons = Object.assign(Object.create(ctx.seasons || null), { day: () => ({ shabbos: true }) }), ${P}.debug.landlord(${P}.debug.frontById(${JSON.stringify(F.id)})), true)`);
    let asked = false, said = ""; for (let i = 0; i < 30; i++) { await t.frames(6); const d = await t.L(`({ o: [...document.querySelectorAll("#dialog.open .opt")].length, t: (document.querySelector("#dialog.open .text") || {}).textContent || "" })`); asked = asked || d.o > 0; if (/day of rest/.test(d.t)) said = d.t; if (!d.t && i > 4) break; await t.tap(0); }
    await g(`(ctx.seasons = globalThis.__seas0, true)`);
    t.check("on a holy day the landlord signs nothing", !!said && !asked && !(await g(`!!${P}.debug.S.shops[${JSON.stringify(F.id)}]`)), JSON.stringify({ said, asked })); await drain();

    // lease it: two presses (Lease it → kind → ✅ Sign)
    const c0 = await g(`L3.wallet.coins`);
    await g(`(${P}.debug.landlord(${P}.debug.frontById(${JSON.stringify(F.id)})), true)`);
    t.check("the landlord: lease → a kugel shop → sign", await flow([/Lease it/, /kugel shop/, /Sign the lease/]));
    await drain();
    const sh = await g(`${P}.debug.S.shops[${JSON.stringify(F.id)}]`);
    t.check("…it's hers: a kugel shop on a lease", !!sh && sh.kind === "kugel" && sh.how === "lease", JSON.stringify(sh && { kind: sh.kind, how: sh.how }));
    t.check("…the deposit taken (300)", c0 - await g(`L3.wallet.coins`) === 300, `${c0} → ${await g(`L3.wallet.coins`)}`);
    t.check("…City Hall wants a permit", await g(`!!(ctx.cityhall && ctx.cityhall.permits && ctx.cityhall.permits.PM && JSON.stringify(ctx.cityhall.permits.PM).includes('"shop"'))`) || await g(`JSON.stringify(ctx.cityhall.debug.S.permits || {}).includes('"shop"')`));
    t.check("licences: Midwood has 5 kugel licences → 4 left (shops2)", await g(`${P}.licencesLeft("midwood", "kugel")`) === 4);
    await t.frames(20);
    await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__camWrap) { const o = r.render.bind(r); window.__camWrap = true; r.render = (s, c) => { const V = window.__camAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } window.__camAt = [${F.ap.x} + (${F.nx}) * 9, 3.4, ${F.ap.z} + (${F.nz}) * 9, ${F.ap.x} - (${F.nx}) * 2, 2.0, ${F.ap.z} - (${F.nz}) * 2]; return true; })()`);
    await t.frames(10);
    await t.shot("my-shop-front");
    await t.L(`(window.__camAt = null, true)`);

    // shops2: Midwood allows 3, Lakewood 5 — Marxdani's edict caps PRICES now (the People's Price Ceiling, 1½ × cost)
    t.check("Midwood: a second (and third) shop allowed now", (await g(`${P}.capBlock("midwood")`)) === "" && await g(`${P}.capOf("midwood")`) === 3);
    t.check("Lakewood allows 5", await g(`${P}.capOf("lakewood")`) === 5);
    const bands = await g(`({ mw: ${P}.band("kugel", 3, "midwood"), lw: ${P}.band("kugel", 3, "lakewood"), on: ${P}.ceilingOn("midwood") })`);
    t.check(`🧾 the People's Price Ceiling: a 3⭐ kugel tops out at 18 in Midwood, 21 in Lakewood (${JSON.stringify(bands)})`, bands.on && bands.mw[1] === 18 && bands.lw[1] === 21);
    // she files an appeal (the price tag's row in Midwood) → Courtroom 2B (Midwood) → the judge rules
    t.check("…she files an appeal", await g(`${P}.debug.HR.file()`));
    const CS = `ctx.civic.courts.caseById("playershops:edict")`;
    t.check("…filed: the appeal is on Courtroom 2B's docket (Midwood)", await g(`!!${CS} && ${CS}.town === "midwood" && ${CS}.available()`));
    await g(`(${P}.debug.HR.ROLL.force = 0, ${CS}.acts.ruling({}), true)`);
    await drain();
    t.check("…the judge says no: the ceiling stands, she may try again in a week", await g(`${P}.ceilingOn("midwood")`) && /try again in 7 days/.test(await g(`${P}.debug.HR.fileBlock()`)) && !(await g(`${CS}.available()`)));
    await g(`(${P}.debug.S.met.hearing.lost = ${P}.debug.today() - 7, ${P}.debug.HR.file(), ${P}.debug.HR.ROLL.force = 1, ${CS}.acts.ruling({}), true)`);
    await drain();
    t.check("…a week later she wins: the ceiling is struck → Midwood's band tops out like Lakewood's", !(await g(`${P}.ceilingOn("midwood")`)) && (await g(`${P}.band("kugel", 3, "midwood")[1]`)) === 21 && await g(`ctx.cityhall.mayor31.struck("shops")`));
    // 📋 the licence waiting list: a line in 📱 💬 Messages when one frees — never a pop-up
    const toasts0 = await g(`(ctx.calm && ctx.calm.stats ? ctx.calm.stats().shown : 0)`);
    await g(`(${P}.debug.waitList("midwood").sushi = Date.now(), ${P}.debug.waitTick(), true)`);
    const wl = await g(`({ msg: (ctx.phone.inbox.msgs || []).filter(m => /GELBFISH/i.test(m.from)).map(m => m.msg).pop() || "", left: Object.keys(${P}.debug.waitList("midwood")).length, toasts: ctx.calm && ctx.calm.stats ? ctx.calm.stats().shown : 0 })`);
    t.check("📋 the waiting list: a licence frees → Mr. Gelbfish's line in 💬 Messages, off the list, no pop-up", /sushi bar license/.test(wl.msg) && wl.left === 0 && wl.toasts === toasts0, JSON.stringify(wl));

    // the depot: what her car holds, two presses a box
    t.check("what her car holds: a regular car 6", await g(`${P}.carCap()`) === 6);
    await g(`(ctx.car.__sk = ctx.car.skinKey, ctx.car.skinKey = "minivan", true)`);
    t.check("…Ima's minivan 12", await g(`${P}.carCap()`) === 12);
    await g(`(ctx.car.skinKey = "mazelati", true)`);
    t.check("…a Mazelati 2", await g(`${P}.carCap()`) === 2);
    await g(`(ctx.car.skinKey = ctx.car.__sk, true)`);
    const c1 = await g(`L3.wallet.coins`);
    await g(`(${P}.debug.depotTalk(), true)`);
    t.check("📦 the depot: ingredients for potato kugel, loaded, twice", await flow([/Ingredients: potato kugel/, /Load it/, /Ingredients: potato kugel/, /Load it/, /That's all/]));
    await drain();
    t.check("…2 boxes in the car", await g(`${P}.carBoxes()`) === 2);
    t.check("…paid 2 × 48", c1 - await g(`L3.wallet.coins`) === 96, `${c1} → ${await g(`L3.wallet.coins`)}`);

    // carried in (≤ 3 a trip) → baked → shelved by hand
    t.check("carried in from the car", await g(`${P}.debug.carryIn(${JSON.stringify(F.id)})`) === 2);
    await g(`(${P}.debug.ROOM.bakeAuto = 3, true)`);
    // (ci/ipo's additive room hook: another feature's business in her shop runs at the end of the build — owner + id + a spot)
    await g(`(${P}.addRoomHook((rt, c) => { if (c.owner) rt.hot({ id: "zzHook", x: c.at.x, z: c.at.z, r: 0.5, label: "hook", action: () => {} }); }), true)`);
    await g(`(${P}.debug.enterShop(${P}.debug.frontById(${JSON.stringify(F.id)}), "owner"), true)`);
    if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside her shop", 30000)) {
      const hots = await t.L(`window.__interiors.room.hots.map(h => h.id)`);
      t.check("addRoomHook (ci/ipo): another feature's spot is in her shop", hots.includes("zzHook"), hots.join());
      t.check("inside: 4 shelf units, the counter, the back room, the oven, the keys", ["shelf:0", "shelf:1", "shelf:2", "shelf:3", "counter", "stock", "oven", "keys"].every(h => hots.includes(h)), JSON.stringify(hots));
      await t.L(`(r => { r.hots.find(h => h.id === "oven").action(r); return true; })(window.__interiors.room)`);
      t.check("🔥 the oven: bake the kugel ingredients", await flow([/potato kugel/]));
      await drain();
      const stock = await g(`${P}.debug.S.shops[${JSON.stringify(F.id)}].stock`);
      t.check("…4 potato kugels, ⭐⭐⭐", stock.some(x => x.g === "kugel" && x.n === 4 && x.stars === 3 && !x.ing), JSON.stringify(stock));
      await t.L(`(r => { r.hots.find(h => h.id === "shelf:0").action(r); return true; })(window.__interiors.room)`);
      t.check("🧺 shelf 1: spot 1 → the kugels → a price", await flow([/^1\. \(empty\)/, /potato kugel ×4/, /🏷️/]));
      await drain();
      const s0 = await g(`${P}.debug.S.shops[${JSON.stringify(F.id)}].shelf[0]`), band = await g(`${P}.debug.band("kugel", 3)`);
      t.check("…on the shelf: 4 kugels at a price inside the band", !!s0 && s0.g === "kugel" && s0.n === 4 && s0.price >= band[0] && s0.price <= band[1], JSON.stringify({ s0, band }));
      await t.L(`(r => { r.lulu.obj.position.set(r.data.V.SF - 0.6, 0, 1.2); return true; })(window.__interiors.room)`);
      await t.frames(30);
      await t.shot("inside-shelved");
      await t.L(`(window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out", 15000);
      // 🚶‍♀️ her own shop's door is walked straight into — the stick alone, no ✋ (the owner, 2026-12-18)
      {
        const fr = await g(`(() => { const f = ${P}.debug.frontById(${JSON.stringify(F.id)}); const s = f.sid && ctx.storefronts && ctx.storefronts.debug ? ctx.storefronts.debug.F.list.find(x => x.id === f.sid) : null;
          const d = s ? s.door : f.ap; return { x: d.x, z: d.z, nx: s ? s.nx : f.nx, nz: s ? s.nz : f.nz, sf: !!s }; })()`);
        await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(fr)}; F.peds.length = 0; F.pos.set(a.x + a.nx * 0.6, 0.05, a.z + a.nz * 0.6); F.vel.set(0, 0, 0); F.phase = "walk";
          F.lulu.obj.rotation.y = Math.atan2(-a.nx, -a.nz); F.camFree = true; ctx.cam.free.yaw = Math.atan2(-a.nx, -a.nz); return true; })()`);
        await t.frames(20);
        await t.stick(0, -1);
        let went = false;
        for (let k = 0; k < 90 && !went; k++) { await t.frames(2); went = await g(`L3.state`) === "interior"; }
        await t.stick(0, 0);
        t.check(`walking into her own shop's door goes in — no ✋ (${JSON.stringify(fr)})`, went);
        if (went) { await t.until(`window.__interiors.room && window.__interiors.room.ready`, "inside again", 30000); await t.L(`(window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 15000); }
      }
    }

    // the lease's days: due each played day; three missed → the locks (stock home in boxes, the deposit back)
    const C = "ctx.realestate.debug.CLOCK";
    const day = async n => { await g(`(${C}.offset = ${n}, ${P}.debug.dayTick(), true)`); await t.frames(2); };
    const id = JSON.stringify(F.id), sh0 = () => g(`${P}.debug.S.shops[${id}] || {}`);
    const cA = await g(`L3.wallet.coins`);
    await day(1); await t.frames(60);
    t.check("a played day: the lease (60) is paid the moment she has the coins", cA - await g(`L3.wallet.coins`) === 60 && !(await sh0()).due, `${cA} → ${await g(`L3.wallet.coins`)}`);
    await g(`(L3.wallet.spend(L3.wallet.coins), true)`);
    await day(2); await day(3); await day(4);
    t.check("…no coins: two days missed (a note under the door)", (await sh0()).missed === 2, JSON.stringify(await sh0()).slice(0, 120));
    t.check("…the kugels went stale on day 4 (food lasts 3 real days): off the shelf", !(await sh0()).shelf[0]);
    await day(5);
    t.check("…three missed → the landlord changes the locks", !(await g(`${P}.owns(${id})`)));
    t.check("…the deposit back (300)", await g(`L3.wallet.coins`) === 300, String(await g(`L3.wallet.coins`)));
    await g(`(${C}.offset = 0, L3.wallet.add(40000), true)`);

    // ── Lakewood (three allowed): buy a building for cash, another on the bank's mortgage ──
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", 0), speed: 0 }), true)`);
    if (await t.until(`__lulu3d.ctx.town.id === "lakewood" && __lulu3d.ctx.playershops.leasable().length > 1`, "in Lakewood", 30000)) {
      const L = await g(`(() => { const l = ${P}.leasable(); return { n: l.length, a: l[0].id, b: l[1].id, keys: [...new Set(ctx.town.stores.map(s => s.key))] }; })()`);
      t.check("Lakewood: storefronts FOR LEASE (≥ 2)", L.n >= 2, JSON.stringify(L));
      const cB = await g(`L3.wallet.coins`);
      await g(`(${P}.debug.landlord(${P}.debug.frontById(${JSON.stringify(L.a)})), true)`);
      t.check("buy the building for cash: Buy → handy things → Cash → ✅", await flow([/Buy the building/, /handy things/, /^💰 Cash/, /Buy it/]));
      await drain();
      t.check("…it's hers (owned), 14,000 paid", await g(`(${P}.debug.S.shops[${JSON.stringify(L.a)}] || {}).how`) === "own" && cB - await g(`L3.wallet.coins`) === 14000, `${cB} → ${await g(`L3.wallet.coins`)}`);
      t.check("…City Hall taxes the building with her homes", await g(`${P}.taxed().some(x => x.id === ${JSON.stringify(L.a)})`));
      await g(`(${P}.debug.landlord(${P}.debug.frontById(${JSON.stringify(L.b)})), true)`);
      t.check("another on a mortgage: Buy → party goods → 🏦 a plan → ✅ Sign", await flow([/Buy the building/, /party goods/, /^🏦/, /Sign/]));
      await drain();
      t.check("…hers, with a mortgage at the same bank as her homes", await g(`!!${P}.debug.S.shops[${JSON.stringify(L.b)}] && ctx.realestate.debug.MG.mortgages().some(m => m.id === ${JSON.stringify(L.b)})`));
      t.check("…Lakewood: one more allowed (3)", (await g(`${P}.capBlock("lakewood")`)) === "");
      await t.frames(20);
      await t.shot("lakewood-shops");
    }

    // ── the 📦 depot stand at a rest area ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("highway"), L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`!__lulu3d.ctx.town.active && __lulu3d.state === "playing"`, "on the highway (Cruise)", 15000);
    await g(`ctx.exits.debug.restAhead(260)`);
    if (await t.until(`__lulu3d.ctx.parking.debug.courses().length > 0`, "a rest area's lot", 12000)) {
      const bo = (await g(`ctx.parking.debug.courses()`))[0];
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 4000);
      const place = (x, z, hint) => g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${x}, ${z}, ${hint}, {}); F.pos.set(${x}, 0.05, ${z}); F.s = n.s; F.d = n.d; F.vel.set(0, 0, 0); return true; })()`);
      await place(bo.bx, bo.bz, bo.s + 160);
      await t.frames(40);
      const sp = await g(`(() => { const D = ${P}.debug.DEPOT_STATE; if (!D.at) return null; const c = D.at, x = c.O.x + (14.7 + 4.2 - 1.6) * c.cos + (6.6 + 0.6) * c.sin, z = c.O.z - (14.7 + 4.2 - 1.6) * c.sin + (6.6 + 0.6) * c.cos; return { x, z }; })()`);
      t.check("the depot stands in the rest area's lot", !!sp);
      if (sp) {
        await place(sp.x, sp.z, bo.s + 160);
        await t.frames(20);
        const lab = await g(`((ctx.foot.debug.interactables() || {}).label || "")`);
        t.check("…✋ FELDMAN'S WHOLESALE (her car's boxes)", /FELDMAN/.test(lab), lab);
        await t.shot("depot");
      }
    }
    t.check("nothing went below zero", (await g(`L3.wallet.coins`)) >= 0);
    // ── the title in the middle of baking: the panel goes with the shop (it lay on the title, and on the next run, for half a minute) ──
    { await g(`(ctx.foot.active || L3.setState("title"), true)`); await g(`L3.setState("title")`); await t.frames(10); await t.click(/PLAY/);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back in town", 60000)) return;
      const inn = await g(`(() => { const D = ${P}.debug; D.ROOM.bakeAuto = null; const f = ${P}.leasable()[0], id = Object.keys(D.S.shops).find(k => ["kugel", "cake"].includes(D.S.shops[k].kind)) || (D.open(f, "kugel", "lease"), Object.keys(D.S.shops).pop()); D.S.shops[id].stock.unshift({ g: "kugel", n: 1, stars: 0, day: D.today(), ing: true }); return D.frontById(id) ? (D.enterShop(D.frontById(id), "owner"), id) : "no front " + id; })()`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready`, "in her shop " + inn, 30000)) return; await t.frames(12);
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "oven"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`); await flow([/kugel/]);
      t.check("🔥 baking: the panel is up", await t.until(`!!document.querySelector(".ps-bake")`, "the panel", 6000));
      // ☰ in the middle of a bake (or a phone call): the oven went on by the real clock, taps counted behind the menu, and she came back to one ⭐
      const mark = () => t.L(`(document.querySelector(".ps-bake .mark") || { style: {} }).style.left + "|" + document.querySelectorAll(".ps-bake").length + "|" + (document.querySelector(".ps-bake .t") || {}).textContent`);
      await t.L(`import("./js/core/screens.js").then(m => (m.pause(), true))`); await t.frames(4); const m0 = await mark();
      await t.L(`(() => { const e = document.querySelector(".ps-bake"); for (let i = 0; i < 3; i++) e && e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); })()`); await t.frames(20); const m1 = await mark();
      t.check("…☰ in the middle: the oven waits, and a tap behind the menu isn't a beat", await g(`L3.ctx.paused`) === true && m0 === m1 && /\|1\|/.test(m1), m0 + " → " + m1);
      await t.L(`import("./js/core/screens.js").then(m => (m.resume(), true))`); await t.frames(20); const m2 = await mark(); t.check("…and it goes on with her", m2.split("|")[0] !== m1.split("|")[0] && m2.split("|")[2] === m1.split("|")[2], m1 + " → " + m2);
      await g(`L3.setState("title")`); await t.frames(6); t.check("…and gone on the title", await t.L(`!document.querySelector(".ps-bake")`)); }
  },
};
