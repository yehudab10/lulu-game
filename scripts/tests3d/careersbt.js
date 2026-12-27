// 🧩 THE BEHAVIOR TECHNICIAN (roadmap 69; features/careers/session.js + roles/bt.js): the way in is the Kollege's
// certificate + the competency check with Mrs. Adler (on her very small chair in the Learning Lab); a shift is ONE
// session with one child: the family arrives, six moments are hers (join · offer · teach · the no · the tally · the
// note), every branch is kind and ends with bouncing; paid by rank inside the career cap; a session on her chart.
// + the pictures (--shots): smoke-shots/3d-careersbt-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersbt",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,shops",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, KO = `ctx.careers.kollege`, KD = `ctx.careers.kollege.debug`, KL = `ctx.careers.kollege.debug.KL`, KLP = `__lulu3d.ctx.careers.kollege.debug.KL`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);

    const DAY = 86400000;
    // (read as it is: fast-forwarding a line that's already out would close it)
    const dlgText = async () => { await t.frames(SHOTS ? 90 : 40); return t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); };
    // close exactly ONE line
    const next = async () => { await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await t.frames(4); };
    const closeAll = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };
    const beat = (b, ms = 60000) => t.until(`${KLP}.beat === ${JSON.stringify(b)}`, `the class reaches "${b}"`, ms);
    const held = (b, ms = 60000) => t.until(`${KLP}.beat === ${JSON.stringify(b)} && __lulu3d.ctx.dialogOpen`, `"${b}", a line up`, ms);
    const toBeat = async (b, max = 60) => { for (let i = 0; i < max && await g(`${KL}.beat`) !== b; i++) { const r = await advance(); if (r.opts) break; await t.frames(6); } };
    const right = (id, k) => g(`ctx.careers.kollege.debug.CLASSES[${JSON.stringify(id)}].rounds[${k}].opts.find(o => o[1])[0]`);
    const wrong = (id, k) => g(`ctx.careers.kollege.debug.CLASSES[${JSON.stringify(id)}].rounds[${k}].opts.find(o => !o[1])[0]`);
    const RP = `__interiors.room`;
    const inHall = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "kollege"`, "in the Kollege's hall", 60000);

    await step("the door", async () => {
      t.check("🎓 the Kollege's switch is on in this test", await g(`${KO}.on === true`));
      await g(`(${KD}.claim(), true)`);
      const F = await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.landmark === "college"); return f ? { id: f.id, state: f.state } : null; })()`);
      t.check(`careers took the Registrar's door (storefronts' own claim: ${JSON.stringify(F)})`, F && F.state === "claimed");
      await g(`(() => { const sp = ctx.town.spot("college"); const Fo = ctx.foot.debug.F; Fo.pos.set(sp.x, 0.05, sp.z); Fo.phase = "walk"; return true; })()`);
      await t.frames(6);
      await g(`(${KD}.enterNow(), true)`);
      if (!await inHall()) return;
      await t.frames(SHOTS ? 60 : 10);
      const P = await g(`(() => { const rt = ${R}; return { people: rt.people.map(p => p.id).join(), hots: rt.hots.map(h => h.id).join(), seated: rt.people.filter(p => /^mate/.test(p.id) && p.pose && p.pose.sit).length, screen: rt.data.screen.mesh.visible }; })()`);
      t.check(`its own hall: the Registrar at her counter, seven classmates seated, a seat for her, the screen rolled up — ${JSON.stringify(P)}`, /registrar/.test(P.people) && P.seated === 7 && /registrar/.test(P.hots) && /seat/.test(P.hots) && !P.screen);
      await shots("hall", 30);
    });

    const SE = `ctx.careers.debug.session.SE`, SEP = `__lulu3d.ctx.careers.debug.session.SE`;
    const held2 = (b, ms = 60000) => t.until(`${SEP}.beat === ${JSON.stringify(b)} && __lulu3d.ctx.dialogOpen`, `the session reaches "${b}"`, ms);
    const optOf = (id, key, q) => g(`ctx.careers.debug.ROLES.bt.calls.find(c => c.id === ${JSON.stringify(id)})[${JSON.stringify(key)}].find(o => o.q === ${JSON.stringify(q)}).t`);

    await step("the way in", async () => {
      t.check("🧩 the technician's stage is on in this test", await g(`ctx.careers.stage("bt") === true`));
      const P = await g(`(() => { const rt = ${R}; return { adler: !!rt.byId.super, sit: !!(rt.byId.super && rt.byId.super.pose.sit), hot: rt.hots.find(h => h.id === "super")._careers || "", tramp: !!rt.data.tramp }; })()`);
      t.check(`the Learning Lab: Mrs. Adler on her very small chair, her ✋ is the job's desk, the trampoline — ${JSON.stringify(P)}`, P.adler && P.sit && P.hot === "bt" && P.tramp);
      // (by her own FEET, from the door: the last row of desks left 42 cm in front of the lab's gate, and nobody ever got in to her)
      const way = await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "super"), o = rt.lulu.obj.position, d = rt.hots.find(x => x.id === "door"), S = 0.15, seen = new Set(), q = [[Math.round(d.x / S), Math.round((d.z + 0.8) / S)]]; let best = 99;
        const free = (i, k) => { const p = o.clone(); p.x = i * S; p.z = k * S; rt.collide(p, 0.32); return Math.hypot(p.x - i * S, p.z - k * S) < 0.03; };
        for (let n = 0; n < q.length && n < 9000; n++) { const [i, k] = q[n]; best = Math.min(best, Math.hypot(i * S - h.x, k * S - h.z)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = (i + a) + "," + (k + b); if (!seen.has(key)) { seen.add(key); if (free(i + a, k + b)) q.push([i + a, k + b]); } } }
        return { best: +best.toFixed(2), r: h.r, cells: q.length }; })()`);
      t.check(`she can WALK from the door to Mrs. Adler's ✋ — ${JSON.stringify(way)}`, way && way.cells > 500 && way.best < way.r - 0.3);
      await useHot("super");
      let o = await opts();
      t.check(`rule 13: she ASKS — the job is a row among her own (${JSON.stringify(o)})`, /Work as a technician/.test(o[0] || "") && o.some(x => /Something else/.test(x)) && o.some(x => /Not now/.test(x)));
      await shots("adler", 30);
      await pickOpt(/Work as a technician/);
      t.check(`no certificate yet: one plain line that points across the hall (${(await dlgText()).slice(0, 70)})`, /certificate first/.test(await dlgText()) && !await g(`ctx.careers.has("bt")`));
      await closeAll();
      // (she did the four classes: careerskollege plays them)
      await g(`(() => { const sc = ${KD}.school(), t0 = ${D}.K.clock; sc.enrolled.abaCert = t0; for (const c of ["acro", "graph", "reinf", "ethics"]) sc.done[c] = { at: t0, grade: "A" }; sc.certs.abaCert = t0; return true; })()`);
      const c0 = await coins();
      await useHot("super"); await pickOpt(/Work as a technician/);
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/Take the test · 40/);
      await closeAll();
      t.check(`the competency check: −40 (${c0} → ${await coins()}), a Trainee, the polo + the lanyard / clipboard / toy bag in her closet`, await coins() === c0 - 40 && await g(`ctx.careers.has("bt") && ctx.careers.rank("bt") === 1 && ctx.clothes.owns("bt_polo") && ctx.clothes.pieces.find(p => p.id === "bt_kit").shape === "career_bt"`));
      await g(`(${D}.K.force.exam = null, true)`);
    });

    // one session; picks = a quality per moment (join, offer, teach, no, tally, note)
    const session = async (child, picks, pics) => {
      const pic = async (name, settle = 25) => { if (pics) await shots(name, settle); };
      await g(`(${SE}.force.child = ${JSON.stringify(child)}, ${SE}.force.slow = ${SHOTS ? 2.2 : 1}, true)`);
      await useHot("super"); await pickOpt(/My sessions \(/); await pickOpt(/Start my shift/);
      if (!await held2("hello", 40000)) { console.log("    session: " + JSON.stringify(await g(`({ se: { on: ${SE}.on, beat: ${SE}.beat }, shift: ${D}.S().shift && ${D}.S().shift.role, blocked: ${D}.blocked("bt"), dlg: ctx.dialogOpen, text: (document.querySelector("#dialog") || {}).textContent || "", people: ${R}.people.map(p => p.id + ":" + p.p.obj.position.x.toFixed(1) + "," + p.p.obj.position.z.toFixed(1) + (p.post ? "*" : "")).join(" "), log: ${D}.K.log.slice(-3) })`))); return null; }
      const A = await g(`(() => { const rt = ${R}, k = rt.byId.btKid, p = rt.byId.btParent, s = rt.byId.btSib; return { kid: k ? [+k.p.obj.position.x.toFixed(1), +k.p.obj.position.z.toFixed(1), !!k.pose.sit] : null, parent: !!p, sib: !!s, top: ctx.clothes.current().top, lock: rt.lock }; })()`);
      if (pics) t.check(`the family arrived: the child is on the rug at their game, a parent and a brother / sister came too; her polo is on — ${JSON.stringify(A)}`, A.kid && A.kid[2] && Math.abs(A.kid[0] - 2.75) < 0.3 && A.parent && A.sib && A.top === "bt_polo" && A.lock);
      await t.frames(SHOTS ? 60 : 4);
      await pic("arrive");
      await next();                                   // hello
      await t.until(`__lulu3d.ctx.dialogOpen && /Adler/.test((document.querySelector("#dialog") || {}).textContent || "")`, "the plan, read out", 20000);
      if (pics) t.check(`Mrs. Adler reads the plan's line, in its eleven-page voice (${(await dlgText()).slice(0, 60)})`, /The plan:/.test(await dlgText()));
      await next(); await t.frames(8); await next();   // the plan, what it means
      const keys = ["join", "offer", "teach", "no"];
      for (const [k, key] of keys.entries()) {
        const o = await opts(120);
        if (pics && k === 0) t.check(`her first moment — JOIN their game: three picks (${JSON.stringify(o).slice(0, 110)})`, o.length === 3 && await g(`${SE}.beat`) === "join");
        if (key === "no") { const B = await g(`(() => { const k = ${R}.byId.btKid.p.obj.position; return [+k.x.toFixed(1), +k.z.toFixed(1), +k.y.toFixed(2), ${SE}.cur.bounce]; })()`); if (pics) t.check(`the child said no and is ON THE TRAMPOLINE, bouncing, before she has chosen anything (${JSON.stringify(B)})`, B[3] === true && Math.abs(B[0] - 1.95) < 0.2); await t.frames(SHOTS ? 20 : 2); await pic("no"); }
        await pickText(await optOf(child, key, picks[k]));
        if (key === "join") { await t.until(`${SEP}.beat === "join" && __lulu3d.ctx.dialogOpen && !document.querySelector("#dialog .opt")`, "the child's answer", 30000); const J = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position; return { sit: !!(rt.luluPose && rt.luluPose.sit), y: +me.y.toFixed(2), at: [+me.x.toFixed(1), +me.z.toFixed(1)] }; })()`); if (pics) t.check(`she is DOWN ON THE RUG beside the child — ${JSON.stringify(J)}`, J.sit && J.y < -0.2); await t.frames(SHOTS ? 30 : 2); await pic("rug"); }
        if (key === "offer") { await t.until(`${SEP}.beat === "offer" && __lulu3d.ctx.dialogOpen && !document.querySelector("#dialog .opt")`, "the child's pick", 30000); if (pics) { t.check(`the child chose (bubbles really float: ${await g(`(${R}.data.bubbles || []).length`)}), a gold star for asking`, await g(`${SE}.stats.stars`) >= 1); await t.frames(SHOTS ? 70 : 2); if (SHOTS) await t.shot("offer-390x844"); } await next(); await held2("parent", 30000); if (pics) { t.check(`the parent says something from the bench (${(await dlgText()).slice(0, 60)})`, /MOTHER|FATHER/.test(await dlgText())); await pic("parent", 10); } }
        if (key === "no") { await t.until(`${SEP}.beat === "bounce"`, "she goes over and counts the bounces", 40000); await t.frames(SHOTS ? 40 : 6); if (pics && SHOTS) { await t.shot("bounce-390x844"); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); await t.shot("bounce-844x390"); await t.page.setViewportSize({ width: 390, height: 844 }); } }
        if (key === "teach") {
          await t.until(`${SEP}.stats.stars >= 2 || (${SEP}.beat === "teach" && __lulu3d.ctx.dialogOpen && !document.querySelector("#dialog .opt"))`, "the ask, all by himself", 30000);
          if (SHOTS) { await t.until(`__lulu3d.ctx.dialogOpen && !document.querySelector("#dialog .opt")`, "the child's line", 20000); await t.frames(34); }
          await t.frames(2);
          if (pics) { const st = await g(`(${R}.data.stars || []).length`); t.check(`A GOLD STAR rises over the child when they ask on their own (${st} in the air)`, picks[k] === "bad" || st >= 1); if (SHOTS) { await t.shot("star-390x844"); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); await t.shot("star-844x390"); await t.page.setViewportSize({ width: 390, height: 844 }); } }
          await t.until(`${SEP}.beat === "teach" && __lulu3d.ctx.dialogOpen && !document.querySelector("#dialog .opt")`, "the child's line", 30000); await next();
          await held2("sibling", 30000);
          if (pics) { t.check(`…and the brother / sister wants a turn (${(await dlgText()).slice(0, 60)})`, /SISTER|BROTHER/.test(await dlgText())); await pic("sibling", 10); }
        }
        for (let i = 0; i < 12 && !await hasOpts(); i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      }
      // the tally: she saw `asks` stars
      const asks = await g(`ctx.careers.debug.ROLES.bt.calls.find(c => c.id === ${JSON.stringify(child)}).asks`);
      const o5 = await opts(160);
      if (pics) t.check(`THE TALLY — the stars she saw: ${await g(`${SE}.stats.stars`)} popped, ${asks} to count (${JSON.stringify(o5)})`, await g(`${SE}.beat`) === "tally" && o5.some(x => x.includes(String(asks))));
      if (pics) t.check("the clipboard is a DRAWN thing on the picture: the session's data sheet, the tally box still empty", await t.L(`!!document.querySelector("canvas.careers-clip")`) && await g(`ctx.careers.debug.session.CLIP.st.tally === null`));
      await pic("tally");
      await pickText(picks[4] === "well" ? `✏️ ${asks}` : picks[4] === "okay" ? `✏️ ${Math.max(1, asks - 1)}` : `✏️ ${asks + 3}`);
      for (let i = 0; i < 12 && !await hasOpts(); i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      if (pics) t.check(`her tally marks are on the sheet (${await g(`ctx.careers.debug.session.CLIP.st.tally`)})`, await g(`ctx.careers.debug.session.CLIP.st.tally`) === asks);
      await pic("note");
      await pickText(await optOf(child, "note", picks[5]));
      await t.frames(SHOTS ? 40 : 6);
      if (pics) { t.check("…and the note, in her handwriting, with Mrs. Adler's tick", await g(`(() => { const c = ctx.careers.debug.session.CLIP.st; return !!c && c.note.length > 10 && c.tick === "well"; })()`)); await pic("note-written", 10); }
      for (let i = 0; i < 20 && await g(`${SE}.beat`) !== "bye"; i++) { await next(); await t.frames(SHOTS ? 30 : 10); }
      t.check("the family goes home", await g(`${SE}.beat`) === "bye");
      await t.until(`${RP}.byId.btKid && ${RP}.byId.btKid.pose && ${RP}.byId.btKid.pose.wave`, "the wave at the gate", 30000);
      await t.frames(SHOTS ? 20 : 2);
      if (pics && SHOTS) { await t.shot("bye-390x844"); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); await t.shot("bye-844x390"); await t.page.setViewportSize({ width: 390, height: 844 }); }
      if (pics) { await t.until(`__lulu3d.ctx.dialogOpen && /That's the job|A good session|had a nice time/.test((document.querySelector("#dialog") || {}).textContent || "")`, "Mrs. Adler says how it went", 30000); await pic("debrief", 30); }
      for (let i = 0; i < 40 && await g(`${SE}.on`); i++) { await next(); await t.frames(10); }
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift is settled", 20000);
      await t.until(`!__interiors.room.people.some(p => /^bt/.test(p.id))`, "the family has left the hall", 30000);
      await closeAll();
      return g(`({ last: ${SE}.last, paid: ${D}.ledger().coins, by: ${D}.ledger().by.bt, n: ${D}.S().n.btSessions, top: ctx.clothes.current().top, lock: ${R}.lock, left: ${R}.people.filter(p => /^bt/.test(p.id)).length, y: +${R}.lulu.obj.position.y.toFixed(2) })`);
    };

    await step("a session, done well", async () => {
      const c0 = await coins();
      const e = await session("tuli", ["well", "well", "well", "well", "well", "well"], true);
      if (!e) return;
      t.check(`six kind, patient moments → ${JSON.stringify(e.last)}`, e.last && e.last.q === "well" && e.last.qs.length === 6 && e.last.stars === 4);
      t.check(`paid a Trainee's band (70–90) inside the career day: ${e.paid}, +${(await coins()) - c0}; one session on her fieldwork chart (${e.n})`, e.paid >= 70 && e.paid <= 90 && e.by === 1 && e.n === 1 && (await coins()) - c0 >= e.paid);
      t.check(`the family went home, she's on her feet, free to walk, her polo off (${JSON.stringify([e.left, e.y, e.lock, e.top])})`, e.left === 0 && e.y === 0 && !e.lock && e.top !== "bt_polo");
    });

    await step("a clumsy session is still a kind one", async () => {
      const c0 = await coins();
      const e = await session("malky", ["bad", "bad", "bad", "bad", "bad", "bad"], false);
      if (!e) return;
      t.check(`every "bad" pick is HER misstep (paperwork, pacing) and the child still had a good time: ${JSON.stringify(e.last)}`, e.last && e.last.q === "bad" && e.last.stars === 3);
      t.check(`…paid the bottom of the band, never a penalty (+${(await coins()) - c0}); two sessions on the chart`, (await coins()) - c0 >= 0 && e.n === 2 && e.by === 2);
      const words = await g(`JSON.stringify(ctx.careers.debug.ROLES.bt.calls)`);
      t.check("THE TONE RULE in the data: no restraint, no punishment, no diagnosis words, nothing done TO a child", !/\b(restrain|punish|time.?out|tantrum|meltdown|autis|disorder|diagnos|comply|compliance|non-?verbal|hold (him|her) down|force|block (him|her)|stand between|out of reach|like a (boy|girl)|take (it|them) away)\b/i.test(words + JSON.stringify(await g(`[ctx.careers.debug.ROLES.bt.examRounds, ctx.careers.debug.ROLES.bt.L.parent, ctx.careers.debug.ROLES.bt.L.sibling]`))));
      t.check("every child is a person: a name, an age, three things they love, a line of their own in every moment", await g(`ctx.careers.debug.ROLES.bt.calls.every(c => c.who && c.age >= 3 && c.loves.length === 3 && c.hello && c.goal.length === 2 && ["join", "offer", "teach", "no", "note"].every(k => c[k].length === 3 && ["well", "okay", "bad"].every(q => c[k].some(o => o.q === q && o.say))))`));
    });
  },
};
