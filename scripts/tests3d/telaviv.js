// ✈️ TEL AVIV (roadmap 49 · Israel stage 3, ci/telaviv): a `region: "il"` town on the town engine.
//   • ?abroad=il&town=telaviv → ▶ PLAY → she's on foot at the east end of Rothschild Blvd; Ben Gurion's kerb lists Tel Aviv
//   • the look is data: white Bauhaus blocks (no water towers / fire escapes), paving to the fronts, no cars / stop signs,
//     Hebrew + English plaques; the seafront lot is left empty for the hotel
//   • the spine walks end to end (Rothschild's walk → Dizengoff Square → Gordon → the Tayelet → the sand); she wades into
//     the sea, swims, and walks back out; a scooter ride starts + ends; matkot plays and pays nothing
//   • the Jerusalem ⇄ Tel Aviv sherut both ways; the ER rule abroad; the budget on a phone, upright + sideways
module.exports = {
  name: "telaviv",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=telaviv",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const perf = async (frames) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { frames: P.n, calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
    };
    /** stand her at LOCAL (lx, lz) facing local heading h (0 = +z = west, the sea) */
    const putL = (lx, lz, h = 0) => g(`(() => { const D = ctx.town.debug, o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return true; })()`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    const at = (lx, lz, h) => putL(lx, lz, h);
    const offers = async re => { await t.until(`${re}.test((__lulu3d.ctx.foot.debug.interactables() || {}).label || "")`, "the ✋ " + re, 8000); return re.test(await label() || ""); };

    t.check("Tel Aviv is town data with region il (and no highway exit)", await t.L(`import("./js/features/town/towns/index.js").then(m => !!m.TOWNS.telaviv && m.TOWNS.telaviv.region === "il" && !m.ROUTE.stops.some(s => s.town.id === "telaviv"))`));
    t.check("Ben Gurion's kerb lists Jerusalem AND Tel Aviv", await g(`(() => { const D = ctx.abroad.destinations().map(d => d.id); return D.includes("jerusalem") && D.includes("telaviv"); })()`), JSON.stringify(await g(`ctx.abroad.destinations().map(d => d.id)`)));

    // ── the debug entry: ▶ PLAY → on foot on Rothschild ──
    // (the lens never starts inside her: the "climbing out of the car" shot, with no car there, was pressed into her own middle for half a second)
    await g(`(window.__near = 99, window.__nearIv = setInterval(() => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, c = ctx.camera && ctx.camera.position; if (!F || !F.lulu || ctx.state !== "footRun" || !c) return; const o = F.lulu.obj.position, d = Math.hypot(c.x - o.x, Math.max(0, Math.abs(c.y - 0.9) - 0.8), c.z - o.z); if (d < window.__near) window.__near = d; }, 8), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "?abroad=il&town=telaviv puts her on foot in Tel Aviv", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    await t.frames(20);
    const near = await g(`(clearInterval(window.__nearIv), window.__near)`); t.check("from the first frame on the lens stands outside her", near > 0.75, String(near));
    t.check("she's in Israel (ctx.region) at Tel Aviv (stage 1's ctx.abroad.at)", (await g(`ctx.region.id + ":" + ctx.abroad.at`)) === "il:telaviv", await g(`ctx.region.id + ":" + ctx.abroad.at`));
    const hers = await g(`(() => { const F = ctx.foot.debug.F, pr = ctx.foot.debug.interactables(); return { car: !!F.car, own: ctx.foot.ownCar, label: pr ? pr.label : "" }; })()`);
    t.check("her car stayed in America: no car of hers at the kerb, no 🚗 GET BACK IN", !hers.car && hers.own === "gone" && !/GET BACK IN|GET IN/.test(hers.label), JSON.stringify(hers));
    t.check("the code-built pieces are up", (await g(`ctx.telaviv.built`)).includes("streets"), JSON.stringify(await g(`ctx.telaviv.built`)));
    const look = await g(`(() => { const D = ctx.town.debug, T = D.S.T; return { stops: T.stops.length, parked: T.pcars.length, stores: T.stores.length, fronts: T.fronts.length, homes: T.homes.length, scale: T.signs.scale }; })()`);
    t.check("no cars, no parked cars, no stop signs; no US storefront states / FOR LEASE fronts", look.stops === 0 && look.parked === 0 && look.homes === 0 && look.stores === 0 && look.fronts === 0 && look.scale >= 0.5, JSON.stringify(look));
    // she stays in the town: past the end of a street she used to walk on without end
    {
      const walk = async (x, z, a, b, n) => {
        await g(`(() => { const F = ctx.foot.debug.F, at = ctx.town.debug.world(${x}, ${z}); window.__was = window.__was || [F.pos.x, F.pos.z]; F.pos.set(at.x, 0, at.z); return true; })()`); await t.frames(2);
        for (let i = 0; i < n; i++) { await g(`(ctx.foot.debug.F.pos.x += ${a} * 0.4, ctx.foot.debug.F.pos.z += ${b} * 0.4, true)`); await t.frames(1); }
        return g(`(() => { const F = ctx.foot.debug.F, l = ctx.town.debug.local(F.pos.x, F.pos.z); return [+l.x.toFixed(1), +l.z.toFixed(1)]; })()`);
      };
      const far = [await walk(-240, -40, -1, 0, 260), await walk(110, -330, 0, -1, 260)];
      t.check("past the ends of the streets she stops within 60 m", far[0][0] > -312 && far[1][1] > -406, JSON.stringify(far));
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(window.__was[0], 0, window.__was[1]); return true; })()`); await t.frames(4);
    }
    const bh = await t.L(`import("./js/models.js").then(m => { const def = __lulu3d.ctx.town.def, keys = ["tlv_b3", "tlv_b4", "tlv_b4a", "tlv_sea8", "tlv_sea6", "tlv_upper"], mats = k => { const n = new Set(); m.models[k] && m.models[k].traverse(o => o.material && n.add(o.material.name)); return [...n]; };
      return { fill: def.faceKinds.bauhaus.fill, upper: def.upper.town_mw_store.key, pave: !!def.paveToFronts, solar: !!def.solar,
        ok: keys.every(k => { const n = mats(k); return n.includes("Tank") && n.includes("Panel") && n.includes("Window") && !n.includes("TankWood") && !n.includes("TankRoof") && !n.includes("FireEscape"); }) }; })`);
    t.check("Tel Aviv's own white Bauhaus blocks: solar tanks, ribbon windows, no water towers / fire escapes; paving to the fronts", bh.ok && bh.fill.every(k => /^tlv_/.test(k)) && bh.upper === "tlv_upper" && bh.pave && bh.solar, JSON.stringify(bh));
    t.check("the seafront hotel lot is left to the hotel (no town building on it; ci/ilhotel's tower stands there when that feature is in)", await g(`(() => { const L = ctx.town.def.hotel.lot, T = ctx.town.debug.S.T, o = ctx.town.debug.PL.ORIGIN; let n = 0;
      for (let x = L.x0 + 6; x < L.x1 - 6; x += 6) for (let z = L.z0 + 6; z < L.z1 - 6; z += 6) for (const c of T.near(o.x + x, o.z + z)) if (!c.off && !c.ilhotel && c.kind !== "hoarding" && Math.hypot(c.x - o.x - x, c.z - o.z - z) < c.r) n++; return n === 0; })()`));
    if (await g(`!!ctx.ilhotel`)) t.check("…and the hotel feature builds its seafront tower there from the town's data", await g(`ctx.ilhotel.places("telaviv").some(p => p.id === "telaviv:tlvSeaHotel") && ctx.ilhotel.debug.W.places.some(p => p.id === "telaviv:tlvSeaHotel" && p.out)`), JSON.stringify(await g(`ctx.ilhotel.places("telaviv").map(p => p.id)`)));

    await step("walk", async () => {
      // the walking line: Rothschild's walk + both sidewalks, Gordon, Dizengoff, the Tayelet — nothing solid on it
      const blocked = await g(`(() => { const D = ctx.town.debug, T = D.S.T, o = D.PL.ORIGIN, bad = [];
        const probe = (n, a0, a1, d) => { for (let a = a0; a <= a1; a += 1.5) { const p = D.pt(n, a, d), x = o.x + p.x, z = o.z + p.z; for (const c of T.near(x, z)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - x, c.z - z) < c.r + 0.25) { bad.push(n + "@" + a + "/" + d + ":" + c.kind); break; } } } };
        probe("Rothschild Blvd", -335, -126, 2.6); probe("Rothschild Blvd", -335, -126, -12.7); probe("Rothschild Blvd", -335, -126, 12.7);
        probe("Gordon St", -96, 48, 6); probe("Gordon St", -96, 48, -6); probe("Dizengoff St", -185, 185, 6.4); probe("Tayelet", -245, 245, 7.7); probe("Tayelet", -245, 245, -7.7); return bad.slice(0, 8); })()`);
      t.check("Rothschild (the walk + both sidewalks) → Gordon → the Tayelet, Dizengoff: nothing solid in the way", blocked.length === 0, JSON.stringify(blocked));
      // …nor standing over it: the skyline's last tower came down in the shops at both ends of Dizengoff, across the sidewalk, and she walked through it
      const over = await t.L(`import("three").then(T => { const D = __lulu3d.ctx.town.debug, r = D.S.T.root, o = D.PL.ORIGIN, L = [], bad = []; r.updateMatrixWorld(true); r.traverse(m => { if (m.isMesh && !m.isInstancedMesh) L.push(m); });
        for (let a = -185; a <= 185; a += 6) for (const d of [-8.4, 8.4]) { const p = D.pt("Dizengoff St", a, d), h = new T.Raycaster(new T.Vector3(o.x + p.x, 90, o.z + p.z), new T.Vector3(0, -1, 0)).intersectObjects(L, false)[0]; if (h && h.point.y > 9) bad.push(a + ":" + d + ":" + h.point.y.toFixed(0)); } return bad; })`);
      t.check("no building stands on Dizengoff's sidewalks", over.length === 0, over.join(" "));
      await at(-2.6, -300, 0);
      const z0 = await g(`ctx.foot.debug.F.pos.z`);
      await t.stick(0, -1);
      await t.until(`Math.abs(__lulu3d.ctx.foot.debug.F.pos.z - (${z0})) > 14`, "walking down Rothschild", 20000);
      await t.stick(0, 0);
      const z1 = await g(`ctx.foot.debug.F.pos.z`);
      t.check(`she walks down Rothschild's walk toward the sea (${(z1 - z0).toFixed(1)} m)`, z1 - z0 > 14, `${z0} → ${z1}`);
    });

    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const BD = `ctx.telaviv.debug.beach`;

    // 🌊 the sea: she wades in, swims, and walks back out
    await step("sea", async () => {
      t.check("the beach is built (the sand, the sea)", (await g(`ctx.telaviv.built`)).includes("beach") && await g(`!!${BD}.B.built && !!${BD}.B.sea`));
      await at(0, 116, 0); await t.frames(10);
      await t.stick(0, -1);
      const wet = await t.until(`!!__lulu3d.ctx.telaviv.debug.beach.B.wet`, "wading in", 20000);
      const deep = wet && await t.until(`!!__lulu3d.ctx.telaviv.debug.beach.B.deep`, "swimming", 30000);
      await t.stick(0, 0);
      t.check("she wades into the sea, then swims (sunk to her shoulders, slower)", wet && deep && (await g(`${BD}.B.slow`)) < 0.7, JSON.stringify(await g(`({ wet: ${BD}.B.wet, deep: ${BD}.B.deep, slow: ${BD}.B.slow })`)));
      await t.stick(0, 1);
      const out = await t.until(`!__lulu3d.ctx.telaviv.debug.beach.B.wet`, "walking back out", 40000);
      await t.stick(0, 0);
      t.check("…and walks back out onto the sand", out && (await g(`ctx.foot.debug.F.lulu.obj.position.y`)) > -0.1);
      // the lifeguard's line: she can't swim off past the breakwater
      await at(0, 175, 0); await t.frames(20);
      const lz = await g(`ctx.telaviv.debug.herLocal() && ctx.telaviv.debug.herLocal().z`);
      t.check("the lifeguard keeps her inside the swimming line", lz != null && lz <= 163, String(lz));
      await at(0, 100, 0); await t.frames(20);
    });

    // 🏓 matkot: a rally, a TOK, a miss ends it — pays nothing
    await step("matkot", async () => {
      const a = await g(`(() => { const p = ${BD}.B.pairs.find(q => q.free); return p ? p.a : null; })()`);
      if (!t.check("a free matkot paddle on the wet sand", !!a)) return;
      await at(a.x, a.z - 1, 0); await t.frames(10);
      const c0 = await coins();
      t.check("✋ offers MATKOT there", await offers(/MATKOT/), await label());
      t.check("the rally starts", await g(`${BD}.startMatkot()`) && await g(`${BD}.MK.on`));
      await t.until(`__lulu3d.ctx.telaviv.debug.beach.MK.phase === "in"`, "the ball coming", 5000);
      const hit = await g(`(() => { const M = ${BD}.MK; M.t = M.dur; return ${BD}.swing(); })()`);
      t.check("a swing as the ball arrives: TOK", hit && (await g(`${BD}.MK.n`)) === 1);
      const over = await t.until(`!__lulu3d.ctx.telaviv.debug.beach.MK.on`, "the rally ends on a miss", 15000);
      t.check("a miss ends the rally; her best is kept; matkot pays nothing", over && (await g(`${BD}.MK.last && ${BD}.MK.last.n`)) === 1 && (await g(`${BD}.MS.best`)) >= 1 && (await coins()) === c0,
        JSON.stringify(await g(`({ last: ${BD}.MK.last, best: ${BD}.MS.best })`)) + ` ${c0} → ${await coins()}`);
      // 📱 the swing by a TAP on the picture (a script hides the walk's ✋: on a phone there was nothing to press — the
      // owner, 2026-12-21)
      await at(a.x, a.z - 1, 0); await t.frames(10);
      if (await g(`${BD}.startMatkot()`)) {
        await t.until(`__lulu3d.ctx.telaviv.debug.beach.MK.phase === "in"`, "the ball coming again", 5000);
        const up = await g(`(() => { const b = document.getElementById("tx_foot_hand"); return !!b && b.style.display !== "none"; })()`);
        await g(`(${BD}.MK.t = ${BD}.MK.dur, document.getElementById("scene").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" })), true)`);
        await t.frames(4);
        t.check("📱 a tap on the picture swings: TOK (and the ✋ button is up during the rally)", (await g(`${BD}.MK.n`)) >= 1 && up, `n ${await g(`${BD}.MK.n`)} · ✋ ${up}`);
        await t.until(`!__lulu3d.ctx.telaviv.debug.beach.MK.on`, "the second rally ends", 15000);
      } else t.check("a second rally starts (for the tap check)", false);
    });

    // 🛴 a scooter: rent at a rack, ride faster than she walks, hop off
    await step("scooter", async () => {
      const S = `ctx.telaviv.debug.scooter`;
      await t.until(`__lulu3d.ctx.foot.debug.F.phase === "walk"`, "walking again after the rally", 5000);
      await at(-12.6, -309, 0); await t.frames(10);
      t.check("✋ offers a scooter at the Rothschild rack", await offers(/SCOOTER/), JSON.stringify({ label: await label(), at: await g(`ctx.telaviv.debug.herLocal()`) }));
      const c0 = await coins();
      t.check("renting one costs the small fee", await g(`${S}.rent()`) && await g(`${S}.R.on`) && (c0 - await coins()) === 4, `${c0} → ${await coins()}`);
      await t.frames(5);
      const z0 = await g(`ctx.foot.debug.F.pos.z`);
      await t.stick(0, -1); await t.frames(60);
      const z1 = await g(`ctx.foot.debug.F.pos.z`);
      await t.stick(0, 0);
      t.check(`she rides standing on the deck, faster than walking (${(z1 - z0).toFixed(1)} m in 60 frames)`, z1 - z0 > 4.8 && (await g(`ctx.foot.debug.F.lulu.obj.position.y`)) > 0.12, `${z0} → ${z1}`);
      t.check("✋ HOP OFF while riding", /HOP OFF/.test(await label() || ""), await label());
      t.check("she hops off", await g(`${S}.hopOff("off")`) && !(await g(`${S}.R.on`)));
    });

    // 🚐 the sherut: Tel Aviv → Jerusalem → Tel Aviv
    await step("sherut", async () => {
      await at(-11, -324, 0); await t.frames(10);
      t.check("✋ offers the sherut to Jerusalem at Rothschild's stop", await offers(/SHERUT → JERUSALEM/), await label());
      const c0 = await coins();
      t.check("it sets off", await g(`ctx.abroad.intercity("jerusalem")`));
      const jlm = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 90000);
      t.check("…off at Yaffo St, Jerusalem: still in Israel, paid the fare once", jlm && (await g(`ctx.region.id + ":" + ctx.abroad.at`)) === "il:jerusalem" && (c0 - await coins()) === 25, `${c0 - await coins()} · ${await g(`ctx.abroad.at`)}`);
      await t.frames(30);
      t.check("Jerusalem's end of the line: the minibus is there", (await g(`ctx.jerusalem.built`)).includes("telavivSherut"));
      await at(-7.8, -252.5, Math.PI); await t.frames(10);
      t.check("✋ offers the sherut back to Tel Aviv", await offers(/SHERUT → TEL AVIV/), await label());
      t.check("…and back", await g(`ctx.abroad.intercity("telaviv")`));
      const tlv = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "back in Tel Aviv", 90000);
      t.check("back on Rothschild, Tel Aviv", tlv && (await g(`ctx.abroad.at`)) === "telaviv");
      await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
      await t.frames(30);
    });

    const time = name => g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.freeze(false), ctx.atmos.debug.time("${name}"), ctx.atmos.debug.freeze(true)), true)`);
    // where the budget + the pictures are taken (local x, z, heading)
    const SPOTS = { Rothschild: [-2.4, -290, 0], "Dizengoff Square": [-7, -134, 0.15], beach: [-24, 80, 0.15], "the Tayelet": [-12, 47, 1.5] };

    // 🌙 the night: a weekday morning vs Thursday night (Israel's clock) + the bars behind the 18+ switch
    await step("night", async () => {
      const NT = `ctx.telaviv.debug.night`;
      const set = async (day, hour, when) => { await g(`(ctx.il.IL.force = { day: ${day}, hour: ${hour} }, true)`); await time(when); await t.frames(8); return g(`${NT}.nightState()`); };
      const vis = () => g(`(() => { const G = ${NT}.N.groups; return { dance: !!(G.dance && G.dance.visible), dance2: !!(G.dance2 && G.dance2.visible), queue: !!(G.queue && G.queue.visible), friday: !!(G.friday && G.friday.visible) }; })()`);
      t.check("the night piece is up", (await g(`ctx.telaviv.built`)).includes("night"));
      const am = await set(2, 10, "noon"), v1 = await vis();
      t.check("a weekday morning: a day at the beach, nobody dancing", am === "day" && !v1.dance && !v1.dance2 && !v1.friday, am + " " + JSON.stringify(v1));
      const th = await set(4, 22, "night"), v2 = await vis();
      t.check("THURSDAY night: the big one — the dance floor, a second crowd, a queue at the kiosk", th === "thursday" && v2.dance && v2.dance2 && v2.queue, th + " " + JSON.stringify(v2));
      const mo = await set(1, 22, "night"), v3 = await vis();
      t.check("a Monday night: dancing, but not Thursday's crowd", mo === "night" && v3.dance && !v3.dance2 && !v3.queue, mo + " " + JSON.stringify(v3));
      const fr = await set(5, 14, "noon"), v4 = await vis();
      t.check("Friday afternoon: the beach fills up (Tel Aviv stays open into Shabbos)", fr === "friday" && v4.friday, fr + " " + JSON.stringify(v4));
      // (Shabbos keeps Friday's full beach, but not Friday's words: "Friday on the beach" was her line on a Shabbos morning)
      await set(1, 14, "noon"); await g(`((window.__say0 = ctx.foot.say), (window.__saw = []), (ctx.foot.say = function (o, x) { window.__saw.push(String(x)); return window.__say0.apply(this, arguments); }), 1)`);
      await set(6, 12, "noon"); const sw = await g(`((ctx.foot.say = window.__say0), window.__saw)`);
      t.check("Shabbos at the beach: she says it's Shabbos, never Friday", sw.some(x => /Shabbos/.test(x)) && !sw.some(x => /Friday/.test(x)), JSON.stringify(sw));
      const goods = await g(`({ adult: ${NT}.barGoods("tlv_beachbar", true), kid: ${NT}.barGoods("tlv_beachbar", false), kioskDay: ${NT}.barGoods("tlv_kiosk", true) })`);
      t.check("the beach bar's drinks only behind ctx.adult; limonana for everyone; the kiosk pours only after dark",
        goods.adult.includes("tlvBeer") && !goods.kid.includes("tlvBeer") && !goods.kid.includes("tlvArak") && goods.kid.includes("tlvLimonana") && !goods.kioskDay.includes("tlvBeer"), JSON.stringify(goods));
      // the bar's ✋ + a buy (a perk, never coins back)
      await set(4, 22, "night");
      await at(-135, 81.9, Math.PI); await t.frames(10);
      t.check("✋ at the beach bar", await offers(/SANDY SHEKEL/), await label());
      const c0 = await coins();
      const r = await t.L(`import("./js/features/shops/kit.js").then(k => { const r = k.buyGood("tlv_beachbar", k.goodOf("tlvLimonana")); return { ok: r.ok, price: r.price }; })`);
      const c1 = await coins();
      t.check("a frozen limonana: paid for (never below 0), a ☕ boost, no coins back", r.ok && c1 <= c0 && c0 - c1 === r.price && await g(`ctx.perks.list().some(b => b.id === "coffee")`), JSON.stringify(r) + ` ${c0} → ${c1}`);
      t.check("the card opens at the bar", await g(`${NT}.openBar("tlv_beachbar")`));
      await t.frames(10);
      await t.shot("beachbar-thursday");
      await t.L(`import("./js/features/shops/card.js").then(m => (m.closeCard(true), true))`);
      await t.frames(10);
      await g(`(ctx.il.IL.force = { day: 1 }, true)`);
      await time("noon");
    });

    await step("shots", async () => {
      await time("noon");
      await at(-2.4, -276, 0); await t.frames(40); await t.shot("rothschild");
      await at(0.4, -127.5, 0); await t.frames(40); await t.shot("dizengoff-square");
      { const bl = await t.game(`ctx.trip && ctx.trip.blade ? ctx.trip.blade().street : null`);
        t.check(`in Dizengoff Square the street sign reads the square ("${bl}")`, bl === "Dizengoff Square", String(bl)); }
      await at(...SPOTS.beach); await t.frames(40); await t.shot("beach-day");
      await time("sunset");
      await at(-22, 99, 0.3); await t.frames(40); await t.shot("beach-sunset");
      await time("night");
      await at(...SPOTS["the Tayelet"]); await t.frames(40); await t.shot("tayelet-night");
      await time("noon"); await t.frames(10);
    });

    await step("budget", async () => {
      const rows = [];
      const run = async (nm, when, w, h) => {
        await time(when); await t.page.setViewportSize({ width: w, height: h });
        await at(...SPOTS[nm]); await t.frames(30);
        const r = await perf(60);
        rows.push([nm, when, w > h ? "sideways" : "upright", r.maxCalls, r.maxTris]);
        console.log(`   PERF ${nm} (${when}), phone ${w > h ? "sideways" : "upright"}`, JSON.stringify(r));
        t.check(`phone ${w > h ? "sideways" : "upright"} at ${nm} (${when}): ≤ 260 draws, ≤ 600k triangles (${r.maxCalls} / ${r.maxTris})`, r.maxCalls <= 260 && r.maxTris <= 600000, JSON.stringify(r));
      };
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await run("beach", "noon", w, h);
        await run("Dizengoff Square", "noon", w, h);
        await run("Rothschild", "noon", w, h);
        await run("the Tayelet", "night", w, h);
      }
      console.log("   BUDGET " + JSON.stringify(rows));
      await time("noon"); await t.page.setViewportSize({ width: 390, height: 844 });
      await at(-2.4, -290, 0); await t.frames(30);
      const cr = await t.L(`import("./js/features/homes/crowd.js").then(m => { const C = m.C, F = __lulu3d.ctx.foot.debug.F.pos, W = C.peds.filter(p => p.kind === "walker");
        return { all: W.length, near: W.filter(p => Math.hypot(p.x - F.x, p.z - F.z) < 80).length }; })`);
      console.log("   CROWD", JSON.stringify(cr));
      t.check(`the streets are busy: ${cr.all} walkers, ${cr.near} within 80 m of her`, cr.all >= 80 && cr.near >= 25, JSON.stringify(cr));
      await at(14, 84, 0); await t.frames(30);
      const bc = await t.L(`import("./js/features/homes/crowd.js").then(m => { const F = __lulu3d.ctx.foot.debug.F.pos; return m.C.peds.filter(p => p.kind === "walker" && Math.hypot(p.x - F.x, p.z - F.z) < 80).length; })`);
      t.check(`the promenade is fuller still: ${bc} walkers within 80 m of the beach`, bc >= cr.near * 0.8, `${bc} vs ${cr.near}`);
    });

    // 🚑 out of hearts in Tel Aviv: stage 1's one rule — never an American ER
    await step("er", async () => {
      await t.L(`import("./js/core/ctx.js").then(m => { window.__med = null; window.__us = false; m.on("abroad:medic", e => { window.__med = e; }); m.on("town:enter", e => { if (e && e.town && e.town !== "telaviv") window.__us = true; }); })`);
      await g(`(ctx.er.admit("test"), true)`);
      const back = await t.until(`!!window.__med && __lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "patched up, back in Tel Aviv", 60000);
      t.check("the ER never takes her to America from Tel Aviv: the medics patch her up, she wakes in Tel Aviv", back && !(await t.L(`window.__us`)) && (await g(`ctx.region.id`)) === "il", JSON.stringify(await t.L(`({ med: window.__med, us: window.__us, town: __lulu3d.ctx.town.id, region: __lulu3d.ctx.region.id, state: __lulu3d.state })`)));
    });

    // ✈️ the way home: the street sherut asks "where to?" — the other city, or BEN GURION (it was only a row in 📱 › ✈️ TKA)
    await step("airport", async () => {
      await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on her feet after the medics", 20000);
      await at(-11, -324, 0); await t.frames(10);
      const pin = await g(`(() => { const p = ctx.pins.get("sherut:telaviv"), j = ctx.pins.get("sherut:jerusalem"); return { here: !!p && ctx.pins.list().some(x => x.id === "sherut:telaviv"), good: p ? ctx.pins.goodOf(p) || "" : "", other: !!j && ctx.pins.list().some(x => x.id === "sherut:jerusalem") }; })()`);
      t.check("📱 Map: the sherut stop is a pin here, and says it goes to the airport (Jerusalem's isn't listed in Tel Aviv)", pin.here && /airport/i.test(pin.good) && !pin.other, JSON.stringify(pin));
      t.check("the ✋ at the stop names the airport too", await offers(/SHERUT → JERUSALEM · ✈ AIRPORT/), await label());
      await g(`(ctx.telaviv.debug.sherutRide(), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "the driver asks where to", 8000);
      const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
      t.check("the driver asks: Jerusalem · Ben Gurion airport · Not now", opts.length === 3 && /Jerusalem/.test(opts[0]) && /Ben Gurion airport/.test(opts[1]) && /Not now/.test(opts[2]), JSON.stringify(opts));
      const c0 = await coins();
      // (the first tap only finishes the driver's line while it's still typing; the next one picks)
      const pick = async i => { for (let k = 0; k < 2 && await g(`!!ctx.dialogOpen`); k++) { await t.L(`(document.querySelectorAll("#dialog .opt")[${i}].click(), 0)`); await t.frames(6); } };
      await pick(2);
      await t.until(`__lulu3d.ctx.telaviv.debug.sherutAsk.last === "no" && !__lulu3d.ctx.telaviv.debug.sherutAsk.busy`, "she said not now", 8000);
      t.check("Not now: she stays, nothing paid", (await g(`ctx.telaviv.debug.sherutAsk.last`)) === "no" && (await g(`ctx.abroad.at`)) === "telaviv" && (await coins()) === c0);
      await g(`(ctx.telaviv.debug.sherutRide(), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "the driver asks again", 8000);
      await pick(1);
      const bg = await t.until(`__lulu3d.ctx.abroad.at === "benGurion" && __lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === "benGurion" && window.__interiors.room.ready`, "at Ben Gurion", 90000);
      t.check("Ben Gurion airport → she's in Ben Gurion's hall, still in Israel, nothing paid", bg && (await g(`ctx.region.id`)) === "il" && (await coins()) === c0, `${await g(`ctx.abroad.at`)} · ${c0 - await coins()}`);
    });

    // (the title looked for her house on the highway from where she stood: from here it found the beach leg, 24 km off, and her lawn was sand)
    await step("home on the title", async () => {
      if (!await t.boot("&enable=town,foot,homes,world,journey,atmos,seasons&abroad=il&town=telaviv")) return;
      await g(`(L3.startRun({ mode: "cruise", quick: true }), 1)`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.id === "telaviv"`, "in Tel Aviv again", 90000)) return;
      await g(`(L3.setState("title"), 1)`); await t.frames(30);
      const w = await t.L(`(async () => { const { home } = await import("./js/features/world/home.js"), { env } = await import("./js/features/journey/env.js"), c = __lulu3d.ctx, q = c.world.highway.point(home.park.s, home.park.d, {}); return { site: home.site, off: Math.round(Math.hypot(q.x - home.park.x, q.z - home.park.z)), d: Math.round(home.park.d), sand: +env.sand.toFixed(2) }; })()`);
      t.check("from Tel Aviv to the title: her house is found by the highway, its lawn is grass", w.site === "town" && Math.abs(w.d) < 2000 && w.sand === 0, JSON.stringify(w));
      const sub = await t.L(`(document.querySelector("#screen") || document.body).innerText`);
      t.check("▶ PLAY says where she goes on, not \"Start at home\"", /Go on in Tel Aviv/.test(sub) && !/Start at home/.test(sub), sub.slice(0, 120));
    });

    // (the light followed the stretch of highway her car was left at in America: from km 24 Tel Aviv's noon was a brown dusk, from km 38 its paving desert sand)
    await step("its own light", async () => {
      if (!await t.boot("&enable=town,foot,homes,world,journey,atmos,seasons,abroad,telaviv,jerusalem")) return;
      await t.L(`import("./js/features/abroad/region.js").then(m => { m.S.region = "us"; m.S.at = ""; m.S.ticket = null; })`);      // (she was in Israel in the save)
      await g(`(L3.startRun({ mode: "cruise", s: 38000 }), 1)`);
      if (!await t.until(`__lulu3d.state === "playing"`, "on the road at km 38", 60000)) return;
      const ENV = `import("./js/features/journey/env.js").then(m => ({ key: m.env.key, desert: +m.env.desert.toFixed(2), sand: +m.env.sand.toFixed(2) }))`, home = await t.L(ENV);
      await t.L(`import("./js/features/abroad/region.js").then(m => { m.S.region = "il"; m.S.at = "telaviv"; return __lulu3d.ctx.abroad.destinations().find(d => d.id === "telaviv").go(); }).then(() => 1)`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.id === "telaviv"`, "from there to Tel Aviv", 90000)) return;
      await t.frames(20);
      const there = await t.L(ENV);
      t.check("her car left in the desert at home: Tel Aviv keeps its own light and ground", home.desert === 1 && there.key === "fall" && there.desert === 0 && there.sand === 0, JSON.stringify({ home, there }));
    });

    // ── a town looks like itself, however far she has driven: Midwood's noon was a dusk from km 24 on, sand from km 35, the Vegas night after that ──
    await step("towns look like themselves", async () => {
      if (!await t.boot("&enable=town,foot,homes,world,journey,atmos,seasons")) return;
      await t.L(`import("./js/features/abroad/region.js").then(m => { m.S.region = "us"; m.S.at = ""; m.S.ticket = null; })`);
      await g(`(L3.startRun({ mode: "cruise", s: 300 }), 1)`);
      if (!await t.until(`__lulu3d.state === "playing"`, "on the road", 60000)) return;
      await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather("clear", 0, true), ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 60000);
      const LOOK = `import("./js/features/journey/env.js").then(m => { const c = __lulu3d.ctx, u = c.world.sky.material.uniforms, i = c.atmos.info(); return { key: m.env.key, sand: +m.env.sand.toFixed(2), desert: +m.env.desert.toFixed(2), sun: +c.lights.sun.intensity.toFixed(2), top: u.top.value.getHexString(), fog: c.scene.fog.color.getHexString(), night: +i.night.toFixed(2), exit: Math.round(c.town.highwayS || 0) }; })`;
      const seen = [], road = [];
      for (const km of [0, 24, 35, 52]) {
        await g(`(() => { const s = ${km * 1000 + 300}, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.world.prebuild(s); return true; })()`); await t.frames(120);
        road.push(await t.L(LOOK));
        await g(`(ctx.town.warp({ town: "midwood", exitS: ctx.town.exitOf("midwood", ${km * 1000}), speed: 0, quiet: true }), true)`); await t.until(`__lulu3d.ctx.town.active`, "in Midwood", 30000); await t.frames(120);
        seen.push(await t.L(LOOK));
        await g(`(ctx.town.leave("highway"), L3.setState("playing"), true)`); await t.frames(120);          // (out by the on-ramp)
        const back = await t.L(`import("./js/features/journey/env.js").then(m => ({ s: Math.round(__lulu3d.ctx.car.s), key: m.env.key, desert: +m.env.desert.toFixed(2), its: m.paletteAt(__lulu3d.ctx.car.s).key }))`);
        t.check(`…from the town at km ${Math.round(back.s / 1000)} back on the highway: the road's own scenery (${back.its}) is there again`, back.key === back.its && (back.its !== "desert" || back.desert > 0.5), JSON.stringify(back));
      }
      const same = q => JSON.stringify(Object.assign({}, q, { exit: 0 })), far = seen[3].exit > seen[1].exit && seen[1].exit > seen[0].exit;
      t.check("Midwood at noon at km 0, 24, 35 and 52: the same light and the same ground", far && seen.every(q => same(q) === same(seen[0])), JSON.stringify(seen));
      t.check("…and the road between keeps its changing scenery", new Set(road.map(q => q.key)).size >= 3, JSON.stringify(road.map(q => q.key)));
    });
  },
};
