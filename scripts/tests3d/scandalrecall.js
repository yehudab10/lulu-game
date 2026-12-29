// 📜 THE PLAYER MAYOR'S RECALL (features/scandal/recall.js ↔ the relay's /civic/recall, LIVE since 2026-12-20 — the server
// is NOT changed; careers plan §6.7; ci/scandal part 2). TWO game pages on the LOCAL relay (CIVIC=1) + voter accounts made
// through the API:
//   • the relay: page A (the mayor) files, eleven players vote her in (page B among them), the count → she holds term 26
//   • A: a story about her runs → her game puts the room note in Midwood; she hears it coming (Yenta's text, no pop-up); her
//     🗞️ row says a petition is going round, with the way back beside it
//   • B (a voter of that election, in Midwood): ONE 📱 notice row "Recall Mayor …?" → ✍️ sign → the relay counts her
//   • A says sorry on KVETCH → B's row says so; B's count rides an open note → A's row says how many names
//   • enough names (≥ 10 and ≥ 60 % of that election's 15 voters: careers/vote.js › RECALL) → the relay removes her; A's game
//     sees it (careers' remove("recalled")), the deputy texts her, the office is the NPC's for everyone
//   • friends see HER story (shared.js): her room note `sh:<id>` → a passer-by in B's game says the headline + her name
//   • the kill switch (RECALL.on = false): no row, no note
const { startRelay, guestPage, sleep } = require("../lib/party3d.js");
const PORT = 33500 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const rid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const rsec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
async function api(p, body) { await sleep(60); const r = await fetch(HTTP + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { st: r.status, j: await r.json().catch(() => null) }; }
const DAY = 86400000;
const clockTo = (t0, day, hour) => api("/civic/_clock", { offset: (t0 + day - 1) * DAY + (hour + 5) * 3600000 - Date.now() });
const Q = `&enable=multiplayer,town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,careersmayor,atmos,power,react,scandal,secretary,community,connect&mpurl=${encodeURIComponent(URL)}&civicnet=1`;
const SAVE2D = { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] };
const SAVE3D = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };

module.exports = {
  name: "scandalrecall",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: SAVE2D,
  save3d: SAVE3D,
  async run(t) {
    const keep = [];
    Object.assign(process.env, { CIVIC: "1", CIVIC_HOLY: "0", ACCT_FAST: "1" });
    keep.push(await startRelay(PORT));
    try { await body(t); }
    catch (e) { t.check("scandalrecall threw", false, String(e && e.stack || e).slice(0, 600)); }
    finally { for (const r of keep) r.kill(); }
  },
};

