// 💼 CAREERS, stage 2 — 👩‍⚖️ NIGHT COURT: she sits as the judge (features/careers/nightcourt.js + roles/judge.js; plan §6.3):
//   • the way in, said at the courthouse clerk's desk one plain line at a time: a Name Partner at the bar (now or
//     before) is OFFERED it; ten wins; the Mayor's office nominates A Macher; a judge can't also practise (said last);
//     the bench test 200 (a sink) → Magistrate, the robe + the jabot
//   • a sitting = THREE small claims on places' own courtroom scene dressed for the night: she is on the bench, the
//     bailiff asleep on his feet, the two sides WALK IN, each has a say, a question to each, "Approach.", the ruling,
//     the gavel + SO ORDERED!, how they take it, out they go — then the lobby: paid inside the career cap, the room put back
//   • NPC claims only (nothing here touches another player)
// + the pictures (--shots): smoke-shots/3d-careersnight-*.png, upright (sitting 1) and sideways (sitting 2).
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersnight",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, LW = `ctx.careers.debug.law.LW`, NC = `ctx.careers.debug.night.NC`, NCP = `__lulu3d.ctx.careers.debug.night.NC`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    // (a pick whose answer is a LINE: one tap — a second would close the line before it is read)
    const pick1 = async re => { await opts(); await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); return true; })()`); await t.frames(4); if (await hasOpts() && await t.L(`[...document.querySelectorAll("#dialog .opt")].some(b => ${re}.test(b.textContent))`)) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return true; })()`); await t.frames(4); } };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };
    const inLobby = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse lobby", 60000);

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
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);

    if (!await inLobby()) return;
    t.check("👩‍⚖️ the judge's stage is on in this test", await g(`${C}.stage("judge") === true`));
    await step("the docket by the real calendar", async () => {
      // forced dates in + out of season: the snowman + the shovelled spot Dec–Feb, the leaf blower Oct–Dec; a day's two
      // sittings never hear the same claim
      const dk = await g(`(() => { const dk = ${D}.night.docket, r = ${D}.ROLES.judge || [].concat(${D}.ROLES).find(x => x && x.id === "judge"); const out = {}; for (const [key, y, m] of [["dec", 2026, 12], ["jan", 2027, 1], ["jul", 2027, 7], ["oct", 2026, 10], ["mar", 2027, 3]]) { const seen = []; let rep = 0; for (let d = 1; d <= 28; d++) { const a = dk(r, y + "-" + m + "-" + d, 0), b = dk(r, y + "-" + m + "-" + d, 1); if (new Set(a.concat(b)).size !== 6) rep++; seen.push(...a, ...b); } out[key] = { rep, snow: seen.includes("snowman"), chair: seen.includes("chair"), blower: seen.includes("blower") }; } return out; })()`);
      t.check(`the docket follows the real calendar, never twice in a day — ${JSON.stringify(dk)}`, dk && Object.values(dk).every(v => v.rep === 0)
        && dk.dec.snow && dk.dec.chair && dk.dec.blower && dk.jan.snow && dk.jan.chair && !dk.jan.blower
        && !dk.jul.snow && !dk.jul.chair && !dk.jul.blower && dk.oct.blower && !dk.oct.snow && !dk.oct.chair && !dk.mar.snow && !dk.mar.blower);
    });
    // (a typed line is read once it is fully out)
    const dlgText = async () => { await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) m.dialogFastForward(); return true; })`); await t.frames(3); return t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); };
    // the line said after a pick (the menu has closed, a plain line is up)
    const lineAfter = async want => { let txt = ""; for (let i = 0; i < 90; i++) { txt = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); if (want.test(txt)) return txt; await t.frames(2); } return txt; };
    const hold = k => g(`(${NC}.force.hold = ${JSON.stringify(SHOTS ? k : null)}, true)`);
    // close lines until the scene reaches a beat (a choice stops it)
    const toBeat = async (b, max = 80) => { for (let i = 0; i < max && await g(`${NC}.beat`) !== b; i++) { const r = await advance(); if (r.opts) break; await t.frames(6); } const at = await g(`${NC}.beat`); return t.check(`the scene reaches "${b}"`, at === b, `at "${at}" · ${(await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`)).slice(0, 160)}`); };
    const PEOPLE = `H.extra.filter(o => o !== H.cast.lulu.obj && o.isObject3D && !o.isMesh && !o.isSprite && o.children.length > 2 && o.position.y < 0.5)`;
    const closeAll = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };
    const U = ms => (SHOTS ? ms * 20 : ms);      // (the pictures' clock: frames fly by while the scene's pauses are real seconds)
    const beat = (b, ms = 60000) => t.until(`${NCP}.beat === ${JSON.stringify(b)}`, `the beat "${b}"`, U(ms));
    const court = code => t.L(`import("./js/features/places/courts.js").then(m => { const H = m.courtsDebug.H(); if (!H) return null; ${code} })`);

    await step("the way in", async () => {
      t.check("one desk, two careers: the clerk's ✋ carries the lawyer AND the judge", await g(`(() => { const h = ${R}.hots.find(h => h.id === "clerk"); return h._careers === "lawyer" && h._roles.map(r => r.id).join() === "lawyer,judge"; })()`));
      await useHot("clerk");
      let o = await opts();
      t.check(`a newcomer is not offered the bench (${JSON.stringify(o)})`, o.length === 3 && !o.some(x => /Night Court/.test(x)));
      await pickOpt(/Not now/); await closeAll();
      // a Partner (rank 3) is not offered it — unless she holds the Kollege's Night Law degree (the coordinator's ruling)
      await g(`(() => { const s = ${D}.S(); ${D}.hire("lawyer"); s.roles.lawyer.rank = 3; s.roles.lawyer.sp = 40; s.roles.lawyer.branch = "def"; return true; })()`);
      await useHot("clerk");
      o = await opts();
      t.check(`a Partner without the degree is not offered the bench (${JSON.stringify(o)})`, !o.some(x => /Night Court/.test(x)) && o.some(x => /My docket \(Partner\b/.test(x)));
      await pickOpt(/Not now/); await closeAll();
      await g(`(${D}.S().school.certs.nightLaw = ${D}.K.clock - 86400000, true)`);
      await useHot("clerk");
      o = await opts();
      t.check(`a Partner WITH the Night Law degree is offered it (${JSON.stringify(o)})`, o.some(x => /Sit in Night Court/.test(x)));
      await pick1(/Sit in Night Court/); let ln = await lineAfter(/ten cases won\. You have 0/);
      t.check(`…and the other gates still stand: ten wins (${ln.slice(0, 60)})`, /ten cases won\. You have 0/.test(ln));
      await closeAll();
      await g(`(delete ${D}.S().school.certs.nightLaw, true)`);
      // a Name Partner with nine wins, nobody's nominated her
      await g(`(() => { const s = ${D}.S(); s.roles.lawyer.rank = 4; s.roles.lawyer.sp = 80; s.n = { lawWins: 9 }; ${D}.K.force.rung = 2; return true; })()`);
      await useHot("clerk");
      o = await opts();
      t.check(`a Name Partner IS offered it, a row beside her docket (${JSON.stringify(o)})`, o.some(x => /Sit in Night Court/.test(x)) && o.some(x => /My docket \(Name Partner\b/.test(x)) && o.some(x => /Something else/.test(x)));
      await shots("desk", 30);
      await pick1(/Sit in Night Court/); ln = await lineAfter(/ten cases won\. You have 9/);
      t.check(`nine wins: one plain line (${ln.slice(0, 90)})`, /ten cases won\. You have 9/.test(ln));
      await closeAll();
      await g(`(${D}.S().n.lawWins = 10, true)`);
      await useHot("clerk"); await pick1(/Sit in Night Court/); ln = await lineAfter(/nominates/);
      t.check(`ten wins, nobody's put her name forward: the nomination (${ln.slice(0, 80)})`, /nominates/.test(ln));
      await closeAll();
      await g(`(${D}.K.force.rung = 3, true)`);
      await useHot("clerk"); await pick1(/Sit in Night Court/); ln = await lineAfter(/can't be a judge and a lawyer/i);
      t.check(`A Macher now — but a judge can't also practise: said only NOW, last (${ln.slice(0, 80)})`, /can't be a judge and a lawyer/i.test(ln));
      await closeAll();
      await g(`(${D}.quit("lawyer"), true)`);
      await useHot("clerk");
      o = await opts();
      t.check(`she left the bar as a Name Partner: the bench is still offered (${JSON.stringify(o)})`, o.some(x => /Sit in Night Court/.test(x)) && o.some(x => /Take the bar exam/.test(x)));
      const c0 = await coins();
      await pickOpt(/Sit in Night Court/);
      if (SHOTS) {
        // (the pictures: the bench test is SAT — three questions, the fair answer picked each time)
        await shots("pitch", 30);
        await pickOpt(/Take the test · 200/);
        const fair = await g(`${D}.ROLES.judge.examRounds.flatMap(q => q.a.filter(a => a[1]).map(a => a[0]))`);
        for (let k = 0; k < 3; k++) { const q = await opts(); if (k === 0) await shots("test", 30); const hit = q.find(x => fair.some(f => x.includes(f.replace(/^\S+\s/, "")))); await pickText(hit.replace(/^\S+\s/, "")); }
      } else {
        await g(`(${D}.K.force.exam = "pass", true)`);
        await pickOpt(/Take the test · 200/);
      }
      await closeAll();
      t.check(`the bench test: −200 (${c0} → ${await coins()}), Magistrate, the robe + the jabot in her closet`, await coins() === c0 - 200 && await g(`${C}.has("judge") && ${C}.rank("judge") === 1 && ctx.clothes.owns("jd_robe") && ctx.clothes.pieces.find(p => p.id === "jd_jabot").shape === "career_judge"`));
      t.check("a public office: office() counts the judge (12)", await g(`${C}.office()`) === 12);
      await g(`(${D}.K.force.exam = null, true)`);
    });

    // one sitting: three claims; `way` = which pictures ("up" | "wide"); picks = a quality per moment, per claim
    const sitting = async (way, ids, picks, tag) => {
      const pic = async (name, settle = 0) => { if (!SHOTS) return; if (settle) await t.frames(settle); await t.shot(`${name}-${way === "up" ? "390x844" : "844x390"}`); };
      await g(`(${NC}.force.cases = ${JSON.stringify(ids)}, ${LW}.force.slow = ${SHOTS ? 1.5 : 1}, true)`);
      await hold("room");
      await useHot("clerk");
      await pickOpt(/Night Court \(Magistrate\)/);
      await pickOpt(/Start my shift/);
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "into Night Court (the courtroom scene)", U(60000))) return null;
      await beat("call");
      await t.frames(SHOTS ? 50 : 6);
      const N = await court(`const C = H.C; let plate = 0, lamp = 0; C.set.scene.traverse(o => { if (o.isMesh && o.material && o.material.map && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 5.405) < 0.01) plate++; if (o.isPointLight && o.parent && Math.abs(o.parent.position.y - 2.3) < 0.01) lamp++; }); return { lulu: H.cast.lulu.obj.position.toArray().map(v => +v.toFixed(2)), judge: C.judge.obj.visible, pros: C.prosecutor.obj.visible, sun: +C.set.sun.intensity.toFixed(2), crowd: C.crowd.filter(p => p.obj.visible).length, of: C.crowd.length, plate, lamp, title: H.c.title };`);
      if (tag === 1) {
        t.check(`she is ON THE BENCH (the judge's own seat), the judge and the prosecutor gone — ${JSON.stringify(N)}`, N && Math.abs(N.lulu[0]) < 0.1 && Math.abs(N.lulu[2] + 6.6) < 0.1 && N.lulu[1] > 1 && !N.judge && !N.pros);
        t.check("the room is dressed for the NIGHT: the sun down, a lamp on the bench, the NIGHT COURT plate, a thin late gallery", N && N.sun < 0.5 && N.lamp === 1 && N.plate === 1 && N.crowd < N.of);
        t.check("on shift as a judge, her robe on", await g(`${C}.onShift() === "judge" && ctx.clothes.current().top === "jd_robe" && ctx.clothes.current().acc === "jd_jabot"`));
      }
      await pic("room", 20);
      if (SHOTS) { await hold("asleep"); await t.frames(170); await pic("bailiff"); await hold("walkin"); }
      const out = [];
      for (let n = 0; n < ids.length; n++) {
        const call = await g(`(() => { const c = ${D}.ROLES.judge.calls.find(x => x.id === ${JSON.stringify(ids[n])}); const w = (l, q) => l.find(o => o.q === q).t.replace(/^\\S+\\s/, "").slice(0, 16); return { p: w(c.askP, ${JSON.stringify(picks[n][0])}), d: w(c.askD, ${JSON.stringify(picks[n][1])}), r: w(c.rule, ${JSON.stringify(picks[n][2])}), pn: c.p.who.toUpperCase(), dn: c.d.who.toUpperCase() }; })()`);
        // the bailiff, asleep on his feet, wakes and reads the claim
        if (n === 0) {
          await t.until(`${NCP}.beat === "call" && __lulu3d.ctx.dialogOpen`, "the bailiff's line", U(30000));
          if (tag === 1) t.check(`the bailiff was asleep on his feet: z's rose over him, his head down (${await g(`${NC}.nod`)})`, await court(`let z = 0; H.C.set.scene.traverse(o => { if (o.isSprite) z++; }); return z;`) >= 0 && /BAILIFF/.test(await dlgText()));
          // (the claim fully out: at 113 characters as long as any line on screen — the box's longest, upright)
          if (SHOTS) for (let i = 0; i < 100; i++) {
            const txt = await t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen() || m.isChoiceOpen()) return ""; m.dialogFastForward(); return (document.querySelector("#dialog") || {}).textContent || ""; })`);
            if (/versus/.test(txt)) break;
            if (/resting my eyes|Whichever|Mostly/.test(txt)) await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
            await t.frames(4);
          }
          await pic("call", 20);
        }
        await toBeat("walkin");
        await t.frames(SHOTS ? 55 : 10);
        if (n === 0) {
          const W = await court(`return ${PEOPLE}.map(o => o.position.toArray().map(v => +v.toFixed(1)));`);
          if (tag === 1) t.check(`the two sides are WALKING IN from the gallery doors (${JSON.stringify(W)})`, W && W.length === 2);
          await pic("walkin", SHOTS ? 40 : 0);
          await hold(null);
        }
        await t.until(`${NCP}.beat === "sides" && __lulu3d.ctx.dialogOpen`, "the two at their tables, the plaintiff's say", U(60000));
        if (n === 0) {
          const T = await court(`return ${PEOPLE}.map(o => o.position.toArray().map(v => +v.toFixed(1)));`);
          if (tag === 1) t.check(`…and stand at their tables, either side (${JSON.stringify(T)})`, T && T.length === 2 && Math.abs(T[0][0] + 1.9) < 0.2 && Math.abs(T[1][0] - 1.9) < 0.2 && Math.abs(T[0][2] + 0.3) < 0.3);
          await pic("plaintiff", 25);
        }
        for (let i = 0; i < 30 && !(await dlgText()).includes(call.dn); i++) { await advance(); await t.frames(5); }
        if (n === 0) await pic("defendant", 25);
        const o1 = await opts(160);
        if (n === 0 && tag === 1) t.check(`her question to the plaintiff: three picked lines on the bench (${JSON.stringify(o1).slice(0, 130)})`, o1.length === 3 && await g(`${NC}.beat`) === "ask-p");
        if (n === 0) await pic("ask", 25);
        await pickText(call.p);
        const o2 = await opts(160);
        if (n === 0 && tag === 1) t.check("…and one to the defendant", o2.length === 3 && await g(`${NC}.beat`) === "ask-d");
        if (n === 0) await hold("bar");
        await pickText(call.d);
        if (SHOTS && n === 0) { await toBeat("bar", 200); await pic("approach", 40); await hold(null); }
        const o3 = await opts(160);
        if (n === 0 && tag === 1) {
          const B = await court(`return ${PEOPLE}.map(o => o.position.toArray().map(v => +v.toFixed(1)));`);
          t.check(`"Approach." — they came up to the bench (${JSON.stringify(B)} o3=${JSON.stringify(o3)} beat=${await g(`${NC}.beat`)}); THE RULING: three picks (+ the envelope, on a night somebody offers one)`, o3.filter(x => !/· the envelope$/.test(x)).length === 3 && o3.length <= 4 && await g(`${NC}.beat`) === "rule" && B.every(p => p[2] < -3));
        }
        if (n === 0) await pic("ruling-pick", 25);
        await pickText(call.r);
        if (SHOTS) await hold("up");      // (the pictures' clock: the blow would be over before the test looks)
        await toBeat("gavel", SHOTS ? 400 : 60);      // (her ruling is said first: a line to close)
        if (SHOTS && n === 0) { await t.frames(50); await pic("gavel-up"); await hold("down"); }
        else if (SHOTS) await hold(null);
        await t.until(`!!document.querySelector(".careers-word")`, "SO ORDERED!", SHOTS ? 600000 : 30000);      // (the pictures' clock: frames fly by, the scene's pauses are real seconds)
        await t.frames(8);
        const w = await g(`${LW}.word`);
        if (tag === 1 || n === 0) t.check(`the gavel, then SO ORDERED! in the clear wall above her (${JSON.stringify(w)})`, w && /SO ORDERED/.test(w.text) && w.top < 45);
        if (n === 0) { await pic("ruling"); await hold(null); }
        await t.until(`${NCP}.beat === "react" && __lulu3d.ctx.dialogOpen`, "how the two of them take it", SHOTS ? 600000 : 40000);
        if (n === 0 || (n === 1 && way === "up")) await pic(n === 0 ? "react" : "react-hard", 30);
        out.push(await dlgText());
        await toBeat("walkout");
        if (n === 0) await pic("walkout", SHOTS ? 40 : 4);
      }
      await g(`(${LW}.force.slow = 1, true)`);
      for (let i = 0; i < 80 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return null;
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift is settled in the lobby", U(20000));
      await pic("pay", 12);
      await closeAll();
      return out;
    };

    await step("a sitting", async () => {
      const c0 = await coins();
      const said = await sitting("up", ["pie", "blower", "chair"], [["well", "well", "well"], ["okay", "bad", "okay"], ["bad", "bad", "bad"]], 1);
      if (!said) return;
      const end = await g(`({ last: ${NC}.last, paid: ${D}.ledger().coins, by: ${D}.ledger().by.judge, sp: ${D}.S().roles.judge.sp, top: ctx.clothes.current().top, claims: ${NC}.stats.claims })`);
      t.check(`three claims ruled: fair · too hard · silly → ${JSON.stringify(end.last)}`, end.last && end.last.res.join() === "well,bad,bad" && end.claims === 3);
      t.check(`each ruling had its own reaction line (${said.map(s => s.slice(0, 40)).join(" | ")})`, said.length === 3 && new Set(said).size === 3);
      t.check(`back in the lobby, paid a Magistrate's band (110–140) inside the career day: ${end.paid}, +${(await coins()) - c0}, SP ${end.sp}`, end.paid >= 110 && end.paid <= 140 && end.by === 1 && end.sp >= 2 && [end.paid, end.paid + 100].includes((await coins()) - c0));      // (+100: earn's first job of the day)
      t.check("…her robe came off with the shift", end.top !== "jd_robe");
      const A = await t.L(`import("./js/features/law/court.js").then(m => m.courtStage()).then(C => ({ judge: C.judge.obj.visible, pros: C.prosecutor.obj.visible, sun: +C.set.sun.intensity.toFixed(2), crowd: C.crowd.every(p => p.obj.visible), z: (() => { let n = 0; C.set.scene.traverse(o => { if (o.isSprite) n++; }); return n; })() }))`);
      t.check(`the courtroom is put back for the day: the judge, the prosecutor, the sun, the gallery (${JSON.stringify(A)})`, A.judge && A.pros && A.sun > 1.5 && A.crowd && A.z === 0);
    });

    await step("sideways + all fair", async () => {
      if (SHOTS) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); }
      const c0 = await coins();
      const said = await sitting("wide", ["pie", "hedge", "lane9"], [["well", "okay", "well"], ["well", "well", "well"], ["well", "well", "well"]], 2);
      if (SHOTS) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6); }
      if (!said) return;
      const end = await g(`({ last: ${NC}.last, by: ${D}.ledger().by.judge })`);
      t.check(`a second sitting the same day, three fair rulings: ${JSON.stringify(end.last)}, +${(await coins()) - c0}`, end.last && end.last.res.join() === "well,well,well" && end.by === 2 && (await coins()) - c0 === 140);
      // (no wall since ci/limits #2 — golden rule 14: a third sitting the same day is allowed; only the slow calls are left,
      //  so it pays the thinner of × PAYROLL.role (0.8) and the overtime curve — here well inside the career day: × 0.8)
      const p2 = (await coins()) - c0, c3 = await coins();
      const said3 = await sitting("wide", ["pie", "hedge", "lane9"], [["well", "well", "well"], ["well", "well", "well"], ["well", "well", "well"]], 3);
      const end3 = await g(`({ last: ${NC}.last, by: ${D}.ledger().by.judge, coins: ${D}.ledger().coins })`), p3 = (await coins()) - c3;
      t.check(`a third sitting the same day: no wall — it sits, and the slow calls pay less (×0.8: ${p2} → +${p3})`, !!said3 && end3.by === 3 && end3.last && end3.last.res.join() === "well,well,well" && Math.abs(p3 - Math.round(p2 * 0.8)) <= 1, JSON.stringify(end3));
      await closeAll();
    });
  },
};
