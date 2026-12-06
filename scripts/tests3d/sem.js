// 🍋 MIDRESHET TEQUILA (ci/sem; features/sem — the owner 2026-12-06: "…Midreshet tequila sem in Jerusalem where Lulu is in
// sem somehow"). Lulu is ENROLLED: Ima signed her up; the office has her on the list.
//   • the campus stands on its lot across Yaffo St from the shuk (the gate, THE SIGN + the small sign, the guard, the other
//     sems' shut doors), merged + cheap; on the 📱 Map with what she gets there; the lane + the doorsteps are free ground
//   • the walk-in: the office has her on the list → enrolled (once), Ima texts (📱 — no pop-up)
//   • class on its hours (Sun–Thu, 9:15–12:30 / 3–5 by Israel's clock) → ☕ Coffee once a class; none on Friday / off-hours
//   • the schnitzel → 🍽️ Fed, once an Israel day
//   • her bunk: one of Jerusalem's `beds` (owner "sem") on the ONE stays engine — free, sleep → Rested; the next run starts IN it
//   • curfew: on time → a warm line; late → the quiet way in (a view cone) — caught = a talking-to + tea, never a fine, never
//     a lockout (she ends at her bunk); made it → "sneaked"; Thursday night runs to half past midnight
//   • her chessed (Mrs. Ganz next door): once an Israel day, pays 🍽️ Fed + her name on the board; ONLY the first visit ever
//     pays earn's small first (once for good) — no coin faucet
//   • phone size upright + sideways; nothing at all when the switch is off
//   SEM_PART=<names> runs only those parts.
const R = `window.__interiors.room`;
const PART = (process.env.SEM_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "sem",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,interiors,perks,unstuck,pins,connect,earn,sem&abroad=il&town=jerusalem",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const inRoom = (id, label, ms = 90000) => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.def.id === ${JSON.stringify(id)} && window.__interiors.room.ready`, label, ms);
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
    const shut = async () => { await talk(`!ctx.dialogOpen`, "the line ends"); await t.frames(10); };
    const IL = (o) => g(`(ctx.il.IL.force = ${o ? JSON.stringify(o) : "null"}, true)`);
    const S = k => g(`ctx.sem.debug.S.${k}`);
    const out = async label => {
      for (let i = 0; i < 4 && await g(`ctx.state === "interior"`); i++) { await flush(); await g(`(${R}.busy = false, ${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, label + " (out)", 30000); await t.frames(20); }
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, label, 30000);
    };
    const perf = async (frames) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); }; }
        window.__pf = { n: 0, calls: 0, maxCalls: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { frames: P.n, calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls }; })()`);
    };
    /** Every visible on-screen box (fixed / absolute, with text or a button) inside the screen; the speech bubbles clear
     *  of the dialog box (phone upright + sideways). */
    const layout = () => t.L(`(() => { const W = innerWidth, H = innerHeight, bad = [];
      const vis = e => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.width < W * 0.98 + 1; };
      const els = [...document.body.querySelectorAll("*")].filter(e => { const p = getComputedStyle(e).position; return (p === "fixed" || p === "absolute") && e.tagName !== "CANVAS" && (e.textContent || "").trim() && vis(e); });
      for (const e of els) { const r = e.getBoundingClientRect(); if (r.left < -2 || r.top < -2 || r.right > W + 2 || r.bottom > H + 2) bad.push("off:" + (e.id || String(e.className).slice(0, 30))); }
      const dlg = document.querySelector("#dialog"), D = dlg && vis(dlg) ? dlg.getBoundingClientRect() : null;
      if (D) for (const e of els) { if (e === dlg || dlg.contains(e) || e.contains(dlg) || !/bubble/i.test(String(e.className))) continue; const r = e.getBoundingClientRect(); if (r.bottom > D.top + 2 && r.top < D.bottom && r.right > D.left && r.left < D.right) bad.push("over the dialog:" + String(e.className).slice(0, 30)); }
      return { n: els.length, bad }; })()`);

    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    await g(`(ctx.ilhotel.debug.reset(), ctx.sem.debug.reset(), ctx.perks && ctx.perks.debug.reset(), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(3600), true)`);
    await IL({ day: 1, hour: 10.5 });
    await t.frames(20);
    const ROT = await g(`ctx.town.debug.PL.ROT`);

    await step("campus", async () => {
      t.check("the switch is on for this page (&enable=…sem…)", await g(`ctx.sem.on === true`));
      const B = await g(`(() => { const C = ctx.sem.debug.CB; return { built: C.built, tris: C.tris, calls: C.calls }; })()`);
      t.check(`🍋 the campus stands, merged (${B.calls} meshes, ${B.tris} triangles)`, B.built && B.calls <= 24 && B.tris < 90000, JSON.stringify(B));
      const P = await g(`ctx.ilhotel.places("jerusalem").map(p => p.kind + ":" + p.id + ":" + p.price)`);
      t.check("her bunk is one of Jerusalem's beds (the ONE stays engine) — free", P.includes("dorm:jerusalem:sem:0") && P.length === 4, JSON.stringify(P));
      t.check("📍 on the 📱 Map, with what she gets there", await g(`(() => { const p = ctx.pins.get("sem:campus"); return !!p && ctx.pins.list().some(x => x.id === "sem:campus"); })()`));
      t.check("Dodah Ruchie's desk menu has a row for \"the sem girls\" (asked first)", await g(`(ctx.ruchieBiz || []).some(b => b.offer({ id: "jerusalem:ruchie" }) && /sem girls/.test(b.label()))`));
      // the lane + the doorsteps are free ground; Yaffo's sidewalk at the lane is open
      const free = await g(`(() => { const T = ctx.town.debug.S.T, bad = [], Sp = ctx.sem.spots(), W = ctx.sem.debug.W;
        const pts = [["main", Sp.doors[0].at], ["dorm", Sp.doors[1].at], ["guard", Sp.talk[0].at], ["ganz", Sp.talk[1].at]];
        for (let x = 11; x <= 40; x += 1.5) pts.push(["lane" + x, W(x, -170)]);
        for (const [n, o] of pts) for (const c of T.near(o.x, o.z)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - o.x, c.z - o.z) < c.r + 0.25) { bad.push(n + ":" + (c.kind || "")); break; } }
        return bad; })()`);
      t.check("the lane up from Yaffo St, the gate and every doorstep are free ground", free.length === 0, JSON.stringify(free));
      // THE SIGN from the lane, looking up at the gate
      await g(`ctx.sem.go("lane", ${Math.PI / 2 + ROT})`);
      await t.frames(50);
      await t.shot("sem-gate");
      const said = await g(`ctx.sem.debug.V.said.sign === true`);
      t.check("walking up the lane she reads the sign (a line, no pop-up)", said);
      await g(`ctx.sem.go("court", ${Math.PI + ROT})`);
      await t.frames(40);
      await t.shot("sem-courtyard");
      t.check("the street-name sign says where she is: Midreshet Tequila", /Tequila/.test(await t.L(`document.body.innerText`)));
      await g(`ctx.sem.go("court", ${ROT})`); await t.frames(30);
      await t.shot("sem-main-front");
      await g(`ctx.sem.go("court", ${Math.PI / 2 + ROT})`); await t.frames(30);
      await t.shot("sem-dorm-front");
      const pf = await perf(30);
      t.check(`the courtyard on a phone: ${pf.maxCalls} draw calls`, pf.maxCalls <= 260, JSON.stringify(pf));
      // the guard knows her (before she's enrolled: "Name? …Lulu! You're on my list!")
      await g(`ctx.sem.go("guard")`); await t.frames(6);
      await g(`(ctx.sem.debug.talk("guard"), true)`);
      await t.until(`/straight ahead/.test((document.querySelector("#dialog") || {}).textContent || "")`, "Avi's line", 8000);
      t.check("🛡️ Avi the guard has her on his list", /on my list/i.test(await dialog()), (await dialog()).slice(0, 120));
      await shut();
    });

    await step("walkin", async () => {
      t.check("not enrolled yet", !(await g(`ctx.sem.enrolled`)));
      await g(`ctx.sem.go("main")`); await t.frames(20);
      t.check("✋ at the main door: GO IN", await g(`!!ctx.sem.debug.doorPos()`));
      await g(`ctx.sem.enterDoor("main")`);
      if (!await inRoom("semMain", "in through the main door")) return;
      await t.frames(20);
      await t.shot("sem-office-list");
      await talk(`ctx.sem.enrolled && !ctx.dialogOpen`, "the office has her on the list");
      t.check("📋 she's on the list: enrolled (by the office), once", (await g(`ctx.sem.enrolled`)) && (await S("by")) === "office");
      await t.until(`__lulu3d.ctx.sem.debug.LOG.some(e => e.ev === "text")`, "Ima texts", 8000);
      t.check("📱 Ima texts (the phone's own line — no pop-up)", await g(`ctx.sem.debug.LOG.some(e => e.ev === "text")`));
      await g(`ctx.sem.enrol("again")`);
      t.check("…and only once", (await S("by")) === "office");
      // "what do I have today"
      await use("semOffice");
      await talk(`/curfew/i.test((document.querySelector("#dialog") || {}).textContent || "")`, "what do I have today", /What do I have today/);
      t.check("🗂️ the menaheles reads her day off Israel's clock", /curfew/i.test(await dialog()), (await dialog()).slice(0, 200));
      await shut();
    });

    await step("class", async () => {
      if (!await g(`${R} && ${R}.def.id === "semMain"`)) return;
      await IL({ day: 3, hour: 13.5 });                         // (Wednesday lunch: no class)
      await use("semSeat"); await t.frames(10);
      t.check("no class off its hours (a line, no perk)", !(await g(`ctx.perks.has("coffee")`)) && Object.keys(await S("classes")).length === 0);
      await IL({ day: 5, hour: 10 });                           // (Friday: never)
      t.check("…and never on a Friday", (await g(`ctx.sem.classNow()`)) === null);
      await IL({ day: 3, hour: 10 });                           // (Wednesday morning: the morning class)
      t.check("Wednesday 10 am: a class is on", !!(await g(`ctx.sem.classNow()`)));
      await use("semSeat");
      await t.until(`!!${R}.data.inClass && ${R}.luluPose && ${R}.luluPose.sit`, "she sits in class", 10000);
      await t.frames(50);
      await t.shot("sem-class-upright");
      const L1 = await layout();
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20);
      await t.shot("sem-class-sideways");
      const L2 = await layout();
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
      t.check(`📓 in class, upright + sideways: everything on screen (${L1.n} / ${L2.n} boxes)`, !L1.bad.length && !L2.bad.length, JSON.stringify([L1, L2]));
      await t.until(`!${R}.data.inClass`, "the class ends", 40000);
      await t.frames(10);
      t.check("☕ sat through it → Coffee (an existing perk, not coins)", await g(`ctx.perks.has("coffee")`));
      const n = Object.keys(await S("classes")).length;
      await use("semSeat"); await t.frames(10);
      t.check("…once a class (sitting again: nothing more)", n === 1 && Object.keys(await S("classes")).length === 1 && !(await g(`!!${R}.data.inClass`)));
    });

    await step("meal", async () => {
      if (!await g(`${R} && ${R}.def.id === "semMain"`)) return;
      await IL({ day: 3, hour: 13 });
      await g(`(ctx.perks.debug.reset(), true)`);
      await use("semFood");
      await t.until(`__lulu3d.ctx.perks.has("fed")`, "the schnitzel", 8000);
      t.check("🍽️ the schnitzel → Fed", await g(`ctx.perks.has("fed")`));
      await g(`(ctx.perks.debug.reset(), true)`);
      await use("semFood"); await t.frames(30);
      t.check("…once an Israel day", !(await g(`ctx.perks.has("fed")`)));
      await t.frames(20);
      await t.shot("sem-dining");
      await out("out into the courtyard");
      const near = await g(`(() => { const p = ctx.foot.pos, d = ctx.sem.spots().doors[0]; return { d: Math.hypot(p.x - d.out.x, p.z - d.out.z), p: [p.x, p.z], out: [d.out.x, d.out.z], at: [d.at.x, d.at.z], V: ctx.sem.debug.V.outAt }; })()`);
      t.check("out the main door into the courtyard (standing at it)", near.d < 1.5, JSON.stringify(near));
    });

    await step("bed", async () => {
      await IL({ day: 3, hour: 19 });                           // (the evening, before curfew)
      t.check("7 pm: not curfew", !(await g(`ctx.sem.curfew()`)));
      const ot = (await S("onTime")) | 0;
      await g(`ctx.sem.go("dorm")`); await t.frames(4);
      await g(`ctx.sem.enterDoor("dorm")`);
      if (!await inRoom("semDorm", "into the dorm")) return;
      await t.frames(40);
      t.check("🕖 home on time: counted, a warm line (no sneak)", (await S("onTime")) === ot + 1 && !(await g(`!!${R}.data.sneak`)));
      await t.shot("sem-dorm");
      const pf = await perf(30);
      t.check(`the dorm on a phone: ${pf.maxCalls} draw calls`, pf.maxCalls <= 80, JSON.stringify(pf));
      const c0 = await coins();
      await use("semEim");
      await talk(`ctx.ilhotel.stay() && ctx.ilhotel.stay().place === "jerusalem:sem"`, "her bunk tonight (the Eim Bayit)", /My bed tonight/);
      await flush();
      const s = await g(`(() => { const s = ctx.ilhotel.stay(); return s && { kind: s.kind, paid: s.paid, place: s.place }; })()`);
      t.check("🛏️ her bunk on the ONE stays engine: free", s && s.kind === "dorm" && s.paid === 0 && (await coins()) === c0, JSON.stringify(s));
      await use("semBunk");
      await t.until(`${R}.data.morning && __lulu3d.ctx.ilhotel.stay().slept > 0`, "sleep in her bunk", 20000);
      await t.frames(30);
      const pk = await g(`(() => { const b = ctx.perks.list().find(b => b.id === "rested"); return b ? b.left : 0; })()`);
      t.check(`😴 a night in her bunk: Rested (${Math.round(pk / 60)} min)`, pk > 140 * 60, String(pk));
      await t.shot("sem-morning");
      // the next run starts IN her bunk, in Jerusalem
      await g(`(ctx.foot.end && ctx.foot.end("test"), L3.setState("title"), true)`);
      await t.frames(10);
      await g(`L3.startRun({ mode: "cruise" })`);
      if (await inRoom("semDorm", "the next run starts in her dorm room", 120000)) {
        await t.frames(30);
        const w = await g(`({ morning: !!${R}.data.morning, town: ctx.town.active && ctx.town.id, tid: ctx.town.id, place: ${R}.data.P && ${R}.data.P.id, wakes: ctx.ilhotel.debug.W.wakes, last: ctx.ilhotel.debug.W.last, from: ${R}.opts.from, region: ctx.region && ctx.region.id })`);
        t.check("🌅 …in the morning, at Midreshet Tequila, in Jerusalem", w.morning && w.town === "jerusalem" && w.place === "jerusalem:sem", JSON.stringify(w));
        await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(3600), true)`);
        await out("out of the dorm");
        const near = await g(`(() => { const p = ctx.foot.pos, d = ctx.sem.spots().doors[1]; return Math.hypot(p.x - d.out.x, p.z - d.out.z); })()`);
        t.check("…and out of the dorm door into the courtyard", near < 1.6, String(near));
      }
    });

    await step("curfew", async () => {
      if (await g(`ctx.state === "interior"`)) await out("out");
      // the clock: 11:30 pm, Thursday night runs on to half past midnight
      await IL({ day: 2, hour: 23.6 }); const a = await g(`ctx.sem.curfew()`);
      await IL({ day: 4, hour: 23.9 }); const b = await g(`ctx.sem.curfew()`);
      await IL({ day: 5, hour: 0.25 }); const c = await g(`ctx.sem.curfew()`);
      await IL({ day: 5, hour: 0.75 }); const d = await g(`ctx.sem.curfew()`);
      await IL({ day: 3, hour: 7 }); const e = await g(`ctx.sem.curfew()`);
      t.check("curfew 11:30 pm; Thursday night half past midnight; over in the morning", a && !b && !c && d && !e, JSON.stringify([a, b, c, d, e]));
      // late: the quiet way in — caught → a talking-to + tea, never a fine, never a lockout
      await IL({ day: 2, hour: 23.8 });
      const c0 = await coins(), k0 = (await S("caught")) | 0;
      await g(`ctx.sem.go("dorm")`); await t.frames(4);
      await g(`ctx.sem.enterDoor("dorm")`);
      if (!await inRoom("semDorm", "in late")) return;
      await t.frames(30);
      t.check("🌙 in after curfew: the quiet way in (the Eim Bayit's view cone)", await g(`!!${R}.data.sneak && !${R}.data.sneak.done && ${R}.data.late`));
      await t.shot("sem-late");
      // walk straight past her (in her cone, awake)
      await g(`(() => { const S = ${R}.data.sneak; S.dozing = 0; S.dozeT = 99; S.turnT = 99; S.want = 0; S.yaw = 0; const o = ${R}.lulu.obj; o.position.set(${R}.data.eim.p.obj.position.x + 0.3, 0, ${R}.data.eim.p.obj.position.z + 1.6); return true; })()`);
      await t.until(`${R}.data.sneak.meter > 0.3`, "the ? fills", 8000);
      await t.shot("sem-late-seen");
      await talk(`(ctx.sem.debug.S.caught | 0) > ${k0} && !ctx.dialogOpen`, "caught: a talking-to + tea", null, 160);
      await t.frames(40);
      const r = await g(`(() => { const o = ${R}.lulu.obj.position, w = ${R}.data.wakeAt; return { st: __lulu3d.state, room: ${R}.def.id, d: Math.hypot(o.x - w.x, o.z - w.z) }; })()`);
      t.check("😬 caught: a talking-to + tea, no fine, and she's walked to her bunk (never locked out)", (await coins()) === c0 && r.st === "interior" && r.room === "semDorm" && r.d < 1.2, JSON.stringify(r));
      // the quiet way in, made: crouched, while she dozes
      await out("out again");
      await g(`ctx.sem.go("dorm")`); await t.frames(4);
      const s0 = (await S("sneaked")) | 0;
      await g(`ctx.sem.enterDoor("dorm", { late: true })`);
      if (!await inRoom("semDorm", "in late again")) return;
      await t.frames(20);
      await g(`(() => { const S = ${R}.data.sneak; S.dozing = 30; S.crouch = true; const o = ${R}.lulu.obj; o.position.set(-5, 0, 3.4); return true; })()`);
      await t.frames(10);
      await g(`(() => { const o = ${R}.lulu.obj; o.position.set(6.5, 0, 0.2); return true; })()`);
      await t.until(`__lulu3d.ctx.sem.debug.S.sneaked > ${s0}`, "made it to her room", 6000);
      t.check("🤫 made it in quietly (she dozed): counted, no talking-to", (await S("sneaked")) === s0 + 1 && !(await g(`ctx.dialogOpen`)));
      await t.frames(20);
      await out("out of the dorm");
    });

    await step("chessed", async () => {
      await IL({ day: 0, hour: 16 });
      const firsts = () => g(`ctx.earn.firsts().filter(f => /semChessed/.test(f.key)).length`);
      await g(`ctx.sem.go("ganz")`); await t.frames(6);
      t.check("💛 Mrs. Ganz's door is a ✋ TALK spot", /GANZ/.test(await g(`(ctx.sem.debug.talkPos(), ctx.sem.debug.V.talk ? ctx.sem.debug.V.talk.label() : "")`)));
      await g(`(ctx.sem.debug.talk("ganz"), true)`);
      await talk(`ctx.sem.debug.S.chessed === 1 && !ctx.dialogOpen`, "her first chessed visit", /^Help her/);
      t.check("…her first visit: Fed + one small first (earn's, once for good)", (await g(`ctx.perks.has("fed")`)) && (await firsts()) === 1);
      await g(`(ctx.sem.debug.talk("ganz"), true)`); await t.frames(10);
      await shut();
      t.check("…once an Israel day (again today: \"come tomorrow\")", (await S("chessed")) === 1);
      await IL({ day: 1, hour: 16 });
      const c0 = await coins();
      await g(`(ctx.sem.debug.talk("ganz"), true)`);
      await talk(`ctx.sem.debug.S.chessed === 2 && !ctx.dialogOpen`, "the next day's visit", /^Help her/);
      t.check("the next day: counted on the board, NO coins (standing, not a faucet)", (await coins()) === c0 && (await firsts()) === 1, String((await coins()) - c0));
      await g(`ctx.sem.go("ganz", ${Math.PI / 2 + ROT})`); await t.frames(30);
      await t.shot("sem-ganz");
    });

    await step("off", async () => {
      await g(`(ctx.sem.debug.SWITCH.on = false, true)`);
      const r = await g(`({ on: ctx.sem.on, bed: ctx.ilhotel.places("jerusalem").some(p => p.id === "jerusalem:sem"), pin: ctx.pins.list().some(p => p.id === "sem:campus"), door: !!ctx.sem.debug.doorPos(), free: ctx.sem.debug.inCampus(ctx.foot.pos.x, ctx.foot.pos.z) })`);
      t.check("switch off: no bed, no pin, no doors, no ground", !r.on && !r.bed && !r.pin && !r.door && !r.free, JSON.stringify(r));
      // and a fresh run builds no campus
      await g(`(ctx.ilhotel.debug.reset(), ctx.foot.end && ctx.foot.end("test"), L3.setState("title"), true)`);
      await t.frames(10);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "Jerusalem, switch off", 120000)) {
        await t.frames(20);
        t.check("…and no campus is built", !(await g(`ctx.sem.debug.CB.built`)));
      }
      await g(`(ctx.sem.debug.SWITCH.on = true, true)`);
    });
    await IL(null);
  },
};
