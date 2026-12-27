// 🔔 GOING PUBLIC, played (features/ipo + server/stocks.mjs v2 through the LOCAL relay with STOCKS=1 — the same code the
// worker runs). Her shop gets four weeks of REAL sales on the relay (other accounts buying at her counter, the relay's clock
// moved day by day), then she walks the road with scripted answers: Window 3 (Form G-1, 80) → the auditor at her shop (100;
// the relay's books, never hers) → Reb Feivel (150) → Kessler: 30 %, no rumour, honest pitches, the lock-up, a ticker → THE
// BELL: a quarter of the money now. Then: her ticker on ctx.stocks' board + the 📱 row; the Commission's desks registered
// with ci/wallst; a second, CROOKED listing (the nephew's ×1.6 + a rumour + a pump) caught → the subpoena letter + the charge.
// IPO_PICS=1 → 3d/docs/qa/ipo-phone-<w>x<h>.png.
const { startRelay } = require("../lib/party3d.js");
const PORT = 33500 + (process.pid % 20000), HTTP = `http://127.0.0.1:${PORT}`, URL = `ws://127.0.0.1:${PORT}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const rid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const rsec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
async function api(p, body) { await sleep(40); const r = await fetch(HTTP + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { st: r.status, j: await r.json().catch(() => null) }; }
const DAY = 86400000;
const CLOCK = { off: 0 };                                // the local relay's clock offset (shops + stocks share it)
const nm = b => b + Array.from({ length: 5 }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("");   // (digits read as a phone number to the name filter)
/** Four weeks of real sales at a shop on the relay: buyers (accounts made through the API) at her counter, day by day. */
async function seedShop(owner, id, kind, good, price, days = 30, perDay = 3) {
  await api("/shops/claim", Object.assign({ id, kind }, owner));
  await api("/shops/clerk", Object.assign({ id, on: true }, owner));
  const buyers = [];
  for (let i = 0; i < 5; i++) { const B = { pid: rid(), sec: rsec() }; await api("/acct/hello", B); await api("/acct/name", Object.assign({ name: nm("zz_b") }, B)); await api("/shops/_made", { pid: B.pid, ago: 60 * DAY }); buyers.push(B); }
  for (let d = 1; d <= days; d++) {                    // (the relay's clock only moves FORWARD — a write "before" the last one is a rate no)
    CLOCK.off += DAY; await api("/shops/_clock", { offset: CLOCK.off });
    await api("/shops/stock", Object.assign({ id, shelf: [0, 1, 2].map(s => ({ s, g: good, n: 6, p: price })) }, owner));
    for (const B of buyers) for (let k = 0; k < perDay; k++) await api("/shops/buy", Object.assign({ id, slot: k % 3, p: price }, B));
  }
  await api("/stocks/_since", { ref: id, ago: (days + 5) * DAY });
  return buyers;
}
module.exports = {
  name: "ipo",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=phone,stocks,playershops,ipo,law,react,finance,careers&stocks=1&ipo=1&mpurl=${encodeURIComponent(URL)}`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  seedShop, api, rid, rsec, nm, CLOCK,
  async run(t) {
    Object.assign(process.env, { STOCKS: "1", ACCT_FAST: "1" });
    const relay = await startRelay(PORT);
    try { await body(t); }
    catch (e) { t.check("ipo threw", false, String(e && e.stack || e).slice(0, 600)); }
    finally { relay.kill(); }
  },
};
async function body(t) {
  const g = c => t.game(c);
  const pics = !!process.env.IPO_PICS, path = require("path");
  const pic = async name => { if (!pics) return; for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `ipo-${name}-${w}x${h}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); };
  await t.until(`__lulu3d.state === "title"`, "title", 90000);
  await t.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, "her account on the local relay", 30000);
  t.check("she takes a username", (await g(`ctx.accounts.setName("${nm("zz_Lulu")}")`) || {}).ok === true);
  const me = await g(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`);
  const REF = "lakewood:57:133";
  await seedShop(me, REF, "kugel", "kugelSweet", 25);
  t.check("the market's relay answers (v2, on)", await g(`ctx.ipo.debug.N.probe(true)`) === true);
  // a scripted person for every conversation (RD.force = her answers; RD.quiet = no waiting on lines)
  await g(`(() => { const D = ctx.ipo.debug; D.RD.quiet = true; D.RD.force = { file: 0, auditor: 0, auditPay: 0, lawyerPay: 0, risks: 0, f: 1, rumour: 0, pitch0: 1, pitch1: 1, pitch2: 0, ticker: 0, bell: 0 };
    window.__rt = { say: async () => {}, choose: async () => 0 }; return true; })()`);
  const c0 = await g(`L3.wallet.coins`);
  // called away in the middle of a talk, after its fee is paid (the police, the app shut: the talk just never ends): next time it goes on
  // where it was, and nothing is paid twice (the fees are counted at the bell, below). says / picks = how much of the talk she gets
  const cut = (fn, says, picks) => g(`(async () => { const { RD, RO } = ctx.ipo.debug, was = RD.force, never = () => { window.__hung = true; return new Promise(() => {}); }; let s = ${says}, a = ${picks};
    window.__hung = false; RD.force = {}; RD.quiet = false; const rt = { say: () => (s-- > 0 ? Promise.resolve() : never()), choose: () => (a-- > 0 ? Promise.resolve(0) : never()) }; RO.${fn};
    for (let i = 0; i < 100 && !window.__hung; i++) await new Promise(r => setTimeout(r, 50)); RD.force = was; RD.quiet = true; return window.__hung; })()`);
  // (and the form she filed for a shop she gave up since: Gittel takes a new one, she isn't sent to wait for an auditor there)
  await g(`(Object.assign(ctx.ipo.debug.RD.S.road, { filed: 1, ref: "lakewood:1:1", auditBooked: 1 }), true)`);
  await cut("commission(rt)", 9, 1);
  t.check("called away at Window 3 before she picked an auditor: filed, nobody booked yet", await g(`(R => R.filed > 0 && !R.auditBooked)(ctx.ipo.road())`));
  await g(`ctx.ipo.debug.RO.commission(window.__rt)`);
  let road = await g(`ctx.ipo.road()`);
  t.check(`Window 3: Form G-1 filed for HER shop on the relay (${road.ref}), Mr. Shpitzer booked`, road.filed > 0 && road.ref === REF && road.auditBooked === 1 && !road.friendly);
  t.check("…the auditor isn't at the Exchange: Kessler says papers first", (await g(`ctx.ipo.debug.RO.kessler(window.__rt).then(() => ctx.ipo.road().f == null)`)) === true);
  await cut(`audit(rt, ${JSON.stringify(REF)})`, 1, 1);
  await g(`ctx.ipo.debug.RO.audit(window.__rt, ${JSON.stringify(REF)})`);
  road = await g(`ctx.ipo.road()`);
  const books = await g(`ctx.ipo.debug.RD.S.road.lastBooks`);
  t.check(`the audit read the RELAY's books: ${books && books.raw} raw, clean ${books && books.M}, ${books && books.age} days old`, road.audit && road.audit.M > 0 && books.age >= 28 && books.sales >= 27, JSON.stringify(books));
  await cut("lawyer(rt)", 9, 1);
  await g(`ctx.ipo.debug.RO.lawyer(window.__rt)`);
  t.check("Reb Feivel wrote the prospectus (the whole truth)", (await g(`ctx.ipo.road()`)).risks === "truth");
  const r = await g(`ctx.ipo.debug.RO.kessler(window.__rt)`);
  const c1 = await g(`(ctx.ipo.debug.N.NV.mineAt = -1e9, L3.wallet.coins)`);
  t.check(`THE BELL: ${r && r.t} lists at ${r && r.p}; she sold 30 %, honest pitches (d ${r && r.d}); ${r && r.bell} of ${r && r.esc} paid at the bell, the rest over ${r && r.weeks} weeks`, r && r.ok && r.t === "KUGELZ" && r.own === 700 && r.d < 1 && r.bell > 0);
  t.check(`her coins: −330 in fees, +${r && r.bell} at the bell (${c0} → ${c1})`, Math.abs(c1 - (c0 - 330 + (r ? r.bell : 0))) <= 1, JSON.stringify({ c0, c1 }));
  await g(`ctx.ipo.poll(true)`);
  const rows = await g(`ctx.stocks.board().rows.filter(x => x.player).map(x => x.t + " " + x.price)`);
  t.check(`her ticker on the market's board, for everyone (${rows})`, rows.length === 1 && /^KUGELZ /.test(rows[0]));
  t.check("the listing in her 📱 data: 700 of hers, the lock-up four weeks", await g(`(() => { const L = ctx.ipo.listing(); return !!L && L.own === 700 && L.lock - Date.now() - ${CLOCK.off} > 27 * 86400000; })()`));
  t.check("she can't buy her own", (await g(`ctx.ipo.buy("KUGELZ", 1).then(r => r.why)`)) === "own");
  t.check("…nor sell hers inside the lock-up", (await g(`ctx.ipo.sell("KUGELZ", 10).then(r => r.why)`)) === "lockup");
  // ci/wallst's people: the desks are registered (Window 3 + the bench at the Commission, Kessler at the Exchange)
  t.check("Reb Feivel's bench and Kessler's desk are ci/wallst desks", await g(`!ctx.wallst || ((ctx.wallst.debug.DESKS.regulator || []).some(d => d.id === "ipoLawyer") && (ctx.wallst.debug.DESKS.exchange || []).some(d => d.id === "ipoKessler"))`));
  t.check(`Window 3 is ci/finance's filing window when it's there (${await g(`ctx.ipo.debug.DBG.window`)})`, await g(`ctx.ipo.debug.DBG.window === (ctx.finance && ctx.finance.commission && ctx.finance.commission.file ? "finance" : "wallst")`));
  t.check("…and the auditor waits at HER counter through playershops' room hook", await g(`typeof ctx.playershops.addRoomHook === "function"`));
  // the 📱 row (in a run: the phone doesn't open on the title)
  await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
  await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
  await t.frames(30);
  await g(`ctx.phone.openPhone("messages", { pin: "ipo" })`);
  await t.frames(30);
  const txt = await t.L(`(document.querySelector(".ipo-ph") || {}).textContent || ""`);
  t.check(`📱 › 🔔 Going public: her listing + the board (${txt.slice(0, 90)}…)`, /KUGELZ/.test(txt) && /Players' shops/.test(txt));
  await pic("phone");
  // the market's no comes in words (it was the relay's code: "No — branch.")
  for (const k of [1, 2]) { await t.L(`(() => { const b = document.querySelector('.ipo-ph .ipo-mv[data-m="branch"]'); if (b) b.click(); return !!b; })()`); await t.frames(k === 1 ? 4 : 2); }
  await t.until(`document.querySelector(".ipo-ph .sk-say")`, "an answer", 15000);
  const no = await t.L(`(document.querySelector(".ipo-ph .sk-say") || {}).textContent || ""`);
  t.check(`no second branch to announce: told so in words ("${no}")`, /announced/.test(no) && !/No —/.test(no), no);
  await g(`(ctx.phone.closePhone(), true)`);
  // a CROOKED listing on a second shop of hers (a new filing): the nephew's ×1.6, a rumour, a pump — the Commission knocks
  const REF2 = "lakewood:45:171";
  await seedShop(me, REF2, "cake", "cake", 22);
  await g(`(() => { const D = ctx.ipo.debug; D.RD.S.road = {}; D.RD.force = { shop: 1, file: 0, auditor: 1, auditPay: 0, cook: 2, lawyerPay: 0, risks: 1, f: 2, rumour: 1, pitch0: 2, pitch1: 2, pitch2: 2, ticker: 1, bell: 0 }; return true; })()`);
  // (the first listing stays; Window 3 sees a live listing → she files the second through the debug road directly)
  await g(`(() => { const R = ctx.ipo.debug.RD.S.road; Object.assign(R, { filed: Date.now(), ref: ${JSON.stringify(REF2)}, kind: "cake", friendly: 1, auditBooked: 1 }); return true; })()`);
  await g(`ctx.ipo.debug.RO.audit(window.__rt, ${JSON.stringify(REF2)})`);
  t.check("the nephew cooks it (×1.6)", (await g(`ctx.ipo.road()`)).cook === 2);
  await g(`ctx.ipo.debug.RO.lawyer(window.__rt)`);
  const r2 = await g(`ctx.ipo.debug.RO.kessler(window.__rt)`);
  t.check(`the cooked shop lists too (${r2 && r2.t} at ${r2 && r2.p}, M ${r2 && r2.M} reported ${r2 && r2.Mrep})`, r2 && r2.ok && r2.Mrep > r2.M * 1.5, JSON.stringify(r2));
  // a real holder (another player through the API) buys at the cooked price
  const Hd = { pid: rid(), sec: rsec() }; await api("/acct/hello", Hd); await api("/acct/name", Object.assign({ name: nm("zz_h") }, Hd));
  const hb = await api("/stocks/order", Object.assign({ t: r2.t, side: "buy", n: 20 }, Hd));
  await g(`ctx.ipo.move("pump")`).catch(() => null);
  let caught = false;
  for (let d = 1; d <= 60 && !caught; d++) {
    CLOCK.off += DAY; await api("/shops/_clock", { offset: CLOCK.off });
    const m = await api("/stocks/mine", me);
    caught = !!(m.j && m.j.cases && m.j.cases.length);
  }
  t.check("THE KNOCK: the Commission catches the cooked listing", caught);
  const hm = await api("/stocks/mine", Hd);
  t.check(`the real holder is made whole FIRST (paid ${hb.j && hb.j.paid}, due ${hm.j && hm.j.due})`, hb.j && hm.j && hm.j.due >= hb.j.paid);
  await g(`(ctx.ipo.debug.N.NV.mineAt = -1e9, ctx.ipo.poll(true))`);
  const L = await g(`ctx.ipo.debug.DBG.letters.map(x => x.key + ": " + x.msg.slice(0, 60))`);
  t.check(`the subpoena arrives as a letter in 📱 (${L.find(x => /^case:/.test(x)) || "none"})`, L.some(x => /^case:/.test(x)));
  t.check("…and the charge is on file with the law (a warrant: SECURITIES FRAUD)", await g(`JSON.stringify(ctx.law && (ctx.law.wanted || ctx.law.charges || L3.save2d && L3.save2d.wanted) || []).includes("SECURITIES") || ctx.ipo.debug.DBG.letters.some(x => x.via === "finance")`));
  t.check("a year's ban: Gittel says so at Window 3", await g(`ctx.ipo.debug.N.mine(true).then(m => m.ban > 300 * 86400000)`));
  if (pics) { await g(`ctx.phone.openPhone("messages", { pin: "ipo" })`); await t.frames(30); await pic("case"); await g(`(ctx.phone.closePhone(), true)`); }
}
