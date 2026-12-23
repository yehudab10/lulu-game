// 🧭 PURPOSE, stage 2c (features/purpose › asks.js + errands.js, ci/purpose; plan: 3d/docs/next/ci-purpose.md › 2c) —
// THE BLOCK ASKS HER FOR ERRANDS AT REAL PLACES (react situations added through ctx.react.add):
//   • the rows are react's shape: a cast person, Midwood's street, 2–5 choices, no coin ever paid, nothing holy; every end
//     of the "errands" chain is reachable; each consequence waits ≥ 1 played day; a new player only gets a first beat
//   • 🛒 Mrs. Fruchter walks up: yes → Glatt Mahal is a pin on the 📱 Map (a 7 Pro; a Mini: none); only a shop AFTER the
//     yes counts; done → a played day later she comes back (🍽️ Fed); the pin goes
//   • 🍫 Mrs. Birnbaum's babka, forgotten → 3 played days later she says so, once; buying it after that changes nothing
//   • 🎉 Ezzy asks only while a simcha is still ahead this week; yes → he's AT the simcha in his squeaky shoes; been →
//     a played day later his mother; the simcha's day passing without her → "missed"
//   • the switch off (SWITCH.s2c) → none of them comes, no pin, no Ezzy
module.exports = {
  name: "purpose2c",
  viewport: process.env.P2_LAND ? { width: 844, height: 390 } : { width: 390, height: 844 },
  query: "&enable=world,foot,town,interiors,family,day,law,cars,garage,phone,pins,homes,perks,market,seasons,clothes,shops,storefronts,phonestore,react,connect,purpose&phonestore=1&react=1",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const P = `ctx.purpose`, SW = `ctx.purpose.debug.SWITCH`, E = `ctx.purpose.debug.ERRANDS`, D = `ctx.react.debug`;
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    const notes = () => t.L(`import("./js/features/pins/map.js").then(m => m.MAP_NOTES.map(n => { try { return n.html() || ""; } catch (e) { return "ERR " + e; } }).join(" "))`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.opts.length) return d.opts;
        if (!d.open) { await t.frames(6); if (!(await dlg()).open && k > 3) return []; continue; }
        await t.tap(0); await t.frames(4);
      }
      return [];
    };
    const pickOpt = async re => {
      const opts = await toChoice();
      const i = opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, opts };
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`);
      await t.frames(4);
      return { ok: true, opts };
    };
    const talkOut = async (max = 30) => { for (let k = 0; k < max; k++) { const d = await dlg(); if (!d.open) { await t.frames(4); if (!(await dlg()).open) return; continue; } if (d.opts.length) return; await t.frames(6); await t.tap(0); await t.frames(3); } };
    const fresh = () => g(`(${D}.reset(), ${E}.reset(), ${D}.K.lastOffer = -1e9, ${D}.K.streetT = -1e6, true)`);
    const whenNow = id => g(`(r => !!r && !!r.when(${D}.view()))(ctx.react.ROWS.find(r => r.id === ${JSON.stringify(id)}))`);
    /** Offer row `id` as a walk-up, open it, pick the choice matching `re`, talk out. */
    const play = async (id, re, shots) => {
      await g(`(${D}.WU.drop(), ${D}.S.lastWho = "", true)`);
      if (!await g(`!!${D}.offer(${JSON.stringify(id)})`)) {
        // (nowhere clear for her to walk up from — by a wall, say: the picker would try later; here she steps back out
        //  by her car, like a player getting out of it)
        await g(`(ctx.foot.end && ctx.foot.end("test"), true)`); await t.frames(10);
        await g(`(ctx.foot.start("droveOff"), true)`);
        await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot again", 30000);
        // (the walk-up needs a spot ON SCREEN: let the camera arrive behind her and a picture be drawn before asking)
        await t.frames(24);
        await g(`(${D}.WU.drop(), ${D}.S.lastWho = "", true)`);
        if (!await g(`!!${D}.offer(${JSON.stringify(id)})`)) return { ok: false, why: "not offered", probe: await t.L(`import("./js/features/react/walkup.js").then(m => ({ spot: m.findSpot(), fig: !!m.W.fig, live: __lulu3d.ctx.react.on, look: !!(m.lookOf && m.lookOf("gold")), cam: __lulu3d.ctx.camera && __lulu3d.ctx.camera.position.toArray().map(v => +v.toFixed(1)), me: [__lulu3d.ctx.foot.pos.x, __lulu3d.ctx.foot.pos.z].map(v => +v.toFixed(1)) }))`) };
      }
      await g(`(${D}.K.wait.spot.act(), true)`);
      const opts = await toChoice();
      if (shots) for (const [vw, vh, nm] of shots) {
        await t.page.setViewportSize({ width: vw, height: vh }); await t.frames(12);
        const fit = await t.L(`(() => { const d = document.querySelector("#dialog .box"); if (!d) return false; const b = d.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1 && [...document.querySelectorAll("#dialog .opt")].every(o => o.scrollWidth <= o.clientWidth + 3); })()`);
        t.check(`…the ask fits a phone ${nm} (nothing cut off)`, fit);
        await t.shot("purpose-ask-" + nm);
      }
      const r = await pickOpt(re); await talkOut();
      return Object.assign({ opts }, r);
    };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🧭 stage 2c on in this test (&enable=purpose)", await g(`${SW}.s2c === true && ${P}.stage(2) === true`));

    // ════ the rows, by react's own rules (pure — react/rules.js + purpose/asks.js, in the page) ════
    await step("rules", async () => {
      const r = await t.L(`Promise.all([import("./js/features/react/rules.js"), import("./js/features/purpose/asks.js"), import("./js/features/react/cast.js")]).then(([R, A, C]) => {
        const out = {};
        const mk = (state, ahead) => A.makeRows({ state: () => state, ahead: () => ahead });
        const rows = mk("open", true);
        const want = Object.entries(A.ASK_CHAINS.errands.threads).flatMap(([th, e]) => e.map(x => th + ":" + x)).sort();
        const got = new Set();
        for (const s of ["open", "done", "missed"]) for (const a of [true, false]) for (const e of R.explore(mk(s, a), "errands")) got.add(e);
        out.want = want; out.got = [...got].sort();
        const F0 = R.view({ lv: () => 0, state: "sober", S: { chose: {}, flags: {} }, day: 0 });
        out.shape = rows.every(r => r.chain === "errands" && A.ASK_CHAINS.errands.threads[r.thread] && C.CAST[R.val(r.who, F0)] && r.where === "street" && r.town === "midwood" && typeof r.when === "function" && r.hook && r.ask && r.choices.length >= 2 && r.choices.length <= 5);
        const money = /"(pay|paid|reward|coins|give|earn|win)"\\s*:\\s*[1-9]/;
        out.noCoins = rows.every(r => r.choices.every(c => [c, c.ok || {}, c.no || {}].every(b => !(b.pay > 0) && !(b.coins > 0) && !(b.reward > 0) && !(b.cost > 0)) && !money.test(JSON.stringify(c))));
        out.holy = /\\b(shul|daven|pray|torah|kiddush|tefill|siddur|mitzvah)/i.test(JSON.stringify(rows.map(r => [r.hook, r.ask, r.choices])));
        // each thread: its later beats wait ≥ 1 played day after the first (even with the errand done)
        const wait = {};
        for (const th of Object.keys(A.ASK_CHAINS.errands.threads)) {
          for (const s of ["done", "missed"]) {
            const R0 = mk(s, true).filter(r => r.thread === th), first = R0[0];
            const S = { chose: {}, flags: {} }; S.chose[first.id] = { c: "yes", o: "", d: 5 }; S.flags["ask:" + th] = "yes";
            const at = d => R.view({ lv: () => 3, state: "sober", rung: 5, coins: 9999, town: "midwood", day: d, adult: true, S });
            wait[th + ":" + s] = { same: R0.slice(1).some(r => r.when(at(5))), later: R0.slice(1).some(r => r.when(at(5 + A.LATE))) };
          }
        }
        out.wait = wait;
        const firsts = rows.filter(r => !r.when.toString().includes("since")).map(r => r.id);
        const Fnew = R.view({ lv: () => 3, state: "sober", rung: 5, coins: 9999, town: "midwood", day: 9, adult: true, S: { chose: {}, flags: {} } });
        out.newOnly = R.eligible(mk("done", true), { F: Fnew, now: 1e12, S: { seen: {}, done: {} }, chan: { street: true, room: null, text: true }, adult: true, town: "midwood" }).map(r => r.id);
        out.firsts = firsts;
        out.lakewood = R.eligible(rows, { F: Fnew, now: 1e12, S: { seen: {}, done: {} }, chan: { street: true, room: null, text: true }, adult: true, town: "lakewood" }).length;
        return out;
      })`);
      t.check(`every end of the "errands" chain is reachable (${r.want.join(", ")})`, JSON.stringify(r.got) === JSON.stringify(r.want), `got ${r.got.join(", ")}`);
      t.check("every row is react's shape: a cast person, Midwood's street, 2–5 choices", r.shape);
      t.check("💰 GOLDEN RULE 5: no choice pays a coin — and none even costs one", r.noCoins);
      t.check("nothing holy is a prop (no shul / prayer / Torah / kiddush / mitzvah words)", !r.holy);
      for (const [k, v] of Object.entries(r.wait)) t.check(`thread ${k}: the next beat waits ≥ 1 played day, then comes`, !v.same && v.later, JSON.stringify(v));
      t.check(`a new player is only ever offered a first beat (${r.newOnly.join(", ")})`, r.newOnly.length === 4 && r.newOnly.every(id => r.firsts.includes(id)));
      t.check("Midwood's people: nothing in Lakewood", r.lakewood === 0);
    });

    // ════ into Midwood on foot ════
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000)) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    }
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    if (await g(`L3.state`) !== "footRun") await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug.weather("clear"), ctx.atmos && ctx.atmos.debug.time("day"), ctx.atmos && ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); return true; })`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const c0 = await coins();

    // ════ registered with react ════
    await step("registered", async () => {
      await fresh();
      const ids = await g(`ctx.react.ROWS.filter(r => r.chain === "errands").map(r => r.id).join(",")`);
      t.check(`react has the 12 rows (${ids})`, ids.split(",").length === 12 && /askPackage/.test(ids) && /askShop/.test(ids) && /askBabka/.test(ids));
      t.check("…and the chain's ends (ctx.react.CHAINS.errands)", await g(`!!ctx.react.CHAINS.errands && !!ctx.react.CHAINS.errands.threads.shop`));
      t.check("Mrs. Fruchter can ask now", await whenNow("askShop"));
      await g(`(${SW}.s2c = false, true)`);
      t.check("switch off: she can't", !(await whenNow("askShop")) && !(await whenNow("askBabka")));
      await g(`(${SW}.s2c = true, true)`);
    });

    // ════ 🛒 Mrs. Fruchter's shop: yes → the pin → done → she comes back ════
    await step("shop", async () => {
      await fresh();
      await emit("market:shopping", { total: 30, town: "midwood" });
      t.check("a shop BEFORE she asks counts for nothing", (await g(`${E}.stateOf("shop")`)) === "open" && !(await g(`!!${E}.A.shop`)));
      const r = await play("askShop", /do your shop/, [[390, 844, "upright"], [844, 390, "sideways"]]);
      await t.page.setViewportSize(module.exports.viewport); await t.frames(6);
      t.check(`🚶 Mrs. Fruchter walks up and asks; "Not now" is there (${(r.opts || []).length} choices)`, r.ok && (r.opts || []).some(o => /Not now/.test(o)), JSON.stringify(r));
      t.check("yes → she remembers it", await g(`!!${E}.A.shop && ${E}.stateOf("shop") === "open" && ctx.react.flag("ask:shop") === "yes"`));
      // the pin: a Mini none, a 7 Pro at Glatt Mahal's door
      t.check("a Mini: no pin", !(await g(`ctx.phonestore.can("needs")`)) && !/Your errands/.test(await notes()));
      await g(`(() => { const o = ctx.phonestore.can; if (!o("needs") && !window.__canStub) { window.__canStub = o; ctx.phonestore.can = k => (k === "needs" ? true : o(k)); } return true; })()`);
      await g(`(ctx.day.decline && ctx.day.decline(), true)`);       // (Ima's list said 'not today': her own yes still shows)
      const ns = await g(`${P}.debug.NEEDS.openNeeds()`);
      const mk = await g(`(() => { const s = ctx.town.spot("market"); return s && { x: s.x, z: s.z }; })()`);
      const pin = ns.find(n => n.id === "ask:shop");
      t.check(`a 7 Pro: Glatt Mahal is a pin at its door, even with Ima's list declined (${JSON.stringify(ns)})`, !!pin && !!mk && Math.hypot(pin.x - mk.x, pin.z - mk.z) < 0.5);
      t.check(`…the Map's row counts it ("${((await notes()).match(/Your errands[^<]*/) || [""])[0]}")`, /Your errands · 1 to go/.test(await notes()));
      await g(`(ctx.phone.openPhone("lapmap"), true)`);
      await t.frames(15);
      await t.shot("purpose-ask-map");
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(5);
      t.check("…the next beat isn't there the same day", !(await whenNow("shopDone")) && !(await whenNow("shopLate")));
      // …done the way a player does it: in at the door, three rings, the self-checkout (it used to hang on Ima's list, so a yes could never be kept)
      const R = "window.__interiors.room", SL = "ctx.market.debug.SL";
      const stood = await g(`(F => ({ x: F.pos.x, y: F.pos.y, z: F.pos.z }))(ctx.foot.debug.F)`);
      await g(`ctx.market.enter()`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && ${R}.ready && ${R}.fadeIn >= 1`, "inside Glatt Mahal", 60000); await t.frames(20);
      const list = await g(`({ whose: ${SL}.whose(), on: ${SL}.onList(), marks: ${R}.data.listMarks.map(m => m.th.id), label: (h => typeof h.label === "function" ? h.label(${R}) : h.label)(${R}.hots.find(h => /^list:/.test(h.id))) })`);
      t.check(`✨ HER three things glow on the shelves ("${list.label}")`, list.on && list.whose === "Mrs. Fruchter" && list.marks.length === 3 && /Mrs\. Fruchter's list/.test(list.label), JSON.stringify(list));
      const use = id => t.L(`(() => { const r = ${R}, h = r.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h || (h.enabled && !h.enabled(r))) return false; r.use(h); return true; })()`);
      for (const id of list.marks) { t.check(`…${id} into her arms`, await use("list:" + id)); await t.frames(3); }
      await t.L(`import("./js/core/save.js").then(m => (m.wallet.coins < 200 && m.wallet.add(200), true))`);
      const cost = await g(`${SL}.total()`), had = await coins();
      t.check("…all three owed at a till", await g(`${SL}.owed()`), `${cost} of ${had}`);
      await use("kiosk");
      await t.until(`${E.replace("ctx.", "__lulu3d.ctx.")}.stateOf("shop") === "done" && ${R}.busy === false`, "the self-checkout takes it", 25000);
      t.check("…and there's nothing more to fetch", !(await g(`${SL}.whose() === "Mrs. Fruchter"`)));
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 20000);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${stood.x}, ${stood.y}, ${stood.z}); ${D}.K.streetT = -1e6; return true; })()`); await t.frames(30);
      t.check("a shop at Glatt Mahal → done; the pin goes", (await g(`${E}.stateOf("shop")`)) === "done" && !(await g(`${P}.debug.NEEDS.openNeeds()`)).some(n => n.id === "ask:shop"));
      await g(`${D}.days(1)`);
      t.check("a played day later: she's ready to come back (not the 'you forgot' one)", (await whenNow("shopDone")) && !(await whenNow("shopLate")));
      await g(`(${D}.WU.drop(), ${D}.S.lastWho = "", ${D}.K.lastOffer = -1e9, true)`);
      const got = await g(`(r => r ? r.id : "")(${D}.check(true))`);
      t.check(`…and react's own picker brings her (${got})`, got === "shopDone");
      if (got) await g(`(${D}.expire("x"), true)`);
      await g(`(ctx.perks.clear && ctx.perks.clear("fed"), true)`);
      const r2 = await play("shopDone", /be there/);
      t.check(`"I'll be there" → the thread ends "supper" (${await g(`ctx.react.end("shop")`)})`, r2.ok && (await g(`ctx.react.end("shop")`)) === "supper");
      t.check("…🍽️ Fed (a thing, never coins)", await g(`ctx.perks.has("fed")`));
      await g(`${D}.days(5)`);
      t.check("…and the 'you forgot' beat never comes after it (closed)", !(await whenNow("shopLate")) && (await g(`!!${D}.S.done.shopLate`)));
      await g(`(ctx.day.undecline && ctx.day.undecline(), true)`);
    });

    // ════ 🍫 Mrs. Birnbaum's babka, forgotten ════
    await step("babka", async () => {
      await fresh();
      const r = await play("askBabka", /coming up/);
      t.check("Mrs. Birnbaum asks; yes", r.ok && (await g(`!!${E}.A.babka`)));
      t.check("…a babka bought is a pin at the bakery until then", (await g(`${P}.debug.NEEDS.openNeeds()`)).some(n => n.id === "ask:babka"));
      await emit("shops:good", { place: "bakery", id: "rugelach", price: 4 });
      t.check("rugelach isn't a babka", (await g(`${E}.stateOf("babka")`)) === "open");
      await g(`${D}.days(1)`);
      t.check("a day later, not bought: nothing yet (no nag)", !(await whenNow("babkaDone")) && !(await whenNow("babkaLate")));
      await g(`${D}.days(2)`);
      t.check("3 played days later: she says so", await whenNow("babkaLate"));
      const r2 = await play("babkaLate", /Sorry/);
      t.check(`…once — the thread ends "city" (${await g(`ctx.react.end("babka")`)})`, r2.ok && (await g(`ctx.react.end("babka")`)) === "city");
      t.check("…and her pin is gone", !(await g(`${P}.debug.NEEDS.openNeeds()`)).some(n => n.id === "ask:babka"));
      await emit("shops:good", { place: "bakery", id: "babka", price: 10 });
      await g(`${D}.days(1)`);
      const closed = await g(`!!${D}.S.done.babkaDone`), next = await g(`(r => r ? r.id : "")((${D}.WU.drop(), ${D}.S.lastWho = "", ${D}.check(true)))`);
      t.check("buying the babka after that: she doesn't come back to thank her (that beat is closed)", closed && next !== "babkaDone", JSON.stringify({ closed, next, done: await g(`Object.keys(${D}.S.done)`), kill: await g(`ctx.react.ROWS.find(r => r.id === "babkaLate").choices.map(c => c.kill || (c.ok && c.ok.kill))`) }));
      await g(`(ctx.react.waiting && ${D}.expire("x"), true)`);
    });

    const SD = `${P}.debug.SIMCHA`;
    // ════ 🎉 Ezzy and the simcha ════
    await step("simcha", async () => {
      await fresh();
      const day = await g(`(() => { const tw = ${SD}.thisWeek(new Date(2026, 11, 8, 12)); return { d: 6 + tw.wd }; })()`);
      const iso = d => `2026-12-${String(d).padStart(2, "0")}T16:00`;
      await g(`(${SD}.W.been = -1, true)`);
      await setDate(iso(day.d + 1 <= 12 ? day.d + 1 : day.d));
      t.check("the simcha's day has passed this week: Ezzy doesn't ask", day.d + 1 > 12 || !(await whenNow("askSimcha")));
      await setDate(iso(day.d));
      t.check("its day, not been yet: Ezzy can ask", await whenNow("askSimcha"));
      const r = await play("askSimcha", /coming with me/);
      t.check("Ezzy asks; yes", r.ok && (await g(`${E}.stateOf("simcha")`)) === "open");
      // dressed, through the hall's door (its afternoon forced: the hall's clock is the sky's)
      for (const id of ["lk_blouse", "lk_navy", "lk_tights", "lk_shoes", "lk_pearls"]) await g(`ctx.clothes.give(${JSON.stringify(id)})`);
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy", tights: "lk_tights", shoes: "lk_shoes", acc: "lk_pearls" }, "closet"), true)`);
      await t.L(`import("./js/features/family/avigail.js").then(m => { m.A.busy = false; m.A.force.hall = "vort"; m.hall(); return true; })`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "purposeSimcha"`, "into the simcha", 30000)) return;
      await t.frames(20);
      const R = `__interiors.room`;
      t.check("🎉 Ezzy is at the simcha", await g(`!!${R}.byId.ezzy && ${R}.hots.some(h => h.id === "purpose:ezzy")`));
      t.check("…been → the errand's done", (await g(`${E}.stateOf("simcha")`)) === "done");
      await g(`(() => { const rt = ${R}, q = rt.byId.ezzy, P = rt.lulu.obj.position; const hp = q.p.obj.position; P.set(hp.x, 0, hp.z + 1.0); const yaw = Math.PI; rt.lulu.obj.rotation.y = yaw; rt.yaw = yaw; if (ctx.cam.free) { ctx.cam.free.yaw = yaw; ctx.cam.free.release && ctx.cam.free.release(); } return true; })()`);
      await t.frames(30);
      t.check("standing at Ezzy: his own prompt", (await g(`(${R}.near || {}).id`)) === "purpose:ezzy", await g(`(${R}.near || {}).id`));
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(x => x.id === "purpose:ezzy")); return true; })()`);
      await t.frames(40);
      t.check(`…he says so ("${(await dlg()).text.slice(0, 60)}")`, /Squeak/.test((await dlg()).text));
      await t.shot("purpose-ezzy");
      await talkOut();
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "out, walking", 30000);
      await t.L(`import("./js/features/family/avigail.js").then(m => (delete m.A.force.hall, true))`);
      await t.frames(20);
      await g(`${D}.days(1)`);
      t.check("a played day later: his mother, not 'you forgot me'", (await whenNow("simchaDone")) && !(await whenNow("simchaMissed")));
      const r2 = await play("simchaDone", /natural/);
      t.check(`…the thread ends "danced" (${await g(`ctx.react.end("simcha")`)})`, r2.ok && (await g(`ctx.react.end("simcha")`)) === "danced", JSON.stringify(Object.assign({ r2 }, await g(`({ st: L3.state, town: ctx.town.active && ctx.town.id, wait: ctx.react.waiting, running: !!${D}.K.running, foot: ctx.foot.debug.F && ctx.foot.debug.F.phase })`))));
      // missed: a yes from last week she never went to · this week, its day gone by
      const tw = await g(`${SD}.thisWeek().week`);
      await g(`(${E}.A.simcha = { at: 1, week: ${tw} - 1, done: 0 }, true)`);
      t.check("a yes from last week, never went → missed", (await g(`${E}.stateOf("simcha")`)) === "missed");
      if (day.d + 1 <= 12) {
        await g(`(${E}.A.simcha = { at: 1, week: ${tw}, done: 0 }, true)`);
        await setDate(iso(day.d + 1));
        t.check("this week, the day after it → missed", (await g(`${E}.stateOf("simcha")`)) === "missed");
        await setDate(iso(day.d));
      }
    });

    // ════ off ════
    await step("off", async () => {
      await fresh();
      await g(`(${E}.A.shop = { at: Date.now(), week: 0, done: 0 }, true)`);
      t.check("(an open yes: pinned)", (await g(`${P}.debug.NEEDS.openNeeds()`)).some(n => n.id === "ask:shop"));
      await g(`(${SW}.s2c = false, true)`);
      t.check("switch off: no pin", !(await g(`${P}.debug.NEEDS.openNeeds()`)).some(n => n.id.startsWith("ask:")));
      const any = await g(`ctx.react.ROWS.filter(r => r.chain === "errands").some(r => r.when(${D}.view()))`);
      t.check("…no errand row can come", !any);
      await g(`(${SW}.s2c = true, ${E}.reset(), window.__canStub && (ctx.phonestore.can = window.__canStub), true)`);
    });
    t.check(`💰 nothing paid a coin (${await t.L(`(window.__coin || []).length`)} coin events; ${c0} → ${await coins()})`, (await coins()) <= c0);
  },
};
