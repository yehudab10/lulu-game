// 🌍 CAREERS STAGE 4 — THE SHARED BALLOT (features/careers/civic.js ↔ server/civic.mjs through the local relay):
//   ON  (the relay with CIVIC=1 + the page's &civicnet=1): another player (an account made through the API) files first;
//       her filing at the Permits window asks the relay before the fee (she's p2 on the one ballot), the booth by mail lists
//       the other player, her ballot is the relay's, the count is the relay's (her result = its result, her id mapped
//       back), the relay's no is said in one line (a town she doesn't live in); another player's policy + decree reach
//       ctx.policy / the banner's decreeOf for everyone in that town
//   OFF (a second relay answering { off: 1 }, like production today; CIVIC_PROD=1 asks production itself, by hand): the probe says off, nothing is shared, the count is
//       her own town's again
const { startRelay } = require("../lib/party3d.js");
const PORT = 31500 + (process.pid % 20000), PORT_OFF = PORT + 1;
const URL = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const rid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const rsec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
async function api(p, body) { await sleep(120); const r = await fetch(HTTP + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { st: r.status, j: await r.json().catch(() => null) }; }
const DAY = 86400000;
// (CIVIC_PROD=1: the OFF half asks the production relay instead — by hand only, never in CI: it answers { off: 1 } while WORLD.civic is 0)
const OFF_BASE = process.env.CIVIC_PROD === "1" ? "https://lulu-shared-road.lulu-boats-1f4cdd.workers.dev" : `http://127.0.0.1:${PORT_OFF}`;
/** The relay's clock on term day `day` of the term starting at world day `t0`, `hour` in New York (EST in the winter). */
const clockTo = (t0, day, hour) => api("/civic/_clock", { offset: (t0 + day - 1) * DAY + (hour + 5) * 3600000 - Date.now() });

module.exports = {
  name: "careersmayornet",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: `&enable=multiplayer,town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,careersmayor,atmos,power,react&mpurl=${encodeURIComponent(URL)}&civicnet=1`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const keep = [];
    Object.assign(process.env, { CIVIC: "1", CIVIC_HOLY: "0", ACCT_FAST: "1" });
    keep.push(await startRelay(PORT));
    process.env.CIVIC = "0";
    keep.push(await startRelay(PORT_OFF));
    try { await body(t); }
    catch (e) { t.check("careersmayornet threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { for (const r of keep) r.kill(); }
  },
};

async function body(t) {
  const g = c => t.game(c);
  const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, EL = `ctx.careers.debug.election`, N = `ctx.careers.civic`;
  const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
  const advance = async () => {
    if (!await g(`ctx.dialogOpen`)) return { closed: true };
    if (await hasOpts()) return { opts: true };
    await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
    return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
  };
  const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
  const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
  const away = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`); await t.frames(4); } };
  const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
  const permits = async () => { await useHot("win_permits"); return opts(); };
  const coins = () => g(`L3.wallet.coins`);

  await t.until(`__lulu3d.state === "title"`, "title", 90000);
  // her account: up, with a username (the relay only takes a filing / a ballot from a named account)
  await t.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, "her account on the local relay", 30000);
  const myName = "zz_Lulu" + Math.floor(Math.random() * 9000 + 1000);
  t.check("she takes a username", (await g(`ctx.accounts.setName(${JSON.stringify(myName)})`) || {}).ok === true);
  // another player, made through the API, files first in Midwood (she lives there: a room at home)
  const T0 = await g(`${EL}.V.termStart(25)`);
  await clockTo(T0, 2, 12);
  const B = { pid: rid(), sec: rsec() }, nameB = "zz_Bee" + Math.floor(Math.random() * 9000 + 1000);
  await api("/acct/hello", B); await api("/acct/name", Object.assign({ name: nameB }, B));
  const fb = await api("/civic/file", Object.assign({ town: "midwood", slogan: 3, residence: { kind: "room", town: "midwood" }, boost: {} }, B));
  t.check(`the other player files first → p1 (${JSON.stringify(fb.j)})`, fb.j && fb.j.ok && fb.j.id === "p1");

  t.check("the probe: the shared ballot is up", await g(`${N}.probe()`) === true);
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
  const at = (day, hour = 12) => g(`(${EL}.EL.force.pos = { di: ${T0} + ${day} - 1, hour: ${hour} }, ${EL}.sync(), true)`);
  await at(2);
  await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${EL}.EL.force.holy = () => false, ${EL}.EL.force.rung = 3, ${EL}.EL.force.played = 30, true)`);
  await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);
  t.check("the town's state read: the other player on the ballot", await t.until(`(${"__lulu3d." + N}.refresh("midwood", true), (__lulu3d.${N}.NET.st.midwood || { j: {} }).j.cands && __lulu3d.${N}.NET.st.midwood.j.cands.length === 1)`, "state with p1", 20000));

  // ── FILING: the relay first, then the fee ──
  await g(`(ctx.cityhall.enter(), true)`);
  if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) return;
  await t.frames(16);
  await permits(); await pickOpt(/Run for mayor/); await pickOpt(/Take the petition/); await away();
  await g(`(() => { const c = ${D}.S().civic; for (let i = 0; c.sigs.length < 16; i++) c.sigs.push("midwood:t" + i); return true; })()`);
  await g(`(() => { const s = ${D}.S(); if (s.shift && s.shift.role === "candidate") s.shift = null; return true; })()`);
  const c0 = await coins();
  await permits(); await pickOpt(/My petition/); await pickOpt(/File the form/); await pickOpt(/^🪧/); await away();
  const f = await g(`JSON.parse(JSON.stringify(${D}.S().civic.filed))`);
  t.check(`filed on the shared ballot: p2, the fee paid after its yes (${JSON.stringify(f)}; ${c0} → ${await coins()})`, !!f && f.paid && f.net === "p2" && c0 - await coins() === 1000);
  const st = await api(`/civic/state?town=midwood`);
  t.check(`the relay: two players on Midwood's ballot, hers under her username (${JSON.stringify(st.j && st.j.cands)})`, st.j && st.j.cands.length === 2 && st.j.cands[1].name === myName);

  // ── THE RELAY SAYS NO, IN ONE LINE: a town she doesn't live in ──
  await clockTo(T0, 12, 12); await at(12);
  const nv = await t.L(`import("./js/features/careers/civic.js").then(m => m.vote("lakewood", "kugelman"))`);
  t.check(`a ballot in Lakewood (no home there) → the relay's "resident" (${JSON.stringify(nv)} ${JSON.stringify(await t.L(`import("./js/features/careers/civic.js").then(m => m.NET.log.slice(-8))`))})`, nv && nv.ok === false && nv.why === "resident");

  // ── THE BOOTH (by mail): the other player listed; her ballot is the relay's ──
  await t.L(`import("./js/features/careers/civic.js").then(m => m.refresh("midwood", true))`);
  const vp = g(`${EL}.vote(null, "mail")`);
  const list = await opts();
  t.check(`the ballot lists the other player by username (${JSON.stringify(list)})`, list.some(x => x.includes(nameB)) && list.some(x => /⭐ Lulu/.test(x)));
  await pickOpt(/⭐ Lulu/);
  let voted = false; vp.then(() => { voted = true; });
  for (let i = 0; i < 60 && !voted; i++) { await away(); await t.frames(4); }      // (the poll worker's line comes after the relay's yes)
  const me = await api("/civic/me", Object.assign({ town: "midwood" }, await g(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`)));
  t.check(`the relay has her ballot, for her own public id (${JSON.stringify(me.j)})`, me.j && me.j.voted === "p2" && me.j.cand === "p2");

  // ── THE COUNT: the relay's (everyone's) ──
  await clockTo(T0, 12, 21); await at(12, 21);
  await t.until(`(() => { const r = __lulu3d.${D}.S().civic.result; return !!(r && r.term === 25); })()`, "her result is in", 40000);
  const res = await g(`JSON.parse(JSON.stringify(${D}.S().civic.result))`);
  const srv = (await api(`/civic/state?town=midwood`)).j.result;
  const mapId = id => (id === "p2" ? "lulu" : id);
  t.check(`her result IS the relay's (${JSON.stringify(res && { w: res.winner, o: res.order, net: res.net })} vs ${JSON.stringify(srv && { w: srv.winner, o: srv.order })})`, !!res && res.net === true && !!srv && res.winner === mapId(srv.winner) && JSON.stringify(res.order) === JSON.stringify(srv.order.map(mapId)) && res.ran === true);
  t.check("the other player's name rides on her result board", !!res && !!res.names && res.names.p1 === nameB);

  // ── ANOTHER PLAYER GOVERNS LAKEWOOD (the relay's state): their levers + decree reach her game ──
  await t.L(`import("./js/features/careers/civic.js").then(m => { m.NET.st.lakewood = { at: performance.now(), j: { term: 25, stage: "results", cands: [], mayor: { name: "zz_Gov", inRow: 1, paused: 0 }, decree: { id: "pigeons" }, policy: { tax: 1.2, meters: 0.5, cameraFine: 1, roads: 1.3, patrol: 1, permits: 1 }, maxAge: 999 } }; m.NET.me.lakewood = { at: performance.now(), j: { ok: true, cand: null, mayor: null } }; return true; })`);
  t.check("their tax lever is Lakewood's, for her too (golden rule 11)", await g(`ctx.policy.of("lakewood", "tax")`) === 1.2 && await g(`ctx.policy.of("lakewood", "roads")`) === 1.3);
  t.check("…Midwood's stays as it is", await g(`ctx.policy.of("midwood", "tax")`) === 1);
  t.check("their decree of the week (the banner, the street talking)", await t.L(`import("./js/features/careers/civic.js").then(m => (m.decreeOf("lakewood") || {}).id)`) === "pigeons");
  t.check("mayorOf names the player", JSON.stringify(await g(`${N}.mayorOf("lakewood")`)) === JSON.stringify({ player: "zz_Gov" }));
  await t.L(`import("./js/features/careers/civic.js").then(m => { delete m.NET.st.lakewood; delete m.NET.me.lakewood; return true; })`);

  // ── OFF (a relay answering { off: 1 }, like production while WORLD.civic is 0): the local election again ──
  const off = await t.L(`import("./js/features/careers/civic.js").then(async m => { m.NET.on = false; m.NET.base = ${JSON.stringify(OFF_BASE)}; const on = await m.probe(); return { on, live: m.live("midwood"), file: await m.file("midwood", 1, {}) }; })`);
  t.check(`the relay answers off → nothing shared (${JSON.stringify(off)})`, off && off.on === false && off.live === false && off.file === null);
  await g(`(${D}.S().civic.result = null, true)`);
  const loc = await g(`(() => { const r = ${EL}.count(25, "midwood"); return r && { net: !!r.net, ran: r.ran, order: r.order }; })()`);
  t.check(`…and the count is her own town's again (${JSON.stringify(loc)})`, !!loc && loc.net === false && loc.ran === true && !loc.order.some(id => /^p\d/.test(id)));
}
