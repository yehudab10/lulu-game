// 🛎️ A PLACE TO STAY IN ISRAEL (ci/ilhotel; features/ilhotel — brief 3d/docs/next/ISRAEL.md › ci/ilhotel).
//   • Jerusalem's data declares three beds (the King Dovid, a hostel bunk, Dodah Ruchie's couch); the fronts stand, cheap
//   • book a room at the King Dovid (the ONE stays engine — features/hotel/stay.js —, its own save: the TKA's stay is
//     untouched) → the lift → her room; the window shows the Old City walls (MEASURED: the rays through the window shot),
//     day + night, upright + sideways; sleep → Rested, jet lag gone; the next run starts IN that room, in Jerusalem
//   • broke: the hostel says no, Ruchie's couch is free (never below 0) — sleep there → Rested + Fed
//   • Shabbos by Israel's clock: no payments at the desk, a booked stay goes on (the Shabbos lift), the lobby full of families
//   • a hotel from a town's data ALONE (a stub "tower" entry: the sea from the balcony, measured; the next run starts there)
//   • Tel Aviv (its data: the Sababa Sands on the sea + a beach hostel): book, the sea day + sunset, the next run starts
//     there; broke there → the hostel offers the sherut to Ruchie's couch (broke rides free)
//   ILHOTEL_PART=<names> runs only those parts.
const R = `window.__interiors.room`;
const PART = (process.env.ILHOTEL_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "ilhotel",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,interiors,perks,unstuck,pins,connect&abroad=il&town=jerusalem",
  save2d: { totalCoins: 6000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); return m.wallet.coins; })`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const inRoom = (id, label, ms = 90000) => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === ${JSON.stringify(id)} && window.__interiors.room.ready && !document.getElementById("abroadCard")?.classList.contains("on")`, label, ms);
    async function talk(done, label, re = null, max = 120) {
      let waited = 0;
      for (let i = 0; i < max; i++) {
        if (await g(done)) return true;
        const o = await opts();
        if (o.length && re) {
          const k = o.findIndex(x => re.test(x));
          if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue; }
          if (waited++ < 8) { await t.frames(6); continue; }
        }
        if (await g(`ctx.dialogOpen`)) await t.tap(0); else await t.frames(6);
      }
      t.check(label, false, "never reached: " + done + " · " + (await dialog()).slice(0, 160));
      return false;
    }
    async function use(id) {
      await g(`(() => { const r = ${R}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false; const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z; r.collide && r.collide(o.position, 0.32); r.vel.set(0, 0, 0); return true; })()`);
      await t.frames(4);
      const near = await g(`${R}.near ? ${R}.near.id : null`);
      if (near === id) await t.tap(0); else await g(`(() => { const r = ${R}; r.use(r.hots.find(h => h.id === ${JSON.stringify(id)})); return true; })()`);
      await t.frames(3);
    }
    const flush = () => g(`(() => { let n = 0; while (ctx.dialogOpen && n++ < 10) { const b = document.querySelector("#dialog .opt"); if (b) b.click(); else break; } return true; })()`);
    const perf = async (frames) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { frames: P.n, calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
    };
    /** Stand her at world (x, z) facing h (world). */
    const stand = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return true; })()`);
    const toStreet = async label => {
      for (let i = 0; i < 3 && await g(`ctx.state === "interior"`); i++) { await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior" || (window.__interiors.room && window.__interiors.room.def.id === "ilLobby" && window.__interiors.room.ready)`, label + " (out)", 30000); await t.frames(20); }
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, label, 30000);
    };
    const IL = (o) => g(`(ctx.il.IL.force = ${o ? JSON.stringify(o) : "null"}, true)`);

    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    // (a TKA stay in New York, not slept in: nothing here may touch it)
    await g(`(ctx.hotel.debug.SAVE.stay = { day: "x", kind: "room", until: Date.now() + 20 * 3600000, suite: false, from: "paid", room: 214, robe: false, rs: 0, slept: 0 }, ctx.ilhotel.debug.reset(), ctx.perks && ctx.perks.debug.reset(), true)`);
    const tka0 = await g(`JSON.stringify(ctx.hotel.debug.SAVE.stay)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(1800), true)`);
    await IL({ day: 2, hour: 11 });
    await t.frames(20);

    await step("data", async () => {
      const P = await g(`ctx.ilhotel.places("jerusalem").map(p => p.kind + ":" + p.id + ":" + p.price)`);
      t.check("Jerusalem's data declares three beds: the King Dovid, a hostel bunk, Ruchie's couch (free)", P.length === 3 && P.some(x => x.startsWith("hotel:jerusalem:kingdovid")) && P.some(x => x.startsWith("hostel:")) && P.includes("couch:jerusalem:ruchie:0"), JSON.stringify(P));
      const B = await g(`(() => { const W = ctx.ilhotel.debug.W; let calls = 0; W.group && W.group.traverse(o => { if (o.isMesh) calls++; }); return { town: W.town, n: W.places.length, calls, tris: W.tris, out: W.places.map(p => !!p.out) }; })()`);
      t.check(`the fronts stand, merged (${B.calls} draw calls, ${B.tris} triangles for all three)`, B.town === "jerusalem" && B.n === 3 && B.calls <= 14 && B.tris < 60000 && B.out.every(Boolean), JSON.stringify(B));
      // the doorsteps are free ground (nothing solid where she comes back out) and Yaffo's sidewalk stays clear past the hotel
      const free = await g(`(() => { const T = ctx.town.debug.S.T, bad = []; for (const P of ctx.ilhotel.debug.W.places) { const o = P.out; for (const c of T.near(o.x, o.z)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - o.x, c.z - o.z) < c.r + 0.3) { bad.push(P.id + ":" + (c.kind || "")); break; } } }
        const D = ctx.town.debug, O = D.PL.ORIGIN; for (let a = 186; a <= 255; a += 1.5) { const p = D.pt("Yaffo St", a, 9.4), x = O.x + p.x, z = O.z + p.z; for (const c of T.near(x, z)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - x, c.z - z) < c.r + 0.25) { bad.push("yaffo@" + a + ":" + c.kind); break; } } } return bad; })()`);
      t.check("every doorstep is free ground, and Yaffo's sidewalk past the King Dovid is clear", free.length === 0, JSON.stringify(free));
      t.check("📍 each place is on the 📱 Map with what you get there", await g(`["kingdovid", "hostel", "ruchie"].every(id => { const p = ctx.pins.get("ilhotel:jerusalem:" + id); return p && /Rested/.test(ctx.pins.goodOf ? ctx.pins.goodOf(p) : "Rested"); })`));
    });

    await step("kingdovid", async () => {
      const kd = await g(`(() => { const P = ctx.ilhotel.debug.place("jerusalem:kingdovid"); return { w: P.world, out: P.out }; })()`);
      // the front, from across Yaffo St
      await stand(kd.w.x + kd.w.nx * 22, kd.w.z + kd.w.nz * 22, kd.out.h + Math.PI);
      await t.frames(40);
      await t.shot("ilhotel-kingdovid-front");
      await stand(kd.out.x, kd.out.z, kd.out.h + Math.PI);
      await t.frames(8);
      const lab = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
      t.check(`✋ at the doors: "${lab}"`, /KING DOVID/.test(String(lab)), String(lab));
      await t.tap(0);
      if (!await inRoom("ilLobby", "into the King Dovid's lobby")) return;
      await t.frames(30);
      const L = await g(`(() => { const r = ${R}; return { people: r.people.length, crowd: r.data.crowd ? r.data.crowd.agents.length : 0, hots: r.hots.map(h => h.id) }; })()`);
      t.check(`the lobby has its people (${L.people} named + ${L.crowd} guests): desk, concierge, doorman, pianist`, L.people >= 4 && L.crowd >= 8 && ["ilDesk", "ilConcierge", "ilBuffet", "ilLift", "ilPiano"].every(h => L.hots.includes(h)), JSON.stringify(L));
      const pf = await perf(40);
      t.check(`the lobby on a phone: ${pf.calls} draw calls (max ${pf.maxCalls}), ${pf.tris} triangles`, pf.maxCalls <= 110 && pf.maxTris < 400000, JSON.stringify(pf));
      await g(`(() => { const r = ${R}; r.lulu.obj.position.set(0, 0, 1.2); r.lulu.obj.rotation.y = Math.PI; r.updateCamera(0, true); return true; })()`);
      await t.frames(20);
      await t.shot("ilhotel-lobby");
      // book a room (420): the ONE stays engine, Israel's clock, this feature's own save
      await setCoins(5000);
      await use("ilDesk");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().place === "jerusalem:kingdovid"`, "book a room at the desk", /^Book A room/);
      const s = await g(`(() => { const s = ctx.ilhotel.stay(); return { kind: s.kind, room: s.room, hrs: Math.round((s.until - Date.now()) / 3600000) }; })()`);
      t.check(`booked: ${s.kind} ${s.room}, until noon tomorrow (Israel's) · −420`, s.kind === "room" && s.hrs > 0 && s.hrs <= 37 && (await coins()) === 4580, JSON.stringify(s));
      t.check("…and the TKA's stay in New York is untouched", (await g(`JSON.stringify(ctx.hotel.debug.SAVE.stay)`)) === tka0 && (await g(`ctx.hotel.stay() && ctx.hotel.stay().room === 214`)));
      t.check("the engine is the TKA's own (features/hotel/stay.js, the ilhotel config)", await g(`ctx.ilhotel.debug.ST.stays.cfg.shop === "ilhotel" && ctx.ilhotel.debug.ST.stays.cfg.offsetH === 7 && typeof ctx.hotel.debug.stays.book === "function"`));
      await talk(`__lulu3d.state === "ilLift" || (${R} && ${R}.def.id === "ilRoom")`, "the key → go up", /^Go up/);
      if (!await inRoom("ilRoom", "the lift → her room")) return;
      await t.frames(30);
      await t.shot("ilhotel-room");
      const rp = await perf(30);
      t.check(`her room on a phone: ${rp.maxCalls} draw calls`, rp.maxCalls <= 80, JSON.stringify(rp));
    });

    await step("window", async () => {
      if (!await g(`${R} && ${R}.def.id === "ilRoom"`)) return;
      const mix = async (lbl, w, h) => {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(8);
        await g(`(ctx.ilhotel.debug.RM.hold = true, ctx.ilhotel.debug.lookOut(${R}, ${R}.data.P), true)`);
        await t.frames(30);
        const m = await g(`ctx.ilhotel.debug.roomViewMix()`);
        return m;
      };
      const out = {};
      for (const [vp, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) {
        for (const nt of ["day", "night"]) {
          await IL({ day: 2, hour: nt === "day" ? 11 : 22 });
          await g(`(ctx.ilhotel.debug.stopLook(${R}), ${R}.data.nightT = 0, true)`);
          await t.frames(4);
          const m = await mix(`${vp}-${nt}`, w, h);
          out[vp + "-" + nt] = m;
          const lit = await g(`${R}.data.view.night === ${nt === "night"}`);
          t.check(`🪟 the window (${vp}, ${nt}): across the valley to the Old City's walls — walls ${Math.round(m.walls * 100)} %, the city above them ${Math.round(m.city * 100)} %, the valley ${Math.round(m.valley * 100)} %, sky ${Math.round(m.sky * 100)} %, room ${Math.round(m.room * 100)} %`,
            m.walls >= 0.12 && m.walls + m.city >= 0.2 && m.sky >= 0.2 && m.sky <= 0.45 && m.valley <= 0.5 && m.room <= 0.1 && m.void === 0 && lit, JSON.stringify(m));
          await t.shot(`ilhotel-window-${vp}-${nt}`);
        }
      }
      await g(`(ctx.ilhotel.debug.RM.hold = false, ctx.ilhotel.debug.stopLook(${R}), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
      await IL({ day: 2, hour: 11 });
    });

    await step("sleep", async () => {
      if (!await g(`${R} && ${R}.def.id === "ilRoom"`)) return;
      await g(`(ctx.perks.give("jetlag", { mins: 10, quiet: true }), true)`);
      await use("ilBed");
      await t.until(`window.__interiors.room.data.morning && __lulu3d.ctx.ilhotel.stay().slept > 0`, "sleep till morning", 20000);
      await t.frames(30);
      const pk = await g(`(() => { const L = ctx.perks.list(); return { rested: (L.find(b => b.id === "rested") || {}).left || 0, jet: ctx.perks.has("jetlag") }; })()`);
      t.check(`😴 a night at the King Dovid: Rested (${Math.round(pk.rested / 60)} min), jet lag gone`, pk.rested > 150 * 60 && !pk.jet, JSON.stringify(pk));
      // the next run starts IN that room, in Jerusalem, in the morning
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("title"), true)`);
      await t.frames(10);
      await g(`L3.startRun({ mode: "cruise" })`);
      const woke = await inRoom("ilRoom", "the next run starts in her room at the King Dovid", 120000);
      if (woke) {
        await t.frames(30);
        const w = await g(`({ morning: !!${R}.data.morning, town: ctx.town.active && ctx.town.id, place: ${R}.data.P.id, woke: ctx.ilhotel.stay().woke })`);
        t.check("…in the morning, in Jerusalem (once a night)", w.morning && w.town === "jerusalem" && w.place === "jerusalem:kingdovid" && w.woke === 1, JSON.stringify(w));
        // down the lift → the lobby → out of the doors onto Yaffo St
        await g(`(${R}.leave(), true)`);
        await inRoom("ilLobby", "the lift down to the lobby", 30000);
        await IL({ day: 3, hour: 8 });
        await use("ilBuffet");
        await t.until(`__lulu3d.ctx.perks.has("fed")`, "breakfast served", 15000);
        const bf = await g(`({ fed: ctx.perks.has("fed"), b: ctx.ilhotel.stay() && ctx.ilhotel.stay().breakfast, room: window.__interiors.room && window.__interiors.room.def.id })`);
        t.check("🍳 the forty-salad breakfast → Fed (a guest, once a stay)", bf.fed && bf.b === 1, JSON.stringify(bf));
        await toStreet("out of the King Dovid onto Yaffo St");
        const o = await g(`(() => { const P = ctx.ilhotel.debug.place("jerusalem:kingdovid"), p = ctx.foot.pos; return +Math.hypot(p.x - P.out.x, p.z - P.out.z).toFixed(1); })()`);
        t.check(`…standing at the King Dovid's doors (${o} m)`, o < 2.5);
      }
      t.check("the TKA's stay in New York is still untouched", (await g(`JSON.stringify(ctx.hotel.debug.SAVE.stay)`)) === tka0);
    });

    await step("shabbos", async () => {
      // Friday night in Jerusalem: no payments at the desk; a booked stay goes on (the Shabbos lift)
      await IL({ day: 5, hour: 20.5 });
      const P = `ctx.ilhotel.debug.place("jerusalem:kingdovid")`;
      await t.L(`import("./js/core/save.js").then(m => { window.__wc = () => m.wallet.coins; })`);
      const r2 = await g(`(() => { const ST = ctx.ilhotel.debug.ST, s0 = ST.SAVE.stay; ST.SAVE.stay = null; const c0 = __wc(); const b = ST.book(${P}, "room"); const hostel = ST.book(ctx.ilhotel.debug.place("jerusalem:hostel"), "bunk"); const couch = ST.book(ctx.ilhotel.debug.place("jerusalem:ruchie"), "couch", { price: 0 }); const out = { why: b.why, hostel: hostel.why, couch: couch.ok, paid: c0 - __wc(), sh: ST.shabbosAt(${P}) }; ST.SAVE.stay = s0; return out; })()`);
      t.check("🕯️ Shabbos (by Israel's clock): no payments at the desk or the hostel — family's couch still free", r2.sh && r2.why === "shabbos" && r2.hostel === "shabbos" && r2.couch && r2.paid === 0, JSON.stringify(r2));
      // the lobby on Shabbos: full of families; her booked room still goes on — the Shabbos lift
      await g(`(window.__ilEnter = ctx.ilhotel.debug.enter(${P}), true)`);
      if (await inRoom("ilLobby", "the lobby on Shabbos")) {
        await t.frames(30);
        const L = await g(`({ sh: ${R}.data.shabbos, crowd: ${R}.data.crowd.agents.length })`);
        t.check(`…the lobby full of families (${L.crowd} people)`, L.sh && L.crowd >= 16, JSON.stringify(L));
        await t.shot("ilhotel-lobby-shabbos");
        await g(`(window.__lifts = [], ctx.on ? 0 : 0, true)`);
        await use("ilLift");
        const card = await t.until(`(document.getElementById("abroadCard") || {}).textContent && /Shabbos elevator/.test(document.getElementById("abroadCard").textContent)`, "the Shabbos lift's card", 8000);
        t.check("…a booked room goes on: the Shabbos lift (every floor)", card);
        await inRoom("ilRoom", "up in the Shabbos lift", 30000);
        await toStreet("back out on Shabbos");
      }
      await IL({ day: 2, hour: 11 });
    });

    await step("broke", async () => {
      if (await g(`ctx.state === "interior"`)) await toStreet("back on the street");
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), ctx.perks.clear("fed"), ctx.perks.clear("rested"), true)`);
      await setCoins(0);
      // the hostel: a bunk costs coins — she has none
      const H = await g(`ctx.ilhotel.debug.place("jerusalem:hostel").out`);
      await stand(H.x, H.z, H.h + Math.PI);
      await t.frames(30);
      await t.shot("ilhotel-hostel-front");
      await g(`(ctx.ilhotel.debug.enter(ctx.ilhotel.debug.place("jerusalem:hostel")), true)`);
      if (await inRoom("ilHostel", "into the hostel")) {
        await t.frames(30);
        await t.shot("ilhotel-hostel");
        await use("ilHostDesk");
        await talk(`ctx.ilhotel.debug.RM.log.some(e => e.ev === "no")`, "the hostel's desk says no", /^A bunk/, 60);
        await flush();
        t.check("broke at the hostel: no bunk, never below 0", (await g(`!ctx.ilhotel.stay()`)) && (await coins()) === 0);
        await toStreet("out of the hostel");
      }
      // Dodah Ruchie: free, always
      await g(`(ctx.ilhotel.debug.enter(ctx.ilhotel.debug.place("jerusalem:ruchie")), true)`);
      if (await inRoom("ilCouch", "up to Dodah Ruchie's")) {
        await t.frames(30);
        await t.shot("ilhotel-couch");
        await use("ilRuchie");
        await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().kind === "couch"`, "Ruchie: stay the night", /^Stay the night/);
        await flush();
        await t.frames(10);
        await use("ilCouchBed");
        await t.until(`window.__interiors.room.data.morning && __lulu3d.ctx.ilhotel.stay().slept > 0`, "sleep on the couch", 20000);
        await t.until(`__lulu3d.ctx.perks.has("fed")`, "Ruchie feeds her in the morning", 20000);
        t.check("🛋️ broke → Ruchie's couch: free, Rested + Fed, never below 0", (await g(`ctx.perks.has("rested") && ctx.perks.has("fed")`)) && (await coins()) === 0);
        await toStreet("out of Ruchie's");
      }
      await setCoins(5000);
    });

    await step("connect", async () => {
      // 🤝 grand hotels talk: a TKA suite guest → the King Dovid's desk offers the suite at the room's price (features/connect)
      if (await g(`ctx.state === "interior"`)) await toStreet("back on the street (connect)");
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), ctx.ilhotel.debug.ST.SAVE.tka = 1, ctx.connect && ctx.connect.debug && ctx.connect.debug.reset && ctx.connect.debug.reset(), true)`);
      await setCoins(5000);
      await g(`(ctx.ilhotel.debug.enter(ctx.ilhotel.debug.place("jerusalem:kingdovid")), true)`);
      if (!await inRoom("ilLobby", "into the lobby (connect)")) return;
      const off = await t.until(`(() => { const o = __lulu3d.ctx.connect && __lulu3d.ctx.connect.offer; return !!(o && o.where === "ilLobby"); })()`, "the desk has heard (a connect offer)", 20000);
      if (!off) return;
      await flush();
      await use("ilDesk");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().kind === "suite"`, "the suite at the room's price", /^The suite at the room's price/);
      t.check("🤝 a TKA suite guest: the King Dovid's suite at the room's price (−420, not 1,200)", (await coins()) === 4580 && await g(`ctx.ilhotel.stay().why === "upgrade"`), String(await coins()));
      await talk(`__lulu3d.state === "ilLift" || (${R} && ${R}.def.id === "ilRoom")`, "the suite: go up", /^Go up/);
      if (await inRoom("ilRoom", "up to the suite")) { await t.frames(30); t.check("…the suite is bigger than a room", await g(`${R}.data.suite && ${R}.bounds.x1 - ${R}.bounds.x0 > 11`)); await t.shot("ilhotel-suite"); const sp = await perf(30); t.check(`the suite on a phone: ${sp.maxCalls} draw calls`, sp.maxCalls <= 80, JSON.stringify(sp)); }
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), ctx.ilhotel.debug.ST.SAVE.tka = 0, true)`);
      await toStreet("out after the upgrade");
      await setCoins(5000);
    });

    await step("switch", async () => {
      // golden rule 13 — she gets what she came for: booked at the hostel, she walks into the King Dovid → one bed a night,
      // but the desk offers the way forward (cancel the bunk, no refund) and carries on into the booking
      if (await g(`ctx.state === "interior"`)) await toStreet("back on the street (switch)");
      await IL({ day: 2, hour: 11 });
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), true)`);
      await setCoins(5000);
      await g(`ctx.ilhotel.debug.ST.book(ctx.ilhotel.debug.place("jerusalem:hostel"), "bunk").ok`);
      await g(`(ctx.ilhotel.debug.enter(ctx.ilhotel.debug.place("jerusalem:kingdovid")), true)`);
      if (!await inRoom("ilLobby", "into the lobby (switch)")) return;
      await t.frames(10); await flush();
      await use("ilDesk");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().place === "jerusalem:kingdovid"`, "cancel the bunk → book here", /^(Cancel my bed at|Book A room)/);
      t.check("🛏️ booked elsewhere: the desk offers 'cancel and stay here' and the booking goes on (−25 bunk, −420 room, no refund)", (await coins()) === 4555 && await g(`ctx.ilhotel.debug.RM.log.some(e => e.ev === "switch")`), String(await coins()));
      await talk(`!ctx.dialogOpen`, "the key — later", /^Later/, 30);
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), true)`);
      await toStreet("out after the switch");
      await setCoins(5000);
    });

    await step("stub", async () => {
      // a hotel from a town's data ALONE: a "tower" entry with the sea (Tel Aviv's shape) on a free lot of this town
      if (await g(`ctx.state === "interior"`)) await toStreet("back on the street (stub)");
      await g(`ctx.ilhotel.debug.ST.endStay("test")`);
      const ok = await g(`(() => { const def = ctx.town.towns.jerusalem; def.hotel = [].concat(def.hotel).filter(h => h.id !== "stubsea").concat([{ id: "stubsea", style: "tower", view: "sea", lot: { x0: 40, x1: 72, z0: 150, z1: 180 }, door: { x: 56, z: 150, ry: Math.PI }, rooms: [{ id: "room", price: 260 }, { id: "suite", price: 700 }] }]);
        ctx.ilhotel.debug.build(def); return ctx.ilhotel.debug.W.places.some(p => p.id === "jerusalem:stubsea" && p.out); })()`);
      t.check("a hotel from data alone: the stub tower stands, with its door", ok);
      const P = `ctx.ilhotel.debug.place("jerusalem:stubsea")`;
      const so = await g(`${P}.out`);
      await stand(so.x + Math.sin(so.h) * 26, so.z + Math.cos(so.h) * 26, so.h + Math.PI);
      await t.frames(30);
      await t.shot("ilhotel-stub-tower-front");
      await g(`(ctx.ilhotel.debug.enter(${P}), true)`);
      if (!await inRoom("ilLobby", "into the stub tower's lobby")) return;
      await t.frames(20);
      t.check("…its lobby is the tower's (the place's own name)", await g(`${R}.data.P.id === "jerusalem:stubsea" && ${R}.data.P.style === "tower"`));
      await use("ilDesk");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().place === "jerusalem:stubsea"`, "book at the stub tower", /^Book a sea-view room/);
      t.check("…booked at its data's price (260)", (await coins()) === 4740);
      await talk(`__lulu3d.state === "ilLift" || (${R} && ${R}.def.id === "ilRoom")`, "go up", /^Go up/);
      if (!await inRoom("ilRoom", "the tower room")) return;
      for (const [vp, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
        await g(`(ctx.ilhotel.debug.RM.hold = true, ctx.ilhotel.debug.stopLook(${R}), ctx.ilhotel.debug.lookOut(${R}, ${R}.data.P), true)`);
        await t.frames(20);
        const m = await g(`ctx.ilhotel.debug.roomViewMix()`);
        t.check(`🌅 the balcony (${vp}): mostly the sea — sea ${Math.round(m.sea * 100)} %, beach ${Math.round(m.beach * 100)} %, sky ${Math.round(m.sky * 100)} %, room ${Math.round(m.room * 100)} %`, m.sea >= 0.35 && m.sea >= m.sky && m.room <= 0.12 && (m.balcony || 0) <= 0.35 && m.void === 0, JSON.stringify(m));
        await t.shot(`ilhotel-stub-balcony-${vp}`);
      }
      await g(`(ctx.ilhotel.debug.RM.hold = false, ctx.ilhotel.debug.stopLook(${R}), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("title"), true)`);
      await t.frames(10);
      await g(`L3.startRun({ mode: "cruise" })`);
      if (await inRoom("ilRoom", "the next run starts in the stub tower's room", 120000)) t.check("…the stub tower's room", await g(`${R}.data.P.id === "jerusalem:stubsea"`));
    });

    await step("telaviv", async () => {
      // 🏖️ Tel Aviv's own beds — its town data (telaviv.js › hotel + beds) + this feature's names and lines: The Sababa Sands
      // (a tower on the sea; NOT a Shabbos-keeping place — the city stays open) and a beach hostel; no Dodah here, so broke
      // → the hostel offers the sherut to Ruchie's couch in Jerusalem (broke rides free)
      if (await g(`ctx.state === "interior"`)) await toStreet("back on the street (telaviv)");
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), true)`);
      await IL({ day: 2, hour: 11 });
      await setCoins(5000);
      await g(`ctx.abroad.intercity("telaviv")`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "the sherut to Tel Aviv", 120000)) return;
      await g(`(ctx.law && ctx.law.hold && ctx.law.hold(1800), true)`);
      await t.frames(20);
      const tw = `ctx.ilhotel.debug.place("telaviv:tlvSeaHotel")`, hs = `ctx.ilhotel.debug.place("telaviv:tlvHostel")`;
      const pl = await g(`({ ids: ctx.ilhotel.debug.W.places.map(p => p.id), name: ${tw} && ${tw}.name, hostel: ${hs} && ${hs}.name, sh: !!(${tw} && ${tw}.shabbos) })`);
      t.check(`🏖️ Tel Aviv's beds stand: ${pl.name} (on the sea) + ${pl.hostel}`, pl.ids.includes("telaviv:tlvSeaHotel") && pl.ids.includes("telaviv:tlvHostel") && pl.name === "The Sababa Sands" && !pl.sh, JSON.stringify(pl));
      const so = await g(`${tw}.out`), ho = await g(`${hs}.out`);
      await stand(so.x + Math.sin(so.h) * 46, so.z + Math.cos(so.h) * 46, so.h + Math.PI);
      await t.frames(40);
      await t.shot("ilhotel-tlv-front");
      await stand(ho.x + Math.sin(ho.h) * 9, ho.z + Math.cos(ho.h) * 9, ho.h + Math.PI);
      await t.frames(30);
      await t.shot("ilhotel-tlv-hostel-front");
      await stand(so.x, so.z, so.h + Math.PI);
      await t.frames(8);
      const lab = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
      t.check(`✋ at the tower's doors: "${lab}"`, /SABABA/i.test(String(lab)), String(lab));
      await g(`(ctx.ilhotel.debug.enter(${tw}), true)`);
      if (!await inRoom("ilLobby", "into the Sababa Sands' lobby")) return;
      await t.frames(30);
      await g(`(() => { const r = ${R}; r.lulu.obj.position.set(0, 0, 1.2); r.lulu.obj.rotation.y = Math.PI; r.updateCamera(0, true); return true; })()`);
      await t.frames(20);
      await t.shot("ilhotel-tlv-lobby");
      await setCoins(5000);
      await use("ilDesk");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().place === "telaviv:tlvSeaHotel"`, "book a sea-view room", /^Book A sea-view room/);
      t.check("…booked a sea-view room at its town data's price (−360)", (await coins()) === 4640, String(await coins()));
      await talk(`__lulu3d.state === "ilLift" || (${R} && ${R}.def.id === "ilRoom")`, "the key → go up (Tel Aviv)", /^Go up/);
      if (!await inRoom("ilRoom", "up to the sea-view room")) return;
      for (const [ph, hr] of [["day", 11], ["sunset", 18]]) {
        await IL({ day: 2, hour: hr });
        for (const [vp, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) {
          await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
          await g(`(ctx.ilhotel.debug.RM.hold = true, ctx.ilhotel.debug.stopLook(${R}), ${R}.data.nightT = 0, ctx.ilhotel.debug.lookOut(${R}, ${R}.data.P), true)`);
          await t.frames(24);
          const m = await g(`ctx.ilhotel.debug.roomViewMix()`), phase = await g(`${R}.data.view.phase`);
          t.check(`🌅 the balcony (${vp}, ${ph}): the sea — sea ${Math.round(m.sea * 100)} %, beach ${Math.round(m.beach * 100)} %, sky ${Math.round(m.sky * 100)} %, room ${Math.round(m.room * 100)} %`, m.sea >= 0.35 && m.sea >= m.sky && m.room <= 0.12 && (m.balcony || 0) <= 0.35 && m.void === 0 && phase === (ph === "day" ? "day" : "dusk"), JSON.stringify(m) + " " + phase);
          await t.shot(`ilhotel-tlv-sea-${vp}-${ph}`);
        }
      }
      await g(`(ctx.ilhotel.debug.RM.hold = false, ctx.ilhotel.debug.stopLook(${R}), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await IL({ day: 2, hour: 22 });
      await use("ilBed");
      await t.until(`window.__interiors.room.data.morning && __lulu3d.ctx.ilhotel.stay().slept > 0`, "a night on the sea", 20000);
      await IL({ day: 3, hour: 8 });
      // (this test's URL says town=jerusalem, which pins every run's start to Jerusalem: this one run starts where she's
      // staying, as a real reload in Tel Aviv would — abroad's S.at, set after the URL's own run:start listener)
      await t.L(`import("./js/core/ctx.js").then(m => { if (!window.__tlvHook) { window.__tlvHook = true; m.on("run:start", () => { if (window.__tlvNext) { window.__tlvNext = false; m.ctx.abroad.debug.S.at = "telaviv"; } }); } window.__tlvNext = true; return true; })`);
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("title"), true)`);
      await t.frames(10);
      await g(`L3.startRun({ mode: "cruise" })`);
      if (await inRoom("ilRoom", "the next run starts in the Sababa Sands", 120000)) {
        await t.frames(20);
        const w = await g(`({ town: ctx.town.active && ctx.town.id, place: ${R}.data.P.id, morning: !!${R}.data.morning })`);
        t.check("…the next run starts in her room on the sea, in Tel Aviv, in the morning", w.town === "telaviv" && w.place === "telaviv:tlvSeaHotel" && w.morning, JSON.stringify(w));
      }
      // broke in Tel Aviv: no bunk — but never stranded (the sherut to Ruchie's, broke rides free, never below 0)
      await toStreet("out of the Sababa Sands");
      await g(`(ctx.ilhotel.debug.ST.endStay("test"), true)`);
      await IL({ day: 3, hour: 21 });
      await setCoins(10);
      await g(`(ctx.ilhotel.debug.enter(${hs}), true)`);
      if (!await inRoom("ilHostel", "into the beach hostel")) return;
      await t.frames(20);
      await use("ilHostDesk");
      await talk(`__lulu3d.state !== "interior" || ctx.ilhotel.debug.RM.log.some(e => e.ev === "stranded")`, "broke at the beach hostel → the sherut", /^(A bunk|🚐 The sherut)/, 80);
      const back = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "the sherut to Jerusalem", 120000);
      t.check("🚐 broke in Tel Aviv: the hostel's desk offers the sherut to Ruchie's — she's in Jerusalem, never below 0", back && (await coins()) === 0 && !(await g(`ctx.ilhotel.stay()`)), String(await coins()));
      await setCoins(5000);
    });

    t.check("the TKA's stay in New York, at the end: untouched", (await g(`JSON.stringify(ctx.hotel.debug.SAVE.stay)`)) === tka0);
    await g(`(ctx.hotel.debug.SAVE.stay = null, ctx.ilhotel.debug.reset(), ctx.il.IL.force = { day: 1 }, true)`);
  },
};
