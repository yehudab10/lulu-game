// 💼 CAREERS — ⚖️ THE DA'S OFFICE (the lawyer's second side, plan §6.2; roles/lawyer.js › SIDES, engine.js › sides(),
// desks.js › chooseSide / switchSide, lawshift.js with side "da"; every line: 3d/docs/qa/careers-da-lines.md):
//   • from rank 2 the courthouse clerk offers "⚖️ Pick a side" — a calm choice (defence / the DA / Not now), once
//   • the DA's titles (Assistant DA …), her greeting, the switch: free, once a real week ("too soon" said plainly)
//   • a DA shift = the same hearing in Courtroom 2B from the PROSECUTION table: she stands at it, the defendant sits at the
//     defence table with Mr. Lefkowitz (the courtroom's own suited lawyer, moved over and put back after), the DEFENCE's
//     witness on the stand; her opening / objection / closing argue FOR the charge → GUILTY! (the case's own small
//     sentence) · WARNED! · DISMISSED!; the defendant has the last word
//   • paid inside the lawyer's rank-2 band (130–170) under the career day; a DA win counts toward the bench's ten
//   • a "room" answer (no speaker: what happens) is a plain line; never a player in the dock (NPC cases only)
// + the pictures (--shots): 3d/docs/qa/careers-da-*-390x844.png / -844x390.png (copied from smoke-shots/ by hand).
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersda",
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
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, LW = `ctx.careers.debug.law.LW`, REC = `ctx.careers.debug.S().roles.lawyer`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    // (the box's whole line: read again until the typewriter has stopped)
    const boxNow = () => t.L(`(() => { const d = document.querySelector("#dialog"); if (!d) return ""; const c = d.cloneNode(true); c.querySelectorAll(".opt").forEach(o => o.remove()); return c.textContent || ""; })()`);
    const boxText = async () => { let a = await boxNow(); for (let i = 0; i < 40; i++) { await t.frames(6); const b = await boxNow(); if (b === a) return b; a = b; } return a; };
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    // (a line said, not a choice: wait for it to be in the box)
    const sayLine = async (re, max = 30) => { for (let i = 0; i < max; i++) { if (await hasOpts()) return ""; if (await g(`ctx.dialogOpen`)) { const tx = await boxText(); if (re.test(tx)) return tx; await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); } await t.frames(5); } return ""; };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const inLobby = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse lobby", 60000);
    const closeAll = async () => { for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };
    const prosAt = () => t.L(`import("./js/features/law/court.js").then(async m => { const C = await m.courtStage(); return C.prosecutor.obj.position.toArray().map(v => +v.toFixed(2)); })`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("⚖️ the DA's switch is on in this test (a test page turns every stage on)", await g(`${C}.stage("da") === true && ${C}.stage("lawyer") === true`));
    // the data: six cases, nine picks each with a quality, every answer's speaker known; nobody's line runs past the box
    const data = await t.L(`import("./js/features/careers/roles/lawyer.js").then(m => { const S = m.default.sides, cs = S.da.cases; const all = cs.flatMap(c => [...c.open, ...c.object.opts, ...c.opts]); const lines = cs.flatMap(c => [c.ask, ...c.def, ...c.witness.says, c.sentence, ...Object.values(c.last), ...[...c.open, ...c.object.opts, ...c.opts].map(o => o.say)]); return { n: cs.length, picks: all.length, q: all.every(o => ["well", "okay", "bad"].includes(o.q)), by: all.every(o => ["judge", "witness", "client", "room"].includes(o.by)), long: lines.filter(l => l.length > 118), each: cs.every(c => ["well", "okay", "bad"].every(q => [c.open, c.object.opts, c.opts].every(l => l.some(o => o.q === q)))), from: S.from, every: S.every, ranks: S.da.ranks }; })`);
    t.check(`the DA's docket: 6 cases × 9 picks, a sharp / fine / silly in every moment, every answer has its speaker (${JSON.stringify({ n: data.n, picks: data.picks })})`, data.n === 6 && data.picks === 54 && data.q && data.by && data.each);
    t.check(`…every line fits the upright box (≤ 118 characters): ${JSON.stringify(data.long)}`, data.long.length === 0);
    t.check(`…picked from rank ${data.from}, switched once every ${data.every} days; the titles ${JSON.stringify(data.ranks)}`, data.from === 2 && data.every === 7 && data.ranks[1] === "Assistant DA" && data.ranks[4] === "Chief Deputy DA");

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
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);
    if (!await inLobby()) return;
    await t.frames(20);

    await step("rank 1", async () => {
      // a Fresh Out: nothing new at the desk — the DA's office isn't mentioned yet
      await g(`(${D}.hire("lawyer"), true)`);
      t.check("hired at the bar: Fresh Out, no side", await g(`${C}.rank("lawyer") === 1 && ${D}.side.of("lawyer") === "" && !${D}.side.due("lawyer")`));
      await useHot("clerk");
      const o = await opts();
      t.check(`rank 1: the row is her docket, no "Pick a side" (${JSON.stringify(o)})`, o.some(x => /My docket \(Fresh Out\)/.test(x)) && !o.some(x => /Pick a side/.test(x)));
      await pickOpt(/Not now/); await closeAll();
    });

    await step("the choice", async () => {
      await g(`(() => { const r = ${REC}; r.rank = 2; r.sp = 12; return true; })()`);
      t.check("rank 2: the side is due", await g(`${D}.side.due("lawyer") === true`));
      await useHot("clerk");
      const o = await opts();
      t.check(`the clerk's row: "⚖️ Pick a side" (${JSON.stringify(o)})`, o.some(x => /⚖️ Pick a side/.test(x)) && o.some(x => /Not now/.test(x)));
      await pickOpt(/Pick a side/);
      const o2 = await opts();
      const ask = await boxText();
      t.check(`a CALM choice, three rows: the defence, the DA, Not now (${JSON.stringify(o2)})`, o2.length === 3 && /Stay with the defence/.test(o2[0]) && /Join the DA's office/.test(o2[1]) && /Not now/.test(o2[2]) && /Same building\. Worse coffee/.test(ask));
      await t.frames(SHOTS ? 70 : 2);
      await shots("desk-choice", 30);
      await pickOpt(/^Not now|Not now/);
      t.check("\"Not now\" picks nothing", await g(`${D}.side.of("lawyer") === "" && !${REC}.branch`));
      await closeAll();
      // now the DA
      await useHot("clerk"); await pickOpt(/Pick a side/); await pickOpt(/Join the DA's office/);
      const said = await sayLine(/You're the People now/);
      t.check(`picked: the DA's office ("${said.slice(0, 60)}")`, !!said && await g(`${D}.side.of("lawyer") === "da" && ${REC}.branchAt === ${T0}`));
      const o3 = await opts();
      t.check(`the row is her title now: "My docket (Assistant DA)" (${JSON.stringify(o3)})`, o3.some(x => /My docket \(Assistant DA\)/.test(x)));
      const gr = await boxText();
      t.check(`the clerk greets an ADA (${gr.slice(0, 70)})`, /Assistant DA Lulu\. The People are ready/.test(gr));
      await pickOpt(/My docket/);
      const o4 = await opts();
      const st = await boxText();
      t.check(`her status + the switch row (${st.slice(0, 80)} · ${JSON.stringify(o4)})`, /Assistant DA\. \d+ more points to Senior ADA/.test(st) && o4.some(x => /Switch sides/.test(x)) && /Start my shift/.test(o4[0]));
      await pickOpt(/Switch sides/);
      const soon = await sayLine(/paperwork takes a week/);
      t.check(`switching back the same day: one plain line ("${soon.slice(0, 70)}")`, /You switched today\. The paperwork takes a week\. 7 more days\./.test(soon) && await g(`${D}.side.of("lawyer") === "da"`));
      await closeAll();
      t.check("📱 her job reads her title", await g(`${D}.app.roles().find(r => r.role === "lawyer").rankName === "Assistant DA"`));
    });

    await step("the People's case", async () => {
      const call = await g(`(() => { const c = ${D}.ROLES.lawyer.sides.da.cases.find(x => x.id === "da_polka"); const w = l => l.find(o => o.q === "well").t.replace(/^\\S+\\s/, "").slice(0, 18); return { open: w(c.open), object: w(c.object.opts), close: w(c.opts) }; })()`);
      const w0 = await g(`(${D}.S().n && ${D}.S().n.lawWins) | 0`);
      await g(`(${LW}.force.case = "da_polka", ${LW}.force.slow = ${SHOTS ? 4 : 1}, true)`);
      await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Start my shift/);
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "into Courtroom 2B, for the People", 60000)) return;
      t.check("on shift as the DA, in her blazer", await g(`${C}.onShift() === "lawyer" && ${LW}.side === "da" && ctx.clothes.current().top === "lw_blazer"`));
      const o1 = await opts(160);
      t.check(`the judge read the charge, defence counsel spoke; her OPENING for the People: three picks (${JSON.stringify(o1).slice(0, 150)})`, o1.length === 3 && /The People's opening/.test(await boxText()));
      const P = await t.L(`import("./js/features/places/courts.js").then(m => { const H = m.courtsDebug.H(); return H ? { title: H.c.title, lulu: H.cast.lulu.obj.position.toArray().map(v => +v.toFixed(2)), client: H.cast.client.obj.position.toArray().map(v => +v.toFixed(2)), counsel: H.cast.defence.obj.position.toArray().map(v => +v.toFixed(2)), witness: !!H.cast.witness, abba: !!H.cast.abba, pros: !!H.cast.pros } : null; })`).catch(e => String(e));
      t.check(`she stands at the PROSECUTION table, the defendant + Mr. Lefkowitz at the defence table, the witness on the stand, Abba in the gallery — ${JSON.stringify(P)}`, P && Math.abs(P.lulu[0] - 1.95) < 0.2 && P.client[0] < -2.5 && Math.abs(P.counsel[0] + 1.95) < 0.2 && P.witness && P.abba && !P.pros && /MR\. PINCUS/.test(P.title));
      await t.frames(SHOTS ? 40 : 4);
      await up1("table");
      await pickText(call.open);
      const o2 = await opts(160);
      t.check(`the DEFENCE's witness said the thing that doesn't hold up; her OBJECTION: three picks (${JSON.stringify(o2).slice(0, 120)})`, o2.length === 3 && o2.some(x => /Objection/.test(x)));
      await t.frames(SHOTS ? 30 : 4);
      await up1("objection");
      await pickText(call.object);
      await t.until(`!!document.querySelector(".careers-word")`, "the OBJECTION! word", 8000);
      await t.frames(8);
      const w = await g(`${LW}.word`);
      t.check(`OBJECTION! — the word ABOVE her head, not on her face (${JSON.stringify(w)})`, w && /OBJECTION/.test(w.text) && w.top < 40);
      await up1("objection-word");
      await t.until(`!document.querySelector(".careers-word")`, "the objection's beat over", 40000);
      const o3 = await opts(160);
      t.check(`her CLOSING, for the People (${JSON.stringify(o3).slice(0, 100)})`, o3.length === 3 && /for the People/.test(await boxText()));
      await pickText(call.close);
      // the defendant answers her closing — his face in the box
      const ans = await sayLine(/waltz/);
      t.check(`the defendant answers her closing ("${ans.slice(0, 60)}")`, /MR\. PINCUS/.test(ans));
      await t.frames(SHOTS ? 30 : 2);
      await up1("defendant");
      for (let i = 0; i < 60 && !await g(`${LW}.ruling`); i++) { await advance(); await t.frames(5); }
      t.check("the judge RULES", await g(`${LW}.ruling`) === "well");
      const c0 = await coins();
      await t.until(`/GUILTY/.test((document.querySelector(".careers-word") || {}).textContent || "")`, "the word GUILTY!", 20000);
      await t.frames(8);
      await up1("ruling-word");
      await t.until(`__lulu3d.ctx.dialogOpen && /JUDGE/.test((document.querySelector("#dialog") || {}).textContent || "")`, "the judge's sentence", 40000);
      await t.frames(SHOTS ? 20 : 4);
      const sen = await boxText();
      t.check(`…the case's OWN small sentence, never jail ("${sen.slice(0, 90)}")`, /polka\. At NOON\. Once/.test(sen) && !/jail|prison|cell/i.test(sen));
      await up1("ruling");
      await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      await t.until(`__lulu3d.ctx.careers.debug.law.LW.beat === "client" && __lulu3d.ctx.dialogOpen`, "the defendant's last word", 30000);
      await t.frames(SHOTS ? 50 : 4);
      t.check(`the defendant has the last word (${(await boxText()).slice(0, 70)})`, /PINCUS[\s\S]*That's a party/.test(await boxText()));
      await up1("last-word");
      await g(`(${LW}.force.slow = 1, true)`);
      for (let i = 0; i < 60 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return;
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift is settled in the lobby", 20000);
      await t.until(`/Adjourned\\. 1\\/1 cases/.test(document.body.innerText)`, "the pay line", 20000);
      await shots("pay", 3);
      const toast = await t.L(`document.body.innerText.split("\\n").find(l => /Adjourned\\. 1\\/1 cases/.test(l)) || ""`);
      const end = await g(`({ last: ${LW}.last, paid: ${D}.ledger().coins, by: ${D}.ledger().by.lawyer, wins: (${D}.S().n.lawWins) | 0 })`);
      t.check(`three good moments → GUILTY (the People win): ${JSON.stringify(end.last)}`, end.last && end.last.v === "well" && end.last.side === "da" && end.last.case === "da_polka");
      t.check(`paid inside the lawyer's rank-2 band (130–170) under the career day: ${end.paid}, +${(await coins()) - c0}; the pay line "${toast}"`, end.paid >= 130 && end.paid <= 170 && end.by === 1 && (await coins()) - c0 >= end.paid && /\+\d+/.test(toast));
      t.check(`…a DA win counts toward the bench's ten (${w0} → ${end.wins})`, end.wins === w0 + 1);
      t.check(`Mr. Lefkowitz is the courtroom's prosecutor again, back at his own table (${JSON.stringify(await prosAt())})`, Math.abs((await prosAt())[0] - 3.25) < 0.05);
      await closeAll();
    });

    await step("a second case, badly", async () => {
      await g(`(${LW}.force.case = "da_pickles", ${LW}.force.slow = ${SHOTS ? 4 : 1}, true)`);
      if (SHOTS) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); }
      await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Start my shift/);
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "a second hearing", 60000)) return;
      const pk = await g(`(() => { const c = ${D}.ROLES.lawyer.sides.da.cases.find(x => x.id === "da_pickles"); const w = (l, q) => l.find(o => o.q === q).t.replace(/^\\S+\\s/, "").slice(0, 16); return [w(c.open, "bad"), w(c.object.opts, "well"), w(c.opts, "bad")]; })()`);
      // (sideways from the start of the hearing: every shot chosen for a phone on its side)
      await opts(160); await t.frames(SHOTS ? 60 : 2); await wide1("table"); await pickText(pk[0]);
      const room = await sayLine(/smells of dill/);
      t.check(`a "room" answer is a plain line with no speaker's face (${room.slice(0, 60)})`, /COURTROOM 2B/.test(room));
      await opts(160); await t.frames(SHOTS ? 20 : 2); await wide1("objection"); await pickText(pk[1]);
      await t.until(`!!document.querySelector(".careers-word")`, "OBJECTION!", 20000); await t.frames(8);
      await wide1("objection-word");
      await t.until(`!document.querySelector(".careers-word")`, "the objection's beat over", 30000);
      await opts(160); await pickText(pk[2]);
      if (await sayLine(/SOAKED in innocence/)) { await t.frames(SHOTS ? 30 : 2); await wide1("defendant"); }
      for (let i = 0; i < 80 && !await g(`${LW}.ruling`); i++) { await advance(); await t.frames(5); }
      await t.until(`/DISMISSED/.test((document.querySelector(".careers-word") || {}).textContent || "")`, "the word DISMISSED!", 60000); await t.frames(8);
      await wide1("dismissed-word");
      await t.until(`__lulu3d.ctx.dialogOpen && /JUDGE/.test((document.querySelector("#dialog") || {}).textContent || "")`, "the ruling line", 60000);
      t.check(`a lost case: plain DISMISSED, said kindly (${(await boxText()).slice(0, 80)})`, /Dismissed\./.test(await boxText()));
      await t.frames(SHOTS ? 20 : 2); await wide1("ruling");
      await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      await t.until(`__lulu3d.ctx.careers.debug.law.LW.beat === "client" && __lulu3d.ctx.dialogOpen`, "the defendant's last word", 30000);
      await t.frames(SHOTS ? 50 : 4);
      t.check(`…and Yankel has the last word (${(await boxText()).slice(0, 70)})`, /YANKEL[\s\S]*Half price/.test(await boxText()));
      await wide1("last-word");
      await g(`(${LW}.force.slow = 1, true)`);
      if (SHOTS) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); }
      for (let i = 0; i < 80 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return;
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "settled", 20000);
      t.check(`two bad moments and one good objection → dismissed (${JSON.stringify(await g(`${LW}.last`))}), still paid inside the band, 2 shifts today`, await g(`${LW}.last.v === "bad" && ${LW}.last.qs.join() === "bad,well,bad" && ${D}.ledger().by.lawyer === 2 && ${D}.ledger().coins <= 340`));
      await closeAll();
    });

    await step("the switch, a week on", async () => {
      await g(`(${D}.K.clock = ${T0} + 8 * 864e5, true)`);
      t.check("a week on, she may switch", await g(`${D}.side.wait("lawyer") === 0`));
      await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Switch sides/);
      const ask = await boxText();
      t.check(`the clerk asks first (${ask.slice(0, 60)})`, /Switch back to legal aid\?/.test(ask));
      await pickOpt(/✅ Switch/);
      const done = await sayLine(/New desk, same chair/);
      t.check("switched back to the defence (free: no coins)", !!done && await g(`${D}.side.of("lawyer") === "def"`));
      const o = await opts();
      t.check(`the row says her side: "My docket (Associate · Defence)" (${JSON.stringify(o)})`, o.some(x => /My docket \(Associate · Defence\)/.test(x)));
      await closeAll();
      t.check("a defence shift picks a defence case again (no DA case on her docket)", await g(`(${LW}.force.case = null, ${D}.start("lawyer") && ${D}.ROLES.lawyer.calls.some(c => c.id === ${D}.S().shift.calls[0].id))`));
      await g(`(${D}.end("quit"), true)`);
    });
  },
};