async function intoMidwood(p) {
  await p.game(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
  if (!await p.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000)) return false;
  if (!await p.game(`ctx.town.active && ctx.town.id === "midwood"`)) {
    if (await p.game(`ctx.town.active`)) { await p.game(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await p.frames(10); }
    await p.game(`(ctx.town.load("midwood"), true)`);
    if (!await p.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000)) return false;
    await p.game(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await p.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return false;
  }
  if (await p.game(`ctx.state`) !== "footRun") { await p.game(`(ctx.foot.start("parked", { noIntro: true }), true)`); await p.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
  return true;
}

async function body(t) {
  const SHOTS = process.argv.includes("--shots") || process.env.RECALL_SHOTS === "1";
  const A = { label: "A", game: c => t.game(c), L: c => t.L(c), frames: n => t.frames(n), until: (c, w, ms) => t.until(c, w, ms), page: t.page };
  const EL = `ctx.careers.debug.election`, D = `ctx.careers.debug`, RC = `ctx.scandal.debug.recall`, N = `ctx.careers.civic`;
  await t.until(`__lulu3d.state === "title"`, "A: title", 90000);
  const B = await guestPage(t, "B", SAVE2D, Q, { width: 390, height: 844 }, SAVE3D);
  await B.until(`__lulu3d.state === "title"`, "B: title", 90000);

  // accounts with usernames (the relay takes a filing / a vote / a signature only from a named account)
  const name = async (p, n) => { await p.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, `${p.label}: account up`, 30000); return (await p.game(`ctx.accounts.setName(${JSON.stringify(n)})`) || {}).ok === true; };
  const nameA = "zz_Mayor" + Math.floor(Math.random() * 9000 + 1000), nameB = "zz_Voter" + Math.floor(Math.random() * 9000 + 1000);
  t.check("both players take a username", await name(A, nameA) && await name(B, nameB));
  const credA = await A.game(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`), credB = await B.game(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`);
  const room = { kind: "room", town: "midwood" };

  // ── the relay: A files, fifteen vote her in, the count → she holds term 26 ──
  const T0 = await A.game(`${EL}.V.termStart(25)`), T1 = await A.game(`${EL}.V.termStart(26)`);
  await clockTo(T0, 2, 12);
  const f = await api("/civic/file", Object.assign({ town: "midwood", slogan: 2, residence: room, boost: { effort: { sigs: 50, canvass: 12, posters: 4, rally: 1, debate: 1 }, rung: 3, endorse: 3, facts: { trusted: 3, generous: 2 } } }, credA));
  t.check(`A files in Midwood → p1 (${JSON.stringify(f.j)})`, f.j && f.j.ok && f.j.id === "p1");
  const voters = [];
  const acctWhy = [];
  for (let i = 0; i < 14; i++) { const v = { pid: rid(), sec: rsec() }; const h = await api("/acct/hello", v); const nm = await api("/acct/name", Object.assign({ name: "zzVoter" + Array.from({ length: 5 }, () => "abcdefghjkmnpqrstuvwxyz"[Math.floor(Math.random() * 23)]).join("") }, v)); if (!(nm.j && nm.j.ok)) acctWhy.push(h.st + "/" + nm.st + ":" + JSON.stringify(nm.j)); voters.push(v); }
  t.check("fourteen other voters with usernames", !acctWhy.length, acctWhy.join(" · "));
  await clockTo(T0, 12, 12);
  let okVotes = 0; const why = [];
  for (const v of voters.concat([credB])) {
    let r = null;
    for (let k = 0; k < 4; k++) { r = await api("/civic/vote", Object.assign({ town: "midwood", cand: "p1", residence: room }, v)); if ((r.j && r.j.ok) || (r.j && r.j.why === "voted")) break; await sleep(400); }
    if (r.j && r.j.ok) okVotes++; else why.push(r.st + ":" + JSON.stringify(r.j));
  }
  t.check(`fifteen players vote her in (${okVotes} ballots taken)`, okVotes === 15, why.join(" · "));
  await clockTo(T0, 12, 21);
  const r25 = await api(`/civic/state?town=midwood`);
  t.check(`the count: A wins (${JSON.stringify(r25.j && r25.j.result && { w: r25.j.result.winner, pct: r25.j.result.pct })})`, r25.j && r25.j.result && r25.j.result.winner === "p1");
  await clockTo(T1, 2, 12);
  const s26 = await api(`/civic/state?town=midwood`);
  t.check(`the relay: term 26, Midwood's mayor is A (${JSON.stringify(s26.j && { term: s26.j.term, mayor: s26.j.mayor })})`, s26.j && s26.j.term === 26 && s26.j.mayor && s26.j.mayor.name === nameA);

  // ── both games in Midwood, term 26 ──
  for (const p of [A, B]) {
    if (!await intoMidwood(p)) return;
    await p.game(`(${EL}.EL.force.pos = { di: ${T1} + 1, hour: 12 }, ${EL}.EL.force.holy = () => false, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.holy = false, true)`);
    await p.game(`${N}.probe()`);
    await p.game(`${N}.refresh("midwood", true)`);
  }
  await t.until(`!!(__lulu3d.ctx.worldClock && __lulu3d.ctx.worldClock.flags && __lulu3d.ctx.worldClock.flags.memory === 1)`, "A: the relay's room memory is on", 30000);
  await B.until(`!!(__lulu3d.ctx.worldClock && __lulu3d.ctx.worldClock.flags && __lulu3d.ctx.worldClock.flags.memory === 1)`, "B: the relay's room memory is on", 30000);
  // A takes the oath (her game's own record of the office the relay gave her)
  await A.game(`(${D}.S().civic.office = { town: "midwood", term: 26 }, ${EL}.sync(), true)`);
  t.check("A: she's Midwood's mayor in her game, and the relay agrees", await A.game(`ctx.careers.debug.office.isMayor("midwood") && !!(${N}.NET.me.midwood && ${N}.NET.me.midwood.j.mayor)`));
  t.check("A: before anything, asking the relay leaves her in office", (await A.L(`import("./js/features/scandal/recall.js").then(m => m.check())`)) === false && await A.game(`ctx.careers.debug.office.isMayor("midwood")`));
  t.check("A: the recall sees her office on the shared ballot", JSON.stringify(await A.game(`${RC}.myOffice()`)) === JSON.stringify({ town: "midwood", term: 26 }));
  // B voted in that election (careers' vote event, as the booth sends it)
  await B.L(`import("./js/core/ctx.js").then(m => (m.emit("careers:election", { phase: "vote", how: "mail", cand: "p1", town: "midwood", term: 25 }), true))`);
  t.check("B: her game knows she voted in Midwood's term-25 election", await B.game(`${RC}.votedIn("midwood", 25)`));
  t.check("B: no petition before any story", (await B.game(`${RC}.petitions().length`)) === 0);

  // ── a story about the mayor runs → the note; she hears it from Yenta ──
  const head = "MAYOR'S PARKING PERMIT COVERS THE WHOLE STREET. ALL OF IT.";
  await A.game(`(ctx.scandal.open({ who: "lulu", size: 2, src: "test", head: ${JSON.stringify(head)} }), true)`);
  await A.game(`(${RC}.tick(), true)`);
  await A.frames(10);
  t.check(`A: the room note is up (${JSON.stringify(await A.game(`${RC}.RC.log.slice(-4)`))})`, await A.until(`__lulu3d.ctx.scandal.debug.recall.RC.log.some(x => x.ev === "note" && x.ok)`, "A: note ok", 10000));
  const thread = await A.game(`JSON.stringify((ctx.phone.inbox && ctx.phone.inbox.list ? ctx.phone.inbox.list() : []).slice(-3))`).catch(() => "");
  t.check(`A: she hears it coming — Yenta asks for a comment (${JSON.stringify(await A.game(`${RC}.RC.log.filter(x => x.ev === "told")`))})`, await A.game(`${RC}.RC.log.some(x => x.ev === "told" && x.by === "yenta")`), thread.slice(0, 200));
  const herRow = await A.game(`${RC}.herLines()`);
  t.check(`A: her 🗞️ row says a petition is going round, with the way back (${JSON.stringify(herRow)})`, herRow.length === 2 && /People in Midwood are signing to vote you out/.test(herRow[0]));

  // ── B gets ONE 📱 row ──
  const got = await B.until(`__lulu3d.ctx.scandal.debug.recall.petitions().length === 1`, "B: the petition row", 15000);
  const pet = got ? await B.game(`JSON.parse(JSON.stringify(${RC}.petitions()[0]))`) : null;
  t.check(`B: ONE petition — the mayor's username + her headline (${JSON.stringify(pet)})`, !!pet && pet.n === nameA && pet.h === head.slice(0, 120) && pet.town === "midwood");
  await B.game(`(ctx.phone.openPhone("messages"), true)`); await B.frames(30);
  const row = await B.L(`[...document.querySelectorAll("#lpApp .lp-row")].filter(b => /Vote Mayor/.test(b.textContent)).length`).catch(() => 0);
  t.check(`B: 📱 Messages shows the "Vote Mayor … out?" row (${row})`, row >= 1);
  await B.game(`(ctx.phone.openPhone("messages", { pin: "recall" }), true)`); await B.frames(30);
  const btn = await B.L(`!!document.querySelector("[data-rc]")`);
  t.check("B: inside, one button: ✍️ Sign the petition", btn);
  if (SHOTS) for (const [w, h] of [[390, 844], [844, 390]]) { await B.page.setViewportSize({ width: w, height: h }); await B.frames(20); await B.page.screenshot({ path: `3d/docs/qa/scandal-recall-petition-${w}x${h}-2026-12-21.png` }); }

  // ── friends see HER story (shared.js): the room note with her headline → passers-by say it in B's game ──
  await A.game(`(ctx.scandal.debug.shared.tick(), true)`);
  const heard = await B.until(`[...__lulu3d.ctx.scandal.debug.shared.SH.heard.values()].some(x => x.h === ${JSON.stringify(head.slice(0, 120))})`, "B: her story heard", 10000);
  const hx = heard ? await B.game(`[...ctx.scandal.debug.shared.SH.heard.values()][0]`) : null;
  t.check(`B: friends see HER story — the room note with her username + headline (${JSON.stringify(hx)})`, !!hx && hx.n === nameA);
  t.check("B: …and a passer-by says it (react's street line)", await B.L(`import("./js/features/react/index.js").then(m => m.linesNow().some(l => /holds up the Shmooze/.test(l.line) && l.line.includes(${JSON.stringify(nameA)})))`));
  // ── A says sorry on KVETCH → the note says so ──
  const sid = await A.game(`ctx.scandal.stories().filter(s => s.who === "lulu").slice(-1)[0].id`);
  await A.game(`ctx.scandal.way(${JSON.stringify(sid)}, "sorry")`);
  await A.game(`(${RC}.tick(), true)`);
  t.check("B: her row says the mayor said sorry", await B.until(`!!(__lulu3d.ctx.scandal.debug.recall.petitions()[0] || {}).s`, "B: sorry seen", 10000));

  // ── five other voters sign, then B ──
  for (const v of voters.slice(0, 5)) await api("/civic/recall", Object.assign({ town: "midwood" }, v));
  await B.L(`(() => { const b = document.querySelector("[data-rc]"); if (b) b.click(); return !!b; })()`);
  await B.until(`!!(document.querySelector("#rcSaid") && document.querySelector("#rcSaid").textContent)`, "B: the clerk's line", 15000);
  const said = await B.L(`document.querySelector("#rcSaid").textContent`);
  t.check(`B signs: "${said}" — six names`, /Your name's on it\. 6 names now\./.test(said));
  t.check("B: once signed, no button again", !(await B.L(`!!document.querySelector("[data-rc]")`)));
  t.check("A: her row now says how many names (the open count note)", await A.until(`/6 names/.test((__lulu3d.ctx.scandal.debug.recall.herLines()[0] || ""))`, "A: 6 names", 10000));
  if (SHOTS) { await A.game(`(ctx.phone.openPhone("messages", { pin: "scandal" }), true)`); await A.frames(30); for (const [w, h] of [[390, 844], [844, 390]]) { await A.page.setViewportSize({ width: w, height: h }); await A.frames(20); await A.page.screenshot({ path: `3d/docs/qa/scandal-recall-mayor-${w}x${h}-2026-12-21.png` }); } await A.page.setViewportSize({ width: 390, height: 844 }); await A.game(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); }

  // ── enough names: the relay removes her ──
  let last = null;
  for (const v of voters.slice(5, 9)) last = await api("/civic/recall", Object.assign({ town: "midwood" }, v));
  t.check(`the tenth name does it on the relay (${JSON.stringify(last && last.j)})`, last && last.j && last.j.recalled === true);
  await A.game(`(${RC}.RC.lastCheck = -1e12, true)`);
  const out = await A.L(`import("./js/features/scandal/recall.js").then(m => m.check())`);
  t.check("A: her game sees it — out of office (careers' remove(\"recalled\"))", out === true && !(await A.game(`ctx.careers.debug.office.isMayor("midwood")`)) && !(await A.game(`${D}.S().civic.office`)));
  t.check("A: …marked removed on her record (she may run again; people remember)", await A.game(`!!(${D}.S().civic.past && ${D}.S().civic.past.removed)`));
  t.check(`A: the deputy says it (${JSON.stringify(await A.game(`${RC}.RC.log.slice(-2)`))})`, await A.game(`${RC}.RC.log.some(x => x.ev === "recalled")`));
  await B.game(`${N}.refresh("midwood", true)`);
  t.check("B: the office is the NPC's for everyone (mayorOf → the slate's own)", typeof (await B.game(`${N}.mayorOf("midwood")`)) === "string");

  // ── the kill switch ──
  await B.game(`(${RC}.RECALL.on = false, true)`);
  t.check("RECALL.on = false → no petitions, no row", (await B.game(`${RC}.petitions().length`)) === 0);
  await B.game(`(${RC}.RECALL.on = true, true)`);
  for (const e of B.errors) t.check("B: no page error", false, e.slice(0, 300));
  await B.page.close();
}
