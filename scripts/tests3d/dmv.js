// 🪪 features/dmv — the DMV + licence points (roadmap 53). Points come from camera tickets (READ from ctx.cameras: a
// dismissed / "lost" ticket has none, one that turns up again has them again) + court convictions for driving charges
// (law:verdict) · they fade after TUNE.fade real days · TUNE.limit at once → suspended (the 📱 licence stamped) · a
// suspended-licence stop only on the highway, herself at the wheel (⚡ AUTO / in town / on foot → none) and it never takes
// the car · the Midwood DMV on Avenue K: its ✋ door, inside — take a number, the line really moves, window 1 refuses only
// without a called number (one plain line), then ASKS (golden rule 13): the fee (never below 0, what she has), the
// written test, the road test booked → features/parking's START box starts a run for it → level 1 parked = licence back ·
// a suspension also ends by itself after TUNE.wait real days · in Israel / off: nothing.
const W = require("../lib/qawatch.js");

module.exports = {
  name: "dmv",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,cityhall,cameras,phone,places,foot,parking,dmv",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const D = `ctx.dmv.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const st = () => g(`L3.state`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const c = m.wallet.coins; if (c > ${n}) m.wallet.spend(c - ${n}); else m.wallet.add(${n} - c); return m.wallet.coins; })`);
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    const room = expr => g(`(() => { const r = window.__interiors.room; return ${expr}; })()`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const tick = () => g(`(${D}.LC.licenceTick(ctx.dmv.live()), true)`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    async function answer(re, max = 120) {
      for (let i = 0; i < max; i++) {
        const o = await opts();
        if (o.length) {
          const idx = o.findIndex(x => re.test(x));
          if (idx < 0) return false;
          await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${idx}])`);
          await t.frames(3);
          return true;
        }
        if (!await g(`ctx.dialogOpen`)) return false;
        await t.tap(0); await t.frames(2);
      }
      return false;
    }
    const drain = async (n = 30) => { for (let i = 0; i < n && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) return; await t.tap(0); await t.frames(2); } };
    /** A camera ticket of her own on file (the stage the ladder would have reached). */
    let tid = 900;
    const ticket = (kind, stage, daysAgo = 0) => g(`(() => { const S = ctx.cameras.debug.S; S.tickets.push({ id: ${++tid}, town: "midwood", cam: "x", kind: ${JSON.stringify(kind)}, where: "Ocean Parkway", mph: 41, limit: 25, fine: 40,
      at: ${D}.LC.now() - ${daysAgo} * 86400000, t0: 0, stage: ${JSON.stringify(stage)}, refs: [], unread: false, photo: "" });
      const k = S.tickets[S.tickets.length - 1]; if (k.stage !== "new" && k.stage !== "paid") k.refs.push(ctx.cityhall.tax.addLine("fine", "test", 40, { ticket: k.id }).ref); return ${tid}; })()`);
    const pts = () => g(`ctx.dmv.points()`);

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await playing();
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), true)`);
    await W.install(t);
    t.check("ctx.dmv + the room exist, live on a test page with &enable=dmv", await g(`!!(ctx.dmv && ctx.dmv.live() && ctx.interiors.dmv)`));
    await g(`(ctx.cameras.debug.S.tickets = [], ${D}.S.recs = [], ${D}.S.spent = {}, ${D}.S.susp = null, true)`);

    // ════ points: camera tickets read from ctx.cameras; dismissed / lost = none; the court adds; they fade ════
    await step("points", async () => {
      t.check("a clean licence: 0 points", await pts() === 0);
      const a = await ticket("pkwy", "new");
      t.check("a flash not yet in the mail: no points yet", await pts() === 0);
      await g(`(k => { k.stage = "mailed"; k.refs.push(ctx.cityhall.tax.addLine("fine", "test", 40, { ticket: k.id }).ref); return true; })(ctx.cameras.debug.S.tickets.find(x => x.id === ${a}))`);
      t.check("the notice in the mail: Ocean Parkway = 2 points", await pts() === 2);
      await ticket("school", "late");
      t.check("a school-zone ticket = 3 more (5)", await pts() === 5);
      const lost = await g(`ctx.cameras.lose(${a}, 999)`);
      t.check(`the mayor "loses" the parkway ticket → its points go with it (${lost} coins waived)`, await pts() === 3);
      await g(`ctx.cameras.unlose(${a})`);
      t.check("…and it turns up in the paper → its points are back", await pts() === 5);
      await emit("law:verdict", { verdict: "fine", charges: ["SPEEDING", "RECKLESS DRIVING"] });
      t.check("guilty of SPEEDING + RECKLESS DRIVING → +8 (one verdict's cap) = 13", await pts() === 13);
      await emit("law:verdict", { verdict: "dismissed", charges: ["HIT AND RUN"] });
      await emit("law:verdict", { verdict: "fine", charges: ["SERIAL JAYWALKING"] });
      t.check("dismissed / not a driving charge → no points", await pts() === 13);
      await ticket("pkwy", "paid", 20);
      t.check("a ticket from 20 days ago has faded", await pts() === 13);
      const recs = await g(`ctx.dmv.records().map(r => [r.src, r.pts, r.faded])`);
      t.check(`records list every source (${JSON.stringify(recs)})`, recs.some(r => r[0] === "court") && recs.some(r => r[0] === "camera" && r[2]));
    });

    // ════ suspended at 11: the 📱 licence is stamped; a stop only on the highway, herself at the wheel ════
    await step("suspended", async () => {
      await tick();
      t.check("13 points ≥ 11 → SUSPENDED", await g(`ctx.dmv.suspended()`));
      t.check("the 📱 › 💬 pinned licence row shows", await g(`ctx.phone.pins().includes("dmv")`));
      t.check("the card says SUSPENDED", await g(`/SUSPENDED/.test(${D}.cardHtml())`));
      await playing();
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); await playing(); }
      t.check(`on the highway, at the wheel → a stop can happen (${await g(`ctx.dmv.stopBlocked()`)})`, await g(`ctx.dmv.stopBlocked() === ""`));
      await g(`(ctx.G.selfDriving = true, true)`);
      t.check("⚡ AUTO drives → no stop", await g(`ctx.dmv.stopBlocked() === "auto"`));
      await g(`(ctx.G.selfDriving = false, true)`);
      t.check("an ambulance / cruiser with its siren on → no stop", await g(`(() => { const r = ctx.rides; ctx.rides = { siren: true }; const w = ctx.dmv.stopBlocked(); ctx.rides = r; return w; })() === "siren"`));
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
      t.check("on foot → no stop", await g(`ctx.dmv.stopBlocked() !== ""`));
      await playing();
      await g(`(ctx.law.hold(0), true)`);
      const ok = await g(`${D}.stopNow()`);
      await t.frames(6);
      t.check("a suspended-licence stop pulls her over (lawBust)", ok && await st() === "lawBust");
      await g(`(L3.setState("playing"), ctx.law.hold(9999), true)`);
      await t.frames(5);
    });

    // ════ the DMV: Midwood, Avenue K — the door, the line, window 1 asks, the fee, the test, the road test ════
    await step("office", async () => {
      await playing();
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
      const info = await g(`(() => { const sp = ctx.dmv.spot(); if (!sp) return null; const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {}); return { d: n.d, street: n.street && n.street.name }; })()`);
      t.check(`the DMV's door is on Avenue K's sidewalk (${JSON.stringify(info)})`, !!info && info.street === "Avenue K" && Math.abs(info.d) > 4 && Math.abs(info.d) < 16);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
      // the building from the street (a screenshot)
      await g(`(() => { const sp = ctx.dmv.spot(), ux = sp.ux != null ? sp.ux : sp.nz, uz = sp.uz != null ? sp.uz : -sp.nx; const f = ctx.foot.pos, x = sp.x + sp.nx * 15 + ux * 7, z = sp.z + sp.nz * 15 + uz * 7; f.set(x, 0.05, z); ctx.foot.vel.set(0, 0, 0); ctx.foot.obj.position.copy(f);
        const tx = sp.x - sp.nx * 4 + ux * 3, tz = sp.z - sp.nz * 4 + uz * 3; const F = ctx.cam.free; if (F) { F.yaw = Math.atan2(tx - x, tz - z); F.pitch = 0.12; F.idle = 0; } ctx.foot.obj.rotation.y = Math.atan2(tx - x, tz - z); return true; })()`);
      await t.frames(50);
      await t.shot("dmv-street");
      await g(`(() => { const sp = ctx.dmv.spot(), F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(8);
      const pr = await t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "") + " | " + ((document.getElementById("tx_foot_hand") || {}).textContent || "")`);
      t.check(`✋ at the door offers ENTER THE DMV (${pr.slice(0, 60)})`, /DMV/.test(pr));
      await W.reset(t);
      await setCoins(25);
      await g(`ctx.dmv.enter()`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "dmv"`, "inside the DMV", 60000)) return;
      { const air = await require("../lib/floating.js")(t, { room: true, below: 0.8 }); t.check("the stools at the test computers stand on something", air.length === 0, air.slice(0, 5).join(" | ")); }
      await t.frames(30);
      { const far = await require("../lib/reach.js")(t); t.check("she can walk to every ✋ in it, and it is offered there", far.length === 0, far.join(" · ")); }
      await room(`(r.lulu.obj.position.set(-4.5, 0, 1.6), r.updateCamera(0, true), true)`); await t.frames(20);
      await t.shot("dmv-waiting-room");
      // window 1 without a number: one plain line, no menu
      await room(`(r.use(r.hots.find(h => h.id === "win1")), true)`); await t.frames(4);
      // (ci/freedom: she says so in one line — with the choice to wait, or to try to cut the line)
      for (let i = 0; i < 40 && !(await opts()).length; i++) await t.frames(2);
      const o1 = await opts();
      t.check(`window 1 with no number: the clerk says take a number — wait, or try to cut (${o1.join(" · ")})`, /wait/.test(o1[0] || "") && /question/.test(o1[1] || "") && await g(`ctx.dialogOpen`));
      await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[0])`); await t.frames(4);
      await drain();
      await room(`(r.use(r.hots.find(h => h.id === "ticket")), true)`); await t.frames(4); await drain();
      const V0 = await room(`({ mine: r.data.V.mine, now: r.data.V.now })`);
      t.check(`took a number ahead in the line (${JSON.stringify(V0)})`, V0.mine > V0.now);
      // 🗝️ ci/freedom (golden rule 14): CUT THE LINE — the regulars shout; Mrs. Glick says no (3 numbers back) or yes (served now)
      { const pickOpt = async re => {
          // (a click while the line is still typing only finishes the typing: click until the choice is gone)
          const vis = () => t.L(`document.querySelector("#dialog.open") ? [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) : []`);
          let clicked = false;
          for (let i = 0; i < 240; i++) {
            const o = await vis(), k = o.findIndex(x => re.test(x));
            if (k >= 0) { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`); clicked = true; await t.frames(4); continue; }
            if (clicked) return true;
            await t.frames(2);
          }
          return false; };
        await g(`(${D}.OF.force.cut = false, ${D}.OF.force.tick = 999, true)`);
        const m0 = await room(`r.data.V.mine`);
        await room(`(r.use(r.hots.find(h => h.id === "win1")), true)`); await t.frames(4);
        t.check("🙋 she tries to cut the line", await pickOpt(/question/));
        await t.frames(30);
        t.check(`…the regulars shout, and Mrs. Glick sends her back (A-${m0} → A-${await room(`r.data.V.mine`)})`, await room(`r.data.V.mine`) === m0 + 3 && !await room(`r.data.V.called`));
        await drain();
        await t.until(`!__lulu3d.ctx.dialogOpen`, "the line's said", 5000); await t.frames(10);
        await g(`(${D}.OF.force.cut = true, true)`);
        await room(`(${D.replace("ctx.", "__lulu3d.ctx.")}.OF.cut(r, {}), true)`);
        for (let i = 0; i < 40 && !(await room(`r.data.V.called`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); }
        t.check("…tries again, and this time she's let through (served now)", await room(`r.data.V.called === true && r.data.V.mine === r.data.V.now`));
        await t.shot("dmv-cut-line");
        // (out of the window's menu: its last option is the goodbye / just chatting)
        for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { const o = await opts(); if (o.length) await t.L(`(l => l[l.length - 1].click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden"))`); else await t.tap(0); await t.frames(4); }
        await g(`(${D}.OF.force.cut = null, ${D}.OF.force.tick = null, true)`);
        await room(`(r.data.V.called = false, r.data.V.mine = r.data.V.now + 4, true)`); }
      await g(`(${D}.OF.force.tick = 0.05, true)`);
      await t.until(`__interiors.room.data.V.called`, "her number is called", 15000);
      t.check("the NOW SERVING screen reached her number", await room(`r.data.V.now === r.data.V.mine`));
      await room(`(r.use(r.hots.find(h => h.id === "win1")), true)`);
      // (tap only to move a plain LINE on — never while a QUESTION is still typing: that tap both finished the typing and
      //  answered its first option, and whether the options were out by the 6th look depended on the test clock's pace)
      const waitOpts = async () => { for (let i = 0; i < 60 && !(await opts()).length; i++) { if (!await g(`ctx.dialogOpen`)) await t.frames(2); else { await t.frames(2); if (i % 6 === 5 && !(await opts()).length && !await t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`)) await t.tap(0); } } return opts(); };
      const menu = await waitOpts();
      t.check(`window 1 ASKS what she came for (${menu.join(" | ")})`, menu.some(x => /license back/.test(x)) && menu.some(x => /points/.test(x)) && menu.length >= 3);
      await answer(/license back/);
      await waitOpts();
      t.check("the fee card says it's short (the hardship form)", /hardship/.test(await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`)));
      await answer(/Pay/);
      await drain(6);
      t.check("paid what she had (25 of 60) — never below 0", await coins() === 0 && await g(`${D}.S.susp.paid`));
      await g(`(${D}.OF.force.quiz = true, true)`);
      await answer(/written test/);
      for (let i = 0; i < 40 && !await g(`${D}.S.susp && ${D}.S.susp.quiz`); i++) { if ((await opts()).length) await answer(/./); else { await t.tap(0); await t.frames(2); } }
      t.check("the written test passed", await g(`${D}.S.susp.quiz`));
      for (let i = 0; i < 40 && await g(`ctx.dialogOpen`); i++) { const o = await opts(); if (o.length) { await answer(/That's all|Just chatting/); } else { await t.tap(0); await t.frames(2); } }
      t.check("the road test is booked (today)", await g(`ctx.dmv.roadTest()`));
      t.check("booked → she may drive to it: no stop (the permit)", await g(`ctx.dmv.stopBlocked() === "permit"`));
      await new Promise(r => setTimeout(r, 1500));
      t.check("the window's progress is saved (fee · test · booking)", await t.L(`(() => { const s = (JSON.parse(localStorage.lulu3dSave || "{}").f || {}).dmv; return !!(s && s.susp && s.susp.paid && s.susp.quiz && s.susp.road != null); })()`));
      await t.shot("dmv-licence-row");
      await g(`(window.__interiors.room && window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out on Avenue K", 30000);
      await t.frames(10);
      const out = await g(`(() => { const sp = ctx.dmv.spot(), p = ctx.foot.pos; return { town: !!(ctx.town && ctx.town.active), d: sp && p ? Math.round(Math.hypot(sp.x - p.x, sp.z - p.z) * 10) / 10 : null, hw: !!(ctx.world.road && !ctx.world.road.town) }; })()`);
      t.check(`out of the DMV: on Avenue K by its door, not the highway (${JSON.stringify(out)})`, out.town && !out.hw && out.d != null && out.d < 10);
    });

    // ════ the road test: one bay on the parking course → the licence back; the 📱 card ════
    await step("road", async () => {
      await emit("parking:result", { ok: true, stars: 1, level: 1, coins: 0, mode: "challenge", auto: true });
      await t.frames(3);
      t.check("⚡ the car parked itself → the test isn't passed (still booked)", await g(`ctx.dmv.suspended() && ctx.dmv.roadTest()`));
      await emit("parking:result", { ok: true, stars: 2, level: 1, coins: 0, mode: "challenge" });
      await t.frames(3);
      t.check("level 1 parked on a booked road test → licence back", !await g(`ctx.dmv.suspended()`));
      t.check("the points that did it are spent (none counting now)", await pts() === 0);
      await g(`ctx.phone.openPhone("messages", { pin: "dmv" })`); await t.frames(20);
      t.check("📱 the licence card opens", await t.L(`!!document.querySelector(".dmv-card")`));
      await t.shot("dmv-phone-card");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(5);
    });

    // ════ never a dead end: a suspension ends by itself; a 2nd DUI from buzz suspends through here ════
    await step("waitout", async () => {
      await g(`${D}.LC.suspend("points")`);
      t.check("suspended again", await g(`ctx.dmv.suspended()`));
      await g(`(${D}.LC.force.now = Date.now() + (${D}.TUNE.wait + 0.2) * 86400000, true)`);
      await tick();
      t.check(`…and it ends by itself after ${3} real days`, !await g(`ctx.dmv.suspended()`));
      await g(`(${D}.LC.force.now = null, true)`);
    });

    // ════ in Israel: none of it ════
    await step("abroad", async () => {
      await g(`ctx.region.set("il", "test")`);
      t.check("in Israel: the licence system is off (US-only)", !await g(`ctx.dmv.live()`));
      await g(`ctx.region.set("us", "test")`);
      t.check("home again: on", await g(`ctx.dmv.live()`));
    });
    await t.frames(10);
    const r = await W.report(t); W.log(r); W.check(t, "dmv: the room + the street", r, ["nan", "underground", "stuck"]);
  },
};
