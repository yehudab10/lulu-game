// 🌐 ROBBERIES IN THE SHARED WORLD (ci/crimefix; features/heist/public.js) — three strangers online in Lakewood on the
// LOCAL relay (claims + memory ON, never production). Not a 🎉 party: EVERYONE.
//   SHOWN     A's robbery at the bank: B and C see the robber / the getaway car as puppets (ctx.mp.showMine), with the chip
//   PLACE     the bank is A's while it runs (rob:lakewood:bank): C's own 💰 heist can't start there — "Someone's already
//             robbing this one" — and can once A's robbery is over
//   FIRST     B and C catch him at the same moment: the relay says ONE was first; the other gets "Someone already caught him."
//   SPLIT     the catcher ⅔ of the pot (A helped: a ram), A ⅓, the late one nothing — never more than the pot
//   OFF       the claims flag at 0 → today's robbery (no claim, her own catch pays as it always did)
// Waits are in GAME frames (scripts/lib/party3d.js), never wall time.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 27000 + ((process.pid + 13) % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,heist,town,law,foot,interiors,streets,phone&mpurl=${encodeURIComponent(url)}`;
const P = `ctx.heist.debug.pub`;

module.exports = {
  name: "robpublic",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q(URL),
  save2d: { totalCoins: 100, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    Object.assign(process.env, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1", WORLD_CLAIM_GRACE: "3000" });
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("robpublic threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const g of pages) {
        t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await g.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
async function toLakewood(X) {
  await X.game(`L3.startRun({ mode: "cruise", quick: true })`);
  await X.until(`__lulu3d.state === "playing"`, `${X.label}: cruise starts`);
  await X.game(`(ctx.town.load("lakewood"), true)`);
  await X.until(`__lulu3d.ctx.town.loaded("lakewood")`, `${X.label}: Lakewood loads`, 120000);
  await X.game(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
  await X.until(`__lulu3d.ctx.town.active`, `${X.label}: in Lakewood`, 8000);
  await X.game(HOLD);
}
// a car spot on the street in front of the bank, `off` m along the kerb (the travel lane, stopped)
const NEAR_BANK = off => `(() => { const sp = ctx.town.spot("bank"); const nx = sp.nx || 0, nz = sp.nz || 0, ux = sp.ux != null ? sp.ux : -nz, uz = sp.uz != null ? sp.uz : nx;
  const x = sp.x + nx * 7 + ux * ${off}, z = sp.z + nz * 7 + uz * ${off}; ctx.car.place(x, z, Math.atan2(ux, uz)); ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return Number.isFinite(ctx.car.pos.x); })()`;
async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  A.label = "A";
  await toLakewood(A);
  await g(NEAR_BANK(-40));        // (far enough that her own car never boxes the getaway car in: the strangers are to catch him)
  const B = await guestPage(t, "B", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Latke Legend" }, Q(URL), { width: 844, height: 390 });
  const C = await guestPage(t, "C", { totalCoins: 0, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Blintz Boss" }, Q(URL), { width: 640, height: 360 });
  pages.push(B, C);
  for (const X of [B, C]) await X.until(`__lulu3d && __lulu3d.state === "title"`, `${X.label} boots`, 120000);
  for (const X of [B, C]) await toLakewood(X);
  await B.game(NEAR_BANK(12)); await C.game(NEAR_BANK(22));
  for (const X of [A, B, C]) {
    const ok = await X.until(`!!(ctx.mp.myId && ctx.mp.claimsOn && ctx.mp.claimsOn())`, `${X.label}: online, claims on`, 90000);
    if (!ok) return;
  }
  t.check("all three in one room (each sees the other two)", await B.until(`Object.keys(ctx.mp._debug.peers || {}).length >= 2`, "B sees 2 peers", 30000));
  t.check("not a party: the shared-world rules are on", await g(`${P}.pubOn()`) && await B.game(`${P}.pubOn()`));

  // ── SHOWN + PLACE ──
  const c0 = { A: await g(`ctx.G.coins`), B: await B.game(`ctx.G.coins`), C: await C.game(`ctx.G.coins`) };
  await g(`(${HOLD}, ctx.heist.debug.robbery({ where: "town", spot: "bank" }))`);
  t.check("A: a robbery at the bank, the place claimed (rob:lakewood:bank)", await A.until(`!!(ctx.heist.robbery && ctx.heist.robbery.lease && ctx.heist.robbery.lease.ok)`, "A: lease ok", 20000));
  // (the getaway car waits at the kerb once it's out — the test's strangers need it near; nobody boxes it in from 40 m)
  await A.until(`!!(ctx.heist.robbery && ctx.heist.robbery.car)`, "A: the getaway car is out", 20000);
  await g(`(() => { const ev = ctx.heist.robbery; if (ev && ev.car && ev.car.data.town) ev.car.data.town.cruise = 0; return true; })()`);
  t.check("C: the relay told her it's A's (late arrivals read claims())", await C.until(`!!${P}.heldByOther("lakewood", "bank")`, "C: held by other", 10000));
  // C's own heist pulls up at the bank → refused
  await C.game(`(ctx.heist.debug.bypass(true), ctx.heist.planHeist("lakewood", "classic", "debug"), true)`);
  await C.game(`(() => { const sp = ctx.town.spot("bank"); ctx.car.place(sp.x + (sp.nx || 0) * 6, sp.z + (sp.nz || 0) * 6, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  await C.frames(30);
  t.check("PLACE: C's heist can't start at a bank someone's robbing", await C.game(`!ctx.heist.job`));
  t.check("PLACE: …she's told so in plain words", await C.until(`[...document.querySelectorAll(".toast, .hud-toast, [class*=toast]")].some(e => /already robbing this one/.test(e.textContent))`, "C: busy line", 6000));
  await C.game(`(ctx.heist.debug.dropPlan(), true)`);
  await C.game(NEAR_BANK(22));
  // the robber / the getaway car on B's screen
  const seen = await B.until(`ctx.mp.encDebug().some(p => p.kind === "heist_getaway" || p.kind === "heist_robber")`, "B: sees A's robbery", 30000);
  t.check("SHOWN: B sees A's robber / getaway car (puppets)", seen, JSON.stringify(await B.game(`ctx.mp.encDebug()`)));
  t.check("SHOWN: B's chip + beacon say there's a robbery to stop", await B.until(`!!${P}.S.on && document.querySelector(".heist-chip.on, .heist-obj.on, [class*=heist].on") !== null`, "B: chip", 8000)
    || await B.game(`!!${P}.S.on`));
  // A helps (a ram on her own getaway car), so a stranger's catch leaves her ⅓
  await g(`(() => { const ev = ctx.heist.robbery; ev.car && ev.car.data.town && (ev.car.data.town.cruise = 0); return true; })()`);
  await g(`(() => { const ev = ctx.heist.robbery; ev.car.onCrash({ impact: 5 }); return ev.rams; })()`);
  await B.until(`(c => c && c.d && c.d.h === 1)(ctx.mp.claims().get("rob:lakewood:bank"))`, "B: the claim says A helped", 8000);
  await C.until(`!!${P}.S.on`, "C: sees it too", 15000);

  // ── FIRST: B and C both catch him now ──
  const pot = await g(`ctx.heist.robbery.pot`);
  // (what the screens say is written down as it's said: on a slow machine the line had come and gone before the test looked)
  for (const X of [B, C]) await X.game(`(() => { window.__said = ""; const look = () => { for (const e of document.querySelectorAll("[class*=toast]")) if (/already caught him/.test(e.textContent)) window.__said = e.textContent; }; new MutationObserver(look).observe(document.body, { subtree: true, childList: true, characterData: true }); return true; })()`);
  await Promise.all([B.game(`(${P}.caught("ram"), true)`), C.game(`(${P}.caught("ram"), true)`)]);
  await B.until(`${P}.S.log.length > 0`, "B: answered", 10000);
  await C.until(`${P}.S.log.length > 0`, "C: answered", 10000);
  const lb = await B.game(`${P}.S.log[0]`), lc = await C.game(`${P}.S.log[0]`);
  t.check("FIRST: exactly one of the two was first", !!lb && !!lc && (lb.ok !== lc.ok), JSON.stringify({ lb, lc }));
  const [W, L] = lb.ok ? [B, C] : [C, B];
  t.check("FIRST: the late one is told plainly", await L.until(`!!window.__said`, "late line", 6000));
  t.check("A: her robbery ends — caught by a stranger", await A.until(`!ctx.heist.robbery || ctx.heist.robbery.phase === "foiled" && ctx.heist.robbery.how === "stranger"`, "A: foiled", 10000));
  await A.frames(20);
  const sp = (await g(`ctx.heist.debug.pub.split(${pot}, true)`));
  const d = { A: await g(`ctx.G.coins`) - c0.A, W: await W.game(`ctx.G.coins`) - (W === B ? c0.B : c0.C), L: await L.game(`ctx.G.coins`) - (L === B ? c0.B : c0.C) };
  t.check(`SPLIT: catcher ⅔ (${sp.catcher}), A ⅓ (${sp.owner}), the late one 0 — of a ${pot} pot`, d.W === sp.catcher && d.A === sp.owner && d.L === 0, JSON.stringify(d));
  t.check("SPLIT: never more than the pot", d.A + d.W + d.L <= pot, JSON.stringify(d));
  // ── SEEN: a bystander watching a robbery when SOMEONE ELSE catches him: her chip says who got him (golden rule 11),
  //    then it's off her list. (The late one above raced for it — her own answer is the plain line; here she's only watching.)
  const sawIt = await L.L(`import("./js/core/ctx.js").then(m => { const C = __lulu3d.ctx, P = C.heist.debug.pub; P.S.saw = null;
      P.S.on = { k: "rob:lakewood:pizza", d: { k: "npc", t: "lakewood", s: "pizza", id: 777 }, at: { x: 0, z: 0 }, dist: 10 };
      m.emit("mp:claim", { k: P.catchKey("lakewood", "pizza", 777), by: "zz9", mine: false }); return !P.S.on && P.S.done.has("rob:lakewood:pizza:777"); })`);
  await L.frames(6);
  const chipTxt = await L.L(`(e => e ? e.textContent : "")(document.querySelector("[class*=heist].on"))`);
  t.check("SEEN: a bystander's chip says the robber was caught by someone else (then it's off her list)", sawIt && /CAUGHT/.test(chipTxt), JSON.stringify({ sawIt, chipTxt }));
  await shot(t, W, "robpublic-catcher");
  await shot(t, A, "robpublic-owner");

  // ── the place frees up: A's robbery ends → C's heist can start there ──
  await A.until(`!ctx.heist.robbery`, "A: robbery tidied away", 30000);
  t.check("PLACE: freed once it's over", await C.until(`!${P}.heldByOther("lakewood", "bank")`, "C: free", 15000));
  await C.game(`(ctx.heist.debug.bypass(true), ctx.heist.planHeist("lakewood", "classic", "debug"), true)`);
  await C.game(`(() => { const sp = ctx.town.spot("bank"); ctx.car.place(sp.x + (sp.nx || 0) * 6, sp.z + (sp.nz || 0) * 6, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
  await C.until(`ctx.state === "footRun"`, "C: she gets out", 10000); await C.game(`(ctx.heist.debug.enterBank(), true)`);
  t.check("PLACE: …and C's heist starts (and claims the bank)", await C.until(`!!ctx.heist.job`, "C: heist", 60000)
    && await B.until(`(c => !!(c && c.d && c.d.k === "job"))(ctx.mp.claims().get("rob:lakewood:bank"))`, "B: C's job claim", 8000));
  // ── ENDS (ci/streetshare): how it ended reaches everyone there. C's bank job is pulled off → A + B (in town) see it
  //    on their chip, through the relay (the place's claim carries `end`, then it's dropped)
  for (const X of [A, B]) await X.game(`(${P}.S.saw = null, true)`);
  await C.game(`(${P}.endPlace(ctx.heist.debug.J.lease, "done"), true)`);
  for (const [X, l] of [[A, "A"], [B, "B"]]) {
    const ok = await X.until(`!!(${P}.S.saw && /GOT AWAY WITH IT/.test(${P}.S.saw.title))`, `${l}: sees C pulled it off`, 10000);
    t.check(`ENDS: ${l} sees C pulled off her bank job (her chip, not a pop-up)`, ok, JSON.stringify(await X.game(`${P}.S.saw`)));
  }
  await C.game(`(window.__interiors && window.__interiors.room && window.__interiors.room.leave(), true)`); await C.until(`ctx.state === "footRun"`, "C: out again", 20000); await C.game(`(ctx.heist.debug.J.job = null, ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), true)`);
  // …a street robbery near her that she DIDN'T have on her chip (she was busy): caught → who got him; another: got away
  const ends = await B.L(`import("./js/core/ctx.js").then(m => { const C = __lulu3d.ctx, P = C.heist.debug.pub, me = C.car.pos, out = {};
      P.S.saw = null; P.S.on = null;
      P.RECENT.set("rob:lakewood:deli", { d: { k: "npc", t: "lakewood", s: "deli", id: 778 }, by: "zz9", x: me.x + 20, z: me.z, seen: Date.now() });
      m.emit("mp:claim", { k: P.catchKey("lakewood", "deli", 778), by: "zz8", mine: false });
      out.caught = P.S.saw && P.S.saw.title;
      P.S.saw = null;
      P.RECENT.set("rob:lakewood:bakery", { d: { k: "npc", t: "lakewood", s: "bakery", id: 779 }, by: "zz9", x: me.x - 30, z: me.z, seen: Date.now() });
      m.emit("mp:claim", { k: "rob:lakewood:bakery", by: "zz9", mine: false, d: { k: "npc", t: "lakewood", s: "bakery", id: 779, end: "away" } });
      out.away = P.S.saw && P.S.saw.title;
      P.S.saw = null;
      P.RECENT.set("rob:lakewood:shul", { d: { k: "npc", t: "lakewood", s: "shul", id: 780 }, by: "zz9", x: me.x + 900, z: me.z, seen: Date.now() });
      m.emit("mp:claim", { k: P.catchKey("lakewood", "shul", 780), by: "zz8", mine: false });
      out.far = P.S.saw && P.S.saw.title;
      return out; })`);
  t.check("ENDS: a robbery near her she wasn't chasing — caught → her chip says so", /CAUGHT/.test(ends.caught || ""), JSON.stringify(ends));
  t.check("ENDS: …got away → her chip says so", /GOT AWAY/.test(ends.away || ""), JSON.stringify(ends));
  t.check("ENDS: …one across town: nothing (only the players near it)", !ends.far, JSON.stringify(ends));

  // ── OFF: the flag at 0 → today's robbery, all hers ──
  await g(`(ctx.worldClock.flags.claims = 0, true)`);
  await g(NEAR_BANK(-14));
  const a1 = await g(`ctx.G.coins`);
  await g(`(${HOLD}, ctx.heist.debug.robbery({ where: "town", spot: "pizza" }))`);
  await A.until(`!!(ctx.heist.robbery && ctx.heist.robbery.phase === "run" || ctx.heist.robbery && ctx.heist.robbery.phase === "flee")`, "A: robbery 2 runs", 20000);
  t.check("OFF: no claim taken", await g(`!ctx.heist.robbery.lease`));
  await g(`(() => { const ev = ctx.heist.robbery; ev.phase = "flee"; for (let i = 0; i < 3; i++) { ev.ramT = 0; ev.car.onCrash({ impact: 5 }); } return ev.phase; })()`);
  t.check("OFF: her own catch pays as always", await g(`ctx.heist.robbery && ctx.heist.robbery.phase === "foiled" && ctx.G.coins - ${a1} === ctx.heist.robbery.pay && ctx.heist.robbery.pay >= 55`), JSON.stringify(await g(`({ pay: ctx.heist.robbery && ctx.heist.robbery.pay, d: ctx.G.coins - ${a1} })`)));
  await g(`(ctx.worldClock.flags.claims = 1, true)`);
}
const SHOTS = require("path").join(__dirname, "..", "..", "smoke-shots");
async function shot(t, X, name) {
  try { await X.page.screenshot({ path: require("path").join(SHOTS, `${name}-${X.label}.png`) }); } catch (e) { /* */ }
}
